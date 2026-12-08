// Security rules tests (T-49). They run against the local Firestore emulator with a demo project,
// never the real database:  npm run test:rules   (needs Java; see README).
// Each test starts from the same small set of accounts and records (seed below).
import { after, before, beforeEach, describe, test } from 'node:test';
import fs from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, setLogLevel, updateDoc, where } from 'firebase/firestore';

// Refused writes are expected here; keep the SDK from printing each one.
setLogLevel('silent');

const PROJECT_ID = 'demo-sevapoint';
let env;

const ACCOUNTS = {
  boss: { role: 'superadmin', email: 'boss@sevapoint.test' },
  oldadmin: { role: 'admin', email: 'old@sevapoint.test' },
  staff1: { role: 'staff', email: 'staff1@sevapoint.test' },
  cust1: { role: 'customer', email: 'cust1@mail.test' },
  cust2: { role: 'customer', email: 'cust2@mail.test' },
  blocked: { role: 'customer', email: 'blocked@mail.test', status: 'suspended' },
};

/** Firestore as a signed-in account (or as a visitor with no login). */
const as = (uid) => (uid ? env.authenticatedContext(uid, { email: ACCOUNTS[uid]?.email || `${uid}@mail.test` }) : env.unauthenticatedContext()).firestore();

const ref20 = 'A1b2C3d4E5f6G7h8I9j0';
const application = (overrides = {}) => ({
  referenceNo: 'SP-2026-000123', customerId: 'cust1', customerName: 'Cust One', customerMobile: '9876543210',
  customerEmail: 'cust1@mail.test', source: 'online', serviceId: 'pan', serviceCharge: 5000, governmentFee: 10700,
  status: 'Submitted', formData: {}, documentCount: 0, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...overrides,
});
const newUser = (overrides = {}) => ({
  role: 'customer', status: 'active', fullName: 'New Person', mobile: '9123456789', email: 'new@mail.test',
  searchKeys: ['ne', 'new', 'pe', 'per'], acceptedTermsAt: serverTimestamp(), createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...overrides,
});
const appFile = (appId, overrides = {}) => ({
  name: 'aadhaar.pdf', docType: 'Aadhaar card', type: 'application/pdf', size: 200000, storage: 'local',
  localId: `${appId}-DOC-${ref20}`, status: 'Uploaded', kind: 'customer', uploadedBy: 'cust1', uploadedAt: serverTimestamp(), ...overrides,
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
after(async () => { await env?.cleanup(); });

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    for (const [uid, account] of Object.entries(ACCOUNTS)) {
      await setDoc(doc(db, 'users', uid), { fullName: uid, mobile: '9876543210', status: 'active', ...account });
    }
    await setDoc(doc(db, 'users/cust1/adminNotes/n1'), { text: 'Prefers calls after 6', authorId: 'staff1' });
    await setDoc(doc(db, 'services/pan'), { name: 'PAN card', serviceCharge: 5000, governmentFee: 10700 });
    await setDoc(doc(db, 'services/pan/priceHistory/h1'), { serviceCharge: 4000 });
    await setDoc(doc(db, 'settings/business'), { name: 'SevaPoint' });
    await setDoc(doc(db, 'notices/shown'), { title: 'Open on Sunday', isVisible: true });
    await setDoc(doc(db, 'notices/hidden'), { title: 'Draft notice', isVisible: false });
    await setDoc(doc(db, 'enquiries/e1'), { name: 'Visitor', phone: '9876543210', status: 'New' });
    await setDoc(doc(db, 'applications/app1'), { ...application(), createdAt: new Date(), updatedAt: new Date() });
    await setDoc(doc(db, 'applications/app2'), { ...application({ customerId: 'cust2', referenceNo: 'SP-2026-000124' }), createdAt: new Date(), updatedAt: new Date() });
    await setDoc(doc(db, 'applications/app1/internalNotes/i1'), { text: 'Check PAN photo', authorId: 'staff1' });
    await setDoc(doc(db, 'applications/app1/documents/d1'), { ...appFile('app1'), uploadedAt: new Date() });
    await setDoc(doc(db, 'notifications/n1'), { userId: 'cust1', title: 'Status changed', readAt: null });
    await setDoc(doc(db, 'auditLogs/a1'), { action: 'user.role_changed', actorId: 'boss' });
  });
});

describe('user accounts', () => {
  test('visitors cannot read accounts; customers read only their own', async () => {
    await assertFails(getDoc(doc(as(null), 'users/cust1')));
    await assertSucceeds(getDoc(doc(as('cust1'), 'users/cust1')));
    await assertFails(getDoc(doc(as('cust1'), 'users/cust2')));
    await assertFails(getDocs(query(collection(as('cust1'), 'users'), where('role', '==', 'customer'))));
  });

  test('staff and superadmin can read and search accounts', async () => {
    await assertSucceeds(getDoc(doc(as('staff1'), 'users/cust1')));
    await assertSucceeds(getDocs(query(collection(as('staff1'), 'users'), where('searchKeys', 'array-contains', 'cust'), where('role', '==', 'customer'))));
    await assertSucceeds(getDocs(query(collection(as('boss'), 'users'), where('role', 'in', ['staff', 'superadmin', 'admin']))));
  });

  test('registering makes a customer account with your own email only', async () => {
    await assertSucceeds(setDoc(doc(as('newbie'), 'users/newbie'), newUser({ email: 'newbie@mail.test' })));
    await env.clearFirestore();
    await assertFails(setDoc(doc(as('newbie'), 'users/newbie'), newUser({ email: 'newbie@mail.test', role: 'superadmin' })));
    await assertFails(setDoc(doc(as('newbie'), 'users/newbie'), newUser({ email: 'someone-else@mail.test' })));
    await assertFails(setDoc(doc(as('newbie'), 'users/newbie'), newUser({ email: 'newbie@mail.test', status: 'suspended' })));
    await assertFails(setDoc(doc(as('newbie'), 'users/newbie'), newUser({ email: 'newbie@mail.test', isVip: true })));
    await assertFails(setDoc(doc(as('newbie'), 'users/other'), newUser({ email: 'newbie@mail.test' })));
  });

  test('search keys must be a short list', async () => {
    await assertFails(setDoc(doc(as('newbie'), 'users/newbie'), newUser({ email: 'newbie@mail.test', searchKeys: 'everyone' })));
    await assertFails(setDoc(doc(as('newbie'), 'users/newbie'), newUser({ email: 'newbie@mail.test', searchKeys: Array.from({ length: 81 }, (_, i) => `k${i}`) })));
    await assertSucceeds(updateDoc(doc(as('cust1'), 'users/cust1'), { searchKeys: ['cu', 'cus'] }));
    await assertFails(updateDoc(doc(as('cust1'), 'users/cust1'), { searchKeys: 'cust' }));
  });

  test('customers edit their profile but never role, status or email', async () => {
    await assertSucceeds(updateDoc(doc(as('cust1'), 'users/cust1'), { fullName: 'Cust Renamed', city: 'Pune', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('cust1'), 'users/cust1'), { role: 'superadmin' }));
    await assertFails(updateDoc(doc(as('cust1'), 'users/cust1'), { status: 'active', role: 'staff' }));
    await assertFails(updateDoc(doc(as('cust1'), 'users/cust1'), { email: 'stolen@mail.test' }));
    await assertFails(updateDoc(doc(as('cust1'), 'users/cust1'), { fullName: 'x'.repeat(101) }));
    await assertFails(updateDoc(doc(as('cust1'), 'users/cust2'), { fullName: 'Hacked' }));
  });

  test('a suspended customer cannot change anything', async () => {
    await assertSucceeds(getDoc(doc(as('blocked'), 'users/blocked')));
    await assertFails(updateDoc(doc(as('blocked'), 'users/blocked'), { city: 'Pune' }));
    await assertFails(setDoc(doc(as('blocked'), 'applications/new1'), application({ customerId: 'blocked' })));
  });

  test('only the superadmin changes roles and suspends, never on their own account', async () => {
    await assertFails(updateDoc(doc(as('staff1'), 'users/cust1'), { role: 'staff' }));
    await assertFails(updateDoc(doc(as('staff1'), 'users/cust1'), { status: 'suspended' }));
    await assertFails(updateDoc(doc(as('staff1'), 'users/staff1'), { role: 'superadmin' }));
    await assertSucceeds(updateDoc(doc(as('boss'), 'users/cust1'), { role: 'staff' }));
    await assertSucceeds(updateDoc(doc(as('boss'), 'users/cust2'), { status: 'suspended' }));
    await assertFails(updateDoc(doc(as('boss'), 'users/boss'), { role: 'customer' }));
    await assertFails(updateDoc(doc(as('boss'), 'users/boss'), { status: 'suspended' }));
    await assertFails(updateDoc(doc(as('boss'), 'users/cust1'), { role: 'god' }));
  });

  test('the superadmin can add search keys to old accounts; staff cannot', async () => {
    await assertSucceeds(updateDoc(doc(as('boss'), 'users/cust2'), { searchKeys: ['cu', 'cust2'] }));
    await assertSucceeds(setDoc(doc(as('boss'), 'settings/searchIndex'), { version: 1 }));
    await assertFails(updateDoc(doc(as('staff1'), 'users/cust2'), { searchKeys: ['cu'] }));
    await assertFails(setDoc(doc(as('staff1'), 'settings/searchIndex'), { version: 1 }));
  });

  test('old "admin" accounts still count as superadmin', async () => {
    await assertSucceeds(updateDoc(doc(as('oldadmin'), 'users/cust1'), { status: 'suspended' }));
    await assertSucceeds(getDocs(collection(as('oldadmin'), 'auditLogs')));
  });

  test('only the superadmin creates accounts for others; nobody deletes accounts', async () => {
    await assertFails(setDoc(doc(as('staff1'), 'users/made'), newUser({ role: 'staff' })));
    await assertSucceeds(setDoc(doc(as('boss'), 'users/made'), newUser({ role: 'staff', createdBy: 'boss' })));
    await assertFails(setDoc(doc(as('boss'), 'users/made2'), newUser({ role: 'staff', status: 'suspended' })));
    await assertFails(deleteDoc(doc(as('boss'), 'users/cust1')));
    await assertFails(deleteDoc(doc(as('cust1'), 'users/cust1')));
  });

  test('staff notes about a customer stay with staff', async () => {
    await assertFails(getDoc(doc(as('cust1'), 'users/cust1/adminNotes/n1')));
    await assertSucceeds(getDoc(doc(as('staff1'), 'users/cust1/adminNotes/n1')));
    await assertSucceeds(addDoc(collection(as('staff1'), 'users/cust1/adminNotes'), { text: 'Regular customer', authorId: 'staff1' }));
    await assertFails(addDoc(collection(as('staff1'), 'users/cust1/adminNotes'), { text: 'Signed as boss', authorId: 'boss' }));
    await assertFails(updateDoc(doc(as('boss'), 'users/cust1/adminNotes/n1'), { text: 'Edited' }));
  });
});

describe('services, settings and notices', () => {
  test('everyone reads services and settings; only the superadmin changes them', async () => {
    await assertSucceeds(getDoc(doc(as(null), 'services/pan')));
    await assertSucceeds(getDoc(doc(as(null), 'settings/business')));
    await assertFails(updateDoc(doc(as('cust1'), 'services/pan'), { serviceCharge: 0 }));
    await assertFails(updateDoc(doc(as('staff1'), 'services/pan'), { serviceCharge: 0 }));
    await assertFails(updateDoc(doc(as('staff1'), 'settings/business'), { name: 'Other' }));
    await assertSucceeds(updateDoc(doc(as('boss'), 'services/pan'), { serviceCharge: 6000 }));
  });

  test('price history is kept forever', async () => {
    await assertFails(getDoc(doc(as('cust1'), 'services/pan/priceHistory/h1')));
    await assertSucceeds(getDoc(doc(as('staff1'), 'services/pan/priceHistory/h1')));
    await assertFails(addDoc(collection(as('staff1'), 'services/pan/priceHistory'), { serviceCharge: 1 }));
    await assertSucceeds(addDoc(collection(as('boss'), 'services/pan/priceHistory'), { serviceCharge: 6000 }));
    await assertFails(updateDoc(doc(as('boss'), 'services/pan/priceHistory/h1'), { serviceCharge: 1 }));
    await assertFails(deleteDoc(doc(as('boss'), 'services/pan/priceHistory/h1')));
  });

  test('hidden notices are for staff; customers cannot post notices', async () => {
    await assertSucceeds(getDoc(doc(as(null), 'notices/shown')));
    await assertFails(getDoc(doc(as(null), 'notices/hidden')));
    await assertSucceeds(getDoc(doc(as('staff1'), 'notices/hidden')));
    await assertFails(setDoc(doc(as('cust1'), 'notices/fake'), { title: 'Free PAN', isVisible: true }));
    await assertSucceeds(setDoc(doc(as('staff1'), 'notices/new'), { title: 'Closed Monday', isVisible: true }));
  });
});

describe('enquiries (contact form)', () => {
  const enquiry = (overrides = {}) => ({ name: 'Visitor', phone: '9876543210', serviceInterest: 'PAN', message: 'Hello', status: 'New', createdAt: serverTimestamp(), ...overrides });

  test('a visitor can send a proper enquiry, nothing more', async () => {
    await assertSucceeds(addDoc(collection(as(null), 'enquiries'), enquiry()));
    await assertFails(addDoc(collection(as(null), 'enquiries'), enquiry({ phone: '12345' })));
    await assertFails(addDoc(collection(as(null), 'enquiries'), enquiry({ status: 'Replied' })));
    await assertFails(addDoc(collection(as(null), 'enquiries'), enquiry({ message: 'x'.repeat(1001) })));
    await assertFails(addDoc(collection(as(null), 'enquiries'), enquiry({ adminNote: 'trusted' })));
  });

  test('only staff read and answer enquiries; nobody deletes them', async () => {
    await assertFails(getDoc(doc(as(null), 'enquiries/e1')));
    await assertFails(getDoc(doc(as('cust1'), 'enquiries/e1')));
    await assertSucceeds(getDoc(doc(as('staff1'), 'enquiries/e1')));
    await assertSucceeds(updateDoc(doc(as('staff1'), 'enquiries/e1'), { status: 'Replied', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('staff1'), 'enquiries/e1'), { phone: '9000000000' }));
    await assertFails(deleteDoc(doc(as('boss'), 'enquiries/e1')));
  });
});

describe('applications', () => {
  test('customers see only their own applications; staff see all', async () => {
    await assertSucceeds(getDoc(doc(as('cust1'), 'applications/app1')));
    await assertFails(getDoc(doc(as('cust1'), 'applications/app2')));
    await assertFails(getDoc(doc(as(null), 'applications/app1')));
    await assertSucceeds(getDoc(doc(as('staff1'), 'applications/app2')));
    await assertSucceeds(getDocs(query(collection(as('cust1'), 'applications'), where('customerId', '==', 'cust1'))));
    await assertFails(getDocs(collection(as('cust1'), 'applications')));
  });

  test('a customer applies at the real price, for themself only', async () => {
    await assertSucceeds(setDoc(doc(as('cust1'), 'applications/new1'), application()));
    await assertFails(setDoc(doc(as('cust1'), 'applications/new2'), application({ serviceCharge: 0 })));
    await assertFails(setDoc(doc(as('cust1'), 'applications/new3'), application({ governmentFee: 1 })));
    await assertFails(setDoc(doc(as('cust1'), 'applications/new4'), application({ customerId: 'cust2' })));
    await assertFails(setDoc(doc(as('cust1'), 'applications/new5'), application({ status: 'Completed' })));
    await assertFails(setDoc(doc(as('cust1'), 'applications/new6'), application({ source: 'walk-in' })));
    await assertFails(setDoc(doc(as('cust1'), 'applications/new7'), application({ referenceNo: 'FAKE-1' })));
    await assertFails(setDoc(doc(as('cust1'), 'applications/new8'), application({ paymentStatus: 'Paid' })));
  });

  test('a customer can cancel with a reason, but cannot finish or re-price', async () => {
    await assertFails(updateDoc(doc(as('cust1'), 'applications/app1'), { status: 'Cancelled', updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(as('cust1'), 'applications/app1'), { status: 'Cancelled', cancelReason: 'Applied by mistake', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('cust2'), 'applications/app2'), { status: 'Completed' }));
    await assertFails(updateDoc(doc(as('cust2'), 'applications/app2'), { serviceCharge: 0 }));
    await assertFails(updateDoc(doc(as('cust2'), 'applications/app2'), { assignedTo: 'cust2' }));
    await assertFails(updateDoc(doc(as('cust1'), 'applications/app2'), { status: 'Cancelled', cancelReason: 'Not mine' }));
  });

  test('staff follow the workflow and give a reason to reject', async () => {
    await assertSucceeds(updateDoc(doc(as('staff1'), 'applications/app1'), { status: 'Under review', assignedTo: 'staff1' }));
    await assertFails(updateDoc(doc(as('staff1'), 'applications/app2'), { status: 'Completed' }));
    await assertFails(updateDoc(doc(as('staff1'), 'applications/app2'), { status: 'Rejected' }));
    await assertSucceeds(updateDoc(doc(as('staff1'), 'applications/app2'), { status: 'Rejected', statusReason: 'Photo not clear' }));
  });

  test('walk-ins: staff only, as a draft in their own name', async () => {
    const walkIn = application({ source: 'walk-in', createdBy: 'staff1', status: 'Draft', customerId: null });
    await assertSucceeds(setDoc(doc(as('staff1'), 'applications/w1'), walkIn));
    await assertFails(setDoc(doc(as('staff1'), 'applications/w2'), { ...walkIn, createdBy: 'boss' }));
    await assertFails(setDoc(doc(as('cust1'), 'applications/w3'), { ...walkIn, createdBy: 'cust1' }));
  });

  test('nobody deletes an application', async () => {
    await assertFails(deleteDoc(doc(as('boss'), 'applications/app1')));
    await assertFails(deleteDoc(doc(as('cust1'), 'applications/app1')));
  });

  test('internal notes are hidden from customers', async () => {
    await assertFails(getDoc(doc(as('cust1'), 'applications/app1/internalNotes/i1')));
    await assertSucceeds(getDoc(doc(as('staff1'), 'applications/app1/internalNotes/i1')));
    await assertFails(addDoc(collection(as('cust1'), 'applications/app1/internalNotes'), { text: 'hi', authorId: 'cust1' }));
  });

  test('a customer cannot write a fake status line', async () => {
    const line = { from: 'Submitted', to: 'Completed', changedBy: 'cust1', changedByRole: 'customer', at: serverTimestamp() };
    await assertFails(addDoc(collection(as('cust1'), 'applications/app1/statusHistory'), line));
    await assertFails(addDoc(collection(as('cust1'), 'applications/app1/statusHistory'), { ...line, to: 'Submitted', changedBy: 'staff1' }));
    await assertSucceeds(addDoc(collection(as('staff1'), 'applications/app1/statusHistory'), { ...line, to: 'Under review', changedBy: 'staff1', changedByRole: 'staff' }));
  });
});

describe('application documents', () => {
  test('a customer adds a proper file record to their own application only', async () => {
    await assertSucceeds(setDoc(doc(as('cust1'), 'applications/app1/documents/d2'), appFile('app1')));
    await assertFails(setDoc(doc(as('cust1'), 'applications/app1/documents/d3'), appFile('app1', { size: 6 * 1024 * 1024 })));
    await assertFails(setDoc(doc(as('cust1'), 'applications/app1/documents/d4'), appFile('app1', { type: 'text/html' })));
    await assertFails(setDoc(doc(as('cust1'), 'applications/app1/documents/d5'), appFile('app1', { localId: `app2-DOC-${ref20}` })));
    await assertFails(setDoc(doc(as('cust1'), 'applications/app1/documents/d6'), appFile('app1', { status: 'Accepted' })));
    await assertFails(setDoc(doc(as('cust1'), 'applications/app2/documents/d7'), appFile('app2')));
    await assertFails(setDoc(doc(as('cust1'), 'applications/app1/documents/d8'), appFile('app1', { kind: 'result', localId: `app1-RES-${ref20}` })));
  });

  test('staff review a file but cannot swap it for another', async () => {
    await assertSucceeds(updateDoc(doc(as('staff1'), 'applications/app1/documents/d1'), { status: 'Rejected', reviewNote: 'Blurred' }));
    await assertFails(updateDoc(doc(as('staff1'), 'applications/app1/documents/d1'), { localId: `app1-DOC-${'Z'.repeat(20)}` }));
    await assertFails(updateDoc(doc(as('cust1'), 'applications/app1/documents/d1'), { status: 'Accepted' }));
    await assertFails(deleteDoc(doc(as('boss'), 'applications/app1/documents/d1')));
  });
});

describe('notifications and audit log', () => {
  test('people read and mark only their own notifications', async () => {
    await assertSucceeds(getDoc(doc(as('cust1'), 'notifications/n1')));
    await assertFails(getDoc(doc(as('cust2'), 'notifications/n1')));
    await assertSucceeds(updateDoc(doc(as('cust1'), 'notifications/n1'), { readAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(as('cust1'), 'notifications/n1'), { title: 'Changed' }));
  });

  test('customers cannot send notifications to others; staff can', async () => {
    const note = (userId) => ({ userId, type: 'status', title: 'Your application moved', readAt: null, createdAt: serverTimestamp() });
    await assertFails(addDoc(collection(as('cust1'), 'notifications'), note('cust2')));
    await assertSucceeds(addDoc(collection(as('cust1'), 'notifications'), note('cust1')));
    await assertSucceeds(addDoc(collection(as('staff1'), 'notifications'), note('cust2')));
  });

  test('only the superadmin reads the audit log; nobody edits it or fakes staff entries', async () => {
    await assertFails(getDoc(doc(as('staff1'), 'auditLogs/a1')));
    await assertSucceeds(getDoc(doc(as('boss'), 'auditLogs/a1')));
    const entry = (actorId, actorRole) => ({ action: 'application.cancelled', actorId, actorRole, at: serverTimestamp() });
    await assertSucceeds(addDoc(collection(as('cust1'), 'auditLogs'), entry('cust1', 'customer')));
    await assertFails(addDoc(collection(as('cust1'), 'auditLogs'), entry('cust1', 'staff')));
    await assertFails(addDoc(collection(as('cust1'), 'auditLogs'), entry('boss', 'customer')));
    await assertFails(updateDoc(doc(as('boss'), 'auditLogs/a1'), { action: 'nothing' }));
    await assertFails(deleteDoc(doc(as('boss'), 'auditLogs/a1')));
  });
});
