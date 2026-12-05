# SevaPoint --- Project Features & Requirements

> **Document type:** Project feature and requirements guide\
> **Source:** SevaPoint / Cyber Cafe Service Management System PRD,
> Version 2.0, dated 31 October 2026\
> **Purpose:** Explain what the system should do in simple language so
> the client, designer and developers can understand the complete scope.

------------------------------------------------------------------------

## 1. Project overview

**SevaPoint** is a web-based service management system for a cyber cafe
/ online service centre. It brings the public website, customer
applications, uploaded documents, staff work, payments and reports into
one connected system.

The system has three main parts:

1.  **Public website** --- visitors can explore services, charges,
    required documents, notices and contact details.
2.  **Customer portal** --- registered customers can apply for services,
    upload documents, track applications and view payments.
3.  **Admin dashboard** --- the owner and authorised staff can manage
    customers, applications, documents, services, payments, staff,
    reports and website content.

### Main purpose

-   Make it easy for customers to understand and apply for services
    online.
-   Reduce calls and shop visits just to ask for application status.
-   Keep applications, documents and payment records in one organised
    place.
-   Protect sensitive customer documents.
-   Let the business manage services, prices and website content without
    needing a developer for routine changes.

### Important boundaries

The first versions will **not**: - Automatically submit applications to
government websites. Staff will continue to perform those tasks. -
Accept online payments initially. Cash and UPI payments will be entered
by staff; online payment is a later optional release. - Include a
separate mobile app. The website will be responsive and work on
phones. - Claim that the business is an official government office
unless the business can prove that claim.

------------------------------------------------------------------------

## 2. User roles and permissions

Every user must have an account type and only access the information and
actions allowed for that role.

  -----------------------------------------------------------------------
  Role                    Who uses it             Main access
  ----------------------- ----------------------- -----------------------
  Visitor                 Anyone browsing the     Public pages and
                          website                 service information

  Customer                Registered customer     Their own profile,
                                                  applications,
                                                  documents, payments and
                                                  receipts

  Staff                   Cafe employee           Applications assigned
                                                  to them and related
                                                  documents/actions

  Accountant (optional)   Person managing         Payment records and
                          accounts                money reports

  Admin                   Trusted manager         Customers, services,
                                                  applications, payments,
                                                  reports and website
                                                  content

  Owner                   Business owner          Full system access,
                                                  including staff
                                                  accounts and security
                                                  records
  -----------------------------------------------------------------------

### Permission rules

-   A person registering on the public website becomes a **Customer
    only**.
-   Customers cannot make themselves Admin, Staff, Accountant or Owner.
-   Only the Owner can create or remove staff and other privileged
    accounts.
-   Customers can see only their own applications, documents and
    payments.
-   Staff can see only applications assigned to them.
-   Staff have limited application decision permissions.
-   Admins can manage day-to-day operations and view relevant records.
-   Accountants can manage/view money records and money reports, but not
    customer documents.
-   Only the Owner can create or remove staff accounts and has full
    access to security records.
-   Admins and Owners may view customer documents, but each access is
    recorded.
-   Permissions must be checked on the server for every request, not
    just hidden in the interface.

------------------------------------------------------------------------

## 3. Delivery plan

The PRD divides the project into three releases so the business can
start using the earlier parts while later features are developed.

### Release 1 --- Public business website

-   Home page
-   Services listing and service detail pages
-   Service categories
-   About Us page
-   Contact Us page and enquiry inbox
-   Notices and announcements
-   FAQ
-   Privacy Policy, Terms and Refund/Cancellation Policy
-   Admin ability to manage services and public website content
-   Login and Register buttons can be displayed, but customer accounts
    become functional in Release 2

### Release 2 --- Customer portal and admin system

-   Customer registration and login
-   Customer dashboard
-   Service-specific application forms
-   Save application as draft
-   Private document uploads
-   Application submission and reference number
-   Application status tracking and timeline
-   Admin dashboard
-   Customer and application management
-   Document review
-   Staff assignment
-   Walk-in application creation
-   Cash and UPI payment records
-   Receipts
-   In-app notifications
-   Audit/security records
-   Secure backups and recovery testing

### Release 3 --- Optional extras

-   Online payments through Razorpay
-   SMS, WhatsApp and expanded email notifications
-   Advanced reports
-   More flexible form builder features
-   Appointment booking
-   Customer feedback
-   Additional languages

------------------------------------------------------------------------

# 4. Public website features

The public website is accessible without login. It explains what the
business offers and helps visitors start an application.

## 4.1 Home page

The home page should include:

-   Main headline and short introduction
-   **Apply Now** action
-   Search box for finding services
-   Popular services
-   Service categories
-   A simple "How it works" section with four steps
-   Why customers should choose the business
-   Latest notices and announcements
-   Contact information

## 4.2 Services listing page

Display all available services.

Each service card should show: - Service name - Short description -
Starting service charge - Apply button

Users should be able to: - Search services - Filter by category - Filter
by availability (open/closed) - Sort the service list

## 4.3 Service detail page

Every service should have its own detail page containing:

-   Service name and category
-   Short and full description
-   **Service charge** --- the amount charged by the cafe for its
    assistance
-   **Government fee** --- the official fee, if any, displayed
    separately
-   Required documents
-   Eligibility / who can apply
-   Important instructions
-   Estimated processing time
-   Clear note if the processing time depends on an outside government
    office
-   Whether applications are currently open

The cafe's service charge must never be presented as a government fee.

## 4.4 Other public pages

### About Us

-   Business introduction
-   Experience
-   Location
-   Working hours
-   Photos
-   Claims such as "authorised centre" only when proof is available

### Contact Us

-   Address
-   Phone number
-   WhatsApp contact
-   Email
-   Map/location
-   Working hours and holidays
-   Contact/enquiry form

### Notices

-   Announcements such as scholarship, examination, recruitment and
    holiday updates
-   Each notice can have a title, content, category, start date, end
    date and optional link/file
-   Admin can create, schedule, edit, hide and expire notices
-   Deadlines must be checked against official sources before publishing

### FAQ and policy pages

-   Frequently asked questions
-   Privacy Policy
-   Terms and Conditions
-   Refund/Cancellation Policy

## 4.5 Enquiry inbox

-   Contact form submissions are saved in the system.
-   Admin can view and manage enquiries.
-   Enquiry statuses: **New**, **Replied**, **Closed**.
-   CAPTCHA/puzzle check should reduce spam submissions.

## 4.6 Public website quality

-   Responsive on mobile, tablet and desktop
-   Fast loading and easy to read
-   Search-engine-friendly page titles and URLs
-   Business map listing
-   Clear buttons, labels and navigation
-   English with Marathi/Hindi labels is suggested; final language
    choice is pending

### Apply flow for visitors

If a visitor clicks Apply without logging in: 1. Redirect them to Login
or Register. 2. After successful login/registration, return them to the
service they originally selected.

------------------------------------------------------------------------

# 5. Customer portal

The customer portal is available after login.

## 5.1 Registration and login

Customer registration fields: - Name - Mobile number - Email
(optional) - Agreement to Terms and Privacy Policy

Requirements: - Verify the mobile number. - Prevent duplicate accounts
using the same mobile number. - Provide forgot-password/recovery flow. -
Automatically log out after inactivity. - Temporarily lock access after
repeated incorrect login attempts.

### Login methods to decide

-   **Mobile number + OTP:** suggested for ease of use, but SMS has a
    per-message cost.
-   **Email or mobile + password:** lower running cost, but customers
    may forget passwords.

Suggested approach in the PRD: mobile OTP with optional password.

## 5.2 Customer dashboard

Show: - Welcome message - Total applications - Applications in
progress - Applications requiring customer action - Completed
applications - Recent applications - Notifications - Quick Apply button

## 5.3 Apply for a service

Customer journey:

1.  Select a service.
2.  Read its charges, required documents and eligibility.
3.  Complete the service-specific application form.
4.  Upload required documents.
5.  Review the entered details.
6.  Agree to the terms and submit.
7.  Receive a unique application reference number.

Application rules: - Save incomplete work as a draft, so the customer
can continue later. - Do not allow submission until all required fields
and documents are provided. - Warn customers about possible duplicate
applications for the same service. - Customers can cancel only at
allowed early stages: Draft, just Submitted, or Action required. - A
cancellation reason must be stored.

## 5.4 Document upload area

Suggested allowed file types: - PDF - JPG - JPEG - PNG

Suggested maximum size: **5 MB per file**. The client must confirm these
limits.

Customer upload experience: - Show file name and size. - Show upload
progress. - Show clear errors if upload fails. - Allow replacing or
removing a file before submission. - Show document review status.

Document statuses: - Uploaded - Under review - Accepted - Rejected -
Replacement required

When a document is replaced, retain the previous version in its history.
Customers must only be able to access their own documents.

## 5.5 Application tracking

For each application, the customer can view: - Reference number -
Service name - Submission date - Current application status - Payment
status - Remarks from the business - Timeline of status changes -
Requested corrections or extra documents - Final files uploaded by
staff, such as acknowledgement or completed certificate

## 5.6 Customer profile, payments and notifications

Customers can: - View and edit permitted profile information - Change
mobile number/email after re-verification - View previous applications -
View payments and download receipts - Read notifications - Request
account deletion

Some records, especially payment/accounting records, may need to be
retained for legal reasons even if the customer requests account
deletion.

------------------------------------------------------------------------

# 6. Admin dashboard

The admin area is separate from the customer portal and must use
stronger login protection, including a second authentication step for
privileged users.

## 6.1 Admin overview/dashboard

Show live information from the database: - Total customers -
Applications received today - Pending applications - Applications in
progress - Completed applications - Overdue applications - Unpaid and
partly paid applications - Recent registrations

Charts/reports on the overview: - Applications over time - Most
requested services - Money collected - Money still due - Staff workload

Dashboard figures must come from actual system records, not manually
entered numbers.

## 6.2 Customer management

Admin can: - Search and filter customers - Open customer profiles - View
a customer's applications and payments - Suspend an account - Reactivate
an account - Add private internal notes

Admins must never be able to view customer passwords.

## 6.3 Application management

Application list filters: - Application/reference number - Customer
name - Mobile number - Service - Application status - Payment status -
Date - Assigned staff member

Opening an application should show: - Customer details - Service and
charge details - Submitted form answers - Uploaded documents with safe
preview/download - Status timeline - Internal notes - Customer
messages - Payment records

Admin/staff actions, according to permissions: - Accept for processing -
Reject with a reason - Request corrections - Request additional
documents - Assign the application to a staff member - Add private
notes - Send a message to the customer - Record a payment - Upload final
documents - Mark the application completed

### Walk-in applications

Staff should be able to create an application at the counter for
customers who do not have a smartphone. The walk-in application must use
the same records, status flow and payment process as an online
application.

### Overdue applications

Highlight applications that have exceeded the expected processing time
configured for their service.

## 6.4 Document review for staff/admin

-   Open documents from the application they belong to.
-   Do not expose a general unrestricted list of all customer documents.
-   Preview and download documents only when authorised.
-   Accept a document.
-   Reject a document with a reason.
-   Request a replacement.
-   Record every document view and download in the audit log.

## 6.5 Service management

Admin can add, edit, hide or switch off services without developer help.

Each service should support: - Service name - Service code - Category -
Short and full descriptions - Cafe service charge - Government fee -
Required documents - Eligibility - Instructions - Estimated processing
time - Image - Open/closed availability - Display order

Important rules: - A service that already has applications cannot be
deleted; it can only be switched off. - New prices apply to new
applications only. - Existing applications retain the price that applied
when they were submitted. - Existing applications must preserve the
version of the form that the customer originally completed.

## 6.6 Service form builder

Admin can configure the questions asked for each service.

Supported field types: - Short text - Number - Email - Mobile number -
Date - Dropdown - Checkbox/tick box - Long text - File upload

Each field should have: - Question/field label - Help text - Required or
optional setting

The form builder should support different forms for different services.
The PRD suggests configuring all services, starting with the top five
most-used services.

## 6.7 Staff management

-   Owner creates staff accounts.
-   Owner assigns permissions.
-   Owner can switch off an account.
-   When a staff member leaves, access and active sessions must be
    removed immediately.
-   Application assignment is suggested as one staff member per
    application initially.

## 6.8 Reports and exports

Reports should include: - Daily, weekly and monthly application counts -
Service-wise application counts - Completed, pending and rejected
applications - New customers - Money collected - Money still due - Staff
workload

Export options: - Excel - CSV

Only authorised roles can export relevant reports. Every export should
be recorded.

## 6.9 Website content management

Admin can update: - Homepage text - Business information - Working hours
and holidays - Services and charges - Notices - Photos - FAQs - Policies

## 6.10 Audit/security log

Maintain an append-only (not casually editable) record of important
actions, including: - Logins - Application status changes - Document
views and downloads - Price changes - Payment corrections - Other
important administrative actions

Do not store passwords, OTP codes or the actual contents of customer
documents in the audit log.

------------------------------------------------------------------------

# 7. Application status and workflow

Every application must have exactly one current status. The system must
only allow valid status changes and record who made each change, when it
happened and why.

  -----------------------------------------------------------------------
  Status            Meaning           Who can set it    Allowed next
                                                        status
  ----------------- ----------------- ----------------- -----------------
  Draft             Customer started  Customer          Submitted,
                    but did not                         Cancelled
                    submit                              

  Submitted         Application       System            Under review,
                    received                            Cancelled

  Under review      Form and          Admin or Staff    Action required,
                    documents are                       Accepted for
                    being checked                       processing,
                                                        Rejected

  Action required   Customer must     Admin             Under review,
                    correct something                   Cancelled
                    or provide more                     
                    information                         

  Accepted for      Cafe agrees to    Admin             In progress,
  processing        perform the work;                   Cancelled
                    this is not                         
                    government                          
                    approval                            

  In progress       Staff are working Assigned staff or Completed, Action
                    on the            Admin             required,
                    application                         Cancelled

  Completed         Work is finished  Admin or Owner    Closed
                    and final                           
                    documents are                       
                    uploaded                            

  Rejected          Application       Admin             Final
                    cannot be                           
                    processed; reason                   
                    required                            

  Cancelled         Application has   Customer or Admin Final
                    been stopped;                       
                    reason recorded                     

  Closed            Completed         As authorised by  Final
                    application has   the workflow      
                    been closed                         
  -----------------------------------------------------------------------

### Normal application journey

`Draft → Submitted → Under review → Accepted for processing → In progress → Completed → Closed`

If something is missing:

`Under review → Action required → Under review`

If an application is rejected or cancelled, the reason must be recorded.
Incorrect status changes can only be corrected by an authorised person
and the correction must be logged.

The wording **"Accepted for processing"** is intentional. Do not use
"Government approved" or wording that suggests the cafe itself has
granted official approval.

------------------------------------------------------------------------

# 8. Payments and receipts

In the initial release, payments are recorded manually by authorised
staff. The system must support cash and UPI records and generate
receipts.

## 8.1 Payment information

For each application/payment, store: - Cafe service charge - Government
fee (separate from the cafe charge) - Discount, if any - Total amount
payable - Amount paid - Remaining balance - Payment method: Cash or
UPI - UPI reference number, where applicable - Payment date - Staff/user
who recorded the payment - Payment status

Payment statuses: - Unpaid - Partly paid - Paid - Refunded - Failed

## 8.2 Payment rules

-   Cafe charges and government fees must always be tracked separately.
-   Government fees collected on behalf of a customer must not be
    treated as the cafe's income.
-   Customers cannot mark their own payment as received.
-   Payments must not be deleted.
-   Mistakes must be corrected through a reversal/correction entry with
    a reason.
-   Every receipt gets a unique running number.
-   Receipts can be downloaded as PDF.
-   GST details are included if applicable to the business.
-   A daily cash summary helps staff reconcile the counter at closing.
-   Part-payment and refund rules need client approval.

## 8.3 Online payments --- Release 3

Razorpay may be added later for UPI, cards and net banking.

Requirements: - Create payment orders on the server. - Confirm payment
only after server-side verification from Razorpay. - Verify signatures
and webhooks. - Prevent duplicate payment processing. - Handle failed
and refunded transactions. - Never trust only the customer's browser or
a "payment successful" page. - Business KYC and provider transaction
charges may apply.

------------------------------------------------------------------------

# 9. Notifications and messages

  -----------------------------------------------------------------------
  Channel                 Events / purpose        Planned release
  ----------------------- ----------------------- -----------------------
  In-app                  Application             Release 2
                          submitted/accepted,     
                          document rejected,      
                          extra documents needed, 
                          status changed, payment 
                          recorded, service       
                          completed               

  Email                   Similar updates and     Optional in Release 2;
                          password reset          standard in Release 3

  SMS                     OTP and key updates     Release 2 if OTP login
                                                  is selected

  WhatsApp                Important updates       Release 3
  -----------------------------------------------------------------------

Additional requirements: - Show delivery status where the messaging
provider supports it. - SMS in India requires provider setup and DLT
registration. - SMS and WhatsApp providers charge according to usage. -
The business is responsible for provider message costs.

------------------------------------------------------------------------

# 10. Security requirements

Customer documents may contain sensitive identity information such as
Aadhaar and PAN. Security is a core requirement, not an optional extra.

## 10.1 Document protection

-   Store documents in private cloud storage, preferably in an India
    region.
-   Never put private documents in a public website folder.
-   Encrypt files while stored and while being transferred.
-   Check the real file type, not only its filename.
-   Enforce file-size limits.
-   Block executable or unsafe files.
-   Scan uploaded files for viruses before staff can access them.
-   Rename files using random identifiers rather than customer names.
-   Use temporary document links that expire after a few minutes.
-   Check the user's permission every time a file is opened.
-   Staff can access documents only for assigned applications.
-   Record every document view and download.
-   Mask sensitive numbers such as Aadhaar wherever the full number is
    not required.
-   Alert on unusual bulk document access.
-   Delete documents after the approved retention period.

## 10.2 Login and account security

-   Store passwords using a secure one-way password hashing method.
-   OTPs should be short-lived, single-use and protected against
    repeated requests.
-   Limit repeated incorrect login attempts and temporarily lock
    accounts.
-   Use CAPTCHA when suspicious activity is detected.
-   Error messages must not reveal whether a mobile number is
    registered.
-   End inactive sessions automatically.
-   Revoke sessions after password changes, account suspension or staff
    removal.
-   Require two-factor authentication (2FA) for Owner and Admin
    accounts.
-   Keep the admin area separate from the customer area; a separate
    subdomain is suggested.

## 10.3 Preventing unauthorised access

The most important access test is:

**Customer A must never be able to see Customer B's applications,
documents, payments or receipts.**

This must be checked on the server for every record and every request,
including attempts to change an ID in a URL.

## 10.4 Website and server protection

Protect against: - Password guessing and automated bots - Unnecessary
public server ports - Malicious input in forms - Fake cross-site
requests - Harmful file uploads - Website traffic floods (DDoS) - Known
vulnerabilities in old software - Secrets accidentally committed to
source control - Users tampering with prices or payment status

Required protections include: - Rate limits, lockouts and CAPTCHA -
HTTPS - Server-side input validation - Safe database queries and output
handling - CSRF and browser security protections - Cloudflare or an
equivalent front shield - Regular security updates - Secrets kept
outside the source code and GitHub - Database and internal services not
exposed publicly - Server-controlled prices, totals and payment statuses

## 10.5 Monitoring and audit

-   Monitor website uptime and application errors.
-   Send alerts when the site is down, server load is abnormal or login
    failures spike.
-   Record important security and business actions.
-   Keep required logs for the applicable retention period; the PRD
    suggests at least 180 days for relevant CERT-In logs.
-   Avoid putting unnecessary personal information in technical logs.

## 10.6 Backups and recovery

-   Back up the database daily.
-   Back up uploaded documents.
-   Encrypt backups.
-   Store backups with a different provider/account from the live
    server.
-   Prevent the live server from deleting backup copies.
-   Test a real restore before launch and periodically afterwards.
-   Maintain a server rebuild/recovery checklist.

Suggested recovery targets in the PRD: - Maximum data loss: about one
day. - Restore service: within a few hours.

## 10.7 Incident response

If a security incident happens: 1. Contain it: disable affected access,
end sessions and rotate keys/passwords. 2. Investigate using logs to
identify what was accessed. 3. Inform the business and affected
people/authorities where required. 4. Rebuild from a clean server image
and restore safe data. 5. Document the incident and improvements.

## 10.8 Staff security responsibilities

-   Each staff member uses their own account; no shared logins.
-   Use strong passwords and 2FA.
-   Lock screens when away.
-   Do not access the admin area from public Wi-Fi or customer
    computers.
-   Do not keep customer documents on personal phones or forward them
    through WhatsApp.
-   Remove local downloads when work is finished.
-   Log out of shared computers.
-   Keep computers updated and protected.
-   Report suspicious activity immediately.
-   Staff should sign a confidentiality agreement.
-   Owner must disable accounts promptly when staff leave.

## 10.9 Pre-launch security checks

-   Test every role's access.
-   Test login, uploads, downloads and payment screens.
-   Test attempts to access another customer's data.
-   Scan software for known vulnerabilities and leaked secrets.
-   Confirm the database and private services are not publicly
    accessible.
-   Restore a backup successfully.
-   An independent security assessment is recommended because identity
    documents are involved.

No online system can honestly promise that it will never be attacked.
The goal is to make attacks difficult, detect them, limit damage and
recover safely.

------------------------------------------------------------------------

# 11. Privacy and data retention

## 11.1 Collect only necessary information

-   Each service should request only the documents and information
    genuinely needed.
-   Explain why information is required.
-   Obtain customer consent before document upload.
-   Avoid collecting Aadhaar details/copies unless genuinely required
    and legally appropriate.

## 11.2 Legal considerations

The PRD identifies these areas for the business and its legal/accounting
advisers to review: - Digital Personal Data Protection Act, 2023
(DPDP) - Information Technology Act and CERT-In directions -
Aadhaar-related restrictions - Tax and accounting record requirements -
Payment provider requirements

This project document is not legal advice. The business should obtain
professional advice and confirm current requirements.

## 11.3 Suggested data retention

  -----------------------------------------------------------------------
  Data                                Suggested retention / rule
  ----------------------------------- -----------------------------------
  Identity and application documents  Until work is completed, then
                                      30--90 days for
                                      corrections/disputes, then delete

  Application form answers            1--3 years

  Payment records and receipts        As advised by the accountant and
                                      required by law; not deleted merely
                                      because a customer requests account
                                      deletion

  Customer account details            While active; on deletion request
                                      remove personal details except
                                      records that must legally remain

  Security/audit records              At least 180 days; PRD suggests 1
                                      year

  Contact enquiries                   1 year

  Backups                             About 30 days, then replaced
  -----------------------------------------------------------------------

Retention periods must be confirmed by the client and relevant adviser.
The system should automatically delete eligible data after its approved
retention period.

## 11.4 Customer privacy rights

Customers should be able to: - View their information - Request
corrections - Request deletion where applicable - Withdraw consent

The business must name a privacy contact person and show the contact in
the Privacy Policy.

------------------------------------------------------------------------

# 12. Technology and system architecture

The PRD proposes the following stack. Final choices can be confirmed
during design, but the security requirements remain mandatory.

  -----------------------------------------------------------------------
  System part             Proposed technology     Purpose
  ----------------------- ----------------------- -----------------------
  Website and interfaces  Next.js (React)         Public website,
                                                  customer portal and
                                                  admin dashboard

  Application/backend     Node.js                 Permissions, workflows,
  logic                                           status changes and
                                                  business rules

  Database                PostgreSQL              Customers,
                                                  applications, payments
                                                  and records

  Authentication          Secure custom login     Passwords, OTP, login
                                                  limits and admin 2FA

  Private document        Private India-region    Store uploaded
  storage                 object storage (AWS S3  documents securely
                          Mumbai suggested)       

  Virus scanning          ClamAV                  Scan uploaded files

  Web server/reverse      Nginx or Caddy          HTTPS and request
  proxy                                           routing

  Containers              Docker                  Package services and
                                                  simplify
                                                  deployment/recovery

  Protection layer        Cloudflare              DDoS/basic traffic
                                                  protection and hide
                                                  origin server

  Code repository         Private GitHub          Source history and
                                                  controlled deployment

  Monitoring              UptimeRobot and Sentry  Uptime and application
                                                  error alerts

  Email                   Transactional email     Password resets and
                          provider such as Amazon updates
                          SES or Brevo            

  SMS                     DLT-registered Indian   OTP and messages
                          SMS provider            

  Online payments (later) Razorpay                Online payment
                                                  processing
  -----------------------------------------------------------------------

A managed service such as Supabase may be considered for database,
authentication and storage. Any alternative must still satisfy the
security, privacy, access-control and backup requirements.

## 12.1 Where data is stored

  -----------------------------------------------------------------------
  Information                         Storage
  ----------------------------------- -----------------------------------
  Source code                         Private GitHub account owned by the
                                      business

  Customers, applications, payments   Protected database on the server
  and notes                           

  Uploaded documents                  Separate private document vault

  Backups                             Encrypted storage with a different
                                      provider

  Passwords and secret keys           Server-side protected
                                      configuration/secrets storage

  Security records                    Database and protected log files
  -----------------------------------------------------------------------

## 12.2 Separate environments

The system should have three separate environments: 1. **Development:**
developer's local machine for building. 2. **Staging/test:** private
test copy using fake data. 3. **Production/live:** real customer-facing
system.

Real customer data must not be copied into development or staging.

## 12.3 Quality targets

-   Public pages should load in under 3 seconds on a normal 4G phone.
-   Admin lists should load in pages rather than loading unlimited
    records at once.
-   Target availability: at least 99.5% per month, excluding announced
    maintenance.
-   Support current versions of Chrome, Edge, Safari and Firefox, plus
    Android and iPhone browsers.
-   Clear labels, large buttons, good contrast and keyboard
    accessibility (WCAG 2.1 AA target).
-   Use Indian rupees, DD/MM/YYYY dates and Indian time.
-   Design for several thousand customers and tens of thousands of
    applications.

------------------------------------------------------------------------

# 13. Hosting, ownership and deployment

## 13.1 Hosting basics

A VPS is a rented computer in a data centre that runs the application
continuously. The database and virus scanner run on it, while uploaded
customer documents are kept in separate private storage.

A VPS offers control and predictable pricing, but it must be secured,
updated, monitored and backed up.

## 13.2 Account ownership

All project accounts should be created in the **business owner's name**,
using the business email and payment method. Developers should receive
only the access required for their work.

Accounts include: - Domain registrar - VPS/hosting provider - Document
storage - Backup storage - GitHub - Cloudflare - SMS/email/Razorpay
providers when used - Monitoring/alert accounts

Enable two-factor authentication on these accounts. The Owner should
keep recovery codes securely.

## 13.3 Existing domain

-   Keep the domain at its current registrar.
-   Developer needs DNS-management access, not necessarily the registrar
    password.
-   DNS can be managed directly or moved to a Cloudflare account owned
    by the business.
-   Preserve existing email DNS records before changing DNS so business
    email continues working.
-   Suggested addresses: main website, `www`, an admin subdomain and a
    test/staging subdomain.
-   Enable domain lock and auto-renewal.

## 13.4 Who pays for what

**Business pays providers directly for:** - Server hosting - Document
storage - Backup storage - Domain renewal - SMS, email and WhatsApp
usage - Razorpay transaction fees, if enabled - Optional external
security testing and legal review

**Development work covers:** - Design, development and testing - Server
setup, security and backup configuration - Deployment/go-live -
Training - Handover documents

Ongoing maintenance is a separate monthly arrangement.

## 13.5 Handover

At handover, provide: - List of accounts and their owners - Source code
in the business's GitHub account - Deployment/update guide - Backup and
restore guide - Server rebuild checklist - User guide for owner and
staff - Trial-run results - Security-check results

The business can remove developer access and rotate passwords/keys at
any time.

------------------------------------------------------------------------

# 14. Hosting options and estimated running costs

> These are estimates copied from the source PRD, dated 31 October 2026.
> Prices can change and should be confirmed directly with providers. GST
> and usage charges may apply.

## 14.1 VPS options in the PRD

  ------------------------------------------------------------------------
  Option           Resources         Approximate price in Notes
                                               source PRD 
  ---------------- ---------------- --------------------- ----------------
  Hostinger KVM 1  1 CPU, 4 GB RAM,   About ₹599/month on Too small for
                   50 GB disk       24-month plan; renews the full
                                              around ₹999 project; trial
                                                          only

  Hostinger KVM 2  2 CPUs, 8 GB                     About Recommended
                   RAM, 100 GB disk   ₹780--₹800/month on value option
                                     initial term; renews 
                                            around ₹1,199 

  Hostinger KVM 4  4 CPUs, 16 GB       About ₹1,099/month For larger
                   RAM                  initially; renews growth
                                            around ₹2,399 

  AWS Lightsail 4  2 CPUs, 4 GB                     About Mumbai region
  GB               RAM, 80 GB disk       US\$20--24/month 
                                                 (roughly 
                                          ₹1,800--₹2,200) 

  AWS Lightsail 8  2 CPUs, 8 GB                     About More room for
  GB               RAM, 160 GB disk      US\$40--44/month growth
                                                 (roughly 
                                          ₹3,600--₹4,000) 
  ------------------------------------------------------------------------

Important notes from the PRD: - Introductory Hostinger prices require
paying the term in advance and renew at a higher price. - AWS may add
snapshot, extra disk and excess data-transfer charges. - The source PRD
recommends an India-region server and private document storage in
India. - Shared hosting and unknown reseller hosting are not considered
suitable for this system.

## 14.2 Estimated monthly budget

  -----------------------------------------------------------------------
  Cost item               Option A: Hostinger + Option B: AWS Lightsail +
                                  private vault             private vault
  ------------------- ------------------------- -------------------------
  Server                   ₹800 initially, then            ₹1,800--₹2,200
                                   about ₹1,200 

  First 100 GB                       ₹200--₹300                ₹200--₹300
  document vault                                

  Server snapshots       Not needed in estimate                ₹300--₹400

  Encrypted off-site                 ₹100--₹300                ₹100--₹300
  backups                                       

  Email sending                        ₹0--₹300                  ₹0--₹300

  Cloudflare and                             ₹0                        ₹0
  monitoring free                               
  plans                                         

  Estimated total                ₹1,100--₹2,100            ₹2,400--₹3,500
  before GST                                    

  Estimated total          About ₹1,300--₹2,500      About ₹2,800--₹4,100
  including 18% GST                             
  -----------------------------------------------------------------------

Document storage cost depends on usage. The PRD estimates that 10,000
applications with about 5 MB of documents each would use around 50 GB.

## 14.3 Other usage-based costs

-   SMS OTP: roughly ₹0.15--₹0.30 per message, plus DLT registration.
-   WhatsApp: provider and Meta per-message charges.
-   Razorpay: transaction fee (the PRD gives around 2% plus GST as a
    rough guide).
-   Domain renewal: roughly ₹700--₹1,500 per year depending on domain
    ending.
-   HTTPS certificate: free.
-   External security testing and legal review: quoted separately.

## 14.4 Recommendation in the source PRD

-   **Option A:** Hostinger KVM 2 in India plus private document storage
    in an Indian AWS region or equivalent --- best value.
-   **Option B:** AWS Lightsail in Mumbai plus document vault in AWS ---
    simpler single-provider setup, but more expensive.

The client must select the hosting option before Release 2.

------------------------------------------------------------------------

# 15. Launch, maintenance and growth

## 15.1 Go-live requirements

Before launch: - Confirm the domain and DNS. - Enable HTTPS. - Confirm
business email continues to work. - Confirm production database and
private document storage. - Confirm backups and monitoring. - Complete
role/permission and security testing. - Complete a successful backup
restore test. - Train the Owner and staff. - Run realistic sample
applications with the client. - Fix issues found during the trial.

## 15.2 Ongoing care

Regular care should include: - Operating system and software security
updates - Monitoring uptime and errors - Checking backups - Periodic
restore tests - Reviewing alerts and audit records - Fixing defects -
Reviewing storage and server usage - Rotating secrets when access
changes

## 15.3 Future growth

Possible later improvements include the Release 3 features: online
payments, messaging integrations, advanced reports, appointments,
feedback and more languages. These should be planned and priced
separately.

------------------------------------------------------------------------

# 16. Special situations and expected behaviour

  -----------------------------------------------------------------------
  Situation                           Expected system behaviour
  ----------------------------------- -----------------------------------
  Customer submits incomplete form    Keep it as draft; do not submit

  Customer uploads wrong document     Staff can reject it with a reason
                                      and request replacement

  Customer submits duplicate service  Warn customer and apply the agreed
  application                         duplicate rule

  Service is closed                   Show that it is unavailable and
                                      follow the configured application
                                      rule

  Service price changes               New applications use new price; old
                                      applications keep their original
                                      price

  Application status was changed by   Authorised correction only; record
  mistake                             the correction

  Staff member leaves                 Owner disables account and ends
                                      sessions immediately

  Someone shares a document link      Link expires quickly and access
                                      still requires permission

  Customer requests account deletion  Remove eligible personal data;
                                      retain records legally required

  Customer changes mobile number      Verify the new number first

  Application is cancelled            Keep the record and cancellation
                                      reason

  Customer has no smartphone/email    Staff can create an application at
                                      the counter

  Online payment succeeds but browser Server-side provider confirmation
  closes (Release 3)                  updates payment status
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 17. Testing and acceptance criteria

The project is complete only when the agreed features have been
demonstrated and tested.

  -----------------------------------------------------------------------
  Area                                Acceptance condition
  ----------------------------------- -----------------------------------
  Public website                      All agreed pages work on phones and
                                      computers

  Services                            Owner/Admin can manage services,
                                      charges, documents and form
                                      questions without developer help

  Registration/login                  Customer can register/login
                                      securely; duplicate accounts are
                                      blocked

  Application                         Customer can submit a complete
                                      application and gets a reference
                                      number

  Documents                           Files are private, validated and
                                      scanned; another customer cannot
                                      access them

  Tracking                            Customer sees correct status,
                                      remarks and timeline

  Admin operations                    Authorised users can review,
                                      request corrections, accept,
                                      assign, reject and complete
                                      applications

  Permissions                         Customer A cannot see Customer B's
                                      records; staff see only permitted
                                      records

  Payments                            Payment records, balances and
                                      receipts match the agreed workflow;
                                      corrections leave a trail

  Notifications                       Agreed notifications are delivered
                                      through selected channels

  Audit log                           Important status, document and
                                      payment actions are recorded

  Backups                             A backup has been restored
                                      successfully

  Security                            Pre-launch security checks pass

  Go-live                             Domain, HTTPS and live system work;
                                      business email is unaffected
  -----------------------------------------------------------------------

Testing should include: - Automated business-rule tests - Role and
permission tests - Tests on different phones, browsers and screen
sizes - Security tests - User acceptance testing by the Owner and staff
using realistic sample applications

------------------------------------------------------------------------

# 18. Client decisions still required

The source PRD is a draft and asks the client to confirm these items
before the relevant release.

  ----------------------------------------------------------------------------
                     \# Decision required Suggested starting  Needed by
                                          point in PRD        
  --------------------- ----------------- ------------------- ----------------
                      1 Final service     Start with 10--15   Release 1
                        list, categories, common services     
                        service charges,                      
                        government fees,                      
                        required                              
                        documents,                            
                        eligibility and                       
                        time estimates                        

                      2 Business name,    Provide the details Release 1
                        logo, address,    in one document     
                        phone, WhatsApp,                      
                        hours, holidays,                      
                        photos and About                      
                        text                                  

                      3 Proof for claims  Do not publish      Release 1
                        such as           unsupported claims  
                        "authorised                           
                        centre"                               

                      4 Customer login    Mobile OTP with     Release 2
                        method            optional password   

                      5 Website languages English with        Design
                                          Marathi/Hindi       
                                          labels              

                      6 Form questions    Configurable forms; Release 2
                        for each service  start with top five 
                                          services            

                      7 Allowed document  PDF/JPG/JPEG/PNG,   Release 2
                        types and size    maximum 5 MB each   

                      8 Staff accounts    Owner and Staff     Release 2
                                          initially;          
                                          Accountant if       
                                          needed              

                      9 Application       One staff member    Release 2
                        assignment        per application     
                                          initially           

                     10 Cancellation,     Developer proposes  Release 2
                        correction,       wording for client  
                        duplicate, refund approval            
                        and part-payment                      
                        rules                                 

                     11 GST details on    Depends on business Release 2
                        receipts          registration        

                     12 Data retention    Confirm suggested   Before launch
                        periods           retention table     

                     13 Privacy contact   Owner or manager    Before launch
                        person                                

                     14 Acceptable data   At most one day     Release 2
                        loss after        with daily backups  
                        failure                               

                     15 Hosting choice    Option A, or Option Release 2
                                          B if AWS is         
                                          preferred           

                     16 Document storage  Private vault in an Release 2
                        region/provider   Indian region       

                     17 Independent       Recommended before  Before launch
                        security test     or soon after       
                                          launch              

                     18 SMS, WhatsApp and Add later when      Release 3
                        online payment    ready for recurring 
                        services          costs               

                     19 Monthly           Monthly maintenance Before launch
                        maintenance       plan                
  ----------------------------------------------------------------------------

------------------------------------------------------------------------

# 19. What the client must provide

-   One person responsible for answering questions and approving work,
    ideally within two working days.
-   Logo, photos and website content.
-   Spreadsheet of services, service charges, government fees, required
    documents and processing times.
-   Existing receipt format, if any.
-   Sample application forms for the most-used services.
-   Business-owned accounts for hosting, domain/DNS, storage, backups
    and other providers.
-   DNS management access.
-   List of staff and the role each person needs.
-   Lawyer's review of website policies.
-   Accountant's advice on receipts and record retention.
-   Time from the Owner and staff for user acceptance testing.

------------------------------------------------------------------------

# 20. Project risks and mitigation

  -----------------------------------------------------------------------
  Risk                    Possible impact         How to reduce it
  ----------------------- ----------------------- -----------------------
  Scope keeps increasing  Delay and extra cost    Work in releases;
                                                  approve changes in
                                                  writing

  Client                  Launch delay            Agree decision owners
  decisions/content                               and deadlines
  arrive late                                     

  Unnecessary documents   Privacy risk            Collect only required
  are collected                                   documents and delete on
                                                  schedule

  Staff member misuses    Customer harm and loss  Role permissions, 2FA,
  access                  of trust                audit logs and
                                                  immediate access
                                                  removal

  Server failure/data     Business interruption   Encrypted off-site
  loss                                            backups and tested
                                                  recovery

  Server is compromised   Data exposure           Layered security,
                                                  monitoring and rebuild
                                                  plan

  Customers do not use    Limited benefit         Simple mobile
  portal                                          experience, walk-in
                                                  support, shop posters
                                                  and QR codes

  Government              Incorrect information   Admin can update
  processes/forms change                          services/notices;
                                                  verify against official
                                                  sources

  SMS delays or costs     Login problems          Offer password login
                                                  alternative and monitor
                                                  usage

  Developer becomes       Support difficulty      Business owns
  unavailable                                     accounts/code; provide
                                                  documentation and
                                                  rebuild guide
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 21. Delivery, fees, warranty and change control

The source PRD does not specify final dates or development fees. These
must be agreed with the client.

Suggested work order: 1. Confirm this requirements document. 2. Design
screens and approve the design. 3. Set up accounts and infrastructure.
4. Build Release 1. 5. Build Release 2. 6. Test and complete user
acceptance. 7. Deploy the live system. 8. Train the Owner and staff. 9.
Plan Release 3 separately if required.

The project quotation should separately specify: - Design and account
setup timeline/fee - Release 1 timeline/fee - Release 2 timeline/fee -
Optional Release 3 timeline/fee - Monthly maintenance fee -
Defect-fixing period after each release

Changes after approval must be requested in writing. The developer
should explain the effect on cost and timeline before implementing them.

------------------------------------------------------------------------

# 22. Main application pages / routes

The source PRD includes the following suggested page structure.

## Public pages

-   `/`
-   `/services`
-   `/services/:slug`
-   `/categories/:slug`
-   `/about`
-   `/contact`
-   `/notices`
-   `/faq`
-   `/privacy-policy`
-   `/terms`
-   `/refund-policy`

## Customer pages

-   `/register`
-   `/login`
-   `/forgot-password`
-   `/customer/dashboard`
-   `/customer/services`
-   `/customer/applications`
-   `/customer/applications/new`
-   `/customer/applications/:id`
-   `/customer/documents`
-   `/customer/notifications`
-   `/customer/payments`
-   `/customer/profile`

## Admin pages

-   `/admin/login`
-   `/admin/dashboard`
-   `/admin/customers`
-   `/admin/customers/:id`
-   `/admin/applications`
-   `/admin/applications/new` --- walk-in application
-   `/admin/applications/:id`
-   `/admin/services`
-   `/admin/services/new`
-   `/admin/services/:id/edit`
-   `/admin/payments`
-   `/admin/receipts`
-   `/admin/staff`
-   `/admin/notifications`
-   `/admin/notices`
-   `/admin/enquiries`
-   `/admin/reports`
-   `/admin/settings`
-   `/admin/audit-logs`

Documents should normally be opened from the application they belong to.
If a separate admin documents page is built, it must list only documents
the current user is permitted to see.

------------------------------------------------------------------------

# 23. Main data areas

The PRD identifies these main database groups. These are
implementation-level concepts, not necessarily names that users will
see.

  -----------------------------------------------------------------------
  Data group                          Information stored
  ----------------------------------- -----------------------------------
  People and access                   Users, customer profiles, roles,
                                      user-role assignments, sessions and
                                      OTP requests

  Services                            Service categories, services,
                                      required documents and versioned
                                      form fields

  Applications                        Applications, form answers,
                                      versioned documents, final
                                      deliverables, status history, staff
                                      assignments, internal notes and
                                      customer messages

  Money                               Payments, payment transactions and
                                      receipts

  Website content                     Enquiries, announcements, FAQs and
                                      business settings

  Messages and records                Notifications and append-only audit
                                      logs
  -----------------------------------------------------------------------

Applications should keep a snapshot of the service price and form
version used at submission time.

------------------------------------------------------------------------

# 24. Technical security checklist

The following items are technical implementation requirements from the
source PRD. Developers should use them as a build and review checklist.

## Authentication and sessions

-   Use Argon2id or appropriately configured bcrypt for password
    hashing.
-   OTP: 6 digits, 5-minute expiry, single use, hashed at rest and
    rate-limited per mobile number and IP.
-   Use secure cookies: HttpOnly, Secure and SameSite.
-   Use session expiry and refresh-token rotation.
-   Revoke sessions after password change, suspension or staff removal.
-   Require TOTP 2FA for Owner and Admin.

## Authorisation and business rules

-   Deny access by default.
-   Enforce role checks on every server endpoint.
-   Check record ownership for every application, document, payment and
    receipt.
-   Test database row-level security if used.
-   Enforce application status transitions on the server.
-   Calculate prices, totals and payment status on the server.
-   Validate post-login redirect destinations to prevent open redirects.

## File security

-   Validate file signature/magic bytes, extension and MIME type.
-   Enforce size limits.
-   Reject executables and suspicious double extensions.
-   Use random UUID filenames.
-   Scan files with ClamAV before release.
-   Keep storage private; no public file access.
-   Use signed URLs or controlled streaming with 1--5 minute expiry.
-   Encrypt at rest (AES-256 target) and in transit (TLS 1.2+ target).
-   Optionally encrypt sensitive identity fields separately.
-   Mask Aadhaar to last four digits wherever possible.

## Web application security

-   Validate all input.
-   Use parameterised database queries.
-   Encode output safely.
-   Add CSRF protection and strict CORS allow-list.
-   Configure CSP, HSTS, X-Content-Type-Options, Referrer-Policy,
    frame-ancestors and Permissions-Policy.
-   Apply rate limits and request-size limits.
-   Use safe error pages.
-   Protect CSV exports against formula injection.

## Server security

-   SSH keys only; disable root login.
-   Firewall should expose only required web ports and restricted SSH
    access.
-   Use Fail2ban and automatic security updates.
-   Keep database and virus scanner on an internal network, never
    public.
-   Run containers with minimal privileges and as non-root.
-   Do not mount the Docker socket into application containers.
-   Restrict outbound server traffic where practical.
-   Put Cloudflare in front and restrict direct access to the origin
    server.

## Secrets and software supply chain

-   Keep secrets in environment variables or a secrets manager.
-   Never commit secrets to GitHub.
-   Run secret scanning.
-   Use Dependabot and npm audit.
-   Pin dependency versions.
-   Rotate secrets when a team member leaves.

## Logging and recovery

-   Use structured logs and avoid unnecessary personal data.
-   Keep audit logs append-only.
-   Retain relevant logs for at least the applicable 180-day period.
-   Alert on CPU spikes, repeated failed logins and unusual bulk
    document access.
-   Keep encrypted off-site backups with credentials that cannot delete
    backup copies.
-   Run quarterly restore drills.

## Online payment security (Release 3)

-   Create orders on the server.
-   Verify payment signatures.
-   Verify provider webhooks.
-   Process transactions idempotently to prevent duplicates.
-   Never trust the success page alone.

------------------------------------------------------------------------

# 25. Glossary

  -----------------------------------------------------------------------
  Term                                Simple meaning
  ----------------------------------- -----------------------------------
  Admin dashboard                     Private area used by the owner and
                                      staff to manage the business

  Audit log                           Record of important actions in the
                                      system

  Backup                              Separate copy of information used
                                      to recover after a failure

  CAPTCHA                             Small test to distinguish a person
                                      from an automated bot

  Cloudflare                          Service that sits in front of a
                                      website and helps protect it from
                                      attacks

  Database                            Organised storage for customers,
                                      applications and payments

  DLT registration                    Indian registration process
                                      required for business SMS messaging

  DNS                                 Internet settings that point a
                                      domain name to a server

  DPDP Act                            Digital Personal Data Protection
                                      Act, 2023

  Encryption                          Scrambling information so
                                      unauthorised people cannot read it

  Government fee                      Official fee charged by a
                                      government department

  HTTPS                               Secure connection between a browser
                                      and website

  OTP                                 One-time code used to verify a
                                      login

  Service charge                      Amount the cafe charges for
                                      providing assistance

  2FA                                 Second login verification step in
                                      addition to a password

  Staging                             Private test version of the system

  Vault                               Private storage for
                                      customer-uploaded documents

  VPS                                 Rented server in a data centre that
                                      runs the system
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 26. Important scope summary

**The core product is a connected service-management platform, not just
a brochure website.**

The complete system should allow a customer to discover a service,
register, submit an application, upload documents, receive updates,
track progress and view receipts. The business should be able to manage
the same application from its admin dashboard, assign work, review
documents, update statuses, record payments, issue receipts and produce
reports.

The most important non-negotiable requirements are: 1. Customers must
never access another customer's records. 2. Uploaded documents must
remain private and protected. 3. Application status changes must follow
the defined workflow and be recorded. 4. Payment records must not be
silently deleted or overwritten. 5. Service charges and government fees
must remain separate. 6. The business must own its accounts, source code
and customer data. 7. No government application submission or online
payment should be represented as included in the initial release. 8.
Features marked as optional or Release 3 must be separately approved
before development.
