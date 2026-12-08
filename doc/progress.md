# SevaPoint — Project Progress Report

> **Kis document se compare kiya:** `doc/prd.md` (PRD Version 2.0, 31 Oct 2026)
> **Code jo check kiya:** `src/` folder (routing ke baad alag-alag files mein), `src/styles.css`
> **Last updated:** 06 Dec 2026 (naya design + customer PWA ke baad)
> **Abhi ka setup:** React 18 + Vite + **Firebase** (Auth, Firestore — Mumbai), development project `sevapoint-dev`. Uploaded files abhi browser (IndexedDB) mein hain, kyunki Storage ke liye Blaze plan chahiye.

---

## 📝 Change Log

| Date | Task | Kya hua |
|---|---|---|
| 06 Dec 2026 | Home page: service names ki chalti patti | Popular services ki jagah hero ke neeche, bina heading ke, service names ki do chalti lines (ek baayein, ek daayein), sirf dikhane ke liye, click nahi hota (`ServicesMarquee.jsx`, `lib/marquee.js` + 4 tests). Catalog wahi jo site pehle se load karti hai, isliye Firestore ka koi extra read nahi. Mouse le jaane par rukti hai (owner ke kehne par alag Pause button nahi); screen reader ke liye chhupi heading "Services we help with"; "reduced motion" wale phone par ruki hui, ungli se scroll hone wali line. |
| 08 Dec 2026 | Final documents UI + form sudhaar | Admin "Final documents for the customer" (upload, customer ko notification), customer par "Your documents are ready" + list badge (T-24, local mode; cloud Blaze ke baad). Apply form: phone par checklist band ("Show all N documents"), Review ke paas "X of Y required documents ready" progress bar. Phone form ~12% chhota. `firestore.rules` badla aur deploy kiya. Playwright safar admin upload → customer download tak pass. |
| 08 Dec 2026 | Playwright layout audit + journey | 35 routes × 3 sizes (360/768/1366) = 105 pages jaanche (scratchpad, fake Firebase). Fix (src/styles/touch.css, sabse aakhir mein load): tablet par application form aur admin customer page ka side-scroll; chhote links/checkbox labels (24px se upar, phone par ~40px); file chunne ka button site ke style mein; 12px se chhota text. Customer safar (phone): service → Apply → login → form → submit → admin "Action required" → jawab → Completed, test pass. UX fix: phone par service ke naam ke neeche "Apply now" + charge (pehle ~2 screen neeche tha); login par service ka naam neeche blue info (pehle laal error); password reset ka message blue; submit ke baad "kya laana hai" list mein. |
| 07 Dec 2026 | Admin lists: open + newest 100 | Applications aur enquiries ab poora collection nahi padhte: saari khuli (open) + sabse nayi 100, "Load older" se 100 aur (src/lib/mergeLists.js + watchOpenAndRecent). Dashboard total = server count query. Purani application ka detail page aur customer page apna data khud padhte hain. Preview: 138 applications ke saath jaancha. Koi index deploy nahi chahiye. |
| 07 Dec 2026 | Email verification (hataya) | Link-wala verification email + "Please verify your email" banner banaya, phir user ke kehne par hata diya. Uski jagah signup par email OTP baad mein (doc/tasks.md, T-51). |
| 07 Dec 2026 | Lighthouse fixes | Accessibility 94–97 → 100 (grey text #566477, notice links ka naam, contact form heading order). Admin + customer portal lazy-load (alag JS files). Purana DM Sans/Manrope @import hataya (render-blocking). Local build: Performance home 52, contact 80, services 82. Baaki bojh Firebase SDK ka hai. |
| 07 Dec 2026 | Thank-you page + enquiry spam rok | Enquiry bhejne ke baad /contact/thank-you ("Thank you, <naam>!", aage kya hoga, WhatsApp/Call). Naam URL mein nahi jaata; seedha URL kholne par /contact. Spam: honeypot (pehle se) + 3 second se pehle bheja form = bot (kuch save nahi) + ek browser se 60 second mein ek enquiry (src/lib/enquiryGuard.js, tests/enquiryGuard.test.mjs). Asli rok App Check se, permanent deploy ke baad. SEO (T-11) baad mein. |
| 07 Dec 2026 | Security reels checklist | (1) Crash par safed screen ki jagah "Something went wrong" + Reload (src/components/ErrorBoundary.jsx, koi technical detail nahi dikhti). (2) Naya password kam se kam 8 akshar aur aam password (12345678, password…) mana: register, change password, admin account (src/lib/password.js, tests/password.test.mjs); login par koi seema nahi taaki purane users atke nahi. (3) App Check (reCAPTCHA v3) ka code: VITE_RECAPTCHA_SITE_KEY dene par chalu. Git history mein koi .env nahi mila. |
| 07 Dec 2026 | Phone: neeche ka menu | Menu 5 columns ka tha par items 4 (Password hatne ke baad), isliye ek column khaali aur naam chipke hue the. Ab jitne items utne barabar columns, aur phone par chhote naam: Home, Requests, Alerts, Profile (screen reader ko poora naam). |
| 07 Dec 2026 | Phone: notification panel | Customer dashboard par ghanti ka panel phone par baayein se kat raha tha (panel ghanti se juda tha, ghanti ke daayein logout button hai). Ab 820px se chhoti screen par panel poori top row ki chaudaai mein khulta hai. |
| 07 Dec 2026 | Vercel deploy (T-47) | Site live: https://seva-point.vercel.app. Saare pages (refresh par bhi) 200, security headers live, Firebase env variables build mein, home par services aur notices Firestore se aate hain, service worker chalu. storage.cors.json mein yahi domain. |
| 07 Dec 2026 | Browser console (inspect) se chhedchhad band | Har limit ab Firestore rules mein bhi: customer apne profile mein sirf profile ke fields badal sakta hai (lambai ki seema ke saath), register par email wahi jo login ka hai, application update mein reply/cancel reason 1000 akshar aur formData/documentCount ki seema, status history mein customer sirf application ka asli status likh sakta hai (nakli "Completed" nahi), notification aur audit log mein sirf app ke fields. Forms mein wahi maxLength. Build mein source map nahi, koi secret nahi (Firebase web key public hoti hai). Rules 07 Dec 2026 ko deploy hue (compile OK). |
| 07 Dec 2026 | My documents + documents dekhna | Customer ab application ke documents **View/Download** kar sakta hai. My profile mein **My documents**: Aadhaar, PAN, photo, signature jaise 17 tarah ke documents ek baar save; apply form mein apne aap lagte hain ("Using your saved Aadhaar card", "Use a different file"), aur nayi file chahe toh My documents mein bhi save (checkbox). Reuse mein file copy nahi hoti, sirf link. Replace/Remove se purani applications ki file nahi hatti. Kisi aur ka document ("of the student", "of each family member") reuse nahi hota (src/lib/documentKinds.js). **Security:** file ke pehle bytes se asli PDF/JPG/PNG jaanch (nakli ".pdf" mana; src/lib/fileSignature.js), surakshit file naam, download sirf getBlob se (rules har baar jaanchte hain, token wala public link kabhi nahi banta), admin ka har view/download audit log mein. Firestore rules: users/{uid}/documents sirf customer aur admin padh sakte hain, kabhi delete/overwrite nahi; application documents mein sirf app ke fields, path usi application ke folder ya customer ki apni saved file (rules mein milaan). storage.rules: users/{uid}/documents sirf owner/admin, file naam ka pattern, 5 MB, PDF/JPG/PNG. storage.cors.json jodi. Tests: tests/documentKinds.test.mjs. Firestore rules 07 Dec 2026 ko deploy hue (compile OK); storage.rules Blaze ke baad. |
| 07 Dec 2026 | Security jaanch aur fixes | (1) Login ka next= ab /host, tab, newline, %5C jaise rasto se doosri site par nahi bhejta (safeNextPath). (2) Staff ke likhe links (notice link, map) sirf http(s) ho to khulte hain; notice form galat link mana karta hai (src/lib/safeUrl.js, tests/safeLinks.test.mjs). (3) react-router-dom 6 se 7.18.7 (open redirect aur ReDoS advisories); @grpc/grpc-js override ^1.14.7; npm audit --omit=dev: 0. (4) Firestore rules: customer application sirf app ke fields, source online, SP-YYYY-NNNNNN reference, aur service ke asli charges ke saath; statusHistory aur auditLogs mein customer khud ko admin/staff nahi likh sakta. Storage: suspended user upload nahi kar sakta. (5) vercel.json mein security headers (nosniff, X-Frame-Options DENY, CSP frame-ancestors/object-src/base-uri, Referrer-Policy, Permissions-Policy, HSTS). Firestore rules aur indexes 07 Dec 2026 ko sevapoint-dev par deploy hue (compile OK); storage.rules Blaze plan ke baad. Baaki: enquiry form par rate limit nahi, App Check (reCAPTCHA) launch se pehle lagana. |
| 07 Dec 2026 | UI/UX polish poore project mein | Tareekh-samay ab "Today, 10:15 am" / "27 Nov 2026, 9:00 am" (seconds nahi; src/lib/dates.js, tests/formatDateTime.test.mjs). "Loading…" ki jagah skeleton bars (src/components/Skeleton.jsx) 23 jagah. Admin ke sandesh ab kone mein toast, 6 second mein khud band. Phone par "Need help?" gol icon button, upar-jaane wala button uske upar, footer ke neeche jagah. Phone par hero art chhota (210px). My profile: browser popup ki jagah field ke neeche laal sandesh, pehli galat field par focus (src/lib/formErrors.js, tests/formErrors.test.mjs). Customer applications (phone): status tag naam ke neeche baayein (purani styles.css ka margin-left:50px customer app mein band). Admin applications: saare filters ek line mein, reference aur tareekh nahi tootte. |
| 06 Dec 2026 | My profile form saaf kiya; auto-logout 15 min | Profile form 4 numbered sections mein (Contact, Personal, Family / guardian, Address), har section ki ek madad line, field ke neeche hint, required par *, mobile/PIN ka pattern. Naye fields: alternateMobile, motherName, maritalStatus, socialCategory (Category), taluka. Gender, marital status, category, education, occupation ab dropdown (purani likhi value bhi option mein bani rehti hai). Admin customer profile par Mother, Category aur Another mobile dikhte hain. Customer ka auto-logout 30 se 15 min, lekin installed app (PWA standalone) mein band. Admin pehle se 15 min. |
| 06 Dec 2026 | Home Jobs & Forms: chalti notices ka panel | Category filter ke neeche ek panel (max 460px) jismein notices neeche se upar chalti hain (requestAnimationFrame, takriban 30px/sec, do copy se loop). Hover, keyboard focus ya touch par rukta hai. List panel mein poori aa jaaye ya animation band ho toh nahi chalta, haath se scroll hota hai. Pichhle 7 din mein add hui notice (createdAt, warna startDate) par New tag aur highlight, aur woh upar aati hai (src/lib/noticeNew.js, tests/noticeNew.test.mjs). New tag /notices page par bhi dikhta hai. Baad mein: notice se category tag aur Open hataya (last date na ho toh date box hi nahi dikhta), lines chhoti ki, panel 400px. Heading aur filter poori chaudai mein upar; panel aur Found a form card barabar 400px, card ka button neeche. |
| 06 Dec 2026 | /customer/apply par category filter; install popup | Apply page par search ke neeche category buttons (All + har category, ginti ke saath). "Install the SevaPoint app" card hataya (dashboard aur My applications se); ab sirf dashboard par popup (native dialog) aata hai: Install, Not now, ×, Esc ya bahar click se band; band karne par dobara nahi dikhta (localStorage sevapoint:install-card-dismissed). |
| 06 Dec 2026 | /services rows wala design wapas liya; /customer/apply bhi category-wise cards | Owner ko rows wala /services design pasand nahi aaya, isliye category-wise cards wala design wapas laya. Wahi design /customer/apply par bhi: har category ki heading, ginti, short text aur ServiceCard (naya prop to, jo application form par le jaata hai). Card ki CSS ab website aur customer app dono mein chalti hai. |
| 06 Dec 2026 | All services redesign, category page hataya | Home ke All services mein upar category tabs ki ek line aur neeche us category ki services ke card (filter box hataya); "See all N services" /services par. /services ab category-wise blocks mein (heading, ginti, short text, cards); search/filter/sort ke baad bhi groups rehte hain (src/lib/groupServices.js, tests/groupServices.test.mjs). Alag category page (/categories/:slug) hataya: purane link /services?category=... par jaate hain. Service page ka rasta ab Home › Services › service. |
| 06 Dec 2026 | Policy tabs, notice delete, password in profile, progress line | /privacy-policy (aur Terms, Refund) ke tabs mein khula tab ab dikhta hai: purani styles.css ke 3 rules hataye. Admin Notices mein Delete button (confirm ke saath, audit log mein notice.deleted). Customer ka Password page hata ke Change password My profile ke neeche; /customer/security ab /customer/profile#password par le jaata hai. Application list ki chhoti progress bar ke neeche "Step 2 of 5 · Under review · Next: Accepted" jaisi line; Action required ka bindu ab saaf dikhta hai. Code: src/lib/progress.js, test tests/progress.test.mjs. |
| 06 Dec 2026 | Home page: "Popular services" hataya | Owner ke kehne par home page se Popular services section hataya (component `PopularServices.jsx` aur uski CSS bhi). Ab hero ke baad seedha "All services" aata hai. Admin ka "Popular" checkbox rehta hai: Services page par "Popular" badge aur "Popular first" sorting ke liye. |
| 06 Dec 2026 | Naya rang: "Ocean blue" | Owner ne apna palette diya (Deep Ocean Blue #1F658D, Dark Slate Navy #233044, Cool Slate Gray #64748B, Pale Sky Blue #E8F0FE, white) aur home page ke 3 roop mein se V3 (white background) chuna. Sirf `tokens.css` badla, layout wahi. Teeno hisse (website, customer dashboard, admin) apne aap naye rang mein. Saath mein boot screen, offline page, manifest ka theme colour, hero 3D ke fallback rang aur app icons bhi naye blue mein. Contrast test pass. |
| 06 Dec 2026 | Firestore quota bachat | Free plan ka daily quota (50K reads) jaldi khatam ho raha tha: har page load par poori service list (66 + 10 docs) padhi jaati thi. Ab list browser mein cache (`lib/catalogCache.js`), har load par sirf `settings/catalog` ka 1 read; admin ke har catalog change par version +1 aur sab browsers list ek baar dobara padhte hain (12 ghante ki safety limit bhi). Admin overview customers ki poori list ki jagah count query. Page load par reads ~80 → ~5–10 (live). "Quota exceeded." ki jagah customer ko saaf message. |
| 06 Dec 2026 | Docs audit | Saare features code se milaaye: draft, review step, required documents, duplicate warning, cancel reason, timeline, status workflow, walk-in, overdue, customer profile/suspend/notes, internal notes, in-app notifications pehle se bane the par docs mein ❌ the. Purane file naam (`CustomerDashboard.jsx`, `/admin/login`) theek kiye. Overall 32% → 46% (Customer 58%, Admin 50%). |
| 06 Dec 2026 | Phone layout + admin menu/bell (T-51) | Website, customer dashboard aur admin 360–768px par theek kiye: admin tables phone par cards, admin mein ☰ menu (sections ka drawer) aur Log out ke bagal mein enquiries ki 🔔 bell (naye enquiries ki ginti + latest list, click se wahi enquiry khulti hai). Phone par admin logout ka bug theek (button tha hi nahi). Home ~20% aur Services ~25% chhote. Firestore rules/indexes commit ho gaye par abhi deploy baaki (quota). |
| 06 Dec 2026 | Naya design + PWA (T-51, T-42) | Palette B (Indigo + saffron) teeno hisson mein, naye fonts, home par 3D hero (sirf achhe device par), customer dashboard phone-first + "Apply for a service" page, admin dense tables, customer app install/offline/update (PWA), 30/15 min auto logout, purani CSS saaf. Plan: `doc/redesign-pwa-plan.md` |
| 05 Dec 2026 | Task 0 | `.gitignore` banaya, aur `node_modules/` aur `dist/` git se hataye (files disk par hain) |
| 05 Dec 2026 | Decision | Database: **Firebase** (Auth + Firestore + Storage, Mumbai region), development phase ke liye. Plan: `doc/firebase-plan.md`. Production ke time dobara review hoga. |
| 05 Dec 2026 | Ek hi login + Accounts | Alag admin login hataya: `/login` se sab login karte hain, role dekh kar admin → `/admin/dashboard`, customer → `/customer/dashboard` (`/admin/login` ab `/login` par jaata hai). Naya page Admin → **Accounts** (`/admin/accounts`): admin/customer login banana (temporary password, admin logout nahi hota), role badalna, suspend/activate, password reset email. Suspended account login nahi kar sakta. Rules: admin `users/{uid}` bana sakta hai. |
| 05 Dec 2026 | Public website T-01 se T-10 | Service detail page, admin service edit + price history, services filters/sort, category page, home search + popular + why-us, notices (Firestore + admin), enquiry form + inbox, business settings, About/Contact (map, WhatsApp, chhuttiyan), policy details admin se. 124 browser checks pass. R1: 47% → 79%. |
| 05 Dec 2026 | Firebase lagaya | Login/register Firebase Auth se, data Firestore (Mumbai) mein, Security Rules deploy, `src/services/` layer, forgot password, reference no. `SP-2026-000001`, status history, audit log, 66 services Firestore mein import. Fixed admin password aur localStorage hata diye. Test: register → apply → cancel → admin update → rules (customer dusre ka data nahi dekh sakta), sab pass. |
| 05 Dec 2026 | Task 9 + 10 (R1-10, R1-11) | `/faq` page (search, topic filter), teeno policy pages draft mein (placeholders highlight), footer links, register mein Terms checkbox |
| 05 Dec 2026 | Task 1 (R1-14) | React Router lagaya, `main.jsx` ko alag files mein toda, har page ka title, 404 page, login ke bina customer/admin pages band, `vercel.json` SPA rewrite |

---

## 📊 Overall Progress

```
Overall (poora PRD)       █████████░░░░░░░░░░░  46%
```

| Section | Progress | Done | Partial | Baki |
|---|---|:-:|:-:|:-:|
| Release 1: Public Website | `████████████████░░░░` **79%** | 12 | 6 | 1 |
| Release 2: Customer Portal | `████████████░░░░░░░░` **58%** | 12 | 5 | 8 |
| Release 2: Admin Dashboard | `██████████░░░░░░░░░░` **50%** | 8 | 6 | 8 |
| Release 2: Payments & Notifications | `███░░░░░░░░░░░░░░░░░` **14%** | 1 | 0 | 6 |
| Backend, Security & Hosting | `███░░░░░░░░░░░░░░░░░` **14%** | 0 | 4 | 10 |
| Release 3: Optional Extras | `░░░░░░░░░░░░░░░░░░░░` **0%** | 0 | 0 | 7 |
| **Total (94 features)** | `█████████░░░░░░░░░░░` **46%** | **33** | **21** | **40** |

**Progress kaise count kiya:** ✅ Done = 1 point, 🟡 Partial = 0.5 point, ❌ Baki = 0 point.
Percentage = points ÷ total features × 100. Progress bar mein 20 blocks hain, har block = 5%.

**Status ka matlab:**
- ✅ **Done**: PRD ke hisaab se kaam karta hai (demo level par)
- 🟡 **Partial**: thoda bana hai, kuch hissa baki hai
- ❌ **Baki**: abhi bilkul nahi bana

**Priority ka matlab:**
- 🔴 **P1**: launch ke liye zaroori
- 🟠 **P2**: usi release mein chahiye
- 🟢 **P3**: baad mein bhi chalega

> ⚠️ **Important:** Login Firebase Auth se hai aur data Firestore (`sevapoint-dev`, Mumbai) mein, Security Rules ke saath. Lekin **uploaded files abhi bhi sirf usi browser (IndexedDB) mein hain** jisse upload hui (Cloud Storage T-21 ke liye Blaze plan chahiye), aur ye dev project hai. Isliye "Done" ka matlab **dev level par done** hai: asli customers se pehle Section 5 (backups, monitoring, prod project) zaroori hai.
>
> **Audit (06 Dec 2026):** saare statuses code se milaa kar dobara lagaye gaye.

---

## 1. Release 1: Public Website — `████████████████░░░░` 79%

### ✅ / 🟡 Jo ban chuka hai

| ID | Feature | Status | Kahan hai (code) | Kya kaam karta hai | Kya baki hai |
|---|---|:-:|---|---|---|
| R1-01 | Home page | ✅ | `pages/HomePage.jsx`, `sections/HeroSection.jsx`, `components/ServiceSearch.jsx`, `sections/PopularServices.jsx`, `sections/WhyChooseSection.jsx` | Hero search box suggestions ke saath (↑/↓/Enter), "Popular services" (admin ke tick kiye hue, warna default 6), "Why SevaPoint" ke 4 points, home par 4 notices | — |
| R1-02 | Services listing | ✅ | `pages/ServicesPage.jsx`, `components/ServiceCard.jsx` | Har service ka card: charge, Open/Closed, Popular. Search, category chips, "sirf open", sort (naam, popular, sabse kam charge). Filters URL mein (`?q=&category=&open=1&sort=`). | — |
| R1-03 | Service detail page | ✅ | `pages/ServiceDetailPage.jsx` (`/services/:slug`) | Description, documents, eligibility, steps, **cafe charge aur govt fee alag**, processing time, open/closed, Apply now, related services, breadcrumb, 404 | — |
| R1-04 | Service categories | ✅ | `pages/CategoryPage.jsx` (`/categories/:slug`) | Category ka page uski saari services ke saath, baaki categories ke links | — |
| R1-05 | About Us | 🟡 | `pages/AboutPage.jsx`, data Admin → Settings | Intro, "since …", highlights, address, hours, services ki ginti | Photos (Storage chahiye), client se asli text |
| R1-06 | Contact Us | 🟡 | `pages/ContactPage.jsx`, `lib/business.js`, Admin → Settings | Call, WhatsApp, email, directions buttons, Google Map, hours aur chhuttiyan. Sab Settings se. | ⛔ Client se asli address, phone, WhatsApp |
| R1-07 | Contact / enquiry form | ✅ | `sections/ContactSection.jsx`, `services/enquiryService.js` | Firestore `enquiries` mein save (bina login), 10 digit mobile check, honeypot spam check, Rules mein size limit | — |
| R1-08 | Enquiry inbox | ✅ | `admin/AdminEnquiries.jsx` (`/admin/enquiries`) | New → Replied → Closed, private note, Call/WhatsApp buttons, sidebar mein naye ka count | — |
| R1-09 | Notices / Jobs & Forms | ✅ | `services/noticeService.js`, `admin/AdminNotices.jsx` (`/admin/notices`), `sections/UpdatesSection.jsx` | Admin add/edit/hide, last date, official link, "show from / hide after" dates. Expire hote hi apne aap hat jaata hai. | PDF upload (Storage ke baad) |
| R1-12 | Admin se services manage karna | ✅ | `admin/AdminPages.jsx`, `admin/AdminServiceEdit.jsx` | Table + poora edit form (charge, fee, docs, steps, time, open, popular), price history, category edit, hide/show | — |
| R1-13 | Website content management | 🟡 | `admin/AdminSettings.jsx` (`/admin/settings`), `services/settingsService.js` | Business details, hours, chhuttiyan, About text, policy details admin se | FAQs aur policy ka poora text admin se edit karna |
| R1-15 | Responsive design | ✅ | `styles/site.css`, `styles/pages.css` | Mobile menu, aur layout har screen size par sahi. Dec 2026: 390px par popular services swipe carousel, compact steps/service cards, footer 2 column | — |
| R1-14 | Page routing (React Router) | 🟡 | `App.jsx` | Saare routes, `/services/:slug`, `/categories/:slug` bhi | SEO meta / sitemap / pre-render (T-11) |
| R1-16 | Login / Register buttons | ✅ | `components/Layout.jsx` | User Login, My Account, Admin Portal | — |
| R1-17 | Apply ke liye login redirect | ✅ | `startApplication` in `context/AppContext.jsx` | Bina login Apply dabao to `/login?next=…`, login ke baad wahi service ka form | — |

### ❌ Jo baki hai

#### R1-03 · Service Detail Page 🔴 P1 · ✅ Done (05 Dec 2026)
- **Description:** Har service ka apna page, jismein us service ki poori jaankari ho.
- **Kaise kaam karega:**
  - Service card par click karne se `/services/:slug` khulega.
  - Page par dikhega: naam, category, chhota aur poora description, **service charge** (cafe ka), **government fee** (alag se), required documents, eligibility, instructions, processing time, aur "time government office par depend karta hai" wala note.
  - Applications open ya closed hain, wo dikhega. Open ho to "Apply Now" button.
  - Cafe ka charge kabhi bhi government fee jaisa nahi dikhna chahiye.
- **Position:** Route `/services/:slug`. Services grid ke har item se link.
- **Pehle kya chahiye:** R1-14 (routing). Service data model ko string se object banana (A-18).
- **Code mein kya badlega:** `services` array (`data/services.js`) mein har item abhi sirf naam (string) hai. Usko object banana padega, jaise `{ code, slug, name, charge, govtFee, documents[], eligibility, processingDays, isOpen, order }`. `getRequiredDocuments()` (`data/services.js`) ki jagah service ka apna data use hoga.

#### R1-08 · Enquiry Inbox 🟠 P2 · ✅ Done (05 Dec 2026)
- **Description:** Contact form se aayi enquiries admin panel mein dikhengi.
- **Kaise kaam karega:** Form submit hone par enquiry database mein save hogi. Admin panel ke "Enquiries" tab mein list aayegi, status ke saath: **New → Replied → Closed**. Admin status badal sakega aur note likh sakega.
- **Position:** Public `#contact` form. Admin route `/admin/enquiries`.
- **Pehle kya chahiye:** Backend aur database (B-01, B-02), CAPTCHA (R1-19).

#### R1-10 · FAQ Page 🟠 P2 · ✅ Done (05 Dec 2026)
- **Description:** Aksar pooche jaane wale sawal aur unke jawab.
- **Kaise kaam karega:** Sawal par click karne se jawab khulega (accordion). Admin FAQs add aur edit kar sakega (R1-13).
- **Position:** `/faq`, footer mein link.
- **✅ Ho gaya:** `pages/FaqPage.jsx`, data `data/faqs.js` (17 sawal, 5 topics). Search box, topic filter, accordion aur "Ask the centre" button. Admin se edit karna R1-13 ka kaam hai (Firebase ke baad).

#### R1-11 · Policy Pages 🔴 P1 · 🟡 Partial (05 Dec 2026) — admin se bharne layak
- **Description:** Privacy Policy, Terms & Conditions, Refund/Cancellation Policy.
- **Kaise kaam karega:** Teen alag pages. Register karte waqt inke links ke saath "I agree" checkbox (C-01).
- **Position:** `/privacy-policy`, `/terms`, `/refund-policy`. Links footer mein hain.
- **✅ Ho gaya:** `pages/PolicyPage.jsx`, content `data/policies.js`. Teeno pages ka draft (DPDP Act 2023 ke hisaab se), upar "Draft for review" ka banner, aur `[brackets]` wali baatein peele rang mein highlight. Register form mein Terms + Privacy ka zaroori checkbox, aur `acceptedTermsAt` save hota hai.
- **Baki (isliye Partial):** client se pila hissa bharwana: grievance officer, data kitne din rakhna hai, refund ke rules, kitne din mein refund, court ka sheher, aur date. Uske baad draft banner hatana.
- **Note:** Policies ka text client ya lawyer se approve karwana hai.
- **✅ T-10:** saari khaali jagah ab Admin → Settings → **Policy details** se bharti hain (grievance officer, retention, refund rules, court ka sheher, date). Sab bharne + "Approved" tick karne par draft banner apne aap hat jaata hai. Developer ki zarurat nahi.

#### R1-13 · Website Content Management 🟠 P2 · 🟡 Partial (05 Dec 2026)
- **Description:** Website ka content admin khud badal sake, developer ki zarurat na pade.
- **Kaise kaam karega:** Admin panel ke "Settings / Content" tab se homepage text, business info, working hours, holidays, notices, photos, FAQs aur policies edit honge.
- **Position:** `/admin/settings`, `/admin/notices`.
- **Pehle kya chahiye:** Database (B-02).

#### R1-14 · Page Routing aur SEO URLs 🔴 P1 · 🟡 Partial (05 Dec 2026)
- **Description:** Abhi sab ek hi page par hai (`#services`, `#contact`). PRD mein alag pages chahiye.
- **Kaise kaam karega:** React Router lagana (ya PRD ke hisaab se Next.js par shift karna). Har page ka apna URL aur `<title>`/meta description hoga, taaki Google mein theek dikhe.
- **✅ Ho gaya:** React Router laga diya. Saare routes `src/App.jsx` mein hain, aur pehle wale if-else screens (`authMode`, `dashboardOpen`) hata diye. Vercel ke liye SPA rewrite `vercel.json` mein hai.
- **Baki:** `/services/:slug` (R1-03), `/categories/:slug` (R1-04), aur SEO pre-rendering (Task 11). `/faq` aur policy pages ban gaye.
- **Routes:** `/`, `/services`, `/services/:slug`, `/categories/:slug`, `/about`, `/contact`, `/notices`, `/faq`, `/privacy-policy`, `/terms`, `/refund-policy`, `/login`, `/register`
- **✅ Code split:** `main.jsx` (1,127 lines) ab `pages/`, `components/`, `components/sections/`, `portal/`, `admin/`, `context/`, `data/` aur `lib/` folders mein hai.

#### R1-18 · Marathi / Hindi Labels 🟢 P3
- **Description:** English ke saath Marathi/Hindi labels.
- **Kaise kaam karega:** i18n library (jaise `react-i18next`), aur header mein bhasha badalne ka button.
- **Note:** PRD mein final bhasha abhi decide nahi hui hai.

#### R1-19 · CAPTCHA / Spam Protection 🟠 P2 · 🟡 Partial (honeypot + Rules limits; CAPTCHA baki)
- **Description:** Contact aur registration forms par spam rokna.
- **Kaise kaam karega:** Cloudflare Turnstile ya hCaptcha. Token server par verify hoga.
- **Position:** Contact form, register form.

---

## 2. Release 2: Customer Portal — `████████████░░░░░░░░` 58%

### ✅ / 🟡 Jo ban chuka hai

| ID | Feature | Status | Kahan hai (code) | Kya kaam karta hai | Kya baki hai |
|---|---|:-:|---|---|---|
| C-01 | Registration | 🟡 | `register` in `context/AppContext.jsx`, UI `portal/AuthPage.jsx` (`/register`) | Naam, mobile, email, password. Same email dobara register nahi hota. Terms + Privacy ka checkbox lag gaya. | PRD ke hisaab se email optional hona chahiye, aur duplicate check mobile number se. Password bina encryption ke save hota hai. |
| C-02 | Customer login | 🟡 | `login` in `context/AppContext.jsx`, `/login` | Email aur password se login | Mobile + OTP (C-03), server par sessions |
| C-07 | Customer dashboard | ✅ | `CustomerOverview` in `portal/CustomerPages.jsx` (`/customer/dashboard`), shell `portal/CustomerLayout.jsx` | "Needs your attention" (reply / draft continue), counts (being handled, need your reply, completed, profile %), recent requests, latest updates, Apply button. Phone par neeche tab bar | — |
| C-08 | Application form | 🟡 | `portal/ApplicationPage.jsx` (`/customer/applications/new?service=…`), service chunne ka page `portal/CustomerApply.jsx` (`/customer/apply`) | Document checklist, applicant details profile se bhar jaati hain, har document ka alag box, Details → Review → Submitted | Har service ka alag form nahi hai (C-09) |
| C-14 | Reference number | ✅ | `submitApplication` in `services/applicationService.js` | `SP-2026-000001` format. Firestore transaction se ek ke baad ek number banta hai, kabhi repeat nahi hota (`counters/applications`). | — |
| C-15 | Document upload | 🟡 | `portal/ApplicationPage.jsx`, `services/documentService.js`, IndexedDB `lib/documentStore.js` | PDF/JPG/PNG, 5 MB har file, 20 MB total, max 10 files, photos apne aap chhoti. File ki jaankari Firestore mein (`documents`, `docType` ke saath) | File khud abhi browser (IndexedDB) mein; Cloud Storage T-21 (Blaze) |
| C-17 | Application tracking | 🟡 | `CustomerApplications` + `CustomerApplicationDetail` in `portal/CustomerPages.jsx` (`/customer/applications/:id`) | List filters ke saath, progress bar, detail page: details, documents, charges, history timeline, "SevaPoint needs something" + reply | Payment status (P-01 ke baad) |
| C-19 | Application cancel | ✅ | `CancelRequest` in `portal/CustomerPages.jsx`, `cancelApplication` in `services/applicationService.js` | Draft, Submitted aur Action required par cancel. Reason chunna/likhna zaroori, `cancelReason` + status history, Rules mein bhi check | — |
| C-20 | Profile edit | ✅ | `CustomerProfile` in `portal/CustomerPages.jsx` (`/customer/profile`) | 13 fields, profile kitni complete hai | — |
| C-21 | Password change | ✅ | `CustomerSecurity` in `portal/CustomerPages.jsx` (`/customer/security`), `services/authService.js` | Purana password check (re-auth), naya kam se kam 6 characters, Firebase Auth mein hash | — |

### ❌ Jo baki hai

#### C-03 · Mobile OTP Verification 🔴 P1
- **Description:** Registration aur login ke time mobile number verify karna.
- **Kaise kaam karega:** Mobile number daalo, server SMS se 6 digit ka OTP bheje (5 minute tak valid). OTP sahi ho to account verify ho jaata hai. Ek mobile number se ek hi account banega.
- **Position:** `/register`, `/login`.
- **Pehle kya chahiye:** DLT registered SMS provider (client ka decision, PRD §18), backend.
- **Note:** Har SMS ka paisa lagta hai. PRD ka suggestion: OTP ke saath password bhi optional rakhna.

#### C-04 · Forgot Password 🔴 P1 · ✅ Done (05 Dec 2026)
- **Description:** Password bhool jaane par naya password set karna.
- **Kaise kaam karega:** Mobile/email daalo, OTP ya reset link aaye, naya password set karo. Purane saare sessions logout ho jaayein.
- **Position:** Login page par "Forgot password?" (`portal/AuthPage.jsx` → `sendPasswordReset` in `services/authService.js`).
- **✅ Ho gaya:** email daal kar "Forgot password?" dabao → Firebase reset link email par bhejta hai. Mobile OTP wala tareeka C-03 ke saath aayega.

#### C-05 · Inactivity par Auto Logout 🟠 P2 · ✅ Done (06 Dec 2026)
- **✅ Ho gaya:** `lib/useIdleLogout.js` + `components/IdleWarning.jsx`: customer 30 min, admin 15 min, 1 minute pehle warning.
- **Description:** Kuch der kuch na karne par apne aap logout.
- **Kaise kaam karega:** Server par session ki expiry time (jaise customer 30 min, admin 15 min). Logout se pehle warning popup.

#### C-06 · Galat Login par Lockout 🔴 P1
- **Description:** Baar-baar galat password daalne par account kuch der ke liye lock.
- **Kaise kaam karega:** 5 baar galat password par 15 minute ka lock. Server par count hoga, IP aur account dono ke hisaab se.

#### C-09 · Har Service ka Alag Form 🟠 P2
- **Description:** Har service ke apne sawal (jaise PAN ke liye alag, scholarship ke liye alag).
- **Kaise kaam karega:** Admin form builder (A-19) mein sawal set karega, aur customer ko wahi form dikhega. Application jis form version se bhari gayi thi, wahi version uske saath save rahega.
- **Pehle kya chahiye:** A-19.

#### C-10 · Draft Save 🟠 P2 · ✅ Done (06 Dec 2026)
- **✅ Ho gaya:** "Save draft" se status `Draft`; dashboard par "Continue" → `/customer/applications/:id/edit`; submit par `submittedAt` + history.
- **Description:** Adhoora form save karke baad mein poora karna.
- **Kaise kaam karega:** "Save as draft" button dabane par status `Draft` hoga. Dashboard par "Continue" button dikhega.

#### C-11 · Submit se Pehle Review Step 🟠 P2 · ✅ Done (06 Dec 2026)
- **✅ Ho gaya:** `ApplicationPage.jsx` mein Details → Review (saari details, documents, charge aur fee alag, Edit) → Submit.
- **Description:** Submit karne se pehle saari bhari hui details ek baar dekhna.
- **Kaise kaam karega:** Form → Review screen (Edit button ke saath) → Terms agree → Submit.

#### C-12 · Required Documents ki Check 🔴 P1 · ✅ Done (06 Dec 2026)
- **✅ Ho gaya:** har required document ka alag box (ya "I will bring it to the centre"); jab tak kuch baki hai submit nahi hota aur list dikhti hai. `docType` Firestore mein. File limit 5 MB.
- **Description:** Zaroori documents upload kiye bina submit na ho.
- **Kaise kaam karega:** Har required document ka alag upload box hoga, aur sab upload hone tak Submit button disabled rahega.

#### C-13 · Duplicate Application Warning 🟢 P3 · ✅ Done (06 Dec 2026)
- **✅ Ho gaya:** usi service ki khuli request ho to warning + "phir bhi alag request hai" ka checkbox.
- **Description:** Same service ki application pehle se chal rahi ho to warning dikhana.
- **Kaise kaam karega:** Submit ke time check hoga ki usi service ki koi active application hai ya nahi. Hai to "Phir bhi continue karein?" poochha jaayega.

#### C-16 · Document Status aur Replace 🔴 P1
- **Description:** Har document ka review status dikhana, aur reject hone par naya document daalna.
- **Kaise kaam karega:** Status: `Uploaded → Under review → Accepted / Rejected / Replacement required`. Reject hone par customer ko reason dikhega aur woh file replace kar sakega. Purani file history mein save rahegi.
- **Pehle kya chahiye:** A-17 (admin ka document review).

#### C-18 · Status Timeline (History) 🟠 P2 · ✅ Done (06 Dec 2026)
- **✅ Ho gaya (06 Dec):** `components/StatusTimeline.jsx` customer detail aur admin detail dono mein; customer ko staff ka naam nahi, "SevaPoint team" dikhta hai.
- **Description:** Har status change ki date, time aur remark ke saath list.
- **Kaise kaam karega:** Har baar status badalne par ek `status_history` record banega: kaun, kab, kis status se kis status par, kyun. Customer ko ek vertical timeline mein dikhega.
- **Position:** Abhi `portal/CustomerDashboard.jsx` (`timelineSteps`) mein ek fixed 5-step progress bar hai, uski jagah ye timeline aayegi.
- **✅ Ho gaya:** har status change `applications/{id}/statusHistory` mein save hota hai: from, to, kisne, role, reason, time.
- **Baki:** customer aur admin ko ye history timeline ke roop mein dikhana.

#### C-22 · Mobile / Email Badalna (Re-verification ke saath) 🟢 P3
- **Kaise kaam karega:** Naye mobile ya email par OTP aayega, verify hone ke baad hi badlega. Abhi profile mein email read-only hai.

#### C-23 · Payments aur Receipts dekhna 🔴 P1
- **Description:** Customer apne payments aur receipts dekh sake.
- **Kaise kaam karega:** `/customer/payments` par list hogi: application, amount, kitna diya, kitna baki, method, date. Har payment ki receipt PDF download hogi.
- **Pehle kya chahiye:** P-01, P-03.

#### C-25 · Account Delete Request 🟢 P3
- **Kaise kaam karega:** Customer request bhejega, admin approve karega. Payment aur accounting records kanoon ke hisaab se rakhne padenge, baaki data hata diya jaayega (PRD §11).

#### C-26 · Final Documents Download 🔴 P1
- **Description:** Staff ki upload ki hui final files (acknowledgement, certificate) customer download kar sake.
- **Kaise kaam karega:** Application detail mein "Final documents" section hoga, aur download secure link se hoga.

---

## 3. Release 2: Admin Dashboard — `██████████░░░░░░░░░░` 50%

### ✅ / 🟡 Jo ban chuka hai

| ID | Feature | Status | Kahan hai (code) | Kya kaam karta hai | Kya baki hai |
|---|---|:-:|---|---|---|
| A-01 | Admin login | 🟡 | `/login` (ek hi login), `services/authService.js` | Firebase Auth. Role `admin` wala user `/admin/dashboard` par jaata hai, customer admin pages nahi khol sakta (route + Rules). 15 min inactivity par logout | 2FA (A-02) |
| A-04 | Admin overview | 🟡 | `AdminOverview` in `admin/AdminPages.jsx` (`/admin/dashboard`) | Counts: total applications, awaiting action, customers, overdue (click karke filter), recent applications | Aaj ki applications, unpaid (P-01), naye customers, charts (A-05) |
| A-06 | Customer list | ✅ | `admin/AdminCustomers.jsx` (`/admin/customers`) | Naam, email, mobile, location, requests (kitni open), status; search aur filter (URL mein) | — |
| A-08 | Applications list & detail | ✅ | `admin/AdminApplications.jsx` (`/admin/applications`, `/admin/applications/:id`) | Table (phone par cards), detail page: customer, documents, charges, status update, internal notes, timeline | Payments (P-01) baad mein |
| A-10 | Status update + remark | ✅ | `updateApplicationByAdmin` in `services/applicationService.js`, UI `admin/AdminApplications.jsx` | Sirf allowed agle status (`ADMIN_TRANSITIONS`), Action required / Rejected / Cancelled par customer ke liye message zaroori, har change `statusHistory` mein, customer ko notification | — |
| A-16 | Document download | ✅ | `downloadApplicationDocument` in `services/documentService.js` | Download audit log mein jaata hai. File abhi IndexedDB se (sirf usi browser mein jahan upload hui) | Cloud Storage (T-21) |

### ❌ Jo baki hai

#### A-02 · Admin 2FA 🔴 P1
- **Description:** Admin, Owner aur staff ke liye login mein ek extra step.
- **Kaise kaam karega:** Password ke baad Authenticator app (TOTP) ka code ya OTP. Backup codes bhi milenge.
- **Position:** `/admin/login`.

#### A-03 · Roles aur Permissions 🔴 P1
- **Description:** 6 roles: Visitor, Customer, Staff, Accountant, Admin, Owner.
- **Kaise kaam karega:**
  - Har request par **server** check karega ki user ko permission hai ya nahi. Sirf button chhupa dena kaafi nahi hai.
  - Staff ko sirf unko assign hui applications dikhengi.
  - Accountant ko sirf payments dikhenge, documents nahi.
  - Staff ke accounts sirf Owner bana sakta hai.
- **Position:** Backend middleware. Admin sidebar (`admin/AdminLayout.jsx`, `adminNav`) mein role ke hisaab se menu.
- **Pehle kya chahiye:** B-01, B-03.

#### A-05 · Overview Charts 🟢 P3
- **Kaise kaam karega:** Applications over time (line chart), sabse zyada maangi gayi services (bar chart), kitna paisa aaya vs kitna baki, staff workload. Saare numbers database ke records se aayenge, haath se nahi bhare jaayenge.

#### A-07 · Customer Profile, Suspend aur Notes 🟠 P2 · ✅ Done (06 Dec 2026)
- **✅ Ho gaya:** `/admin/customers/:id`: details, requests, suspend/activate (login aur Rules dono mein band), staff notes. Password kahin nahi dikhta.
- **Kaise kaam karega:** `/admin/customers/:id` par customer ki applications aur payments. Suspend / Reactivate button. Private internal notes. Customer ka password admin ko kabhi nahi dikhna chahiye.

#### A-09 · Application Filters aur Search 🔴 P1 · 🟡 Partial (06 Dec 2026)
- **✅ Ho gaya:** search (reference, naam, mobile), service, status, date range, "Overdue" view; filters URL mein. **Baki:** pagination (500+ applications par zaroori), payment status (P-01), staff (A-12).
- **Kaise kaam karega:** Reference number, naam, mobile, service, status, payment status, date range aur assigned staff se filter. Table mein pagination.
- **Position:** `/admin/applications`.

#### A-11 · PRD ke hisaab se Status Workflow 🔴 P1 · ✅ Done (06 Dec 2026)
- **✅ Ho gaya:** `ADMIN_TRANSITIONS` (UI mein sirf allowed agle status) + `adminCanMove` / `customerCanMove` (Rules). Purana "Information required" = "Action required". Reject/cancel par reason zaroori.
- **Description:** Sahi statuses, aur sirf allowed changes.
- **Kaise kaam karega:**
  - Normal flow: `Draft → Submitted → Under review → Accepted for processing → In progress → Completed → Closed`.
  - Kuch missing ho to: `Under review → Action required → Under review`.
  - `Rejected` aur `Cancelled` par reason dena zaroori hai.
  - Galat status change ko sirf authorised person theek kar sakta hai, aur wo change log hoga.
- **Code mein kya badlega:**
  - `admin/AdminPages.jsx` (`statusOptions`) ke dropdown mein abhi `Information required` aur `In progress` jaise statuses hain. `Draft`, `Accepted for processing`, `Rejected` aur `Closed` add karne hain, aur `Information required` ka naam `Action required` karna hai.
  - Server par ek allowed-transitions table banegi.
- **Note:** "Government approved" jaisa shabd kabhi use nahi karna.

#### A-12 · Staff Assignment 🟠 P2
- **Kaise kaam karega:** Har application par "Assign to" dropdown. Ek application ek staff ko. Staff ko sirf apni assigned applications dikhengi.

#### A-13 · Internal Notes aur Customer Messages 🟠 P2 · 🟡 Partial (06 Dec 2026)
- **✅ Ho gaya:** internal notes (`internalNotes`, sirf admin), customer ke liye message status ke saath + customer ka reply, notification. **Baki:** bina status badle alag message thread.
- **Kaise kaam karega:** Do alag cheezein. **Internal note** sirf staff aur admin ko dikhega. **Message** customer ko dikhega aur uske paas notification jaayega. Abhi sirf ek "admin remark" hai, jo customer ko dikhta hai.

#### A-14 · Walk-in Application 🔴 P1 · 🟡 Partial (06 Dec 2026)
- **✅ Ho gaya:** `/admin/applications/new` (`admin/AdminWalkIn.jsx`): customer mobile/naam se dhoondho ya bina account ke, service, details, scanned documents; `source: walk-in`, `createdBy`. **Baki:** baad mein register karne par account se jodna (T-41 OTP), payment (P-01).
- **Description:** Counter par aaye customer (jiske paas smartphone nahi hai) ki application staff khud banaye.
- **Kaise kaam karega:** Staff customer ko mobile number se dhoondhega ya naya customer banayega, phir same form, documents aur payment flow chalega. Records aur status flow online application jaisa hi hoga.
- **Position:** `/admin/applications/new`.

#### A-15 · Overdue Applications 🟠 P2 · ✅ Done (06 Dec 2026)
- **✅ Ho gaya:** `admin/useOverdue.js` (working days + service `processingDays`): list mein laal "Overdue" badge, dashboard par count.
- **Kaise kaam karega:** Har service ka processing time set hoga (A-18). Itna time nikal gaya to application list mein laal "Overdue" badge, aur dashboard par overdue ka count.

#### A-17 · Document Review 🔴 P1
- **Kaise kaam karega:** Application ke andar hi document ka preview, phir Accept / Reject (reason ke saath) / Replacement maango. Har view aur download audit log (A-22) mein jaayega. Saare documents ki ek khuli list kabhi nahi honi chahiye.
- **Position:** `/admin/applications/:id`.

#### A-18 · Service Management (Poori Details) 🔴 P1 · ✅ Done (05 Dec 2026)
- **Description:** Har service ki poori details chahiye.
- **✅ Ho gaya:** Firestore mein `categories` (10) aur `services` (66) ban gaye, poore data model ke saath (code, slug, charge, govt fee, documents, eligibility, processing time, isOpen, isVisible, order). Admin "Remove" ab delete nahi karta, sirf hide (`isVisible: false`) karta hai. Code: `services/catalogService.js`.
- **✅ T-02:** admin edit form (`/admin/services/:id/edit`), price history (`services/{id}/priceHistory`), category edit, hidden services ko wapas dikhana. Baki sirf: ⛔ client se asli charges bharna, aur service image (Storage ke baad).
- **Fields:** service code, naam, category, chhota aur poora description, cafe charge, government fee, required documents, eligibility, instructions, processing time, image, open/closed, display order.
- **Rules:**
  - Jis service mein applications aa chuki hain, wo delete nahi hogi, sirf switch off hogi. Abhi `removeServiceFromCategory` (`admin/AdminPages.jsx`) bina check kiye delete kar deta hai.
  - Naya price sirf nayi applications par lagega. Purani application mein wahi price save rahega jo submit karte waqt tha.
- **Position:** `/admin/services`, `/admin/services/new`, `/admin/services/:id/edit`.

#### A-19 · Service Form Builder 🟠 P2
- **Description:** Admin har service ke sawal khud set kare.
- **Field types:** short text, number, email, mobile, date, dropdown, checkbox, long text, file upload. Har field ke saath label, help text, aur required/optional setting.
- **Kaise kaam karega:** Drag/drop ya up/down buttons se fields ka order. Har change par form ka naya version banega. Shuru mein top 5 services ke forms.

#### A-20 · Staff Management 🟠 P2
- **Kaise kaam karega:** Owner staff account banayega, role/permissions dega, aur account band kar sakega. Staff ke chhodne par uska access aur saare active sessions turant khatam honge.
- **Position:** `/admin/staff`.

#### A-21 · Reports aur Export 🟠 P2
- **Reports:** daily/weekly/monthly applications, service ke hisaab se, completed/pending/rejected, naye customers, paisa aaya / baki, staff workload.
- **Export:** Excel aur CSV. Sirf authorised roles export kar sakenge, aur har export log hoga.
- **Position:** `/admin/reports`.

#### A-22 · Audit / Security Log 🔴 P1 · 🟡 Partial (05 Dec 2026)
- **Description:** Zaroori actions ka record, jo baad mein edit ya delete nahi ho sakta (append-only).
- **Kya log hoga:** logins, status changes, document view aur download, price changes, payment corrections, admin actions.
- **Kya log nahi hoga:** passwords, OTP, documents ka content.
- **Position:** `/admin/audit-logs`, sirf Owner ko poora access.
- **✅ Ho gaya:** `auditLogs` collection, append-only. Rules mein update aur delete band hain. Abhi log hote hain: login, admin login, status change, document download (`services/auditService.js`).
- **Baki:** admin page jahan logs dikhein, price changes ka log, aur production mein Cloud Functions se likhna.

---

## 4. Payments & Notifications — `███░░░░░░░░░░░░░░░░░` 14%

#### P-01 · Payment Entry (Cash / UPI) 🔴 P1
- **Description:** Staff haath se payment ki entry kare.
- **Fields:** service charge, government fee, discount, total, paid, baki, method (Cash/UPI), UPI reference, date, kisne entry ki, status.
- **Status:** `Unpaid / Partly paid / Paid / Refunded / Failed`.
- **Rule:** Customer apna payment khud "received" mark nahi kar sakta.
- **Position:** Application detail mein "Record payment" button. List `/admin/payments` par.

#### P-02 · Cafe Charge aur Government Fee Alag 🔴 P1
- **Kaise kaam karega:** Dono alag fields aur alag totals honge. Government fee cafe ki income mein count nahi hogi, aur reports mein bhi alag dikhegi.

#### P-03 · Receipt (PDF) 🔴 P1
- **Kaise kaam karega:** Har receipt ka ek ke baad ek unique number (jaise `SP-R-2026-00001`). PDF download hogi. GST lagta ho to uski details bhi.
- **Position:** `/admin/receipts`, customer ke `/customer/payments` par.

#### P-04 · Correction / Reversal Entry 🟠 P2
- **Kaise kaam karega:** Payment kabhi delete nahi hoga. Galti hone par reason ke saath ek reversal entry banegi, aur wo audit log mein jaayegi.

#### P-05 · Daily Cash Summary 🟠 P2
- **Kaise kaam karega:** Din ke end mein cash aur UPI ka total, taaki counter ka hisaab milaya ja sake.

#### P-06 · In-app Notifications 🔴 P1 · ✅ Done (06 Dec 2026)
- **✅ Ho gaya:** `services/notificationService.js`: submit aur har status change par notification; customer header mein ghanti + unread count, `/customer/notifications`, "Mark all as read"; Rules: user sirf apni padhe aur `readAt` badle. Document reject / payment wali notifications un features ke saath aayengi.
- **Kab aayegi:** application submit hui, accept hui, document reject hua, aur documents chahiye, status badla, payment record hua, kaam complete hua.
- **Kaise kaam karega:** Header mein ghanti ka icon aur unread count. List `/customer/notifications` par.

#### P-07 · Email Notifications 🟢 P3
- **Kaise kaam karega:** Amazon SES ya Brevo se emails: password reset aur zaroori updates. Release 2 mein optional hai.

---

## 5. Backend, Security & Hosting — `███░░░░░░░░░░░░░░░░░` 14%

> Ye section **sabse zaroori** hai. Iske bina Release 2 ka koi bhi feature asli customers ke liye use nahi ho sakta.

| ID | Feature | Status | Priority | Description / kaise kaam karega |
|---|---|:-:|:-:|---|
| B-01 | Backend server | ❌ | 🔴 P1 | Node.js API (ya Next.js API routes). Saare business rules aur permissions yahan check honge. |
| B-02 | Database | 🟡 | 🔴 P1 | **Firestore (asia-south1, Mumbai)** lag gaya: users, categories, services, applications (+ statusHistory, documents), auditLogs, counters. localStorage hata diya. Plan: `doc/firebase-plan.md`. Baki: payments, notices, enquiries, settings; aur production ke liye final decision (Firebase ya PostgreSQL). |
| B-03 | Secure authentication | 🟡 | 🔴 P1 | **Firebase Authentication**: password Google hash karke rakhta hai, hum dekh nahi sakte. Fixed admin login aur plain text passwords hata diye. Forgot password email se. Baki: mobile OTP, login lockout settings, admin 2FA, inactivity logout. |
| B-04 | Server par permission checks | 🟡 | 🔴 P1 | **Firestore Security Rules** (`firestore.rules`, deployed): customer sirf apna data dekh sakta hai, apna role nahi badal sakta, catalogue edit nahi kar sakta, sirf allowed status changes kar sakta hai. Test se verify kiya. Baki: staff/accountant roles, aur production mein Cloud Functions + custom claims. |
| B-05 | Private document storage | ❌ | 🔴 P1 | India region ka private storage (AWS S3 Mumbai). Files kuch der chalne wale signed links se khulengi. IndexedDB storage (`lib/documentStore.js`) hatana. |
| B-06 | Virus scanning | ❌ | 🔴 P1 | Har upload ko ClamAV se scan karna. Scan pass hone tak file quarantine mein rahegi. |
| B-07 | File validation | 🟡 | 🔴 P1 | Browser mein type aur size check ho raha hai (`portal/ApplicationPage.jsx`). Server par bhi check chahiye (file ke andar ka asli type), aur files ke random naam. |
| B-08 | HTTPS / Reverse proxy / Cloudflare | ❌ | 🔴 P1 | Nginx ya Caddy, SSL certificate, Cloudflare se DDoS protection, security headers. |
| B-09 | Rate limiting | ❌ | 🔴 P1 | Login, OTP aur forms par requests ki limit. |
| B-10 | Backups & recovery | ❌ | 🔴 P1 | Har din encrypted backup, ek copy alag location par, aur restore ki testing (PRD §10.6). |
| B-11 | Monitoring | ❌ | 🟠 P2 | UptimeRobot (site chal rahi hai ya nahi), Sentry (errors). |
| B-12 | Alag environments | ❌ | 🟠 P2 | Development, staging aur production alag. Asli data testing mein nahi. |
| B-13 | Docker deployment | ❌ | 🟠 P2 | Docker containers mein app, aur VPS par deployment (PRD §13-14). |
| B-14 | Privacy aur data retention | ❌ | 🟠 P2 | Data kitne time tak rakhna hai uske rules (PRD §11.3), aur purana data apne aap delete hona. |

---

## 6. Release 3: Optional Extras — `░░░░░░░░░░░░░░░░░░░░` 0%

| ID | Feature | Description | Kaise kaam karega |
|---|---|---|---|
| X-01 | Razorpay online payment | UPI, card, net banking | Payment order server par banega. Payment tabhi confirm hogi jab signature aur webhook server par verify ho jaayein. Ek payment do baar process nahi hogi. |
| X-02 | SMS / WhatsApp notifications | Zaroori updates | DLT registered provider aur WhatsApp Business API. Jahan provider bataye, wahan delivery status. |
| X-03 | Advanced reports | Zyada detailed reports | Custom date range, aur reports ko service ya staff ke hisaab se aur todna |
| X-04 | Better form builder | Zyada flexible forms | Conditional fields (ek jawab ke hisaab se agla sawal dikhe/chhupe), sections |
| X-05 | Appointment booking | Counter visit ka slot | Customer date aur time slot chune, admin ka calendar |
| X-06 | Customer feedback | Rating aur review | Application complete hone ke baad rating ka form |
| X-07 | Aur bhashayein | Multi-language | R1-18 ko aage badhana |

---

## 7. Extra Features (PRD mein nahi hain, par bane hue hain)

| Feature | Kahan hai | Status |
|---|---|---|
| Image Resizer | `resizeAndDownload` in `lib/fileTools.js` | ✅ Kaam karta hai |
| Image to PDF (1 image) | `imageToPdf` in `lib/fileTools.js` | ✅ Kaam karta hai |
| GST Calculator | `sections/ToolsSection.jsx` | ✅ Kaam karta hai |
| Typing Test | `sections/ToolsSection.jsx` | ↗️ Bahar ki website (typingbuddy.com) kholta hai |
| Floating "Need help?" button, Back-to-top button | `components/Layout.jsx` | ✅ |

Ye features PRD ke progress mein count nahi kiye gaye hain.

---

## 8. Kaam ka Order (Suggested Roadmap)

```
Phase 1  →  Release 1 poora karo (backend ki zarurat nahi)
Phase 2  →  Backend + Database + Auth ka foundation
Phase 3  →  Customer portal + Admin ke core features
Phase 4  →  Payments, notifications, reports
Phase 5  →  Security checks, backups, launch
Phase 6  →  Release 3 extras
```

### Phase 1: Release 1 Complete
- [x] Task 0: `.gitignore`, aur `node_modules/` aur `dist/` git se hataye
- [x] R1-14 Routing (React Router) aur `main.jsx` ko alag files mein todna (detail pages abhi baki)
- [x] Service data model (string se object): code, slug, charge, govt fee, documents, processing time, open/closed
- [x] R1-03 Service detail page
- [x] R1-02 Services list par price, category filter, open/closed filter, sorting
- [x] R1-01 Home banner ka search chalana, popular services
- [x] R1-11 Privacy, Terms, Refund pages (draft; client ki approval baki)
- [x] R1-10 FAQ page
- [x] R1-05 / R1-06 About aur Contact poora karna (asli details client se lena)
- [x] R1-09 Notices page (`/notices`) start/end date ke saath

### Phase 2: Backend Foundation
- [ ] B-01 Backend server, B-02 PostgreSQL database
- [ ] B-03 Secure login aur sessions, C-03 Mobile OTP, C-04 Forgot password, C-06 Lockout
- [ ] A-03 Roles aur server par permission checks (B-04)
- [ ] B-05 Private document storage + B-06 virus scan + B-07 server par file validation
- [ ] R1-08 Enquiry inbox ✅ + R1-19 CAPTCHA (baki)
- [x] R1-13 Website content management (settings + policies admin se)

### Phase 3: Customer + Admin Core
- [x] A-11 Status workflow + C-18 timeline (history)
- [x] A-18 Service management (poori details)
- [x] C-10 Draft, C-11 Review step, C-12 Required documents ki check
- [ ] A-17 Document review + C-16 Document status aur replace
- [ ] A-09 Filters ✅ (pagination baki), A-12 Staff assignment, A-13 Notes ✅ aur messages
- [x] A-14 Walk-in application (account se jodna baki), A-15 Overdue
- [ ] A-22 Audit log, A-02 Admin 2FA
- [ ] C-26 Final documents download

### Phase 4: Money aur Communication
- [ ] P-01 Payment entry, P-02 Charge aur fee alag, P-03 Receipt PDF
- [ ] P-04 Reversal entry, P-05 Daily cash summary
- [ ] C-23 Customer ke payments ka page
- [x] P-06 In-app notifications
- [ ] A-21 Reports aur export, A-04 / A-05 dashboard ke counts aur charts
- [ ] A-19 Form builder + C-09 Har service ka alag form
- [ ] A-20 Staff management, A-07 Customer management ✅

### Phase 5: Launch ki Taiyari
- [ ] B-08 HTTPS / Cloudflare, B-09 Rate limiting
- [ ] B-10 Backups + restore ki test
- [ ] B-11 Monitoring, B-12 Environments, B-13 Docker deploy
- [ ] B-14 Data retention
- [ ] PRD §10.9 ke pre-launch security checks, §17 ke acceptance tests

---

## 9. Client se Kya Chahiye (Kaam rukne wali cheezein)

Ye cheezein PRD §18-19 mein client ke decisions mein hain:

- [ ] Asli business details: address, phone, WhatsApp, email, hours, holidays, photos
- [ ] Final services ki list: har service ka charge, government fee, documents, processing time
- [ ] Login ka tarika: Mobile OTP ya password (SMS ka kharcha)
- [ ] File size ki limit (5 MB ya 10 MB)
- [ ] Policies ka text (Privacy, Terms, Refund)
- [ ] Part-payment aur refund ke rules
- [ ] Bhasha: English + Marathi/Hindi?
- [ ] Hosting aur domain ke accounts (PRD §13)

---

> **Is file ko update kaise karein:** Koi feature poora hone par uska status ✅ kar do, phir section aur overall percentage dobara calculate karo (Done = 1, Partial = 0.5, total features se divide). Progress bar ke 20 blocks mein har block = 5%.
