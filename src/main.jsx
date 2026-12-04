import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowDownRight, ArrowRight, ArrowUp, ArrowUpRight, BadgeCheck, BriefcaseBusiness,
  Calculator, Camera, CheckCircle2, ChevronDown, Clock3, FileCheck2, FileImage,
  FileText, GraduationCap, Landmark, MapPin, Menu, MessageCircle, Printer,
  ScanLine, Search, ShieldCheck, Sparkles, Stamp, UserRound, X, Zap, Eye, EyeOff, Download
} from 'lucide-react';
import './styles.css';

const getProfileStorageKey = (email) => `sevapoint_demo_profile_${String(email || 'guest').toLowerCase()}`;

// Demo-only document storage. IndexedDB stores the actual file blobs in this browser.
const DOCUMENT_DB_NAME = 'sevapoint_demo_documents';
const DOCUMENT_STORE_NAME = 'application_documents';

const openDocumentDatabase = () => new Promise((resolve, reject) => {
  if (!('indexedDB' in window)) {
    reject(new Error('This browser does not support local document storage.'));
    return;
  }
  const request = indexedDB.open(DOCUMENT_DB_NAME, 1);
  request.onupgradeneeded = () => {
    const database = request.result;
    if (!database.objectStoreNames.contains(DOCUMENT_STORE_NAME)) {
      database.createObjectStore(DOCUMENT_STORE_NAME, { keyPath: 'id' });
    }
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error || new Error('Could not open local document storage.'));
});

const saveApplicationDocuments = async (applicationId, files) => {
  if (!files.length) return [];
  const database = await openDocumentDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DOCUMENT_STORE_NAME, 'readwrite');
    const store = transaction.objectStore(DOCUMENT_STORE_NAME);
    const metadata = files.map((file, index) => {
      const id = `${applicationId}-DOC-${index + 1}`;
      store.put({ id, applicationId, fileName: file.name, fileType: file.type || 'application/octet-stream', fileSize: file.size, blob: file });
      return { id, name: file.name, type: file.type || 'application/octet-stream', size: file.size };
    });
    transaction.oncomplete = () => { database.close(); resolve(metadata); };
    transaction.onerror = () => { database.close(); reject(transaction.error || new Error('Could not save the selected documents.')); };
    transaction.onabort = () => { database.close(); reject(transaction.error || new Error('Document storage was interrupted.')); };
  });
};

const getStoredApplicationDocument = async (documentId) => {
  const database = await openDocumentDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DOCUMENT_STORE_NAME, 'readonly');
    const request = transaction.objectStore(DOCUMENT_STORE_NAME).get(documentId);
    request.onsuccess = () => { database.close(); resolve(request.result || null); };
    request.onerror = () => { database.close(); reject(request.error || new Error('Could not retrieve this document.')); };
  });
};

const services = [
  {
    icon: FileText,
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
const tools = [
  { icon: ScanLine, title: 'Image Resizer', text: 'Prepare photos and signatures for online forms.', action: 'Try tool', key: 'resize' },
  { icon: FileImage, title: 'Image to PDF', text: 'Combine image files into a shareable PDF.', action: 'Try tool', key: 'pdf' },
  { icon: FileText, title: 'Typing Test', text: 'Practise English and Marathi typing and improve your speed.', action: 'Start typing test', key: 'typing' },
  { icon: Calculator, title: 'Calculators', text: 'Quick age, GST and everyday calculations.', action: 'Open tools', key: 'calc' },
];
const notices = [
  { title: 'IBPS RRB Recruitment 2026', type: 'Recruitment', date: '27 Sep 2026', posts: 'Demo listing', status: 'Verify notice' },
  { title: 'Bank of Baroda Recruitment 2026', type: 'Banking', date: '01 Oct 2026', posts: 'Demo listing', status: 'Verify notice' },
  { title: 'SSC CHSL Recruitment 2026', type: 'Examination', date: '07 Oct 2026', posts: 'Demo listing', status: 'Verify notice' },
  { title: 'RRB Paramedical Recruitment 2026', type: 'Recruitment', date: '14 Oct 2026', posts: 'Demo listing', status: 'Verify notice' },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickContactOpen, setQuickContactOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [query, setQuery] = useState('');
  const [activeTool, setActiveTool] = useState(null);
  const [noticeFilter, setNoticeFilter] = useState('All updates');
  const [formSent, setFormSent] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imageWidth, setImageWidth] = useState('300');
  const [imageHeight, setImageHeight] = useState('300');
  const [calcAmount, setCalcAmount] = useState('1000');
  const [calcRate, setCalcRate] = useState('18');
  const [calcYears, setCalcYears] = useState('2');
  const [authMode, setAuthMode] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sevapoint_current_user') || 'null'); }
    catch { return null; }
  });
  const [authMessage, setAuthMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [activeApplicationService, setActiveApplicationService] = useState(null);
  const [pendingService, setPendingService] = useState(null);
  const [applicationMessage, setApplicationMessage] = useState('');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [accountMessage, setAccountMessage] = useState('');
  const [showPasswordSettings, setShowPasswordSettings] = useState(false);
  const [adminSection, setAdminSection] = useState('overview');
  const [adminMessage, setAdminMessage] = useState('');
  const [downloadingDocument, setDownloadingDocument] = useState('');
  const [serviceCatalog, setServiceCatalog] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sevapoint_service_catalog') || 'null');
      if (Array.isArray(saved) && saved.length) {
        return saved.map(item => ({ ...item, icon: services.find(base => base.title === item.title)?.icon || FileText }));
      }
    } catch { /* use built-in catalogue */ }
    return services;
  });
  const [applications, setApplications] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sevapoint_demo_applications') || '[]'); }
    catch { return []; }
  });
  const [profile, setProfile] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('sevapoint_current_user') || 'null');
      const key = getProfileStorageKey(savedUser?.email);
      return JSON.parse(localStorage.getItem(key) || localStorage.getItem('sevapoint_demo_profile') || '{}');
    } catch { return {}; }
  });
const filteredServices = serviceCatalog.filter(s =>
  `${s.title} ${s.text} ${s.tag} ${s.items.join(' ')}`
    .toLowerCase()
    .includes(query.toLowerCase())
);
  const filteredNotices = notices.filter(n => noticeFilter === 'All updates' || n.type === noticeFilter);

  useEffect(() => {
    const serializableCatalogue = serviceCatalog.map(({ icon, ...item }) => item);
    localStorage.setItem('sevapoint_service_catalog', JSON.stringify(serializableCatalogue));
  }, [serviceCatalog]);

  const handleRegister = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fullName = String(form.get('fullName') || '').trim();
    const mobile = String(form.get('mobile') || '').trim();
    const email = String(form.get('email') || '').trim().toLowerCase();
    const password = String(form.get('password') || '');
    const confirmPassword = String(form.get('confirmPassword') || '');

    if (password !== confirmPassword) {
      setAuthMessage('Passwords do not match. Please try again.');
      return;
    }
    const users = JSON.parse(localStorage.getItem('sevapoint_demo_users') || '[]');
    if (users.some(user => user.email === email)) {
      setAuthMessage('An account with this email already exists. Please log in.');
      return;
    }
    const newUser = { fullName, mobile, email, password };
    localStorage.setItem('sevapoint_demo_users', JSON.stringify([...users, newUser]));
    const publicUser = { fullName, mobile, email };
    localStorage.setItem('sevapoint_current_user', JSON.stringify(publicUser));
    setCurrentUser(publicUser);
    setProfile((previous) => ({ ...previous, fullName, mobile, email }));
    localStorage.setItem(getProfileStorageKey(email), JSON.stringify({ ...profile, fullName, mobile, email }));
    setAuthMessage('');
    setShowPassword(false);
    setAuthMode(null);
    if (pendingService) { setActiveApplicationService(pendingService); setPendingService(null); setDashboardOpen(false); }
    else setDashboardOpen(true);
  };

  const handleLogin = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim().toLowerCase();
    const password = String(form.get('password') || '');
    if (authMode === 'admin') {
      if (email === 'admin@sevapoint.in' && password === 'Admin@123') {
        const adminUser = { fullName: 'SevaPoint Administrator', email, role: 'admin' };
        localStorage.setItem('sevapoint_current_user', JSON.stringify(adminUser));
        setCurrentUser(adminUser);
        setAuthMessage('');
        setShowPassword(false);
        setAuthMode(null);
        setDashboardOpen(true);
        setAdminSection('overview');
      } else {
        setAuthMessage('Invalid admin credentials. Use the demo credentials shown below.');
      }
      return;
    }
    const users = JSON.parse(localStorage.getItem('sevapoint_demo_users') || '[]');
    const matchedUser = users.find(user => user.email === email && user.password === password);
    if (!matchedUser) {
      setAuthMessage('Email or password is incorrect. If you are new, create an account first.');
      return;
    }
    const publicUser = { fullName: matchedUser.fullName, mobile: matchedUser.mobile, email: matchedUser.email };
    localStorage.setItem('sevapoint_current_user', JSON.stringify(publicUser));
    setCurrentUser(publicUser);
    let savedProfile = {};
    try { savedProfile = JSON.parse(localStorage.getItem(getProfileStorageKey(publicUser.email)) || '{}'); } catch { savedProfile = {}; }
    const nextProfile = { ...savedProfile, fullName: publicUser.fullName, mobile: publicUser.mobile, email: publicUser.email };
    setProfile(nextProfile);
    localStorage.setItem(getProfileStorageKey(publicUser.email), JSON.stringify(nextProfile));
    setAuthMessage('');
    setShowPassword(false);
    setAuthMode(null);
    if (pendingService) { setActiveApplicationService(pendingService); setPendingService(null); setDashboardOpen(false); }
    else setDashboardOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('sevapoint_current_user');
    setCurrentUser(null);
    setDashboardOpen(false);
    setProfileMessage('');
    setProfile({});
    setPendingService(null);
    setActiveApplicationService(null);
    setAdminSection('overview');
  };

  const saveProfile = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nextProfile = Object.fromEntries(form.entries());
    setProfile(nextProfile);
    localStorage.setItem(getProfileStorageKey(currentUser.email), JSON.stringify(nextProfile));
    const nextUser = { fullName: nextProfile.fullName, mobile: nextProfile.mobile, email: currentUser.email };
    setCurrentUser(nextUser);
    localStorage.setItem('sevapoint_current_user', JSON.stringify(nextUser));
    const users = JSON.parse(localStorage.getItem('sevapoint_demo_users') || '[]');
    const updatedUsers = users.map(user => user.email === currentUser.email ? { ...user, fullName: nextUser.fullName, mobile: nextUser.mobile } : user);
    localStorage.setItem('sevapoint_demo_users', JSON.stringify(updatedUsers));
    setProfileMessage('Your profile has been saved in this browser.');
  };

  const changeDemoPassword = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get('currentPassword') || '');
    const newPassword = String(form.get('newPassword') || '');
    const confirmNewPassword = String(form.get('confirmNewPassword') || '');
    const users = JSON.parse(localStorage.getItem('sevapoint_demo_users') || '[]');
    const userIndex = users.findIndex(user => user.email === currentUser.email);
    if (userIndex < 0 || users[userIndex].password !== currentPassword) {
      setAccountMessage('Your current password is incorrect.');
      return;
    }
    if (newPassword.length < 6) {
      setAccountMessage('Your new password must contain at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setAccountMessage('The new passwords do not match.');
      return;
    }
    users[userIndex] = { ...users[userIndex], password: newPassword };
    localStorage.setItem('sevapoint_demo_users', JSON.stringify(users));
    event.currentTarget.reset();
    setAccountMessage('Demo password updated in this browser.');
  };

  const updateApplicationStatus = (applicationId, nextStatus) => {
    const updated = applications.map(item => item.id === applicationId && item.email === currentUser.email ? { ...item, status: nextStatus } : item);
    setApplications(updated);
    localStorage.setItem('sevapoint_demo_applications', JSON.stringify(updated));
    setSelectedApplication(null);
  };

  const updateAdminApplication = (event, applicationId) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const status = String(form.get('status') || 'Under review');
    const adminRemarks = String(form.get('adminRemarks') || '').trim();
    const updated = applications.map(item => item.id === applicationId
      ? { ...item, status, adminRemarks, updatedAt: new Date().toLocaleString('en-IN') }
      : item);
    setApplications(updated);
    localStorage.setItem('sevapoint_demo_applications', JSON.stringify(updated));
    setAdminMessage(`Application ${applicationId} has been updated.`);
  };

  const downloadApplicationDocument = async (documentInfo) => {
    if (!documentInfo?.id) return;
    setDownloadingDocument(documentInfo.id);
    setAdminMessage('');
    try {
      const storedDocument = await getStoredApplicationDocument(documentInfo.id);
      if (!storedDocument?.blob) throw new Error('The file data is not available in this browser. This may be an older application submitted before document storage was added.');
      const downloadUrl = URL.createObjectURL(storedDocument.blob);
      const anchor = document.createElement('a');
      anchor.href = downloadUrl;
      anchor.download = storedDocument.fileName || documentInfo.name || 'application-document';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      setAdminMessage(`${anchor.download} downloaded successfully.`);
    } catch (error) {
      setAdminMessage(error.message || 'Unable to download this document.');
    } finally {
      setDownloadingDocument('');
    }
  };

  const addServiceToCategory = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const categoryTitle = String(form.get('categoryTitle') || '');
    const serviceName = String(form.get('serviceName') || '').trim();
    if (!serviceName) return;
    const category = serviceCatalog.find(item => item.title === categoryTitle);
    if (!category) { setAdminMessage('Please select a valid service category.'); return; }
    if (category.items.some(item => item.toLowerCase() === serviceName.toLowerCase())) {
      setAdminMessage('This service already exists in the selected category.');
      return;
    }
    setServiceCatalog(previous => previous.map(item => item.title === categoryTitle
      ? { ...item, items: [...item.items, serviceName] }
      : item));
    setAdminMessage(`${serviceName} was added to ${categoryTitle}.`);
    event.currentTarget.reset();
  };

  const addServiceCategory = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('newCategoryTitle') || '').trim();
    const text = String(form.get('newCategoryDescription') || '').trim();
    const firstService = String(form.get('firstCategoryService') || '').trim();
    const tag = String(form.get('newCategoryTag') || 'Custom').trim();
    if (!title || !text || !firstService) return;
    if (serviceCatalog.some(item => item.title.toLowerCase() === title.toLowerCase())) {
      setAdminMessage('A category with this name already exists.');
      return;
    }
    setServiceCatalog(previous => [...previous, { icon: FileText, title, text, tag, items: [firstService] }]);
    setAdminMessage(`The ${title} category has been created.`);
    event.currentTarget.reset();
  };

  const removeServiceFromCategory = (categoryTitle, serviceName) => {
    setServiceCatalog(previous => previous.map(item => item.title === categoryTitle
      ? { ...item, items: item.items.filter(service => service !== serviceName) }
      : item));
    setAdminMessage(`${serviceName} was removed from the catalogue.`);
  };

  const removeServiceCategory = (categoryTitle) => {
    setServiceCatalog(previous => previous.filter(item => item.title !== categoryTitle));
    setAdminMessage(`${categoryTitle} category was removed.`);
  };

  const startApplication = (serviceName) => {
    setApplicationMessage('');
    if (!currentUser) {
      setPendingService(serviceName);
      setAuthMessage('Please log in or create an account to continue with this application.');
      setAuthMode('login');
      return;
    }
    setActiveApplicationService(serviceName);
    setDashboardOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitApplication = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const files = Array.from(form.getAll('documents')).filter(file => file && file.name);
    if (files.length > 5) {
      setApplicationMessage('Please select no more than 5 documents per application.');
      return;
    }
    const maxFileSize = 10 * 1024 * 1024;
    const oversizedFile = files.find(file => file.size > maxFileSize);
    if (oversizedFile) {
      setApplicationMessage(`${oversizedFile.name} is larger than the 10 MB limit. Please choose a smaller file.`);
      return;
    }
    const invalidFile = files.find(file => { const extension = file.name.split('.').pop()?.toLowerCase(); return !['pdf', 'jpg', 'jpeg', 'png'].includes(extension) || (file.type && !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)); });
    if (invalidFile) {
      setApplicationMessage(`${invalidFile.name} is not a supported file. Please upload PDF, JPG or PNG files only.`);
      return;
    }
    const applicationId = `SP-${Date.now().toString().slice(-8)}`;
    try {
      const storedDocuments = await saveApplicationDocuments(applicationId, files);
      const record = {
        id: applicationId,
        service: activeApplicationService,
        applicantName: String(form.get('applicantName') || ''),
        mobile: String(form.get('mobile') || ''),
        email: String(form.get('email') || ''),
        address: String(form.get('address') || ''),
        notes: String(form.get('notes') || ''),
        documents: storedDocuments,
        documentNames: files.map(file => file.name),
        status: 'Submitted',
        submittedAt: new Date().toLocaleString('en-IN'),
        submittedAtISO: new Date().toISOString()
      };
      const next = [record, ...applications];
      setApplications(next);
      localStorage.setItem('sevapoint_demo_applications', JSON.stringify(next));
      setApplicationMessage(`Demo application ${record.id} has been recorded with ${files.length} document(s) stored in this browser.`);
      formElement.reset();
    } catch (error) {
      setApplicationMessage(error.message || 'The application could not be saved. Please try again.');
    }
  };

  const openTool = (key) => {
    if (key === 'typing') {
      window.open('https://www.typingbuddy.com/', '_blank', 'noopener,noreferrer');
      return;
    }
    setActiveTool(key);
  };
  const closeModal = () => { setActiveTool(null); setImageFile(null); };

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const processSection = document.querySelector('.process-section');
    let revealObserver;
    if (processSection && 'IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            processSection.classList.add('is-visible');
            revealObserver.unobserve(processSection);
          }
        });
      }, { threshold: 0.18 });
      revealObserver.observe(processSection);
    } else if (processSection) {
      processSection.classList.add('is-visible');
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      revealObserver?.disconnect();
    };
  }, []);

  if (authMode) {
    return (
      <div className="auth-page">
        <div className="auth-topbar">
          <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setAuthMode(null); setAuthMessage(''); setPendingService(null); setShowPassword(false); }}>
            <span className="brand-mark"><Sparkles size={20}/></span>
            <span>Seva<span>Point</span><small> DIGITAL SERVICE CENTRE</small></span>
          </a>
          <button className="auth-back" type="button" onClick={() => { setAuthMode(null); setAuthMessage(''); setPendingService(null); setShowPassword(false); }}>
            <ArrowRight size={15}/> Back to website
          </button>
        </div>
        <div className="auth-layout">
          <section className="auth-welcome">
            <div className="auth-welcome-badge"><ShieldCheck size={15}/> YOUR DIGITAL SERVICE COMPANION</div>
            <h1>{authMode === 'register' ? <>Get started with<br/><span>SevaPoint.</span></> : authMode === 'admin' ? <>Manage services<br/><span>with SevaPoint.</span></> : <>Welcome back<br/><span>to SevaPoint.</span></>}</h1>
            <p>Keep your service journey organised. Create your account to prepare for applications, save your basic details and access your services in one place.</p>
            <div className="auth-benefits">
              <div><CheckCircle2 size={17}/><span>Explore services and application assistance</span></div>
              <div><CheckCircle2 size={17}/><span>Save your basic details for future forms</span></div>
              <div><CheckCircle2 size={17}/><span>Keep track of your service requests</span></div>
            </div>
            <div className="auth-help-card"><MessageCircle size={18}/><span><strong>Need help?</strong><small>Visit or contact the SevaPoint service centre.</small></span></div>
          </section>
          <section className="auth-card">
            <div className="auth-card-mark"><UserRound size={21}/></div>
            <div className="eyebrow">{authMode === 'register' ? 'CREATE YOUR ACCOUNT' : authMode === 'admin' ? 'ADMINISTRATOR ACCESS' : 'CUSTOMER ACCOUNT'}</div>
            <h2>{authMode === 'register' ? 'Create an account' : authMode === 'admin' ? 'Admin sign in' : 'Sign in to continue'}</h2>
            <p className="auth-card-intro">{authMode === 'register' ? 'A few details to get your SevaPoint account ready.' : authMode === 'admin' ? 'Sign in to manage customer requests and the service catalogue.' : 'Enter your account details to continue.'}</p>
            {authMode === 'admin' && <div className="admin-demo-credentials"><strong>Demo administrator access</strong><span>Email: admin@sevapoint.in</span><span>Password: Admin@123</span><small>Demonstration credentials only. Replace with secure server-side admin authentication before launch.</small></div>}
            {pendingService && <div className="auth-redirect-note"><FileCheck2 size={16}/><span>After signing in, you’ll continue to <strong>{pendingService}</strong>.</span></div>}
            <form className="auth-form" onSubmit={authMode === 'register' ? handleRegister : handleLogin}>
              {authMode === 'register' && <>
                <label>Full name<input name="fullName" type="text" autoComplete="name" placeholder="Enter your full name" required minLength="2"/></label>
                <label>Mobile number<input name="mobile" type="tel" autoComplete="tel" inputMode="numeric" pattern="[0-9+() -]{10,}" placeholder="Enter mobile number" required/></label>
              </>}
              <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></label>
              <label>Password<span className="auth-password-wrap"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} placeholder="Enter your password" required minLength="6"/><button type="button" className="auth-password-toggle" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>
              {authMode === 'register' && <label>Confirm password<span className="auth-password-wrap"><input name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter your password" required minLength="6"/></span></label>}
              {authMode === 'login' && <button className="auth-forgot" type="button" onClick={() => setAuthMessage('Password recovery is not enabled in this demo. Please contact SevaPoint for account assistance.')}>Forgot password?</button>}
              {authMessage && <div className="auth-error" role="alert">{authMessage}</div>}
              <button className="button button-primary auth-submit" type="submit">
                {authMode === 'register' ? 'Create account' : 'Login to account'} <ArrowRight size={16}/>
              </button>
            </form>
            {authMode !== 'admin' ? <div className="auth-switch">
              {authMode === 'register' ? 'Already have an account?' : 'New to SevaPoint?'}
              <button type="button" onClick={() => { setAuthMessage(''); setShowPassword(false); setAuthMode(authMode === 'register' ? 'login' : 'register'); }}>
                {authMode === 'register' ? 'Log in' : 'Create account'}
              </button>
            </div> : <div className="auth-switch">Customer account? <button type="button" onClick={() => { setAuthMessage(''); setAuthMode('login'); }}>Customer login</button></div>}
            <p className="auth-demo-note">Demo mode: account and administrator access are simulated in this browser. This is not secure production authentication. Do not use real passwords or sensitive customer information.</p>
          </section>
        </div>
        <div className="auth-footer">© {new Date().getFullYear()} SevaPoint Digital Service Centre</div>
      </div>
    );
  }

  if (currentUser && activeApplicationService) {
    const requiredDocuments = getRequiredDocuments(activeApplicationService);
    return (
      <div className="portal-page">
        <header className="portal-header">
          <a className="brand" href="#" onClick={(e) => { e.preventDefault(); setActiveApplicationService(null); setDashboardOpen(true); }}>
            <span className="brand-mark"><Sparkles size={20}/></span><span>Seva<span>Point</span><small> SERVICE APPLICATION</small></span>
          </a>
          <div className="portal-header-actions"><span className="portal-user-label"><UserRound size={16}/> {currentUser.fullName}</span><button className="button button-outline" type="button" onClick={() => { setActiveApplicationService(null); setDashboardOpen(true); }}>My Account</button><button className="button button-dark" type="button" onClick={() => setShowLogoutConfirm(true)}>Log out</button></div>
        </header>
        <main className="portal-main application-main">
          <button className="application-back" type="button" onClick={() => { setActiveApplicationService(null); setDashboardOpen(false); requestAnimationFrame(() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth', block: 'start' })); }}>← Back to services</button>
          <div className="application-heading"><div><div className="eyebrow">SERVICE APPLICATION</div><h1>{activeApplicationService}</h1><p>Review the checklist, confirm your details and submit a demo service request.</p></div><span className="application-step-badge"><FileCheck2 size={17}/> Application form</span></div>
          <div className="application-layout">
            <aside className="requirements-card">
              <div className="requirements-title"><span><FileCheck2 size={19}/></span><div><h2>Required documents</h2><p>Keep these documents ready before proceeding.</p></div></div>
              <ul>{requiredDocuments.map((doc, index) => <li key={doc}><span>{String(index + 1).padStart(2, '0')}</span>{doc}</li>)}</ul>
              <div className="requirements-note"><ShieldCheck size={16}/><p>This is a general guidance checklist. Exact requirements, formats, eligibility and fees can change by department and applicant category. Confirm the latest official requirements with SevaPoint before submitting.</p></div>
            </aside>
            <section className="application-form-card">
              <div className="application-form-heading"><div className="eyebrow">YOUR DETAILS</div><h2>Applicant information</h2><p>We have filled in details from your profile where available. You can edit them for this request.</p></div>
              <form className="portal-profile-form" onSubmit={submitApplication}>
                <label className="portal-field">Applicant full name<input name="applicantName" defaultValue={profile.fullName || currentUser.fullName || ''} required/></label>
                <label className="portal-field">Mobile number<input name="mobile" type="tel" defaultValue={profile.mobile || currentUser.mobile || ''} required/></label>
                <label className="portal-field">Email address<input name="email" type="email" defaultValue={profile.email || currentUser.email || ''}/></label>
                <label className="portal-field portal-field-wide">Current address<textarea name="address" rows="2" defaultValue={profile.address || ''} placeholder="Enter your current address"/></label>
                <label className="portal-field portal-field-wide">Upload supporting documents<input className="application-file-input" name="documents" type="file" multiple accept=".pdf,.jpg,.jpeg,.png"/><small className="application-field-hint">PDF, JPG or PNG · Maximum 5 files, 10 MB each. Demo files are stored locally in this browser and can be downloaded from the Admin Portal on this same browser/device.</small></label>
                <label className="portal-field portal-field-wide">Additional information (optional)<textarea name="notes" rows="3" placeholder="Any details SevaPoint should know about this request"/></label>
                <label className="application-consent portal-field-wide"><input type="checkbox" required/> I confirm that the information entered above is accurate to the best of my knowledge.</label>
                {applicationMessage && <div className="application-success portal-field-wide" role="status"><CheckCircle2 size={17}/>{applicationMessage}</div>}
                <div className="portal-form-actions"><p>Submitting creates a demo request only. It does not submit a government application.</p><button className="button button-primary" type="submit">Submit service request <ArrowRight size={16}/></button></div>
              </form>
            </section>
          </div>
          <div className="portal-demo-warning"><ShieldCheck size={18}/><p><strong>Privacy notice:</strong> This frontend demo stores selected files locally in this browser only; it does not upload them to a secure server. Do not select or enter Aadhaar, PAN, bank or other sensitive personal documents. Real applications require secure authentication, encrypted transfer, controlled document storage and admin review.</p></div>
        </main>
        {showLogoutConfirm && <div className="portal-modal-backdrop" role="presentation"><section className="portal-modal logout-modal" role="alertdialog" aria-modal="true" aria-labelledby="application-logout-title"><div className="eyebrow">END SESSION</div><h2 id="application-logout-title">Log out of SevaPoint?</h2><p>Your saved profile and demo application history will remain in this browser.</p><div className="portal-modal-actions"><button type="button" className="button button-outline" onClick={()=>setShowLogoutConfirm(false)}>Stay logged in</button><button type="button" className="button button-dark" onClick={()=>{setShowLogoutConfirm(false);handleLogout();}}>Yes, log out</button></div></section></div>}
        <footer className="portal-footer">© {new Date().getFullYear()} SevaPoint Digital Service Centre</footer>
      </div>
    );
  }

  if (currentUser?.role === 'admin' && dashboardOpen) {
    const totalCustomers = (() => { try { return JSON.parse(localStorage.getItem('sevapoint_demo_users') || '[]').length; } catch { return 0; } })();
    const pendingApplications = applications.filter(item => !['Completed', 'Cancelled'].includes(item.status));
    const adminCustomers = (() => {
      try { return JSON.parse(localStorage.getItem('sevapoint_demo_users') || '[]').map(user => {
        let savedProfile = {}; try { savedProfile = JSON.parse(localStorage.getItem(getProfileStorageKey(user.email)) || '{}'); } catch { savedProfile = {}; }
        return { ...user, ...savedProfile };
      }); } catch { return []; }
    })();
    const adminNav = [ ['overview','Overview'], ['applications','Applications'], ['customers','Customers'], ['services','Services'] ];
    return (
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <a className="brand admin-brand" href="#admin" onClick={event => event.preventDefault()}><span className="brand-mark"><Sparkles size={20}/></span><span>Seva<span>Point</span><small> ADMIN CONSOLE</small></span></a>
          <div className="admin-sidebar-label">WORKSPACE</div>
          <nav className="admin-nav" aria-label="Admin navigation">
            {adminNav.map(([key,label]) => <button key={key} type="button" className={adminSection === key ? 'active' : ''} onClick={() => { setAdminSection(key); setAdminMessage(''); }}>
              {key === 'overview' ? <Landmark size={17}/> : key === 'applications' ? <FileCheck2 size={17}/> : key === 'customers' ? <UserRound size={17}/> : <BriefcaseBusiness size={17}/>} {label}
              {key === 'applications' && <span>{applications.length}</span>}
            </button>)}
          </nav>
          <div className="admin-sidebar-bottom"><div className="admin-user-chip"><span className="admin-avatar">SP</span><span><strong>Administrator</strong><small>Demo access</small></span></div><button type="button" className="admin-logout" onClick={() => setShowLogoutConfirm(true)}>Log out <ArrowUpRight size={15}/></button></div>
        </aside>
        <main className="admin-main">
          <header className="admin-topbar"><div><span className="eyebrow">SEVAPOINT MANAGEMENT</span><h1>{adminSection === 'overview' ? 'Overview' : adminSection === 'applications' ? 'Application requests' : adminSection === 'customers' ? 'Customer directory' : 'Service catalogue'}</h1></div><div className="admin-topbar-right"><span className="admin-live"><i/> Demo workspace</span><span className="admin-top-avatar">SP</span></div></header>
          {adminMessage && <div className="admin-feedback" role="status"><CheckCircle2 size={16}/>{adminMessage}<button type="button" onClick={() => setAdminMessage('')} aria-label="Dismiss message">×</button></div>}
          {adminSection === 'overview' && <>
            <section className="admin-welcome-panel"><div><span className="admin-welcome-kicker">GOOD TO SEE YOU</span><h2>Welcome to your workspace.</h2><p>Manage customer service requests and keep the SevaPoint service catalogue up to date.</p></div><div className="admin-welcome-art"><ShieldCheck size={42}/></div></section>
            <div className="admin-stat-grid">
              <article><span>Total applications</span><strong>{applications.length}</strong><small>All customer requests</small></article>
              <article><span>Awaiting action</span><strong>{pendingApplications.length}</strong><small>Requests not yet completed</small></article>
              <article><span>Registered customers</span><strong>{totalCustomers}</strong><small>Demo customer accounts</small></article>
              <article><span>Service categories</span><strong>{serviceCatalog.length}</strong><small>Published catalogue groups</small></article>
            </div>
            <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">LATEST ACTIVITY</span><h2>Recent applications</h2></div><button type="button" className="admin-text-button" onClick={() => setAdminSection('applications')}>View all <ArrowRight size={15}/></button></div>
              {applications.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Reference</th><th>Customer</th><th>Service</th><th>Submitted</th><th>Status</th></tr></thead><tbody>{applications.slice(0,5).map(item => <tr key={item.id}><td><strong>{item.id}</strong></td><td>{item.applicantName || item.email}<small>{item.email}</small></td><td>{item.service}</td><td>{item.submittedAt || '—'}</td><td><span className={`application-status status-${String(item.status).toLowerCase().replaceAll(' ','-')}`}>{item.status}</span></td></tr>)}</tbody></table></div> : <div className="admin-empty"><FileCheck2 size={24}/><strong>No applications received yet</strong><p>Customer requests will appear here after they submit a service application.</p></div>}
            </section>
          </>}
          {adminSection === 'applications' && <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">CUSTOMER REQUESTS</span><h2>Review and update applications</h2><p>Check customer details, selected document filenames and update request progress.</p></div><span className="admin-count-pill">{applications.length} total</span></div>
            {applications.length ? <div className="admin-application-list">{applications.map(item => <article className="admin-application-card" key={item.id}><div className="admin-application-head"><div><span className="admin-reference">{item.id}</span><h3>{item.service}</h3><p>{item.applicantName || 'Applicant'} · {item.email} · {item.mobile || 'No mobile'}</p></div><span className={`application-status status-${String(item.status).toLowerCase().replaceAll(' ','-')}`}>{item.status}</span></div><div className="admin-application-meta"><span><small>Submitted</small><strong>{item.submittedAt || '—'}</strong></span><span><small>Selected files</small><strong>{item.documentNames?.length ? item.documentNames.join(', ') : 'No filenames recorded'}</strong></span><span><small>Address</small><strong>{item.address || 'Not provided'}</strong></span><span><small>Customer notes</small><strong>{item.notes || 'None'}</strong></span></div><section className="admin-document-panel"><div className="admin-document-heading"><div><strong>Customer documents</strong><small>Download the files attached to this application.</small></div><span>{item.documents?.length || item.documentNames?.length || 0} file(s)</span></div>{item.documents?.length ? <div className="admin-document-list">{item.documents.map(file => <div className="admin-document-row" key={file.id}><span className="admin-document-icon"><FileText size={16}/></span><div className="admin-document-info"><strong>{file.name}</strong><small>{file.type || 'File'} · {file.size ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Size unavailable'}</small></div><button type="button" className="admin-download-button" onClick={() => downloadApplicationDocument(file)} disabled={downloadingDocument === file.id}><Download size={15}/>{downloadingDocument === file.id ? 'Downloading…' : 'Download'}</button></div>)}</div> : item.documentNames?.length ? <div className="admin-legacy-files">{item.documentNames.map(name => <span key={name}><FileText size={14}/>{name}</span>)}<small>Only filenames were saved for this older demo application. The original files cannot be downloaded.</small></div> : <p className="admin-no-documents">No documents were attached to this application.</p>}</section><form className="admin-review-form" onSubmit={event => updateAdminApplication(event,item.id)}><label>Status<select name="status" defaultValue={item.status}><option>Submitted</option><option>Under review</option><option>Information required</option><option>In progress</option><option>Completed</option><option>Cancelled</option></select></label><label className="admin-remarks-field">Admin remarks<textarea name="adminRemarks" rows="2" defaultValue={item.adminRemarks || ''} placeholder="Add an update or request missing information..."/></label><button className="button button-primary" type="submit">Save update <ArrowRight size={15}/></button></form>{item.adminRemarks && <div className="admin-existing-remark"><strong>Latest admin remark:</strong> {item.adminRemarks}{item.updatedAt ? <small>Updated {item.updatedAt}</small> : null}</div>}</article>)}</div> : <div className="admin-empty"><FileCheck2 size={24}/><strong>No applications to review</strong><p>Submitted customer requests will be listed here.</p></div>}
          </section>}
          {adminSection === 'customers' && <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">REGISTERED ACCOUNTS</span><h2>Customer directory</h2><p>Review demo customer account details and their submitted request counts.</p></div><span className="admin-count-pill">{adminCustomers.length} customers</span></div>
            {adminCustomers.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Contact</th><th>Location</th><th>Applications</th></tr></thead><tbody>{adminCustomers.map(customer => { const customerApps = applications.filter(item => item.email === customer.email); return <tr key={customer.email}><td><strong>{customer.fullName || 'Unnamed customer'}</strong><small>{customer.email}</small></td><td>{customer.mobile || '—'}</td><td>{[customer.city,customer.district,customer.state].filter(Boolean).join(', ') || 'Not added'}</td><td><strong>{customerApps.length}</strong><small>{customerApps.filter(item => !['Completed','Cancelled'].includes(item.status)).length} active request(s)</small></td></tr>; })}</tbody></table></div> : <div className="admin-empty"><UserRound size={24}/><strong>No registered customers yet</strong><p>Customer accounts created through the public registration page will appear here.</p></div>}
          </section>}
          {adminSection === 'services' && <>
            <section className="admin-panel admin-service-intro"><div className="admin-panel-heading"><div><span className="eyebrow">MANAGE PUBLIC CATALOGUE</span><h2>Add and organise services</h2><p>New services added here become visible in the public Services section and can be selected by customers.</p></div><span className="admin-count-pill">{serviceCatalog.reduce((sum,group)=>sum+group.items.length,0)} services</span></div>
              <div className="admin-service-forms">
                <form className="admin-form-card" onSubmit={addServiceToCategory}><h3>Add service to an existing category</h3><label>Choose category<select name="categoryTitle" required defaultValue=""><option value="" disabled>Select category</option>{serviceCatalog.map(group => <option key={group.title} value={group.title}>{group.title}</option>)}</select></label><label>New service name<input name="serviceName" placeholder="e.g. Residence Certificate Assistance" required maxLength="90"/></label><button type="submit" className="button button-primary">Add service <ArrowRight size={15}/></button></form>
                <form className="admin-form-card" onSubmit={addServiceCategory}><h3>Create a new category</h3><label>Category name<input name="newCategoryTitle" placeholder="e.g. Business Services" required maxLength="60"/></label><label>Short description<input name="newCategoryDescription" placeholder="Describe the services in this category" required maxLength="140"/></label><label>First service name<input name="firstCategoryService" placeholder="e.g. Business registration assistance" required maxLength="90"/></label><label>Category label<input name="newCategoryTag" placeholder="e.g. Business" maxLength="24"/></label><button type="submit" className="button button-outline">Create category <ArrowRight size={15}/></button></form>
              </div>
            </section>
            <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">CURRENT SERVICES</span><h2>Published service categories</h2></div></div><div className="admin-category-list">{serviceCatalog.map(group => <article className="admin-category-card" key={group.title}><div className="admin-category-head"><div><strong>{group.title}</strong><small>{group.text}</small></div><button type="button" className="admin-remove-category" onClick={() => { if (window.confirm(`Remove the ${group.title} category from the public catalogue?`)) removeServiceCategory(group.title); }}>Remove category</button></div><div className="admin-service-chips">{group.items.map(item => <span key={item}>{item}<button type="button" aria-label={`Remove ${item}`} onClick={() => { if (window.confirm(`Remove ${item} from the service catalogue?`)) removeServiceFromCategory(group.title,item); }}>×</button></span>)}{!group.items.length && <small>No services in this category yet.</small>}</div></article>)}</div></section>
          </>}
          <div className="admin-demo-warning"><ShieldCheck size={17}/><p><strong>Demo administration:</strong> Changes are stored in this browser only. Demo documents are stored in this browser using IndexedDB and can be downloaded by the admin on this same browser/device. They are not uploaded to a server or shared across devices. Do not use real customer data until secure authentication, database access, audit logging and protected file storage are implemented.</p></div>
        </main>
        {showLogoutConfirm && <div className="portal-modal-backdrop"><section className="portal-modal logout-modal" role="alertdialog" aria-modal="true"><div className="eyebrow">END SESSION</div><h2>Log out of admin?</h2><p>You'll return to the public SevaPoint website.</p><div className="portal-modal-actions"><button type="button" className="button button-outline" onClick={() => setShowLogoutConfirm(false)}>Stay logged in</button><button type="button" className="button button-dark" onClick={() => { setShowLogoutConfirm(false); handleLogout(); }}>Yes, log out</button></div></section></div>}
      </div>
    );
  }

  if (currentUser && dashboardOpen) {
    const myApplications = applications.filter(item => item.email === currentUser.email);
    const profileFields = [
      ['fullName', 'Full name', 'text', 'Enter your full name'],
      ['mobile', 'Mobile number', 'tel', 'Enter mobile number'],
      ['email', 'Email address', 'email', 'Enter email address'],
      ['fatherName', "Father's / guardian's name", 'text', 'Enter parent or guardian name'],
      ['dateOfBirth', 'Date of birth', 'date', ''],
      ['gender', 'Gender', 'select', 'Select gender'],
      ['address', 'Full address', 'textarea', 'House no., street, area'],
      ['city', 'City / town', 'text', 'Enter city or town'],
      ['district', 'District', 'text', 'Enter district'],
      ['state', 'State', 'text', 'Enter state'],
      ['pincode', 'PIN code', 'text', 'Enter PIN code'],
      ['education', 'Education', 'text', 'Highest education'],
      ['occupation', 'Occupation', 'text', 'Enter occupation']
    ];
    const completionFields = ['fullName','mobile','email','fatherName','dateOfBirth','gender','address','city','district','state','pincode','education','occupation'];
    const completedProfileFields = completionFields.filter(field => String(profile[field] || '').trim()).length;
    const profileCompletion = Math.round((completedProfileFields / completionFields.length) * 100);
    const submittedCount = myApplications.length;
    const inProgressCount = myApplications.filter(item => ['Under review','Information required','In progress'].includes(item.status)).length;
    const completedCount = myApplications.filter(item => item.status === 'Completed').length;
    const timelineSteps = ['Submitted','Under review','Information required','In progress','Completed'];
    const getTimelineIndex = (status) => status === 'Cancelled' ? -1 : Math.max(0, timelineSteps.indexOf(status));
    return (
      <div className="portal-page">
        <header className="portal-header">
          <a className="brand" href="#" onClick={(e) => { e.preventDefault(); setDashboardOpen(false); }}>
            <span className="brand-mark"><Sparkles size={20}/></span><span>Seva<span>Point</span><small> CUSTOMER PORTAL</small></span>
          </a>
          <div className="portal-header-actions"><span className="portal-user-label"><UserRound size={16}/> {currentUser.fullName}</span><button className="button button-outline" type="button" onClick={() => setDashboardOpen(false)}>Visit website</button><button className="button button-dark" type="button" onClick={() => setShowLogoutConfirm(true)}>Log out</button></div>
        </header>
        <main className="portal-main">
          <div className="portal-welcome"><div><div className="eyebrow">CUSTOMER DASHBOARD</div><h1>Hello, {currentUser.fullName?.split(' ')[0] || 'there'} <span>👋</span></h1><p>Manage your personal details and keep your SevaPoint service journey organised.</p></div><div className="portal-status"><ShieldCheck size={18}/><span><strong>Account active</strong><small>Demo customer account</small></span></div></div>
          <div className="portal-metric-grid">
            <article className="portal-metric-card"><span>Total requests</span><strong>{submittedCount}</strong><small>All service applications</small></article>
            <article className="portal-metric-card"><span>In progress</span><strong>{inProgressCount}</strong><small>Requests being processed</small></article>
            <article className="portal-metric-card"><span>Completed</span><strong>{completedCount}</strong><small>Successfully completed</small></article>
            <article className="portal-metric-card"><span>Profile completion</span><strong>{profileCompletion}%</strong><small>{completedProfileFields} of {completionFields.length} details added</small></article>
          </div>
          <div className="portal-summary-grid">
            <article className="portal-summary-card"><span className="portal-summary-icon"><UserRound size={19}/></span><strong>My Profile</strong><p>Keep your common personal details updated for future applications.</p><a href="#profile-form">Edit profile <ArrowRight size={14}/></a><div className="profile-progress"><span style={{width:`${profileCompletion}%`}}/></div></article>
            <article className="portal-summary-card"><span className="portal-summary-icon"><FileText size={19}/></span><strong>Browse Services</strong><p>Explore available services and understand what documents may be needed.</p><button type="button" onClick={() => setDashboardOpen(false)}>Explore services <ArrowRight size={14}/></button></article>
            <article className="portal-summary-card"><span className="portal-summary-icon"><FileCheck2 size={19}/></span><strong>My Applications</strong><p>View request details, check progress and manage eligible pending requests.</p><a href="#my-applications">View applications <ArrowRight size={14}/></a></article>
          </div>
          <section className="portal-profile-section" id="profile-form">
            <div className="portal-section-heading"><div><div className="eyebrow">PERSONAL INFORMATION</div><h2>My profile</h2><p>Enter your basic details once. Matching information can be pre-filled in service forms later.</p></div><span className="portal-private-note"><ShieldCheck size={15}/> Demo data stays in this browser</span></div>
            <form className="portal-profile-form" onSubmit={saveProfile}>
              {profileFields.map(([name, label, type, placeholder]) => (
                <label className={type === 'textarea' ? 'portal-field portal-field-wide' : 'portal-field'} key={name}>{label}
                  {type === 'select' ? <select name={name} defaultValue={profile[name] || ''}><option value="">Select gender</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select> : type === 'textarea' ? <textarea name={name} rows="3" defaultValue={profile[name] || ''} placeholder={placeholder}/> : <input name={name} type={type} defaultValue={profile[name] || ''} placeholder={placeholder} required={['fullName','mobile','email'].includes(name)} readOnly={name === 'email'} aria-readonly={name === 'email'}/>}
                </label>
              ))}
              {profileMessage && <div className="portal-save-message" role="status"><CheckCircle2 size={16}/>{profileMessage}</div>}
              <div className="portal-form-actions"><p>Required: full name, mobile number and email address.</p><button className="button button-primary" type="submit">Save profile <ArrowRight size={16}/></button></div>
            </form>
          </section>
          <section className="portal-profile-section applications-history" id="my-applications">
            <div className="portal-section-heading"><div><div className="eyebrow">REQUEST HISTORY</div><h2>My applications</h2><p>Track the demo service requests submitted from this account.</p></div><span className="application-count">{myApplications.length} request{myApplications.length === 1 ? '' : 's'}</span></div>
            {myApplications.length ? <div className="application-history-list">{myApplications.map(item => <article className="application-history-item application-history-expanded" key={item.id}><div className="application-history-top"><div className="application-history-icon"><FileText size={18}/></div><div className="application-history-details"><strong>{item.service}</strong><span>{item.id} · {item.submittedAt}</span><small>{item.documentNames?.length ? `${item.documentNames.length} file name(s) selected` : 'No files selected'}</small></div><span className={`application-status status-${String(item.status).toLowerCase().replaceAll(' ','-')}`}>{item.status}</span></div><div className="application-tracking"><div className="tracking-line"><span style={{width:`${item.status === 'Cancelled' ? 0 : (getTimelineIndex(item.status)+1)/timelineSteps.length*100}%`}}/></div>{timelineSteps.map((step,index)=><div className={`tracking-step ${getTimelineIndex(item.status)>=index ? 'is-reached' : ''}`} key={step}><i /><span>{step}</span></div>)}</div><div className="application-item-actions"><button type="button" onClick={()=>setSelectedApplication(item)}>View details <ArrowRight size={14}/></button>{['Submitted','Submitted (Demo)','Pending'].includes(item.status) && <button type="button" className="cancel-request" onClick={()=>updateApplicationStatus(item.id,'Cancelled')}>Cancel request</button>}</div></article>)}</div> : <div className="applications-empty"><FileCheck2 size={24}/><strong>No applications yet</strong><p>Choose a service from the website and start your first request.</p><button type="button" className="text-link" onClick={() => setDashboardOpen(false)}>Browse services <ArrowRight size={15}/></button></div>}
          </section>
          <section className="portal-profile-section account-settings-section" id="account-settings">
            <div className="portal-section-heading"><div><div className="eyebrow">ACCOUNT SECURITY</div><h2>Account settings</h2><p>Manage your demo account access on this device.</p></div><button type="button" className="button button-outline" onClick={()=>{setShowPasswordSettings(value=>!value);setAccountMessage('');}}>{showPasswordSettings ? 'Close password form' : 'Change password'}</button></div>
            {showPasswordSettings && <form className="portal-profile-form password-change-form" onSubmit={changeDemoPassword}>
              <label className="portal-field">Current password<input type="password" name="currentPassword" autoComplete="current-password" required/></label>
              <label className="portal-field">New password<input type="password" name="newPassword" autoComplete="new-password" minLength="6" required/></label>
              <label className="portal-field">Confirm new password<input type="password" name="confirmNewPassword" autoComplete="new-password" minLength="6" required/></label>
              {accountMessage && <div className="portal-save-message" role="status">{accountMessage}</div>}
              <div className="portal-form-actions"><p>Demo only: password is stored in browser localStorage and is not secure.</p><button className="button button-primary" type="submit">Update password</button></div>
            </form>}
            {!showPasswordSettings && <p className="account-settings-hint">For this demonstration, password changes update the local demo account only. Production accounts need secure server-side password hashing and recovery.</p>}
          </section>
          <div className="portal-demo-warning"><ShieldCheck size={18}/><p><strong>Demo portal notice:</strong> Profile details are stored in browser localStorage for demonstration only. Do not enter Aadhaar numbers, PAN details, bank information, passwords or sensitive documents. Secure backend storage and authentication are required before real customer use.</p></div>
        </main>
        {selectedApplication && <div className="portal-modal-backdrop" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)setSelectedApplication(null);}}><section className="portal-modal" role="dialog" aria-modal="true" aria-labelledby="application-detail-title"><button className="portal-modal-close" type="button" onClick={()=>setSelectedApplication(null)} aria-label="Close details">×</button><div className="eyebrow">APPLICATION DETAILS</div><h2 id="application-detail-title">{selectedApplication.service}</h2><p className="modal-reference">Reference: {selectedApplication.id}</p><div className="application-detail-grid"><div><small>Applicant</small><strong>{selectedApplication.applicantName || '—'}</strong></div><div><small>Mobile</small><strong>{selectedApplication.mobile || '—'}</strong></div><div><small>Submitted</small><strong>{selectedApplication.submittedAt || '—'}</strong></div><div><small>Status</small><strong>{selectedApplication.status}</strong></div></div><div className="application-detail-block"><strong>Address</strong><p>{selectedApplication.address || 'No address provided.'}</p></div><div className="application-detail-block"><strong>Selected document filenames</strong><p>{selectedApplication.documentNames?.length ? selectedApplication.documentNames.join(', ') : 'No files selected.'}</p></div><div className="application-detail-block"><strong>Additional information</strong><p>{selectedApplication.notes || 'No additional information.'}</p></div>{selectedApplication.adminRemarks && <div className="application-detail-block admin-customer-remark"><strong>Update from SevaPoint</strong><p>{selectedApplication.adminRemarks}</p></div>}<div className="portal-modal-actions"><button type="button" className="button button-outline" onClick={()=>setSelectedApplication(null)}>Close</button>{['Submitted','Submitted (Demo)','Pending'].includes(selectedApplication.status) && <button type="button" className="button button-dark" onClick={()=>updateApplicationStatus(selectedApplication.id,'Cancelled')}>Cancel request</button>}</div></section></div>}
        {showLogoutConfirm && <div className="portal-modal-backdrop" role="presentation"><section className="portal-modal logout-modal" role="alertdialog" aria-modal="true" aria-labelledby="logout-title"><div className="eyebrow">END SESSION</div><h2 id="logout-title">Log out of SevaPoint?</h2><p>Your saved profile and demo application history will remain in this browser.</p><div className="portal-modal-actions"><button type="button" className="button button-outline" onClick={()=>setShowLogoutConfirm(false)}>Stay logged in</button><button type="button" className="button button-dark" onClick={()=>{setShowLogoutConfirm(false);handleLogout();}}>Yes, log out</button></div></section></div>}
        <footer className="portal-footer">© {new Date().getFullYear()} SevaPoint Digital Service Centre</footer>
      </div>
    );
  }

  return (
    <div className="site-shell">
      <div className="top-strip">
        <div className="container top-inner"><span><span className="live-dot" /> Your neighbourhood digital service desk</span><span className="top-hours"><Clock3 size={13}/> Mon–Sat · 9:00 AM–8:00 PM <span className="top-sep">|</span> Sunday by appointment</span></div>
      </div>
      <header className="header">
        <div className="container nav-wrap">
          <a className="brand" href="#home" aria-label="SevaPoint home"><span className="brand-mark"><Sparkles size={20}/></span><span>Seva<span>Point</span><small> DIGITAL SERVICE CENTRE</small></span></a>
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X/> : <Menu/>}</button>
          <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
            <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
            <a href="#updates" onClick={() => setMenuOpen(false)}>Jobs & Forms</a>
            <a href="#tools" onClick={() => setMenuOpen(false)}>Digital Tools</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
            <button type="button" className="admin-nav-link" onClick={() => { setMenuOpen(false); setAuthMessage(''); setAuthMode('admin'); }}>Admin Portal</button>
          </nav>
          <button type="button" className="button button-dark nav-cta account-cta"
            onClick={() => currentUser ? setDashboardOpen(true) : (setAuthMessage(''), setAuthMode('login'))}>
            {currentUser ? 'My Account' : 'User Login'} <UserRound size={16}/>
          </button>
        </div>
      </header>

      <main>
        <section className="hero section" id="home">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-icon"><Zap size={14}/></span> Fast, friendly & local digital assistance</div>
              <h1>Your online work,<br/><span>made simpler.</span></h1>
              <p className="hero-lead">From government forms to document services, get practical help with everyday digital work — all in one convenient place.</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#services">Explore services <ArrowRight size={17}/></a>
                <a className="button button-outline" href="#contact"><MessageCircle size={16}/> Contact the centre</a>
              </div>
              <div className="trust-row">
                <div className="trust-icon"><ShieldCheck size={18}/></div>
                <div><strong>Guidance you can count on</strong><span>Clear steps. Document support. Local assistance.</span></div>
              </div>
            </div>
            <div className="hero-visual">
              <div className="service-desk">
                <div className="desk-heading">
                  <div><span className="desk-kicker">SEVAPOINT SERVICE DESK</span><h3>What can we help<br/>you with today?</h3></div>
                  <div className="desk-mark"><FileCheck2 size={22}/></div>
                </div>
                <div className="desk-search"><Search size={16}/><span>Find a service or application</span></div>
                <div className="desk-list">
                  <a href="#services" className="desk-row"><span className="desk-row-icon"><FileText size={17}/></span><span><strong>Government applications</strong><small>Forms, schemes & certificates</small></span><ArrowUpRight size={16}/></a>
                  <a href="#updates" className="desk-row"><span className="desk-row-icon amber"><BriefcaseBusiness size={17}/></span><span><strong>Jobs & examination forms</strong><small>Recruitment and application support</small></span><ArrowUpRight size={16}/></a>
                  <a href="#services" className="desk-row"><span className="desk-row-icon blue"><ScanLine size={17}/></span><span><strong>Document services</strong><small>Print, scan, photo & PDF</small></span><ArrowUpRight size={16}/></a>
                </div>
                <div className="desk-footer"><span className="desk-live"></span><span>Local assistance, in person</span><span className="desk-hours"><Clock3 size={13}/> Mon–Sat</span></div>
              </div>
              <div className="hero-note"><span className="note-star"><ShieldCheck size={19}/></span><div><strong>Clear help, without the guesswork.</strong><span>Confirm requirements before you apply.</span></div></div>
            </div>
          </div>
          <div className="container hero-bottom"><span>ASSISTANCE FOR</span><div>Individuals <i/> Students <i/> Job seekers <i/> Families <i/> Local businesses</div><a href="#services">Find your service <ArrowRight size={14}/></a></div>
        </section>

       <section className="section services-section" id="services">
  <div className="container">

    <div className="section-heading heading-row">
      <div>
        <div className="eyebrow">WHAT WE CAN HELP WITH</div>
        <h2>
          Services for your<br className="desktop-break" />
          everyday needs.
        </h2>
      </div>

      <div className="heading-side">
        <p>
          Explore our service categories and find the assistance you need.
          From government applications to everyday digital work, we make
          the next step easier.
        </p>
        <a className="text-link" href="#contact">
          Ask about a service <ArrowRight size={16} />
        </a>
      </div>
    </div>

    <div className="service-controls">
      <div className="search-box">
        <Search size={17} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search PAN, certificates, jobs..."
          aria-label="Search services"
        />
      </div>

      <span>{filteredServices.length} categories found</span>
    </div>

    <div className="service-grid">
      {filteredServices.map((s, i) => {
        const Icon = s.icon;

        return (
          <article className="service-card" key={s.title}>

            <div className={`service-icon icon-${i % 4}`}>
              <Icon size={22} />
            </div>

            <div className="service-tag">{s.tag}</div>

            <h3>{s.title}</h3>

            <p>{s.text}</p>

            <div className="service-items">
              {s.items.map(item => (
                <button type="button" className="service-item-apply" key={item} onClick={() => startApplication(item)}>
                  <CheckCircle2 size={13} />
                  <span>{item}</span><ArrowUpRight size={13} className="service-item-arrow"/>
                </button>
              ))}
            </div>

            <button type="button" className="card-link service-apply-all" onClick={() => startApplication(s.items[0])}>
              Start an application <ArrowUpRight size={15} />
            </button>

          </article>
        );
      })}
    </div>

    {filteredServices.length === 0 && (
      <div className="empty-state">
        No services match your search. Try PAN, scholarship, certificate
        or another keyword.
      </div>
    )}

    <div className="service-footnote">
      <ShieldCheck size={16} />
      <span>
        Services and eligibility depend on the relevant department.
        We provide application assistance, not government approval
        or guaranteed outcomes.
      </span>
    </div>

  </div>
</section>

        <section className="updates-section section" id="updates">
          <div className="container updates-layout">
            <div className="updates-main">
              <div className="eyebrow">STAY INFORMED</div><h2>Latest jobs &<br/>form updates.</h2>
              <p className="section-intro">A convenient place to keep an eye on recruitment, exams and application notices. Always confirm dates on the official website before applying.</p>
              <div className="filter-row">{['All updates','Recruitment','Banking','Examination'].map(f => <button key={f} onClick={() => setNoticeFilter(f)} className={noticeFilter === f ? 'filter-chip active' : 'filter-chip'}>{f}</button>)}</div>
              <div className="notice-list">{filteredNotices.map((n, i) => <article className="notice-item" key={n.title}><div className="notice-number">0{i+1}</div><div className="notice-info"><span>{n.type}</span><h3>{n.title}</h3><p>{n.posts} · Demonstration content</p></div><div className="notice-date"><span>{n.date}</span><small>{n.status}</small></div><a className="notice-arrow" href="#contact" aria-label={`Ask about ${n.title}`}><ArrowUpRight size={19}/></a></article>)}</div>
              <div className="notice-disclaimer"><span>!</span> Demo listings only — dates, vacancies and links must be verified from official notifications before publication.</div>
            </div>
            <aside className="updates-aside">
              <div className="aside-art"><div className="calendar-page"><div className="calendar-head"></div><div className="calendar-ring ring-left"></div><div className="calendar-ring ring-right"></div><div className="calendar-grid">{Array.from({length:21},(_,i)=><i key={i} className={i===10?'marked':''}/>)}</div></div><div className="aside-star">✳</div><div className="aside-orbit"></div></div>
              <div className="aside-content"><div className="eyebrow">NEED A HAND?</div><h3>Not sure where<br/>to begin?</h3><p>Tell us what you’re applying for. We’ll help you understand the next steps and documents to check.</p><a className="button button-dark" href="#contact">Get application help <ArrowRight size={16}/></a><div className="aside-small"><ShieldCheck size={15}/> Verify important details with official sources.</div></div>
            </aside>
          </div>
        </section>

        <section className="section tools-section" id="tools">
          <div className="container">
            <div className="section-heading heading-row"><div><div className="eyebrow">USEFUL, EVERYDAY UTILITIES</div><h2>Small tools. Less hassle.</h2></div><div className="heading-side"><p>Quick utilities for common document and digital tasks. Some tools are available in this demo; others are marked as coming soon.</p></div></div>
            <div className="tools-grid">{tools.map((t,i)=>{const Icon=t.icon;return <article className="tool-card" key={t.key}><div className={`tool-icon tool-${i}`}><Icon size={22}/></div><div className="tool-number">0{i+1}</div><h3>{t.title}</h3><p>{t.text}</p><button className="text-link" onClick={()=>openTool(t.key)}>{t.action} <ArrowUpRight size={15}/></button></article>})}</div>
          </div>
        </section>

        <section className="section process-section" id="process">
          <div className="container process-layout">
            <div className="process-intro"><div className="eyebrow">A SIMPLE PROCESS</div><h2>One step at<br/>a time.</h2><p>We make the process feel more manageable by helping you understand what comes next.</p><a className="text-link" href="#contact">Speak with our team <ArrowRight size={16}/></a></div>
            <div className="process-steps">
              <article className="process-step"><span>01</span><div><h3>Choose a service</h3><p>Tell us which form, document or digital task you need help with.</p></div><FileText size={21}/></article>
              <article className="process-step"><span>02</span><div><h3>Confirm requirements</h3><p>Check eligibility, fees, deadlines and the documents required.</p></div><MessageCircle size={21}/></article>
              <article className="process-step"><span>03</span><div><h3>Prepare your documents</h3><p>Bring the relevant documents using the process agreed with the centre.</p></div><ScanLine size={21}/></article>
              <article className="process-step"><span>04</span><div><h3>Get assistance</h3><p>Receive support with the agreed application or digital service.</p></div><CheckCircle2 size={21}/></article>
            </div>
          </div>
        </section>

        <section className="section about-band" id="about">
          <div className="container about-inner"><div className="about-symbol"><Sparkles size={30}/></div><div><div className="eyebrow">LOCAL SUPPORT, HUMAN APPROACH</div><h2>Digital services should feel<br/>a little less complicated.</h2></div><p>SevaPoint is designed to be a helpful local starting point for online applications, document services and everyday digital work. We’ll keep the guidance clear and the next step simple.</p></div>
        </section>

        <section className="section contact-section" id="contact">
          <div className="container contact-layout">
            <div className="contact-copy"><div className="eyebrow">LET’S GET YOU STARTED</div><h2>What do you<br/>need help with?</h2><p>Send an enquiry or contact the centre directly. We’ll help you figure out the next step.</p><div className="contact-details"><div><span className="contact-icon"><MapPin size={18}/></span><div><strong>Visit the centre</strong><p>[Add full shop address]</p></div></div><div><span className="contact-icon"><MessageCircle size={18}/></span><div><strong>Call or WhatsApp</strong><p>[Add business phone number]</p></div></div><div><span className="contact-icon"><Clock3 size={18}/></span><div><strong>Opening hours</strong><p>Mon–Sat · 9:00 AM–8:00 PM <em>(confirm with owner)</em></p></div></div></div></div>
            <form className="contact-form" onSubmit={e=>{e.preventDefault();setFormSent(true)}}><div className="form-top"><div><span>CONTACT FORM</span><h3>Tell us what you need.</h3></div><div className="form-asterisk">✳</div></div><div className="form-grid"><label>Your name<input required placeholder="Enter your name"/></label><label>Phone number<input required type="tel" pattern="[0-9+() -]{7,}" placeholder="Enter phone number"/></label><label className="full-field">Service you’re interested in<select defaultValue=""><option value="" disabled>Select a service</option>{serviceCatalog.map(s => (
  <optgroup key={s.title} label={s.title}>
    <option value={s.title}>{s.title} — General enquiry</option>
    {s.items.map(item => (
      <option key={item} value={item}>{item}</option>
    ))}
  </optgroup>
))}<option>Other enquiry</option></select></label><label className="full-field">A little more detail<textarea rows="3" placeholder="Tell us briefly what you need help with..."/></label></div><button className="button button-primary submit-button" type="submit">Send enquiry <ArrowRight size={16}/></button><p className="form-note"><ShieldCheck size={14}/> Demo form only. It will not send or store your details until a backend is connected.</p>{formSent&&<div className="form-success"><CheckCircle2 size={17}/> Demo submitted successfully. Connect a backend to receive enquiries.</div>}</form>
          </div>
        </section>
      </main>

      <footer className="footer"><div className="container"><div className="footer-main"><div className="footer-brand"><a className="brand brand-footer" href="#home"><span className="brand-mark"><Sparkles size={20}/></span><span>Seva<span>Point</span><small> DIGITAL SERVICE CENTRE</small></span></a><p>Your local starting point for online applications, document services and everyday digital work.</p><div className="footer-pill"><span/> Local service. Clear guidance.</div></div><div className="footer-links"><h4>EXPLORE</h4><a href="#services">Services</a><a href="#updates">Jobs & Forms</a><a href="#tools">Digital Tools</a><a href="#about">About us</a></div><div className="footer-links"><h4>GET IN TOUCH</h4><a href="#contact">Contact the centre</a><a href="#contact">Opening hours</a><a href="#contact">Get directions</a><a href="#contact">Send an enquiry</a><button type="button" className="footer-admin-link" onClick={() => { setAuthMessage(''); setAuthMode('admin'); }}>Admin Portal</button></div><div className="footer-contact"><h4>VISIT OR CALL</h4><p><MapPin size={15}/> [Add shop address]</p><p><MessageCircle size={15}/> [Add phone / WhatsApp]</p><p><Clock3 size={15}/> Mon–Sat · 9 AM–8 PM</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} SevaPoint Digital Service Centre. All rights reserved.</span><span>Privacy policy · Terms <i/> Built to make digital tasks simpler.</span></div></div></footer>

      <div className="floating-contact">
        {quickContactOpen && (
          <div className="quick-contact-panel">
            <div className="quick-contact-heading">
              <div><span className="eyebrow">NEED A HAND?</span><h3>Let’s make it simple.</h3></div>
              <button type="button" className="quick-contact-close" onClick={() => setQuickContactOpen(false)} aria-label="Close contact options"><X size={17} /></button>
            </div>
            <a href="#contact" className="quick-contact-option" onClick={() => setQuickContactOpen(false)}>
              <span className="quick-contact-icon"><MessageCircle size={18} /></span>
              <span><strong>Send an enquiry</strong><small>Tell us what you need help with</small></span><ArrowUpRight size={16} />
            </a>
            <a href="https://maps.app.goo.gl/t2mykrakkvPhw8Ad7" target="_blank" rel="noopener noreferrer" className="quick-contact-option">
              <span className="quick-contact-icon"><MapPin size={18} /></span>
              <span><strong>Get directions</strong><small>Find our centre in Amravati</small></span><ArrowUpRight size={16} />
            </a>
          </div>
        )}
        <button type="button" className={`floating-contact-button ${quickContactOpen ? 'is-open' : ''}`} onClick={() => setQuickContactOpen(open => !open)} aria-expanded={quickContactOpen} aria-label={quickContactOpen ? 'Close contact options' : 'Open contact options'}>
          {quickContactOpen ? <X size={22} /> : <MessageCircle size={22} />}<span>{quickContactOpen ? 'Close' : 'Need help?'}</span>
        </button>
      </div>
      {showBackToTop && <button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Scroll to top"><ArrowUp size={19} /></button>}

      {activeTool && <div className="modal-backdrop" role="presentation" onClick={closeModal}><div className="tool-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={closeModal} aria-label="Close tool"><X size={20}/></button>
        {activeTool==='resize' && <><div className="modal-icon"><ScanLine size={22}/></div><div className="eyebrow">DIGITAL TOOL</div><h2 id="modal-title">Image resizer</h2><p>Resize an image in your browser. Choose dimensions and download the resized copy.</p><label className="upload-zone"><FileImage size={25}/><strong>{imageFile?.name || 'Choose an image'}</strong><span>PNG, JPG or WEBP</span><input type="file" accept="image/*" onChange={e=>setImageFile(e.target.files?.[0]||null)}/></label><div className="dimension-row"><label>Width (px)<input type="number" min="1" max="5000" value={imageWidth} onChange={e=>setImageWidth(e.target.value)}/></label><label>Height (px)<input type="number" min="1" max="5000" value={imageHeight} onChange={e=>setImageHeight(e.target.value)}/></label></div><button className="button button-primary full-button" disabled={!imageFile} onClick={()=>resizeAndDownload(imageFile,imageWidth,imageHeight)}>Resize & download <ArrowRight size={16}/></button></>}
        {activeTool==='pdf' && <><div className="modal-icon"><FileImage size={22}/></div><div className="eyebrow">DIGITAL TOOL</div><h2 id="modal-title">Image to PDF</h2><p>Select image files to create a PDF in your browser. Your selected images are not uploaded to a server.</p><label className="upload-zone"><FileImage size={25}/><strong>{imageFile?.name || 'Choose an image'}</strong><span>Choose a JPG or PNG image</span><input type="file" accept="image/*" onChange={e=>setImageFile(e.target.files?.[0]||null)}/></label><button className="button button-primary full-button" disabled={!imageFile} onClick={()=>imageToPdf(imageFile)}>Create PDF <ArrowRight size={16}/></button><p className="form-note">This lightweight demo supports one image per PDF. Multi-page support can be added later.</p></>}
        {activeTool==='calc' && <><div className="modal-icon"><Calculator size={22}/></div><div className="eyebrow">DIGITAL TOOL</div><h2 id="modal-title">GST calculator</h2><p>Estimate GST on an amount. Confirm the applicable rate for your transaction.</p><div className="dimension-row"><label>Amount (₹)<input type="number" min="0" value={calcAmount} onChange={e=>setCalcAmount(e.target.value)}/></label><label>GST rate<select value={calcRate} onChange={e=>setCalcRate(e.target.value)}><option value="5">5%</option><option value="12">12%</option><option value="18">18%</option><option value="28">28%</option></select></label></div><div className="calc-result"><span>GST amount</span><strong>₹{(Math.max(0,Number(calcAmount)||0)*(Number(calcRate)||0)/100).toFixed(2)}</strong><span>Total with GST</span><strong>₹{(Math.max(0,Number(calcAmount)||0)*(1+(Number(calcRate)||0)/100)).toFixed(2)}</strong></div></>}
        {activeTool==='typing' && <><div className="modal-icon"><FileText size={22}/></div><div className="eyebrow">COMING SOON</div><h2 id="modal-title">Typing practice</h2><p>Marathi and English typing practice is planned for a future update. For now, contact the centre to ask about available typing services.</p><a className="button button-primary full-button" href="#contact" onClick={closeModal}>Ask the centre <ArrowRight size={16}/></a></>}
      </div></div>}
    </div>
  );
}

function getRequiredDocuments(serviceName) {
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

function resizeAndDownload(file,w,h) {
  if(!file || !(Number(w)>0) || !(Number(h)>0)) return;
  const url=URL.createObjectURL(file), img=new Image();
  img.onload=()=>{const c=document.createElement('canvas');c.width=Number(w);c.height=Number(h);const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);c.toBlob(blob=>{if(blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sevapoint-resized.png';a.click();URL.revokeObjectURL(a.href);}URL.revokeObjectURL(url);},'image/png');};
  img.onerror=()=>URL.revokeObjectURL(url);img.src=url;
}
function imageToPdf(file) {
  if(!file) return;
  const url=URL.createObjectURL(file), img=new Image();
  img.onload=()=>{const ratio=img.width/img.height;const pageW=595.28,pageH=841.89;let w=pageW-72,h=w/ratio;if(h>pageH-72){h=pageH-72;w=h*ratio;}const x=(pageW-w)/2,y=(pageH-h)/2;const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;canvas.getContext('2d').drawImage(img,0,0);const jpeg=canvas.toDataURL('image/jpeg',0.92).split(',')[1];const bytes=Uint8Array.from(atob(jpeg),c=>c.charCodeAt(0));const pdf=makePdf(bytes,img.width,img.height,pageW,pageH,x,y,w,h);const blob=new Blob([pdf],{type:'application/pdf'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sevapoint-image.pdf';a.click();URL.revokeObjectURL(a.href);URL.revokeObjectURL(url);};
  img.onerror=()=>URL.revokeObjectURL(url);img.src=url;
}
function makePdf(jpeg,imgW,imgH,pageW,pageH,x,y,w,h){
  const enc=s=>new TextEncoder().encode(s), chunks=[], offsets=[];let length=0;
  const add=b=>{chunks.push(b);length+=b.length;};const obj=(n,body)=>{offsets[n]=length;add(enc(`${n} 0 obj\n${body}\nendobj\n`));};
  add(enc('%PDF-1.4\n'));
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pageW+' '+pageH+'] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  offsets[4]=length;add(enc(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`));add(jpeg);add(enc('\nendstream\nendobj\n'));
  const stream=`q ${w} 0 0 ${h} ${x} ${y} cm /Im0 Do Q`;obj(5,`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  const xref=length;add(enc('xref\n0 6\n0000000000 65535 f \n'));for(let i=1;i<=5;i++)add(enc(String(offsets[i]).padStart(10,'0')+' 00000 n \n'));add(enc(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`));
  return new Blob(chunks);
}

createRoot(document.getElementById('root')).render(<App/>);