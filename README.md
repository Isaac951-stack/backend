# Photo Feed (TikTok-style image uploads)

A minimal Node.js + Express app that lets anyone upload an image and view a feed of uploaded photos.

## Prerequisites

- Node.js 18+

## Setup

```bash
npm install
```

## Run (development)

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Run (production)

```bash
npm start
```

## Features

- Upload images up to 10MB
- Accepts common image formats (png, jpg, jpeg, gif, webp, bmp, svg)
- Serves uploads from `/uploads/...`
- Simple masonry-like grid with lazy-loaded images

## File structure

- `server/index.js`: Express server with `/upload` and `/photos` endpoints
- `public/index.html`: Frontend upload form and photo feed
- `uploads/`: Saved images (gitignored)

## Cloudinary setup (persistent image hosting)

This app can store uploads on Cloudinary instead of local disk.

1. Create a free Cloudinary account.
2. Copy your `CLOUDINARY_URL` from the Cloudinary dashboard.
3. Create a `.env` file in the project root and add:

```env
CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
# Optional
CLOUDINARY_FOLDER=photo-feed
```

4. Install deps (already in package.json): `npm install`
5. Run: `npm run dev`

Uploads will now go to Cloudinary and `/photos` will list recent images.

## Notes

- This is a simple demo, not production-hardened (no auth/rate limits).
- For production, use a managed DB for metadata, add auth/rate limiting, and a CDN.
