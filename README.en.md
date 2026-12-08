# StudentHub

**Interactive campus social network — portfolio demo.** Feed, chats, events, schedule, public profiles and an admin panel. Built with React, TypeScript, Vite and Tailwind; runs entirely in the browser on a seeded localStorage store — no backend, no registration, no API keys.

A blend of Telegram and a campus portal: dark/light UI, RU/EN, responsive layout, live interactions, notifications, presence and typing, a guided demo tour and an installable PWA with offline fallback.

**English** · [Русский](README.md)

<p align="center">
  <img src="docs/screenshots/01-feed.png" width="250" alt="Feed"/>
  <img src="docs/screenshots/02-chats.png" width="250" alt="Chats"/>
  <img src="docs/screenshots/03-chat.png" width="250" alt="Chat"/>
</p>
<p align="center"><sub>Feed · Chats · Personal chat with typing indicator</sub></p>

<p align="center">
  <img src="docs/screenshots/04-events.png" width="250" alt="Events"/>
  <img src="docs/screenshots/05-schedule.png" width="250" alt="Schedule"/>
  <img src="docs/screenshots/06-profile.png" width="250" alt="Profile"/>
</p>
<p align="center"><sub>Events and RSVP · Schedule · Profile</sub></p>

<p align="center">
  <img src="docs/screenshots/09-user-profile.png" width="250" alt="Public profile"/>
  <img src="docs/screenshots/07-admin.png" width="250" alt="Admin panel"/>
  <img src="docs/screenshots/08-admin-moderation.png" width="250" alt="Moderation"/>
</p>
<p align="center"><sub>Public profile · Users and roles · Moderation</sub></p>

<p align="center">
  <img src="docs/screenshots/10-demo-panel.png" width="250" alt="Demo panel"/>
  <img src="docs/screenshots/11-tour.png" width="250" alt="Demo tour"/>
  <img src="docs/screenshots/12-english.png" width="250" alt="English UI"/>
</p>
<p align="center"><sub>Demo panel · Guided tour · English UI</sub></p>

---

## Highlights

- **Feed** — posts, categories, likes, comments, search and load-more. Post and comment authors open a public profile where you can message them directly.
- **Chats** — personal and group conversations, search, create chat/group, attachments (photos, files, voice), context menu, history clearing and a demo call screen.
- **Presence and typing** — online and last-seen states plus a periodic “typing…” indicator for the peer.
- **Notifications** — notification center in the header: unread state, deep links to chats/profiles/events and mark-as-read.
- **Events** — cards with date/time, RSVP and event creation with date, time and quick date chips.
- **Schedule** — weekly group timetable, lessons and editing for administrators, time pickers and lesson presets.
- **Profiles** — editable own profile and public profiles with recent posts and a “Message” action.
- **Admin** — stats, post/comment/event moderation, roles and users.
- **RU/EN** — language switch in the header and demo panel; UI, dates, relative time and pluralization are translated. The seed data is bilingual too.
- **Demo panel** — “i” button in the header: tour, language, theme, PWA install and demo reset.
- **PWA** — manifest, icons and a service worker: the app installs and opens offline after the first visit.

The demo account is always an administrator, so the admin panel is available immediately at `/admin`.

## Stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3
- React Router 6
- A Firestore-shaped store backed by `localStorage` (subscriptions, queries, filters, CRUD)
- No Firebase SDK in runtime and no server

## Run locally

Requires Node.js 18+.

```bash
cd apps/web
npm install
npm run dev
```

Open `http://localhost:5173`.

Build and preview:

```bash
npm run build
npm run preview
```

## How the demo works

- All demo data lives in `localStorage` under `studenthub-demo-v1`; theme — `studenthub-theme`, locale — `studenthub-locale`, tour — `studenthub-tour-seen`.
- The first run seeds a campus: students, posts, comments, chats, notifications, events and schedule.
- The demo user is **Rinat Shadiev**, an administrator. No login is required.
- The initial locale comes from `?lang=ru|en`, a saved choice or the browser language. Switching the language translates the UI and the **seeded demo data** (posts, chats, events, schedule, notifications and profiles); content you create yourself stays in the language you typed it. Resetting the demo creates data in the current language.
- Media is stored in the same localStorage as data URLs, so large files can hit the browser quota.
- Reset changes from **Profile → Reset demo**, the **demo panel → Reset demo** (with confirmation), or by deleting `studenthub-demo-v1` in DevTools.

Data is local to the browser: tabs and devices do not sync, and there is no real multiuser mode.

## PWA

- `apps/web/public/manifest.webmanifest` — install metadata, theme and icons.
- `apps/web/public/sw.js` — shell and static asset cache; navigation works offline after the first online visit.
- Install from the address bar or **demo panel → Install app** (Chrome/Edge, HTTPS or localhost).

## Deploy

The project is a static SPA. `vercel.json` at the repository root builds `apps/web`, serves `apps/web/dist` and falls back to `index.html` for client routes.

1. Import the repository into Vercel.
2. Keep the settings from `vercel.json`.
3. Done — no separate backend is required.

For another host, build `apps/web` and rewrite all paths to `index.html`.

## Structure

```text
apps/web/src/
  pages/             — feed, chats, events, schedule, profiles, admin
  pages/Chats/       — chat components and data hook
  shared/demo/       — seed and localStorage store
  shared/i18n/       — RU/EN dictionaries, dates and pluralization
  shared/hooks/      — presence, PWA install
  shared/components/ — shared UI, notifications, demo panel and tour
apps/web/public/     — manifest, service worker, icons, OG cover
docs/screenshots/    — current screenshots
vercel.json          — build and SPA fallback
```

## Demo limitations

- No real authentication, server or cross-user sync.
- Calls are a visual demo; there is no actual WebRTC connection with the peer.
- The `localStorage` limit (~5 MB) caps attachment size.
- Roles and moderation rules exist only in the client-side demo store.

> The `functions/`, `firestore.rules` and `firestore.indexes.json` directories are left over from the original Firebase version. The current demo runs without the cloud; the Firestore schema is kept only as the shape of the local store.
