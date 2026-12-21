// Nightmare Worker: API routes + static site from public/ (ASSETS binding).
import { onRequestGet as listPhotos } from '../functions/api/photos.js';
import { onRequestPost as upload } from '../functions/api/upload.js';
import { onRequestPost as deletePhoto } from '../functions/api/delete.js';
import { onRequestPost as importPhoto } from '../functions/api/import.js';
import { onRequestPost as movePhoto } from '../functions/api/move.js';
import { onRequestGet as serveImg } from '../functions/api/img/[key].js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ctx = { request, env };
    if (url.pathname === '/api/photos' && request.method === 'GET') return listPhotos(ctx);
    if (url.pathname === '/api/upload' && request.method === 'POST') return upload(ctx);
    if (url.pathname === '/api/delete' && request.method === 'POST') return deletePhoto(ctx);
    if (url.pathname === '/api/import' && request.method === 'POST') return importPhoto(ctx);
    if (url.pathname === '/api/move' && request.method === 'POST') return movePhoto(ctx);
    const m = url.pathname.match(/^\/api\/img\/(.+)$/);
    if (m && request.method === 'GET') return serveImg({ ...ctx, params: { key: decodeURIComponent(m[1]) } });
    if (url.pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'পাওয়া যায়নি' }),
        { status: 404, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
    }
    return env.ASSETS.fetch(request);
  },
};
