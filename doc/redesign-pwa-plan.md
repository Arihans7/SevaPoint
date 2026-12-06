# Naya design + Customer App (PWA): Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Website, customer dashboard aur admin dashboard ko `webpage/` wale design system (rang, fonts, motion) par laana; 3D sirf home hero par; customer dashboard ko installable PWA banana.

**Architecture:**
- Rang aur fonts CSS variables (`src/styles/tokens.css`) mein; shared components ki CSS `src/styles/components.css` mein. Purana `styles.css` dheere-dheere in variables par aayega, area by area.
- 3D hero ek lazy React component hai jo `three` (npm) ko alag chunk mein tabhi load karta hai jab `canUse3D()` haan kahe; warna CSS paper-stack.
- PWA ke liye haath ka likha `public/sw.js` (build version Vite plugin se), `public/manifest.webmanifest`, aur React mein install/update/offline UI.

**Tech Stack:** React 18, Vite 6, React Router 6, Firebase (dev), `three` (naya, npm), Node `node:test` (bina naye dependency ke unit tests), headless Chrome CDP scripts (screenshots, speed, installability).

**Spec:** `doc/redesign-pwa-design.md`

## Global Constraints

- Commit **kabhi bina pooche nahi**. User khud `main` par push karta hai. `webpage/` kabhi commit nahi.
- Docs aur report Hinglish mein. UI copy English mein (jaise abhi hai).
- Firebase calls sirf `src/services/` mein.
- Fonts: headings **Schibsted Grotesk**, text **IBM Plex Sans** (Google Fonts, `display=swap`, sirf use hone wale weights).
- Rang sirf CSS variables se (`--paper --white --ink --muted --line --brand --brand-dark --brand-soft --brand-soft-2 --marker --ok --warn --danger --info`). Component CSS mein naya hex value nahi.
- Text contrast WCAG AA (normal text ≥ 4.5:1, bada text ≥ 3:1).
- 3D (`three`) sirf `HomePage` hero par. Dashboards, login aur forms par nahi.
- `prefers-reduced-motion: reduce` par saari decorative animation band.
- PWA: naam **SevaPoint**, `start_url` `/customer/dashboard`, `scope` `/`. Service worker Firestore/Google APIs ki requests **kabhi cache nahi karta**. Push notifications nahi.
- Installed app mein bhi auto logout 30 min (customer), jaise abhi hai.
- Build (`npm run build`) aur lint (scratchpad lint, 0 errors) har task ke baad pass.
- Naya npm package sirf `three`. GSAP nahi: hero ki intro aur scroll reveal CSS + IntersectionObserver se. Ye builder ki call hai, design doc ki "GSAP lazy" line ki jagah, taaki phone par download kam ho.

## Review Focus

1. **Installed app bina net ke kholna:** khali safed screen nahi; "You are offline" screen dikhe. Test Task 8 mein.
2. **Nayi version deploy hone ke baad purana installed app:** purane lazy chunk 404 hone par app atke nahi. "Update available" dikhe; chunk-load error par ek baar reload. Test Task 8 mein.
3. **Kamzor phone / data saver / reduce motion:** `three` ki file kabhi download na ho. Test Task 4 (unit) aur Task 9 (network check) mein.
4. **Logged-out user installed app khole** (`/customer/dashboard`): login page, aur login ke baad wapas dashboard. Test Task 8 mein.
5. **Status badge ka rang aur contrast:** "Action required", "Rejected", "Completed" admin aur customer dono jagah same aur padhne laayak. Test Task 2 mein.

---

### Task 1: Rang check (owner ke liye preview), final palette tay karna

**Files:**
- Create (scratchpad, throwaway): `palette-preview.html`, published as a private artifact.
- Modify: `doc/redesign-pwa-design.md` §6 aur §8 (chuna hua palette likhna).

**Interfaces:**
- Produces: final hex values for every token named in Global Constraints.

- [ ] **Step 1:** Ek page banao jisme 3 palettes side by side hon. Har palette mein teen mini namoone hon: website hero (heading, button, marker highlight), admin table row (status badges), customer card (progress + button).
  - A: `webpage/` original (violet #4a33b0 + marker #ffe36b).
  - B: gehra indigo + saffron marker.
  - C: teal-violet + halka peela.
  - Har palette ke saath uske ink/brand/status pairs ka contrast ratio likha ho.
- [ ] **Step 2:** Artifact publish karo, link owner ko do, aur unka chunaav lo.
- [ ] **Step 3:** Chuni hui values design doc §6 mein likho. §8 item 3 ko "final" mark karo.

### Task 2: Design tokens aur shared components

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/components.css`, `tests/contrast.test.mjs`, `src/lib/contrast.js`
- Modify: `src/main.jsx` (dono CSS files `styles.css` se pehle import), `index.html` (`theme-color` = `--brand`)

**Interfaces:**
- Produces:
  - CSS classes for later tasks: `.ui-btn` (`.ui-btn--primary`, `--outline`, `--danger`), `.ui-input`, `.ui-card`, `.ui-badge` + `.ui-badge--{draft|submitted|review|action|accepted|progress|completed|closed|rejected|cancelled}`, `.ui-table`, `.ui-tabs`, `.ui-alert--{info|ok|warn|danger}`, `.ui-empty`, `.ui-modal`.
  - The existing `application-status status-*` classes should map to the same badge colours.
  - `contrastRatio(hexA: string, hexB: string) -> number` in `src/lib/contrast.js`.

- [ ] **Step 1: failing test** `tests/contrast.test.mjs` (node:test):
  - `contrastRatio('#000000', '#ffffff') === 21`.
  - Every text/background pair below is ≥ 4.5, with token values read from `tokens.css` by regex:
    - ink on paper, muted on paper, white on brand
    - each badge's text on its background (Review Focus 5)
- [ ] **Step 2:** `node --test tests/` → FAIL (module missing).
- [ ] **Step 3:** Implement `contrastRatio`, using WCAG relative luminance. Write `tokens.css` with Task 1 values and the font `@import`. Write `components.css`.
- [ ] **Step 4:** `node --test tests/` → PASS. Run `npm run build` and lint: 0 errors.
- [ ] **Step 5:** Ask the user before committing.

### Task 3: Public website ka shell: header, footer, home sections

**Files:**
- Modify: `src/components/Layout.jsx`, `src/components/Brand.jsx`, `src/pages/HomePage.jsx`, `src/components/sections/*.jsx` (all 9), `src/styles.css` (public-site rules → tokens)
- Create: `src/components/sections/FaqPreview.jsx` (first 4 FAQs from the data `FaqPage` already uses, plus a link to `/faq`), `src/lib/useReveal.js`

**Interfaces:**
- Consumes: Task 2 classes and tokens.
- Produces: `useReveal(ref, { once: true })`. It adds `.is-visible` when the element enters the viewport. It does nothing under reduced motion.
- Produces: `HeroSection` renders `<HeroArt />` from Task 4 in its art slot.

- [ ] **Step 1:** Home section order and markup should follow `webpage/index.html`: hero, popular, all services, Jobs & Forms (UpdatesSection), process, digital tools, why, about, FAQ preview, contact, footer. Data sources stay the same as now.
- [ ] **Step 2:** Port the matching rules from `webpage/styles.css` with token names. Hero heading intro uses the CSS keyframe line-reveal (no GSAP).
- [ ] **Step 3:** Run `npm run build`, lint and `public-check.mjs` (scratchpad). Expected: all existing public checks pass.
- [ ] **Step 4:** Take screenshots at 390×844 and 1366×900 of `/`. Check there is no horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`).
- [ ] **Step 5:** Ask the user before committing.

### Task 4: 3D hero, phone ke hisaab se

**Files:**
- Create: `src/lib/deviceCapability.js`, `tests/deviceCapability.test.mjs`, `src/components/hero/HeroArt.jsx`, `src/components/hero/PaperStack.jsx` (CSS fallback, ported from `webpage/`), `src/components/hero/stampScene.js` (port of `webpage/hero3d.js`, imports `three` from npm)
- Modify: `package.json` (add `three`)

**Interfaces:**
- Produces: `canUse3D({ saveData, reducedMotion, deviceMemory, hardwareConcurrency, hasWebGL }) -> boolean`.
  - True only if `!saveData && !reducedMotion && hasWebGL && (deviceMemory ?? 4) >= 4 && (hardwareConcurrency ?? 4) >= 4`.
- Produces: `readDevice() -> same object` (from `navigator.connection.saveData`, `matchMedia`, `navigator.deviceMemory`, `navigator.hardwareConcurrency`, a WebGL test).
- Produces: `mountStampScene(container: HTMLElement) -> () => void` (the cleanup disposes the renderer, geometries and textures).

- [ ] **Step 1: failing test** `tests/deviceCapability.test.mjs`:
  - `saveData:true → false`
  - `reducedMotion:true → false`
  - `deviceMemory:2 → false`
  - `hardwareConcurrency:2 → false`
  - `hasWebGL:false → false`
  - `{false,false,8,8,true} → true`
  - `{false,false,undefined,undefined,true} → true`
- [ ] **Step 2:** `node --test tests/` → FAIL.
- [ ] **Step 3:** Implement `canUse3D` and `readDevice`.
- [ ] **Step 4:** Implement `HeroArt`:
  - It always renders `PaperStack` first.
  - After `requestIdleCallback` (or a 1200 ms timeout), if `canUse3D(readDevice())`, it runs `import('./stampScene.js')` and mounts the scene over the stack. On any error it keeps the stack.
  - It calls cleanup on unmount and pauses rendering when the tab is hidden or the hero is off screen.
- [ ] **Step 5:** `npm i three`, then `npm run build`. Expected: the `stampScene-*.js` chunk is separate, and the main chunk does not grow by more than 15 KB gzip.
- [ ] **Step 6:** `node --test tests/` → PASS.
- [ ] **Step 7: CDP check** (scratchpad `hero-check.mjs`). On mobile emulation with `Emulation.setCPUThrottlingRate 4` and `navigator.connection.saveData` forced true, load `/`. Expected: the network log has no request whose URL contains `stampScene` or `three` (Review Focus 3). On desktop, expect the 3D canvas to be present.
- [ ] **Step 8:** Ask the user before committing.

### Task 5: Baaki public pages aur login/register

**Files:**
- Modify: `src/pages/{ServicesPage,CategoryPage,ServiceDetailPage,NoticesPage,AboutPage,ContactPage,FaqPage,PolicyPage,NotFoundPage}.jsx` only where markup must change, `src/components/{ServiceCard,ServiceSearch}.jsx`, `src/portal/AuthPage.jsx`, `src/styles.css`

**Interfaces:**
- Consumes: Task 2 classes; `useReveal` from Task 3.

- [ ] **Step 1:** Move each page's colours to tokens and its controls to the `ui-*` classes. No 3D, and no layout change beyond what the new look needs.
- [ ] **Step 2:** Run `public-check.mjs` and build/lint. Expected: all pass.
- [ ] **Step 3:** Take 390 px and 1366 px screenshots of every route above plus `/login` and `/register`. Expected: no overflow, and focus rings are visible (Tab through the login form).
- [ ] **Step 4:** Ask the user before committing.

### Task 6: Customer dashboard + app ke andar service chunna

**Files:**
- Modify: `src/portal/CustomerLayout.jsx` (sidebar link "Apply for a service" → `/customer/apply`), `src/portal/CustomerPages.jsx`, `src/portal/ApplicationPage.jsx`, `src/styles.css` (`.cust-*` → tokens), `src/App.jsx` (route `customer/apply`)
- Create: `src/portal/CustomerApply.jsx`

**Interfaces:**
- Consumes: `useApp().serviceCatalog` (groups with `services[]`, each having `id`, `name`, `isOpen`, `isVisible`).
- Produces: route `/customer/apply`. It has a search box and the open, visible services grouped by category. Each service links to `/customer/applications/new?service=<name>`.

- [ ] **Step 1:** Restyle the portal. The green palette goes away and the sidebar uses `--brand-dark`. No 3D.
- [ ] **Step 2:** Add `CustomerApply`. It shows "No services match" for an empty search. Closed and hidden services are not listed.
- [ ] **Step 3:** Update `r2-check.mjs`: the overview's "Apply for a service" link goes to `/customer/apply`; searching "Voter" and opening the result reaches the form with 5 document rows (+ Other).
- [ ] **Step 4:** Run build, lint and `r2-check.mjs`. Expected: 0 failures.
- [ ] **Step 5:** Take 390 px and 1366 px screenshots of all `/customer/*` pages.
- [ ] **Step 6:** Ask the user before committing.

### Task 7: Admin dashboard

**Files:**
- Modify: `src/admin/AdminLayout.jsx`, `src/styles.css` (`.admin-*`, `.walkin-*`, `.overdue-badge`, `.holiday-check` → tokens)

- [ ] **Step 1:** Restyle with tokens and `ui-*` classes. Tables stay dense: row height ≤ 52 px at 1366 px. No 3D.
- [ ] **Step 2:** Run build, lint and `r2-check.mjs`. Expected: 0 failures.
- [ ] **Step 3:** Take screenshots of overview, applications list, application detail, walk-in, customers, services edit and settings at 1366 px, plus the list at 390 px.
- [ ] **Step 4:** Ask the user before committing.

### Task 8: Customer PWA

**Files:**
- Create:
  - `public/manifest.webmanifest`
  - `public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png` (rendered from the brand mark SVG via headless Chrome)
  - `public/offline.html` (self-contained, inline CSS, "You are offline" + "Try again")
  - `public/sw.js`
  - `src/lib/pwa.js`
  - `src/components/AppUpdateBanner.jsx`, `src/components/InstallAppCard.jsx`, `src/components/OfflineBanner.jsx`
  - `tests/swRoutes.test.mjs`
- Modify: `index.html` (`<link rel="manifest">`, apple-touch-icon), `vite.config.js` (plugin that writes the build id into `dist/sw.js`), `src/main.jsx` (register SW in production only), `src/portal/CustomerLayout.jsx` (OfflineBanner, AppUpdateBanner), `src/portal/CustomerPages.jsx` (InstallAppCard on the overview), `src/portal/AuthPage.jsx` (after login, return to the page asked for)

**Interfaces:**
- Produces in `public/sw.js`: `routeFor(url: URL, request: {mode, method}) -> 'network-only' | 'asset-cache-first' | 'page-network-first' | 'pass'`. It is exported for the test through `self.__routeFor`, and the test loads the file with a stubbed `self`.
  - Google/Firebase hosts (`firestore.googleapis.com`, `*.googleapis.com`, `identitytoolkit`, `securetoken`) → `'pass'` (never cached).
  - Non-GET → `'pass'`.
  - Same-origin `/assets/*` → `'asset-cache-first'`.
  - `request.mode === 'navigate'` → `'page-network-first'`. The fallback order is cached `/index.html`, then `/offline.html`.
- Produces in `src/lib/pwa.js`:
  - `registerServiceWorker(onUpdate: () => void)`
  - `applyUpdate()` (posts `SKIP_WAITING`, reloads on `controllerchange`)
  - `useInstallPrompt() -> { canInstall: boolean, isIos: boolean, installed: boolean, promptInstall(): Promise<void> }`
  - `useOnline() -> boolean`
- Chunk errors: a `window` listener for `vite:preloadError` (and unhandled dynamic-import failures) reloads the page once per session, using a sessionStorage flag (Review Focus 2).
- Manifest: `name` "SevaPoint", `short_name` "SevaPoint", `start_url` "/customer/dashboard", `scope` "/", `display` "standalone", `theme_color`/`background_color` from tokens.

- [ ] **Step 1: failing test** `tests/swRoutes.test.mjs`:
  - `https://firestore.googleapis.com/v1/...` GET → `'pass'`
  - POST to `/x` → `'pass'`
  - `/assets/index-abc.js` → `'asset-cache-first'`
  - navigate `/customer/dashboard` → `'page-network-first'`
  - same-origin `/favicon.ico` GET non-navigate → `'pass'`
- [ ] **Step 2:** `node --test tests/` → FAIL.
- [ ] **Step 3:** Implement `sw.js`:
  - install: precache `/index.html` and `/offline.html` into cache `sevapoint-<build id>`.
  - activate: delete old `sevapoint-*` caches.
  - fetch: handled by `routeFor`.
  - message `SKIP_WAITING`.
  - Then implement the Vite plugin, `pwa.js` and the three components.
  - `InstallAppCard` is shown only on the customer overview and only when `canInstall || isIos` and not `installed`. The iOS version shows "Tap Share → Add to Home Screen".
- [ ] **Step 4:** `node --test tests/` → PASS. Then `npm run build` and lint.
- [ ] **Step 5: CDP check** (scratchpad `pwa-check.mjs`, against `vite preview` on port 4173):
  - `Page.getInstallabilityErrors` → `[]`.
  - After the first load, `Network.emulateNetworkConditions offline:true` and reload `/customer/dashboard`: the page shows the app shell or the offline screen, never an empty body (Review Focus 1).
  - Logged out, open `/customer/dashboard`: it lands on `/login`, and after login it is back on `/customer/dashboard` (Review Focus 4).
  - Rebuild with a new build id and reload: the `AppUpdateBanner` appears, and clicking "Update" reloads to the new id (Review Focus 2).
- [ ] **Step 6:** Ask the user before committing.

### Task 9: Poori jaanch aur docs

**Files:**
- Modify: `doc/tasks.md` (add and tick the redesign and PWA task), `doc/progress.md`

- [ ] **Step 1:** Run `node --test tests/`, build, lint, `public-check.mjs` and `r2-check.mjs`. Expected: all pass, 0 errors.
- [ ] **Step 2:** Speed check on `/` (mobile emulation, 4× CPU, Slow 4G, saveData on). Expected:
  - First Contentful Paint < 2.5 s.
  - No `three`/`stampScene` request.
  - Total JS transferred (excluding the Firebase SDK chunk) is no more than the current build's + 20 KB.
- [ ] **Step 3:** Contact sheet of screenshots of every module at 390 px and 1366 px. Review the same status badge across admin and customer.
- [ ] **Step 4:** Write the Hinglish report and update the docs. Ask the user before committing.
