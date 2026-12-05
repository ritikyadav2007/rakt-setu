/* ============================================================
   RaktSetu — sections.js
   The 7 primary sections: Blood · Donor · Hospital · Doctor ·
   Health · Community · Profile. Each view returns an HTML
   string mounted by app.js's router. Demo data only — clearly
   labelled in the UI. No diagnosis, no medical advice.
   ============================================================ */

/* ---------------- demo data (sections) ---------------- */

const DEMO_DONOR = {
  name: 'Aarav Sharma', initials: 'AS', bloodGroup: 'O+',
  area: 'Saket, Delhi (broad area only)', verified: true,
  status: 'available', /* available | donated | paused */
  since: '14 Aug 2024', donations: 6, lastDonation: '11 Sep 2026',
  nextEligible: '07 Nov 2026'
};

const DONOR_HISTORY = [
  { date: '11 Sep 2026', centre: 'LifeLine Blood Centre — Saket', component: 'Whole Blood', units: 1, camp: false },
  { date: '26 Jun 2026', centre: 'Rotary Blood Bank — Karol Bagh', component: 'Whole Blood', units: 1, camp: true },
  { date: '02 Mar 2026', centre: 'Seva Blood Centre — Mayur Vihar', component: 'Platelets', units: 1, camp: false },
  { date: '19 Nov 2025', centre: 'Swadeshi Blood Centre — Connaught Place', component: 'Whole Blood', units: 1, camp: true },
  { date: '30 Jul 2025', centre: 'Asha Blood Centre — Lajpat Nagar', component: 'Plasma', units: 1, camp: false },
  { date: '12 Feb 2025', centre: 'LifeLine Blood Centre — Saket', component: 'Whole Blood', units: 1, camp: false }
];

const DONOR_ALERTS = [
  { id: 'DA-201', group: 'A+', qty: 2, component: 'whole', area: 'Sector 62, Noida', urgency: 'High', minutes: 3,
    hospital: 'CityCare Super Speciality Hospital', note: 'Accident victim · OT in 90 min', distance: '4.2 km', responders: 2 },
  { id: 'DA-200', group: 'O-', qty: 3, component: 'rbc', area: 'Sector 14, Gurugram', urgency: 'High', minutes: 11,
    hospital: 'MedFirst Hospital', note: 'Emergency transfusion scheduled', distance: '6.8 km', responders: 5 },
  { id: 'DA-199', group: 'B+', qty: 1, component: 'platelets', area: 'Lajpat Nagar, Delhi', urgency: 'Medium', minutes: 34,
    hospital: 'Asha Medical Centre', note: 'Platelet count critically low', distance: '2.1 km', responders: 1 }
];

/* donor response flow: null → eta → confirmed states */
const DONOR_FLOW = ['Confirmed', 'On the Way', 'Arrived', 'Completed'];
const DONOR_ETAS = ['15 min', '30 min', '45 min', '1 hour', 'Custom'];

const DEMO_DOCTORS = [
  { id: 'doc1', name: 'Dr. Meera Nair', initials: 'MN', spec: 'General Physician', category: 'general',
    photo: 'assets/images/doc-meera.jpg',
    qualification: 'MBBS, MD (General Medicine)', exp: 14, verified: true,
    availability: 'Today · 4:00 – 7:00 PM', langs: 'English, हिंदी, മലയാളം', reg: 'DMC/R/48219 (demo)' },
  { id: 'doc2', name: 'Dr. Rajiv Menon', initials: 'RM', spec: 'Hematology', category: 'hematology',
    photo: 'assets/images/doc-rajiv.jpg',
    qualification: 'MBBS, MD, DM (Haematology)', exp: 17, verified: true,
    availability: 'Tomorrow · 10:00 AM – 1:00 PM', langs: 'English, हिंदी', reg: 'DMC/R/31177 (demo)' },
  { id: 'doc3', name: 'Dr. Sanjana Rao', initials: 'SR', spec: 'Cardiology', category: 'cardiology',
    photo: 'assets/images/doc-sanjana.jpg',
    qualification: 'MBBS, MD, DM (Cardiology)', exp: 11, verified: true,
    availability: 'Today · 6:00 – 8:00 PM', langs: 'English, తెలుగు', reg: 'DMC/R/52904 (demo)' },
  { id: 'doc4', name: 'Dr. Imran Qureshi', initials: 'IQ', spec: 'Emergency Medicine', category: 'emergency',
    photo: 'assets/images/doc-imran.jpg',
    qualification: 'MBBS, MD (Emergency & Trauma)', exp: 9, verified: true,
    availability: 'On call · 24×7 demo roster', langs: 'English, हिंदी, اردو', reg: 'DMC/R/60812 (demo)' },
  { id: 'doc5', name: 'Dr. Kavita Deshmukh', initials: 'KD', spec: 'General Physician', category: 'general',
    photo: 'assets/images/doc-kavita.jpg',
    qualification: 'MBBS, DNB (Family Medicine)', exp: 7, verified: true,
    availability: 'Today · 11:00 AM – 2:00 PM', langs: 'English, मराठी', reg: 'DMC/R/57733 (demo)' },
  { id: 'doc6', name: 'Dr. Arjun Batra', initials: 'AB', spec: 'Other Specialization · Transfusion Medicine', category: 'other',
    photo: 'assets/images/doc-arjun.jpg',
    qualification: 'MBBS, MD (Transfusion Medicine)', exp: 8, verified: false,
    availability: 'Verification in progress', langs: 'English, हिंदी', reg: 'Submitted for demo verification' }
];

const DOCTOR_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'general', label: 'General Physician' },
  { id: 'hematology', label: 'Hematology' },
  { id: 'cardiology', label: 'Cardiology' },
  { id: 'emergency', label: 'Emergency Medicine' },
  { id: 'other', label: 'Other Specializations' }
];

const HEALTH_DISCLAIMER =
  'General information only. This does not replace professional medical care.';

const HEALTH_ARTICLES = [
  { id: 'h1', tag: 'Donation basics', mins: 4, title: 'Who can donate blood in India?',
    excerpt: 'Age 18–65, minimum 50 kg, haoglobin in range, and at least 8 weeks since your last donation. A screening nurse confirms eligibility at the centre.' },
  { id: 'h2', tag: 'After donation', mins: 3, title: 'First 24 hours after donating',
    excerpt: 'Rest for 15 minutes, drink extra fluids, avoid heavy lifting and strenuous exercise for the rest of the day. Most people resume normal work immediately.' },
  { id: 'h3', tag: 'Blood groups', mins: 5, title: 'Understanding blood groups & compatibility',
    excerpt: 'ABO groups plus the Rh (±) factor determine compatibility. Only qualified transfusion professionals make final matching decisions — never rely on an app alone.' },
  { id: 'h4', tag: 'Awareness', mins: 6, title: 'Myths: can donated blood be “re-used” unsafely?',
    excerpt: 'Every unit is screened for infections and typed before issue. What changes constantly is inventory — which is why freshness timestamps matter.' }
];

const HEALTH_AWARENESS = [
  { icon: '🩸', title: 'World Blood Donor Day — 14 June', text: 'Voluntary, non-remunered donation keeps local blood banks healthy. One donor can help up to three patients.' },
  { icon: '🧬', title: 'Thalassaemia awareness', text: 'Carriers appear normal but can pass the trait on. Free testing camps run at district hospitals.' },
  { icon: '💉', title: 'Iron before you donate', text: 'Iron-rich food in the weeks before donation keeps your haoglobin in range and donation comfortable.' }
];

const HEALTH_SEARCH_RESULTS = [
  {
    bucket: 'Trusted Information', icon: '📘', tone: 'info',
    items: [
      { title: 'Leg pain — common, non-emergency causes', src: 'Ministry of Health public leaflet (demo)',
        text: 'Muscle strain, overuse, or cramp are common reasons for leg pain after activity. Warmth, rest and gentle stretching usually help within a few days.' },
      { title: 'When rest is not enough', src: 'NHS-style guidance (demo)',
        text: 'If pain follows an injury, or the limb is swollen, red, warm or misshapen, stop exercising and get assessed in person.' }
    ]
  },
  {
    bucket: 'General Guidance', icon: '💡', tone: 'safe',
    items: [
      { title: 'Self-care steps', src: 'General guidance (demo)',
        text: 'Rest the leg, apply a cold pack for 15–20 minutes, stay hydrated, and resume activity gradually. Keep a note of when the pain started and what makes it worse.' }
    ]
  },
  {
    bucket: 'Doctor Guidance', icon: '👨‍⚕️', tone: 'role',
    items: [
      { title: 'Talk to a verified general physician', src: 'RaktSetu Doctor Connect (demo)',
        text: 'A short consultation can decide whether the pain needs examination, imaging or blood work. Book a slot from the Doctor section.' }
    ]
  },
  {
    bucket: 'When to Seek Medical Care', icon: '🏥', tone: 'stale',
    items: [
      { title: 'Seek care the same day if…', src: 'Emergency red flags (demo)',
        text: 'Severe sudden pain, inability to bear weight, chest pain, breathlessness, fever with a painful swollen leg, or cold/pale limb. In a life-threatening emergency call 108 first.' }
    ]
  }
];

const COMMUNITY_TABS = [
  { id: 'foryou', label: 'For You' },
  { id: 'stories', label: 'Donation Stories' },
  { id: 'camps', label: 'Blood Camps' },
  { id: 'awareness', label: 'Health Awareness' },
  { id: 'orgs', label: 'Organizations' }
];

const COMMUNITY_POSTS = [
  { id: 'p1', type: 'story', author: 'Neha Verma', initials: 'NV', verified: true, badge: 'Verified Donor',
    time: 35, likes: 128, comments: 14, art: 'donation',
    caption: 'Sixth donation done at Seva Blood Centre, Mayur Vihar. Took 20 minutes and the staff were wonderful. Already booked my next one!' },
  { id: 'p2', type: 'awareness', author: 'RaktSetu Health Desk', initials: 'RH', verified: true, badge: 'Verified Contributor',
    time: 180, likes: 96, comments: 6, art: 'awareness',
    caption: 'O- is the universal red-cell donor group, but only ~7% of people have it. If you are O-, centres need you most — especially before the festive season.' },
  { id: 'p3', type: 'story', author: 'Arpit Saini', initials: 'AS', verified: true, badge: 'Verified Donor',
    time: 420, likes: 211, comments: 27, art: 'camp',
    caption: 'Our Gurugram Sector 14 camp collected 63 units in one day — 63 potential lives touched. Thank you to every volunteer who showed up at 8 AM.' },
  { id: 'p4', type: 'awareness', author: 'Dr. Meera Nair', initials: 'MN', verified: true, badge: 'Verified Doctor',
    time: 720, likes: 154, comments: 9, art: 'doctor',
    caption: 'A short note on iron before donation: eat iron-rich meals in the week before you donate — it makes recovery faster and keeps your haoglobin in range.' }
];

const BLOOD_CAMPS = [
  { id: 'camp1', name: 'Rotary Noida Mega Blood Camp', org: 'Rotary Club of Noida', verified: true,
    date: '11 Oct 2026', time: '09:00 – 15:00', area: 'Sector 18, Noida', slots: 120, registered: 87 },
  { id: 'camp2', name: 'CityCare Hospital Voluntary Drive', org: 'CityCare Super Speciality Hospital', verified: true,
    date: '18 Oct 2026', time: '10:00 – 16:00', area: 'Saket, Delhi', slots: 80, registered: 34 },
  { id: 'camp3', name: 'CSR Blood Donation Day — MedFirst', org: 'MedFirst & partners', verified: true,
    date: '25 Oct 2026', time: '09:30 – 14:30', area: 'Gurugram, Haryana', slots: 60, registered: 59 }
];

const COMMUNITY_ORGS = [
  { id: 'org1', name: 'Rotary Club of Noida', initials: 'RN', verified: true, kind: 'Charitable trust',
    about: 'Community service club running quarterly blood donation drives across Noida since 2011, in partnership with licensed blood centres.',
    camps: 34, campaigns: 8, donors: '4,200+', units: '3,100+' },
  { id: 'org2', name: 'CityCare Super Speciality Hospital', initials: 'CC', verified: true, kind: 'Hospital',
    about: '320-bed hospital with an in-house blood bank. Publishes voluntary blood requirement notices and hosts monthly donor drives.',
    camps: 18, campaigns: 5, donors: '2,600+', units: '2,050+' }
];

const DEMO_PROFILE = {
  name: 'Aarav Sharma', initials: 'AS', bloodGroup: 'O+', area: 'Saket, Delhi (broad area only)',
  mobile: '+91 98•• ••• 21', mobileVerified: true, email: 'aarav.s•••@example.in', emailVerified: false,
  joined: '12 Feb 2025', accountType: 'PATIENT', verified: true
};

const PROFILE_MENU = [
  ['my', '👤 My Profile'], ['edit', '✏️ Edit Profile'], ['blood', '🩸 Blood Group'],
  ['location', '📍 Location'], ['notifications', '🔔 Notifications'], ['privacy', '🔒 Privacy'],
  ['security', '🛡️ Security'], ['activity', '🕘 My Activity'], ['saved', '⭐ Saved Posts'],
  ['donations', '❤️ Donation History'], ['help', '🆘 Help & Support'], ['logout', '🚪 Logout']
];

/* ---------------- shared components ---------------- */

function demoChip(kind) {
  if (kind === 'live' && window.RAKT_LIVE) {
    return `<span class="demo-chip live-chip" title="Live data from the RaktSetu API">● ${esc(t('liveData'))}</span>`;
  }
  return `<span class="demo-chip" title="Simulated inventory for this demo build">${esc(t('demoData'))}</span>`;
}

function verifiedBadge(kind) {
  return `<span class="badge badge-verified">✓ ${esc(kind)}</span>`;
}

function sectionShell(opts, body) {
  /* opts: { id, icon, title, sub, tabs:[[id,label]], active, actions } */
  const tabs = opts.tabs || [];
  return `
  <div class="section-page sec-${opts.id}">
    <div class="sec-hero">
      <div class="container">
        <span class="eyebrow">${opts.icon} ${esc(opts.eyebrow || opts.title)}</span>
        <div class="sec-hero-row">
          <div>
            <h1>${esc(opts.title)}</h1>
            ${opts.sub ? `<p>${opts.sub}</p>` : ''}
          </div>
          ${opts.actions ? `<div class="inline-tools sec-actions">${opts.actions}</div>` : ''}
        </div>
        ${tabs.length ? `
        <nav class="sec-subnav" aria-label="${esc(opts.title)} sections">
          ${tabs.map(([id, label]) => `
            <a href="${opts.href(id)}" class="sec-subtab ${opts.active === id ? 'active' : ''}"
               ${opts.active === id ? 'aria-current="page"' : ''}>${esc(label)}</a>`).join('')}
        </nav>` : ''}
      </div>
    </div>
    <div class="container section" style="padding-top:1.4rem">${body}</div>
  </div>`;
}

function statTile(value, label, tone) {
  return `<div class="stat ${tone || ''}"><b>${esc(String(value))}</b><span>${esc(label)}</span></div>`;
}

function emptyStateHTML(icon, title, hint, action) {
  return `<div class="empty-state">
    <div class="big">${icon}</div><h3>${esc(title)}</h3>
    <p>${esc(hint)}</p>
    ${action ? `<div class="form-actions" style="justify-content:center">${action}</div>` : ''}
  </div>`;
}

function loadingStateHTML(label) {
  return `<div class="loading-state" role="status"><span class="spin dark"></span>${esc(label || t('loading'))}</div>`;
}

function avatarHTML(initials, cls) {
  return `<span class="avatar ${cls || ''}" aria-hidden="true">${esc(initials)}</span>`;
}

/* ---------------- shared in-memory state ---------------- */
const SEC = {
  emergencyDone: null,   /* {id, matched:[...]} */
  donorFlow: {},         /* alertId → {stage, eta} */
  donorStatus: 'available',
  doctorCat: 'all',
  healthQ: '',
  healthSearched: false,
  communityTab: 'foryou',
  likes: {}, saves: {},
  campsReg: {},
  profileTab: 'my',
  twoFA: false
};

/* ================= 🩸 BLOOD ================= */
function viewBlood(params) {
  const tab = params.tab || 'overview';
  const href = id => id === 'overview' ? '#/blood' : `#/blood?tab=${id}`;
  const tabs = [
    ['overview', t('sbBloodOverview')],
    ['search', t('sbBloodSearch')],
    ['nearby', t('sbNearby')],
    ['emergency', t('sbEmergencyRequest')],
    ['availability', t('sbAvailability')],
    ['centres', t('sbBloodCentres')]
  ];

  const actions = `
    <a class="btn btn-emergency btn-sm" href="#/search?emergency=1">🚨 ${esc(t('needBloodNow'))}</a>
    <a class="btn btn-outline btn-sm" href="tel:108">📞 108</a>`;

  let body;
  if (tab === 'search') body = bloodSearchTab(params);
  else if (tab === 'nearby') body = bloodNearbyTab(params);
  else if (tab === 'emergency') body = bloodEmergencyTab();
  else if (tab === 'availability') body = bloodAvailabilityTab();
  else if (tab === 'centres') body = bloodCentresTab();
  else body = bloodOverviewTab(params);

  return sectionShell({
    id: 'blood', icon: '🩸', eyebrow: t('secBloodEyebrow'),
    title: t('secBloodTitle'), sub: esc(t('secBloodSub')),
    tabs, active: tab, href, actions
  }, body);
}

function bloodOverviewTab(params) {
  const rows = rankCentres({ group: params.group || '', component: params.component || '', loc: resolveLoc(params) }).slice(0, 4);
  const fresh = CENTRES.reduce((n, c) => n + c.inventory.filter(i => i.updatedAtMin <= 60).length, 0);

  return `
  <div class="blood-overview">
    <div class="bo-grid">
      <div class="search-card">
        <h3>🔍 ${esc(t('searchTitle'))}</h3>
        <p class="card-hint">${esc(t('searchHint'))} ${demoChip('live')}</p>
        ${searchFormHTML({ params })}
      </div>
      <div>
        <div class="stat-grid bo-stats">
          ${statTile(CENTRES.length, t('statCentres'))}
          ${statTile(fresh, t('statFresh'), 'b-green')}
          ${statTile(CENTRES.filter(c => c.verified).length + '/' + CENTRES.length, t('statVerified'), 'b-blue')}
        </div>
        ${aiBoxHTML()}
        <div class="notice info">💡 <div>${esc(t('bloodOverviewTip'))}</div></div>
      </div>
    </div>

    <div class="section-title-row mt-2">
      <h2 style="font-size:1.15rem;margin:0">${esc(t('featuredCentres'))}</h2>
      <a class="link-btn" href="#/centres">${esc(t('sbBloodCentres'))} →</a>
    </div>
    ${rows.length
      ? rows.map(r => centreCardHTML(r)).join('')
      : emptyStateHTML('🩸', t('noResults'), t('noResultsHint'), `<a class="btn btn-primary" href="#/search">${esc(t('sbBloodSearch'))}</a>`)}
  </div>`;
}

function bloodSearchTab(params) {
  return `
  <div class="results-layout">
    <aside class="filter-panel">
      <h3>🔎 ${esc(t('searchTitle'))}</h3>
      ${searchFormHTML({ params, compact: true })}
      <hr class="divider" />
      <p class="muted" style="font-size:.8rem">${demoChip('live')}${window.RAKT_LIVE ? '' : ' — ' + esc(t('demoInventoryNote'))}</p>
    </aside>
    <div>
      ${aiBoxHTML()}
      <div class="notice info">ℹ️ <div>${esc(t('reportedNotGuaranteed'))}</div></div>
      <p class="muted mt-1" style="font-size:.87rem">${esc(t('searchTabHint'))}</p>
      <a class="btn btn-primary mt-1" href="#/search?${new URLSearchParams(params).toString()}">▶ ${esc(t('runSearch'))}</a>
    </div>
  </div>`;
}

function bloodNearbyTab(params) {
  const loc = resolveLoc(params) || areaById('saket');
  const rows = sortRows(rankCentres({ group: '', component: '', loc }), 'distance', loc).slice(0, 6);
  return `
  <div class="section-title-row">
    <div>
      <h2 style="font-size:1.15rem;margin:0">${esc(t('nearbyTitle', { loc: loc.name }))}</h2>
      <p class="muted" style="font-size:.86rem;margin:.2rem 0 0">${demoChip('live')} ${esc(t('nearbySub'))}</p>
    </div>
    <div class="inline-tools">
      <select class="sort-select" data-action="nearby-area">
        ${AREAS.map(a => `<option value="${a.id}" ${a.id === loc.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
      </select>
      <button class="btn btn-outline btn-sm" data-action="use-location">📍 ${esc(t('useMyLocation'))}</button>
    </div>
  </div>
  ${rows.map(r => centreCardHTML(r)).join('')}`;
}

function bloodEmergencyTab() {
  if (SEC.emergencyDone) {
    const d = SEC.emergencyDone;
    return `
    <div class="notice safe">✅ <div><strong>${esc(t('emgCreated', { id: d.id }))}</strong> ${esc(t('emgCreatedSub'))}</div></div>
    <div class="stat-grid mt-1">
      ${statTile(d.matched.length, t('matchedCentres'), 'b-green')}
      ${statTile(d.qty, t('unitsWanted'))}
      ${statTile(t('statusOpen'), t('reqStatus'), 'b-amber')}
    </div>
    <h3 class="mt-2">${esc(t('matchedCentres'))}</h3>
    ${d.matched.map(id => {
      const row = rankCentres({ group: d.group, component: d.component, loc: areaById(d.area) }).find(r => r.centre.id === id);
      return row ? centreCardHTML(row) : '';
    }).join('')}
    <div class="form-actions">
      <button class="btn btn-outline" data-action="emg-reset">+ ${esc(t('newEmergencyRequest'))}</button>
      <a class="btn btn-dark" href="tel:104">📞 ${esc(t('helpline104'))}</a>
      <button class="btn btn-ghost" data-action="notify">🔔 ${esc(t('notifyMatched'))}</button>
    </div>`;
  }

  return `
  <div class="detail-grid">
    <div class="card">
      <h3>🚨 ${esc(t('emgFormTitle'))}</h3>
      <p class="card-hint">${esc(t('emgFormHint'))}</p>
      <form data-form="emergency-request">
        <div class="field">
          <label>${esc(t('bloodGroup'))}</label>
          <div class="group-grid" data-group-picker>
            ${BLOOD_GROUPS.map(g => `<button type="button" class="group-chip" data-group="${g}">${g}</button>`).join('')}
          </div>
          <input type="hidden" name="group" value="O-" />
        </div>
        <div class="field-row cols-3">
          <div class="field"><label>${esc(t('quantity'))}</label><input class="input" type="number" name="qty" min="1" max="20" value="2" /></div>
          <div class="field"><label>${esc(t('component'))}</label>
            <select class="select" name="component">${COMPONENTS.map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select>
          </div>
          <div class="field"><label>${esc(t('locationLabel'))}</label>
            <select class="select" name="area">${AREAS.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select>
          </div>
        </div>
        <div class="field"><label>${esc(t('contactPhone'))}</label><input class="input" name="contact" type="tel" placeholder="+91 …" required /></div>
        <div class="form-actions">
          <button class="btn btn-emergency btn-lg" type="submit">🚨 ${esc(t('createRequirement'))}</button>
        </div>
        <p class="form-note">${esc(t('emgFormNote'))}</p>
      </form>
    </div>
    <div>
      <div class="card">
        <h3>⏱ ${esc(t('freshnessFirst'))}</h3>
        <p>${freshnessHTML(6)} — ${esc(t('freshUnder1'))}</p>
        <p>${freshnessHTML(190)} — ${esc(t('agingNote'))}</p>
        <p class="mb-0">${freshnessHTML(1500)} — ${esc(t('staleNote'))}</p>
      </div>
      <div class="notice mt-1">⚠️ <div>${esc(t('reportedNotGuaranteed'))}</div></div>
      <div class="card mt-1">
        <h3>📞 ${esc(t('shortProcess'))}</h3>
        <ol style="padding-left:1.1rem;font-size:.88rem;color:var(--ink-2);margin:0">
          <li>${esc(t('emgStep1'))}</li>
          <li>${esc(t('emgStep2'))}</li>
          <li>${esc(t('emgStep3'))}</li>
        </ol>
      </div>
    </div>
  </div>`;
}

function bloodAvailabilityTab() {
  const cells = BLOOD_GROUPS.map(g => {
    const entries = CENTRES.flatMap(c => c.inventory.filter(i => i.group === g && i.qty > 0));
    const units = entries.reduce((n, i) => n + i.qty, 0);
    const freshest = entries.length ? Math.min(...entries.map(i => i.updatedAtMin)) : null;
    return { g, units, centres: new Set(entries.map((_, k) => k)).size, rows: entries.length, freshest };
  });
  const maxUnits = Math.max(...cells.map(c => c.units), 1);

  return `
  <div class="section-title-row">
    <div>
      <h2 style="font-size:1.15rem;margin:0">${esc(t('availTitle'))}</h2>
      <p class="muted" style="font-size:.86rem;margin:.2rem 0 0">${esc(t('availSub'))} ${demoChip('live')}</p>
    </div>
    <a class="btn btn-primary btn-sm" href="#/search">${esc(t('sbBloodSearch'))} →</a>
  </div>
  <div class="card">
    <div class="bars">
      ${cells.map(c => `
        <div class="bar-row">
          <span><b>${c.g}</b></span>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((c.units / maxUnits) * 100)}%"></div></div>
          <b>${c.units}</b>
        </div>`).join('')}
    </div>
    <p class="muted" style="font-size:.8rem;margin-top:.8rem">${esc(t('availFootnote'))}</p>
  </div>
  <div class="grid cols-2 mt-2">
    <div class="card">
      <h3>🟢 ${esc(t('freshnessFirst'))}</h3>
      <p>${freshnessHTML(6)} ${esc(t('freshUnder1'))}</p>
      <p>${freshnessHTML(190)} ${esc(t('agingNote'))}</p>
      <p class="mb-0">${freshnessHTML(1500)} ${esc(t('staleNote'))}</p>
    </div>
    <div class="card">
      <h3>⚠️ ${esc(t('reportedShort'))}</h3>
      <p>${esc(t('reportedNotGuaranteed'))}</p>
      <a class="btn btn-outline btn-sm" href="#/centres">${esc(t('sbBloodCentres'))} →</a>
    </div>
  </div>`;
}

function bloodCentresTab() {
  const q = DASH.centreFilter.toLowerCase();
  const list = CENTRES.filter(c => !q || c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q));
  return `
  <div class="section-title-row">
    <input class="input" style="max-width:380px" placeholder="Search centre or city…" value="${esc(DASH.centreFilter)}" data-action="filter-centres" />
    <span class="muted" style="font-size:.85rem">${list.length} / ${CENTRES.length} · ${demoChip('live')}</span>
  </div>
  <div class="grid cols-2">
    ${list.map(c => {
      const freshest = centreFreshnessMinutes(c);
      const units = c.inventory.reduce((n, i) => n + i.qty, 0);
      return `
      <div class="card">
        <div class="flex-between">
          <h3 style="margin:0"><a href="#/centre/${c.id}" style="color:var(--ink)">${esc(c.name)}</a></h3>
          ${c.verified ? verifiedBadge(t('verifiedCentre')) : `<span class="badge badge-stale">${esc(t('verificationPending'))}</span>`}
        </div>
        <div class="cc-badges" style="margin:.4rem 0 .6rem">
          <span class="badge ${c.operating ? 'badge-open' : 'badge-closed'}">${c.operating ? '● ' + esc(t('open')) : '○ ' + esc(t('closed'))}</span>
          <span class="badge badge-info">${esc(c.type)}</span>
          <span class="badge badge-unavailable">${units} ${esc(t('unitsOnRecord'))}</span>
        </div>
        <p class="muted" style="font-size:.85rem">📍 ${esc(c.address)}</p>
        <div class="inventory-line" style="margin-bottom:.6rem">
          <span class="label">${esc(t('lastUpdate'))}</span>${freshnessHTML(freshest)}
        </div>
        <div class="cc-actions">
          <a class="btn btn-dark btn-sm" href="tel:${c.phone}">📞 ${esc(t('call'))}</a>
          <a class="btn btn-outline btn-sm" href="${mapsUrl(c)}" target="_blank" rel="noopener">🧭 ${esc(t('directions'))}</a>
          <a class="btn btn-ghost btn-sm" href="#/centre/${c.id}">${esc(t('details'))} →</a>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

/* ================= 👥 DONOR ================= */
function viewDonor(params) {
  const tab = params.tab || 'home';
  const href = id => id === 'home' ? '#/donor' : `#/donor?tab=${id}`;
  const tabs = [
    ['home', t('sbDonorHome')],
    ['alerts', t('sbDonorAlerts')],
    ['profile', t('sbDonorProfile')],
    ['history', t('sbDonorHistory')],
    ['stories', t('sbDonorStories')]
  ];
  const alertCount = DONOR_ALERTS.filter(a => !SEC.donorFlow[a.id]).length;
  const actions = `<a class="btn btn-emergency btn-sm" href="#/donor?tab=alerts">🚨 ${esc(t('sbDonorAlerts'))}${alertCount ? ` (${alertCount})` : ''}</a>`;

  let body;
  if (tab === 'alerts') body = donorAlertsTab();
  else if (tab === 'profile') body = donorProfileTab();
  else if (tab === 'history') body = donorHistoryTab();
  else if (tab === 'stories') body = donorStoriesTab();
  else body = donorHomeTab();

  return sectionShell({
    id: 'donor', icon: '👥', eyebrow: t('secDonorEyebrow'),
    title: t('secDonorTitle'), sub: esc(t('secDonorSub')),
    tabs, active: tab, href, actions
  }, body);
}

function donorStatusBadge() {
  const s = SEC.donorStatus;
  if (s === 'donated') return `<span class="badge badge-limited">${esc(t('donStatusRest'))}</span>`;
  if (s === 'paused') return `<span class="badge badge-closed">${esc(t('donStatusPaused'))}</span>`;
  return `<span class="badge badge-available">● ${esc(t('donStatusAvail'))}</span>`;
}

function donorHomeTab() {
  return `
  <div class="stat-grid">
    ${statTile(DEMO_DONOR.bloodGroup, t('myBloodGroup'))}
    ${statTile('Saket', t('myArea'), 'b-blue')}
    ${statTile(SEC.donorStatus === 'available' ? t('donStatusAvail') : SEC.donorStatus === 'donated' ? t('donStatusRest') : t('donStatusPaused'), t('donationStatus'), SEC.donorStatus === 'available' ? 'b-green' : 'b-amber')}
    ${statTile(DONOR_ALERTS.filter(a => !SEC.donorFlow[a.id]).length, t('emergencyAlerts'), 'b-amber')}
  </div>

  <div class="grid cols-3 mt-1">
    <div class="card act-card">
      <div class="card-icon">🩸</div>
      <h3>${esc(t('becomeDonor'))}</h3>
      <p>${esc(t('becomeDonorSub'))}</p>
      <a class="btn btn-primary" href="#/donor?tab=profile">${esc(SEC.donorStatus === 'available' ? t('viewDonorProfile') : t('becomeDonor'))} →</a>
    </div>
    <div class="card act-card featured">
      <div class="card-icon">🚨</div>
      <h3>${esc(t('emergencyDonorAlerts'))}</h3>
      <p>${esc(t('donorAlertsSub'))}</p>
      <a class="btn btn-emergency" href="#/donor?tab=alerts">${esc(t('viewAlerts'))} →</a>
    </div>
    <div class="card act-card">
      <div class="card-icon">🕘</div>
      <h3>${esc(t('myDonationHistory'))}</h3>
      <p>${esc(t('donationHistorySub'))}</p>
      <a class="btn btn-outline" href="#/donor?tab=history">${esc(t('viewHistory'))} →</a>
    </div>
  </div>

  <div class="detail-grid mt-2">
    <div class="card">
      <h3>👤 ${esc(t('donorSnapshot'))}</h3>
      <div class="donor-row">
        ${avatarHTML(DEMO_DONOR.initials, 'lg')}
        <div>
          <b>${esc(DEMO_DONOR.name)}</b>
          <div class="cc-badges" style="margin-top:.3rem">
            <span class="badge badge-stale">${esc(DEMO_DONOR.bloodGroup)}</span>
            ${DEMO_DONOR.verified ? verifiedBadge(t('verifiedDonor')) : ''}
            ${donorStatusBadge()}
          </div>
          <small class="muted">📍 ${esc(DEMO_DONOR.area)} · ${demoChip('live')}</small>
        </div>
      </div>
      <p class="muted" style="font-size:.8rem;margin-top:.7rem">🔒 ${esc(t('noExactAddress'))}</p>
    </div>
    <div class="card">
      <h3>📅 ${esc(t('nextEligible'))}</h3>
      <p class="mb-0"><b style="font-size:1.1rem">${esc(DEMO_DONOR.nextEligible)}</b><br />
      <small class="muted">${DEMO_DONOR.donations} ${esc(t('donationsSoFar'))} · ${esc(t('lastDonation'))} ${esc(DEMO_DONOR.lastDonation)}</small></p>
    </div>
  </div>`;
}

function donorAlertsTab() {
  if (!DONOR_ALERTS.length) {
    return emptyStateHTML('✅', t('noAlerts'), t('noAlertsSub'), `<a class="btn btn-outline" href="#/donor">${esc(t('sbDonorHome'))}</a>`);
  }
  return `
  <div class="section-title-row">
    <p class="muted" style="margin:0;font-size:.87rem">${esc(t('alertsIntro'))} ${demoChip('live')}</p>
    <span class="badge badge-limited">${DONOR_ALERTS.filter(a => !SEC.donorFlow[a.id]).length} ${esc(t('newAlerts'))}</span>
  </div>
  ${DONOR_ALERTS.map(a => donorAlertCard(a)).join('')}`;
}

function donorAlertCard(a) {
  const flow = SEC.donorFlow[a.id];
  return `
  <article class="alert-card ${flow ? 'accepted' : ''}">
    <div class="ac-head">
      <div>
        <span class="alert-tag">🚨 ${esc(t('emgBloodRequest'))}</span>
        <h3>${a.group} · ${esc(componentLabel(a.component))} × ${a.qty}</h3>
        <p class="muted">📍 ${esc(a.area)} · ${esc(a.distance)} · ${esc(a.hospital)}</p>
      </div>
      <div class="alert-right">
        <span class="badge ${a.urgency === 'High' ? 'badge-stale' : 'badge-limited'}">${esc(t('urgency'))}: ${esc(a.urgency)}</span>
        ${freshnessHTML(a.minutes)}
      </div>
    </div>
    <p class="alert-note">“${esc(a.note)}” · ${a.responders} ${esc(t('responders'))}</p>

    ${!flow ? `
    <div class="cc-actions">
      <button class="btn btn-emergency" data-action="alert-help" data-id="${a.id}">✓ ${esc(t('iCanHelp'))}</button>
      <button class="btn btn-outline" data-action="alert-cant" data-id="${a.id}">${esc(t('cantHelp'))}</button>
    </div>` : flow.stage === 'declined' ? `
    <p class="muted mb-0" style="font-size:.85rem">${esc(t('alertDeclined'))} <button class="link-btn" data-action="alert-reset" data-id="${a.id}">${esc(t('undo'))}</button></p>` : flow.stage === 'eta' ? `
    <div class="eta-row">
      <span class="eta-label">${esc(t('yourEta'))}</span>
      ${DONOR_ETAS.map(e => `<button class="pill ${e === flow.eta ? 'selected' : ''}" data-action="alert-eta" data-id="${a.id}" data-eta="${esc(e)}">${esc(e)}</button>`).join('')}
    </div>` : `
    <div class="donor-progress">
      <div class="dp-stages">
        ${DONOR_FLOW.map((s, i) => {
          const cur = DONOR_FLOW.indexOf(flow.stage);
          return `${i ? '<span class="chev">›</span>' : ''}<span class="stage ${i < cur ? 'done' : i === cur ? 'current' : ''}">${esc(s)}</span>`;
        }).join('')}
      </div>
      <div class="dp-actions">
        <span class="badge badge-info">${esc(t('eta'))}: ${esc(flow.eta || '—')}</span>
        ${flow.stage !== 'Completed' ? `<button class="btn btn-primary btn-sm" data-action="alert-advance" data-id="${a.id}">${esc(t('advance'))} →</button>` : `<span class="badge badge-available">✓ ${esc(t('completed'))}</span>`}
        <button class="btn btn-ghost btn-sm" data-action="alert-reset" data-id="${a.id}">${esc(t('cancel'))}</button>
      </div>
    </div>`}
  </article>`;
}

function donorProfileTab() {
  return `
  <div class="detail-grid">
    <div class="card">
      <div class="donor-row" style="margin-bottom:1rem">
        ${avatarHTML(DEMO_DONOR.initials, 'xl')}
        <div>
          <h3 style="margin:0">${esc(DEMO_DONOR.name)}</h3>
          <div class="cc-badges" style="margin-top:.4rem">
            <span class="badge badge-stale">${esc(DEMO_DONOR.bloodGroup)}</span>
            ${verifiedBadge(t('verifiedDonor'))}
            ${donorStatusBadge()}
          </div>
          <small class="muted">📍 ${esc(DEMO_DONOR.area)}</small>
        </div>
      </div>
      <dl class="kv">
        <dt>${esc(t('memberSince'))}</dt><dd>${esc(DEMO_DONOR.since)}</dd>
        <dt>${esc(t('donations'))}</dt><dd>${DEMO_DONOR.donations}</dd>
        <dt>${esc(t('lastDonation'))}</dt><dd>${esc(DEMO_DONOR.lastDonation)}</dd>
        <dt>${esc(t('nextEligible'))}</dt><dd>${esc(DEMO_DONOR.nextEligible)}</dd>
        <dt>${esc(t('broadArea'))}</dt><dd>${esc(DEMO_DONOR.area)}</dd>
      </dl>
      <p class="muted" style="font-size:.8rem">🔒 ${esc(t('noExactAddress'))}</p>
      <div class="form-actions">
        <button class="btn btn-primary" data-action="donor-toggle">${esc(SEC.donorStatus === 'available' ? t('pauseDonations') : t('resumeDonations'))}</button>
        <button class="btn btn-outline" data-action="toast" data-msg="${esc(t('demoOnly'))}">${esc(t('editProfileBtn'))}</button>
      </div>
    </div>
    <div>
      <div class="card">
        <h3>🛡️ ${esc(t('donationStatus'))}</h3>
        <div class="field">
          <label>${esc(t('imAvailable'))}</label>
          <label class="pill" style="cursor:pointer;display:inline-flex;gap:.4rem;align-items:center">
            <input type="checkbox" data-action="donor-toggle-check" ${SEC.donorStatus === 'available' ? 'checked' : ''} /> ${esc(t('availableForAlerts'))}
          </label>
        </div>
        <p class="muted" style="font-size:.83rem">${esc(t('donorToggleNote'))}</p>
      </div>
      <div class="notice safe mt-1">✅ <div>${esc(t('donorPrivacyNote'))}</div></div>
    </div>
  </div>`;
}

function donorHistoryTab() {
  const total = DONOR_HISTORY.reduce((n, d) => n + d.units, 0);
  return `
  <div class="stat-grid">
    ${statTile(DONOR_HISTORY.length, t('donations'), 'b-green')}
    ${statTile(total, t('unitsDonated'))}
    ${statTile(DEMO_DONOR.lastDonation, t('lastDonation'), 'b-blue')}
  </div>
  <div class="table-wrap mt-1">
    <table>
      <thead><tr><th>${esc(t('date'))}</th><th>${esc(t('centre'))}</th><th>${esc(t('colComponent'))}</th><th>${esc(t('colQty'))}</th><th>${esc(t('type'))}</th></tr></thead>
      <tbody>
        ${DONOR_HISTORY.map(d => `
          <tr>
            <td><b>${esc(d.date)}</b></td>
            <td>${esc(d.centre)}</td>
            <td>${esc(d.component)}</td>
            <td>${d.units}</td>
            <td>${d.camp ? `<span class="badge badge-info">${esc(t('campDonation'))}</span>` : `<span class="badge badge-open">${esc(t('walkIn'))}</span>`}</td>
          </tr>`).join('')}
      </tbody>
    </table>
  </div>
  <div class="notice info mt-1">💡 <div>${esc(t('historyNote'))}</div></div>`;
}

function donorStoriesTab() {
  const stories = COMMUNITY_POSTS.filter(p => p.type === 'story');
  return `
  <p class="muted" style="font-size:.87rem">${esc(t('storiesIntro'))}</p>
  <div class="grid cols-2">
    ${stories.map(p => postCardHTML(p)).join('')}
  </div>
  <div class="form-actions mt-1">
    <a class="btn btn-primary" href="#/community?tab=stories">${esc(t('allStories'))} →</a>
    <button class="btn btn-outline" data-action="toast" data-msg="${esc(t('demoOnly'))}">+ ${esc(t('shareYourStory'))}</button>
  </div>`;
}

/* ================= 🏥 HOSPITAL ================= */
function viewHospitalSection(params) {
  const tab = params.tab || 'overview';
  const href = id => id === 'overview' ? '#/hospital' : `#/hospital?tab=${id}`;
  const tabs = [
    ['overview', t('sbHospOverview')],
    ['create', t('createRequest')],
    ['coordination', t('sbCoordination')],
    ['profile', t('sbHospProfile')]
  ];
  const h = HOSPITALS[0];
  const open = DASH.requests.filter(r => r.status < 5).length;
  const done = DASH.requests.filter(r => r.status === 5).length;

  const actions = `
    <span class="badge badge-verified">✓ ${esc(t('verifiedHospital'))}</span>
    <a class="btn btn-emergency btn-sm" href="#/hospital?tab=create">+ ${esc(t('createRequest'))}</a>`;

  let body;
  if (tab === 'create') body = hospCreateTabSection();
  else if (tab === 'coordination') body = hospCoordinationTab();
  else if (tab === 'profile') body = hospProfileTab(h);
  else body = `
    <div class="stat-grid">
      ${statTile(open, t('currentRequirements'), 'b-amber')}
      ${statTile(open, t('openRequests'))}
      ${statTile(done, t('completedRequests'), 'b-green')}
      ${statTile(DASH.requests.filter(r => r.urgency === 'emergency' && r.status < 5).length, t('emergencyPriority'), 'b-amber')}
    </div>
    <div class="notice info mt-1">🔒 <div>${esc(t('verifiedOnlyCreate'))}</div></div>
    <div class="section-title-row mt-2">
      <h2 style="font-size:1.15rem;margin:0">${esc(t('activeRequests'))}</h2>
      <a class="link-btn" href="#/hospital?tab=coordination">${esc(t('sbCoordination'))} →</a>
    </div>
    ${hospitalRequestsTab()}`;

  return sectionShell({
    id: 'hospital', icon: '🏥', eyebrow: t('secHospEyebrow'),
    title: t('secHospTitle'), sub: esc(t('secHospSub')) + ` — <b>${esc(h.name)}</b>`,
    tabs, active: tab, href, actions
  }, body);
}

function hospCreateTabSection() {
  if (window.APP_ROLE !== 'hospital' && window.APP_ROLE !== 'admin') {
    return `<div class="role-guard">
      <div style="font-size:2rem">🔒</div>
      <h2>${esc(t('createRequest'))}</h2>
      <p>${esc(t('verifiedOnlyCreate'))}</p>
      <button class="btn btn-primary" data-action="set-role" data-role="hospital">${esc(t('switchRole'))} → ${esc(t('roleHospital'))}</button>
    </div>` + hospCreateFormHTML();
  }
  return hospCreateFormHTML();
}

function hospCreateFormHTML() {
  return `
  <div class="detail-grid">
    <div class="card">
      <h3>📝 ${esc(t('createRequest'))}</h3>
      <form data-form="request">
        <div class="field">
          <label>${esc(t('bloodGroup'))}</label>
          <div class="group-grid" data-group-picker>
            ${BLOOD_GROUPS.map(g => `<button type="button" class="group-chip" data-group="${g}">${g}</button>`).join('')}
          </div>
          <input type="hidden" name="group" value="O-" />
        </div>
        <div class="field-row cols-3">
          <div class="field"><label>${esc(t('component'))}</label>
            <select class="select" name="component">${COMPONENTS.map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></div>
          <div class="field"><label>${esc(t('quantity'))}</label><input class="input" type="number" name="qty" min="1" max="20" value="2" /></div>
          <div class="field"><label>${esc(t('urgency'))}</label>
            <select class="select" name="urgency">${URGENCIES.map(u => `<option value="${u.id}" ${u.id === 'emergency' ? 'selected' : ''}>${esc(u.label)}</option>`).join('')}</select></div>
        </div>
        <div class="field-row cols-2">
          <div class="field"><label>${esc(t('requiredBy'))}</label><input class="input" name="requiredBy" type="datetime-local" /></div>
          <div class="field"><label>${esc(t('authorizedContact'))}</label><input class="input" name="contact" placeholder="Dr. / Blood bank in-charge" /></div>
        </div>
        <div class="field"><label>${esc(t('locationLabel'))}</label>
          <select class="select" name="area">${AREAS.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></div>
        <div class="field"><label>${esc(t('clinicalNote'))}</label><input class="input" name="note" placeholder="${esc(t('clinicalNotePh'))}" /></div>
        <div class="form-actions"><button class="btn btn-emergency" type="submit">${esc(t('createRequirement'))}</button></div>
      </form>
    </div>
    <div>
      <div class="card">
        <h3>🩸 ${esc(t('discoverCentres'))}</h3>
        ${rankCentres({ group: 'O-', component: 'whole', loc: areaById('saket') }).slice(0, 3).map(r => `
          <div class="inventory-line" style="margin-bottom:.5rem">
            <span class="label"><a href="#/centre/${r.centre.id}">${esc(r.centre.name.split('—')[0].trim())}</a></span>
            <span class="qty">${qtyLabel(r.centre, r.entry)}</span>${freshnessHTML(r.entry.updatedAtMin)}
          </div>`).join('')}
        <p class="muted" style="font-size:.8rem">${demoChip('live')}</p>
      </div>
      <div class="notice safe mt-1">🔒 <div>${esc(t('hospitalNote'))}</div></div>
    </div>
  </div>`;
}

function hospCoordinationTab() {
  const statuses = REQUEST_STATUSES;
  return `
  ${hospitalRequestsTab()}
  <div class="grid cols-3 mt-2">
    <div class="card"><h3>${esc(t('reqStatusFlow'))}</h3><p style="font-size:.87rem">${statuses.map(s => `<b>${esc(s)}</b>`).join(' → ')}</p></div>
    <div class="card"><h3>🔔 ${esc(t('notifyMatched'))}</h3><p style="font-size:.87rem">${esc(t('notifyMatchedSub'))}</p>
      <button class="btn btn-primary btn-sm" data-action="notify">${esc(t('notifyMatched'))}</button></div>
    <div class="card"><h3>📜 ${esc(t('auditLog'))}</h3>
      ${DASH.audit.slice(0, 3).map(a => `<p style="font-size:.82rem;margin:.3rem 0">${freshnessHTML(a.minutes)} — ${esc(a.action)}</p>`).join('')}
    </div>
  </div>`;
}

function hospProfileTab(h) {
  return `
  <div class="detail-grid">
    <div class="card">
      <div class="donor-row">
        ${avatarHTML('HC', 'lg')}
        <div>
          <h3 style="margin:0">${esc(h.name)}</h3>
          <div class="cc-badges" style="margin-top:.35rem">${verifiedBadge(t('verifiedHospital'))}<span class="badge badge-info">${h.beds} ${esc(t('beds'))}</span></div>
          <small class="muted">📍 ${esc(h.city)} · ${esc(window.RAKT_LIVE ? t('liveData') : t('demoData'))}</small>
        </div>
      </div>
      <dl class="kv mt-1">
        <dt>${esc(t('locationLabel'))}</dt><dd>${esc(h.city)} (broad)</dd>
        <dt>${esc(t('departments'))}</dt><dd style="text-align:right">Trauma · Surgery · Oncology · Maternity · ICU</dd>
        <dt>${esc(t('emergencyContact'))}</dt><dd>${esc(h.contact)}</dd>
        <dt>${esc(t('authorizedContact'))}</dt><dd>Dr. Priya Sharma (demo)</dd>
        <dt>${esc(t('openRequests'))}</dt><dd>${DASH.requests.filter(r => r.status < 5).length}</dd>
        <dt>${esc(t('completedRequests'))}</dt><dd>${DASH.requests.filter(r => r.status === 5).length}</dd>
      </dl>
      <div class="form-actions mt-1">
        <a class="btn btn-primary" href="#/hospital?tab=create">+ ${esc(t('createRequest'))}</a>
        <a class="btn btn-outline" href="#/dashboard/hospital">${esc(t('navHospitalDash'))} →</a>
      </div>
    </div>
    <div>
      <div class="notice safe">🔒 <div>${esc(t('noPatientData'))}</div></div>
      <div class="card mt-1">
        <h3>🧪 ${esc(t('inventoryTitle'))}</h3>
        <p class="muted" style="font-size:.85rem">${esc(t('hospitalInvNote'))}</p>
        <a class="btn btn-outline btn-sm" href="#/blood?tab=availability">${esc(t('sbAvailability'))} →</a>
      </div>
    </div>
  </div>`;
}

/* ================= 👨‍⚕️ DOCTOR ================= */
function viewDoctor(params) {
  const tab = params.tab || 'connect';
  const href = id => id === 'connect' ? '#/doctor' : `#/doctor?tab=${id}`;
  const tabs = [
    ['connect', t('sbDocConnect')],
    ['categories', t('sbDocCategories')],
    ['profile', t('sbDocProfile')]
  ];
  const actions = `<button class="btn btn-emergency btn-sm" data-action="ask-doctor">💬 ${esc(t('askDoctor'))}</button>`;

  let body;
  if (tab === 'categories') body = doctorCategoriesTab();
  else if (tab === 'profile') body = doctorProfileTab();
  else body = doctorConnectTab();

  return sectionShell({
    id: 'doctor', icon: '👨‍⚕️', eyebrow: t('secDocEyebrow'),
    title: t('secDocTitle'), sub: esc(t('secDocSub')),
    tabs, active: tab, href, actions
  }, body);
}

function doctorPhoto(d, cls) {
  if (!d.photo) return avatarHTML(d.initials, cls || 'lg');
  return `<img class="doc-photo ${cls || ''}" src="${d.photo}" alt="${esc(t('altDoctor', { name: d.name }))}"
    width="54" height="54" loading="lazy" decoding="async" />`;
}

function doctorCard(d) {
  return `
  <article class="doc-card ${d.verified ? '' : 'unverified'}">
    <div class="doc-top">
      ${doctorPhoto(d, 'lg')}
      <div>
        <h3>${esc(d.name)}</h3>
        <small class="muted">${esc(d.spec)} · ${esc(d.qualification)}</small>
        <div class="cc-badges" style="margin-top:.35rem">
          ${d.verified ? verifiedBadge(t('verifiedDoctor')) : `<span class="badge badge-stale">⚠ ${esc(t('verificationPending'))}</span>`}
          <span class="badge badge-info">${d.exp} ${esc(t('yearsExp'))}</span>
        </div>
      </div>
    </div>
    <dl class="kv doc-kv">
      <dt>${esc(t('availability'))}</dt><dd>${esc(d.availability)}</dd>
      <dt>${esc(t('languages'))}</dt><dd>${esc(d.langs)}</dd>
    </dl>
    <div class="cc-actions">
      <button class="btn btn-primary btn-sm" data-action="ask-doctor" data-id="${d.id}">💬 ${esc(t('askDoctor'))}</button>
      <a class="btn btn-ghost btn-sm" href="#/doctor?tab=profile&d=${d.id}">${esc(t('viewProfile'))} →</a>
    </div>
    ${d.verified ? '' : `<p class="muted" style="font-size:.76rem;margin:.5rem 0 0">${esc(t('unverifiedNote'))}</p>`}
  </article>`;
}

function doctorConnectTab() {
  const cat = SEC.doctorCat;
  const list = DEMO_DOCTORS.filter(d => cat === 'all' || d.category === cat);
  return `
  <div class="pill-group" style="margin-bottom:1rem">
    ${DOCTOR_CATEGORIES.map(c => `<button class="pill ${cat === c.id ? 'selected' : ''}" data-action="doc-cat" data-cat="${c.id}">${esc(c.label)}</button>`).join('')}
  </div>
  ${list.length
    ? `<div class="grid cols-2">${list.map(doctorCard).join('')}</div>`
    : emptyStateHTML('🩺', t('noDoctors'), t('noDoctorsSub'), `<button class="btn btn-outline" data-action="doc-cat" data-cat="all">${esc(t('showAllDoctors'))}</button>`)}
  <div class="notice info mt-2">ℹ️ <div>${esc(t('doctorDisclaimer'))}</div></div>`;
}

function doctorCategoriesTab() {
  return `
  <div class="grid cols-3">
    ${DOCTOR_CATEGORIES.filter(c => c.id !== 'all').map(c => {
      const n = DEMO_DOCTORS.filter(d => d.category === c.id).length;
      return `<button class="card cat-card" data-action="doc-cat-go" data-cat="${c.id}">
        <div class="card-icon">${{ general: '🩺', hematology: '🩸', cardiology: '❤️', emergency: '🚑', other: '🏥' }[c.id] || '🩺'}</div>
        <h3>${esc(c.label)}</h3>
        <p>${n} ${esc(t('verifiedDoctorsCount'))}</p>
        <span class="link-btn">${esc(t('viewProfile'))} →</span>
      </button>`;
    }).join('')}
  </div>
  <div class="notice mt-2">⚠️ <div>${esc(t('noPopularityNote'))}</div></div>`;
}

function doctorProfileTab() {
  const id = currentParams().d || 'doc1';
  const d = DEMO_DOCTORS.find(x => x.id === id) || DEMO_DOCTORS[0];
  return `
  <div class="detail-grid">
    <div class="card">
      <div class="donor-row">
        ${doctorPhoto(d, 'xl')}
        <div>
          <h3 style="margin:0">${esc(d.name)}</h3>
          <small class="muted">${esc(d.spec)}</small>
          <div class="cc-badges" style="margin-top:.4rem">
            ${d.verified ? verifiedBadge(t('verifiedDoctor')) : `<span class="badge badge-stale">⚠ ${esc(t('verificationPending'))}</span>`}
            <span class="badge badge-info">${d.exp} ${esc(t('yearsExp'))}</span>
          </div>
        </div>
      </div>
      <dl class="kv mt-1">
        <dt>${esc(t('qualification'))}</dt><dd>${esc(d.qualification)}</dd>
        <dt>${esc(t('specialization'))}</dt><dd>${esc(d.spec)}</dd>
        <dt>${esc(t('experience'))}</dt><dd>${d.exp} ${esc(t('years'))}</dd>
        <dt>${esc(t('registration'))}</dt><dd>${esc(d.reg)}</dd>
        <dt>${esc(t('availability'))}</dt><dd>${esc(d.availability)}</dd>
        <dt>${esc(t('languages'))}</dt><dd>${esc(d.langs)}</dd>
        <dt>${esc(t('verificationStatus'))}</dt><dd>${d.verified ? '✓ ' + esc(t('verifiedDoctor')) : '⏳ ' + esc(t('verificationPending'))}</dd>
      </dl>
      <div class="form-actions mt-1">
        <button class="btn btn-primary" data-action="ask-doctor" data-id="${d.id}">💬 ${esc(t('askDoctor'))}</button>
        <a class="btn btn-outline" href="#/doctor">← ${esc(t('sbDocConnect'))}</a>
      </div>
    </div>
    <div>
      <div class="notice info">ℹ️ <div>${esc(t('doctorProfileNote'))}</div></div>
      <div class="card mt-1">
        <h3>🛡️ ${esc(t('professionalInfo'))}</h3>
        <p class="muted" style="font-size:.85rem">${esc(t('professionalInfoNote'))}</p>
        <div class="field">
          <label>${esc(t('verificationStatus'))}</label>
          <span class="badge ${d.verified ? 'badge-verified' : 'badge-limited'}">${d.verified ? '✓ ' + esc(t('verified')) : '⏳ ' + esc(t('underReview'))}</span>
        </div>
      </div>
      <div class="card mt-1">
        <h3>💬 ${esc(t('askDoctor'))}</h3>
        <p class="muted" style="font-size:.85rem">${esc(t('askDoctorSub'))}</p>
        <button class="btn btn-emergency btn-block" data-action="ask-doctor" data-id="${d.id}">${esc(t('askDoctor'))}</button>
      </div>
    </div>
  </div>`;
}

/* ===== HEALTH SECTION ===== */
function viewHealth(params) {
  const tab = params.tab || 'search';
  const tabs = [
    ['search', '🩺 ' + t('healthSearch')],
    ['articles', '📚 ' + t('healthArticles')],
    ['awareness', '📣 ' + t('healthAwareness')],
    ['emergency', '🚨 ' + t('whenToSeekCare')]
  ];
  let body = '';
  if (tab === 'articles') body = healthArticlesTab();
  else if (tab === 'awareness') body = healthAwarenessTab();
  else if (tab === 'emergency') body = healthEmergencyTab();
  else body = healthSearchTab();
  const href = id => id === 'search' ? '#/health' : `#/health?tab=${id}`;
  return sectionShell({
    id: 'health', icon: '❤️',
    eyebrow: t('sectionHealth'),
    title: t('healthTitle'), sub: esc(t('healthSub')),
    actions: `<button class="btn btn-ghost-light" data-action="go" data-hash="#/doctor">${esc(t('askADoctor'))}</button>`,
    tabs, active: tab, href
  }, body);
}

function healthSearchTab() {
  const q = SEC.healthQ || '';
  let results = '';
  if (SEC.healthSearched && q) {
    results = `<div class="card mt-1">
      <div class="row-between">
        <h3>🔎 ${esc(t('searchResultsFor'))} "${esc(q)}"</h3>
        ${demoChip()}
      </div>
      <div class="notice warning mt-1">⚠️ ${esc(t('healthDisclaimer'))}</div>
      ${HEALTH_SEARCH_RESULTS.map(b => `
        <div class="hs-bucket mt-1">
          <div class="hs-bucket-head"><span class="hs-bucket-icon">${b.icon}</span><strong>${esc(t(b.bucket))}</strong></div>
          <ul class="hs-list hs-items">
            ${b.items.map(i => `<li><strong>${esc(t(i.title))}</strong><br><span class="muted" style="font-size:.8rem">${esc(i.src)}</span><br>${esc(t(i.text))}</li>`).join('')}
          </ul>
        </div>`).join('')}
      <div class="notice info mt-1">ℹ️ ${esc(t('noDiagnosisNote'))}</div>
      <div class="row mt-1" style="gap:.6rem;flex-wrap:wrap">
        <button class="btn btn-primary" data-action="go" data-hash="#/doctor">${esc(t('askADoctor'))}</button>
        <button class="btn btn-ghost" data-action="go" data-hash="#/blood?tab=emergency">${esc(t('whenToSeekCare'))}</button>
      </div>
    </div>`;
  } else {
    results = `<div class="card mt-1">${emptyStateHTML('🔎', t('healthSearchHintTitle'), t('healthSearchHintSub'))}</div>`;
  }
  return `<div class="grid-2">
    <div class="card">
      <h3>🩺 ${esc(t('healthSearch'))}</h3>
      <p class="muted" style="font-size:.85rem">${esc(t('healthSearchSub'))}</p>
      <form data-form="health-search">
        <div class="field">
          <label>${esc(t('healthSearchPlaceholder'))}</label>
          <input type="text" name="hq" value="${esc(q)}" placeholder="${esc(t('healthSearchPlaceholder'))}" autocomplete="off">
        </div>
        <button class="btn btn-cta btn-block" type="submit">${esc(t('searchHealth'))}</button>
      </form>
      <div class="notice warning mt-1">⚠️ ${esc(t('healthDisclaimer'))}</div>
      <div class="mt-1" style="display:flex;gap:.5rem;flex-wrap:wrap">
        ${['feverDonation', 'afterCare', 'whoCanDonate', 'ironLevels'].map(k =>
          `<button class="chip chip-btn" data-action="health-quick" data-q="${esc(t(k))}">${esc(t(k))}</button>`).join('')}
      </div>
    </div>
    <div>${results}</div>
  </div>`;
}

function healthArticlesTab() {
  return `<div class="grid-3">
    ${HEALTH_ARTICLES.map(a => `
      <article class="card art-card">
        <div class="art-icon">${a.icon || '📚'}</div>
        <span class="badge badge-soft">${esc(t(a.tag))}</span>
        <h3 class="mt-1">${esc(t(a.title))}</h3>
        <p class="muted" style="font-size:.85rem">${esc(t(a.excerpt))}</p>
        <div class="row-between mt-1">
          <span class="muted" style="font-size:.75rem">${esc(t('readTime'))}: ${a.mins} min</span>
          <button class="btn btn-ghost btn-sm" data-action="read-article" data-id="${a.id}">${esc(t('readMore'))}</button>
        </div>
      </article>`).join('')}
  </div>
  <div class="notice info mt-1">ℹ️ ${esc(t('healthDisclaimer'))}</div>`;
}

function healthAwarenessTab() {
  return `<div class="grid-3">
    ${HEALTH_AWARENESS.map(w => `
      <div class="card aw-card">
        <div class="aw-icon">${w.icon}</div>
        <h3>${esc(t(w.title))}</h3>
        <p class="muted" style="font-size:.85rem">${esc(t(w.text))}</p>
        <span class="badge badge-soft">${esc(t('awareness'))}</span>
      </div>`).join('')}
  </div>`;
}

function healthEmergencyTab() {
  return `<div class="grid-2">
    <div class="card">
      <h3>🚨 ${esc(t('whenToSeekCare'))}</h3>
      <p class="muted" style="font-size:.85rem">${esc(t('whenToSeekCareSub'))}</p>
      <ul class="hs-list mt-1">
        <li>${esc(t('seekCare1'))}</li>
        <li>${esc(t('seekCare2'))}</li>
        <li>${esc(t('seekCare3'))}</li>
        <li>${esc(t('seekCare4'))}</li>
      </ul>
      <div class="notice warning mt-1">⚠️ ${esc(t('healthDisclaimer'))}</div>
      <button class="btn btn-emergency btn-block mt-1" data-action="emergency-open">${esc(t('emergencyHelp'))}</button>
    </div>
    <div class="card">
      <h3>🩸 ${esc(t('bloodSafetyBasics'))}</h3>
      <p class="muted" style="font-size:.85rem">${esc(t('bloodSafetySub'))}</p>
      <ul class="hs-list mt-1">
        <li>${esc(t('safety1'))}</li>
        <li>${esc(t('safety2'))}</li>
        <li>${esc(t('safety3'))}</li>
      </ul>
      <button class="btn btn-primary btn-block mt-1" data-action="go" data-hash="#/doctor">${esc(t('askADoctor'))}</button>
    </div>
  </div>`;
}

/* ===== COMMUNITY SECTION ===== */
function viewCommunity(params) {
  const tab = params.tab || 'foryou';
  const tbIcons = { foryou: '✨', stories: '📖', camps: '🏕️', awareness: '📣', orgs: '🌐' };
  const tabs = COMMUNITY_TABS.map(tb => [tb.id, (tbIcons[tb.id] || '') + ' ' + t('tab_' + tb.id)]);
  let body = '';
  if (tab === 'stories') body = communityStoriesTab();
  else if (tab === 'camps') body = communityCampsTab();
  else if (tab === 'awareness') body = communityAwarenessTab();
  else if (tab === 'orgs') body = communityOrgsTab();
  else body = communityForYouTab();
  const href = id => id === 'foryou' ? '#/community' : `#/community?tab=${id}`;
  return sectionShell({
    id: 'community', icon: '🌐',
    eyebrow: t('sectionCommunity'),
    title: t('communityTitle'), sub: esc(t('communitySub')),
    actions: `<button class="btn btn-ghost-light" data-action="go" data-hash="#/community?tab=stories">${esc(t('shareStory'))}</button>`,
    tabs, active: tab, href
  }, body);
}

function postCardHTML(p) {
  const liked = !!SEC.likes[p.id];
  const saved = !!SEC.saves[p.id];
  return `<article class="card post-card">
    <div class="post-head">
      ${avatarHTML(p.initials, 'avatar-sm')}
      <div class="post-meta">
        <strong>${esc(p.author)}</strong>
        <span class="muted" style="font-size:.75rem">${esc(t(p.badge))} · ${esc(t('postedAgo', { n: p.time }))} ${demoChip('live')}</span>
      </div>
      <span class="badge badge-soft">${esc(t(p.type))}</span>
    </div>
    <p class="post-body">${esc(t(p.caption))}</p>
    <div class="post-actions">
      <button class="post-btn ${liked ? 'is-on' : ''}" data-action="post-like" data-id="${p.id}">❤️ ${t('likes')} <b>${(p.likes || 0) + (liked ? 1 : 0)}</b></button>
      <button class="post-btn" data-action="post-comment" data-id="${p.id}">💬 ${t('comments')} <b>${p.comments || 0}</b></button>
      <button class="post-btn ${saved ? 'is-on' : ''}" data-action="post-save" data-id="${p.id}">🔖 ${t('save')}</button>
      <span class="post-note">${esc(t('noTrustScoreNote'))}</span>
    </div>
  </article>`;
}

function communityForYouTab() {
  return `<div class="grid-2">
    <div>
      ${COMMUNITY_POSTS.slice(0, 2).map(postCardHTML).join('')}
    </div>
    <div>
      <div class="card">
        <div class="row-between"><h3>🏕️ ${esc(t('upcomingCamps'))}</h3>${demoChip()}</div>
        ${BLOOD_CAMPS.map(c => campRowHTML(c)).join('')}
        <button class="btn btn-ghost btn-block mt-1" data-action="go" data-hash="#/community?tab=camps">${esc(t('viewAllCamps'))}</button>
      </div>
      <div class="card mt-1">
        <h3>🌐 ${esc(t('verifiedOrgs'))}</h3>
        ${COMMUNITY_ORGS.map(o => `<div class="row-between mt-1"><div><strong>${esc(o.name)}</strong><br><span class="muted" style="font-size:.78rem">${esc(o.kind)}</span></div>${verifiedBadge(t('verifiedOrg'))}</div>`).join('')}
      </div>
    </div>
  </div>`;
}

function communityStoriesTab() {
  return `<div class="grid-2">
    <div>${COMMUNITY_POSTS.map(postCardHTML).join('')}</div>
    <div class="card">
      <h3>✍️ ${esc(t('shareStory'))}</h3>
      <p class="muted" style="font-size:.85rem">${esc(t('shareStorySub'))}</p>
      <div class="notice info">ℹ️ ${esc(t('noPatientDataNote'))}</div>
      <button class="btn btn-primary btn-block mt-1" data-action="share-story">${esc(t('shareStory'))}</button>
    </div>
  </div>`;
}

function campRowHTML(c) {
  const reg = !!SEC.campsReg[c.id];
  return `<div class="camp-row">
    <div class="camp-date"><strong>${esc(c.date)}</strong><span>${esc(c.time)}</span></div>
    <div class="camp-info">
      <strong>${esc(c.name)}</strong>
      <span class="muted" style="font-size:.78rem">📍 ${esc(c.area)} · ${esc(t('seats'))}: ${c.slots} (${c.registered} ${esc(t('registered'))})</span>
    </div>
    ${reg
      ? `<span class="badge badge-verified">✓ ${esc(t('registered'))}</span>`
      : `<button class="btn btn-cta btn-sm" data-action="camp-register" data-id="${c.id}">${esc(t('register'))}</button>`}
  </div>`;
}

function communityCampsTab() {
  return `<div class="card">
    <div class="row-between"><h3>🏕️ ${esc(t('bloodCamps'))}</h3>${demoChip()}</div>
    <p class="muted" style="font-size:.85rem">${esc(t('campsSub'))}</p>
    ${BLOOD_CAMPS.map(campRowHTML).join('')}
  </div>`;
}

function communityAwarenessTab() {
  return `<div class="grid-3">
    ${HEALTH_ARTICLES.map(a => `
      <article class="card art-card">
        <div class="art-icon">${a.icon || '📚'}</div>
        <h3 class="mt-1">${esc(t(a.title))}</h3>
        <p class="muted" style="font-size:.85rem">${esc(t(a.excerpt))}</p>
        <button class="btn btn-ghost btn-sm mt-1" data-action="read-article" data-id="${a.id}">${esc(t('readMore'))}</button>
      </article>`).join('')}
    ${HEALTH_AWARENESS.map(w => `
      <div class="card aw-card">
        <div class="aw-icon">${w.icon}</div>
        <h3>${esc(t(w.title))}</h3>
        <p class="muted" style="font-size:.85rem">${esc(t(w.text))}</p>
      </div>`).join('')}
  </div>
  <div class="notice info mt-1">ℹ️ ${esc(t('healthDisclaimer'))}</div>`;
}

function communityOrgsTab() {
  return `<div class="grid-2">
    ${COMMUNITY_ORGS.map(o => `
      <div class="card org-card">
        <div class="row-between">
          <div class="row" style="gap:.7rem;align-items:center">
            ${avatarHTML(o.initials, 'avatar-md')}
            <div><strong>${esc(o.name)}</strong><br><span class="muted" style="font-size:.78rem">${esc(o.kind)}</span></div>
          </div>
          ${verifiedBadge(t('verifiedOrg'))}
        </div>
        <p class="muted mt-1" style="font-size:.84rem">${esc(t(o.about))}</p>
        <div class="row mt-1" style="gap:.5rem;flex-wrap:wrap">
          <span class="badge badge-soft">🏕️ ${o.camps} ${esc(t('campsHosted'))}</span>
          <span class="badge badge-soft">👥 ${o.donors} ${esc(t('donorsJoined'))}</span>
        </div>
        <button class="btn btn-ghost btn-block mt-1" data-action="org-view" data-id="${o.id}">${esc(t('viewProfile'))}</button>
      </div>`).join('')}
  </div>`;
}

/* ===== PROFILE SECTION ===== */
function viewProfile(params) {
  const tab = params.tab || 'account';
  const tabs = [
    ['account', '👤 ' + t('myProfile')],
    ['security', '🔒 ' + t('security')],
    ['notifications', '🔔 ' + t('notifications')],
    ['language', '🌐 ' + t('language')]
  ];
  let body = '';
  if (tab === 'security') body = profileSecurityTab();
  else if (tab === 'notifications') body = profileNotificationsTab();
  else if (tab === 'language') body = profileLanguageTab();
  else body = profileAccountTab();
  const href = id => id === 'account' ? '#/profile' : `#/profile?tab=${id}`;
  return sectionShell({
    id: 'profile', icon: '👤',
    eyebrow: t('sectionProfile'),
    title: t('profileTitle'), sub: esc(t('profileSub')),
    actions: '', tabs, active: tab, href
  }, body);
}

function profileAccountTab() {
  const p = DEMO_PROFILE;
  const role = APP_ROLE || 'patient';
  return `<div class="grid-2">
    <div class="card">
      <div class="profile-hero">
        ${avatarHTML('RD', 'avatar-xl')}
        <div>
          <h3>${esc(p.name)}</h3>
          <p class="muted" style="font-size:.85rem">${esc(p.email)}</p>
          <span class="badge badge-role">${esc(t('account_' + role))}</span>
        </div>
      </div>
      <div class="kv mt-1">
        <div><span>${esc(t('mobile'))}</span><b>${esc(p.mobile)}</b></div>
        <div><span>${esc(t('area'))}</span><b>${esc(p.area)}</b></div>
        <div><span>${esc(t('accountType'))}</span><b>${esc(t('account_' + role))}</b></div>
        <div><span>${esc(t('memberSince'))}</span><b>${esc(p.joined)}</b></div>
      </div>
      <div class="notice info mt-1">ℹ️ ${esc(t('profilePrivacyNote'))}</div>
    </div>
    <div class="card">
      <h3>⚙️ ${esc(t('settings'))}</h3>
      <nav class="profile-menu mt-1">
        ${PROFILE_MENU.map(m => `
          <button class="profile-menu-item" data-action="profile-menu" data-key="${m[0]}">
            <span class="pm-icon">${esc(m[1].split(' ')[0])}</span>
            <span class="pm-label">${esc(t(m[1].split(' ').slice(1).join(' ')))}</span>
            <span class="pm-arrow">›</span>
          </button>`).join('')}
      </nav>
      <button class="btn btn-ghost btn-block mt-1" data-action="logout">${esc(t('logout'))}</button>
    </div>
  </div>`;
}

function profileSecurityTab() {
  return `<div class="grid-2">
    <div class="card">
      <h3>🔒 ${esc(t('changePassword'))}</h3>
      <form data-form="change-password" class="mt-1">
        <div class="field"><label>${esc(t('currentPassword'))}</label><input type="password" name="cur" required></div>
        <div class="field"><label>${esc(t('newPassword'))}</label><input type="password" name="nw" required minlength="8"></div>
        <div class="field"><label>${esc(t('confirmPassword'))}</label><input type="password" name="cnf" required minlength="8"></div>
        <button class="btn btn-primary btn-block" type="submit">${esc(t('updatePassword'))}</button>
      </form>
    </div>
    <div>
      <div class="card">
        <div class="row-between"><h3>📱 ${esc(t('mobileEmail'))}</h3>${verifiedBadge('id')}</div>
        <div class="kv mt-1">
          <div><span>${esc(t('mobile'))}</span><b>${esc(DEMO_PROFILE.mobile)}</b></div>
          <div><span>${esc(t('email'))}</span><b>${esc(DEMO_PROFILE.email)}</b></div>
        </div>
        <div class="row mt-1" style="gap:.6rem;flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" data-action="sec-change" data-what="mobile">${esc(t('changeMobile'))}</button>
          <button class="btn btn-ghost btn-sm" data-action="sec-change" data-what="email">${esc(t('changeEmail'))}</button>
        </div>
      </div>
      <div class="card mt-1">
        <div class="row-between">
          <h3>🔐 ${esc(t('twoFactor'))}</h3>
          <button class="btn btn-sm ${SEC.twoFA ? 'btn-primary' : 'btn-cta'}" data-action="toggle-2fa">${SEC.twoFA ? esc(t('enabled')) : esc(t('enable'))}</button>
        </div>
        <p class="muted mt-1" style="font-size:.85rem">${esc(t('twoFactorSub'))}</p>
      </div>
      <div class="notice warning mt-1">⚠️ ${esc(t('securityNote'))}</div>
    </div>
  </div>`;
}

function profileNotificationsTab() {
  const items = [
    ['🔔', t('notifAlerts'), t('notifAlertsSub')],
    ['🏕️', t('notifCamps'), t('notifCampsSub')],
    ['📰', t('notifStories'), t('notifStoriesSub')],
    ['🩸', t('notifRequests'), t('notifRequestsSub')]
  ];
  return `<div class="card">
    <h3>🔔 ${esc(t('notifications'))}</h3>
    ${items.map((it, i) => `
      <div class="row-between mt-1 notif-row">
        <div class="row" style="gap:.7rem;align-items:center"><span style="font-size:1.2rem">${it[0]}</span>
          <div><strong>${esc(it[1])}</strong><br><span class="muted" style="font-size:.78rem">${esc(it[2])}</span></div>
        </div>
        <label class="switch"><input type="checkbox" data-action="notif-toggle" data-i="${i}" checked><span class="switch-track"></span></label>
      </div>`).join('')}
  </div>`;
}

function profileLanguageTab() {
  return `<div class="card">
    <h3>🌐 ${esc(t('language'))}</h3>
    <p class="muted" style="font-size:.85rem">${esc(t('languageSub'))}</p>
    <div class="row mt-1" style="gap:.7rem">
      <button class="btn ${LANG === 'en' ? 'btn-primary' : 'btn-ghost'}" data-action="set-lang" data-lang="en">English</button>
      <button class="btn ${LANG === 'hi' ? 'btn-primary' : 'btn-ghost'}" data-action="set-lang" data-lang="hi">हिन्दी</button>
    </div>
    <div class="notice info mt-1">ℹ️ ${esc(t('languageNote'))}</div>
  </div>`;
}

/* ================= WELCOME (first-time UX) ================= */
function viewWelcome() {
  const name = DEMO_PROFILE.name.split(' ')[0];
  const actions = [
    { icon: '🩸', title: t('welcomeFindBlood'), sub: t('welcomeFindBloodSub'), hash: '#/search', tone: 'primary' },
    { icon: '🚨', title: t('welcomeEmergency'), sub: t('welcomeEmergencySub'), hash: '#/blood?tab=emergency', tone: 'emergency' },
    { icon: '👥', title: t('welcomeFindDonor'), sub: t('welcomeFindDonorSub'), hash: '#/donor?tab=alerts', tone: 'cta' },
    { icon: '🏥', title: t('welcomeHospitalReq'), sub: t('welcomeHospitalReqSub'), hash: '#/hospital?tab=create', tone: 'outline' },
    { icon: '👨‍⚕️', title: t('welcomeAskDoctor'), sub: t('welcomeAskDoctorSub'), hash: '#/doctor', tone: 'outline' },
    { icon: '❤️', title: t('welcomeHealthInfo'), sub: t('welcomeHealthInfoSub'), hash: '#/health', tone: 'outline' }
  ];
  return `
  <section class="welcome-page">
    <div class="welcome-hero">
      <div class="container">
        <p class="welcome-hi">${esc(t('welcomeHi', { name: name }))} 👋</p>
        <h1>${esc(t('welcomeWhatDoYouNeed'))}</h1>
        <p class="welcome-sub">${esc(t('welcomeSub'))} ${demoChip('live')}</p>
        <div class="welcome-actions">
          ${actions.map(a => `
            <a class="welcome-card wc-${a.tone}" href="${a.hash}">
              <span class="wc-icon">${a.icon}</span>
              <span class="wc-text"><strong>${esc(a.title)}</strong><small>${esc(a.sub)}</small></span>
              <span class="wc-arrow">→</span>
            </a>`).join('')}
        </div>
        <div class="welcome-foot">
          <button class="btn btn-ghost btn-sm" data-action="welcome-dismiss">${esc(t('browseFullSite'))}</button>
          <a class="btn btn-ghost btn-sm" href="#/about">${esc(t('navHowItWorks'))}</a>
        </div>
      </div>
    </div>
    <div class="container section">
      <div class="section-title-row">
        <h2 style="font-size:1.15rem;margin:0">${esc(t('welcomeCommunityPreview'))}</h2>
        <a class="link-btn" href="#/community">${esc(t('sectionCommunity'))} →</a>
      </div>
      ${COMMUNITY_POSTS.slice(0, 2).map(postCardHTML).join('')}
      <div class="card mt-1">
        <div class="row-between"><h3>🏕️ ${esc(t('upcomingCamps'))}</h3>${demoChip()}</div>
        ${BLOOD_CAMPS.map(c => campRowHTML(c)).join('')}
      </div>
    </div>
  </section>`;
}

/* ================= EMERGENCY HELP MODAL (markup for index.html) ================= */
function emergencyModalHTML() {
  const opts = [
    { icon: '🩸', title: t('emgOptFindBlood'), sub: t('emgOptFindBloodSub'), hash: '#/search?emergency=1' },
    { icon: '📝', title: t('emgOptCreateRequest'), sub: t('emgOptCreateRequestSub'), hash: '#/blood?tab=emergency' },
    { icon: '👥', title: t('emgOptFindDonor'), sub: t('emgOptFindDonorSub'), hash: '#/donor?tab=alerts' },
    { icon: '🏢', title: t('emgOptContactCentre'), sub: t('emgOptContactCentreSub'), hash: '#/centres' }
  ];
  return `
  <div class="modal-backdrop" id="emergencyModal" hidden>
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="emgModalTitle">
      <div class="modal-head">
        <div>
          <span class="eyebrow">🤝 ${esc(t('emergencyHelpEyebrow'))}</span>
          <h2 id="emgModalTitle">${esc(t('emergencyHelpTitle'))}</h2>
          <p class="muted" style="font-size:.87rem;margin:.2rem 0 0">${esc(t('emergencyHelpSub'))}</p>
        </div>
        <button class="modal-x" data-action="emergency-close" aria-label="${esc(t('close'))}">✕</button>
      </div>
      <div class="modal-opts">
        ${opts.map(o => `<a class="modal-opt" href="${o.hash}" data-action="emergency-close">
          <span class="mo-icon">${o.icon}</span>
          <span><strong>${esc(o.title)}</strong><small>${esc(o.sub)}</small></span>
          <span class="mo-arrow">→</span>
        </a>`).join('')}
      </div>
      <div class="modal-foot">
        <a class="btn btn-dark btn-sm" href="tel:108">📞 ${esc(t('helpline108'))}</a>
        <a class="btn btn-outline btn-sm" href="tel:104">📞 ${esc(t('helpline104'))}</a>
        <span class="muted" style="font-size:.78rem">${esc(t('emergencyModalNote'))}</span>
      </div>
    </div>
  </div>`;
}

/* ===== MORE SECTIONS APPEND HERE ===== */
