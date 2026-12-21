import { json, isAdmin, TYPES, magicOk } from './_lib.js';

const MAX_BYTES = 8 * 1024 * 1024;

// Admin-only upload. Visitors can never upload: without the ADMIN_KEY
// secret (set in Cloudflare, never in code) this always returns 401.
export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_KEY) return json({ error: 'ADMIN_KEY সেট করা হয়নি।' }, 503);
  if (!(await isAdmin(request, env))) return json({ error: 'ভুল অ্যাডমিন পাসওয়ার্ড।' }, 401);

  const form = await request.formData();
  const file = form.get('file');
  const title = String(form.get('title') || 'শিরোনামহীন').trim().slice(0, 120) || 'শিরোনামহীন';
  const category = form.get('category') === 'adult' ? 'adult' : 'general';
  const folder = String(form.get('folder') || '').trim().slice(0, 60);
  if (!file || typeof file === 'string') return json({ error: 'ছবি বেছে নাও।' }, 400);
  if (!TYPES[file.type]) return json({ error: 'শুধু JPG, PNG, WEBP বা GIF ছবি দেওয়া যাবে।' }, 400);
  if (file.size > MAX_BYTES) return json({ error: 'ছবি সর্বোচ্চ ৮ MB হতে পারবে।' }, 400);

  const buf = await file.arrayBuffer();
  if (!magicOk(file.type, new Uint8Array(buf.slice(0, 8)))) {
    return json({ error: 'ফাইলটা আসল ছবি মনে হচ্ছে না।' }, 400);
  }
  const key = crypto.randomUUID() + TYPES[file.type].ext;
  await env.PHOTOS.put(key, buf, {
    httpMetadata: { contentType: file.type },
    customMetadata: { title, category, folder, createdAt: String(Date.now()) },
  });
  return json({ ok: true, id: key, message: 'ছবি প্রকাশ হয়ে গেছে।' }, 201);
}
