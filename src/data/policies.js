// Policy page content. DRAFT: must be reviewed and approved by the client (and ideally a legal adviser) before launch.
// {{name}} values are filled from Admin → Settings → Policy details (settings/policies in Firestore) and from the
// business details. Anything not filled yet is shown as a highlighted [placeholder] (see POLICY_FIELDS).
// Each section: { heading, paragraphs?: string[], bullets?: string[], after?: string[] (paragraphs shown after the list) }

export const policyOrder = ['privacy-policy', 'terms', 'refund-policy'];

export const policies = {
  'privacy-policy': {
    title: 'Privacy Policy',
    summary: 'How SevaPoint collects, uses, protects and keeps your personal information.',
    lastUpdated: '{{approvedDate}}',
    sections: [
      {
        heading: 'Who we are',
        paragraphs: [
          'SevaPoint Digital Service Centre (“SevaPoint”, “we”, “us”) is a private service centre that helps customers with online applications, document services and related digital work. We are not a government office.',
          'This policy explains how we handle personal information when you use our website, customer portal or visit the centre. It is intended to follow the Digital Personal Data Protection Act, 2023 (India).',
        ],
      },
      {
        heading: 'Information we collect',
        bullets: [
          'Account details: name, mobile number, email address and login credentials. Passwords are never visible to SevaPoint staff.',
          'Profile details you choose to add, such as date of birth, address, education and occupation.',
          'Application details: the service you request, the information you enter in the form, and your messages with us.',
          'Documents you upload, such as identity proof, certificates, photographs and signatures.',
          'Payment records: amounts, payment method, UPI reference and receipt numbers.',
          'Enquiries you send through the contact form.',
          'Basic technical information needed to keep the website secure, such as login times.',
        ],
      },
      {
        heading: 'How we use your information',
        bullets: [
          'To provide the service you requested, including filling and submitting applications on official portals with your consent.',
          'To contact you about your application, documents, payments or missing information.',
          'To keep records, issue receipts and meet legal and accounting requirements.',
          'To protect the website, prevent misuse and investigate security problems.',
        ],
        after: ['We do not sell your personal information and we do not use your documents for advertising.'],
      },
      {
        heading: 'When we share information',
        bullets: [
          'With the relevant government department or official portal, only as needed to complete the service you asked for.',
          'With service providers that host our website, database and file storage, under appropriate confidentiality and security terms.',
          'When required by law, court order or a lawful request from a government authority.',
        ],
      },
      {
        heading: 'How we protect your information',
        bullets: [
          'Uploaded documents are private. Only you and authorised SevaPoint staff working on your application can open them.',
          'Staff access is limited by role, and access to customer documents is recorded.',
          'Data is stored with service providers in {{hostingRegion}}.',
        ],
        after: ['No system is perfectly secure. If we become aware of a breach affecting your personal data, we will inform you and the authorities as required by law.'],
      },
      {
        heading: 'How long we keep information',
        paragraphs: [
          'We keep personal information only as long as needed for the purpose it was collected, or as required by law. Application documents are kept for {{documentRetention}} after the application is closed and then deleted. Payment and accounting records may be kept longer where the law requires it.',
        ],
      },
      {
        heading: 'Your rights',
        bullets: [
          'Ask for a summary of the personal information we hold about you.',
          'Ask us to correct or complete inaccurate information.',
          'Ask us to delete your information, subject to records we must keep by law.',
          'Withdraw your consent for future processing.',
          'Nominate a person to exercise these rights on your behalf in case of death or incapacity.',
          'Raise a grievance with us, and if not resolved, with the Data Protection Board of India.',
        ],
      },
      {
        heading: 'Children',
        paragraphs: ['Applications for a person under 18 should be made by a parent or legal guardian, who gives consent on their behalf.'],
      },
      {
        heading: 'Grievance officer and contact',
        paragraphs: [
          'For questions, requests or complaints about your personal data, contact: {{grievanceName}}, {{grievanceEmail}}, {{grievancePhone}}, {{grievanceAddress}}. We aim to respond within {{responseDays}} days.',
        ],
      },
      {
        heading: 'Changes to this policy',
        paragraphs: ['We may update this policy from time to time. The latest version will always be available on this page with its date.'],
      },
    ],
  },

  terms: {
    title: 'Terms and Conditions',
    summary: 'The rules for using the SevaPoint website, customer portal and services.',
    lastUpdated: '{{approvedDate}}',
    sections: [
      {
        heading: 'About our service',
        paragraphs: [
          'SevaPoint provides assistance with online applications, document preparation and related digital services. We are a private service centre, not a government office or an authorised agent of any department unless clearly stated with proof.',
          'We help you apply. We cannot guarantee that any application will be approved, or that it will be completed within a particular time. Decisions and timelines belong to the concerned department.',
        ],
      },
      {
        heading: 'Your account',
        bullets: [
          'Give correct and complete details when you register.',
          'Keep your login details private. You are responsible for activity on your account.',
          'Registering creates a customer account only. Staff and administrator access is given only by SevaPoint.',
          'We may suspend an account that is misused or that provides false information.',
        ],
      },
      {
        heading: 'Your responsibilities',
        bullets: [
          'Provide genuine documents and true information. Submitting forged or someone else’s documents without permission is not allowed and may be reported.',
          'Make sure you are eligible for the service, or ask us before applying.',
          'Check the details before final submission. Mistakes caused by incorrect information you provided are your responsibility.',
          'Respond to requests for missing information or documents in time.',
        ],
      },
      {
        heading: 'Charges',
        bullets: [
          'The SevaPoint service charge and any government fee are shown separately. The service charge is our fee for assistance; the government fee is set by the department.',
          'The price that applies is the one shown when you submit your application.',
          'Payment is accepted at the centre in cash or by UPI, and a receipt is issued for every payment.',
        ],
      },
      {
        heading: 'Cancellations and refunds',
        paragraphs: ['Cancellations and refunds are governed by our Refund & Cancellation Policy.'],
      },
      {
        heading: 'Acceptable use',
        bullets: [
          'Do not try to access other customers’ information or areas of the system you are not allowed to use.',
          'Do not upload harmful files or interfere with the working of the website.',
          'Do not use the service for any unlawful purpose.',
        ],
      },
      {
        heading: 'Limitation of liability',
        paragraphs: [
          'We take reasonable care in providing our services. We are not responsible for decisions, delays or errors of government departments, outages of official portals, or losses caused by incorrect information or documents provided by you. Our liability for any claim related to a service is limited to the service charge paid for that service.',
        ],
      },
      {
        heading: 'Changes to these terms',
        paragraphs: ['We may update these terms. The version on this page applies from the date shown.'],
      },
      {
        heading: 'Governing law',
        paragraphs: ['These terms are governed by the laws of India. Courts at {{jurisdictionCity}} will have jurisdiction.'],
      },
      {
        heading: 'Contact',
        paragraphs: ['Questions about these terms can be sent through the Contact page or by visiting the centre.'],
      },
    ],
  },

  'refund-policy': {
    title: 'Refund & Cancellation Policy',
    summary: 'When you can cancel an application and how refunds of charges are handled.',
    lastUpdated: '{{approvedDate}}',
    sections: [
      {
        heading: 'Two kinds of charges',
        bullets: [
          'Service charge: SevaPoint’s fee for assistance.',
          'Government fee: the official fee paid to the department or portal. This is collected on your behalf and passed on; it is not SevaPoint’s income.',
        ],
      },
      {
        heading: 'Cancelling an application',
        bullets: [
          'You can cancel from your account while the application is a Draft, just Submitted, or waiting for your action (Action required).',
          'After SevaPoint has accepted the application for processing, please contact the centre to cancel.',
          'A reason for cancellation is recorded with the application.',
        ],
      },
      {
        heading: 'Service charge refunds',
        bullets: [
          'Cancelled before work has started: {{refundBeforeWork}}.',
          'Cancelled after work has started (Accepted for processing or In progress): {{refundAfterWork}}.',
          'If SevaPoint is unable to provide the service or rejects the application for reasons not caused by you: full refund of the service charge.',
        ],
      },
      {
        heading: 'Government fee refunds',
        paragraphs: [
          'Once a government fee has been paid to the department or portal, SevaPoint cannot refund it. Any refund depends on the rules of that department. If the government fee was collected but not yet paid to the department, it will be refunded in full.',
        ],
      },
      {
        heading: 'How refunds are made',
        bullets: [
          'Ask at the centre or through the Contact page, quoting your application reference number.',
          'Approved refunds are paid by the original payment method (cash or UPI) within {{refundDays}} working days.',
          'Every refund is recorded and a receipt or refund note is issued. Payment records are never deleted.',
        ],
      },
      {
        heading: 'Questions',
        paragraphs: ['If you are unsure whether a refund applies, contact the centre before cancelling.'],
      },
    ],
  },
};

/**
 * Values used in the policies. `label` is shown as a [placeholder] until filled; `from` falls back to a business detail.
 * `hint` is shown to the admin.
 */
export const POLICY_FIELDS = {
  approvedDate: { label: 'Date of approval', type: 'date' },
  grievanceName: { label: 'Grievance officer name' },
  grievanceEmail: { label: 'Grievance officer email', from: 'email' },
  grievancePhone: { label: 'Grievance officer phone', from: 'phone' },
  grievanceAddress: { label: 'Centre address', from: 'address' },
  responseDays: { label: 'Response time in days', hint: 'e.g. 15' },
  documentRetention: { label: 'How long documents are kept', hint: 'e.g. 12 months' },
  hostingRegion: { label: 'Where data is stored', hint: 'Firestore data is in Mumbai (asia-south1). Firebase login data may be stored outside India — confirm the wording with your legal adviser.' },
  jurisdictionCity: { label: 'City for courts / jurisdiction', hint: 'Usually the city of the centre' },
  refundBeforeWork: { label: 'Refund if cancelled before work starts', hint: 'e.g. full refund of the service charge' },
  refundAfterWork: { label: 'Refund if cancelled after work starts', hint: 'e.g. no refund of the service charge' },
  refundDays: { label: 'Refund paid within (working days)', hint: 'e.g. 7' },
};
