import test from 'node:test';
import assert from 'node:assert/strict';
import { documentKind, DOCUMENT_KINDS } from '../src/lib/documentKinds.js';
import { sniffFileType, safeFileName } from '../src/lib/fileSignature.js';

test('required-document names map to one saved-document kind', () => {
  const cases = {
    'Aadhaar card': 'aadhaar',
    'PAN card': 'pan',
    'Passport-size photograph (recent, colour)': 'photo',
    'Passport-size photographs': 'photo',
    'Signature on white paper (black ink)': 'signature',
    'Ration card': 'ration',
    'Proof of address — Aadhaar, electricity bill, bank passbook, ration card or rent agreement (any one)': 'address',
    'Proof of date of birth — birth certificate, 10th marksheet / school leaving certificate, PAN or passport': 'birth',
    'Caste / category certificate (SC, ST, OBC-NCL, EWS), if applicable': 'caste',
    'Caste certificate, if the scheme is for a category': 'caste',
    'Income certificate, if the scheme asks for it': 'income',
    'Bank passbook (account linked to Aadhaar)': 'bank',
    '10th marksheet (proof of date of birth)': 'marksheet10',
    'Domicile certificate': 'domicile',
    'Two passport-size colour photographs (white background)': 'photo',
    'Existing PAN card or PAN number': 'pan',
    'Proof of present address — Aadhaar, electricity / water bill': 'address',
    'School / college leaving certificate (TC)': 'leaving',
  };
  for (const [name, kind] of Object.entries(cases)) assert.equal(documentKind(name), kind, name);
});

test("someone else's document, combined items and non-documents are never reused", () => {
  for (const name of ['Aadhaar card of the student', 'Aadhaar card of the person who died', 'Aadhaar card of each family member', 'Aadhaar card of the owner', 'Aadhaar card of the applicant (family member)', 'Birth certificate of the girl child, if applying for Sukanya Samriddhi', 'Caste certificate and non-creamy layer certificate, if applicable', 'Bank passbook of the student (account linked to Aadhaar)',
    'Mobile number linked to Aadhaar (for OTP)', 'Passport-size photograph and signature', 'Educational qualification marksheets and certificates',
    'Self-declaration / affidavit (we give you the format at the centre)', 'Other document', '', undefined]) {
    assert.equal(documentKind(name), null, String(name));
  }
});

test('every kind has a label', () => {
  for (const kind of DOCUMENT_KINDS) assert.ok(kind.id && kind.label, JSON.stringify(kind));
});

const bytes = (...list) => new Uint8Array(list.flatMap(item => (typeof item === 'string' ? [...item].map(c => c.charCodeAt(0)) : [item])));

test('file type comes from the bytes, not the name', () => {
  assert.equal(sniffFileType(bytes('%PDF-1.7')), 'application/pdf');
  assert.equal(sniffFileType(bytes(0x0d, 0x0a, '%PDF-1.4')), 'application/pdf');
  assert.equal(sniffFileType(bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0x10)), 'image/jpeg');
  assert.equal(sniffFileType(bytes(0x89, 'PNG', 0x0d, 0x0a, 0x1a, 0x0a)), 'image/png');
  for (const bad of [bytes('<svg onload=alert(1)>'), bytes('<html><script>'), bytes('MZ', 0x90, 0), bytes('PK', 3, 4), bytes()]) {
    assert.equal(sniffFileType(bad), null);
  }
});

test('stored file names are plain and short', () => {
  assert.equal(safeFileName('../../etc/passwd'), 'etc_passwd');
  assert.equal(safeFileName('my aadhaar (1).pdf'), 'my_aadhaar_1_.pdf');
  assert.equal(safeFileName(''), 'document');
  assert.ok(safeFileName('a'.repeat(300) + '.pdf').length <= 80);
});
