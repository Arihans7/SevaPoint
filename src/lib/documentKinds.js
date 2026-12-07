// Saved documents (My profile → My documents): which required-document names are the same paper,
// so a customer uploads their Aadhaar or photo once and reuses it on every application.
// Only the customer's own, single documents are matched. "… of the student", combined items
// ("photograph and signature") and non-documents ("Mobile number linked to Aadhaar") stay per application.

export const DOCUMENT_KINDS = [
  { id: 'aadhaar', label: 'Aadhaar card' },
  { id: 'pan', label: 'PAN card' },
  { id: 'photo', label: 'Passport-size photo' },
  { id: 'signature', label: 'Signature' },
  { id: 'ration', label: 'Ration card' },
  { id: 'address', label: 'Proof of address' },
  { id: 'birth', label: 'Proof of date of birth' },
  { id: 'caste', label: 'Caste / category certificate' },
  { id: 'income', label: 'Income certificate' },
  { id: 'domicile', label: 'Domicile certificate' },
  { id: 'bank', label: 'Bank passbook' },
  { id: 'marksheet10', label: '10th marksheet' },
  { id: 'marksheet12', label: '12th marksheet' },
  { id: 'leaving', label: 'School leaving certificate' },
  { id: 'voter', label: 'Voter ID' },
  { id: 'driving', label: 'Driving licence' },
  { id: 'passport', label: 'Passport' },
];

const RULES = [
  ['address', /^(proof of (present |current )?address|address proof)\b/],
  ['birth', /^(proof of date of birth|birth certificate)\b/],
  ['aadhaar', /^aadhaar card\b/],
  ['pan', /^(existing )?pan card\b/],
  ['photo', /^((two|2) )?passport[- ]size (colour )?photo(graph)?s?\b/],
  ['signature', /^signature\b/],
  ['ration', /^ration card\b/],
  ['caste', /^caste( \/ category)? certificate\b/],
  ['income', /^income certificate\b/],
  ['domicile', /^domicile certificate\b/],
  ['bank', /^bank passbook\b/],
  ['marksheet10', /^(10th|ssc) marksheet\b/],
  ['marksheet12', /^(12th|hsc) marksheet\b/],
  ['leaving', /^school( \/ college)? leaving certificate\b/],
  ['voter', /^voter id\b/],
  ['driving', /^driving licen[cs]e\b/],
  ['passport', /^passport\b(?![- ]size)/],
];
// Someone else's paper, or two papers in one item.
const SOMEONE_ELSE = /\bof (the |your |each |a |both )?(student|father|mother|spouse|husband|wife|child|children|girl child|guardian|nominee|parents?|family|family members?|person|owner|deceased|relative)\b|\bfamily member\b|\bparents\b/;

/** The saved-document kind for a required-document name, or null when it must be uploaded per application. */
export function documentKind(name) {
  const text = String(name || '').trim().toLowerCase();
  const head = text.split(/[(,—]/)[0]; // the item itself, before any explanation
  if (!text || SOMEONE_ELSE.test(text) || /\band\b/.test(head)) return null;
  return RULES.find(([, pattern]) => pattern.test(text))?.[0] || null;
}

export const kindLabel = (id) => DOCUMENT_KINDS.find(kind => kind.id === id)?.label || 'Document';
