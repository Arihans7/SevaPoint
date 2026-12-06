// SevaPoint design preview: page content and interactions. Standalone: no Firebase, nothing is saved or sent.
{
  const categories = [
    { title: 'Government Forms & Applications', short: 'Government forms', text: 'Online government applications, registrations and renewals.', services: ['Online government forms', 'Government registrations', 'Application submissions', 'Application corrections', 'Scheme applications', 'Online document applications'] },
    { title: 'Identity & ID Services', short: 'Identity', text: 'Assistance with identity documents and related applications.', services: ['PAN Card application', 'PAN Card correction', 'Aadhaar-related assistance', 'Voter ID application', 'Passport application assistance', 'Identity document updates'] },
    { title: 'Certificates & Documents', short: 'Certificates', text: 'Application assistance for important personal and government certificates.', services: ['Income Certificate', 'Caste Certificate', 'Non-Creamy Layer Certificate', 'Domicile Certificate', 'Nationality Certificate', 'Birth Certificate', 'Death Certificate', 'Other government certificates'] },
    { title: 'Jobs & Recruitment', short: 'Jobs', text: 'Recruitment applications, competitive exams and job-related forms.', services: ['SSC recruitment forms', 'Railway recruitment forms', 'Banking recruitment forms', 'MPSC applications', 'UPSC applications', 'Admit card downloads', 'Exam registrations', 'Government job applications'] },
    { title: 'Education & Scholarships', short: 'Education', text: 'Student applications, admissions, scholarships and examination services.', services: ['Scholarship applications', 'College admission forms', 'University examination forms', 'Student registrations', 'Education scheme applications', 'Online result assistance'] },
    { title: 'Government Schemes & Farmer Services', short: 'Schemes', text: 'Assistance with government welfare schemes and farmer-related applications.', services: ['Government welfare schemes', 'Farmer registrations', 'Agriculture scheme applications', 'Farmer document assistance', 'PM-KISAN application assistance', 'Scheme status checking'] },
    { title: 'Banking & Financial Services', short: 'Banking', text: 'Digital assistance with common banking and financial applications.', services: ['Bank account application assistance', 'Banking form assistance', 'Loan application assistance', 'Insurance application assistance', 'Financial scheme applications', 'Online payment assistance'] },
    { title: 'Health & Medical Services', short: 'Health', text: 'Assistance with health scheme applications and medical-related registrations.', services: ['Ayushman Bharat card assistance', 'Health scheme applications', 'Health card assistance', 'Medical registration assistance', 'Health benefit scheme applications'] },
    { title: 'Transport & Utility Services', short: 'Transport', text: 'Assistance with transport documents and everyday utility applications.', services: ['Driving licence application assistance', 'Learner licence assistance', 'Vehicle-related applications', 'Electricity bill payment assistance', 'Gas-related online services', 'Railway online booking assistance'] },
    { title: 'Printing, Scanning & Digital Services', short: 'Printing', text: 'Everyday document, printing and digital file services.', services: ['Black and white printing', 'Colour printing', 'Photocopying', 'Document scanning', 'Lamination', 'Passport-size photographs', 'Photo and signature resizing', 'Image to PDF conversion', 'PDF editing assistance'] },
  ];

  const popular = [
    { name: 'PAN Card application', cat: 'Identity', text: 'New PAN card applications filled and submitted on the official portal.', docs: ['Proof of identity', 'Proof of address', 'Proof of date of birth', 'Recent photograph and signature, if asked'] },
    { name: 'Income Certificate', cat: 'Certificates', text: 'Income certificates for scholarships, schemes and admissions.', docs: ['Identity proof', 'Address proof', 'Income evidence or declaration', 'Recent photograph, if required'] },
    { name: 'Caste Certificate', cat: 'Certificates', text: 'Caste certificate applications with the right supporting records.', docs: ['Identity proof', 'Address or residence proof', 'Family caste records, as applicable', 'School records, if required'] },
    { name: 'Aadhaar-related assistance', cat: 'Identity', text: 'Help with Aadhaar updates, downloads and appointment booking.', docs: ['Details of the update you need', 'Proof for the specific update', 'Registered mobile, if applicable'] },
    { name: 'Scholarship applications', cat: 'Education', text: 'State and central scholarship forms, filled before the last date.', docs: ['Student ID and admission details', 'Last exam marksheet', 'Fee receipt, if applicable', 'Bank proof and income or category certificate'] },
    { name: 'Passport-size photographs', cat: 'Printing', text: 'Photos taken at the centre and printed or resized for online forms.', docs: ['Nothing to bring', 'Tell us the size the form asks for', 'Ready in a few minutes'] },
  ];

  const notices = [
    { title: 'IBPS RRB Recruitment 2026', type: 'Banking', date: '2026-09-27', note: 'Online application form' },
    { title: 'Bank of Baroda Recruitment 2026', type: 'Banking', date: '2026-10-01', note: 'Online application form' },
    { title: 'SSC CHSL Recruitment 2026', type: 'Examination', date: '2026-10-07', note: 'Online application form' },
    { title: 'RRB Paramedical Recruitment 2026', type: 'Recruitment', date: '2026-10-14', note: 'Online application form' },
  ];

  const faqs = [
    ['Is SevaPoint a government office?', 'No. SevaPoint is a private digital service centre. We help you fill and submit online applications and prepare documents. Approval, rejection and official timelines are decided only by the concerned government department.'],
    ['What kind of services do you help with?', 'Government forms and certificates, identity documents (PAN, voter ID and similar), recruitment and exam forms, scholarships, scheme registrations, and everyday work such as printing, scanning, photos and PDF conversion.'],
    ['Do I have to visit the centre?', 'Not always. Registered customers can start an application online and upload documents. Some services still need you to visit, for example for a signature, biometrics or original document verification. We will tell you if a visit is needed.'],
    ['How do I apply for a service online?', 'Choose a service, read the required documents and charges, log in or create an account, fill in the form, upload your documents and submit. You will receive a reference number to track your application.'],
    ['How can I check the status of my application?', 'Log in and open My Account. Each application shows its reference number, current status and any message from SevaPoint.'],
    ['How long does an application take?', 'Each service shows an estimated processing time. Many services depend on the government office, so the final time can be longer than our estimate.'],
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v) => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = categories.flatMap((c, ci) => c.services.map(name => ({ name, ci, cat: c.short })));

  // Toast for links that only work on the live site
  const toast = $('#toast');
  let toastTimer;
  const showToast = (text) => { toast.textContent = text; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600); };
  document.addEventListener('click', e => { const t = e.target.closest('[data-preview]'); if (t) { e.preventDefault(); showToast(t.dataset.preview); } });

  // Mobile menu
  const nav = $('#nav'); const menuBtn = $('#menu-btn');
  menuBtn.addEventListener('click', () => { const open = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', open); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); } });

  // Popular services
  $('#slips').innerHTML = popular.map((p, i) => `
    <article class="slip">
      <div class="slip-top"><span class="slip-cat">${esc(p.cat)}</span><span class="slip-no">Form ${String(i + 1).padStart(2, '0')}</span></div>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.text)}</p>
      <ul class="slip-docs" aria-label="What to bring">${p.docs.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
      <div class="slip-foot"><span>Charges confirmed at the centre</span><button type="button" data-ask="${esc(p.name)}">Ask about this</button></div>
    </article>`).join('');

  // Category tabs and panel
  const tabs = $('#tabs'); const list = $('#svc-list'); const filter = $('#filter');
  let current = 0; let highlight = '';
  tabs.innerHTML = categories.map((c, i) => `<button class="tab" role="tab" id="tab-${i}" aria-controls="panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(c.title)}<span>${c.services.length}</span></button>`).join('');
  const renderPanel = () => {
    const c = categories[current];
    $('#panel').setAttribute('aria-labelledby', `tab-${current}`);
    $('#panel-title').textContent = c.title;
    $('#panel-desc').textContent = c.text;
    const needle = filter.value.trim().toLowerCase();
    const items = c.services.filter(s => !needle || s.toLowerCase().includes(needle));
    list.innerHTML = items.length
      ? items.map(s => `<li class="${s === highlight ? 'hit' : ''}"><span>${esc(s)}</span><button type="button" data-ask="${esc(s)}" aria-label="Ask about ${esc(s)}">Ask</button></li>`).join('')
      : `<li class="svc-empty">No service in this category matches “${esc(filter.value)}”. Try another category or send us an enquiry.</li>`;
  };
  const selectTab = (i, focus = false) => {
    current = i;
    tabs.querySelectorAll('.tab').forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    if (focus) tabs.children[i].focus();
    tabs.children[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    renderPanel();
  };
  tabs.addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) { highlight = ''; filter.value = ''; selectTab([...tabs.children].indexOf(t)); } });
  tabs.addEventListener('keydown', e => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (keys[e.key]) { e.preventDefault(); selectTab((current + keys[e.key] + categories.length) % categories.length, true); }
  });
  filter.addEventListener('input', renderPanel);
  renderPanel();

  // Hero search with suggestions
  const q = $('#q'); const sug = $('#suggest');
  let matches = []; let active = -1;
  const mark = (name, needle) => { const i = name.toLowerCase().indexOf(needle); return i < 0 ? esc(name) : esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + needle.length)) + '</mark>' + esc(name.slice(i + needle.length)); };
  const closeSug = () => { sug.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); active = -1; };
  const openService = (item) => {
    closeSug(); q.value = item.name; filter.value = ''; highlight = item.name;
    selectTab(item.ci);
    document.getElementById('services').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };
  const renderSug = () => {
    const needle = q.value.trim().toLowerCase();
    if (!needle) { closeSug(); return; }
    matches = all.filter(s => s.name.toLowerCase().includes(needle) || s.cat.toLowerCase().includes(needle)).slice(0, 7);
    sug.innerHTML = matches.length
      ? matches.map((m, i) => `<li role="option" id="opt-${i}" aria-selected="${i === active}">${mark(m.name, needle)}<small>${esc(m.cat)}</small></li>`).join('')
      : '<li class="empty" role="option" aria-disabled="true">No match. Send us an enquiry and we will help.</li>';
    sug.hidden = false; q.setAttribute('aria-expanded', 'true');
    if (active >= 0) q.setAttribute('aria-activedescendant', `opt-${active}`);
  };
  q.addEventListener('input', () => { active = -1; renderSug(); });
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (sug.hidden) renderSug(); if (!matches.length) return; active = (active + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length; renderSug(); }
    else if (e.key === 'Enter') { e.preventDefault(); const m = matches[active >= 0 ? active : 0]; if (m && q.value.trim()) openService(m); }
    else if (e.key === 'Escape') closeSug();
  });
  sug.addEventListener('mousedown', e => { const li = e.target.closest('li[id]'); if (li) { e.preventDefault(); openService(matches[+li.id.slice(4)]); } });
  q.addEventListener('blur', () => setTimeout(closeSug, 120));
  $('#q-go').addEventListener('click', () => { renderSug(); if (matches[0]) openService(matches[0]); else q.focus(); });
  $('#quick-tags').insertAdjacentHTML('beforeend', ['PAN Card application', 'Income Certificate', 'Scholarship applications', 'Admit card downloads'].map(n => `<button type="button" data-find="${esc(n)}">${esc(n.replace(' application', '').replace(' applications', ''))}</button>`).join(''));
  $('#quick-tags').addEventListener('click', e => { const b = e.target.closest('[data-find]'); if (b) openService(all.find(s => s.name === b.dataset.find)); });

  // Notices
  const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
  $('#notice-list').innerHTML = notices.map(n => {
    const [y, m, d] = n.date.split('-').map(Number); const parts = fmt.formatToParts(new Date(y, m - 1, d));
    const day = parts.find(p => p.type === 'day').value; const mon = parts.find(p => p.type === 'month').value;
    return `<li class="notice"><div class="notice-date" aria-label="Last date ${day} ${mon} ${y}"><b>${day}</b><span>${mon} ${y}</span></div><div><h3>${esc(n.title)}</h3><p>${esc(n.note)}. Date shown is the last date.</p></div><span class="notice-tag">${esc(n.type)}</span></li>`;
  }).join('');

  // FAQ
  $('#faq-list').innerHTML = faqs.map(([qq, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(qq)}</summary><p>${esc(a)}</p></details>`).join('');

  // GST calculator
  const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });
  const calc = () => {
    const amt = Math.max(0, parseFloat($('#calc-amt').value) || 0); const rate = +$('#calc-rate').value;
    const gst = amt * rate / 100;
    $('#calc-total').textContent = inr.format(amt + gst);
    $('#calc-gst').textContent = `GST ${inr.format(gst)} (CGST ${inr.format(gst / 2)} + SGST ${inr.format(gst / 2)})`;
  };
  $('#calc').addEventListener('input', calc); calc();

  // Enquiry form (preview: validates, never sends)
  const sel = $('#f-service');
  sel.insertAdjacentHTML('beforeend', categories.map(c => `<optgroup label="${esc(c.title)}">${c.services.map(s => `<option>${esc(s)}</option>`).join('')}</optgroup>`).join('') + '<option>Other enquiry</option>');
  const ask = (name) => {
    sel.value = name;
    document.getElementById('contact').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    setTimeout(() => $('#f-name').focus({ preventScroll: true }), reduced ? 0 : 700);
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if (b) ask(b.dataset.ask); });
  const setErr = (id, msg) => { const input = $('#f-' + id); const err = $('#e-' + id); input.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (msg) input.setAttribute('aria-describedby', 'e-' + id); else input.removeAttribute('aria-describedby'); err.textContent = msg; err.hidden = !msg; };
  $('#enquiry').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#f-name').value.trim();
    const digits = $('#f-mobile').value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    const nameErr = name.length < 2 ? 'Enter your name so we know who to reply to.' : '';
    const mobErr = !/^[6-9]\d{9}$/.test(digits) ? 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.' : '';
    setErr('name', nameErr); setErr('mobile', mobErr);
    if (nameErr || mobErr) { $(nameErr ? '#f-name' : '#f-mobile').focus(); return; }
    const msg = $('#form-msg');
    msg.textContent = `Thank you, ${name}. In this preview the enquiry is not sent. On the live website it reaches the centre’s inbox and we reply on ${digits.slice(0, 5)} ${digits.slice(5)}.`;
    msg.hidden = false;
    e.currentTarget.reset();
  });

  $('#year').textContent = new Date().getFullYear();

  // GSAP: one hero entrance, the process line drawn by scroll, the service counts.
  if (window.gsap && !reduced) {
    gsap.registerPlugin(ScrollTrigger);
    const ease = 'power3.out';
    gsap.timeline({ defaults: { ease, duration: 0.8 } })
      .from('.hero-kicker', { y: 14, opacity: 0, duration: 0.5 })
      .from('.hero h1 .line', { yPercent: 40, opacity: 0, stagger: 0.12 }, '-=0.25')
      .from('.hero .lead', { y: 16, opacity: 0, duration: 0.6 }, '-=0.45')
      .from(['.search', '.popular-tags'], { y: 16, opacity: 0, stagger: 0.08, duration: 0.6 }, '-=0.4')
      .from('.art-caption', { y: 20, opacity: 0, duration: 0.6 }, 1.6);

    const line = $('.steps-line i');
    if (line) gsap.fromTo(line, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: '#steps', start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } });
    gsap.from('.step-no', { scale: 0.6, opacity: 0, stagger: 0.12, duration: 0.5, ease: 'back.out(2)', scrollTrigger: { trigger: '#steps', start: 'top 80%' } });

    document.querySelectorAll('[data-count]').forEach(el => {
      const end = +el.dataset.count; const o = { v: 0 };
      gsap.to(o, { v: end, duration: 1.2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true }, onUpdate: () => { el.textContent = Math.round(o.v); } });
    });
  }
}
