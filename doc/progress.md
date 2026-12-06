# SevaPoint — Project Progress Report

> **Kis document se compare kiya:** `doc/prd.md` (PRD Version 2.0, 31 Oct 2026)
> **Code jo check kiya:** `src/` folder (routing ke baad alag-alag files mein), `src/styles.css`
> **Last updated:** 06 Dec 2026 (naya design + customer PWA ke baad)
> **Abhi ka setup:** React 18 + Vite + **Firebase** (Auth, Firestore — Mumbai), development project `sevapoint-dev`. Uploaded files abhi browser (IndexedDB) mein hain, kyunki Storage ke liye Blaze plan chahiye.

---

## 📝 Change Log

| Date | Task | Kya hua |
|---|---|---|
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
Overall (poora PRD)       ██████░░░░░░░░░░░░░░  32%
```

| Section | Progress | Done | Partial | Baki |
|---|---|:-:|:-:|:-:|
| Release 1: Public Website | `████████████████░░░░` **79%** | 12 | 6 | 1 |
| Release 2: Customer Portal | `██████░░░░░░░░░░░░░░` **32%** | 4 | 8 | 13 |
| Release 2: Admin Dashboard | `█████░░░░░░░░░░░░░░░` **23%** | 2 | 6 | 14 |
| Release 2: Payments & Notifications | `░░░░░░░░░░░░░░░░░░░░` **0%** | 0 | 0 | 7 |
| Backend, Security & Hosting | `███░░░░░░░░░░░░░░░░░` **14%** | 0 | 4 | 10 |
| Release 3: Optional Extras | `░░░░░░░░░░░░░░░░░░░░` **0%** | 0 | 0 | 7 |
| **Total (94 features)** | `██████░░░░░░░░░░░░░░` **32%** | **18** | **24** | **52** |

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

> ⚠️ **Important:** Saara data abhi browser ke localStorage aur IndexedDB mein save hota hai. Password bina encryption ke save hote hain, aur admin ka login code mein fixed hai. Isliye "Done" ka matlab sirf **demo level par done** hai. Asli customers ke liye har feature ko backend (Section 5) ke saath dobara jodna padega.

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

## 2. Release 2: Customer Portal — `██████░░░░░░░░░░░░░░` 32%

### ✅ / 🟡 Jo ban chuka hai

| ID | Feature | Status | Kahan hai (code) | Kya kaam karta hai | Kya baki hai |
|---|---|:-:|---|---|---|
| C-01 | Registration | 🟡 | `register` in `context/AppContext.jsx`, UI `portal/AuthPage.jsx` (`/register`) | Naam, mobile, email, password. Same email dobara register nahi hota. Terms + Privacy ka checkbox lag gaya. | PRD ke hisaab se email optional hona chahiye, aur duplicate check mobile number se. Password bina encryption ke save hota hai. |
| C-02 | Customer login | 🟡 | `login` in `context/AppContext.jsx`, `/login` | Email aur password se login | Mobile + OTP (C-03), server par sessions |
| C-07 | Customer dashboard | 🟡 | `portal/CustomerDashboard.jsx` (`/customer/dashboard`) | Welcome message, total / in progress / completed counts, profile kitni complete hai, shortcut cards | "Customer ka action chahiye" wala count, notifications, Quick Apply button |
| C-08 | Application form | 🟡 | `portal/ApplicationPage.jsx` (`/customer/applications/new?service=…`) | Required documents ki list, applicant details profile se bhar jaati hain, consent checkbox | Har service ka alag form nahi hai, sabke liye ek hi form hai |
| C-14 | Reference number | ✅ | `submitApplication` in `services/applicationService.js` | `SP-2026-000001` format. Firestore transaction se ek ke baad ek number banta hai, kabhi repeat nahi hota (`counters/applications`). | — |
| C-15 | Document upload | 🟡 | `portal/ApplicationPage.jsx`, IndexedDB `lib/documentStore.js` | PDF/JPG/PNG, max 5 files, 10 MB har file, type check. File ki jaankari Firestore mein (`applications/{id}/documents`, status "Uploaded"). | File khud abhi browser mein hai (Storage ke liye Blaze plan chahiye, phir `.env.local` mein `VITE_DOCUMENT_STORAGE=firebase`). PRD 5 MB suggest karta hai. Upload progress, ek-ek file hatana ya badalna baki. |
| C-17 | Application tracking | 🟡 | `portal/CustomerDashboard.jsx` (`#my-applications`) | Status badge, progress bar, details popup, admin ka remark | Payment status, poori remark history |
| C-19 | Application cancel | 🟡 | `cancelApplication` in `services/applicationService.js` | Draft, Submitted aur Information required par cancel ho sakta hai (Rules mein bhi check hota hai). `cancelReason` save hota hai aur status history banti hai. | Customer se reason poochhne ka box (abhi default "Cancelled by customer" save hota hai) |
| C-20 | Profile edit | ✅ | `saveProfile` in `portal/CustomerDashboard.jsx` | 13 fields, profile kitni complete hai | — |
| C-21 | Password change | ✅ | `changeDemoPassword` in `portal/CustomerDashboard.jsx` | Purana password check, naya kam se kam 6 characters | Server par hashing (B-03) |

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

#### C-05 · Inactivity par Auto Logout 🟠 P2
- **Description:** Kuch der kuch na karne par apne aap logout.
- **Kaise kaam karega:** Server par session ki expiry time (jaise customer 30 min, admin 15 min). Logout se pehle warning popup.

#### C-06 · Galat Login par Lockout 🔴 P1
- **Description:** Baar-baar galat password daalne par account kuch der ke liye lock.
- **Kaise kaam karega:** 5 baar galat password par 15 minute ka lock. Server par count hoga, IP aur account dono ke hisaab se.

#### C-09 · Har Service ka Alag Form 🟠 P2
- **Description:** Har service ke apne sawal (jaise PAN ke liye alag, scholarship ke liye alag).
- **Kaise kaam karega:** Admin form builder (A-19) mein sawal set karega, aur customer ko wahi form dikhega. Application jis form version se bhari gayi thi, wahi version uske saath save rahega.
- **Pehle kya chahiye:** A-19.

#### C-10 · Draft Save 🟠 P2
- **Description:** Adhoora form save karke baad mein poora karna.
- **Kaise kaam karega:** "Save as draft" button dabane par status `Draft` hoga. Dashboard par "Continue" button dikhega.

#### C-11 · Submit se Pehle Review Step 🟠 P2
- **Description:** Submit karne se pehle saari bhari hui details ek baar dekhna.
- **Kaise kaam karega:** Form → Review screen (Edit button ke saath) → Terms agree → Submit.

#### C-12 · Required Documents ki Check 🔴 P1
- **Description:** Zaroori documents upload kiye bina submit na ho.
- **Kaise kaam karega:** Har required document ka alag upload box hoga, aur sab upload hone tak Submit button disabled rahega.

#### C-13 · Duplicate Application Warning 🟢 P3
- **Description:** Same service ki application pehle se chal rahi ho to warning dikhana.
- **Kaise kaam karega:** Submit ke time check hoga ki usi service ki koi active application hai ya nahi. Hai to "Phir bhi continue karein?" poochha jaayega.

#### C-16 · Document Status aur Replace 🔴 P1
- **Description:** Har document ka review status dikhana, aur reject hone par naya document daalna.
- **Kaise kaam karega:** Status: `Uploaded → Under review → Accepted / Rejected / Replacement required`. Reject hone par customer ko reason dikhega aur woh file replace kar sakega. Purani file history mein save rahegi.
- **Pehle kya chahiye:** A-17 (admin ka document review).

#### C-18 · Status Timeline (History) 🟠 P2 · 🟡 Partial (05 Dec 2026)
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

## 3. Release 2: Admin Dashboard — `█████░░░░░░░░░░░░░░░` 23%

### ✅ / 🟡 Jo ban chuka hai

| ID | Feature | Status | Kahan hai (code) | Kya kaam karta hai | Kya baki hai |
|---|---|:-:|---|---|---|
| A-01 | Admin login | 🟡 | `adminLogin` in `context/AppContext.jsx`, `/admin/login` | Firebase Auth se login. Admin wahi hai jiske `users/{uid}` mein `role: "admin"` hai (Console se set hota hai). Customer account admin login par mana ho jaata hai. Fixed password hata diya. | 2FA (A-02), custom claims (production) |
| A-04 | Admin overview | 🟡 | `AdminOverview` in `admin/AdminPages.jsx` (`/admin/dashboard`) | 4 counts (total applications, pending, customers, categories), 5 recent applications | Aaj ki applications, overdue, unpaid / partly paid, recent registrations |
| A-06 | Customer list | 🟡 | `AdminCustomers` (`/admin/customers`) | Naam, contact, location, kitni applications | Search, filter, profile page, suspend, notes (A-07) |
| A-08 | Applications list & detail | 🟡 | `AdminApplications` (`/admin/applications`) | Har application ka card: customer details, documents, notes | Filters (A-09), payments, internal notes |
| A-10 | Status update + remark | 🟡 | `updateAdminApplication` in `admin/AdminPages.jsx` | Dropdown se status, remark textarea | Status PRD jaise nahi hain, koi bhi status kisi bhi status par jaa sakta hai, history nahi banti (A-11) |
| A-16 | Document download | ✅ | `downloadApplicationDocument` in `admin/AdminPages.jsx` | IndexedDB se file download | Server storage, audit log mein entry |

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

#### A-07 · Customer Profile, Suspend aur Notes 🟠 P2
- **Kaise kaam karega:** `/admin/customers/:id` par customer ki applications aur payments. Suspend / Reactivate button. Private internal notes. Customer ka password admin ko kabhi nahi dikhna chahiye.

#### A-09 · Application Filters aur Search 🔴 P1
- **Kaise kaam karega:** Reference number, naam, mobile, service, status, payment status, date range aur assigned staff se filter. Table mein pagination.
- **Position:** `/admin/applications`.

#### A-11 · PRD ke hisaab se Status Workflow 🔴 P1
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

#### A-13 · Internal Notes aur Customer Messages 🟠 P2
- **Kaise kaam karega:** Do alag cheezein. **Internal note** sirf staff aur admin ko dikhega. **Message** customer ko dikhega aur uske paas notification jaayega. Abhi sirf ek "admin remark" hai, jo customer ko dikhta hai.

#### A-14 · Walk-in Application 🔴 P1
- **Description:** Counter par aaye customer (jiske paas smartphone nahi hai) ki application staff khud banaye.
- **Kaise kaam karega:** Staff customer ko mobile number se dhoondhega ya naya customer banayega, phir same form, documents aur payment flow chalega. Records aur status flow online application jaisa hi hoga.
- **Position:** `/admin/applications/new`.

#### A-15 · Overdue Applications 🟠 P2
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

## 4. Payments & Notifications — `░░░░░░░░░░░░░░░░░░░░` 0%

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

#### P-06 · In-app Notifications 🔴 P1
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
- [ ] Service data model (string se object): code, slug, charge, govt fee, documents, processing time, open/closed
- [ ] R1-03 Service detail page
- [ ] R1-02 Services list par price, category filter, open/closed filter, sorting
- [ ] R1-01 Home banner ka search chalana, popular services
- [x] R1-11 Privacy, Terms, Refund pages (draft; client ki approval baki)
- [x] R1-10 FAQ page
- [ ] R1-05 / R1-06 About aur Contact poora karna (asli details client se lena)
- [ ] R1-09 Notices page (`/notices`) start/end date ke saath

### Phase 2: Backend Foundation
- [ ] B-01 Backend server, B-02 PostgreSQL database
- [ ] B-03 Secure login aur sessions, C-03 Mobile OTP, C-04 Forgot password, C-06 Lockout
- [ ] A-03 Roles aur server par permission checks (B-04)
- [ ] B-05 Private document storage + B-06 virus scan + B-07 server par file validation
- [ ] R1-08 Enquiry inbox + R1-19 CAPTCHA
- [ ] R1-13 Website content management

### Phase 3: Customer + Admin Core
- [ ] A-11 Status workflow + C-18 timeline (history)
- [ ] A-18 Service management (poori details)
- [ ] C-10 Draft, C-11 Review step, C-12 Required documents ki check
- [ ] A-17 Document review + C-16 Document status aur replace
- [ ] A-09 Filters, A-12 Staff assignment, A-13 Notes aur messages
- [ ] A-14 Walk-in application, A-15 Overdue
- [ ] A-22 Audit log, A-02 Admin 2FA
- [ ] C-26 Final documents download

### Phase 4: Money aur Communication
- [ ] P-01 Payment entry, P-02 Charge aur fee alag, P-03 Receipt PDF
- [ ] P-04 Reversal entry, P-05 Daily cash summary
- [ ] C-23 Customer ke payments ka page
- [ ] P-06 In-app notifications
- [ ] A-21 Reports aur export, A-04 / A-05 dashboard ke counts aur charts
- [ ] A-19 Form builder + C-09 Har service ka alag form
- [ ] A-20 Staff management, A-07 Customer management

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
