# Naya design (poori site ek jaisi) + Customer App (PWA): design

Status: **owner ne approve kiya (6 Dec 2026)**. Rang final: "Ocean blue", white background (6 Dec 2026 ko palette B ki jagah).

## 1. Kyon

- `webpage/` mein jo alag design preview banaya tha, uske **rang, fonts aur animation** owner ko pasand aaye.
- Abhi teeno hisse alag dikhte hain. Website hari/lime hai (kuch pages neeli/sunehri), admin neela hai, customer portal gehra hara. Isse SevaPoint ek brand nahi lagta.
- Zyaadatar customer **phone** se aate hain. Isliye design tez khulna chahiye, aur customer ke liye ek installable app (PWA) chahiye, jisse woh seedha apni applications dekh sake, apply kar sake aur jawab de sake.

## 2. Goals

1. Website, customer dashboard aur admin dashboard: **ek hi colour palette, fonts aur components** (buttons, cards, forms, status badge, tables).
2. Main website ka look `webpage/` jaisa ho. Home page ke sections usi design mein aayein, aur baaki public pages bhi usi style mein.
3. **3D animation sirf main website (home page hero) par.** Dashboards, login aur forms par koi 3D nahi.
4. **Customer dashboard ka PWA:** phone par "Install" karke app ki tarah khule, aur customer ka saara kaam usi ke andar ho.
5. Jo screen `webpage/` mein nahi bani (admin tables, apply form, login, detail pages, settings), usko usi design system se banana.

## 3. Non-goals (abhi nahi)

- Push notifications (phone par alert). Bhejne ke liye server chahiye, yaani Cloud Functions aur Blaze plan. App ke andar ki notifications (ghanti) pehle se hain.
- Admin ka PWA. Admin dashboard browser mein hi chalega.
- Naye features ya data mein badlav. Services, notices, applications, rules sab waise hi rahenge. Sirf look aur customer app.
- Hindi/Marathi translation.

## 4. Anti-goals (yeh hua to kaam fail maana jaayega)

- Phone par home page dheema khule. Pehle screen ka text aur buttons 3D load hone ka intezaar na karein.
- Sasta phone garam ho, ya scroll atke.
- Koi purana kaam toot jaaye: login, apply, upload, status, notifications, walk-in, overdue. Release 2 ka test script pass hona chahiye.
- Rang sirf "sundar" ho par padhne mein mushkil. Text ka contrast WCAG AA ke andar rahe.

## 5. Approaches (jo soche)

| | Tarika | Trade-off |
|---|---|---|
| A | 3D har phone par | Sabko 3D, par kamzor phone/data par bhaari |
| **B** | **Phone dekh kar:** achhe phone/computer par 3D; kamzor phone, data saver ya "kam motion" setting par wahi kahani halki CSS animation se | Tez bhi, 3D bhi. Do version banane ka thoda extra kaam |
| C | 3D hata kar sirf CSS animation | Sabse tez, par pasand wala 3D chala jaata |

**Chuna gaya: B, sirf main website ke hero par.** Ye builder ki call hai: owner ne 3D sirf main website par maanga aur phone users ki baat ki. Owner chahe to badal sakta hai.

Customer app ke liye do raaste the: (1) alag mobile app (Play Store), (2) PWA. **PWA chuna.** Owner ne khud PWA kaha. Iska code wahi React app hai, Play Store ka kharcha ya review nahi, aur update turant pahunchta hai.

## 6. Design system

### Rang
**Final: "Ocean blue", white background (V3)**, owner ne 6 Dec 2026 ko chuna. Isne pehle wala palette B (Indigo + saffron) hata diya. Owner ka palette: Deep Ocean Blue #1F658D, Dark Slate Navy #233044, Cool Slate Gray #64748B, Soft Ice Blue #F3F6FA, White, Pale Sky Blue #E8F0FE. Preview (wahi home page, sirf rang badle): https://claude.ai/artifact/KQcBchsEFGF8rwrA2h15f4. Saare rang `src/styles/tokens.css` mein; baaki shades (hover, borders) builder ne isi palette se nikaale.

| Naam | Value | Kahan |
|---|---|---|
| paper | #ffffff | page ka background (V3: white) |
| white | #ffffff | cards |
| ink | #233044 (Dark Slate Navy) | text, aur dark hisse: upar ki patti, About band, footer (white par 13.3:1) |
| muted | #64748b (Cool Slate Gray) | halka text (white par 4.8:1) |
| line / line-strong | #dce3ec / #c3cdda | borders |
| brand | #1f658d (Deep Ocean Blue) | buttons, links, active nav (white text 6.4:1) |
| brand-dark | #174e6d | hover, website/customer/admin sidebar (white text 8.9:1) |
| brand-soft / brand-soft-2 | #e8f0fe (Pale Sky Blue) / #d6e4f5 | halke background, chips (brand text 5.5:1) |
| marker | #e8f0fe | dark band par highlight aur button (navy par 11.6:1) |
| neutral-soft | #f8fafc | Draft/Closed badge ka background (gray text 4.5:1; Soft Ice Blue #F3F6FA par gray sirf 4.4:1 aata, isliye thoda aur halka) |
| ok | #17663f on #e1f2e8 | Completed (6.0:1) |
| warn | #7a4a00 on #fff0c7 | Action required (6.6:1) |
| danger | #9b2c22 on #fbe8e5 | Rejected / Cancelled (6.4:1) |
| info | brand on brand-soft | Submitted / In progress |

Status rang saari jagah ek jaise honge, jaise "Action required" har jagah ek hi rang. Saath mein icon aur text bhi hoga, sirf rang par bharosa nahi.

### Fonts
- Headings: **Schibsted Grotesk**. Text: **IBM Plex Sans**. Dono Google Fonts se, `display=swap` ke saath.
- Sirf zaroori weights load honge, taaki phone par halka rahe.

### Components (ek baar bana kar teeno jagah use)
Button (primary / outline / danger), input, select, textarea, checkbox, card, status badge, table, tabs, empty state, alert/notice, modal, sidebar nav, top bar.

### Motion
- **Home hero:** 3D (approach B).
- **Baaki jagah sirf chhoti, kaam ki motion:** hover, panel khulna, toast. Scroll par sections ka halka "aana" sirf public pages par.
- Phone ki "reduce motion" setting on ho to animation band.

## 7. Hisse aur kram

Har hissa poora karke owner ko report jaayegi.

1. **Rang check (pehla kadam):** ek preview page jisme 2–3 palette variants teeno jagah ke chhote namoone par dikhenge: website hero, admin table, customer card. Owner ek chunega.
2. **Design system:** tokens aur components `styles.css` mein. Purane hard-coded rang hataye jaayenge.
3. **Main website:**
   - Home page `webpage/` jaisa banega: hero, popular services, all services, Jobs & Forms, process, digital tools, why us, about, FAQ, contact, footer.
   - Data wahi rahega jo abhi Firestore/settings se aata hai.
   - Baaki public pages (services, category, service detail, notices, about, contact, FAQ, policy, 404, login/register) usi style mein.
   - 3D: three.js npm se, alag chunk mein, page dikhne ke baad load hoga. Strong device check: data saver band, reduce-motion band, achhi memory/CPU, WebGL chalta ho. Baaki sabko CSS version milega.
4. **Customer dashboard:** naye rang/fonts mein, bina 3D ke. Saath mein **app ke andar "Apply for a service" ki list**, taaki installed app se bahar public website par na jaana pade.
5. **Admin dashboard:** naye rang/fonts mein, bina 3D ke. Tables zyada data dikhane laayak (dense) rahengi.
6. **Customer PWA:**
   - `manifest`: naam, icons, theme colour, start page `/customer/dashboard`.
   - Service worker (app shell cache):
     - Bina net ke app khule to "You are offline" screen dikhe.
     - Nayi version aaye to "Update available" dikhe.
     - Firestore ka data cache nahi hoga, sirf app ki files.
   - Install:
     - Android/Chrome: dashboard par "Install the SevaPoint app" button.
     - iPhone: "Share → Add to Home Screen" ka chhota guide.
   - Installed app mein login → seedha dashboard.
7. **Testing:**
   - Build aur lint.
   - Release 2 E2E script.
   - Har hisse ke phone (390 px) aur desktop screenshots.
   - Phone emulation par home page ki speed jaanch: pehla text jaldi dikhe, aur kamzor device par three.js load na ho.
   - PWA install ka test (Chrome).

## 8. Owner ke faisle

1. Phone par app ka naam: **SevaPoint** (6 Dec 2026). Icon: abhi ka brand mark naye rang mein.
2. Installed app mein bhi **30 minute auto logout: haan** (6 Dec 2026).
3. Rang: **"Ocean blue", white background, final** (6 Dec 2026; palette B ki jagah).

## 9. Builder ke faisle (owner check kar le)

- 3D ke liye approach B, sirf home hero par.
- three.js aur GSAP CDN se nahi, npm se apne build mein (offline/PWA aur bharose ke liye). Dono lazy load honge.
- PWA bina naye plugin ke, chhote haath se likhe service worker se. Ya agar zyada saaf lage to `vite-plugin-pwa`. Install karne se pehle poochenge.
- Push notifications baad mein (Blaze plan ke saath).
- `webpage/` folder reference ke liye waise hi rahega, commit nahi hoga.
