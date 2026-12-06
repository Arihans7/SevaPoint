import {
  BadgeCheck, BriefcaseBusiness, Calculator, FileCheck2, FileText, GraduationCap,
  Landmark, MapPin, Printer, ShieldCheck
} from 'lucide-react';

// Default service catalogue (category → list of service names).
// Used to seed Firestore (admin → Services → Import) and as a fallback before it is seeded.
export const services = [
  {
    icon: FileText,
    iconName: 'FileText',
    slug: 'government-forms-and-applications',
    title: 'Government Forms & Applications',
    text: 'Online government applications, registrations and renewals.',
    tag: 'Government',
    items: [
      'Online government forms',
      'Government registrations',
      'Application submissions',
      'Application corrections',
      'Scheme applications',
      'Online document applications'
    ]
  },
  {
    icon: BadgeCheck,
    iconName: 'BadgeCheck',
    slug: 'identity-and-id-services',
    title: 'Identity & ID Services',
    text: 'Assistance with identity documents and related applications.',
    tag: 'Identity',
    items: [
      'PAN Card application',
      'PAN Card correction',
      'Aadhaar-related assistance',
      'Voter ID application',
      'Passport application assistance',
      'Identity document updates'
    ]
  },
  {
    icon: FileCheck2,
    iconName: 'FileCheck2',
    slug: 'certificates-and-documents',
    title: 'Certificates & Documents',
    text: 'Application assistance for important personal and government certificates.',
    tag: 'Certificates',
    items: [
      'Income Certificate',
      'Caste Certificate',
      'Non-Creamy Layer Certificate',
      'Domicile Certificate',
      'Nationality Certificate',
      'Birth Certificate',
      'Death Certificate',
      'Other government certificates'
    ]
  },
  {
    icon: BriefcaseBusiness,
    iconName: 'BriefcaseBusiness',
    slug: 'jobs-and-recruitment',
    title: 'Jobs & Recruitment',
    text: 'Recruitment applications, competitive exams and job-related forms.',
    tag: 'Recruitment',
    items: [
      'SSC recruitment forms',
      'Railway recruitment forms',
      'Banking recruitment forms',
      'MPSC applications',
      'UPSC applications',
      'Admit card downloads',
      'Exam registrations',
      'Government job applications'
    ]
  },
  {
    icon: GraduationCap,
    iconName: 'GraduationCap',
    slug: 'education-and-scholarships',
    title: 'Education & Scholarships',
    text: 'Student applications, admissions, scholarships and examination services.',
    tag: 'Education',
    items: [
      'Scholarship applications',
      'College admission forms',
      'University examination forms',
      'Student registrations',
      'Education scheme applications',
      'Online result assistance'
    ]
  },
  {
    icon: Landmark,
    iconName: 'Landmark',
    slug: 'government-schemes-and-farmer-services',
    title: 'Government Schemes & Farmer Services',
    text: 'Assistance with government welfare schemes and farmer-related applications.',
    tag: 'Schemes',
    items: [
      'Government welfare schemes',
      'Farmer registrations',
      'Agriculture scheme applications',
      'Farmer document assistance',
      'PM-KISAN application assistance',
      'Scheme status checking'
    ]
  },
  {
    icon: Calculator,
    iconName: 'Calculator',
    slug: 'banking-and-financial-services',
    title: 'Banking & Financial Services',
    text: 'Digital assistance with common banking and financial applications.',
    tag: 'Financial',
    items: [
      'Bank account application assistance',
      'Banking form assistance',
      'Loan application assistance',
      'Insurance application assistance',
      'Financial scheme applications',
      'Online payment assistance'
    ]
  },
  {
    icon: ShieldCheck,
    iconName: 'ShieldCheck',
    slug: 'health-and-medical-services',
    title: 'Health & Medical Services',
    text: 'Assistance with health scheme applications and medical-related registrations.',
    tag: 'Healthcare',
    items: [
      'Ayushman Bharat card assistance',
      'Health scheme applications',
      'Health card assistance',
      'Medical registration assistance',
      'Health benefit scheme applications'
    ]
  },
  {
    icon: MapPin,
    iconName: 'MapPin',
    slug: 'transport-and-utility-services',
    title: 'Transport & Utility Services',
    text: 'Assistance with transport documents and everyday utility applications.',
    tag: 'Utility',
    items: [
      'Driving licence application assistance',
      'Learner licence assistance',
      'Vehicle-related applications',
      'Electricity bill payment assistance',
      'Gas-related online services',
      'Railway online booking assistance'
    ]
  },
  {
    icon: Printer,
    iconName: 'Printer',
    slug: 'printing-scanning-and-digital-services',
    title: 'Printing, Scanning & Digital Services',
    text: 'Everyday document, printing and digital file services.',
    tag: 'Digital',
    items: [
      'Black and white printing',
      'Colour printing',
      'Photocopying',
      'Document scanning',
      'Lamination',
      'Passport-size photographs',
      'Photo and signature resizing',
      'Image to PDF conversion',
      'PDF editing assistance'
    ]
  }
];

export const categoryIcons = { BadgeCheck, BriefcaseBusiness, Calculator, FileCheck2, FileText, GraduationCap, Landmark, MapPin, Printer, ShieldCheck };
export const iconForName = (name) => categoryIcons[name] || FileText;

/** Turns a title into a URL-safe slug, e.g. "Identity & ID Services" → "identity-and-id-services". */
export const slugify = (text) => String(text).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Default "documents to keep ready" for each service, for a customer in Maharashtra.
// The admin can change them per service (Admin → Services → Edit); these are only the starting values.
// One line = one document. A line containing "if" (e.g. "if applicable") or "optional" is optional
// in the application form; every other line must be attached or brought to the centre.
// Sources: Aaple Sarkar (Revenue Dept), MahaDBT, Parivahan / Sarathi, ECI Form 6, Passport Seva,
// Protean / UTIITSL (PAN), UIDAI, PM-KISAN, PM-JAY / MJPJAY, SSC / RRB / IBPS / MPSC / UPSC notices.

// Shared wording, so the same document reads the same everywhere.
const AADHAAR = 'Aadhaar card';
const PHOTO = 'Passport-size photograph (recent, colour)';
const RATION = 'Ration card';
const PAN = 'PAN card';
const AGE_PROOF = 'Proof of date of birth — birth certificate, 10th marksheet / school leaving certificate, PAN or passport (any one)';
const ADDRESS_PROOF = 'Proof of address — Aadhaar, electricity bill, bank passbook, ration card or rent agreement (any one)';
const SELF_DECLARATION = 'Self-declaration / affidavit (we give you the format at the centre)';
const BANK = 'Bank passbook (account linked to Aadhaar)';
const MOBILE_OTP = 'Mobile number linked to Aadhaar (for OTP)';
const LAND = '7/12 extract (Satbara) and 8-A of your land';
const CATEGORY = 'Caste / category certificate (SC, ST, OBC-NCL, EWS), if applicable';
const PWD = 'Disability (PwBD) or ex-serviceman certificate, if applicable';
const SIGNATURE = 'Signature on white paper (black ink)';
const MARKSHEETS = 'Educational qualification marksheets and certificates';

const DOCS = {
  formGeneral: [AADHAAR, PHOTO, SIGNATURE, ADDRESS_PROOF, 'Other documents named in the form or notice, if any'],
  registration: [AADHAAR, ADDRESS_PROOF, PHOTO, 'Documents named in the registration notice, if any'],
  submission: ['The official notice, form or link you want to apply on', AADHAAR, PHOTO, SIGNATURE, 'Supporting documents named in the notice, if any'],
  correction: ['Application or registration number of the earlier application', 'Proof of the correct detail (for example, birth certificate for a date-of-birth correction)', AADHAAR, 'Login ID and password of the portal, if you created one'],
  scheme: [AADHAAR, RATION, BANK, PHOTO, 'Income certificate, if the scheme asks for it', 'Caste certificate, if the scheme is for a category', MOBILE_OTP],
  onlineDocument: [AADHAAR, ADDRESS_PROOF, PHOTO, 'The existing document, if you need a renewal or duplicate'],

  pan: [`${AADHAAR} (proof of identity and address)`, AGE_PROOF, 'Two passport-size colour photographs (white background)', SIGNATURE],
  panCorrection: ['Existing PAN card or PAN number', AADHAAR, 'Proof of the correct detail — birth certificate or 10th marksheet for date of birth; marriage certificate or gazette for a name change', 'Passport-size photograph, if the photo or signature is being changed'],
  aadhaar: [`${AADHAAR} or Aadhaar number`, 'Proof of the detail being updated — PAN or passport for name, birth certificate for date of birth, electricity bill or bank passbook for address', 'Mobile number linked to Aadhaar, if the update is done online (OTP)'],
  voter: [PHOTO, 'Proof of age — birth certificate, 10th marksheet, Aadhaar, PAN or passport (any one)', 'Proof of address — Aadhaar, bank passbook, electricity / water / gas bill, ration card or rent agreement (any one)', 'Voter ID (EPIC) number of a family member at the same address, if available', 'Existing voter ID, if you are correcting or shifting it'],
  passport: ['Proof of present address — Aadhaar, electricity / water bill, bank passbook with photo or registered rent agreement (any one)', AGE_PROOF, AADHAAR, 'Old passport, if this is a re-issue', 'Marriage certificate, if the name changed after marriage', 'Annexures (for example, parents’ consent for a minor), if applicable'],
  idUpdate: ['The document to be updated, or its number', AADHAAR, 'Proof of the correct detail being updated', 'Passport-size photograph, if the photo is being changed'],

  income: [`${AADHAAR} of the applicant`, RATION, 'Address proof — electricity bill, property tax receipt or rent agreement (any one)', 'Income proof — salary slip or Form 16, Talathi’s income report, or 7/12 extract for farm income', 'Self-declaration of family income (we give you the format at the centre)', PHOTO],
  caste: [AADHAAR, 'School leaving certificate of the applicant', 'Proof of caste of the father or a paternal relative — school leaving certificate, birth register extract or old revenue record showing the caste', 'Record showing the family lived in Maharashtra before the cut-off date for your category (1950 for SC / ST, 1961 for VJ / NT, 1967 for OBC / SBC)', RATION, SELF_DECLARATION, PHOTO, 'Caste certificate of the father or a blood relative, if available'],
  nonCreamy: ['Caste certificate of the applicant', 'Income proof of the parents for the last 3 years — income certificate, Form 16 or ITR', AADHAAR, RATION, 'School leaving certificate', 'Self-declaration for non-creamy layer (we give you the format at the centre)', PHOTO],
  domicile: [AADHAAR, 'Proof of age — birth certificate or school leaving certificate', 'Proof of residence in Maharashtra for the required years — school leaving certificates, electricity bills, property tax receipts or ration card', RATION, SELF_DECLARATION, PHOTO],
  nationality: [AADHAAR, 'Birth certificate or school leaving certificate (showing place of birth)', 'Residence proof — ration card, electricity bill or property tax receipt', SELF_DECLARATION, PHOTO, 'Passport, if you have one'],
  birth: ['Hospital birth record or discharge summary (for a home birth: declaration by the parents)', 'Aadhaar cards of both parents', 'Address proof of the parents', 'Parents’ marriage certificate, if available', 'Registration number of the earlier entry, if you only need a copy', 'Affidavit and school or other old record, if the birth was not registered within one year'],
  death: ['Hospital death record or medical certificate of cause of death (for a death at home: declaration by a family member)', 'Aadhaar card of the person who died', 'Aadhaar card of the applicant (family member)', 'Address proof of the person who died', 'Cremation or burial ground receipt, if available', 'Affidavit and supporting record, if the death was not registered within one year'],
  otherCertificate: [AADHAAR, RATION, ADDRESS_PROOF, PHOTO, 'Other documents the office asks for this certificate, if any'],

  ssc: ['Recent photograph (digital, as per the SSC notice)', SIGNATURE, AADHAAR, '10th marksheet (proof of date of birth)', MARKSHEETS, CATEGORY, PWD],
  railway: ['Recent photograph (digital, as per the RRB notice)', SIGNATURE, AADHAAR, '10th marksheet (proof of date of birth)', MARKSHEETS, 'Bank account details (for the exam fee refund)', CATEGORY, PWD],
  bankingJob: ['Recent photograph (digital, as per the notice)', SIGNATURE, 'Left thumb impression on white paper', 'Handwritten declaration (text given in the notice)', AADHAAR, '10th marksheet (proof of date of birth)', MARKSHEETS, CATEGORY, PWD],
  mpsc: [AADHAAR, 'Recent photograph and signature (as per the MPSC notice)', '10th (SSC) certificate (proof of date of birth)', MARKSHEETS, 'Age, Nationality and Domicile certificate (Maharashtra)', 'Caste certificate and non-creamy layer certificate, if applicable', 'EWS, sports, orphan or PwD certificate, if applicable'],
  upsc: ['Recent photograph as per the UPSC notice (it may need your name and date printed on it)', SIGNATURE, 'Photo ID — Aadhaar, PAN, voter ID, passport or driving licence (any one)', '10th certificate (proof of date of birth)', 'Degree certificate or final-year marksheet', CATEGORY, PWD],
  admitCard: ['Registration / application number', 'Date of birth or password used while applying', 'Name of the exam'],
  examRegistration: ['Photograph and signature (as per the exam notice)', `${AADHAAR} or other photo ID`, '10th marksheet (proof of date of birth)', MARKSHEETS, CATEGORY],
  recruitment: ['Recent photograph and signature (as per the notice)', AADHAAR, '10th marksheet (proof of date of birth)', MARKSHEETS, 'Domicile certificate, if the post asks for it', CATEGORY, PWD, 'Experience certificate, if the post asks for it'],

  scholarship: [`${AADHAAR} of the student`, 'Bank passbook of the student (account linked to Aadhaar)', 'Income certificate of the parents (from the Tahsildar, current year)', '10th and 12th marksheets', 'Previous year marksheet', 'Admission or fee receipt of the current year', 'Domicile certificate', 'Caste certificate, if applying for a category scholarship', 'Caste validity certificate, if required for a professional course', 'Gap certificate (affidavit), if there was a break in education', 'Hostel certificate, if staying in a hostel'],
  admission: ['10th marksheet and passing certificate', '12th marksheet', 'School / college leaving certificate (TC)', AADHAAR, 'Passport-size photographs', 'Domicile certificate', 'Caste certificate, caste validity and non-creamy layer certificate, if claiming reservation', 'Entrance exam scorecard, if applicable', 'Migration certificate, if coming from another board or university'],
  universityExam: ['PRN / enrolment number', 'Previous semester marksheet', 'Passport-size photograph and signature', 'University portal login ID and password, if already created'],
  studentRegistration: [AADHAAR, 'Latest marksheet', 'Bonafide certificate or college ID card', PHOTO, 'Mobile number and email ID'],
  educationScheme: [`${AADHAAR} of the student`, 'Bank passbook of the student (account linked to Aadhaar)', 'Bonafide certificate from the school or college', 'Latest marksheet', 'Income certificate of the parents, if the scheme asks for it', 'Caste certificate, if the scheme is for a category'],
  result: ['Roll number / seat number', 'Date of birth or mother’s name, as asked by the result website', 'Name of the exam and year'],

  welfare: [AADHAAR, RATION, BANK, PHOTO, MOBILE_OTP, 'Income certificate, if the scheme asks for it', 'Caste certificate, if the scheme is for a category'],
  farmerRegistration: [AADHAAR, MOBILE_OTP, LAND, 'Bank passbook'],
  agricultureScheme: [AADHAAR, LAND, BANK, 'Farmer ID (Agristack), if already made', 'Caste certificate, if applying under a category quota', 'Quotation or bill for the equipment, if the scheme is for a purchase'],
  farmerDocument: [AADHAAR, '7/12 extract and 8-A, or the survey / gat number and village name', 'Details of the land document you need'],
  pmKisan: [AADHAAR, MOBILE_OTP, `${LAND} (land in your name)`, BANK, 'Farmer ID (Agristack), if already made'],
  schemeStatus: ['Application or registration number', 'Registered mobile number or Aadhaar number, as asked by the portal'],

  bankAccount: [AADHAAR, `${PAN} (or Form 60 if you do not have a PAN)`, 'Two passport-size photographs', 'Mobile number', 'Address proof, if your address differs from Aadhaar'],
  bankForm: ['Bank passbook or account number', AADHAAR, PAN, 'The bank form, if you already have it'],
  loan: [AADHAAR, PAN, 'Passport-size photographs', 'Income proof — salary slips (3 months) and Form 16, or ITR (2 years) if self-employed', 'Bank statement of the last 6 months', ADDRESS_PROOF, 'Property or vehicle papers, or the quotation, if the loan is for a purchase'],
  insurance: [AADHAAR, PAN, PHOTO, 'Bank passbook or cancelled cheque', 'Nominee’s name, date of birth and relation', 'Income proof, if the cover amount is high', 'Existing policy, if renewing'],
  financialScheme: [AADHAAR, 'Bank passbook (account in the scheme holder’s name)', 'Nominee’s name, date of birth and relation', PHOTO, 'Birth certificate of the girl child, if applying for Sukanya Samriddhi'],
  payment: ['Bill, consumer or reference number', 'Amount and purpose of the payment', 'Registered mobile number, if required'],

  ayushman: ['Aadhaar card of each family member', MOBILE_OTP, 'Ration card (yellow, orange or Antyodaya), if not applying under the 70+ age scheme', 'PM-JAY family ID or letter, if you received one'],
  healthScheme: [AADHAAR, RATION, MOBILE_OTP, 'Doctor’s prescription or hospital papers, if applying for a treatment'],
  healthCard: [AADHAAR, MOBILE_OTP],
  medical: [AADHAAR, 'Medical reports and doctor’s prescription', PHOTO, 'Mobile number'],
  healthBenefit: [AADHAAR, RATION, BANK, 'Medical reports or hospital estimate', 'Income certificate, if the scheme asks for it'],

  drivingLicence: ['Learner licence (at least 30 days old and still valid)', AADHAAR, AGE_PROOF, ADDRESS_PROOF, 'Passport-size photographs', 'Medical certificate (Form 1-A), if you are 40 or older or need a transport licence'],
  learnerLicence: [`${AADHAAR} (for online e-KYC)`, AGE_PROOF, ADDRESS_PROOF, 'Passport-size photograph and signature', 'Medical certificate (Form 1-A), if you are 40 or older'],
  vehicle: ['Registration certificate (RC) of the vehicle', 'Valid vehicle insurance', 'PUC certificate', 'Aadhaar card of the owner', 'Address proof of the owner', 'Forms 29 / 30 signed by the seller, if transferring ownership', 'NOC from the bank, if the loan on the vehicle is closed'],
  billPayment: ['Consumer number or the latest bill', 'Registered mobile number, if required', 'Amount to be paid'],
  gas: ['Consumer number / LPG ID', 'Registered mobile number', 'Distributor details, if available'],
  railBooking: ['Name, age and gender of each passenger', 'Journey date, from and to stations, and class', 'Identity proof of one passenger, carried during the journey', 'Mobile number for ticket updates'],

  print: ['The file to print (PDF, Word or image)', 'Number of copies and paper size, if not one A4 copy'],
  photocopy: ['The original document to copy', 'Number of copies'],
  scan: ['The original document to scan', 'Required file size or format, if a portal has a limit'],
  lamination: ['The document or photo to be laminated', 'Size of lamination, if not standard'],
  photo: ['No documents needed; the photo is taken at the centre', 'The size or format required (for example, the form’s photo specification)', 'Number of copies needed'],
  resize: ['Your photograph and / or signature (a clear photo or scan)', 'The required size or format, if the form gives one'],
  imageToPdf: ['The images or photos to convert', 'Required file size limit, if any'],
  pdf: ['The PDF file to edit'],

  general: [AADHAAR, ADDRESS_PROOF, PHOTO, 'Other documents the office asks for this service, if any'],
};

// The list for every built-in service, by name.
const DOCS_BY_SERVICE = {
  'online government forms': DOCS.formGeneral,
  'government registrations': DOCS.registration,
  'application submissions': DOCS.submission,
  'application corrections': DOCS.correction,
  'scheme applications': DOCS.scheme,
  'online document applications': DOCS.onlineDocument,
  'pan card application': DOCS.pan,
  'pan card correction': DOCS.panCorrection,
  'aadhaar-related assistance': DOCS.aadhaar,
  'voter id application': DOCS.voter,
  'passport application assistance': DOCS.passport,
  'identity document updates': DOCS.idUpdate,
  'income certificate': DOCS.income,
  'caste certificate': DOCS.caste,
  'non-creamy layer certificate': DOCS.nonCreamy,
  'domicile certificate': DOCS.domicile,
  'nationality certificate': DOCS.nationality,
  'birth certificate': DOCS.birth,
  'death certificate': DOCS.death,
  'other government certificates': DOCS.otherCertificate,
  'ssc recruitment forms': DOCS.ssc,
  'railway recruitment forms': DOCS.railway,
  'banking recruitment forms': DOCS.bankingJob,
  'mpsc applications': DOCS.mpsc,
  'upsc applications': DOCS.upsc,
  'admit card downloads': DOCS.admitCard,
  'exam registrations': DOCS.examRegistration,
  'government job applications': DOCS.recruitment,
  'scholarship applications': DOCS.scholarship,
  'college admission forms': DOCS.admission,
  'university examination forms': DOCS.universityExam,
  'student registrations': DOCS.studentRegistration,
  'education scheme applications': DOCS.educationScheme,
  'online result assistance': DOCS.result,
  'government welfare schemes': DOCS.welfare,
  'farmer registrations': DOCS.farmerRegistration,
  'agriculture scheme applications': DOCS.agricultureScheme,
  'farmer document assistance': DOCS.farmerDocument,
  'pm-kisan application assistance': DOCS.pmKisan,
  'scheme status checking': DOCS.schemeStatus,
  'bank account application assistance': DOCS.bankAccount,
  'banking form assistance': DOCS.bankForm,
  'loan application assistance': DOCS.loan,
  'insurance application assistance': DOCS.insurance,
  'financial scheme applications': DOCS.financialScheme,
  'online payment assistance': DOCS.payment,
  'ayushman bharat card assistance': DOCS.ayushman,
  'health scheme applications': DOCS.healthScheme,
  'health card assistance': DOCS.healthCard,
  'medical registration assistance': DOCS.medical,
  'health benefit scheme applications': DOCS.healthBenefit,
  'driving licence application assistance': DOCS.drivingLicence,
  'learner licence assistance': DOCS.learnerLicence,
  'vehicle-related applications': DOCS.vehicle,
  'electricity bill payment assistance': DOCS.billPayment,
  'gas-related online services': DOCS.gas,
  'railway online booking assistance': DOCS.railBooking,
  'black and white printing': DOCS.print,
  'colour printing': DOCS.print,
  'photocopying': DOCS.photocopy,
  'document scanning': DOCS.scan,
  'lamination': DOCS.lamination,
  'passport-size photographs': DOCS.photo,
  'photo and signature resizing': DOCS.resize,
  'image to pdf conversion': DOCS.imageToPdf,
  'pdf editing assistance': DOCS.pdf,
};

// For a service the admin adds later: keyword rules, in order.
const DOCS_RULES = [
  [/pan.*correct|correct.*pan/, DOCS.panCorrection],
  [/\bpan\b/, DOCS.pan],
  [/aadhaar/, DOCS.aadhaar],
  [/photograph|passport.?size|passport photo/, DOCS.photo],
  [/passport/, DOCS.passport],
  [/voter/, DOCS.voter],
  [/non-creamy/, DOCS.nonCreamy],
  [/caste/, DOCS.caste],
  [/income certificate|\bincome\b/, DOCS.income],
  [/domicile/, DOCS.domicile],
  [/nationality/, DOCS.nationality],
  [/\bbirth\b/, DOCS.birth],
  [/\bdeath\b/, DOCS.death],
  [/scholarship|freeship/, DOCS.scholarship],
  [/admission|college/, DOCS.admission],
  [/university|semester/, DOCS.universityExam],
  [/student|education/, DOCS.educationScheme],
  [/\bresult/, DOCS.result],
  [/admit card|hall ticket/, DOCS.admitCard],
  [/\bssc\b/, DOCS.ssc],
  [/railway recruitment|\brrb\b/, DOCS.railway],
  [/banking recruitment|ibps|\bsbi po\b|clerk/, DOCS.bankingJob],
  [/mpsc/, DOCS.mpsc],
  [/upsc/, DOCS.upsc],
  [/recruitment|\bjob\b|bharti|exam registration/, DOCS.recruitment],
  [/pm-kisan|kisan/, DOCS.pmKisan],
  [/farmer|agricultur|7\/12|satbara/, DOCS.agricultureScheme],
  [/ayushman|pm-jay|pmjay/, DOCS.ayushman],
  [/abha|health card/, DOCS.healthCard],
  [/health|medical|hospital/, DOCS.healthScheme],
  [/learner/, DOCS.learnerLicence],
  [/driving licen/, DOCS.drivingLicence],
  [/vehicle|\brc\b|puc/, DOCS.vehicle],
  [/\bbank account/, DOCS.bankAccount],
  [/loan/, DOCS.loan],
  [/insurance/, DOCS.insurance],
  [/\bbank|financial/, DOCS.bankForm],
  [/electricity|bill payment/, DOCS.billPayment],
  [/\bgas\b|lpg/, DOCS.gas],
  [/ticket|booking/, DOCS.railBooking],
  [/scheme|yojana/, DOCS.welfare],
  [/print/, DOCS.print],
  [/xerox|photocop|copy/, DOCS.photocopy],
  [/scan/, DOCS.scan],
  [/laminat/, DOCS.lamination],
  [/resiz/, DOCS.resize],
  [/\bpdf\b/, DOCS.pdf],
  [/certificate/, DOCS.otherCertificate],
];

/** The default list of documents to keep ready for a service, chosen by its name. */
export function getRequiredDocuments(serviceName) {
  const name = String(serviceName || '').trim().toLowerCase();
  if (DOCS_BY_SERVICE[name]) return [...DOCS_BY_SERVICE[name]];
  const rule = DOCS_RULES.find(([pattern]) => pattern.test(name));
  return [...(rule ? rule[1] : DOCS.general)];
}
