# Nightmare — Cloudflare সংস্করণ (শুধু মালিক আপলোড করবে, সবাই দেখবে)

Hosting: Cloudflare Pages (free, HTTPS, DDoS protection, never sleeps)
Photo storage: Cloudflare R2 (free 10 GB, private bucket)
Upload: admin only, protected by the ADMIN_KEY secret. Visitors cannot upload.

## Deploy (simple steps)
1. Create a free Cloudflare account: https://dash.cloudflare.com/sign-up
2. R2 Object Storage -> enable R2 (needs a card/PayPal on file even for the
   free tier; usage inside 10 GB costs $0) -> Create bucket: nightmare-photos
3. Workers & Pages -> Create -> Pages -> Upload assets (or connect the GitHub
   repo) -> project name: nightmare -> upload this folder's contents.
   Note: direct asset upload does not include functions/ — for the upload API,
   connect the GitHub repo instead, or deploy with Wrangler:
   `npx wrangler pages deploy public`
4. Pages project -> Settings -> Functions -> R2 bucket bindings:
   variable name PHOTOS -> bucket nightmare-photos (production + preview)
5. Pages project -> Settings -> Environment variables -> add secret
   ADMIN_KEY = a long strong password only you know. Then redeploy.
6. Your site: https://nightmare-album.pages.dev (or another free name Cloudflare offers)  Admin: /admin.html
