// Shared helpers for the admin-only photo archive (Cloudflare Pages Functions).
export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

// Constant-time comparison of the admin password against the ADMIN_KEY secret.
export async function isAdmin(request, env) {
  if (!env.ADMIN_KEY) return false;
  const given = request.headers.get('x-admin-key') || '';
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(given)),
    crypto.subtle.digest('SHA-256', enc.encode(env.ADMIN_KEY)),
  ]);
  const av = new Uint8Array(a), bv = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < av.length; i++) diff |= av[i] ^ bv[i];
  return diff === 0;
}

export const TYPES = {
  'image/jpeg': { ext: '.jpg', magic: [0xff, 0xd8, 0xff] },
  'image/png': { ext: '.png', magic: [0x89, 0x50, 0x4e, 0x47] },
  'image/webp': { ext: '.webp', magic: [0x52, 0x49, 0x46, 0x46] }, // RIFF
  'image/gif': { ext: '.gif', magic: [0x47, 0x49, 0x46, 0x38] },   // GIF8
};
export function magicOk(type, bytes) {
  const m = TYPES[type] && TYPES[type].magic;
  return !!m && m.every((v, i) => bytes[i] === v);
}
