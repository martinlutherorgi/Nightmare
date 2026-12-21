import { json, isAdmin, TYPES, magicOk } from './_lib.js';

const MAX_BYTES = 8 * 1024 * 1024;

// Admin-only: import a photo from a direct image link the admin pastes.
export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_KEY) return json({ error: 'ADMIN_KEY সেট করা হয়নি।' }, 503);
  if (!(await isAdmin(request, env))) return json({ error: 'ভুল অ্যাডমিন পাসওয়ার্ড।' }, 401);

  const body = await request.json().catch(() => ({}));
  const category = body.category === 'adult' ? 'adult' : 'general';
  const folder = String(body.folder || '').trim().slice(0, 60);
  let url;
  try { url = new URL(String(body.url || '')); } catch { return json({ error: 'লিংকটা ঠিক নেই।' }, 400); }
  if (url.protocol !== 'https:') return json({ error: 'শুধু https লিংক দেওয়া যাবে।' }, 400);
  const host = url.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(':')) {
    return json({ error: 'এই লিংক থেকে আনা যাবে না।' }, 400);
  }

  let res;
  try {
    res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'NightmareImporter/1.0' } });
  } catch { return json({ error: 'লিংক থেকে ছবি আনা যায়নি।' }, 502); }
  if (!res.ok) return json({ error: 'লিংক থেকে ছবি আনা যায়নি (' + res.status + ')।' }, 502);

  const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!TYPES[type]) return json({ error: 'লিংকটা সরাসরি ছবির লিংক না (JPG/PNG/WEBP/GIF লাগবে)।' }, 400);
  const len = Number(res.headers.get('content-length') || 0);
  if (len > MAX_BYTES) return json({ error: 'ছবি সর্বোচ্চ ৮ MB হতে পারবে।' }, 400);

  const buf = await res.arrayBuffer();
  if (buf.byteLength > MAX_BYTES) return json({ error: 'ছবি সর্বোচ্চ ৮ MB হতে পারবে।' }, 400);
  if (!magicOk(type, new Uint8Array(buf.slice(0, 8)))) {
    return json({ error: 'ফাইলটা আসল ছবি মনে হচ্ছে না।' }, 400);
  }
  const title = String(body.title || '').trim().slice(0, 120) ||
    decodeURIComponent(url.pathname.split('/').pop() || 'শিরোনামহীন').replace(/\.[^.]+$/, '').slice(0, 120) ||
    'শিরোনামহীন';
  const key = crypto.randomUUID() + TYPES[type].ext;
  await env.PHOTOS.put(key, buf, {
    httpMetadata: { contentType: type },
    customMetadata: { title, category, folder, createdAt: String(Date.now()) },
  });
  return json({ ok: true, id: key, message: 'ছবি প্রকাশ হয়ে গেছে।' }, 201);
}
