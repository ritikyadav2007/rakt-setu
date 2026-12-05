/* ============================================================
   RaktSetu — views.js
   All page renderers. Each returns an HTML string; app.js's
   router mounts it into #app and binds delegated events.
   ============================================================ */

const DASH = {
  centreId: 'c1',
  centreTab: 'inventory',
  hospitalTab: 'requests',
  adminTab: 'queue',
  centreFilter: '',
  requests: null,
  queue: null,
  reports: null,
  audit: null
};

function dashInit() {
  DASH.requests = BLOOD_REQUESTS.map(r => ({ ...r, matched: [...r.matched] }));
  DASH.queue = VERIFICATION_QUEUE.map(q => ({ ...q }));
  DASH.reports = USER_REPORTS.map(r => ({ ...r }));
  DASH.audit = AUDIT_LOG.map(a => ({ ...a }));
}

/* ---------------- shared fragments ---------------- */

function emergencyNoteHTML() {
  return `
    <div class="emergency-banner">
      <span class="icon">🚨</span>
      <div><strong>${esc(t('emergencyMode'))}.</strong> ${esc(t('emergencyNote'))}</div>
    </div>`;
}

function searchFormHTML(opts = {}) {
  const p = opts.params || {};
  const group = p.group || '';
  const component = p.component || '';
  const area = p.area || '';
  const qty = p.qty || 2;
  const urgency = p.urgency || (p.emergency ? 'emergency' : 'routine');
  const locName = p.locName || '';
  const compact = !!opts.compact;

  return `
  <form data-form="search" class="field">
    ${p.emergency || urgency === 'emergency' ? emergencyNoteHTML() : ''}

    <div class="field">
      <label>${esc(t('bloodGroup'))}</label>
      <div class="group-grid" data-group-picker>
        ${BLOOD_GROUPS.map(g => `
          <button type="button" class="group-chip ${group === g ? 'selected' : ''}" data-group="${g}">${g}</button>`).join('')}
      </div>
      <input type="hidden" name="group" value="${esc(group)}" />
    </div>

    <div class="field-row cols-2">
      <div class="field">
        <label>${esc(t('component'))}</label>
        <select class="select" name="component" aria-label="${esc(t('component'))}">
          <option value="">— any component —</option>
          ${COMPONENTS.map(c => `<option value="${c.id}" ${component === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label>${esc(t('quantity'))}</label>
        <input class="input" type="number" name="qty" min="1" max="20" value="${esc(qty)}" aria-label="${esc(t('quantity'))}" />
      </div>
    </div>

    <div class="field">
      <label>${esc(t('locationLabel'))}</label>
      <div class="field-row cols-2">
        <select class="select" name="area" aria-label="${esc(t('locationLabel'))}">
          <option value="">${esc(t('selectArea'))}</option>
          ${AREAS.map(a => `<option value="${a.id}" ${area === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-outline" data-action="use-location">📍 ${esc(t('useMyLocation'))}</button>
      </div>
      ${locName ? `<small class="muted">Using: ${esc(locName)}</small>` : ''}
      <input type="hidden" name="lat" value="${p.lat ?? ''}" />
      <input type="hidden" name="lng" value="${p.lng ?? ''}" />
      <input type="hidden" name="locName" value="${esc(locName)}" />
    </div>

    <div class="field">
      <label>${esc(t('urgency'))}</label>
      <div class="pill-group" data-urgency-picker>
        ${URGENCIES.map(u => `
          <button type="button" class="pill ${u.id === 'emergency' ? 'urgent' : ''} ${urgency === u.id ? 'selected' : ''}" data-urgency="${u.id}">${esc(u.label)}</button>`).join('')}
      </div>
      <input type="hidden" name="urgency" value="${esc(urgency)}" />
    </div>

    <div class="form-actions">
      <button type="submit" class="btn btn-emergency ${compact ? '' : 'btn-lg'} btn-block">${compact ? '🔍 ' : '🩸 '}${esc(t('searchBtn'))}</button>
    </div>
    <p class="form-note">${esc(t('reportedNotGuaranteed'))}</p>
  </form>`;
}

function aiBoxHTML() {
  return `
  <div class="ai-box">
    <h3>✨ ${esc(t('aiTitle'))}</h3>
    <p class="card-hint">${esc(t('aiHint'))}</p>
    <div class="ai-row">
      <input class="input" id="aiInput" placeholder="${esc(t('aiPlaceholder'))}" autocomplete="off" aria-label="${esc(t('aiTitle'))}" />
      <button class="btn btn-primary" data-action="ai-parse">${esc(t('aiGo'))}</button>
    </div>
    <div class="ai-chips">
      <span style="font-size:.76rem;color:#8b95ad;align-self:center">${esc(t('aiExamples'))}</span>
      ${AI_SAMPLES.map(s => `<button data-action="ai-sample" data-sample="${esc(s)}">${esc(s.length > 42 ? s.slice(0, 40) + '…' : s)}</button>`).join('')}
    </div>
    <div id="aiConfirmSlot"></div>
  </div>`;
}

function centreCardHTML(row, opts = {}) {
  const { centre, entry, distance, score, entries } = row;
  const dLabel = distance == null
    ? `<span class="cc-distance muted">${esc(t('distanceUnknown'))}</span>`
    : `<span class="cc-distance">📍 ${esc(t('kmAway', { n: distance.toFixed(1) }))}</span>`;

  return `
  <article class="centre-card">
    <div class="cc-top">
      <div>
        <h3 class="cc-name"><a href="#/centre/${centre.id}">${esc(centre.name)}</a></h3>
        <div class="cc-badges">
          ${centre.verified ? `<span class="badge badge-verified">✓ ${esc(t('verifiedOnly').replace(' centres only', ''))}</span>` : `<span class="badge badge-stale">Verification pending</span>`}
          <span class="badge ${centre.operating ? 'badge-open' : 'badge-closed'}">${centre.operating ? '● ' + esc(t('open')) : '○ ' + esc(t('closed'))}</span>
          <span class="badge badge-info">${esc(centre.type)}</span>
        </div>
      </div>
      ${dLabel}
    </div>

    <p class="cc-meta">📍 ${esc(centre.address)} <span>· ${esc(centre.hours)}</span></p>

    <div class="inventory-line">
      <span class="label">${esc(entry.group)} · ${esc(componentLabel(entry.component))}</span>
      ${statusBadge(entry.status)}
      <span class="qty">${centreClosed(centre) ? esc(t('callToConfirm')) : esc(t('unitsReported', { n: entry.qty, s: entry.qty === 1 ? '' : 's' }))}</span>
      ${freshnessHTML(entry.updatedAtMin)}
    </div>

    <div class="cc-actions">
      <a class="btn btn-dark btn-sm" href="tel:${centre.phone}">📞 ${esc(t('call'))}</a>
      <a class="btn btn-outline btn-sm" href="${mapsUrl(centre)}" target="_blank" rel="noopener">🧭 ${esc(t('directions'))}</a>
      <a class="btn btn-ghost btn-sm" href="#/centre/${centre.id}">${esc(t('details'))} →</a>
      <button class="btn btn-ghost btn-sm" data-action="share" data-centre="${centre.id}">↗ ${esc(t('shareResult'))}</button>
    </div>

    <div class="cc-score">${esc(t('bestMatchNote', { s: score }))} · ${entries.length} matching row${entries.length > 1 ? 's' : ''}</div>
  </article>`;
}

/* ---------------- HOME ---------------- */
function heroSlides() {
  return [
    {
      eyebrow: t('car1e'), h: t('car1h'), s: t('car1s'), cta: t('car1cta'),
      href: '#/search?emergency=1', ctaClass: 'btn-emergency',
      art: `
        <div class="art-map">
          <svg viewBox="0 0 420 270" aria-hidden="true">
            <rect x="0" y="0" width="420" height="270" rx="18" fill="#fff"/>
            <g stroke="#e8edf5" stroke-width="7" stroke-linecap="round">
              <path d="M-10 70h440M-10 150h440M-10 230h440M70 -10v290M180 -10v290M300 -10v290"/>
            </g>
            <g stroke="#cdd8ea" stroke-width="3" fill="none">
              <path d="M0 210 110 210 110 120 240 120 240 40 420 40"/>
            </g>
            <path d="M40 235 C 120 235, 130 150, 205 148 S 320 96, 366 64" stroke="#e53935" stroke-width="3.5" stroke-dasharray="9 8" fill="none" stroke-linecap="round"/>
            <g class="pin pin-a" transform="translate(188 118)">
              <path d="M17 0C9.8 0 4 5.8 4 13c0 9.5 13 24 13 24s13-14.5 13-24C30 5.8 24.2 0 17 0z" fill="#d32f2f"/>
              <circle cx="17" cy="13" r="5.4" fill="#fff"/>
            </g>
            <g class="pin pin-b" transform="translate(348 34)">
              <path d="M14 0C8 0 3 4.8 3 10.8c0 7.9 11 20 11 20s11-12.1 11-20C25 4.8 20 0 14 0z" fill="#0d2b6b"/>
              <circle cx="14" cy="10.8" r="4.5" fill="#fff"/>
            </g>
            <g class="pin pin-c" transform="translate(58 208)">
              <path d="M14 0C8 0 3 4.8 3 10.8c0 7.9 11 20 11 20s11-12.1 11-20C25 4.8 20 0 14 0z" fill="#2e7d32"/>
              <circle cx="14" cy="10.8" r="4.5" fill="#fff"/>
            </g>
          </svg>
          <div class="art-float-card fc1"><span class="dot-g"></span> O+ reported · <b>2.4 km</b></div>
          <div class="art-float-card fc2">⏱ Updated <b>4 min ago</b></div>
        </div>`
    },
    {
      eyebrow: t('car2e'), h: t('car2h'), s: t('car2s'), cta: t('car2cta'),
      href: '#/donor', ctaClass: 'btn-primary',
      art: `
        <div class="art-phone-wrap">
          <div class="phone" aria-hidden="true">
            <div class="phone-notch"></div>
            <div class="phone-screen">
              <div class="ps-head"><span class="ps-drop">🩸</span> RaktSetu <small>${esc(t('navDonor'))}</small></div>
              <div class="ps-label">${esc(t('donorAlerts'))}</div>
              <div class="ps-card"><b>${esc(t('artDonorAlertTitle'))}</b><span class="ps-meta">${esc(t('artDonorAlertSub'))}</span></div>
              <div class="ps-actions"><span class="ps-btn on">✓ ${esc(t('iCanHelp'))}</span><span class="ps-btn">${esc(t('donorCantHelp') || t('close'))}</span></div>
              <div class="ps-card"><b>${esc(t('artDonorEta'))}</b><span class="ps-meta">${esc(t('artDonorEtaSub'))}</span></div>
            </div>
          </div>
          <div class="art-float-card fc3">🔔 ${esc(t('artOptInDonors'))}</div>
        </div>`
    },
    {
      eyebrow: t('car3e'), h: t('car3h'), s: t('car3s'), cta: t('car3cta'),
      href: '#/hospital', ctaClass: 'btn-outline',
      art: `
        <div class="art-network">
          <svg viewBox="0 0 420 270" aria-hidden="true">
            <g stroke="#c6d4ee" stroke-width="2.5" fill="none" stroke-dasharray="7 7" class="net-lines">
              <path d="M88 70 210 135M88 210 210 135M340 62 210 135M340 205 210 135"/>
            </g>
            <g class="net-node" transform="translate(38 40)">
              <rect width="100" height="62" rx="12" fill="#fff" stroke="#e5e7eb"/>
              <text x="50" y="27" text-anchor="middle" font-size="17">🧑‍⚕️</text>
              <text x="50" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#3d434e">Patient</text>
            </g>
            <g class="net-node" transform="translate(38 180)">
              <rect width="100" height="62" rx="12" fill="#fff" stroke="#e5e7eb"/>
              <text x="50" y="27" text-anchor="middle" font-size="17">🏥</text>
              <text x="50" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#3d434e">Hospital</text>
            </g>
            <g class="net-node" transform="translate(292 32)">
              <rect width="100" height="62" rx="12" fill="#fff" stroke="#e5e7eb"/>
              <text x="50" y="27" text-anchor="middle" font-size="17">🩸</text>
              <text x="50" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#3d434e">Blood Centre</text>
            </g>
            <g class="net-node" transform="translate(292 176)">
              <rect width="100" height="62" rx="12" fill="#fff" stroke="#e5e7eb"/>
              <text x="50" y="27" text-anchor="middle" font-size="17">📱</text>
              <text x="50" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#3d434e">Volunteer</text>
            </g>
            <g class="net-hub" transform="translate(210 135)">
              <circle r="40" fill="#d32f2f"/>
              <circle r="40" fill="none" stroke="#ffcdd2" stroke-width="3" class="hub-pulse"/>
              <text y="6" text-anchor="middle" font-size="22">🩸</text>
              <text y="60" text-anchor="middle" font-size="12" font-weight="800" fill="#b71c1c">RaktSetu</text>
            </g>
          </svg>
        </div>`
    },
    {
      eyebrow: t('car4e'), h: t('car4h'), s: t('car4s'), cta: t('car4cta'),
      href: '#/doctor', ctaClass: 'btn-primary',
      art: doctorSlideArt()
    },
    {
      eyebrow: t('car5e'), h: t('car5h'), s: t('car5s'), cta: t('car5cta'),
      href: '#/community?tab=camps', ctaClass: 'btn-dark',
      art: campSlideArt()
    }
  ];
}

/* slide art — verified doctor / health guidance */
function doctorSlideArt() {
  const d = DEMO_DOCTORS.find(x => x.verified) || DEMO_DOCTORS[0];
  return `
    <div class="art-card-wrap">
      <div class="art-doctor-card" aria-hidden="true">
        <div class="adc-head">
          <img src="assets/images/doc-meera.jpg" alt="" width="120" height="120" loading="lazy" decoding="async" />
          <div class="adc-id">
            <b>${esc(d.name)}</b>
            <small>${esc(d.spec)} · ${esc(t('artYearsExp', { n: d.exp }))}</small>
          </div>
          <span class="badge badge-verified">✓ ${esc(t('tiVerifiedDoctor'))}</span>
        </div>
        <div class="adc-bubble q">“${esc(t('healthSearchPlaceholder'))}”</div>
        <div class="adc-bubble a">${esc(t('healthDisclaimer'))}</div>
        <div class="adc-actions"><span class="adc-btn">💬 ${esc(t('artAskDoctorCta'))}</span><span class="adc-btn ghost">${esc(t('readMore'))} →</span></div>
        <span class="ac-sample">${esc(t('acSample'))}</span>
      </div>
      <div class="art-float-card fc4">🩺 ${esc(t('tiVerifiedDoctor'))}</div>
    </div>`;
}

/* slide art — donation camp & community */
function campSlideArt() {
  const c = BLOOD_CAMPS[0];
  const pct = Math.round((c.registered / c.slots) * 100);
  return `
    <div class="art-card-wrap">
      <div class="art-camp-card" aria-hidden="true">
        <img src="assets/images/camp-blood-donation.jpg" alt="" width="640" height="420" loading="lazy" decoding="async" />
        <div class="acc-body">
          <div class="acc-top">
            <span class="badge badge-verified">✓ ${esc(t('verifiedOrg'))}</span>
            <span class="badge badge-info">🏕️ ${esc(t('bloodCamps'))}</span>
          </div>
          <b>${esc(c.name)}</b>
          <small class="acc-meta">${esc(c.date)} · ${esc(c.time)}<br>📍 ${esc(c.area)} · ${esc(c.org)}</small>
          <div class="acc-bar"><i style="width:${pct}%"></i></div>
          <small class="acc-seats">${c.registered}/${c.slots} ${esc(t('registered'))}</small>
          <span class="adc-btn">${esc(t('register'))}</span>
        </div>
        <span class="ac-sample">${esc(t('acSample'))}</span>
      </div>
      <div class="art-float-card fc1">❤️ ${esc(t('homeCommTitle'))}</div>
    </div>`;
}

function heroCarouselHTML() {
  const slides = heroSlides();
  return `
  <section class="hero-carousel" id="heroCarousel" role="region" aria-roledescription="carousel" aria-label="${esc(t('carouselLabel'))}">
    <div class="hero-track">
      ${slides.map((sl, i) => `
        <div class="hero-slide slide-${i + 1}${i === 0 ? ' active' : ''}" role="group" aria-roledescription="slide"
             aria-label="${i + 1} / ${slides.length}"${i === 0 ? '' : ' aria-hidden="true"'}>
          <div class="container hero-slide-inner">
            <div class="slide-copy">
              <span class="slide-eyebrow">${esc(sl.eyebrow)}</span>
              <h2 class="slide-title">${esc(sl.h)}</h2>
              <p>${esc(sl.s)}</p>
              <div class="slide-cta">
                <a class="btn btn-lg ${sl.ctaClass}" href="${sl.href}">${esc(sl.cta)}</a>
              </div>
            </div>
            <div class="slide-art" aria-hidden="true">${sl.art}</div>
          </div>
        </div>`).join('')}
    </div>
    <button type="button" class="carousel-arrow prev" data-action="hero-prev" aria-label="${esc(t('prevSlide'))}">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M14.5 5 8 12l6.5 7"/></svg>
    </button>
    <button type="button" class="carousel-arrow next" data-action="hero-next" aria-label="${esc(t('nextSlide'))}">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9.5 5 16 12l-6.5 7"/></svg>
    </button>
    <div class="carousel-dots">
      ${slides.map((_, i) => `<button type="button" class="carousel-dot${i === 0 ? ' active' : ''}" data-action="hero-go" data-i="${i}"
        aria-label="${esc(t('goToSlide', { n: i + 1 }))}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('')}
    </div>
  </section>`;
}

function homeHeroHTML() {
  const freshLastHour = CENTRES.reduce((n, c) => n + c.inventory.filter(i => i.updatedAtMin <= 60).length, 0);
  const verified = CENTRES.filter(c => c.verified).length;

  return `
  <section class="hero">
    <div class="container hero-grid">
      <div>
        <span class="eyebrow">🩸 ${esc(t('heroEyebrow'))}</span>
        <h1>${esc(t('heroTitle1'))} <span class="hl">${esc(t('heroTitle2'))}</span></h1>
        <p class="hero-sub">${esc(t('heroSub'))}</p>

        <div class="hero-steps">
          ${t('flow').map((s, i) => `${i ? '<span class="arrow">→</span>' : ''}<span>${esc(s)}</span>`).join('')}
        </div>

        <div class="hero-cta">
          <a class="btn btn-emergency btn-lg" href="#/search?emergency=1">🩸 ${esc(t('findBloodNowCta'))}</a>
          <a class="btn btn-outline btn-lg" href="#/donor?tab=profile">❤️ ${esc(t('becomeDonorCta'))}</a>
        </div>

        <div class="hero-stats">
          <div><b>${CENTRES.length}</b><small>${esc(t('statCentres'))}</small></div>
          <div><b>${freshLastHour}</b><small>${esc(t('statFresh'))}</small></div>
          <div><b>${verified}/${CENTRES.length}</b><small>${esc(t('statVerified'))}</small></div>
        </div>
      </div>

      <figure class="hero-photo">
        <img src="assets/images/hero-hospital.jpg" alt="${esc(t('heroPhotoAlt'))}"
             width="1200" height="1600" fetchpriority="high" decoding="async" />
        <figcaption class="photo-chip"><span class="dot-g"></span> ${esc(t('heroPhotoChip'))}</figcaption>
      </figure>
    </div>
  </section>`;
}

function tickerHTML() {
  const items = t('ticker').slice();
  try {
    rankCentres({ loc: areaById('cp') }).slice(0, 3).forEach(r => {
      items.push(`🩸 ${r.entry.group} · ${r.entry.qty}u · ${r.centre.name} — ${freshness(r.entry.updatedAtMin).label}`);
    });
  } catch (e) { /* ticker must never break the page */ }
  const row = items.map(s => `<span class="ticker-item">${esc(s)}</span>`).join('');
  return `
  <div class="ticker" aria-label="${esc(t('tickerLabel'))}">
    <div class="ticker-group">${row}</div>
    <div class="ticker-group" aria-hidden="true">${row}</div>
  </div>`;
}

function trustStripHTML() {
  const chips = [
    ['✓', 'tiVerifiedCentre'], ['🕒', 'tiFreshness'], ['✓', 'tiVerifiedDoctor'],
    ['✓', 'tiVerifiedHospital'], ['🔒', 'tiPrivacy'], ['🚨', 'tiEmergencyCoord']
  ];
  return `
  <div class="hero-trust" aria-label="${esc(t('heroTrustLabel'))}">
    <div class="container hero-trust-inner">
      ${chips.map(([ic, k]) => `<span>${ic} ${esc(t(k))}</span>`).join('')}
    </div>
  </div>`;
}

/* small trust-indicator row shown under a section heading */
function trustChipsHTML(keys) {
  const icons = { tiVerifiedCentre: '✓', tiVerifiedDoctor: '✓', tiVerifiedHospital: '✓', tiVerifiedDonor: '✓', tiVerifiedOrg: '✓', tiPrivacy: '🔒', tiAvailability: '🩸', tiLastUpdated: '🕒', tiFreshness: '🕒', tiEmergencyCoord: '🚨' };
  return `<div class="trust-chips">${keys.map(k => `<span>${icons[k] || '•'} ${esc(t(k))}</span>`).join('')}</div>`;
}

function centrePhotoCardHTML(row, imgIdx) {
  const { centre, entry, distance, entries } = row;
  const photos = [
    ['centre-environment.jpg', 'altCentreEnv'],
    ['centre-emergency.jpg', 'altCentreEmg'],
    ['centre-lab.jpg', 'altCentreLab']
  ];
  const [src, altKey] = photos[imgIdx % photos.length];
  const dLabel = distance == null
    ? esc(t('distanceUnknown'))
    : esc(t('kmAway', { n: distance.toFixed(1) }));
  const avail = entries.filter(e => e.qty > 0).slice(0, 4);

  return `
  <article class="photo-card">
    <div class="photo-frame ratio-4x3">
      <img src="assets/images/${src}" alt="${esc(t(altKey))}" loading="lazy" decoding="async" width="640" height="427" />
      ${centre.verified ? `<span class="photo-badge">✓ ${esc(t('vcBadge'))}</span>` : ''}
    </div>
    <div class="pc-body">
      <div class="pc-top">
        <h3 class="pc-name"><a href="#/centre/${centre.id}">${esc(centre.name)}</a></h3>
        <span class="pc-distance">📍 ${dLabel}</span>
      </div>
      <div class="pc-badges">
        <span class="badge ${centre.operating ? 'badge-open' : 'badge-closed'}">${centre.operating ? '● ' + esc(t('open')) : '○ ' + esc(t('closed'))}</span>
        <span class="badge badge-info">${esc(centre.type)}</span>
      </div>

      <div class="pc-block">
        <span class="pc-label">🩸 ${esc(t('groupAvailabilityLabel'))}</span>
        <div class="pc-groups">
          ${avail.length
            ? avail.map(e => `<span class="group-tag"><b>${esc(e.group)}</b> ${e.qty}u</span>`).join('')
            : `<span class="muted">${esc(t('noResults'))}</span>`}
        </div>
      </div>

      <div class="pc-block pc-updated">
        <span class="pc-label">🕒 ${esc(t('lastUpdatedLabel'))}</span>
        ${freshnessHTML(entry.updatedAtMin)}
      </div>

      <div class="cc-actions">
        <a class="btn btn-dark btn-sm" href="tel:${centre.phone}">📞 ${esc(t('call'))}</a>
        <a class="btn btn-outline btn-sm" href="${mapsUrl(centre)}" target="_blank" rel="noopener">🧭 ${esc(t('directions'))}</a>
        <a class="btn btn-ghost btn-sm" href="#/centre/${centre.id}">${esc(t('details'))} →</a>
      </div>
    </div>
  </article>`;
}

function homeSearchSectionHTML() {
  return `
  <section class="section" id="blood-search">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">🔍 ${esc(t('homeSearchEyebrow'))}</span>
        <h2>${esc(t('searchTitle'))}</h2>
        <p>${esc(t('searchHint'))}</p>
      </div>

      <div class="home-search-grid">
        <div class="search-card">
          ${searchFormHTML()}
        </div>
        <div class="home-search-side">
          <figure class="photo-card side-photo">
            <div class="photo-frame ratio-4x5">
              <img src="assets/images/bloodbank-storage.jpg" alt="${esc(t('altBloodbank'))}"
                   loading="lazy" decoding="async" width="800" height="1200" />
              <figcaption class="photo-chip"><span class="dot-g"></span> ${esc(t('tiAvailability'))} · ${esc(t('tiLastUpdated'))}</figcaption>
            </div>
          </figure>
          ${aiBoxHTML()}
        </div>
      </div>

      <div class="notice info mt-2">ℹ️ <div>${esc(t('reportedNotGuaranteed'))}</div></div>
    </div>
  </section>`;
}

function homeCentresSectionHTML() {
  const loc = areaById('cp');
  const rows = rankCentres({ loc }).slice(0, 3);
  return `
  <section class="section section-alt" id="blood-centres">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">🏥 ${esc(t('homeCentresEyebrow'))}</span>
        <h2>${esc(t('homeCentresTitle'))}</h2>
        <p>${esc(t('homeCentresSub'))}</p>
        ${trustChipsHTML(['tiVerifiedCentre', 'tiAvailability', 'tiLastUpdated'])}
      </div>

      <div class="grid cols-3">
        ${rows.map((r, i) => centrePhotoCardHTML(r, i)).join('')}
      </div>

      <div class="section-cta">
        <a class="btn btn-primary" href="#/centres">${esc(t('exploreCentres'))} →</a>
        <a class="btn btn-outline" href="#/search">${esc(t('searchBtn'))} →</a>
      </div>
    </div>
  </section>`;
}

function homeDonorSectionHTML() {
  return `
  <section class="section" id="donor">
    <div class="container">
      <div class="split-photo">
        <figure class="photo-frame ratio-4x3">
          <img src="assets/images/donor-donation.jpg" alt="${esc(t('altDonor'))}"
               loading="lazy" decoding="async" width="960" height="640" />
          <figcaption class="photo-chip"><span class="dot-g"></span> ${esc(t('tiVerifiedDonor'))}</figcaption>
        </figure>
        <div class="split-copy">
          <span class="eyebrow">👥 ${esc(t('homeDonorEyebrow'))}</span>
          <h2>${esc(t('homeDonorTitle'))}</h2>
          <p>${esc(t('homeDonorSub'))}</p>
          ${trustChipsHTML(['tiVerifiedDonor', 'tiPrivacy'])}
          <div class="hero-cta">
            <a class="btn btn-primary btn-lg" href="#/donor?tab=profile">❤️ ${esc(t('becomeDonor'))}</a>
            <a class="btn btn-outline btn-lg" href="#/donor">${esc(t('welcomeFindDonor'))}</a>
          </div>
          <p class="muted small-note">${esc(t('becomeDonorSub'))}</p>
        </div>
      </div>
    </div>
  </section>`;
}

function homeHospitalSectionHTML() {
  return `
  <section class="section section-alt" id="hospital">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">🏥 ${esc(t('homeHospEyebrow'))}</span>
        <h2>${esc(t('homeHospTitle'))}</h2>
        <p>${esc(t('homeHospSub'))}</p>
        ${trustChipsHTML(['tiVerifiedHospital', 'tiLastUpdated'])}
      </div>

      <figure class="photo-frame wide-photo">
        <img src="assets/images/hospital-coordination.jpg" alt="${esc(t('altHospital'))}"
             loading="lazy" decoding="async" width="1280" height="853" />
      </figure>

      <div class="grid cols-3 mt-2">
        <div class="card"><div class="card-icon">📋</div><h3>${esc(t('welcomeHospitalReq'))}</h3><p>${esc(t('welcomeHospitalReqSub'))}</p></div>
        <div class="card"><div class="card-icon">🩸</div><h3>${esc(t('statCentres'))}</h3><p>${esc(t('homeHospSub'))}</p></div>
        <div class="card"><div class="card-icon">📊</div><h3>${esc(t('navHospitalDash'))}</h3><p>${esc(t('liveData'))}</p></div>
      </div>

      <div class="section-cta">
        <a class="btn btn-dark" href="#/dashboard/hospital">${esc(t('navHospitalDash'))} →</a>
        <a class="btn btn-outline" href="#/dashboard/centre">${esc(t('navCentreDash'))} →</a>
      </div>
    </div>
  </section>`;
}

function homeDoctorSectionHTML() {
  const docs = DEMO_DOCTORS.filter(d => d.verified).slice(0, 4);
  return `
  <section class="section" id="doctor">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">👨‍⚕️ ${esc(t('secDocEyebrow'))}</span>
        <h2>${esc(t('secDocTitle'))}</h2>
        <p>${esc(t('secDocSub'))}</p>
        ${trustChipsHTML(['tiVerifiedDoctor', 'tiPrivacy'])}
      </div>

      <figure class="photo-frame wide-photo banner-photo">
        <img src="assets/images/hospital-team.jpg" alt="${esc(t('altDocBanner'))}"
             loading="lazy" decoding="async" width="1280" height="877" />
      </figure>

      <div class="grid cols-2 mt-2">
        ${docs.map(doctorCard).join('')}
      </div>

      <div class="section-cta">
        <a class="btn btn-primary" href="#/doctor">${esc(t('showAllDoctors'))} →</a>
        <button class="btn btn-outline" data-action="ask-doctor">💬 ${esc(t('askDoctor'))}</button>
      </div>
      <div class="notice info mt-1">ℹ️ <div>${esc(t('doctorDisclaimer'))}</div></div>
    </div>
  </section>`;
}

function homeHealthSectionHTML() {
  const arts = HEALTH_ARTICLES.slice(0, 3);
  return `
  <section class="section section-alt" id="health">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">❤️ ${esc(t('healthSearch'))}</span>
        <h2>${esc(t('healthTitle'))}</h2>
        <p>${esc(t('healthSub'))}</p>
      </div>

      <div class="split-photo">
        <figure class="photo-frame ratio-4x3">
          <img src="assets/images/health-consult.jpg" alt="${esc(t('altHealth'))}"
               loading="lazy" decoding="async" width="960" height="540" />
        </figure>
        <div class="split-copy">
          <div class="grid">
            ${arts.map(a => `
              <article class="art-card">
                <span class="badge badge-info">${esc(a.tag)}</span>
                <h3>${esc(a.title)}</h3>
                <p>${esc(a.excerpt)}</p>
                <a class="link-btn" href="#/health">${esc(t('readMore'))} →</a>
              </article>`).join('')}
          </div>
          <div class="notice info mt-1">ℹ️ <div>${esc(t('healthDisclaimer'))}</div></div>
        </div>
      </div>
    </div>
  </section>`;
}

function homeCommunitySectionHTML() {
  const camp = BLOOD_CAMPS[0];
  const org = COMMUNITY_ORGS[0];
  const story = COMMUNITY_POSTS.find(p => p.type === 'story') || COMMUNITY_POSTS[0];
  const cards = [
    {
      img: 'camp-blood-donation.jpg', alt: 'altCampDonation', kind: 'kindCamp',
      title: camp.name,
      meta: `${esc(camp.date)} · ${esc(camp.area)} · ${esc(t('registered'))} ${camp.registered}/${camp.slots}`,
      body: `${esc(camp.org)} · ${esc(camp.time)}`,
      badge: camp.verified ? t('verifiedOrg') : t('verificationPending'),
      cta: t('viewAllCamps'), href: '#/community?tab=camps'
    },
    {
      img: 'camp-volunteers.jpg', alt: 'altCampVolunteers', kind: 'kindOrg',
      title: org.name,
      meta: `${esc(org.kind)} · ${org.camps} ${esc(t('campsHosted'))} · ${esc(org.units)} ${esc(t('unitsOnRecord'))}`,
      body: esc(org.about),
      badge: org.verified ? t('verifiedOrg') : t('verificationPending'),
      cta: t('verifiedOrgs'), href: '#/community?tab=orgs'
    },
    {
      img: 'camp-community.jpg', alt: 'altCampCommunity', kind: 'kindStory',
      title: esc(story.author),
      meta: `${esc(story.badge)} · ${story.likes} ${esc(t('likes'))} · ${story.comments} ${esc(t('comments'))}`,
      body: esc(story.caption),
      badge: story.verified ? t('tiVerifiedDonor') : t('verificationPending'),
      cta: t('allStories'), href: '#/community?tab=stories'
    }
  ];

  return `
  <section class="section" id="community">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">🌐 ${esc(t('homeCommEyebrow'))}</span>
        <h2>${esc(t('homeCommTitle'))}</h2>
        <p>${esc(t('homeCommSub'))}</p>
      </div>

      <div class="grid cols-3">
        ${cards.map(c => `
          <article class="photo-card">
            <div class="photo-frame ratio-4x3">
              <img src="assets/images/${c.img}" alt="${esc(t(c.alt))}" loading="lazy" decoding="async" width="800" height="533" />
              <span class="photo-badge">${esc(t(c.kind))}</span>
            </div>
            <div class="pc-body">
              <span class="badge badge-verified">✓ ${esc(c.badge)}</span>
              <h3 class="pc-name">${c.title}</h3>
              <p class="pc-meta">${c.meta}</p>
              <p class="pc-text">${c.body}</p>
              <div class="cc-actions">
                <a class="btn btn-primary btn-sm" href="${c.href}">${esc(c.cta)} →</a>
              </div>
            </div>
          </article>`).join('')}
      </div>

      <div class="section-cta">
        <a class="btn btn-outline" href="#/community">${esc(t('communityTitle'))} →</a>
      </div>
    </div>
  </section>`;
}

/* ---------------- EMERGENCY BLOOD MATCH — homepage hero feature ---------------- */
function emgMatchFormHTML() {
  const group = 'O+';
  const component = 'rbc';
  const area = 'cp';
  return `
  <form data-form="search" id="emgMatchForm" class="emg-form" aria-label="${esc(t('emgMatchTitle'))}">
    <div class="field">
      <label id="emgGroupLabel">${esc(t('bloodGroup'))}</label>
      <div class="group-grid" data-group-picker role="group" aria-labelledby="emgGroupLabel">
        ${BLOOD_GROUPS.map(g => `<button type="button" class="group-chip ${g === group ? 'selected' : ''}" data-group="${g}" aria-pressed="${g === group}">${g}</button>`).join('')}
      </div>
      <input type="hidden" name="group" value="${group}" />
    </div>

    <div class="field-row cols-2">
      <div class="field">
        <label for="emgComponent">${esc(t('component'))}</label>
        <select class="select" id="emgComponent" name="component">
          ${COMPONENTS.map(c => `<option value="${c.id}" ${c.id === component ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label for="emgArea">${esc(t('locationLabel'))}</label>
        <select class="select" id="emgArea" name="area">
          ${AREAS.map(a => `<option value="${a.id}" ${a.id === area ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="field">
      <label id="emgUrgencyLabel">${esc(t('urgency'))}</label>
      <div class="pill-group" data-urgency-picker role="group" aria-labelledby="emgUrgencyLabel">
        ${URGENCIES.map(u => `<button type="button" class="pill ${u.id === 'emergency' ? 'urgent' : ''} ${u.id === 'emergency' ? 'selected' : ''}" data-urgency="${u.id}" aria-pressed="${u.id === 'emergency'}">${esc(u.label)}</button>`).join('')}
      </div>
      <input type="hidden" name="urgency" value="emergency" />
    </div>

    <div class="form-actions">
      <button type="submit" class="btn btn-emergency btn-lg btn-block">🩸 ${esc(t('emgMatchBtn'))}</button>
    </div>
    <p class="form-note">${esc(t('emgMatchNote'))}</p>
  </form>`;
}

function emgPreviewRows(group, component, areaId) {
  const loc = areaById(areaId) || areaById('cp');
  /* exact group + component only — never silently substitute a different component */
  let rows = rankCentres({ group, component, loc, verifiedOnly: true });
  if (!rows.length) rows = rankCentres({ group, component, loc });
  return rows;
}

function emgPreviewHTML(group, component, areaId) {
  const rows = emgPreviewRows(group, component, areaId);
  if (!rows.length) {
    const compLabel = component ? componentLabel(component) : '';
    return emptyStateHTML('🩸',
      t('emgMatchNoResult', { group: group || '', component: compLabel }),
      t('emgMatchNoResultHint'),
      `<a class="btn btn-primary" href="#/blood?tab=emergency">${esc(t('sbEmergencyRequest'))}</a>`);
  }
  return centreCardHTML(rows[0]);
}

function homeEmergencyMatchHTML() {
  return `
  <section class="section emg-match" id="emergency-match" aria-labelledby="emgMatchTitle">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">🚨 ${esc(t('emgMatchEyebrow'))}</span>
        <h2 id="emgMatchTitle">${esc(t('emgMatchTitle'))}</h2>
        <p>${esc(t('emgMatchSub'))}</p>
      </div>

      <div class="emg-grid">
        <div class="search-card emg-form-card">
          <h3>🩸 ${esc(t('emgMatchBtn'))}</h3>
          <p class="card-hint">${esc(t('searchHint'))}</p>
          ${emgMatchFormHTML()}
        </div>

        <div class="emg-preview">
          <div class="emg-preview-head">
            <b>${esc(t('emgMatchPreviewTitle'))}</b>
            <span class="muted">${esc(t('emgMatchPreviewHint'))}</span>
          </div>
          <div id="emgPreview" aria-live="polite">${emgPreviewHTML('O+', 'rbc', 'cp')}</div>
          <p class="muted emg-preview-foot">${esc(t('emgMatchExample'))} · ${esc(t('demoData'))}</p>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------------- BLOOD DONATION CAMPS ---------------- */
function homeCampsSectionHTML() {
  const organisers = t('homeCampsOrganiserList');
  return `
  <section class="section section-alt" id="camps">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">🏕️ ${esc(t('homeCampsEyebrow'))}</span>
        <h2>${esc(t('homeCampsTitle'))}</h2>
        <p>${esc(t('homeCampsSub'))}</p>
        ${trustChipsHTML(['tiVerifiedOrg'])}
      </div>

      <div class="card camps-card">
        ${BLOOD_CAMPS.map(campRowHTML).join('')}
      </div>

      <div class="organiser-strip">
        <span class="os-label">${esc(t('homeCampsOrganisers'))}</span>
        ${(Array.isArray(organisers) ? organisers : []).map(o => `<span class="os-chip">${esc(o)}</span>`).join('')}
      </div>

      <div class="section-cta">
        <a class="btn btn-primary" href="#/community?tab=camps">${esc(t('viewAllCamps'))} →</a>
        <a class="btn btn-outline" href="#/community?tab=orgs">${esc(t('verifiedOrgs'))} →</a>
      </div>

      <div class="notice info mt-2">ℹ️ <div>${esc(t('campsSub'))}</div></div>
    </div>
  </section>`;
}

/* ---------------- TESTIMONIALS (clearly labelled demo content) ---------------- */
const DEMO_TESTIMONIALS = [
  { initials: 'AS', name: 'Aarav Sharma', role: 'Patient family · Delhi (sample)',
    text: 'We shortlisted a verified centre reporting O+ in under a minute instead of calling six places. We still called to confirm — and the stock was there.' },
  { initials: 'NV', name: 'Neha Verma', role: 'Volunteer donor · Noida (sample)',
    text: 'The emergency alert reached me while I was three kilometres away. One tap on “I can help” and my ETA was shared with the coordinator — no phone tag.' },
  { initials: 'RK', name: 'Rohit Kulkarni', role: 'Blood centre coordinator (sample)',
    text: 'Updating stock takes our team forty seconds. Because families can see exactly when we last updated, they call before travelling to the centre.' },
  { initials: 'SM', name: 'Dr. Sanjay Mishra', role: 'Hospital administrator (sample)',
    text: 'Requirements and centre responses in one place removed a lot of night-shift phone calls. Everyone works from the same picture.' }
];

function homeTestimonialsHTML() {
  return `
  <section class="section" id="testimonials" aria-labelledby="testiTitle">
    <div class="container">
      <div class="section-head section-head-center">
        <span class="eyebrow">💬 ${esc(t('homeTestiEyebrow'))}</span>
        <h2 id="testiTitle">${esc(t('homeTestiTitle'))}</h2>
        <span class="demo-flag">🏷️ ${esc(t('homeTestiDemoLabel'))}</span>
        <p>${esc(t('homeTestiNote'))}</p>
      </div>

      <div class="grid cols-2 testi-grid">
        ${DEMO_TESTIMONIALS.map(x => `
          <figure class="testi-card">
            <span class="testi-demo">${esc(t('demoBadge'))}</span>
            <blockquote>“${esc(x.text)}”</blockquote>
            <figcaption>
              ${avatarHTML(x.initials, 'avatar-md')}
              <span class="testi-who"><b>${esc(x.name)}</b><small>${esc(x.role)}</small></span>
            </figcaption>
          </figure>`).join('')}
      </div>
    </div>
  </section>`;
}

function viewHome() {
  return `
  ${homeHeroHTML()}
  ${heroCarouselHTML()}
  ${tickerHTML()}
  ${trustStripHTML()}
  ${homeEmergencyMatchHTML()}
  ${homeSearchSectionHTML()}
  ${homeCentresSectionHTML()}
  ${homeDonorSectionHTML()}
  ${homeHospitalSectionHTML()}
  ${homeDoctorSectionHTML()}
  ${homeHealthSectionHTML()}
  ${homeCommunitySectionHTML()}
  ${homeCampsSectionHTML()}
  ${homeTestimonialsHTML()}`;
}

/* ---------------- SEARCH RESULTS ---------------- */
function viewSearch(params) {
  const loc = resolveLoc(params);
  const verifiedOnly = params.verified === '1';
  const sort = params.sort || 'match';
  const group = params.group || '';
  const component = params.component || '';
  const emergency = params.emergency === '1' || params.urgency === 'emergency';

  let rows = rankCentres({ group, component, loc, verifiedOnly, pool: RaktAPI.liveSearchPool(params) });
  rows = sortRows(rows, sort, loc);

  const summaryBits = [
    group ? esc(group) : esc(t('anyGroup')),
    component ? esc(componentLabel(component)) : esc(t('anyComponent'))
  ].join(' · ');
  const locBit = loc ? ' ' + esc(t('near', { loc: loc.name })) : '';

  return `
  <div class="container page-head">
    <div class="crumbs"><a href="#/">${esc(t('navHome'))}</a> / ${esc(t('navSearch'))}</div>
    <div class="results-head">
      <div class="summary">
        <h2>${esc(t('resultsFor', { g: summaryBits, c: emergency ? t('emergencyMode') : urgencyLabel(params.urgency || 'routine') }))}${locBit}</h2>
        <p>${esc(t('resultsCount', { n: rows.length }))} · ${esc(t('searchHint'))}</p>
      </div>
      <div class="inline-tools">
        <label class="muted" style="font-size:.82rem">${esc(t('sortBy'))}</label>
        <select class="sort-select" data-action="set-sort">
          <option value="match" ${sort === 'match' ? 'selected' : ''}>${esc(t('sortMatch'))}</option>
          <option value="distance" ${sort === 'distance' ? 'selected' : ''}>${esc(t('sortDistance'))}</option>
          <option value="fresh" ${sort === 'fresh' ? 'selected' : ''}>${esc(t('sortFresh'))}</option>
        </select>
      </div>
    </div>
    ${emergency ? emergencyNoteHTML() : ''}
  </div>

  <div class="container section" style="padding-top:0">
    <div class="results-layout">
      <aside class="filter-panel">
        <h3>🔎 ${esc(t('searchTitle'))}</h3>
        ${searchFormHTML({ params, compact: true })}
        <hr class="divider" />
        <label class="flex-between" style="font-size:.85rem;font-weight:600">
          ${esc(t('verifiedOnly'))}
          <input type="checkbox" data-action="toggle-verified" ${verifiedOnly ? 'checked' : ''} />
        </label>
        <a class="link-btn" href="#/search">${esc(t('showAll'))}</a>
      </aside>

      <div>
        ${aiBoxHTML()}
        ${rows.length
          ? rows.map(r => centreCardHTML(r)).join('')
          : `<div class="empty-state">
               <div class="big">🩸</div>
               <h3>${esc(t('noResults'))}</h3>
               <p>${esc(t('noResultsHint'))}</p>
               <div class="form-actions" style="justify-content:center">
                 <button class="btn btn-outline" data-action="share-search">↗ ${esc(t('shareResult'))}</button>
                 <a class="btn btn-primary" href="tel:104">📞 Blood bank helpline (104)</a>
               </div>
             </div>`}
        <div class="notice info mt-1">ℹ️ <div>${esc(t('reportedNotGuaranteed'))}</div></div>
      </div>
    </div>
  </div>`;
}

function resolveLoc(params) {
  if (params.lat && params.lng) return { lat: parseFloat(params.lat), lng: parseFloat(params.lng), name: params.locName || 'my location' };
  if (params.area) { const a = areaById(params.area); if (a) return a; }
  return null;
}

/* ---------------- CENTRES DIRECTORY ---------------- */
function viewCentres() {
  const q = DASH.centreFilter.toLowerCase();
  const list = CENTRES.filter(c => !q || c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q));

  return `
  <div class="container page-head">
    <div class="crumbs"><a href="#/">${esc(t('navHome'))}</a> / ${esc(t('navCentres'))}</div>
    <h1>${esc(t('navCentres'))}</h1>
    <p>${CENTRES.length} participating centres in the Delhi NCR pilot · ${CENTRES.filter(c => c.verified).length} verified</p>
    <div class="inline-tools mt-1" style="max-width:420px">
      <input class="input" placeholder="Search centre or city…" value="${esc(DASH.centreFilter)}" data-action="filter-centres" />
    </div>
  </div>

  <div class="container section" style="padding-top:.6rem">
    <div class="grid cols-2">
      ${list.map(c => {
        const freshest = centreFreshnessMinutes(c);
        const totalUnits = c.inventory.reduce((n, i) => n + i.qty, 0);
        return `
        <div class="card">
          <div class="flex-between">
            <h3 style="margin:0"><a href="#/centre/${c.id}" style="color:var(--ink)">${esc(c.name)}</a></h3>
            <span class="cc-distance">${c.verified ? '✓ verified' : 'pending'}</span>
          </div>
          <div class="cc-badges" style="margin:.4rem 0 .6rem">
            <span class="badge ${c.operating ? 'badge-open' : 'badge-closed'}">${c.operating ? '● ' + esc(t('open')) : '○ ' + esc(t('closed'))}</span>
            <span class="badge badge-info">${esc(c.type)}</span>
            <span class="badge badge-unavailable">${totalUnits} units on record</span>
          </div>
          <p class="muted" style="font-size:.85rem">📍 ${esc(c.address)}</p>
          <div class="inventory-line" style="margin-bottom:.6rem">
            <span class="label">Most recent update</span>${freshnessHTML(freshest)}
          </div>
          <div class="cc-actions">
            <a class="btn btn-dark btn-sm" href="tel:${c.phone}">📞 ${esc(t('call'))}</a>
            <a class="btn btn-outline btn-sm" href="${mapsUrl(c)}" target="_blank" rel="noopener">🧭 ${esc(t('directions'))}</a>
            <a class="btn btn-ghost btn-sm" href="#/centre/${c.id}">${esc(t('details'))} →</a>
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

/* ---------------- CENTRE DETAIL ---------------- */
function viewCentreDetail(id) {
  const c = CENTRES.find(x => x.id === id);
  if (!c) return `<div class="container section"><div class="empty-state"><div class="big">🤷</div><h3>Centre not found</h3><a class="btn btn-primary" href="#/centres">${esc(t('navCentres'))}</a></div></div>`;

  const freshest = centreFreshnessMinutes(c);
  const history = UPDATE_HISTORY.filter(h => h.centreId === c.id);

  return `
  <div class="container page-head">
    <div class="crumbs"><a href="#/">${esc(t('navHome'))}</a> / <a href="#/centres">${esc(t('navCentres'))}</a> / ${esc(c.name)}</div>
    <div class="flex-between">
      <div>
        <h1 style="font-size:clamp(1.4rem,3.4vw,2rem)">${esc(c.name)}</h1>
        <div class="cc-badges">
          ${c.verified ? `<span class="badge badge-verified">✓ Verified ${c.verifiedOn ? '· ' + esc(c.verifiedOn) : ''}</span>` : `<span class="badge badge-stale">⚠ Verification pending</span>`}
          <span class="badge ${c.operating ? 'badge-open' : 'badge-closed'}">${c.operating ? '● ' + esc(t('open')) : '○ ' + esc(t('closed'))}</span>
          <span class="badge badge-info">${esc(c.type)}</span>
        </div>
      </div>
      <div class="inline-tools">
        <a class="btn btn-dark" href="tel:${c.phone}">📞 ${esc(t('call'))}</a>
        <a class="btn btn-primary" href="${mapsUrl(c)}" target="_blank" rel="noopener">🧭 ${esc(t('directions'))}</a>
        <button class="btn btn-outline" data-action="share" data-centre="${c.id}">↗ ${esc(t('shareResult'))}</button>
      </div>
    </div>
  </div>

  <div class="container section" style="padding-top:.8rem">
    <div class="detail-grid">
      <div>
        <div class="table-wrap" style="margin-bottom:1rem">
          <h3>🧪 ${esc(t('inventoryTitle'))} <span style="font-weight:400;font-size:.8rem;color:var(--muted)">· ${esc(t('searchHint'))}</span></h3>
          <table>
            <thead><tr>
              <th>${esc(t('colGroup'))}</th><th>${esc(t('colComponent'))}</th>
              <th>${esc(t('colQty'))}</th><th>${esc(t('colStatus'))}</th><th>${esc(t('colUpdated'))}</th>
            </tr></thead>
            <tbody>
              ${c.inventory.slice().sort((a, b) => a.updatedAtMin - b.updatedAtMin).map(i => `
                <tr class="${i.updatedAtMin > 1440 ? 'row-stale' : ''}">
                  <td><b>${i.group}</b></td>
                  <td>${esc(componentLabel(i.component))}</td>
                  <td><b>${i.qty}</b> u</td>
                  <td>${statusBadge(i.status)}</td>
                  <td>${freshnessHTML(i.updatedAtMin)}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div class="notice">⚠️ <div><strong>${esc(t('confirmBeforeTravel'))}</strong></div></div>

        ${history.length ? `
        <div class="table-wrap mt-2">
          <h3>🕘 ${esc(t('updateHistory'))}</h3>
          <table>
            <thead><tr><th>When</th><th>Actor</th><th>Change</th></tr></thead>
            <tbody>
              ${history.map(h => `<tr><td>${freshnessHTML(h.minutes)}</td><td class="mono">${esc(h.user)}</td><td>${esc(h.action)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>` : ''}
      </div>

      <aside>
        <div class="map-card" style="margin-bottom:1rem">
          <div class="road-a"></div><div class="road-b"></div>
          <div class="pin">📍</div>
          <div class="map-label">
            <span><b>${esc(c.name.split('—')[0].trim())}</b><br /><span class="muted">${c.lat.toFixed(4)}, ${c.lng.toFixed(4)}</span></span>
            <a class="btn btn-sm btn-primary" href="${mapsUrl(c)}" target="_blank" rel="noopener">${esc(t('directions'))}</a>
          </div>
        </div>

        <div class="card" style="margin-bottom:1rem">
          <h3>📞 ${esc(t('contactTitle'))}</h3>
          <dl class="kv">
            <dt>Phone</dt><dd><a href="tel:${c.phone}">${esc(c.phone)}</a></dd>
            <dt>Email</dt><dd>${esc(c.email)}</dd>
            <dt>Hours</dt><dd>${esc(c.hours)}</dd>
            <dt>City</dt><dd>${esc(c.city)}</dd>
            <dt>Freshness</dt><dd>${freshnessHTML(freshest)}</dd>
          </dl>
        </div>

        <div class="card">
          <h3>ℹ️ ${esc(t('aboutCentre'))}</h3>
          <p>${esc(c.since)}</p>
          <dl class="kv">
            <dt>Address</dt><dd style="text-align:left">${esc(c.address)}</dd>
            <dt>Status</dt><dd>${c.verified ? 'Verified participant' : 'Onboarding'}</dd>
          </dl>
        </div>
      </aside>
    </div>
  </div>`;
}

/* ---------------- ABOUT ---------------- */
function viewAbout() {
  return `
  <div class="container page-head">
    <div class="crumbs"><a href="#/">${esc(t('navHome'))}</a> / ${esc(t('navAbout'))}</div>
    <h1>About RaktSetu</h1>
    <p>${esc(t('tagline'))} — an independent, technology-driven emergency blood discovery platform.</p>
  </div>

  <div class="container section" style="padding-top:.6rem">
    <div class="detail-grid">
      <div class="prose">
        <h2>The problem</h2>
        <p>When a patient urgently needs a particular blood group or component, families and hospital staff often call several centres, ask around, or visit in person just to learn what is available. Information is scattered, inventories change hourly, and nobody can tell how fresh a piece of information is.</p>

        <h2>What RaktSetu does</h2>
        <p>RaktSetu creates a single, emergency-focused digital layer: enter the required blood group, component, quantity, location and urgency — and the platform surfaces participating, verified centres with distance, reported availability, <b>last-updated timestamps</b>, verification status, contact details and navigation.</p>
        <ul>
          <li><b>Reported, not guaranteed.</b> Every result shows when information was last provided, distinguishing reported information from confirmed availability.</li>
          <li><b>Smart matching.</b> Ranking uses only non-medical factors: match, availability, freshness, distance, verification and operating status — to organise information, not to make medical decisions.</li>
          <li><b>Structured participation.</b> Centres get controlled accounts; every inventory update carries a timestamp and actor so admins can monitor data quality.</li>
          <li><b>Role-based access.</b> Public users, centre staff, hospital staff and administrators each see only what is appropriate to their role.</li>
        </ul>

        <h2>What RaktSetu is not</h2>
        <p>RaktSetu does not collect, test, store, sell, issue, reserve, allocate or transfuse blood, and it does not diagnose, prescribe, or determine transfusion compatibility. Actual availability, donor eligibility, compatibility and transfusion decisions remain the responsibility of authorised healthcare and blood-centre professionals. In a life-threatening emergency, contact emergency services (108) first.</p>

        <h2>Privacy & safety</h2>
        <p>Data minimisation by design: only what a specific function requires, consent and privacy controls, role-restricted access, audit trails, and clear retention/deletion policies. Emergency requests may contain sensitive information and are treated accordingly.</p>

        <h2>Pilot-first rollout</h2>
        <p>Value depends on data quality, not on page count. RaktSetu starts with a limited set of authorised centres in one region (Delhi NCR in this demo), validates the inventory-update process, measures search performance, collects feedback, then expands city by city.</p>

        <h2>Sustainability</h2>
        <p>Advanced institutional tools for hospitals and centres, technology partnerships, healthcare collaborations and responsible CSR-supported programmes — while keeping emergency discovery free for the public and avoiding any model that could create inappropriate incentives around emergency blood access.</p>
      </div>

      <aside>
        <div class="faq card">
          <h3>FAQ</h3>
          <details open><summary>Is the availability guaranteed?</summary><p>No. It is <b>reported</b> availability with a timestamp. Always call the centre to confirm before travelling.</p></details>
          <details><summary>Who can update inventory?</summary><p>Only authorised staff of a participating centre, through controlled accounts. Every change is logged with actor and time.</p></details>
          <details><summary>Does RaktSetu decide compatibility?</summary><p>Never. Compatibility and transfusion decisions belong to qualified healthcare professionals.</p></details>
          <details><summary>Why does freshness matter?</summary><p>Inventory changes through donations, reservations, issues and transfers. A 3-day-old update may be meaningless; a 5-minute-old update is actionable.</p></details>
          <details><summary>Which languages are supported?</summary><p>English and हिन्दी today, with more Indian languages planned for wider accessibility.</p></details>
        </div>

        <div class="notice safe mt-2">✅ <div><b>Emergency workflow:</b> Search → Discover → Verify → Contact → Confirm → Navigate.</div></div>

        <div class="card mt-2">
          <h3>🏛️ Centre onboarding</h3>
          <p>Participating centres submit licence, NOC and in-charge ID proof. Admins verify documents before the centre becomes visible as verified.</p>
          <a class="btn btn-outline btn-sm" href="#/dashboard/admin">${esc(t('navAdminDash'))} →</a>
        </div>
      </aside>
    </div>
  </div>`;
}

/* ---------------- CENTRE DASHBOARD ---------------- */
function viewCentreDash() {
  const guard = roleGuard('centre', t('centreDash'));
  if (guard) return guard;

  const c = CENTRES.find(x => x.id === DASH.centreId) || CENTRES[0];
  const staleCount = c.inventory.filter(i => i.updatedAtMin > 1440).length;
  const history = UPDATE_HISTORY.filter(h => h.centreId === c.id);
  const myCentres = CENTRES.slice(0, 4);

  const tabs = [
    ['inventory', t('inventoryTitle')],
    ['profile', t('profileFields')],
    ['history', t('updateHistory')],
    ['quality', t('dataQuality')]
  ];

  return `
  <div class="container section">
    <div class="dash-top">
      <div>
        <span class="badge badge-role">Centre staff</span>
        <h1>${esc(t('centreDash'))}</h1>
        <p>Signed in as <b>anita.k@${esc(c.name.split('—')[0].trim().toLowerCase().replace(/[^a-z]/g, ''))}</b> · ${esc(c.name)}</p>
      </div>
      <div class="inline-tools">
        <label class="muted" style="font-size:.8rem">Demo centre</label>
        <select class="select" style="width:auto" data-action="pick-centre">
          ${myCentres.map(x => `<option value="${x.id}" ${x.id === c.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}
        </select>
        <label class="pill" style="cursor:pointer">
          <input type="checkbox" data-action="toggle-operating" ${c.operating ? 'checked' : ''} /> ${esc(c.operating ? t('operatingOpen') : t('operatingClosed'))}
        </label>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat"><b>${c.inventory.length}</b><span>inventory rows</span></div>
      <div class="stat b-green"><b>${c.inventory.reduce((n, i) => n + i.qty, 0)}</b><span>units reported</span></div>
      <div class="stat b-blue"><b>${freshness(centreFreshnessMinutes(c)).label.replace('Updated ', '')}</b><span>most recent update</span></div>
      <div class="stat ${staleCount ? 'b-amber' : 'b-green'}"><b>${staleCount}</b><span>stale rows (&gt;24h)</span></div>
    </div>

    ${staleCount ? `<div class="notice" style="margin-bottom:1rem">⚠️ <div>${esc(t('staleRows', { n: staleCount }))} Stale data reduces your visibility in search ranking.</div></div>` : ''}

    <div class="tabs">
      ${tabs.map(([id, label]) => `<button class="tab ${DASH.centreTab === id ? 'active' : ''}" data-action="centre-tab" data-tab="${id}">${esc(label)}</button>`).join('')}
    </div>

    ${DASH.centreTab === 'inventory' ? centreInventoryTab(c) : ''}
    ${DASH.centreTab === 'profile' ? centreProfileTab(c) : ''}
    ${DASH.centreTab === 'history' ? centreHistoryTab(c, history) : ''}
    ${DASH.centreTab === 'quality' ? centreQualityTab(c) : ''}
  </div>`;
}

function centreInventoryTab(c) {
  return `
  <div class="table-wrap" style="margin-bottom:.9rem">
    <h3>🧪 ${esc(t('inventoryTitle'))}</h3>
    <table>
      <thead><tr>
        <th>${esc(t('colGroup'))}</th><th>${esc(t('colComponent'))}</th>
        <th>${esc(t('colQty'))}</th><th>${esc(t('colStatus'))}</th><th>${esc(t('colLastReported'))}</th><th></th>
      </tr></thead>
      <tbody>
        ${c.inventory.map(i => `
          <tr class="${i.updatedAtMin > 1440 ? 'row-stale' : ''}" data-row="${i.id}">
            <td><b>${i.group}</b></td>
            <td>${esc(componentLabel(i.component))}</td>
            <td><input class="input" type="number" min="0" max="99" value="${i.qty}" data-field="qty" /></td>
            <td>
              <select class="select" data-field="status">
                <option value="available" ${i.status === 'available' ? 'selected' : ''}>${esc(t('statusAvailable'))}</option>
                <option value="limited" ${i.status === 'limited' ? 'selected' : ''}>${esc(t('statusLimited'))}</option>
                <option value="unavailable" ${i.status === 'unavailable' ? 'selected' : ''}>${esc(t('statusUnavailable'))}</option>
              </select>
            </td>
            <td>${freshnessHTML(i.updatedAtMin)}</td>
            <td class="row-actions">
              <button class="btn btn-sm btn-primary" data-action="save-row" data-row="${i.id}">${esc(t('saveRow'))}</button>
              <input class="input" style="width:4.4rem;padding:.3rem .45rem" type="number" min="1" max="999" value="1"
                     data-field="delta" aria-label="${esc(t('deltaUnits'))} — ${esc(i.group)} ${esc(componentLabel(i.component))}" />
              <button class="btn btn-sm btn-outline" data-action="adjust-row" data-row="${i.id}" data-kind="received">＋ ${esc(t('unitsReceived'))}</button>
              <button class="btn btn-sm btn-outline" data-action="adjust-row" data-row="${i.id}" data-kind="issued">－ ${esc(t('unitsIssued'))}</button>
              <button class="btn btn-sm btn-ghost" data-action="mark-unavailable" data-row="${i.id}">${esc(t('markUnavailable'))}</button>
            </td>
          </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="form-actions">
    <button class="btn btn-primary" data-action="publish-all">⬆ ${esc(t('publishUpdates'))}</button>
    <span class="muted" style="font-size:.82rem;align-self:center">Every save, received or issued action writes an InventoryUpdate row (actor + timestamp) and resets the freshness clock.</span>
  </div>

  <div class="notice info mt-2">💡 <div>Data quality tip: update at least every 6 hours. Centres with fresh inventory rank higher in public search results.</div></div>`;
}

function centreProfileTab(c) {
  return `
  <div class="grid cols-2">
    <div class="card">
      <h3>🏢 Profile</h3>
      <div class="field"><label>Centre name</label><input class="input" value="${esc(c.name)}" /></div>
      <div class="field"><label>Address</label><input class="input" value="${esc(c.address)}" /></div>
      <div class="field-row cols-2">
        <div class="field"><label>Phone</label><input class="input" value="${esc(c.phone)}" /></div>
        <div class="field"><label>Email</label><input class="input" value="${esc(c.email)}" /></div>
      </div>
      <div class="field"><label>Operating hours</label><input class="input" value="${esc(c.hours)}" /></div>
      <button class="btn btn-primary" data-action="toast" data-msg="Profile saved (demo)">Save profile</button>
    </div>
    <div class="card">
      <h3>🛡️ Verification</h3>
      <dl class="kv">
        <dt>Status</dt><dd>${c.verified ? '<span class="badge badge-verified">Verified</span>' : '<span class="badge badge-stale">Pending</span>'}</dd>
        <dt>Verified on</dt><dd>${esc(c.verifiedOn || '—')}</dd>
        <dt>Account role</dt><dd>centre_staff</dd>
        <dt>Publish rights</dt><dd>${c.verified ? 'Inventory + profile' : 'Limited'}</dd>
      </dl>
      <hr class="divider" />
      <h3>🔔 Notifications</h3>
      ${NOTIFICATIONS.slice(0, 2).map(n => `<p style="font-size:.85rem;margin:.35rem 0">${freshnessHTML(n.minutes)} — ${esc(n.text)}</p>`).join('')}
      <hr class="divider" />
      <div class="notice safe">🔒 <div>Role-based access: your account can only modify this centre’s inventory and profile. All changes are audit-logged.</div></div>
    </div>
  </div>`;
}

function centreHistoryTab(c, history) {
  return `
  <div class="table-wrap">
    <h3>🕘 ${esc(t('updateHistory'))}</h3>
    <table>
      <thead><tr><th>When</th><th>Actor</th><th>Change</th></tr></thead>
      <tbody>
        ${history.length ? history.map(h => `
          <tr><td>${freshnessHTML(h.minutes)}</td><td class="mono">${esc(h.user)}</td><td>${esc(h.action)}</td></tr>`).join('')
        : `<tr><td colspan="3" class="muted">No updates recorded yet.</td></tr>`}
      </tbody>
    </table>
  </div>`;
}

function centreQualityTab(c) {
  const stale = c.inventory.filter(i => i.updatedAtMin > 1440);
  const fresh = c.inventory.filter(i => i.updatedAtMin <= 60);
  return `
  <div class="grid cols-2">
    <div class="card">
      <h3>📈 Freshness coverage</h3>
      <div class="bars mt-1">
        ${[['≤ 1 h', fresh.length, c.inventory.length], ['≤ 6 h', c.inventory.filter(i => i.updatedAtMin <= 360).length, c.inventory.length], ['> 24 h', stale.length, c.inventory.length]]
          .map(([label, n, total]) => `
          <div class="bar-row">
            <span>${label}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.round((n / total) * 100)}%"></div></div>
            <b>${n}</b>
          </div>`).join('')}
      </div>
      <p class="muted" style="font-size:.84rem;margin-top:.8rem">Public ranking weights freshness at ~24%. Keep rows under 6 hours for best visibility.</p>
    </div>
    <div class="card">
      <h3>🚩 Flags</h3>
      ${stale.length
        ? stale.map(i => `<p style="font-size:.88rem"><b>${i.group} · ${esc(componentLabel(i.component))}</b> — ${freshnessHTML(i.updatedAtMin)} ${i.qty ? '' : '<span class="badge badge-stale">zero stock</span>'}</p>`).join('')
        : '<p class="muted">No stale rows. Nice work — your data quality is healthy.</p>'}
      <hr class="divider" />
      <button class="btn btn-primary" data-action="publish-all">⬆ ${esc(t('publishUpdates'))}</button>
    </div>
  </div>`;
}

/* ---------------- HOSPITAL DASHBOARD ---------------- */
function viewHospitalDash() {
  const guard = roleGuard('hospital', t('hospitalDash'));
  if (guard) return guard;

  const hospital = HOSPITALS[0];
  const tabs = [
    ['create', t('createRequest')],
    ['requests', t('activeRequests')],
    ['notifications', t('notifications')]
  ];

  return `
  <div class="container section">
    <div class="dash-top">
      <div>
        <span class="badge badge-role">Hospital staff</span>
        <h1>${esc(t('hospitalDash'))}</h1>
        <p>${esc(hospital.name)} · ${esc(hospital.city)} · ${hospital.beds} beds</p>
      </div>
      <a class="btn btn-emergency" href="#/search?emergency=1">🩸 ${esc(t('needBloodNow'))}</a>
    </div>

    <div class="stat-grid">
      <div class="stat"><b>${DASH.requests.filter(r => r.status < 5).length}</b><span>open requests</span></div>
      <div class="stat b-green"><b>${DASH.requests.filter(r => r.status === 5).length}</b><span>resolved</span></div>
      <div class="stat b-blue"><b>${CENTRES.filter(c => c.verified).length}</b><span>matched centres nearby</span></div>
      <div class="stat b-amber"><b>${DASH.requests.filter(r => r.urgency === 'emergency' && r.status < 5).length}</b><span>emergency priority</span></div>
    </div>

    <div class="tabs">
      ${tabs.map(([id, label]) => `<button class="tab ${DASH.hospitalTab === id ? 'active' : ''}" data-action="hospital-tab" data-tab="${id}">${esc(label)}</button>`).join('')}
    </div>

    ${DASH.hospitalTab === 'create' ? hospitalCreateTab() : ''}
    ${DASH.hospitalTab === 'requests' ? hospitalRequestsTab() : ''}
    ${DASH.hospitalTab === 'notifications' ? hospitalNotificationsTab() : ''}

    <div class="notice info mt-2">🔒 <div>${esc(t('hospitalNote'))}</div></div>
  </div>`;
}

function hospitalCreateTab() {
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
            <select class="select" name="component">${COMPONENTS.map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select>
          </div>
          <div class="field"><label>${esc(t('quantity'))}</label><input class="input" type="number" name="qty" min="1" max="20" value="2" /></div>
          <div class="field"><label>${esc(t('urgency'))}</label>
            <select class="select" name="urgency">${URGENCIES.map(u => `<option value="${u.id}" ${u.id === 'emergency' ? 'selected' : ''}>${esc(u.label)}</option>`).join('')}</select>
          </div>
        </div>
        <div class="field"><label>${esc(t('locationLabel'))}</label>
          <select class="select" name="area" aria-label="${esc(t('locationLabel'))}">${AREAS.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Clinical note (minimised)</label><input class="input" name="note" placeholder="e.g. Pre-op requirement, OT at 18:00" /></div>
        <div class="form-actions">
          <button class="btn btn-emergency" type="submit">Create &amp; discover centres</button>
        </div>
      </form>
    </div>
    <div>
      <div class="card">
        <h3>🩸 ${esc(t('discoverCentres'))}</h3>
        <p class="muted" style="font-size:.85rem">Live preview for <b>O- · Whole Blood</b> around Saket.</p>
        ${rankCentres({ group: 'O-', component: 'whole', loc: areaById('saket') }).slice(0, 3).map(r => `
          <div class="inventory-line" style="margin-bottom:.5rem">
            <span class="label"><a href="#/centre/${r.centre.id}">${esc(r.centre.name.split('—')[0].trim())}</a></span>
            <span class="qty">${qtyLabel(r.centre, r.entry)}</span>
            ${freshnessHTML(r.entry.updatedAtMin)}
            ${r.distance != null ? `<span class="muted" style="font-size:.78rem">${r.distance.toFixed(1)} km</span>` : ''}
          </div>`).join('')}
        <button class="btn btn-outline btn-sm mt-1" data-action="notify">🔔 ${esc(t('notifyMatched'))}</button>
      </div>
    </div>
  </div>`;
}

function hospitalRequestsTab() {
  return `
  <div class="table-wrap">
    <h3>📋 ${esc(t('activeRequests'))}</h3>
    <table>
      <thead><tr>
        <th>ID</th><th>${esc(t('colGroup'))}</th><th>${esc(t('colComponent'))}</th>
        <th>${esc(t('colQty'))}</th><th>${esc(t('urgency'))}</th><th>${esc(t('reqStatus'))}</th><th>${esc(t('colAction'))}</th>
      </tr></thead>
      <tbody>
        ${DASH.requests.map(r => `
          <tr>
            <td><b>${esc(r.id)}</b><br /><small class="muted">${freshnessHTML(r.minutes)}</small></td>
            <td><b>${r.group}</b></td>
            <td>${esc(componentLabel(r.component))}</td>
            <td>${r.qty} u</td>
            <td>${r.urgency === 'emergency' ? '<span class="badge badge-stale">Emergency</span>' : `<span class="badge badge-info">${esc(urgencyLabel(r.urgency))}</span>`}</td>
            <td>${pipeStatus(r.status)}</td>
            <td>
              ${r.status < 5
                ? `<button class="btn btn-sm btn-outline" data-action="advance-request" data-id="${r.id}">${esc(t('advance'))} →</button>`
                : '<span class="badge badge-available">✓ Resolved</span>'}
            </td>
          </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="grid cols-3 mt-2">
    <div class="card"><h3>How matching works</h3><p>Requirements are matched on group, component, availability, freshness, distance and verification — never on medical judgement.</p></div>
    <div class="card"><h3>Coordination statuses</h3><p>Created → Searching → Potential centre identified → Centre contacted → Confirmation pending → Resolved.</p></div>
    <div class="card"><h3>Escalation</h3><p>Unresolved emergency requests can be broadcast to the notification network of authorised participating organisations.</p></div>
  </div>`;
}

function hospitalNotificationsTab() {
  return `
  <div class="grid cols-2">
    <div class="card">
      <h3>🔔 ${esc(t('notifications'))}</h3>
      ${NOTIFICATIONS.map(n => `
        <div class="inventory-line" style="margin-bottom:.5rem">
          <span class="label">${esc(n.to)}</span>
          <span class="muted" style="font-size:.82rem">${esc(n.text)}</span>
          ${freshnessHTML(n.minutes)}
          <span class="badge ${n.state === 'delivered' ? 'badge-available' : 'badge-limited'}">${esc(n.state)}</span>
        </div>`).join('')}
      <button class="btn btn-primary mt-1" data-action="notify">🔔 ${esc(t('notifyMatched'))}</button>
    </div>
    <div class="card">
      <h3>🛡️ Safeguards</h3>
      <ul style="padding-left:1.1rem;font-size:.9rem;color:var(--ink-2)">
        <li>Only verified hospitals can broadcast requests.</li>
        <li>Recipients are limited to participating organisations matching the requirement.</li>
        <li>Rate limiting and abuse prevention on every outbound alert.</li>
        <li>Consent, privacy and audit logging applied throughout.</li>
        <li>Personal data minimised — requests carry clinical need only.</li>
      </ul>
    </div>
  </div>`;
}

/* ---------------- ADMIN DASHBOARD ---------------- */
function viewAdminDash() {
  const guard = roleGuard('admin', t('adminDash'));
  if (guard) return guard;

  const pending = DASH.queue.filter(q => q.status === 'pending');
  const staleCentres = CENTRES.filter(c => centreFreshnessMinutes(c) > 1440);
  const openReports = DASH.reports.filter(r => r.status === 'open');

  const tabs = [
    ['queue', t('queueTitle')],
    ['reports', t('reports')],
    ['quality', t('dataQuality')],
    ['audit', t('auditLog')],
    ['analytics', t('analytics')]
  ];

  return `
  <div class="container section">
    <div class="dash-top">
      <div>
        <span class="badge badge-role">Administrator</span>
        <h1>${esc(t('adminDash'))}</h1>
        <p>Onboarding · verification · data quality · audit · analytics</p>
      </div>
      <span class="badge badge-info">Pilot region: Delhi NCR</span>
    </div>

    <div class="stat-grid">
      <div class="stat"><b>${CENTRES.length}</b><span>participating centres</span></div>
      <div class="stat b-blue"><b>${CENTRES.filter(c => c.verified).length}</b><span>verified</span></div>
      <div class="stat b-amber"><b>${pending.length}</b><span>pending verification</span></div>
      <div class="stat ${staleCentres.length ? 'b-amber' : 'b-green'}"><b>${staleCentres.length}</b><span>stale centres (&gt;24h)</span></div>
      <div class="stat b-green"><b>${openReports.length}</b><span>open reports</span></div>
    </div>

    <div class="tabs">
      ${tabs.map(([id, label]) => `<button class="tab ${DASH.adminTab === id ? 'active' : ''}" data-action="admin-tab" data-tab="${id}">${esc(label)}</button>`).join('')}
    </div>

    ${DASH.adminTab === 'queue' ? adminQueueTab(pending) : ''}
    ${DASH.adminTab === 'reports' ? adminReportsTab() : ''}
    ${DASH.adminTab === 'quality' ? adminQualityTab(staleCentres) : ''}
    ${DASH.adminTab === 'audit' ? adminAuditTab() : ''}
    ${DASH.adminTab === 'analytics' ? adminAnalyticsTab() : ''}
  </div>`;
}

function adminQueueTab(pending) {
  return `
  <h3 style="margin-bottom:.7rem">${esc(t('queueTitle'))} ${pending.length ? `<span class="badge badge-limited">${pending.length} pending</span>` : ''}</h3>
  ${pending.length ? pending.map(q => `
    <div class="verify-item">
      <div class="who">
        <b>${esc(q.name)}</b>
        <small>${esc(q.submittedBy)} · submitted ${esc(q.submitted)}</small>
        <div class="cc-badges" style="margin-top:.35rem">${q.docs.map(d => `<span class="badge badge-info">📄 ${esc(d)}</span>`).join('')}</div>
      </div>
      <div class="actions">
        <button class="btn btn-success btn-sm" data-action="verify" data-id="${q.id}" data-decision="approved">✓ ${esc(t('approve'))}</button>
        <button class="btn btn-outline btn-sm" data-action="verify" data-id="${q.id}" data-decision="rejected">✗ ${esc(t('reject'))}</button>
        <button class="btn btn-ghost btn-sm" data-action="toast" data-msg="Documents opened (demo)">View documents</button>
      </div>
    </div>`).join('')
  : `<div class="empty-state"><div class="big">✅</div><h3>Queue clear</h3><p>No centres awaiting verification. New submissions appear here with their documents.</p></div>`}

  <div class="grid cols-2 mt-2">
    <div class="card">
      <h3>🏥 Hospital accounts</h3>
      ${HOSPITALS.map(h => `<div class="flex-between" style="padding:.35rem 0;border-bottom:1px dashed var(--line)"><span>${esc(h.name)}</span><span class="badge badge-verified">verified</span></div>`).join('')}
      <button class="btn btn-outline btn-sm mt-1" data-action="toast" data-msg="Hospital onboarding form opened (demo)">+ Approve hospital</button>
    </div>
    <div class="card">
      <h3>🔔 Notification network</h3>
      ${NOTIFICATIONS.map(n => `<p style="font-size:.85rem;margin:.4rem 0">${freshnessHTML(n.minutes)} — <b>${esc(n.to)}</b><br /><span class="muted">${esc(n.text)}</span></p>`).join('')}
    </div>
  </div>`;
}

function adminReportsTab() {
  return `
  <div class="table-wrap">
    <h3>🚩 ${esc(t('reports'))}</h3>
    <table>
      <thead><tr><th>ID</th><th>Type</th><th>Target</th><th>Severity</th><th>Raised</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${DASH.reports.map(r => `
          <tr>
            <td><b>${esc(r.id)}</b></td>
            <td>${esc(r.type)}</td>
            <td>${esc(r.target)}</td>
            <td><span class="badge ${r.severity === 'high' ? 'badge-stale' : r.severity === 'medium' ? 'badge-limited' : 'badge-info'}">${esc(r.severity)}</span></td>
            <td>${freshnessHTML(r.minutes)}</td>
            <td><span class="badge ${r.status === 'open' ? 'badge-limited' : 'badge-available'}">${esc(r.status)}</span></td>
            <td>${r.status === 'open' ? `<button class="btn btn-sm btn-outline" data-action="resolve-report" data-id="${r.id}">Resolve</button>` : ''}</td>
          </tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

function adminQualityTab(staleCentres) {
  return `
  <div class="grid cols-2">
    <div class="card">
      <h3>⏰ Stale centres (&gt;24h)</h3>
      ${staleCentres.length ? staleCentres.map(c => `
        <div class="inventory-line" style="margin-bottom:.5rem">
          <span class="label"><a href="#/centre/${c.id}">${esc(c.name)}</a></span>
          ${freshnessHTML(centreFreshnessMinutes(c))}
          <button class="btn btn-sm btn-outline" data-action="toast" data-msg="Reminder sent to ${esc(c.name)} (demo)">Send reminder</button>
        </div>`).join('')
      : '<p class="muted">All centres updated within the last 24 hours.</p>'}
    </div>
    <div class="card">
      <h3>📊 Data-quality signals</h3>
      <div class="bars mt-1">
        ${[
          ['Fresh', CENTRES.filter(c => centreFreshnessMinutes(c) <= 60).length],
          ['Aging', CENTRES.filter(c => { const m = centreFreshnessMinutes(c); return m > 60 && m <= 1440; }).length],
          ['Stale', staleCentres.length],
          ['Unverified', CENTRES.filter(c => !c.verified).length]
        ].map(([label, n]) => `
          <div class="bar-row"><span>${label}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.round((n / CENTRES.length) * 100)}%"></div></div>
            <b>${n}</b></div>`).join('')}
      </div>
      <p class="muted" style="font-size:.84rem;margin-top:.8rem">Automated rules flag suspicious activity: impossible quantity jumps, burst updates from a single account, and updates outside declared operating hours.</p>
    </div>
  </div>`;
}

function adminAuditTab() {
  return `
  <div class="table-wrap">
    <h3>📜 ${esc(t('auditLog'))}</h3>
    <table>
      <thead><tr><th>When</th><th>Actor</th><th>Role</th><th>Action</th></tr></thead>
      <tbody>
        ${DASH.audit.map(a => `
          <tr><td>${freshnessHTML(a.minutes)}</td><td class="mono">${esc(a.actor)}</td>
          <td><span class="badge badge-info">${esc(a.role)}</span></td><td>${esc(a.action)}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

function adminAnalyticsTab() {
  const max = Math.max(...SEARCH_ANALYTICS.map(a => a.count));
  return `
  <div class="grid cols-2">
    <div class="card">
      <h3>🔎 ${esc(t('analytics'))}</h3>
      <div class="bars mt-1">
        ${SEARCH_ANALYTICS.map(a => `
          <div class="bar-row"><span><b>${a.group}</b></span>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.round((a.count / max) * 100)}%"></div></div>
            <b>${a.count}</b></div>`).join('')}
      </div>
    </div>
    <div class="card">
      <h3>📈 Platform health</h3>
      <div class="stat-grid" style="grid-template-columns:1fr 1fr">
        <div class="stat"><b>1,240</b><span>searches / 30 days</span></div>
        <div class="stat b-blue"><b>71%</b><span>with location</span></div>
        <div class="stat b-green"><b>68%</b><span>rows updated ≤6 h</span></div>
        <div class="stat b-amber"><b>3.2 min</b><span>median time to call</span></div>
      </div>
      <div class="notice safe mt-1">✅ <div>Search-to-call conversion is the core success metric: the platform exists to shorten the path from question to confirmed conversation.</div></div>
    </div>
  </div>`;
}

/* ---------------- auth page (live login / register) ---------------- */
function authRoleOptions(selected) {
  const roles = [
    ['patient', 'rolePatient'], ['donor', 'roleDonor'], ['hospital', 'roleHospital'],
    ['doctor', 'roleDoctor'], ['organization', 'roleOrganization'],
    ['centre', 'roleCentre'], ['admin', 'roleAdmin']
  ];
  return roles.map(([v, k]) => `<option value="${v}"${selected === v ? ' selected' : ''}>${esc(t(k))}</option>`).join('');
}

function viewAuth() {
  const user = (window.RaktAPI && RaktAPI.user && RaktAPI.user()) || null;
  if (user) return authSignedInHTML(user);

  return `
  <div class="container section auth-page">
    <div class="auth-head">
      <h1>🔐 ${esc(t('authLoginTitle'))}</h1>
      <p class="muted">${esc(t('authLoginSub'))}</p>
      ${window.RAKT_LIVE ? `<span class="demo-chip live-chip">● ${esc(t('liveData'))}</span>` : ''}
    </div>
    <div class="grid cols-2 auth-grid">
      <div class="card">
        <h3>${esc(t('authSignIn'))}</h3>
        <form data-form="auth-login" class="mt-1">
          <div class="field">
            <label for="authEmail">${esc(t('email'))}</label>
            <input class="input" type="email" id="authEmail" name="email" required autocomplete="username" value="aarav@raktsetu.demo" />
          </div>
          <div class="field">
            <label for="authPass">${esc(t('password'))}</label>
            <input class="input" type="password" id="authPass" name="password" required autocomplete="current-password" value="raktsetu123" />
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">${esc(t('authSignIn'))}</button>
          </div>
          <p class="form-note">${esc(t('authDemoCreds'))}</p>
        </form>
      </div>

      <div class="card">
        <h3>${esc(t('authCreateAccount'))}</h3>
        <form data-form="auth-register" class="mt-1">
          <div class="field">
            <label for="regName">${esc(t('authFullName'))}</label>
            <input class="input" type="text" id="regName" name="name" required autocomplete="name" />
          </div>
          <div class="field-row cols-2">
            <div class="field">
              <label for="regEmail">${esc(t('email'))}</label>
              <input class="input" type="email" id="regEmail" name="email" required autocomplete="username" />
            </div>
            <div class="field">
              <label for="regPhone">${esc(t('authPhone'))}</label>
              <input class="input" type="tel" id="regPhone" name="phone" autocomplete="tel" />
            </div>
          </div>
          <div class="field">
            <label for="regPass">${esc(t('password'))}</label>
            <input class="input" type="password" id="regPass" name="password" required minlength="8" autocomplete="new-password" />
          </div>
          <div class="field-row cols-2">
            <div class="field">
              <label for="regRole">${esc(t('roleLabel'))}</label>
              <select class="select" id="regRole" name="role">${authRoleOptions('patient')}</select>
            </div>
            <div class="field">
              <label for="regGroup">${esc(t('bloodGroup'))}</label>
              <select class="select" id="regGroup" name="blood_group">
                <option value="">—</option>
                ${BLOOD_GROUPS.map(g => `<option value="${g}">${g}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="field">
            <label for="regArea">${esc(t('area'))}</label>
            <input class="input" type="text" id="regArea" name="area" placeholder="Saket, Delhi" />
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">${esc(t('authCreateAccount'))}</button>
          </div>
          <p class="form-note">${esc(t('authRegisterNote'))}</p>
        </form>
      </div>
    </div>
  </div>`;
}

function authSignedInHTML(user) {
  const role = user.role || 'patient';
  const dash = { centre: '#/dashboard/centre', hospital: '#/dashboard/hospital', admin: '#/dashboard/admin' }[role];
  return `
  <div class="container section auth-page">
    <div class="auth-head">
      <h1>✅ ${esc(t('authWelcome', { name: user.name || user.email || '', role: t('account_' + role) }))}</h1>
      <p class="muted">${esc(t('authRoleFromToken'))}</p>
      ${window.RAKT_LIVE ? `<span class="demo-chip live-chip">● ${esc(t('liveData'))}</span>` : ''}
    </div>
    <div class="card auth-card">
      <div class="profile-hero">
        ${avatarHTML(apiInitials(user.name || user.email), 'avatar-xl')}
        <div>
          <h3>${esc(user.name || '')}</h3>
          <p class="muted" style="font-size:.85rem">${esc(user.email || '')}</p>
          <span class="badge badge-role">${esc(t('account_' + role))}</span>
        </div>
      </div>
      <div class="kv mt-1">
        <div><span>${esc(t('roleLabel'))}</span><b>${esc(t('authRoleLoaded', { role: t('account_' + role) }))}</b></div>
        ${user.blood_group ? `<div><span>${esc(t('bloodGroup'))}</span><b>${esc(user.blood_group)}</b></div>` : ''}
        ${user.area ? `<div><span>${esc(t('area'))}</span><b>${esc(user.area)}</b></div>` : ''}
      </div>
      <div class="form-actions mt-1">
        ${dash ? `<a class="btn btn-primary" href="${dash}">${esc(t('authGoDash'))}</a>` : `<span class="muted" style="font-size:.85rem">${esc(t('authNoDash'))}</span>`}
        <button class="btn btn-ghost" type="button" data-action="auth-signout">${esc(t('authSignOut'))}</button>
      </div>
    </div>
  </div>`;
}

/* ---------------- shared: role guard ---------------- */
function roleGuard(role, dashName) {
  if (window.APP_ROLE === role) return null;
  const roleName = { centre: 'centre staff', hospital: 'hospital staff', admin: 'administrator' }[role];
  const signedIn = !!(window.RaktAPI && RaktAPI.user && RaktAPI.user());
  const intro = signedIn
    ? esc(t('authRoleLocked', { role: roleName }))
    : esc(t('demoRoleNeeded', { role: roleName })) + ' Role-based access control keeps every account inside its own permissions.';
  const cta = signedIn
    ? `<a class="btn btn-primary" href="#/auth">${esc(t('authSignIn'))} → ${esc(roleName)}</a>`
    : `<button class="btn btn-primary" data-action="set-role" data-role="${role}">${esc(t('switchRole'))} → ${esc(roleName)}</button>`;
  return `
  <div class="container section">
    <div class="role-guard">
      <div style="font-size:2rem">🔒</div>
      <h2>${esc(dashName)}</h2>
      <p>${intro}</p>
      ${cta}
    </div>
    <div class="grid cols-3">
      <div class="card"><div class="card-icon">👤</div><h3>Public user</h3><p>Search, view centres, call and navigate. No write access anywhere.</p></div>
      <div class="card"><div class="card-icon">🩸</div><h3>Centre staff</h3><p>Publish inventory and manage one centre profile — every change audited.</p></div>
      <div class="card"><div class="card-icon">🏥</div><h3>Hospital / Admin</h3><p>Hospitals create requirements; admins manage verification, reports and logs.</p></div>
    </div>
  </div>`;
}
