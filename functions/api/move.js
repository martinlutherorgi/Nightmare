import { json, isAdmin } from './_lib.js';

// Admin-only: move a photo to a folder / category by rewriting its metadata.
export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_KEY) return json({ error: 'ADMIN_KEY সেট করা হয়নি।' }, 503);
  if (!(await isAdmin(request, env))) return json({ error: 'ভুল অ্যাডমিন পাসওয়ার্ড।' }, 401);
  const body = await request.json().catch(() => ({}));
  const id = String(body.id || '');
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp|gif)$/.test(id)) return json({ error: 'ছবি পাওয়া যায়নি।' }, 400);
  const obj = await env.PHOTOS.get(id);
  if (!obj) return json({ error: 'ছবি পাওয়া যায়নি।' }, 404);
  const meta = obj.customMetadata || {};
  const buf = await obj.arrayBuffer();
  await env.PHOTOS.put(id, buf, {
    httpMetadata: obj.httpMetadata,
    customMetadata: {
      title: meta.title || 'শিরোনামহীন',
      category: body.category === 'adult' || body.category === 'general' ? body.category : (meta.category || 'general'),
      folder: String(body.folder ?? meta.folder ?? '').trim().slice(0, 60),
      createdAt: meta.createdAt || String(Date.now()),
    },
  });
  return json({ ok: true, message: 'ফোল্ডারে সরানো হয়েছে।' });
}
