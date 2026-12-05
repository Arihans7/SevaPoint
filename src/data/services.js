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

export function getRequiredDocuments(serviceName) {
  const name = serviceName.toLowerCase();
  if (name.includes('pan')) return ['Proof of identity (as accepted by the official portal)', 'Proof of address', 'Proof of date of birth', 'Recent photograph and signature, if requested'];
  if (name.includes('aadhaar')) return ['Aadhaar-related request details and supporting proof, as applicable', 'Proof of identity or address required for the specific update', 'Registered mobile access or appointment details, if applicable'];
  if (name.includes('passport')) return ['Proof of present address', 'Proof of date of birth', 'Identity and supporting documents applicable to the selected passport category', 'Appointment and application reference, if already generated'];
  if (name.includes('voter')) return ['Recent photograph, if required', 'Proof of age / date of birth', 'Proof of ordinary residence', 'Existing voter details, for correction or shifting requests'];
  if (name.includes('income')) return ['Identity proof', 'Address proof', 'Income evidence / supporting declaration, as applicable', 'Recent photograph, if required'];
  if (name.includes('caste')) return ['Identity proof', 'Address / residence proof', 'Applicant and family caste-related supporting records, as applicable', 'School or other supporting records, if required'];
  if (name.includes('non-creamy')) return ['Identity proof', 'Address proof', 'Caste certificate or supporting caste records, as applicable', 'Family income evidence for the prescribed period'];
  if (name.includes('domicile') || name.includes('nationality')) return ['Identity proof', 'Residence proof', 'Birth / school leaving or other supporting records, as applicable', 'Parent or family residence documents, if required'];
  if (name.includes('birth') || name.includes('death')) return ['Hospital / institutional record or other primary event evidence, if available', 'Identity proof of applicant', 'Address proof', 'Existing registration details, for delayed registration or correction'];
  if (name.includes('scholarship') || name.includes('education') || name.includes('college') || name.includes('university') || name.includes('student')) return ['Student identity and admission details', 'Previous examination marksheet', 'Current admission / fee receipt, if applicable', 'Bank account proof in the student’s name, if required by the scheme', 'Category / income certificate, if applicable'];
  if (name.includes('ssc') || name.includes('railway') || name.includes('banking recruitment') || name.includes('mpsc') || name.includes('upsc') || name.includes('recruitment') || name.includes('exam')) return ['Recent photograph and signature in the prescribed format', 'Identity proof', 'Date of birth proof', 'Educational qualification certificates / marksheets', 'Category / EWS / PwBD certificate, if applicable'];
  if (name.includes('pm-kisan') || name.includes('farmer') || name.includes('agriculture')) return ['Applicant identity details', 'Land ownership / land record details, as applicable', 'Bank account details as required by the official scheme', 'Registered mobile number', 'Other scheme-specific eligibility documents'];
  if (name.includes('ayushman') || name.includes('health')) return ['Identity and household eligibility details, as applicable', 'Ration card / family identification details, if required', 'Registered mobile number', 'Existing health scheme ID, if available'];
  if (name.includes('driving licence') || name.includes('learner licence') || name.includes('vehicle')) return ['Proof of age', 'Proof of address', 'Identity proof', 'Existing driving licence / vehicle details, for relevant services', 'Medical certificate or other form, if applicable'];
  if (name.includes('bank') || name.includes('loan') || name.includes('insurance') || name.includes('financial')) return ['Identity and address proof as required by the institution', 'Recent photograph, if requested', 'Income / employment or financial evidence, if applicable', 'Institution-specific application and consent forms'];
  if (name.includes('print') || name.includes('scan') || name.includes('photo') || name.includes('pdf') || name.includes('image')) return ['Digital file or clear original document to be processed', 'Required output size / format or print instructions'];
  return ['Applicant identity details', 'Address proof, if required for this service', 'Relevant supporting certificate / record for the selected service', 'Recent photograph or signature, if requested', 'Any additional documents specified by the concerned department'];
}
