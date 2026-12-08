# SevaPoint Digital Service Centre

A responsive frontend demo built with React + Vite. It follows the supplied reference screenshots but uses a more restrained navy, white, blue and muted amber visual identity.

## Run locally

1. Install Node.js (LTS).
2. Open this folder in VS Code.
3. Run `npm install`
4. Copy `.env.example` to `.env.local` and fill in the Firebase web config (Firebase Console → Project settings → Your apps).
5. Run `npm run dev`
6. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview
```

## Firebase (development backend)

- Project: `sevapoint-dev` (Auth + Firestore in `asia-south1`). Plan and data structure: `doc/firebase-plan.md`.
- Only `src/firebase/` and `src/services/` import Firebase, so the backend can be replaced later.
- Security rules: `firestore.rules`, `storage.rules`. Deploy with `npx firebase-tools deploy --only firestore`.
- Make the first superadmin: register on the site, then in Firestore set `users/{uid}.role` to `"superadmin"`. After that, the superadmin creates staff and changes roles from Admin → Accounts (roles: `customer`, `staff`, `superadmin`; old `admin` accounts count as superadmin).
- Staff find customers by search (`searchKeys` on each user, see `src/lib/searchKeys.js`), so admin pages never load every account.
- Uploaded files stay in the browser (IndexedDB) until Cloud Storage is enabled (Blaze plan) and `VITE_DOCUMENT_STORAGE=firebase` is set.

## Tests

- `npm test`: unit tests for the helpers in `src/lib/` (`tests/`).
- `npm run test:rules`: Firestore security rules tests (`tests-rules/`) on the local emulator with a demo project, so the real database is never touched. Needs Java 21 (`winget install Microsoft.OpenJDK.21`). Run it after every change to `firestore.rules`.

## Project structure

```
src/
  App.jsx              all routes (React Router)
  main.jsx             app entry
  firebase/            Firebase initialisation (reads .env.local)
  services/            all backend calls: auth, catalogue, applications, documents, audit log
  context/             shared state: login, applications, service catalogue
  data/                services, notices, tools, business details (site.js)
  lib/                 helpers: IndexedDB documents, file tools, page titles
  components/          Layout (header/footer), Brand, route guard, modals
  components/sections/ reusable page sections (hero, services, notices, tools, ...)
  pages/               public pages: /, /services, /notices, /about, /contact, 404
  portal/              /login, /register, /customer/dashboard, /customer/applications/new
  admin/               /admin/login, /admin/dashboard, /admin/applications, /admin/customers, /admin/services
```

Business details (address, phone, hours) are edited in `src/data/site.js`.
Deep links need an SPA fallback on the host; `vercel.json` provides it for Vercel.

## Included in this first version

- Responsive homepage and mobile navigation
- Services directory with search
- Jobs & Forms section with category filters
- Digital tools section
- Working in-browser image resizer
- Working single-image-to-PDF demo
- GST calculator
- About / How it works sections
- Contact enquiry form UI (demo only)
- Placeholder business details that need client confirmation

## Important before publishing

- Replace `[Add full shop address]`, `[Add business phone number]`, and similar placeholders with approved business details.
- Confirm the actual service list and opening hours with the owner.
- Recruitment entries are demonstration content. Verify notifications, dates, vacancies and official links before publishing. Do not treat demo dates as live information.
- The contact form does not send or store submissions. Connect a backend or approved form service before relying on it.
- Customer login, document uploads, admin features and application tracking are intentionally not implemented in this frontend phase.
- Add a privacy policy and terms before collecting any personal data.
