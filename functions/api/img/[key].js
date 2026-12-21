// Serves a photo from the private R2 bucket. The bucket itself is never
// public; only this route can read it, and keys are random UUIDs.
export async function onRequestGet({ params, env }) {
  const key = String(params.key || '');
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp|gif)$/.test(key)) return new Response('পাওয়া যায়নি', { status: 404 });
  const obj = await env.PHOTOS.get(key);
  if (!obj) return new Response('পাওয়া যায়নি', { status: 404 });
  return new Response(obj.body, {
    headers: {
      'Content-Type': (obj.httpMetadata && obj.httpMetadata.contentType) || 'application/octet-stream',
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
