<<<<<<< HEAD
# NITK Photography Club backend

This repository adds a CMS-first backend for the supplied event page. **Strapi** owns Events, Event Categories, Event Photos, Photo Categories, Comments, the Hero Section, media, publishing, and moderation. **Express** owns the home aggregation, related-event ranking, statistics, upload orchestration, and interaction counters. The browser talks only to Express at `http://localhost:5000/api`; Express talks to Strapi with a private API token.

## Frontend contract found in the supplied files

`EventPage` loads event details, event gallery, photo categories, related events, and comments in parallel. `EventInfoCard` needs event metadata; `GalleryCard` expects `{ id, src, caption, photographer, uploadDate, category, likes }`; `UploadSection` requires multi-image PNG/JPEG upload with caption/category/event. `EventGallery` currently performs its selected gallery filtering locally, while `/api/gallery` also supports server-side filtering for use on larger galleries. The new [event service](pc/eventServise%20(1).js) normalizes all responses to this existing shape and does not alter the UI layout.

## Setup

1. Use Node 20 or 22 and install dependencies from this directory:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

2. Give Strapi its own environment file, e.g. create `strapi/.env` with unique production-grade values for `APP_KEYS`, `ADMIN_JWT_SECRET`, `API_TOKEN_SALT`, and `TRANSFER_TOKEN_SALT`. For local SQLite, no database URL is needed. To use PostgreSQL set `DATABASE_CLIENT=postgres`, `DATABASE_URL=...`, and install `pg` in `strapi`.

3. Start Strapi and create the first administrator:

   ```powershell
   npm run dev:strapi
   ```

   Open `http://localhost:1337/admin`, then create an API token with **read/write** permissions for the content types and Upload plugin. Place it in the root `.env` as `STRAPI_API_TOKEN`. In Strapi Settings → Users & Permissions → Public, allow only the intended public `find`/`findOne` reads. Keep all writes private to Express/token roles.

4. Restart Strapi once to create the categories and four sample events from the bootstrap seed, then start Express:

   ```powershell
   npm run start:server
   ```

   Upload a few JPG/PNG files in Strapi’s Media Library and create Event Photo records associated with an event/category; mark them `isApproved` and `isPublic` to display them. Or submit through the frontend upload form (it deliberately starts as pending moderation). `npm run seed` verifies that the seeded CMS is reachable with a token.

5. Copy the supplied service file into the real frontend at its existing `services/eventsService.js` import location and add the frontend environment variable:

   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

   Start Vite normally with `npm run dev`. No Strapi token belongs in Vite environment variables.

## REST API

All Express responses follow `{ success, data, message? }`; errors use `{ success: false, message }`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Service health check |
| GET | `/api/home` | Hero + featured/recent events + featured photos |
| GET | `/api/events` | Events; `eventType`, `category`, `search`, `status`, `sort`, `page`, `pageSize` |
| GET | `/api/events/:id` | Normalized event detail |
| GET | `/api/events/:id/related` | Same-category/type events, excluding current |
| GET | `/api/events/:id/statistics` | Live totals from Event Photos |
| GET/POST | `/api/events/:id/comments` | Approved comments / moderated comment submission |
| GET | `/api/gallery` | Gallery; `eventId`, `category`, `search`, `sort`, `page`, `pageSize` |
| GET | `/api/event-photos` | Alias for gallery retrieval |
| GET | `/api/photo-categories` | Active photo categories |
| POST | `/api/photos/upload` | Multipart `files`, `caption`, `categoryId`, `eventId`, `photographerName` |
| GET | `/api/photos/:id` | Photo information |
| POST | `/api/photos/:id/view` | Increment view count |
| POST | `/api/photos/:id/like` | Increment like count |
| POST | `/api/photos/:id/download` | Increment download count and return URL |

Examples:

```powershell
Invoke-RestMethod http://localhost:5000/api/events?eventType=PClub
Invoke-RestMethod "http://localhost:5000/api/gallery?eventId=incident-25&sort=liked"
Invoke-RestMethod -Method Post http://localhost:5000/api/events/incident-25/comments -ContentType application/json -Body '{"name":"Keerthana","text":"Amazing photography!"}'
curl.exe -F "files=@C:\photo.jpg" -F "caption=Festival lights" -F "eventId=incident-25" -F "categoryId=pclub-photos" http://localhost:5000/api/photos/upload
```

## Validation and security

Express enables Helmet and configured CORS, validates IDs and comment lengths, strips HTML from comments/uploads, accepts only JPEG/PNG, caps each upload at `MAX_UPLOAD_BYTES` (10 MB by default), and never sends the Strapi token to the browser. Configure a real database, unique secrets, and restrictive Strapi public permissions before deployment. The counter endpoints are deliberately unauthenticated for this student-project frontend; add login/rate limiting or an IP/session dedupe store before treating their values as abuse-resistant.

## Test checklist

Use the example calls above to test event filters (including `PClub`/`External`), sorting/status filters, details, related events, blank gallery searches, invalid IDs, comments, upload rejection for GIF/oversize images, each counter, statistics, and `/api/home`. Approve an uploaded photo in Strapi, then confirm it appears in the gallery and its stats update.
=======
# pclub-website
The website of Photography Club, NITK.
>>>>>>> a26df90117dc4e8972e42d7c6435689e42af8bdf
