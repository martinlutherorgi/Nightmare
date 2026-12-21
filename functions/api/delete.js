import { json, isAdmin } from './_lib.js';

// Admin-only delete.
export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_KEY) return json({ error: 'ADMIN_KEY সেট করা হয়নি।' }, 503);
  if (!(await isAdmin(request, env))) return json({ error: 'ভুল অ্যাডমিন পাসওয়ার্ড।' }, 401);
  const { id } = await request.json().catch(() => ({}));
  if (!id) return json({ error: 'ছবি পাওয়া যায়নি।' }, 400);
  await env.PHOTOS.delete(String(id));
  return json({ ok: true });
}
