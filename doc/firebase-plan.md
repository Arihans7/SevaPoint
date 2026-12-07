# SevaPoint — Firebase Structure Plan

> **Kis liye:** Abhi development aur project chalane ke liye (demo/testing phase).
> **Production:** Launch ke time is setup ko dobara review karna hai, aur ho sakta hai badalna pade (Section 10).
> **Date:** 05 Dec 2026

---

## 1. Basic idea (simple bhasha mein)

Abhi saara data browser ke `localStorage` mein hai. Firebase lagane ke baad:

| Abhi (localStorage) | Firebase ke baad |
|---|---|
| `sevapoint_demo_users` (password bina encryption ke) | **Firebase Authentication**: password Google sambhalega, hum kabhi dekh bhi nahi sakte |
| `sevapoint_current_user` | Firebase khud yaad rakhta hai ki kaun login hai |
| `sevapoint_demo_profile_<email>` | **Firestore** → `users` collection |
| `sevapoint_demo_applications` | **Firestore** → `applications` collection |
| `sevapoint_service_catalog` | **Firestore** → `categories` + `services` collections |
| IndexedDB (files) | **Cloud Storage** → `applications/...` folder |
| Admin ka fixed password code mein | Admin bhi normal login karega. Uske `users` doc mein `role: "admin"` hoga. |

**Fayda:** data ek jagah (Google ke server, Mumbai) par rahega. Customer phone se apply karega to admin ko computer par turant dikhega.

### Firebase ke words (jo aage use honge)
- **Collection** = ek folder, jaise `applications`.
- **Document** = us folder ki ek file, jaise ek application. Iske andar fields hoti hain (`status`, `serviceName`…).
- **Subcollection** = document ke andar ek aur folder, jaise ek application ke andar uski `documents` list.
- **Security Rules** = Firebase ke niyam ki kaun kya padh ya likh sakta hai. **Asli security yahi hai.** Website ka code koi bhi badal sakta hai, Rules nahi.

---

## 2. Sabse zaroori design rule: "Services layer" 🔑

Production mein Firebase badalna pad sakta hai. Isliye **pages kabhi seedha Firebase ko call nahi karenge.** Beech mein ek layer hogi:

```
Pages (React)  →  src/services/*.js  →  Firebase
                  (sirf ye files Firebase ko jaanti hain)
```

```
src/
  firebase/
    config.js              Firebase start karna (keys .env se)
  services/
    authService.js         register, login, logout, currentUser
    userService.js         profile padhna/save karna, customers ki list (admin)
    catalogService.js      categories + services
    applicationService.js  application banana, list, status badalna, history
    documentService.js     files upload/download
    noticeService.js       notices
    enquiryService.js      contact form enquiries
    auditService.js        audit log entries
```

Kal agar Supabase ya apne Node.js server par jaana pada, to **sirf `src/services/` ki files dobara likhni hongi.** Pages, design aur flow waise hi rahenge.

**Rule:** har service function ek saada JavaScript object return karega (Firebase ka special object nahi), aur dates ko normal `Date` mein badal dega.

---

## 3. Firebase mein kya-kya on karna hai

| Product | Kis liye | Plan / Kharcha |
|---|---|---|
| **Authentication** (Email/Password) | Customer aur admin login | Free |
| **Cloud Firestore** | Saara data | Free plan mein roz ki limit hai (reads/writes). Demo ke liye kaafi hai. |
| **Cloud Storage** | Upload ki hui files | ⚠️ Naye projects mein Storage ke liye **Blaze (pay-as-you-go) plan** chahiye, yani card lagana padega. Free limit ke andar charge nahi hota. **Budget alert (jaise ₹100) zaroor lagao.** |
| Hosting (optional) | Website host karna | Abhi Vercel chal raha hai, to zaroori nahi |
| ~~Cloud Functions~~ | Server par code chalana | **Abhi nahi.** Production mein dekhenge (Section 10). |
| ~~Phone OTP~~ | Mobile se login | **Abhi nahi**, SMS ka paisa lagta hai. Abhi email/password hi chalega, jaisa abhi hai. |

> Plans aur limits Google badalta rehta hai. Setup karte waqt Firebase ki pricing page ek baar check kar lena.

### ⚠️ Region: ek baar chunne ke baad badal nahi sakte
Firestore aur Storage dono ke liye **`asia-south1` (Mumbai)** chunna. Isse customer ka data India mein rahega (PRD §11).

---

## 4. Database structure (Firestore collections)

```
users/{uid}
categories/{categoryId}
services/{serviceId}
applications/{applicationId}
    ├── statusHistory/{id}      status kab, kisne, kyun badla
    ├── documents/{docId}       upload ki hui files ki jaankari
    └── internalNotes/{id}      sirf admin/staff ke notes (baad mein)
notices/{noticeId}
enquiries/{enquiryId}
settings/site
counters/applications
auditLogs/{logId}
payments/{paymentId}            (Release 2, baad mein)
```

### 4.1 `users/{uid}`
`uid` = Firebase Authentication ka user ID. Profile bhi isi document mein rahegi.

```js
{
  role: "customer",            // "customer" | "admin"  (baad mein: "staff", "accountant", "owner")
  status: "active",            // "active" | "suspended"
  fullName: "Ravi Patil",
  mobile: "9876543210",
  email: "ravi@example.com",
  // profile (sab optional)
  fatherName: "", dateOfBirth: "", gender: "",
  address: "", city: "", district: "", state: "", pincode: "",
  education: "", occupation: "",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```
- Password yahan **kabhi nahi** aayega, wo Firebase Authentication mein hai.
- Customer apna `role`, `status` ya `email` khud nahi badal sakta (Rules mein, Section 6).

### 4.2 `categories/{categoryId}`
```js
{
  slug: "identity",
  title: "Identity & ID Services",
  description: "Assistance with identity documents and related applications.",
  tag: "Identity",
  icon: "BadgeCheck",          // lucide icon ka naam
  order: 2,
  isVisible: true
}
```

### 4.3 `services/{serviceId}`
Ye Task 2 (service data model) wala design hi hai.
```js
{
  code: "PAN-NEW",
  slug: "pan-card-application",
  name: "PAN Card application",
  categoryId: "identity",
  categoryTitle: "Identity & ID Services",   // copy rakhi hai, taaki list mein category alag se na padhni pade
  shortDescription: "",
  fullDescription: "",
  serviceCharge: null,         // cafe ka charge (₹). null = "centre se confirm karein"
  governmentFee: null,         // official fee, hamesha alag
  documents: ["Proof of identity", "Proof of address"],
  eligibility: "",
  instructions: [],
  processingTime: "7–15 working days",
  processingDays: 15,          // baad mein overdue nikalne ke liye
  dependsOnGovtOffice: true,
  isOpen: true,                // applications le rahe hain ya nahi
  isVisible: true,             // website par dikhe ya nahi (delete ki jagah)
  popular: false,
  order: 1,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```
- **Delete nahi karna**, sirf `isVisible: false` (PRD §6.5: jis service mein applications hain wo delete nahi hogi).

### 4.4 `applications/{applicationId}`
```js
{
  referenceNo: "SP-2026-000123",   // counters se banega (4.9)
  customerId: "<uid>",             // kiski application hai (permission isi se check hogi)
  customerName: "Ravi Patil",      // copy, taaki admin list jaldi bane
  customerMobile: "9876543210",

  serviceId: "<serviceId>",
  serviceName: "PAN Card application",
  // Submit ke time ka price. Baad mein service ka price badle to ye nahi badlega (PRD §6.5).
  serviceCharge: 100,
  governmentFee: 107,

  status: "Submitted",   // Draft | Submitted | Under review | Action required |
                         // Accepted for processing | In progress | Completed |
                         // Rejected | Cancelled | Closed   (PRD §7)
  formData: {            // customer ka bhara hua form
    applicantName: "", mobile: "", email: "", address: "", notes: ""
  },
  customerRemark: "",    // admin ka message jo customer ko dikhega
  cancelReason: "",
  rejectReason: "",
  assignedTo: null,      // staff ka uid (baad mein)
  documentCount: 2,

  createdAt: Timestamp,
  submittedAt: Timestamp,
  updatedAt: Timestamp
}
```

#### `applications/{id}/statusHistory/{autoId}` (timeline, PRD §7)
```js
{ from: "Submitted", to: "Under review", changedBy: "<uid>", changedByRole: "admin",
  reason: "", at: Timestamp }
```
Ek baar likhne ke baad edit ya delete nahi hoga.

#### `applications/{id}/documents/{docId}`
```js
{
  name: "aadhaar.pdf", type: "application/pdf", size: 234567,
  storagePath: "applications/<appId>/<docId>-aadhaar.pdf",
  status: "Uploaded",    // Uploaded | Under review | Accepted | Rejected | Replacement required
  rejectReason: "",
  kind: "customer",      // "customer" (customer ne daala) | "final" (staff ka final certificate)
  uploadedBy: "<uid>", uploadedAt: Timestamp
}
```

### 4.5 `notices/{noticeId}`
```js
{ title: "", content: "", category: "Recruitment",  // Scholarship | Examination | Recruitment | Holiday
  startDate: Timestamp, endDate: Timestamp, link: "", isVisible: true, createdAt: Timestamp }
```

### 4.6 `enquiries/{enquiryId}`
```js
{ name: "", phone: "", serviceInterest: "", message: "",
  status: "New",          // New | Replied | Closed
  adminNote: "", createdAt: Timestamp }
```

### 4.7 `settings/site` (ek hi document)
Abhi ka `src/data/site.js` yahan aayega, taaki admin panel se edit ho sake (R1-13).
```js
{ name: "", address: "", phone: "", whatsapp: "", email: "", hours: "", holidays: [], mapUrl: "" }
```

### 4.8 `auditLogs/{logId}`
```js
{ action: "application.status_changed",  // login, document.downloaded, service.price_changed …
  actorId: "<uid>", actorRole: "admin",
  targetType: "application", targetId: "<appId>",
  details: { from: "Submitted", to: "Under review" },   // password/OTP/file content kabhi nahi
  at: Timestamp }
```
Sirf naya log ban sakta hai. Edit ya delete nahi hoga.

### 4.9 `counters/applications`
```js
{ lastNumber: 122 }
```
Application submit hote waqt ek **transaction** mein number 1 badhega aur `SP-2026-000123` banega. Transaction ka matlab: do log ek saath submit karein to bhi number repeat nahi hoga.

### 4.10 `payments/{paymentId}`: Release 2 mein (abhi nahi banana)
Sirf naam ke liye rakha hai: `applicationId`, `serviceCharge`, `governmentFee`, `discount`, `amountPaid`, `method`, `upiRef`, `recordedBy`, `receiptNo`, `status`. Iska poora design payments ke task ke saath karenge.

---

## 5. Cloud Storage (files ke folders)

```
applications/{applicationId}/{docId}-{fileName}     customer ke documents
final/{applicationId}/{docId}-{fileName}            staff ke final documents (certificate, acknowledgement)
public/                                             website ki photos (About page etc.)
```
- File upload hone ke baad uski jaankari `applications/{id}/documents` mein save hogi.
- Download ke liye Firebase ka thodi der chalne wala link milega.

---

## 6. Security Rules (draft, development ke liye)

> Ye rules repo mein `firestore.rules` aur `storage.rules` files mein rahenge, aur Firebase CLI se deploy honge.
> **"Test mode" mein database kabhi mat chhodna.** Test mode mein koi bhi saara data padh ya mita sakta hai.

### 6.1 `firestore.rules`
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() { return request.auth != null; }
    function me() { return get(/databases/$(database)/documents/users/$(request.auth.uid)).data; }
    function isAdmin() { return signedIn() && me().role == 'admin'; }
    function app(appId) { return get(/databases/$(database)/documents/applications/$(appId)).data; }
    function ownsApp(appId) { return signedIn() && app(appId).customerId == request.auth.uid; }

    // Customer khud sirf ye status changes kar sakta hai (PRD §7)
    function customerCanMove(from, to) {
      return (from == 'Draft' && to in ['Draft', 'Submitted', 'Cancelled'])
          || (from == 'Submitted' && to == 'Cancelled')
          || (from == 'Action required' && to in ['Under review', 'Cancelled']);
    }

    match /users/{uid} {
      allow read: if request.auth.uid == uid || isAdmin();
      // Register karne wala hamesha "customer" hi banega
      allow create: if request.auth.uid == uid
                    && request.resource.data.role == 'customer'
                    && request.resource.data.status == 'active';
      // Customer apna role/status/email nahi badal sakta
      allow update: if isAdmin()
                    || (request.auth.uid == uid
                        && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'status', 'email']));
      allow delete: if false;
    }

    match /categories/{id} { allow read: if true; allow write: if isAdmin(); }
    match /services/{id}   { allow read: if true; allow write: if isAdmin(); }
    match /settings/{id}   { allow read: if true; allow write: if isAdmin(); }

    match /notices/{id} {
      allow read: if resource.data.isVisible == true || isAdmin();
      allow write: if isAdmin();
    }

    match /enquiries/{id} {
      allow create: if request.resource.data.status == 'New'
                    && request.resource.data.keys().hasOnly(['name', 'phone', 'serviceInterest', 'message', 'status', 'createdAt']);
      allow read, update: if isAdmin();
      allow delete: if false;
    }

    match /counters/applications {
      allow read: if signedIn();
      allow update: if signedIn() && request.resource.data.lastNumber == resource.data.lastNumber + 1;
    }

    match /applications/{appId} {
      allow read: if isAdmin() || (signedIn() && resource.data.customerId == request.auth.uid);
      allow create: if signedIn()
                    && request.resource.data.customerId == request.auth.uid
                    && request.resource.data.status in ['Draft', 'Submitted'];
      allow update: if isAdmin()
                    || (signedIn()
                        && resource.data.customerId == request.auth.uid
                        && customerCanMove(resource.data.status, request.resource.data.status)
                        && request.resource.data.diff(resource.data).affectedKeys()
                             .hasOnly(['status', 'formData', 'cancelReason', 'updatedAt', 'submittedAt', 'documentCount']));
      allow delete: if false;

      match /statusHistory/{id} {
        allow read: if isAdmin() || ownsApp(appId);
        allow create: if signedIn() && request.resource.data.changedBy == request.auth.uid
                      && (isAdmin() || ownsApp(appId));
        allow update, delete: if false;
      }
      match /documents/{docId} {
        allow read: if isAdmin() || ownsApp(appId);
        allow create: if isAdmin() || (ownsApp(appId) && request.resource.data.status == 'Uploaded');
        allow update: if isAdmin();
        allow delete: if false;
      }
      match /internalNotes/{id} {
        allow read, write: if isAdmin();
      }
    }

    match /auditLogs/{id} {
      allow create: if signedIn() && request.resource.data.actorId == request.auth.uid;
      allow read: if isAdmin();
      allow update, delete: if false;
    }
  }
}
```

### 6.2 `storage.rules`
```js
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    function isAdmin() {
      return request.auth != null
        && firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    function ownsApp(appId) {
      return request.auth != null
        && firestore.get(/databases/(default)/documents/applications/$(appId)).data.customerId == request.auth.uid;
    }

    match /applications/{appId}/{fileName} {
      allow read: if isAdmin() || ownsApp(appId);
      allow create: if ownsApp(appId)
                    && request.resource.size < 10 * 1024 * 1024
                    && request.resource.contentType.matches('application/pdf|image/jpeg|image/png');
      allow update, delete: if false;
    }
    match /final/{appId}/{fileName} {
      allow read: if isAdmin() || ownsApp(appId);
      allow write: if isAdmin();
    }
    match /public/{fileName} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
```

### 6.3 Is development setup ki kamiyan (production se pehle theek karni hain)
- Admin ka role `users` document se check hota hai, aur har check par ek extra read lagta hai. Production mein ye **custom claims** se hona chahiye, jo Cloud Functions se set hote hain.
- Audit log aur status history browser se likhe jaate hain, isliye koi chalaak user log likhna skip kar sakta hai. Production mein ye **Cloud Functions** se likhe jaane chahiye.
- Counter: ek logged-in user bina application banaye bhi number badha sakta hai. Isse bas number mein gap aayega, aur kuch nuksaan nahi.
- Virus scan nahi hai. (App file ke pehle bytes jaanchta hai, par yeh virus scan nahi hai: Blaze ke baad Cloud Functions se scan.)
- **Local mode (abhi)**: documents usi browser ke IndexedDB mein rehte hain. Shared / cyber cafe computer par woh logout ke baad bhi browser mein reh jaate hain. Isliye **launch se pehle Cloud Storage zaroori hai** (VITE_DOCUMENT_STORAGE=firebase).
- **Storage chalu karte waqt (Blaze ke baad)**: (1) `firebase deploy --only storage`; (2) `storage.cors.json` mein asli website ka domain daal ke `gsutil cors set storage.cors.json gs://<bucket>` (getBlob ke liye zaroori; bina iske View/Download nahi chalega); (3) Vercel par `VITE_DOCUMENT_STORAGE=firebase`.
- Admin account ka password leak = saare customers ke documents khatre mein. Admin 2FA (T-43) launch se pehle.
- Enquiry form (bina login) par koi rate limit nahi: spam ho sakta hai. **App Check ka code taiyaar hai** (src/firebase/config.js). Chalu karne ke steps:
  1. Google reCAPTCHA admin (g.co/recaptcha/admin) mein v3 key banao, domains: seva-point.vercel.app aur localhost.
  2. Firebase Console → App Check → web app → reCAPTCHA v3 → secret key daalo.
  3. Vercel aur .env.local mein VITE_RECAPTCHA_SITE_KEY = site key, phir redeploy.
  4. 1–2 din App Check ke metrics dekho (sab "verified" aa rahe hon), tab Firestore aur Authentication par **Enforce** dabao. Localhost ke liye console mein jo debug token chhapta hai, use "Manage debug tokens" mein jodo.
- Password: app mein naya password 8+ akshar. Firebase Console → Authentication → Settings → **Password policy** mein bhi minimum 8 set karo, taaki seedha API se bhi kamzor password na bane.
- Application ki keemat ab rules mein service doc se milayi jaati hai (07 Dec 2026). Admin ke price badalte hi purane cache wale customer ka apply ek baar mana ho sakta hai; page reload se theek.
- Hosting headers (vercel.json): nosniff, frame DENY, Referrer-Policy, Permissions-Policy, HSTS. Poora Content-Security-Policy (script-src) abhi nahi: Firebase aur fonts ke domain test karke baad mein.

---

## 7. Indexes

Kuch queries ke liye Firestore "composite index" maangta hai:

| Collection | Fields | Kis liye |
|---|---|---|
| `applications` | `customerId` ↑, `createdAt` ↓ | Customer ki apni applications, nayi pehle |
| `applications` | `status` ↑, `createdAt` ↓ | Admin ka status filter |
| `notices` | `isVisible` ↑, `startDate` ↓ | Public notices list |

> **Aasan tarika:** index na ho to browser console mein error ke saath ek **link** aata hai. Us link par click karo, index apne aap ban jaayega. Baad mein saare indexes `firestore.indexes.json` mein save kar lenge.

---

## 8. Setup steps

### Step A: Aapko Firebase Console mein karna hai
1. https://console.firebase.google.com par naya project banao, naam jaise `sevapoint-dev`. "dev" isliye ki production ke liye alag project banega.
2. **Authentication** → Sign-in method → **Email/Password** enable karo.
3. **Firestore Database** → Create → location **`asia-south1` (Mumbai)** → **Production mode** chuno (test mode nahi).
4. **Storage** → Blaze plan par upgrade karo → bucket location **`asia-south1`**.
5. **Billing** → Budgets & alerts → chhota budget alert lagao.
6. Project settings → **Your apps** → Web app (`</>`) add karo → jo `firebaseConfig` mile, wo mujhe de do.

> `firebaseConfig` (apiKey wagaira) password nahi hai. Ye website ke code mein public hota hi hai. Security Rules se hoti hai. Phir bhi isko `.env.local` file mein rakhenge (git mein nahi jaayegi), taaki dev aur production project aasani se badal sakein.

### Step B: Mujhe code mein karna hai
1. `npm install firebase`, aur `.env.local` + `src/firebase/config.js` banana.
2. `src/services/` layer banani (Section 2).
3. **Login/Register** ko Firebase Auth par shift karna, aur register par `users/{uid}` document banana.
4. **Pehla admin:** aap website par normal register karoge. Phir Firebase Console → Firestore → `users` → apna document kholo → `role` ko `"admin"` kar do. Fixed admin password code se hat jaayega.
5. **Services ka data:** admin panel mein ek baar chalne wala "Default catalogue import karo" button. Ye `src/data/services.js` se `categories` aur `services` mein daal dega. Isi ke saath Task 2 (service data model) bhi ho jaayega.
6. **Applications + documents:** reference number (counter), file upload Storage mein, aur status history.
7. **Admin pages** ko Firestore se jodna.
8. `firestore.rules`, `storage.rules` aur `firestore.indexes.json` repo mein daal kar deploy karna (`firebase deploy --only firestore,storage`).
9. `localStorage` aur IndexedDB ka purana code hatana. Purana demo data migrate nahi karenge, wo sirf test data tha.

### Optional: Firebase Emulator (local testing)
Firebase apne computer par bhi chal sakta hai, bina cloud ko chhue aur bina kharche ke. Rules test karne ke liye bahut kaam ka hai. Iske liye Java install karni padti hai. Zarurat ho to baad mein setup karenge.

---

## 9. Kaam ka order (Release 1 ke saath kaise judega)

```
1. Firebase setup + services layer + login/register        (B1–B4)
2. categories + services collection  =  Task 2 (data model)  (B5)
3. Service detail page, filters (Task 3–5): Firestore se data
4. Applications + Storage + status history                  (B6)
5. Admin pages Firestore par                                 (B7)
6. notices, enquiries, settings/site (Task 7, 12, 13)
7. Rules + indexes deploy, purana localStorage code hatana  (B8–B9)
```

---

## 10. Production ke time kya badalna/check karna hai

| Cheez | Development (abhi) | Production |
|---|---|---|
| Project | `sevapoint-dev` | Alag `sevapoint-prod` project, **client ke Google account mein** (PRD §13.2) |
| Admin role check | `users` doc ka `role` field | Cloud Functions + custom claims |
| Audit log, status history | Browser se likhe jaate hain | Cloud Functions se (bypass na ho sake) |
| Status flow ke rules | Security Rules | Rules + Cloud Functions |
| Login | Email + password | Mobile OTP (PRD §5.1), admin ke liye 2FA |
| File security | Type aur size check | + Virus scan (Cloud Function + ClamAV) |
| Bots aur abuse | Kuch nahi | **App Check**, CAPTCHA |
| Backups | Nahi | Firestore ke scheduled exports + restore ki testing (PRD §10.6) |
| Reports | Seedhi queries | Counters ya BigQuery export |
| Database hi badalna ho | — | Sirf `src/services/` dobara likhni hogi (Section 2) |

---

## 11. Abhi aapse kya chahiye
- [x] Step A ho gaya (05 Dec 2026): project `sevapoint-dev`, Email/Password on, Firestore Mumbai (`asia-south1`), config mil gaya
- [x] Code mein Step B ho gaya: services layer, Auth, Firestore, 66 services import, applications, rules deploy, localStorage hataya
- [ ] Blaze plan + Storage (Step 5–6) baki. Tab tak files browser mein hain (`VITE_DOCUMENT_STORAGE=local`)
- [ ] Apna admin account banana (Step 10)
