# Architecture

## Overview

```
Browser ──► Vite dev server :5173 (dev only, proxies /api to :3000)
   │              │
   │              └── React app (client/src, built by Vite)
   │
   └──► Express :3000 (server/index.js) ──► client/dist (built React app)
                     │
                     ├── GET  /api/health        → {"ok":true}
                     ├── GET  /api/testimonials  → SQLite testimonials
                     ├── GET  /api/grades        → grades → subjects → syllabus + past papers
                     ├── POST /api/contact       → validate + save to SQLite
                     ├── /api/admin/*            → password login + CRUD + uploads (token)
                     └── /uploads/*              → uploaded files (multer, PDF/Word/images)
                                              │
                                         server/db.js
                                              │
                                     data/academy.db (SQLite file)
```

Two modes:

- **Dev (`npm run dev`):** Vite serves the React app on port 5173 with hot reload, and proxies `/api` to Express on port 3000. Open http://localhost:5173.
- **Production (`npm run build` then `npm start`):** Vite builds the React app once into `client/dist/` (static HTML/JS/CSS). One Node.js process (Express) serves those files and the JSON API on port 3000. Unknown non-API paths fall back to `dist/index.html` (SPA fallback).

## Backend — `server/`

| File | Responsibility |
|---|---|
| `server/index.js` | Entry point. Serves `client/dist/` statically (with SPA fallback to `index.html`), mounts the API routes, listens on `PORT` (default 3000). If `client/dist/` does not exist yet, `/` returns a 503 telling you to run `npm run build`. |
| `server/db.js` | Opens/creates `data/academy.db`, runs `server/schema.sql`, seeds dummy testimonials if the table is empty. Imported once by `index.js`. |
| `server/schema.sql` | Single source of truth for the schema. Tables: `testimonials`, `contacts`, `grades`, `subjects`, `syllabus_items`, `past_papers`, `uploads`. All statements use `IF NOT EXISTS`, so re-running is safe. |
| `server/seed.js` | Dummy testimonials (6) + the grades/subjects catalogue (4 grades/tracks, 18 subjects, 72 syllabus topics, 54 past papers/practice items). Exported `seed(db)` is called by `db.js` on every start; also runnable directly with `npm run seed`. Safe to re-run — each part does nothing if its table already has rows. |
| `server/routes/contact.js` | `POST /api/contact`. Validates name/email/message (required, length limits, email format), inserts into `contacts`, returns JSON. |
| `server/routes/grades.js` | `GET /api/grades`. Public, read-only. Returns grades/tracks with nested subjects, syllabus items and past papers (see the model note in `server/schema.sql`). |
| `server/routes/admin.js` | `/api/admin/*`. Password login (`POST /login` → in-memory token, 2 h), then token-protected CRUD for subjects / syllabus / past papers, and file uploads via **multer** (PDF, Word, images, max 10 MB, stored in `uploads/`, filenames sanitised + made unique). All admin input is validated server-side. |
| `server/index.js` (uploads) | Serves `uploads/` at `/uploads/<filename>`. A missing upload returns 404 JSON — it must NOT fall through to the SPA fallback. |

### Request flow — contact form

1. Browser submits JSON to `POST /api/contact` (`client/src/components/ContactForm.jsx`, no page reload).
2. `server/routes/contact.js` validates the fields; invalid input → `400` with an error message.
3. Valid input is inserted into the `contacts` table; success → `201 {"ok":true,"id":…}`.
4. No email is sent yet. Adding email notifications is a future step — it would be a new module under `server/`, not a change to the route's validation.

### Request flow — testimonials

1. On page load, `client/src/components/Testimonials.jsx` fetches `GET /api/testimonials`.
2. `server/index.js` reads all rows from the `testimonials` table and returns them as JSON.
3. If the request fails, the frontend falls back to inline dummy data in `Testimonials.jsx`, so the carousel never renders empty.

### Request flow — grades & subjects

1. On page load, `client/src/components/GradesSubjects.jsx` fetches `GET /api/grades`.
2. `server/routes/grades.js` reads grades, subjects, syllabus items and past papers from SQLite and nests them (grade → subjects → syllabus + past papers) in one JSON response.
3. The component shows the 4 grade/track cards as tabs; clicking one selects it and shows its subjects below, each with its **Syllabus** list and **Past Papers** list. A paper with a `file_url`/`external_url` gets a Download/View button; without one it shows "Available soon — ask us".
4. If the request fails, the frontend falls back to small inline dummy data, so the section never renders empty.

### Request flow — admin panel

1. The admin opens `/admin` (`client/src/components/Admin.jsx`). `App.jsx` renders the admin view when the path is `/admin` — no router library is used.
2. Login: `POST /api/admin/login` with the password. Wrong password → 401. Correct password → a random token (kept in server memory, 2-hour expiry). The browser stores it in `sessionStorage` only.
3. Every admin call sends `Authorization: Bearer <token>`. `requireAdmin` in `server/routes/admin.js` rejects missing/expired tokens with 401.
4. CRUD calls (subjects, syllabus, past papers) validate on the server and write to the same SQLite tables the public `/api/grades` reads — so a change shows on the public site after a reload.
5. Upload: `POST /api/admin/upload` with a multipart file. Multer checks type (PDF/Word/images) and size (max 10 MB), sanitises the filename, stores it in `uploads/`, and the route records a row in the `uploads` table. The file is then served at `/uploads/<filename>`. Deleting an upload deletes both the row and the file.

**Why multer:** Express has no built-in multipart/file-upload handling. Multer is the standard, small, well-maintained Express middleware for this — it is the only new dependency added for the admin panel (see `package.json`). No other upload library was needed.

### Admin auth — demo-grade (important)

The admin login is **demo-grade, not production auth**: one shared password (`ADMIN_PASSWORD`, default `admin123` for local demo only), a token kept in server memory, no per-user accounts, no rate limiting, no password hashing. It is enough for a demo and for the academy owner to add content, and it must be replaced before a real launch (proper accounts, e.g. a users table with hashed passwords + sessions, or an auth provider). `ADMIN_PASSWORD` must be changed before any real deployment — see README "Admin panel" and `docs/DEPLOYMENT.md`.

## Frontend — `client/` (React 19 + Vite)

| File | Responsibility |
|---|---|
| `client/vite.config.js` | Vite config. Dev server on port 5173, proxies `/api` to `http://localhost:3000`. |
| `client/index.html` | Page shell: `<div id="root">`, loads `src/main.jsx`, favicon `/logo.svg`. |
| `client/package.json` | Frontend dependencies (`react`, `react-dom`) and dev dependencies (`vite`, `@vitejs/plugin-react`). Scripts: `dev` (Vite), `build` (Vite build → `dist/`), `preview`. |
| `client/src/main.jsx` | React entry point. Renders `<App />` inside `StrictMode`, imports `index.css`. |
| `client/src/App.jsx` | Page layout. Public site sections in order: Header, Hero, GradesSubjects, HowItWorks, Testimonials, ContactForm, SocialLinks, Footer, WhatsAppButton. If the path is `/admin`, renders the Admin panel instead (no router library). Sets the page `<title>` from config. |
| `client/src/config.js` | **The one place for brand details:** brand name, tagline, logo path, `WHATSAPP_NUMBER`, pre-filled WhatsApp message, social links. Edit this file, not the components, to change them. |
| `client/src/index.css` | All styling. Mobile-first; base styles are for small screens, `@media (min-width: 640px)` and `(min-width: 900px)` add the desktop layout. Palette variables at the top — exactly 3 accent colours. **One shared button hover transition** (`.btn` + the shared-transition group): every button uses it; navbar links are `btn btn-nav` — pill buttons on desktop, stacked menu on mobile. Do not add one-off hover styles. |
| `client/src/components/Header.jsx` | Brand + nav. Hamburger toggle on mobile (`useState`), links close the menu. |
| `client/src/components/Hero.jsx` | Headline (from config tagline), 2 CTAs, 4 stats. |
| `client/src/components/GradesSubjects.jsx` | Grades & Subjects. 4 grade/track cards as tabs (GCSE, IGCSE, A Levels, Quran track); selecting one shows its subjects, each with Syllabus and Past Papers. Fetches `GET /api/grades` with an inline fallback. **Grades are not subjects** — see AGENTS.md rule 9. |
| `client/src/components/Admin.jsx` | Admin panel at `/admin`. Password login (token in `sessionStorage`), 4 tabs: Subjects, Syllabus, Past Papers, Documents (upload/list/copy URL/delete). |
| `client/src/components/HowItWorks.jsx` | 3 steps. |
| `client/src/components/Testimonials.jsx` | Carousel. Fetches `/api/testimonials` with inline fallback, prev/next, dots, auto-advance every 5s, pause on hover, keyboard arrows, touch swipe, `aria` attributes. |
| `client/src/components/ContactForm.jsx` | Controlled form, POSTs to `/api/contact`, shows success/error without reloading. |
| `client/src/components/SocialLinks.jsx` | Social links from `config.social`. `"#"` = placeholder. |
| `client/src/components/Footer.jsx` | Footer with nav, subject list, current year. |
| `client/src/components/WhatsAppButton.jsx` | Floating WhatsApp button. Builds the `wa.me` link from config, or "coming soon" when the number is empty. |
| `client/public/logo.svg` | Logo placeholder — a graduation-cap icon. Replace with the real logo using the same filename (see README). Files in `client/public/` are copied to `dist/` as-is by Vite. |

### Config contract (do not break it)

- `WHATSAPP_NUMBER: ""` (empty) → WhatsApp button links to `#` with title "WhatsApp coming soon". A number (digits only, no `+`) → `https://wa.me/<number>?text=…`.
- Social links are `"#"` until real URLs are added. `"#"` is a deliberate placeholder.
- Brand name comes from `config.name` — components never hard-code it.

### How the build works

1. `npm run build` (root) runs `npm run build --prefix client`, i.e. `vite build`.
2. Vite bundles `client/src/main.jsx` and everything it imports into `client/dist/assets/` (one JS file, one CSS file) and copies `client/index.html` + `client/public/*` into `client/dist/`.
3. `client/dist/` is gitignored — it is a build output, not source. Deployments must run the build (see `docs/DEPLOYMENT.md`).

## Data — SQLite

See [DATABASE.md](DATABASE.md). Summary: one local file, `data/academy.db`, created on first run, gitignored. Tables: `testimonials`, `contacts`, `grades`, `subjects`, `syllabus_items`, `past_papers`, `uploads`. Uploaded files live in `uploads/` (gitignored, not in the database — only their metadata is). No database server.

## Configuration

| Variable | Where | Default |
|---|---|---|
| `PORT` | env / `.env` | `3000` |
| `ADMIN_PASSWORD` | env / `.env` | `admin123` (demo only — **change before any real deployment**) |

Copy `.env.example` to `.env` to set it locally. `.env` is gitignored. The Vite dev server port (5173) is set in `client/vite.config.js`.

## What is intentionally NOT here

- No user accounts / login for students (the admin panel is a single shared demo password, not user accounts).
- No payment system.
- No email sending (contact messages are stored in SQLite only).
- No CSS framework, no extra frontend libraries — React + Vite only (plus multer on the server, for uploads).

Each of these is a future, separate piece of work — not a reason to restructure the project now. If one is added, update this file in the same change (see `AGENTS.md`).
