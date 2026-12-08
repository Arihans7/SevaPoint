# SevaPoint: Baki Tasks (Kaam ki List)

> **Banaya:** 05 Dec 2026 · **Update:** T-01 se T-10 ho gaye (05 Dec 2026) · **Branch:** sab kaam seedha `main` par
> **Abhi ka setup:** React 18 + Vite + React Router + Firebase (Auth + Firestore, project `sevapoint-dev`, Mumbai)
> **Saath ki files:** feature ki poori jaankari aur progress → `doc/progress.md` · Firebase ka structure → `doc/firebase-plan.md` · asli requirement → `doc/prd.md`

Ye file **kaam karne ki list** hai. Har task mein ye sab hai:
- kya banana hai
- kaise banana hai (steps)
- kaunsi files badlengi
- pehle kya chahiye
- kab "done" maana jaayega

Task poora ho to `[ ]` ko `[x]` karo aur `progress.md` mein bhi status update karo.

---

## 🔖 Nishaan ka matlab

| Nishaan | Matlab |
|---|---|
| 🔴 P1 | Launch ke liye zaroori |
| 🟠 P2 | Zaroori, par thoda baad mein |
| 🟢 P3 | Ho jaaye to achha |
| **S / M / L** | Size: S = kuch ghante, M = 1–2 din, L = 3+ din |
| ⛔ Client | Client ki jaankari ya decision ke bina poora nahi ho sakta |
| ✅ / 🟡 (table mein) | Ho gaya / thoda baki (audit 06 Dec 2026) |
| 🔥 Firebase | Firestore Rules bhi badalne padenge (`firestore.rules` → `npx firebase-tools deploy --only firestore`) |

---

## 📋 Saare tasks ek nazar mein

| # | Task | Priority | Size | Block? |
|---|---|:-:|:-:|---|
| **Phase 1: Public website poori karna** |||||
| T-01 | ✅ Service detail page `/services/:slug` | 🔴 P1 | M | — |
| T-02 | ✅ Admin mein service edit form (poori details) | 🔴 P1 | L | 🔥 |
| T-03 | ✅ Services list: price, filters, sorting | 🔴 P1 | M | T-01 |
| T-04 | ✅ Category page `/categories/:slug` | 🟠 P2 | S | T-01 |
| T-05 | ✅ Home page: search chalana, popular services | 🟠 P2 | M | T-01 |
| T-06 | ✅ Notices Firestore mein + admin se manage | 🟠 P2 | M | 🔥 |
| T-07 | ✅ Enquiry form save + admin inbox | 🟠 P2 | M | 🔥 |
| T-08 | ✅ Business info / settings admin se | 🟠 P2 | M | 🔥 ⛔ |
| T-09 | ✅ About aur Contact poore karna | 🟠 P2 | S | ⛔ |
| T-10 | ✅ Policies final karna | 🔴 P1 | S | ⛔ |
| T-11 | SEO: meta tags, sitemap, pre-render | 🟠 P2 | M | T-01 |
| T-12 | Spam protection (App Check / CAPTCHA) | 🟠 P2 | M | — |
| T-13 | Marathi / Hindi labels | 🟢 P3 | L | ⛔ |
| **Phase 2: Application ka poora flow** |||||
| T-14 | ✅ PRD wala status workflow | 🔴 P1 | M | 🔥 |
| T-15 | ✅ Status timeline (customer + admin) | 🟠 P2 | S | T-14 |
| T-16 | ✅ Draft save + Continue | 🟠 P2 | M | — |
| T-17 | ✅ Submit se pehle Review step | 🟠 P2 | S | — |
| T-18 | ✅ Required documents ki check (alag upload box) | 🔴 P1 | M | T-02 |
| T-19 | ✅ Cancel ka reason poochhna | 🟢 P3 | S | — |
| T-20 | ✅ Duplicate application warning | 🟢 P3 | S | — |
| T-21 | Cloud Storage chalu karna (files server par) | 🔴 P1 | M | ⛔ Blaze plan |
| T-22 | ✅ Admin: document review (Accept/Reject) | 🔴 P1 | M | T-21 🔥 |
| T-23 | ✅ Customer: rejected document replace | 🔴 P1 | M | T-22 |
| T-24 | Final documents (admin upload → customer download) | 🔴 P1 | M | T-21 |
| **Phase 3: Admin ke core features** |||||
| T-25 | 🟡 Application detail page + filters/search | 🔴 P1 | M | — |
| T-26 | ✅ Internal notes vs customer message | 🟠 P2 | S | 🔥 |
| T-27 | ✅ Walk-in application (counter par) | 🔴 P1 | L | 🔥 |
| T-28 | ✅ Overdue applications | 🟠 P2 | S | T-02 |
| T-29 | ✅ Customer profile, suspend, notes | 🟠 P2 | M | 🔥 |
| T-30 | ✅ Roles: Superadmin + Staff | 🔴 P1 | L | 🔥 |
| T-31 | ✅ Staff management + assignment | 🟠 P2 | M | T-30 |
| T-32 | ✅ Audit log ka admin page | 🟠 P2 | S | — |
| T-33 | ✅ Admin overview mein aur counts | 🟠 P2 | S | — |
| **Phase 4: Payments aur notifications** |||||
| T-34 | Payment entry (Cash/UPI), charge aur fee alag | 🔴 P1 | L | 🔥 ⛔ |
| T-35 | Receipt PDF | 🔴 P1 | M | T-34 |
| T-36 | Reversal entry + daily cash summary | 🟠 P2 | M | T-34 |
| T-37 | Customer: payments page | 🔴 P1 | S | T-34 |
| T-38 | ✅ In-app notifications | 🔴 P1 | M | 🔥 |
| T-39 | Reports aur Excel/CSV export | 🟠 P2 | M | T-34 |
| T-40 | ✅ Service form builder | 🟠 P2 | L | T-02 |
| **Phase 5: Login aur security** |||||
| T-41 | Mobile OTP login/verify | 🔴 P1 | M | ⛔ |
| T-42 | ✅ Inactivity logout | 🟠 P2 | S | — |
| T-43 | Admin 2FA | 🔴 P1 | M | Blaze plan |
| T-44 | Account delete request, mobile/email badalna | 🟢 P3 | M | — |
| **Phase 6: Launch ki taiyari** |||||
| T-45 | Production backend ka final decision | 🔴 P1 | — | ⛔ |
| T-46 | Alag environments (dev / prod) | 🟠 P2 | S | T-45 |
| T-47 | Vercel deploy + env variables | 🔴 P1 | S | — |
| T-48 | Backups, monitoring, data retention | 🔴 P1 | M | T-45 |
| T-49 | 🟡 Automated tests repo mein | 🟠 P2 | M | — |
| T-50 | Pre-launch security check aur acceptance tests | 🔴 P1 | M | sab |

---

# Phase 1: Public Website Poori Karna

### [x] T-01 · Service Detail Page `/services/:slug` 🔴 P1 · M
> ✅ **Ho gaya (05 Dec 2026):** `pages/ServiceDetailPage.jsx`
**PRD:** R1-03 · **Abhi:** service par click karte hi seedha application form khulta hai.

**Kya banana hai:** har service ka apna page, jismein ye sab dikhe:
- naam aur category
- chhota aur poora description
- cafe ka service charge, aur government fee alag box mein
- required documents
- eligibility aur instructions
- processing time, aur "time government office par depend karta hai" wala note
- open/closed, aur **Apply Now** button

**Steps:**
1. `src/services/catalogService.js` mein `getServiceBySlug(slug)` ya `watchService(slug)` banao. Firestore ka `services` collection, `slug` field se query.
2. Naya page `src/pages/ServiceDetailPage.jsx`. Service na mile ya `isVisible: false` ho to 404 dikhao.
3. `src/App.jsx` mein route `services/:slug` jodo (Layout ke andar).
4. `src/components/sections/ServicesSection.jsx`: har service item par naam ka link detail page par, aur "Apply" button waisa hi rahe.
5. `isOpen: false` ho to Apply button ki jagah "Applications abhi band hain" dikhao.
6. Charge `null` ho to "Charge counter par bataya jaayega" dikhao. **Government fee aur cafe charge kabhi ek saath jod kar mat dikhana.**
7. `usePageTitle` se title `<Service name> · SevaPoint`, aur breadcrumb: Home › Services › Category › Service.
8. CSS `src/styles.css` mein, mobile par bhi check karna.

**Files:** `services/catalogService.js`, `pages/ServiceDetailPage.jsx` (naya), `App.jsx`, `sections/ServicesSection.jsx`, `styles.css`

**Done kab:**
- [ ] `/services/pan-card-application` jaisi URL seedha kholne par bhi page khulta hai (refresh par bhi)
- [ ] Galat slug par 404
- [ ] Hidden service ka page nahi khulta
- [ ] Apply → login (agar logout hai) → usi service ka form

---

### [x] T-02 · Admin mein Service Edit Form (Poori Details) 🔴 P1 · L · 🔥
> ✅ **Ho gaya (05 Dec 2026):** `admin/AdminServiceEdit.jsx`, price history, category edit
**PRD:** A-18, R1-12 · **Abhi:** admin sirf naam se service add ya hide kar sakta hai. Baaki fields (charge, fee, documents…) Firestore mein hain, lekin khaali ya default hain.

**Kya banana hai:** `/admin/services/:id/edit` (aur `/admin/services/new`) form, jismein ye fields hon:
- code, naam, slug, category
- chhota aur poora description
- service charge, government fee
- required documents (list: add/remove)
- eligibility, instructions, processing time (din)
- "govt office par depend" checkbox
- open/closed, visible/hidden, popular, display order

**Steps:**
1. `catalogService.js` mein `updateService(id, values)`. Ye `updatedAt` set kare aur `logAction` se audit log likhe.
2. **Price history:** charge ya fee badle to `services/{id}/priceHistory` mein purana aur naya price, kisne, kab.
3. Admin services list ko table banao: naam, category, charge, fee, open/closed, visible, aur Edit button.
4. Edit form page `src/admin/AdminServiceEdit.jsx`. Slug unique hona chahiye, isliye save se pehle check karo.
5. Category ka bhi edit form: title, description, tag, order, visible.
6. **Rule:** jis service par applications aa chuki hain, wo delete nahi hogi, sirf hide/close hogi. Ye already soft-delete hai, bas UI mein "Delete" shabd kahin na ho.
7. **Rule:** naya price sirf nayi applications par lagega. Application submit hote waqt `serviceCharge` aur `governmentFee` uske andar copy hote hain, ye already ho raha hai.
8. 🔥 Rules: `services/{id}/priceHistory`, sirf admin create/read kar sake.

**Files:** `services/catalogService.js`, `admin/AdminPages.jsx`, `admin/AdminServiceEdit.jsx` (naya), `App.jsx`, `firestore.rules`

**⛔ Client se:** har service ka asli charge, fee, documents aur processing time. Inke bina form ban jaayega, data baad mein bharna padega.

**Done kab:**
- [ ] Admin edit kare to public detail page (T-01) par turant badla hua dikhe
- [ ] Price badle to history bane aur audit log mein entry ho
- [ ] Customer, Rules ki wajah se, service edit nahi kar sakta

---

### [x] T-03 · Services List: Price, Filters, Sorting 🔴 P1 · M
> ✅ **Ho gaya (05 Dec 2026):** `pages/ServicesPage.jsx`, `components/ServiceCard.jsx`
**PRD:** R1-02

**Steps:**
1. `pages/ServicesPage.jsx` mein filters: category (chips/dropdown), "Sirf open services", aur sort: naam A–Z, popular, sabse kam charge.
2. Har service ke saath "₹X se shuru" (service charge). Charge na ho to kuch mat dikhao.
3. Filters URL mein rakho (`?category=identity&open=1`), taaki link share ho sake (`useSearchParams`).
4. Koi result na mile to empty state: "Koi service nahi mili", aur Contact ka link.

**Files:** `pages/ServicesPage.jsx`, `sections/ServicesSection.jsx`, `styles.css`

**Done kab:** filter lagao, page refresh karo, filter wahi rahe. Mobile par filters theek dikhein.

---

### [x] T-04 · Category Page `/categories/:slug` 🟠 P2 · S

> **Update 06 Dec 2026:** owner ke kehne par alag category page hata diya. `/categories/:slug` ab `/services?category=…` par redirect hota hai; /services page khud category-wise blocks mein hai. Service page ka rasta: Home › Services › service.
> ✅ **Ho gaya (05 Dec 2026):** `pages/CategoryPage.jsx`
**PRD:** R1-04

**Steps:**
1. `pages/CategoryPage.jsx`: category ka title, description aur uski saari visible services (T-01 ke links ke saath).
2. Route `categories/:slug` in `App.jsx`. Category cards par link.
3. Galat slug par 404.

---

### [x] T-05 · Home Page: Search Chalana, Popular Services 🟠 P2 · M

> **Update 06 Dec 2026:** Popular services section hataya; uski jagah service names ki chalti patti (ServicesMarquee). `popular` flag ab bhi Services page ke badge aur sort mein kaam aata hai.
> ✅ **Ho gaya (05 Dec 2026):** `components/ServiceSearch.jsx`, `sections/PopularServices.jsx`, `sections/WhyChooseSection.jsx`
**PRD:** R1-01 · **Abhi:** hero ka search box (`.desk-search` in `HeroSection.jsx`) sirf dikhta hai.

**Steps:**
1. Hero search: type karte hi neeche suggestions (service naam). Enter dabane par `/services?q=...`, aur suggestion par click se detail page.
2. "Popular services" section, `popular: true` wali services se (admin T-02 se set karega).
3. "Why choose us" section ko bada karna (⛔ client se points).

**Files:** `sections/HeroSection.jsx`, `pages/HomePage.jsx`, naya `sections/PopularServices.jsx`

---

### [x] T-06 · Notices Firestore mein + Admin se Manage 🟠 P2 · M · 🔥
> ✅ **Ho gaya (05 Dec 2026):** `services/noticeService.js`, `admin/AdminNotices.jsx`
**PRD:** R1-09 · **Abhi:** 4 demo notices `data/notices.js` mein fixed hain.

**Steps:**
1. Collection `notices`: `{title, category, summary, body, link, fileUrl, startDate, endDate, isVisible, order, createdAt}`. Field list `firebase-plan.md` mein hai.
2. `src/services/noticeService.js`: `watchPublicNotices()` (visible, aur aaj ki date start aur end ke beech) aur admin ke liye `watchAllNotices()`, `saveNotice()`, `hideNotice()`.
3. Admin page `/admin/notices`: list aur add/edit form. Sidebar mein link (`admin/AdminLayout.jsx` → `adminNav`).
4. `pages/NoticesPage.jsx` aur `sections/UpdatesSection.jsx` Firestore se padhein.
5. Purane 4 demo notices ke liye "Import" button (jaise catalogue ke liye hai), ya hata do.
6. 🔥 Rules already hain (`notices`: public sirf visible padh sake, sirf admin likh sake). Ek baar check karna.

**Done kab:** end date nikal jaaye to notice website se apne aap hat jaaye.

---

### [x] T-07 · Enquiry Form Save + Admin Inbox 🟠 P2 · M · 🔥
> ✅ **Ho gaya (05 Dec 2026):** `services/enquiryService.js`, `admin/AdminEnquiries.jsx`, Rules
**PRD:** R1-07, R1-08 · **Abhi:** Contact form submit par sirf success message aata hai, kuch save nahi hota.

**Steps:**
1. `src/services/enquiryService.js`: `createEnquiry({name, phone, serviceInterest, message})`, jo status `New` aur `createdAt` ke saath save kare. Rules sirf yahi fields allow karte hain.
2. `sections/ContactSection.jsx` mein: validation (10 digit phone), busy state, aur error dikhana.
3. Admin `/admin/enquiries`: list (naya sabse upar), status badalna **New → Replied → Closed**, note likhna, aur phone par click karke call/WhatsApp.
4. Sidebar mein "Enquiries" ke saath naye enquiries ka count.
5. 🔥 Rules: admin `note` aur `status` update kar sake. Abhi admin read/update to hai, bas fields check karna.
6. Spam: T-12 se pehle kam se kam ek "honeypot" field (chhupa hua input, bhara ho to save mat karo).

**Done kab:** visitor bina login ke enquiry bhej sake, lekin koi bina admin ke enquiries padh na sake.

---

### [x] T-08 · Business Info / Settings Admin se 🟠 P2 · M · 🔥 · ⛔ Client
> ✅ **Ho gaya (05 Dec 2026):** `services/settingsService.js`, `admin/AdminSettings.jsx`
**PRD:** R1-13 · **Abhi:** address, phone aur hours `src/data/site.js` mein fixed hain (placeholder).

**Steps:**
1. Firestore `settings/business`: `{name, address, phone, whatsapp, email, mapUrl, hours[], holidays[]}`.
2. `settingsService.js` mein `watchBusinessSettings()`, jo data na ho to `data/site.js` wala default de.
3. `AppContext` mein `business` dena, aur `Layout`, `ContactSection`, `ContactPage`, `AboutPage` wahin se padhein.
4. Admin `/admin/settings` form.
5. Baad mein: homepage text, FAQs aur policies bhi yahin se (abhi `data/faqs.js`, `data/policies.js`).

**⛔ Client se:** asli address, phone, WhatsApp, email, timings aur chhuttiyan.

---

### [x] T-09 · About aur Contact Poore Karna 🟠 P2 · S · ⛔ Client
> ✅ **Ho gaya (05 Dec 2026):** `pages/ContactPage.jsx`, `pages/AboutPage.jsx`, `lib/business.js` — photos aur asli details baki
**PRD:** R1-05, R1-06

**Steps:**
1. About: kitne saal ka experience, kya-kya karte hain, photos, location aur working hours.
2. Contact: Google Map embed, WhatsApp button (`https://wa.me/91XXXXXXXXXX`), email, chhuttiyon ki list.
3. T-08 ho gaya ho to data wahan se, nahi to `data/site.js` mein.

---

### [x] T-10 · Policies Final Karna 🔴 P1 · S · ⛔ Client
> ✅ **Ho gaya (05 Dec 2026):** Admin → Settings → Policy details; ⛔ client se values bharwa kar "Approved" tick karna baki
**PRD:** R1-11 · **Abhi:** teeno pages ka draft hai. Peele `[brackets]` wali jagah bharni hai.

**Steps:**
1. Client se lo: grievance officer ka naam aur contact, data kitne din rakhna hai, refund ke rules aur kitne din mein refund, court ka sheher, aur policy ki date.
2. `src/data/policies.js` mein bharo.
3. Lawyer/client se approve karwao. Uske baad `PolicyPage.jsx` ka "Draft for review" banner hatao.

---

### [ ] T-11 · SEO: Meta Tags, Sitemap, Pre-render 🟠 P2 · M
> **Launch checklist (07 Dec 2026, reel se), 15 points:** (Lighthouse 07 Dec: robots.txt na hone se SEO 91; baaki SEO items isi task mein) ✅ 01 Custom 404 · ✅ 02 Page titles · 🟡 03 Meta description (abhi ek hi, har page ka alag chahiye) · ❌ 04 Preview image (og:image/og:title) · ✅ 05 Alt text · ✅ 06 Internal links · ❌ 07 sitemap.xml · ❌ 08 robots.txt · ✅ 09 HTTPS (Vercel + HSTS) · 🟡 10 Spam protection (honeypot + 3 sec + 60 sec rok ho gaye; App Check key permanent deploy ke baad) · ✅ 11 Thank-you page (/contact/thank-you) · ❌ 12 Google Analytics (client ka Google account) · ✅ 13 Privacy policy · ✅ 14 FAQ · ❌ 15 Testimonials (asli reviews chahiye).
> **Aur (reels, 08 Dec 2026):** Google Search Console + Bing Webmaster Tools mein site jodna (Bing ka data ChatGPT/Copilot jaise AI tools bhi use karte hain) · `llms.txt` (AI tools ke liye site ka saar: services, pages) · Google core update: content insaan ke kaam ka ho (har service ka asli documents list, fees, steps), About page par centre aur kaun chalata hai, "fresh" dikhane ke liye date mat badlo, keywords mat thoonso.
**PRD:** R1-14 (SEO wala hissa)

**Steps:**
1. Har page ka `<meta name="description">` aur Open Graph tags. `lib/usePageTitle.js` ko badha kar `usePageMeta({title, description})`.
2. `public/robots.txt` aur `public/sitemap.xml`. Sitemap mein saari services ke URLs, ek chhoti script se build ke time banao.
3. Google ke liye pre-render: `vite-plugin-prerender` jaisa kuch, ya baad mein Next.js. Pehle Google Search Console se check karo, ho sakta hai iski zarurat na pade.
4. Business ka `LocalBusiness` JSON-LD (naam, address, phone, hours).
5. Bundle bada hai (build mein "chunk size" warning): admin aur portal pages ko `React.lazy` se alag load karo.

---

### [ ] T-12 · Spam Protection 🟠 P2 · M
**PRD:** R1-19

**Steps:**
1. **Firebase App Check** + reCAPTCHA Enterprise/v3, jisse sirf hamari website Firestore use kar sake.
2. Register aur enquiry forms par invisible CAPTCHA, ya Cloudflare Turnstile. Turnstile ko server-side check chahiye, jo Cloud Function (Blaze) ke bina nahi hoga.
3. Firebase Console → Authentication → Settings mein "email enumeration protection" on karna.

---

### [ ] T-13 · Marathi / Hindi Labels 🟢 P3 · L · ⛔ Client
**PRD:** R1-18

**Steps:** `react-i18next`, `src/locales/en.json`, `mr.json`/`hi.json`, aur header mein bhasha ka button. Saare UI text ek-ek karke `t('key')` mein badalne honge, isliye ye bada kaam hai. **⛔ Pehle client se bhasha final karwao.**

---

# Phase 2: Application ka Poora Flow

### [x] T-14 · PRD wala Status Workflow 🔴 P1 · M · 🔥 ✅ (06 Dec 2026)
**PRD:** A-11 · **Abhi:** admin dropdown mein 6 status hain (`ADMIN_STATUS_OPTIONS` in `services/applicationService.js`), aur koi bhi kisi bhi status par jaa sakta hai.

**Ho gaya:** `ADMIN_TRANSITIONS` + `nextStatusesForAdmin` (`services/applicationService.js`), Rules mein `adminCanMove` / `customerCanMove`. Purana "Information required" = "Action required". Action required / Rejected / Cancelled par message zaroori.

**Kya banana hai:**
```
Draft → Submitted → Under review → Accepted for processing → In progress → Completed → Closed
                     Under review ⇄ Action required
          (kahin se bhi) → Rejected / Cancelled  (reason zaroori)
```

**Steps:**
1. `applicationService.js` mein ek `TRANSITIONS` table: kis status se kahan jaa sakte hain, aur kaun (customer/admin).
2. `Information required` ka naam `Action required` karna (UI + Rules). Purane data ke liye ek chhota migration ya dono naam support.
3. Admin dropdown mein sirf allowed agle status dikhein.
4. `Rejected` aur `Cancelled` par reason ka box zaroori.
5. Customer ke dashboard ka progress bar (`timelineSteps` in `portal/CustomerDashboard.jsx`) naye statuses ke hisaab se.
6. 🔥 Rules: `customerCanMove()` update karo, aur admin ke liye bhi transitions check karo.
7. **"Government approved" jaisa shabd kahin nahi.** "Completed" ka matlab hai cafe ki taraf se kaam poora hua.

**Done kab:** galat transition UI aur Rules dono mein ruke (REST se try karke dekho).

---

### [x] T-15 · Status Timeline (Customer + Admin) 🟠 P2 · S ✅ (06 Dec 2026)
**PRD:** C-18 · **Abhi:** history `applications/{id}/statusHistory` mein save ho rahi hai, bas dikh nahi rahi.

**Ho gaya:** `components/StatusTimeline.jsx` + `listStatusHistory`. Customer detail aur admin detail dono mein; customer ko "SevaPoint team".

**Steps:**
1. `applicationService.js` mein `listStatusHistory(appId)`.
2. Ek reusable `components/StatusTimeline.jsx`: vertical list, jismein date/time, status aur reason.
3. Customer ke application detail popup mein aur admin card/detail mein lagao.
4. Customer ko staff ka naam nahi, sirf "SevaPoint team" dikhe.

---

### [x] T-16 · Draft Save + Continue 🟠 P2 · M ✅ (06 Dec 2026)
**PRD:** C-10

**Ho gaya:** "Save draft", dashboard par "Continue", `/customer/applications/:id/edit`.

**Steps:**
1. Application form (`portal/ApplicationPage.jsx`) mein "Save as draft" button, jo status `Draft` ke saath save kare (reference number abhi ban jaata hai, ye theek hai).
2. Dashboard mein Draft wali applications par **Continue** button, jo `/customer/applications/:id/edit` par form ko data ke saath khole.
3. Draft se Submit karne par `submittedAt` set ho aur history bane.
4. Documents draft mein bhi upload ho sakte hain.

---

### [x] T-17 · Submit se Pehle Review Step 🟠 P2 · S ✅ (06 Dec 2026)
**PRD:** C-11

**Ho gaya:** Details → Review → Submitted (`step` state, `portal/ApplicationPage.jsx`).

**Steps:** Form → **Review** screen (saari details, documents ke naam, charge aur fee alag) → "Edit" ya consent checkbox → Submit. Ek hi page mein `step` state se ho sakta hai.

---

### [x] T-18 · Required Documents ki Check 🔴 P1 · M ✅ (06 Dec 2026)
**PRD:** C-12 · **Abhi:** ek hi upload box hai, aur koi bhi file chalti hai.

**Ho gaya:** Har document ka alag box ya "I will bring it to the centre", baki ho to submit ruk jaata hai, `docType` save. File limit 5 MB (PRD), total 20 MB. Client se final confirm karna baki.

**Steps:**
1. Service ke `documents[]` (T-02 se) ke hisaab se har document ka **alag upload box**, required/optional ke saath.
2. Saare required documents upload hone tak Submit disabled, aur kya baki hai uski list.
3. Firestore `documents` mein `docType` field (jaise "Aadhaar card"), taaki admin ko pata chale kaunsi file kya hai.
4. **File size:** PRD 5 MB kehta hai, abhi 10 MB hai (`MAX_FILE_SIZE` in `services/documentService.js`). ⛔ Client se final karwao.

---

### [x] T-19 · Cancel ka Reason Poochhna 🟢 P3 · S ✅ (06 Dec 2026)
**PRD:** C-19 · **Abhi:** `confirm()` popup, aur reason hamesha "Cancelled by customer" save hota hai.

**Ho gaya:** `CancelRequest` (`portal/CustomerPages.jsx`): reason ke saath cancel.

**Steps:** `window.confirm` ki jagah ek modal, jismein reason ka dropdown/textbox ho, aur reason `cancelApplication(app, user, reason)` ko bhejo.

---

### [x] T-20 · Duplicate Application Warning 🟢 P3 · S ✅ (06 Dec 2026)
**PRD:** C-13

**Ho gaya:** Usi service ki khuli request par warning + "alag request hai" checkbox.

**Steps:** Submit se pehle customer ki applications mein usi `serviceId` ki koi active (closed nahi) application ho, to "Aapki is service ki application pehle se chal rahi hai (SP-…). Phir bhi continue karein?"

---

### [ ] T-21 · Cloud Storage Chalu Karna 🔴 P1 · M · ⛔ Blaze plan
**PRD:** B-05, B-07 · **Abhi:** files sirf usi browser mein hain (IndexedDB) jisse upload hui. Admin dusre computer par file nahi khol sakta. **Ye asli use ke liye sabse badi kami hai.**

**Steps:**
1. Firebase Console → project ko **Blaze plan** par karo (card chahiye, chhote use par kharcha lagbhag zero). Budget alert ₹100–500 laga do.
2. Console → Storage → Get started → location **asia-south1**.
3. `firebase.json` mein storage already hai: `npx firebase-tools deploy --only storage` se `storage.rules` deploy karo.
4. `.env.local` mein `VITE_DOCUMENT_STORAGE=firebase`. Code mein ye mode already bana hai (`services/documentService.js`), ab test karna hai.
5. Vercel par bhi yahi env variable (T-47).
6. Purani local files ka migration zaroori nahi, abhi asli data nahi hai.
7. Baad mein: random file naam, aur file ka asli type check (Cloud Function). Virus scan (B-06) bhi Cloud Function ya ek alag service se.

**Done kab:** customer phone se upload kare aur admin laptop se download kar sake. Dusra customer wo file na khol sake (Rules test).

---

### [x] T-22 · Admin: Document Review 🔴 P1 · M · 🔥 ✅ (08 Dec 2026)
**PRD:** A-17

**Ho gaya (08 Dec):** application detail par har file ke saath status (Uploaded / Accepted / Rejected), **Accept** aur **Reject** (reason zaroori: list ya apna). Reject par customer ko naya copy maanga jaata hai: application Submitted / Under review ho to apne aap `Action required` (Submitted se pehle Under review), baad ke status mein sirf message/notification. Har decision audit log mein. Rules: staff sirf review fields badal sakta hai. **Baki:** preview abhi naye tab mein (View); cloud wali files Blaze ke baad.

**Steps:**
1. Application detail (T-25) mein har document ka preview (image/PDF), aur buttons: **Accept**, **Reject** (reason zaroori), **Replacement maango**.
2. Document status: `Uploaded → Under review → Accepted / Rejected / Replacement required`.
3. Koi document reject ho to application apne aap `Action required` ho jaaye (T-14) aur customer ko notification jaaye (T-38).
4. Har view aur download ka audit log, jo download par already hota hai. Preview par bhi.
5. 🔥 Rules: document ka `status` sirf admin badal sake. Abhi admin update kar sakta hai, bas fields check karne hain.

---

### [x] T-23 · Customer: Rejected Document Replace 🔴 P1 · M ✅ (08 Dec 2026)
**PRD:** C-16

**Ho gaya (08 Dec):** customer ko har file ka status aur reason dikhta hai; "Replace" se nayi file, purani record `Replaced` (+ `replacedBy`, nayi par `replaces`), delete kuch nahi. Phir customer apna reply bhejta hai → `Under review`. Staff ko purani copies "earlier copies" mein dikhti hain.

**Steps:** Customer ko har document ka status aur reject reason dikhe. "Replace" se nayi file upload ho, aur purani `replacedBy` ke saath history mein rahe (delete nahi). Sab theek hone par customer "Resubmit" kare → `Under review`.

---

### [ ] T-24 · Final Documents 🔴 P1 · M 🟡 (08 Dec 2026: UI + local mode ready; cloud Blaze ke baad)
**PRD:** C-26

**Steps:** Admin application par final files upload kare (acknowledgement, certificate) → Storage path `final/{appId}/…`, jiske rules already likhe hain. Customer ki application detail mein "Final documents" section aur download. Har download log ho.

**Ho gaya (08 Dec):** admin detail par "Final documents for the customer" (Accepted for processing / In progress / Completed / Closed par), record `kind: 'result'`, application par `resultCount`, customer ko notification; customer detail par "Your documents are ready" card, list par "Document ready to download". `firestore.rules` mein `resultFileLocation` (sirf admin), deploy ho gaya (08 Dec). **Blaze par baaki:** `VITE_DOCUMENT_STORAGE=firebase` (tab customer doosre phone se bhi khol payega), customer ke download ka log.

---

# Phase 3: Admin ke Core Features

### [ ] T-25 · Application Detail Page + Filters/Search 🔴 P1 · M 🟡 (06 Dec 2026)
**PRD:** A-08, A-09 · **Abhi:** `/admin/applications` par saari applications cards mein, bina filter ke.

**Ho gaya / baki:** Detail page `/admin/applications/:id`, table (phone par cards), search + service + status + date + overdue filters URL mein. **Baki:** pagination, staff filter (T-31), payment status (T-34).

**Steps:**
1. List ko table banao: reference, customer, mobile, service, status, date, aur payment status (baad mein).
2. Filters: search (reference, naam, mobile), service, status, date range, assigned staff (T-31). URL mein rakho.
3. Pagination: Firestore `limit` + `startAfter`. Abhi saari applications live aati hain, jo 500+ par dheemi ho jaayengi.
4. Alag page `/admin/applications/:id`: details, documents (T-22), timeline (T-15), notes (T-26), payments (T-34), status update.
5. 🔥 Naye filters ke liye Firestore composite indexes (`firestore.indexes.json`). Error message mein index banane ka link aata hai.

---

### [x] T-26 · Internal Notes vs Customer Message 🟠 P2 · S · 🔥 ✅ (06 Dec 2026)
**PRD:** A-13 · **Abhi:** sirf ek "Message to customer" (`customerRemark`) hai.

**Ho gaya:** Internal notes (`internalNotes`, sirf admin) + customer ke liye message status ke saath, customer ka reply, notification. Alag message thread (bina status badle) baad mein chahiye ho to.

**Steps:** `applications/{id}/internalNotes` (Rules mein sirf admin, already likha hai) aur `applications/{id}/messages` (customer padh sake). UI mein do alag box, aur message bhejne par notification (T-38).

---

### [x] T-27 · Walk-in Application 🔴 P1 · L · 🔥 ✅ (06 Dec 2026)
**PRD:** A-14

**Ho gaya:** `admin/AdminWalkIn.jsx` (`/admin/applications/new`): customer dhoondho ya bina account, `source: walk-in`, `createdBy`, scanned documents. **Baki:** baad mein register par account se jodna (T-41 ke saath), payment (T-34).

**Steps:**
1. `/admin/applications/new`: customer ko mobile se dhoondho. Na mile to naya customer banao. Ye Firestore mein `users` doc bina login account ke, ya baad mein OTP se jodna.
2. Wahi form, documents aur payment (T-34) flow. Application par `source: 'walk-in'` aur `createdBy: staffId`.
3. 🔥 Rules: admin dusre customer ke naam par application bana sake.
4. Customer baad mein usi mobile se register kare to purani walk-in applications uske account se jud jaayein.

---

### [x] T-28 · Overdue Applications 🟠 P2 · S ✅ (06 Dec 2026)
**PRD:** A-15

**Ho gaya:** `admin/useOverdue.js` (working days), list mein badge, dashboard par count + "Overdue" view.

**Steps:** `submittedAt + service.processingDays` nikal gaya ho aur status closed na ho to laal **Overdue** badge. Dashboard par overdue count. T-02 se `processingDays` bharna zaroori hai.

---

### [x] T-29 · Customer Profile, Suspend, Notes 🟠 P2 · M · 🔥 ✅ (06 Dec 2026)
**PRD:** A-06, A-07

**Ho gaya:** `/admin/customers/:id`: details, requests, suspend/activate (login + Rules), staff notes; list mein search/filter.

**Steps:** `/admin/customers/:id` par profile, uski applications aur payments. **Suspend/Reactivate** (`users.status`). Suspend hone par login ke baad "Account band hai" dikhe, aur Rules mein bhi suspended user kuch na kar sake. Private notes. Customer list mein search aur filter. **Password kabhi nahi dikhega**, Firebase mein wo hota hi nahi.

---

### [x] T-30 · Roles: Superadmin + Staff (limited access) 🔴 P1 · L · 🔥 ✅ (08 Dec 2026)
**Ho gaya (08 Dec, user ka faisla):** roles `superadmin` aur `staff` (accountant nahi). Purane `admin` accounts superadmin gine jaate hain (`src/lib/roles.js`, rules mein `isSuper()`). Staff: applications (saari), customers (dekhna, notes), walk-in, enquiries, notices. Sirf superadmin: services/fees, settings, Staff & accounts, audit log, customer suspend. Sidebar, routes aur `firestore.rules` teeno mein. Apna role/status khud nahi badal sakte; aakhri active superadmin hataya nahi ja sakta (UI). **Baki:** custom claims (Blaze, Cloud Function).
**PRD:** A-03, B-04 · **Maang (06 Dec 2026):** ek hi **Superadmin** (poora access); baaki staff ko poora access nahi.
**Abhi kya hai:** roles sirf `customer` aur `admin`. Admin → **Accounts** (`/admin/accounts`) se account banana, role badalna, suspend karna ho jaata hai, lekin har admin ke paas poora access hai.

**Steps:**
1. `users.role` mein: `superadmin`, `staff`, `accountant` (optional), `customer`. Abhi ke `admin` waale account (admin@sevapoint.com) ko `superadmin` banana.
2. Permission table tay karna (client se confirm):
   | Kaam | Superadmin | Staff |
   |---|:-:|:-:|
   | Applications dekhna / status badalna | ✅ | ✅ (sirf assigned, T-31) |
   | Customers dekhna | ✅ | ✅ (sirf zaroori details) |
   | Enquiries, Notices | ✅ | ✅ |
   | Services ke charges/fee badalna | ✅ | ❌ |
   | Settings, Policies | ✅ | ❌ |
   | Accounts banana, role badalna, suspend | ✅ | ❌ |
   | Payments / reports (T-34, T-39) | ✅ | ❌ ya sirf entry |
3. 🔥 Rules mein helpers: `isSuperadmin()`, `isStaff()`, `isAdminLike()` (dono). Har collection ka rule upar ki table ke hisaab se. **Sirf button chhupana kaafi nahi, Rules mein bhi check.**
4. Accounts page: role dropdown mein Staff/Superadmin; sirf superadmin accounts bana sake aur role badal sake. Aakhri superadmin ko hataya na ja sake.
5. Admin sidebar (`adminNav`) aur routes role ke hisaab se (staff ko Settings/Accounts na dikhein, URL se kholne par "No access").
6. Login ek hi rahega (`/login`): superadmin aur staff dono admin panel mein jaayenge.
7. Production mein: roles Firebase **custom claims** mein (Cloud Function, Blaze), jisse har Rules check mein `get()` ka kharcha na lage.
8. Har role ke liye Rules ka test (T-49).

---

### [x] T-31 · Staff Management + Assignment 🟠 P2 · M ✅ (08 Dec 2026)
**Ho gaya (08 Dec):** "Staff & accounts" page par role dropdown aur har staff ka open kaam (Handling). Application par "Handled by" (assign / Assign to me), list mein column aur filter (Me / Not assigned / naam), "Last updated by". Pehla status update karne wala apne aap handler ban jaata hai. User ke kehne par staff ko **saari** applications dikhti hain. Application mein sirf staff ki id jaati hai (customer naam nahi dekh sakta). **Baki:** Firebase Auth user disable (Blaze, Admin SDK); tab tak Suspend.
**PRD:** A-12, A-20

**Steps:** `/admin/staff`: owner staff ko invite kare (ya staff register kare aur owner role de), role badle, aur account band kare. Application par "Assign to" dropdown → `assignedTo`. Staff ko sirf apni assigned applications dikhein (T-30 Rules). Account band karne par Firebase Auth user disable ho, jo Admin SDK/Cloud Function se hi hoga.

---

### [x] T-32 · Audit Log ka Admin Page 🟠 P2 · S ✅ (08 Dec 2026)
**Ho gaya (08 Dec):** `/admin/audit-log` (sirf superadmin): kab, kaun, kya, kis par, details; filters action / staff / date (URL mein); ek baar mein 50, "Load older". Nayi indexes `firestore.indexes.json` mein.
**PRD:** A-22 · **Abhi:** `auditLogs` mein likha jaata hai (login, status change, download), bas dikhta nahi.

**Steps:** `/admin/audit-logs`: kaun, kya, kab, kis cheez par. Filters: action, user, date. Sirf owner/admin. Price change (T-02), payment correction (T-36) aur export (T-39) ke logs bhi jodna.

---

### [x] T-33 · Admin Overview mein aur Counts 🟠 P2 · S ✅ (08 Dec 2026)
**Ho gaya (08 Dec):** aaj aayi applications, is hafte naye customers (count queries), aapke paas khuli, kisi ko assign nahi, overdue, aur pichhle 30 din ki top 5 services. **Baki:** unpaid/partly paid (T-34 ke baad).
**PRD:** A-04, A-05

**Steps:** Aaj ki applications, overdue (T-28), unpaid/partly paid (T-34), naye customers (is hafte), aur service ke hisaab se top 5. Charts baad mein (P3). Saare numbers data se nikalne hain, haath se nahi.

---

# Phase 4: Payments aur Notifications

### [ ] T-34 · Payment Entry (Cash/UPI) 🔴 P1 · L · 🔥 · ⛔ Client
> **Security (07 Dec 2026 ki reels checklist se, payment banate waqt zaroor):** amount, quantity aur discount kabhi browser se mat maano: rules/server mein service ke asli charge se milaao; minus ya 0 quantity/amount mana; "paid" status sirf admin ya payment gateway ka server likhe (customer kabhi nahi, success page par seedha jaane se payment nahi maana jaaye); coupon/offer ek user ek baar (rules mein record); receipt number bhi counter se, customer se nahi. Agar kabhi AI chatbot jode: uske paas data likhne ki shakti na ho, aur "pichhle instructions bhool jao" jaise messages se rules na badlein.
**PRD:** P-01, P-02

**Steps:**
1. Collection `payments`: `{applicationId, customerId, serviceCharge, governmentFee, discount, total, paid, due, method: 'Cash'|'UPI', upiRef, receivedAt, recordedBy, status}`.
2. Application par `paymentStatus`: `Unpaid / Partly paid / Paid / Refunded`.
3. Application detail (T-25) mein "Record payment" button aur form.
4. **Cafe charge aur govt fee hamesha alag**, totals bhi alag. Govt fee cafe ki income nahi hai.
5. 🔥 Rules: payment sirf admin/accountant banaye, customer sirf apna padhe, aur koi update/delete nahi (T-36).
6. Paisa paise mein (integer, jaise ₹50 = 5000) save karo, decimal ki galti se bachne ke liye.

**⛔ Client se:** part-payment chalega? Discount kaun de sakta hai? GST lagta hai?

---

### [ ] T-35 · Receipt PDF 🔴 P1 · M
**PRD:** P-03

**Steps:** Har payment par receipt number `SP-R-2026-00001` (counter transaction, jaise application reference mein hai). PDF browser mein `jspdf` se: business ka naam/address, customer, service, charge, fee, paid, method, date. GST ho to GSTIN. Admin aur customer dono download kar sakein.

---

### [ ] T-36 · Reversal Entry + Daily Cash Summary 🟠 P2 · M
**PRD:** P-04, P-05

**Steps:** Galat payment delete nahi hoga, reason ke saath ek ulti (minus) entry banegi aur audit log jaayega. `/admin/payments` par din ka total: Cash alag, UPI alag, govt fee alag, taaki shaam ko counter ka hisaab mile.

---

### [ ] T-37 · Customer: Payments Page 🔴 P1 · S
**PRD:** C-23

**Steps:** `/customer/payments`: application, total, diya, baki, method, date, aur receipt download (T-35).

---

### [x] T-38 · In-app Notifications 🔴 P1 · M · 🔥 ✅ (06 Dec 2026)
**PRD:** P-06

**Ho gaya:** `services/notificationService.js`, customer header mein ghanti + count, `/customer/notifications`, mark all read, Rules. Admin ke liye enquiries ki alag bell. Document/payment wali notifications un tasks ke saath.

**Steps:**
1. Collection `notifications`: `{userId, type, title, body, applicationId, readAt, createdAt}`.
2. Kab banegi: application submit, status change, document reject/request, payment record, message aaya, kaam complete.
3. Header mein ghanti ka icon aur unread count (live `onSnapshot`). List `/customer/notifications` par. "Sab padh liya" button.
4. 🔥 Rules: user sirf apni notifications padhe aur sirf `readAt` badle. Admin/system banaye.
5. Production mein ye Cloud Function se apne aap banengi. Abhi admin ke action ke saath client se.

---

### [ ] T-39 · Reports aur Export 🟠 P2 · M
**PRD:** A-21

**Steps:** `/admin/reports` par date range, applications (service/status ke hisaab se), naye customers, paisa aaya/baki aur staff workload. **CSV/Excel export** (`xlsx` library), jo sirf owner/admin/accountant kar sakein, aur har export audit log mein jaaye.

---

### [x] T-40 · Service Form Builder 🟠 P2 · L ✅ (08 Dec 2026)
**Ho gaya (08 Dec):** service edit par "Application form questions": short/long text, number, date, email, mobile, dropdown, tick box; required, help text, up/down, remove (max 25). Save par sawal badle tabhi `formVersion + 1`. Customer form mein "About this request", review step aur dono detail pages par jawab. Jawab `formData.answers` mein sawal ke text ke saath, aur `formData.formVersion`. File wala sawal nahi banaya: files ke liye "Required documents" list hai. **Baki:** walk-in form mein ye sawal nahi; top 5 services ke sawal client se lekar bharne hain.
**PRD:** A-19, C-09 · **Abhi:** saari services ka ek jaisa form (address, notes).

**Steps:**
1. Service par `formFields[]`: `{id, type, label, help, required, options[]}`. Types: text, number, email, mobile, date, dropdown, checkbox, long text, file.
2. Admin ke liye builder UI: field add, up/down, edit, delete. Har save par `formVersion + 1`.
3. `ApplicationPage.jsx` service ke fields se form banaye. Application mein `formVersion` aur `formData` save ho.
4. Shuru mein top 5 services ke forms.

---

# Phase 5: Login aur Security

### [ ] T-41 · Mobile OTP 🔴 P1 · M · ⛔ Client
**PRD:** C-03

**Steps:**
1. **Firebase Phone Auth** (`signInWithPhoneNumber` + reCAPTCHA). India mein DLT ki zarurat Firebase khud sambhalta hai, lekin har SMS ka paisa lagta hai (Blaze).
2. Register par mobile verify, aur login ke liye "OTP se login" ka option. Email/password bhi rahe.
3. Ek mobile number, ek account: `phoneNumber` Auth mein unique hai.
4. Test ke liye Console mein "test phone numbers" (bina SMS ke).

**⛔ Client se:** OTP chahiye ya sirf password? SMS ka kharcha kaun dega?

---

### [x] T-42 · Inactivity Logout 🟠 P2 · S ✅ (06 Dec 2026)
**PRD:** C-05

**Steps:** Ek hook `useIdleLogout(minutes)`: customer 30 min, admin 15 min. 1 minute pehle warning popup "Abhi bhi yahan ho?". Mouse/keyboard activity par timer reset.

**Ho gaya:** `src/lib/useIdleLogout.js` + `src/components/IdleWarning.jsx`. Customer 30 min, admin 15 min, 1 minute pehle warning, phir `/login?reason=idle`.

---

### [ ] T-43 · Admin 2FA 🔴 P1 · M · Blaze plan
**PRD:** A-02

**Steps:** Firebase Auth ko **Identity Platform** par upgrade karna (Blaze), phir TOTP (authenticator app) ya SMS multi-factor. Admin/staff/owner ke liye zaroori, customer ke liye optional. **Lockout (C-06)** Firebase khud karta hai ("too many attempts"), Console mein setting check karna.

---

### [ ] T-44 · Account Delete Request, Mobile/Email Badalna 🟢 P3 · M
**PRD:** C-22, C-25

**Steps:** Profile mein "Account delete karne ki request" → admin approve kare → personal data hatao, lekin payments ke records kanoon ke hisaab se rakho. Email badalna Firebase `verifyBeforeUpdateEmail` se, aur mobile badalna OTP (T-41) se.

---

# Phase 6: Launch ki Taiyari

### [ ] T-45 · Production Backend ka Final Decision 🔴 P1 · ⛔ Client
`firebase-plan.md` §9 dekho. Do raaste:
1. **Firebase hi rakhna:** naya `sevapoint-prod` project, Blaze plan, Cloud Functions (custom claims, notifications, file checks), App Check, backups. Code mein kam badlav.
2. **PostgreSQL + Node API par jaana (PRD ka original plan):** sirf `src/services/` ki files badlengi, pages waise hi rahenge.

Client ke budget aur maintenance ke hisaab se decide karna.

### [ ] T-46 · Alag Environments 🟠 P2 · S
`sevapoint-dev` aur `sevapoint-prod` alag projects, `.env.development` / `.env.production`, aur `.firebaserc` mein dono aliases. **Asli customer ka data kabhi dev mein nahi.**

### [x] T-47 · Vercel Deploy + Env Variables 🔴 P1 · S ✅ (07 Dec 2026)
Live: https://seva-point.vercel.app (Arihans ka Vercel account, `main` par push = apne aap deploy). Env variables aur security headers live par check kiye.
1. Vercel → Project → Settings → Environment Variables mein saare `VITE_FIREBASE_*` aur `VITE_DOCUMENT_STORAGE` daalo, warna live site khulte hi error degi.
2. Firebase Console → Authentication → Settings → **Authorized domains** mein Vercel ka domain aur asli domain jodo.
3. `vercel.json` (SPA rewrite) already hai. Deploy ke baad `/services/...` jaisi URL refresh karke check karna.

### [ ] T-48 · Backups, Monitoring, Data Retention 🔴 P1 · M
**PRD:** B-10, B-11, B-14
- Firestore scheduled backups (Blaze), aur ek baar restore ki test.
- Sentry (errors) aur UptimeRobot (site chal rahi hai ya nahi).
- Data kitne din rakhna hai: purani applications/documents apne aap hatane wala scheduled function (⛔ client se din).

### [ ] T-49 · Automated Tests Repo mein 🟠 P2 · M 🟡 (06 Dec 2026)
Abhi ek end-to-end test script hai jo **project ke bahar** (scratchpad) hai: register → apply → cancel → admin → Rules check, aur end mein test data delete.

**Ho gaya / baki:** `tests/` mein unit tests (`npm test`, 98 tests). **08 Dec 2026:** Firestore Rules tests `tests-rules/` mein (`npm run test:rules`, 28 tests, Emulator + demo project, Java 21 install ho gaya): accounts, roles, suspend, services/fees, notices, enquiries, applications, documents, notifications, audit log. Jaan-boojh kar rule kamzor karke check kiya, tests ne pakda. **Baki:** e2e (Playwright), GitHub Actions.
1. Use `tests/e2e/` mein laana (Playwright).
2. Firestore Rules ke liye `@firebase/rules-unit-testing` + Emulator. Iske liye Java install karna padega.
3. `npm test`, aur chaho to GitHub Actions mein.

### [ ] T-50 · Pre-launch Security Check aur Acceptance Tests 🔴 P1 · M
PRD §10.9 ki checklist aur §17 ke acceptance tests ek-ek karke:
- customer dusre ka data na dekh sake
- files private hon
- admin pages bina role ke na khulein
- HTTPS
- policies live
- backups restore hote hon

Sab pass hone ke baad hi asli customers.

---

## 🎨 Naya Design + Customer App

### [x] T-51 · Poori site ka naya design (palette B) + Customer PWA ✅ (06 Dec 2026)
**Design doc:** `doc/redesign-pwa-design.md` · **Plan:** `doc/redesign-pwa-plan.md`

**Kya hua:**
- Teeno hisse (website, customer dashboard, admin) ek hi palette par: Indigo + saffron. Saare rang `src/styles/tokens.css` mein, baaki CSS mein hex nahi (test isko check karta hai).
- Fonts: Schibsted Grotesk (headings) + IBM Plex Sans (text). Labels sentence case mein, ALL CAPS hata diye.
- Home hero mein 3D stamp scene (three.js). Sirf achhe phone/computer par load hota hai; data saver, reduced motion ya kamzor phone par sirf flat kaagaz wali image.
- Customer dashboard phone ke liye: neeche tab bar, naya "Apply for a service" page (`/customer/apply`, search ke saath).
- Admin: dense tables (row ~50px), bade aur padhne laayak text, indigo sidebar.
- Customer app (PWA): install ho sakta hai (Android button, iPhone par "Share → Add to Home Screen"), offline screen, "Update available" banner, naye release ke baad purani files ka ek baar reload.
- Pehli paint ke liye halka splash (`index.html`), fonts render nahi rokte: slow phone par FCP ~4.4s se ~2.2s.
- Purani `styles.css` se ~500 bekaar rules hataye (105 KB → 67 KB).
- Phone layout (360–768px): admin ki saari tables phone par cards ban jaati hain, filters ek line mein scroll, customer ke filter chips ek line mein, chhote buttons 40px ke.
- Admin header: phone par ☰ menu button, sections ek drawer mein (2 column). Log out ke bagal mein enquiries ki bell: naye enquiries ki ginti, latest khuli enquiries ki list, click karne par Enquiries page par wahi enquiry highlight (`admin/EnquiryBell.jsx`, `lib/enquiryBell.js` + test).

**Baki:**
- Firestore rules, indexes aur storage rules commit ho gaye hain par **deploy nahi hue** (quota khatam tha). Quota aane par: `firebase deploy --only firestore:rules,firestore:indexes,storage`. Tab tak live par kuch screens permission/index error de sakti hain.
- Firestore ka daily quota khatam hone ki wajah se signed-in screens ki aakhri jaanch (r2-check) baad mein dobara chalani hai.

---

## ⛔ Client se Kya Chahiye (inke bina kuch tasks atke hain)

| Kya chahiye | Kis task ke liye |
|---|---|
| Asli address, phone, WhatsApp, email, timings, chhuttiyan, photos | T-08, T-09 |
| Har service ka charge, govt fee, documents, processing time | T-02, T-18, T-28 |
| Policies ki khaali jagah (grievance officer, refund rules, court ka sheher) | T-10 |
| File size limit (5 MB ya 10 MB) | T-18 |
| Login: OTP ya password? SMS ka kharcha? | T-41 |
| Part-payment, discount, GST | T-34, T-35 |
| Bhasha: English + Marathi/Hindi? | T-13 |
| Blaze plan (card) | T-21, T-43, T-48 |
| Production: Firebase ya PostgreSQL? Hosting aur domain | T-45, T-47 |

---

## 🧹 Chhote kaam / saaf-safai
- [x] `doc/progress.md` ki purani lines (A-10, A-16, CustomerDashboard.jsx, localStorage wali chetavni) theek ki (06 Dec 2026 audit).
- [ ] Build ki "chunk size" warning: admin/portal ko lazy load karo (T-11 mein).
- [x] Firestore reads kam kiye (06 Dec 2026): service catalog browser cache + version doc `settings/catalog`, overview mein count query. **Dhyan:** naye features mein bhi poori collection ka live listener har page par mat lagao; jahan ho sake cache, `limit` ya count query.
- [ ] Admin ke liye saari applications ka live listener (`AppContext`) applications badhne par mehenga hoga: T-25 pagination ke saath sirf zaroori (khuli / haal ki) applications sunna.
- [ ] `src/data/site.js` ke placeholder (`[brackets]`) asli data aane par hatao.
- [ ] Firestore quota reset hone ke baad: purane `test-r2-*` test accounts hatao aur signed-in screens ki jaanch (r2-check, public-check) dobara chalao.
- [ ] Har bada task poora hone par `npm run build`, test, aur phir `main` par commit + push.

---

## ✅ Mera suggested order (agle 2–3 hafte)

1. **T-01** Service detail page → **T-02** Service edit form → **T-03** Filters
2. **T-14** Status workflow → **T-15** Timeline → **T-25** Application detail + filters
3. **T-07** Enquiry inbox → **T-06** Notices → **T-05** Home search
4. Blaze plan milte hi **T-21** Storage → **T-22/T-23** Document review → **T-24** Final documents
5. Uske baad **T-34** Payments → **T-35** Receipt → **T-38** Notifications

### [ ] T-51 Email + Mobile OTP verification (Blaze ke baad)
> **08 Dec 2026 ko user ne tay kiya:** Blaze ke baad sirf do cheezein: (1) **signup par email OTP**, (2) **My profile mein mobile OTP**. Dono mein same popup (6 box, resend timer, galat OTP par shake, "VERIFIED" stamp). OTP se login (T-41 ka step 2) abhi nahi.
>
> **Mobile verify (My profile):** mobile number ke paas **"Verify"** button (verify hone par "Verified ✓" badge). Click → Firebase Phone Auth se SMS (`linkWithPhoneNumber` + invisible reCAPTCHA, number `+91` ke saath) → wahi OTP popup → `confirmationResult.confirm(code)`. Phone number Auth account se jud jaata hai (ek number = ek account, Auth khud rokta hai). Profile mein `mobileVerified` rules se tabhi likh sakein jab `request.auth.token.phone_number == '+91' + mobile`. Number badla to `mobileVerified` false aur phir se verify (purana phone `unlink`). Test ke liye Console → Authentication → test phone numbers (bina SMS). Har SMS ka paisa Blaze par.
>
> **Email verify (signup):** neeche wala plan (Cloud Functions + Gmail).

#### Email OTP ka plan (07 Dec 2026)
> Plan 07 Dec 2026 ko tay hua. Firebase email OTP nahi deta, aur OTP browser mein banana asurakshit hai, isliye server chahiye.
- **Server (Firebase Cloud Functions, Blaze plan; budget alert ₹100):**
  - `sendSignupOtp`: server par random 6 ankon ka OTP; Firestore mein sirf HMAC hash (browser se padhna rules se band); email bhejna.
  - `verifySignupOtp`: sahi OTP par Admin SDK se account `emailVerified: true`; client token refresh karta hai.
  - Seema: OTP 10 minute; 5 galat try ke baad naya OTP; resend 60 second baad, ghante mein max 5.
- **Email:** abhi centre ka Gmail + App password (nodemailer, ~500/din, muft). Permanent domain ke baad Brevo/Resend ka muft plan, apne domain se.
- **Register page par popup (naya page nahi):** "We sent a 6-digit code to …"; 6 box, auto-next, paste, number keyboard; Resend par 60 second ka timer; galat OTP par halka shake aur bachi try.
- **Stamp animation:** SevaPoint ki mohar "VERIFIED" chhaapti hai (~1 second, logo wala stamp, three.js nahi); reduced motion par seedha "Verified ✓"; phir dashboard.
- Popup band kiya toh portal mein "Enter code" se wahi popup dobara.
- **User tay karega:** bina verify kiye application submit rokna hai ya nahi (rules mein `email_verified`).
- **User ke kaam:** Blaze on, Gmail App password, `firebase deploy --only functions`.

## Blaze ke baad (08 Dec 2026 ko tay hua)
> Saara bacha hua kaam Firebase Blaze plan lene ke baad. SEO/GEO/AEO bhi Blaze ke baad (aur permanent domain chahiye).
1. [ ] **Service content report:** 132 services mein se jinki fees, documents list, din ya steps khaali ya generic hain, unki list client ke liye.
2. [ ] **`firebase.json` hosting setting:** headers, rewrites, cache (Vercel se Firebase Hosting par jaane ke liye).
3. [ ] **`doc/handover.md` checklist:** accounts, Blaze, region asia-south1, domain, pehla admin, deploy steps, kharcha, client ko kya dena.
4. [ ] **DPDP:** consent checkbox + 18+ pushti, consent waapas / account delete request, cookies section, data leak plan.
5. [ ] **Storage (asia-south1) on**, documents cloud mein (final documents T-24 bhi isi se chalu: `VITE_DOCUMENT_STORAGE=firebase`); **signup par email OTP + My profile mein mobile OTP, same popup + stamp animation (T-51)**; Firestore ka automatic backup; documents purane hone par hatane ka niyam.
6. [ ] **Status update email/WhatsApp par:** status badalne ya final document aane par customer ko email (OTP wale Gmail setup se, Cloud Function). WhatsApp ke liye Business API (paid) — tab decide karna.
7. [ ] **SEO/GEO/AEO (T-11)** + **reCAPTCHA / App Check:** permanent domain ke baad.
