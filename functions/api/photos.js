import { json } from './_lib.js';

// Public list. Adult photos are only listed when the visitor has confirmed 18+
// (the age-gate in the page sends this header).
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const cat = url.searchParams.get('category') || 'all';
  const q = (url.searchParams.get('q') || '').toLowerCase();
  const ageOk = request.headers.get('x-age-confirmed') === 'yes';
  const listed = await env.PHOTOS.list({ include: ['customMetadata'] });
  let photos = listed.objects.map((o) => ({
    id: o.key,
    title: (o.customMetadata && o.customMetadata.title) || 'শিরোনামহীন',
    category: (o.customMetadata && o.customMetadata.category) || 'general',
    url: '/api/img/' + o.key,
    createdAt: Number((o.customMetadata && o.customMetadata.createdAt) || 0),
  }));
  photos = photos.filter((p) => p.category !== 'adult' || ageOk);
  if (cat === 'general' || cat === 'adult') photos = photos.filter((p) => p.category === cat);
  if (q) photos = photos.filter((p) => p.title.toLowerCase().includes(q));
  photos.sort((a, b) => b.createdAt - a.createdAt);
  return json({ photos });
}
