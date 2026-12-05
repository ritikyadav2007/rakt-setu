/* ============================================================
   RaktSetu — app.js
   Hash router, RBAC demo role, language switch, geolocation,
   delegated interactions, AI search flow, freshness ticker.
   ============================================================ */

window.APP_ROLE = localStorage.getItem('raktsetu_role') || 'patient';
if (window.APP_ROLE === 'public') window.APP_ROLE = 'patient'; /* legacy value */
/* a signed-in API account's role claim (JWT) wins over the stored demo role */
if (window.RaktAPI && RaktAPI.user && RaktAPI.user() && RaktAPI.jwt) {
  const claims = RaktAPI.jwt(RaktAPI.token());
  if (claims && claims.role) window.APP_ROLE = claims.role;
}

const app = document.getElementById('app');

/* ---------------- routing ---------------- */
function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, query = ''] = raw.split('?');
  const params = {};
  new URLSearchParams(query).forEach((v, k) => { params[k] = v; });
  return { path: path || '/', params };
}

function buildHash(path, params) {
  const qs = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== '' && v != null) qs.set(k, v);
  });
  const s = qs.toString();
  return '#' + path + (s ? '?' + s : '');
}

function navigate(path, params) {
  location.hash = buildHash(path, params);
}

function currentParams() { return parseHash().params; }

function withParams(updates) {
  const { path, params } = parseHash();
  navigate(path, { ...params, ...updates });
}

/* ---------------- render ---------------- */
function render(opts) {
  const { path, params } = parseHash();
  /* opts.keepScroll: background re-renders (auto-refresh) must not jump
     the page back to the top */
  const keepY = opts && opts.keepScroll ? window.scrollY : null;
  let html;

  if (path === '/' || path === '') {
    html = viewHome();
  }
  else if (path === '/welcome') html = viewWelcome();
  else if (path === '/blood') html = viewBlood(params);
  else if (path === '/donor') html = viewDonor(params);
  else if (path === '/hospital') html = viewHospitalSection(params);
  else if (path === '/doctor') html = viewDoctor(params);
  else if (path === '/health') html = viewHealth(params);
  else if (path === '/community') html = viewCommunity(params);
  else if (path === '/profile') html = viewProfile(params);
  else if (path === '/auth') html = viewAuth();
  else if (path === '/search') html = viewSearch(params);
  else if (path === '/centres') html = viewCentres();
  else if (path.startsWith('/centre/')) html = viewCentreDetail(path.split('/')[2]);
  else if (path === '/about') html = viewAbout();
  else if (path === '/dashboard/centre') html = viewCentreDash();
  else if (path === '/dashboard/hospital') html = viewHospitalDash();
  else if (path === '/dashboard/admin') html = viewAdminDash();
  else html = viewHome();

  app.innerHTML = html;
  markActiveNav(path);
  updateAuthUI();
  closeMobileNav();
  initHeroCarousel();
  if (path === '/search') RaktAPI.maybeSearch(params);
  /* 'instant' (not CSS smooth) — background refreshes must not animate a
     scroll jump; the old `'instant' in window` check was always false */
  window.scrollTo({ top: keepY == null ? 0 : keepY, behavior: 'instant' });
}

function markActiveNav(path) {
  document.querySelectorAll('.main-nav a[data-nav], .bottom-nav a[data-nav]').forEach(a => {
    const target = a.getAttribute('data-nav');
    const active = target === path || (target !== '/' && path.startsWith(target)) ||
      (target === '/centres' && path.startsWith('/centre/'));
    a.classList.toggle('active', active);
  });
}

function updateRoleVisibility() {
  document.querySelectorAll('[data-roles]').forEach(el => {
    const allowed = el.getAttribute('data-roles').split(',');
    el.style.display = allowed.includes(window.APP_ROLE) ? '' : 'none';
  });
}

function setRole(role) {
  /* signed-in accounts take their role from the API token, never from the demo switcher */
  if (window.RaktAPI && RaktAPI.user && RaktAPI.user()) {
    toast(t('authRoleFromToken'), 'info');
    return false;
  }
  window.APP_ROLE = role;
  localStorage.setItem('raktsetu_role', role);
  const sel = document.getElementById('roleSelect');
  if (sel) sel.value = role;
  updateRoleVisibility();
  render();
  return true;
}

/* ---------------- live session (header login panel) ---------------- */
function applySessionRole(role) {
  window.APP_ROLE = role || 'patient';
  localStorage.setItem('raktsetu_role', window.APP_ROLE);
  const sel = document.getElementById('roleSelect');
  if (sel) sel.value = window.APP_ROLE;
  updateRoleVisibility();
}

function updateAuthUI() {
  const user = (window.RaktAPI && RaktAPI.user && RaktAPI.user()) || null;
  const guest = document.getElementById('lpGuest');
  const member = document.getElementById('lpMember');
  if (guest) guest.hidden = !!user;
  if (member) member.hidden = !user;
  const label = document.getElementById('loginBtnLabel');
  if (label) label.textContent = user ? String(user.name || user.email || t('login')).split(' ')[0] : t('login');
  const nameEl = document.getElementById('lpUserName');
  if (nameEl && user) nameEl.textContent = user.name || user.email || '';
  const roleEl = document.getElementById('lpUserRole');
  if (roleEl && user) roleEl.textContent = t('authRoleLoaded', { role: t('account_' + (user.role || 'patient')) });
}

function doSignOut() {
  if (window.RaktAPI && RaktAPI.signOut) RaktAPI.signOut();
  applySessionRole('patient');
  updateAuthUI();
  toast(t('authSignedOut'), 'success');
  render();
  /* restore the shared demo session so API-backed actions keep working */
  if (window.RaktAPI && RaktAPI.boot) RaktAPI.boot().then(ok => { if (ok) render(); });
}

function finishAuth(user, msg) {
  applySessionRole(user && user.role);
  updateAuthUI();
  toast(msg, 'success');
  const dest = { centre: '#/dashboard/centre', hospital: '#/dashboard/hospital', admin: '#/dashboard/admin' }
    [(user && user.role) || ''] || '#/profile';
  RaktAPI.boot().then(() => {
    if (location.hash === dest) render();
    else location.hash = dest;
  });
}

async function authLogin(fd, form) {
  const email = String(fd.get('email') || '').trim();
  const password = String(fd.get('password') || '');
  if (!email || !password) { toast(t('authRequired'), 'error'); return; }
  const btn = form.querySelector('[type="submit"]');
  if (btn) btn.disabled = true;
  try {
    const user = await RaktAPI.login(email, password);
    finishAuth(user, t('authWelcome', { name: user.name || email, role: t('account_' + (user.role || 'patient')) }));
  } catch (err) {
    toast((err && err.message) || 'Sign-in failed', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function authRegister(fd, form) {
  const fields = {
    name: String(fd.get('name') || '').trim(),
    email: String(fd.get('email') || '').trim(),
    phone: String(fd.get('phone') || '').trim(),
    password: String(fd.get('password') || ''),
    role: String(fd.get('role') || 'patient'),
    blood_group: String(fd.get('blood_group') || ''),
    area: String(fd.get('area') || '').trim()
  };
  if (!fields.name || !fields.email || !fields.password) { toast(t('authRequired'), 'error'); return; }
  const btn = form.querySelector('[type="submit"]');
  if (btn) btn.disabled = true;
  try {
    const user = await RaktAPI.register(fields);
    finishAuth(user, t('authAccountCreated'));
  } catch (err) {
    toast((err && err.message) || 'Registration failed', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* ---------------- emergency help modal ---------------- */
function openEmergencyModal() {
  const m = document.getElementById('emergencyModal');
  if (!m) return;
  m.hidden = false;
  document.body.classList.add('modal-open');
  const first = m.querySelector('.modal-opt');
  if (first) first.focus();
}
function closeEmergencyModal() {
  const m = document.getElementById('emergencyModal');
  if (!m) return;
  m.hidden = true;
  document.body.classList.remove('modal-open');
}

/* mount / re-mount overlay markup (i18n refresh) */
function mountOverlays() {
  const slot = document.getElementById('modalSlot');
  if (!slot) return;
  const wasOpen = !!(slot.querySelector('#emergencyModal') && !slot.querySelector('#emergencyModal').hidden);
  slot.innerHTML = emergencyModalHTML();
  if (wasOpen) slot.querySelector('#emergencyModal').hidden = false;
}

function openSheet(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.hidden = false;
  document.body.classList.add('modal-open');
}
function closeSheet(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.hidden = true;
  if (!document.querySelector('.modal-backdrop:not([hidden])')) document.body.classList.remove('modal-open');
}

/* ---------------- toast ---------------- */
function toast(msg, type = '') {
  const stack = document.getElementById('toastStack');
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = `<span>${esc(msg)}</span><span class="x">✕</span>`;
  el.querySelector('.x').onclick = () => el.remove();
  stack.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

/* ---------------- language ---------------- */
function switchLang(lang) {
  setLang(lang);
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === LANG));
  applyStaticTranslations();
  mountOverlays();
  render();
}

/* ---------------- geolocation ---------------- */
function useMyLocation(form) {
  if (!navigator.geolocation) { toast('Geolocation is not supported by this browser.', 'error'); return; }
  toast('Detecting your location…', 'info');
  navigator.geolocation.getCurrentPosition(
    pos => {
      const lat = pos.coords.latitude.toFixed(5), lng = pos.coords.longitude.toFixed(5);
      if (form) {
        const set = (n, v) => { const el = form.querySelector(`[name="${n}"]`); if (el) el.value = v; };
        set('lat', lat); set('lng', lng); set('locName', 'My location');
      }
      const { path, params } = parseHash();
      if (path === '/search') {
        navigate('/search', { ...params, lat, lng, locName: 'My location', area: '' });
      } else {
        toast('Location set — now run your search.', 'success');
      }
    },
    () => toast('Could not read your location. Choose an area instead.', 'error'),
    { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
  );
}

/* ---------------- search form ---------------- */
function readSearchForm(form) {
  const fd = new FormData(form);
  const p = {};
  ['group', 'component', 'qty', 'area', 'lat', 'lng', 'locName', 'urgency'].forEach(k => {
    const v = fd.get(k);
    if (v !== null && v !== '') p[k] = v;
  });
  if (p.area) { delete p.lat; delete p.lng; }
  if (p.urgency === 'emergency') p.emergency = '1';
  return p;
}

/* ---------------- AI flow ---------------- */
function renderAIConfirm(parsed) {
  const slot = document.getElementById('aiConfirmSlot');
  if (!slot) return;
  const areaName = parsed.area === 'MYLOCATION' ? 'my location' : (areaById(parsed.area) || {}).name;
  const bits = [];
  if (parsed.group) bits.push(parsed.group);
  if (parsed.component) bits.push(componentLabel(parsed.component));
  if (areaName) bits.push(areaName);
  bits.push(urgencyLabel(parsed.urgency));
  if (parsed.qty) bits.push(parsed.qty + ' units');

  slot.innerHTML = `
    <div class="ai-confirm mt-1">
      <b>✨ ${esc(t('aiParsed'))}</b>
      <div class="parsed">${bits.map(b => `<span>${esc(b)}</span>`).join('')}</div>
      <div class="inline-tools">
        <button class="btn btn-primary btn-sm" data-action="ai-run">${esc(t('aiConfirm'))}</button>
        <button class="btn btn-ghost btn-sm" data-action="ai-clear">${esc(t('aiEdit'))}</button>
      </div>
    </div>`;
}

function runAI() {
  const parsed = window.__AI_PARSED;
  if (!parsed) return;
  const params = {};
  if (parsed.group) params.group = parsed.group;
  if (parsed.component) params.component = parsed.component;
  if (parsed.urgency) params.urgency = parsed.urgency;
  if (parsed.qty) params.qty = parsed.qty;
  if (parsed.urgency === 'emergency') params.emergency = '1';
  if (parsed.area === 'MYLOCATION') {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => navigate('/search', { ...params, lat: pos.coords.latitude.toFixed(5), lng: pos.coords.longitude.toFixed(5), locName: 'My location' }),
        () => navigate('/search', params),
        { timeout: 8000 }
      );
      return;
    }
  } else if (parsed.area) params.area = parsed.area;
  navigate('/search', params);
}

/* ---------------- share ---------------- */
async function shareText(text, url) {
  const payload = { text, url: url || location.href };
  try {
    if (navigator.share) { await navigator.share(payload); return; }
    await navigator.clipboard.writeText(`${text} ${payload.url}`);
    toast('Copied to clipboard — paste it into your family group.', 'success');
  } catch {
    toast('Sharing was cancelled.', 'info');
  }
}

/* ---------------- dashboard actions ---------------- */
function saveRow(rowId, btn) {
  const tr = btn.closest('tr');
  const centre = CENTRES.find(c => c.id === DASH.centreId);
  const item = centre.inventory.find(i => i.id === rowId);
  if (!item) return;
  const qty = Math.max(0, parseInt(tr.querySelector('[data-field="qty"]').value, 10) || 0);
  const status = tr.querySelector('[data-field="status"]').value;
  const prev = item.qty;
  item.qty = qty;
  item.status = qty === 0 ? 'unavailable' : status === 'unavailable' ? 'limited' : status;
  item.updatedAtMin = 0;
  UPDATE_HISTORY.unshift({
    centreId: centre.id, user: 'anita.k@demo', minutes: 0,
    action: `Updated ${item.group} ${componentLabel(item.component)}: ${prev} → ${qty} units`
  });
  DASH.audit.unshift({ minutes: 0, actor: 'anita.k@demo', role: 'centre', action: `Inventory update accepted (${item.group} ${componentLabel(item.component)})` });
  if (window.RAKT_LIVE && /^[0-9a-f-]{36}$/i.test(item.id || '')) {
    apiFetch('/blood/inventory/' + item.id, { method: 'PUT', body: { units: qty, status: item.status } })
      .then(() => toast('Synced to API — PostgreSQL inventory row updated.', 'success'))
      .catch(err => toast('API sync failed: ' + err.message, 'error'));
  }
  toast(`Published ${item.group} ${componentLabel(item.component)} → ${qty} units. Freshness clock reset.`, 'success');
  render();
}

function publishAll() {
  const centre = CENTRES.find(c => c.id === DASH.centreId);
  const stale = centre.inventory.filter(i => i.updatedAtMin > 360);
  stale.forEach(i => { i.updatedAtMin = 0; });
  if (stale.length) {
    UPDATE_HISTORY.unshift({ centreId: centre.id, user: 'anita.k@demo', minutes: 0, action: `Published full inventory snapshot (${stale.length} rows refreshed)` });
    if (window.RAKT_LIVE) {
      stale.forEach(i => {
        if (/^[0-9a-f-]{36}$/i.test(i.id || '')) {
          apiFetch('/blood/inventory/' + i.id, { method: 'PUT', body: { units: i.qty, status: i.status } })
            .catch(err => console.warn('[RaktSetu API] inventory sync:', err.message));
        }
      });
    }
    toast(`${stale.length} rows refreshed and published to public search.`, 'success');
  } else {
    toast('All rows are already fresh (≤ 6 h).', 'info');
  }
  render();
}

/* per-row stock movements — mirrors POST /blood/inventory/:id/adjust on the API.
   kind: 'received' | 'issued'. Records actor + timestamp in the demo audit trail. */
function adjustRow(rowId, kind, btn) {
  const tr = btn.closest('tr');
  const centre = CENTRES.find(c => c.id === DASH.centreId);
  const item = centre.inventory.find(i => i.id === rowId);
  if (!item) return;
  const deltaEl = tr.querySelector('[data-field="delta"]');
  const delta = Math.min(999, Math.max(1, parseInt(deltaEl && deltaEl.value, 10) || 1));
  const prev = item.qty;
  item.qty = kind === 'received' ? prev + delta : Math.max(0, prev - delta);
  item.status = item.qty === 0 ? 'unavailable' : item.qty <= 3 ? 'limited' : (item.status === 'unavailable' ? 'limited' : item.status);
  item.updatedAtMin = 0;
  const verb = kind === 'received' ? t('unitsReceived') : t('unitsIssued');
  UPDATE_HISTORY.unshift({
    centreId: centre.id, user: 'anita.k@demo', minutes: 0,
    action: `${verb} ${delta} × ${item.group} ${componentLabel(item.component)}: ${prev} → ${item.qty} units`
  });
  DASH.audit.unshift({
    minutes: 0, actor: 'anita.k@demo', role: 'centre',
    action: `${verb} ${delta} units of ${item.group} ${componentLabel(item.component)} recorded`
  });
  if (window.RAKT_LIVE && /^[0-9a-f-]{36}$/i.test(item.id || '')) {
    apiFetch('/blood/inventory/' + item.id + '/adjust', { method: 'POST', body: { action: kind, delta } })
      .then(() => toast('Synced to API — audit row written server-side.', 'success'))
      .catch(err => toast('API sync failed: ' + err.message, 'error'));
  }
  toast(`${verb} ${delta} × ${item.group} ${componentLabel(item.component)} — now ${item.qty} units.`, 'success');
  render();
}

/* mark a row unavailable — mirrors PUT /blood/inventory/:id {units:0,status:'unavailable'} */
function markUnavailable(rowId) {
  const centre = CENTRES.find(c => c.id === DASH.centreId);
  const item = centre.inventory.find(i => i.id === rowId);
  if (!item) return;
  if (item.qty === 0 && item.status === 'unavailable') {
    toast('This row is already marked unavailable.', 'info');
    return;
  }
  const prev = item.qty;
  item.qty = 0;
  item.status = 'unavailable';
  item.updatedAtMin = 0;
  UPDATE_HISTORY.unshift({
    centreId: centre.id, user: 'anita.k@demo', minutes: 0,
    action: `Marked ${item.group} ${componentLabel(item.component)} unavailable: ${prev} → 0 units`
  });
  DASH.audit.unshift({
    minutes: 0, actor: 'anita.k@demo', role: 'centre',
    action: `Stock marked unavailable (${item.group} ${componentLabel(item.component)})`
  });
  if (window.RAKT_LIVE && /^[0-9a-f-]{36}$/i.test(item.id || '')) {
    apiFetch('/blood/inventory/' + item.id, { method: 'PUT', body: { units: 0, status: 'unavailable' } })
      .then(() => toast('Synced to API — stock hidden as unavailable.', 'success'))
      .catch(err => toast('API sync failed: ' + err.message, 'error'));
  }
  toast(`${item.group} ${componentLabel(item.component)} marked unavailable — public results now show “${t('callToConfirm')}”.`, 'success');
  render();
}

function verifyCentre(id, decision) {
  const item = DASH.queue.find(q => q.id === id);
  if (!item) return;
  item.status = decision;
  if (decision === 'approved' && item.centreId) {
    const c = CENTRES.find(x => x.id === item.centreId);
    if (c) { c.verified = true; c.verifiedOn = '01 Oct 2026'; }
  }
  DASH.audit.unshift({
    minutes: 0, actor: 'admin@raktsetu', role: 'admin',
    action: `${decision === 'approved' ? 'Verified' : 'Rejected'} centre application: ${item.name}`
  });
  toast(`${item.name} — ${decision}. Audit log updated.`, decision === 'approved' ? 'success' : 'info');
  render();
}

/* ---------------- hero carousel ---------------- */
let heroTimer = null;

function initHeroCarousel() {
  clearInterval(heroTimer);
  heroTimer = null;
  const root = document.getElementById('heroCarousel');
  if (!root) return;
  const slides = Array.from(root.querySelectorAll('.hero-slide'));
  const dots = Array.from(root.querySelectorAll('.carousel-dot'));
  if (!slides.length) return;
  let idx = 0;

  const show = i => {
    idx = (i + slides.length) % slides.length;
    slides.forEach((s, n) => {
      const on = n === idx;
      s.classList.toggle('active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    dots.forEach((d, n) => {
      d.classList.toggle('active', n === idx);
      if (n === idx) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  };
  root.__show = show;
  root.__next = () => show(idx + 1);
  root.__prev = () => show(idx - 1);

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = () => {
    if (reduced) return;
    clearInterval(heroTimer);
    heroTimer = setInterval(() => show(idx + 1), 5000);
  };
  const stop = () => { clearInterval(heroTimer); heroTimer = null; };
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', start);

  /* touch / swipe (mobile) — horizontal only, never blocks vertical scroll */
  let touchX = null;
  let touchY = null;
  root.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { touchX = null; return; }
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
    stop();
  }, { passive: true });
  root.addEventListener('touchend', e => {
    if (touchX == null) { start(); return; }
    const t = e.changedTouches[0];
    const dx = t.clientX - touchX;
    const dy = t.clientY - touchY;
    touchX = null;
    touchY = null;
    /* a mostly-horizontal swipe (>45px) changes slide; vertical gestures do not */
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) show(idx + 1); else show(idx - 1);
    }
    start();
  }, { passive: true });
  root.addEventListener('touchcancel', () => { touchX = null; touchY = null; start(); }, { passive: true });

  start();
}

/* ---------------- emergency blood match live preview ---------------- */
function refreshEmgPreview() {
  const form = document.getElementById('emgMatchForm');
  const slot = document.getElementById('emgPreview');
  if (!form || !slot) return;
  const fd = new FormData(form);
  const group = fd.get('group') || 'O+';
  const component = fd.get('component') || '';
  const area = fd.get('area') || 'cp';
  try {
    slot.innerHTML = emgPreviewHTML(group, component, area);
  } catch (err) { /* preview must never break the homepage */ }
}

document.addEventListener('click', e => {
  if (e.target && e.target.closest && e.target.closest('#emgMatchForm')) setTimeout(refreshEmgPreview, 0);
});
document.addEventListener('change', e => {
  if (e.target && e.target.closest && e.target.closest('#emgMatchForm')) refreshEmgPreview();
});

/* ---------------- delegated events ---------------- */
document.addEventListener('click', e => {
  // group chips
  const chip = e.target.closest('.group-chip');
  if (chip) {
    const field = chip.closest('.field') || chip.closest('form');
    field.querySelectorAll('.group-chip').forEach(c => { c.classList.remove('selected'); c.setAttribute('aria-pressed', 'false'); });
    chip.classList.add('selected');
    chip.setAttribute('aria-pressed', 'true');
    const hidden = field.querySelector('input[name="group"]');
    if (hidden) hidden.value = chip.dataset.group;
    return;
  }

  // urgency pills
  const pill = e.target.closest('.pill[data-urgency]');
  if (pill) {
    const field = pill.closest('.field');
    field.querySelectorAll('.pill[data-urgency]').forEach(p => { p.classList.remove('selected'); p.setAttribute('aria-pressed', 'false'); });
    pill.classList.add('selected');
    pill.setAttribute('aria-pressed', 'true');
    const hidden = field.querySelector('input[name="urgency"]');
    if (hidden) hidden.value = pill.dataset.urgency;
    return;
  }

  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  switch (action) {
    case 'use-location':
      useMyLocation(el.closest('form'));
      break;

    case 'set-sort':
      break; // handled on change

    case 'toggle-verified':
      break;

    case 'filter-centres':
      break;

    case 'ai-parse': {
      const input = document.getElementById('aiInput');
      const text = (input && input.value.trim()) || '';
      if (!text) { toast('Describe what you need first.', 'error'); return; }
      const parsed = parseAIQuery(text);
      if (!parsed.group) {
        toast('I could not detect a blood group — try “O-negative blood near Saket urgently”.', 'error');
      }
      window.__AI_PARSED = parsed;
      renderAIConfirm(parsed);
      break;
    }
    case 'ai-sample': {
      const input = document.getElementById('aiInput');
      if (input) { input.value = el.dataset.sample; input.focus(); }
      break;
    }
    case 'ai-run': runAI(); break;
    case 'ai-clear': {
      const slot = document.getElementById('aiConfirmSlot');
      if (slot) slot.innerHTML = '';
      const input = document.getElementById('aiInput');
      if (input) input.focus();
      break;
    }

    case 'share': {
      const c = CENTRES.find(x => x.id === el.dataset.centre);
      if (c) {
        const e2 = bestEntry(matchingInventory(c, '', '')) || c.inventory[0];
        shareText(
          `${c.name} — ${e2.group} ${componentLabel(e2.component)}: ${e2.qty} units reported (${freshness(e2.updatedAtMin).label}). Call ${c.phone} to confirm. Via RaktSetu.`,
          location.origin + location.pathname + '#/centre/' + c.id
        );
      }
      break;
    }
    case 'share-search':
      shareText(`RaktSetu blood search: ${decodeURIComponent(location.hash.replace('#/', ''))}`, location.href);
      break;

    case 'centre-tab': DASH.centreTab = el.dataset.tab; render(); break;
    case 'hospital-tab': DASH.hospitalTab = el.dataset.tab; render(); break;
    case 'admin-tab': DASH.adminTab = el.dataset.tab; render(); break;

    case 'save-row': saveRow(el.dataset.row, el); break;
    case 'publish-all': publishAll(); break;
    case 'adjust-row': adjustRow(el.dataset.row, el.dataset.kind, el); break;
    case 'mark-unavailable': markUnavailable(el.dataset.row); break;

    case 'advance-request': {
      const r = DASH.requests.find(x => x.id === el.dataset.id);
      if (r && r.status < REQUEST_STATUSES.length - 1) {
        r.status++;
        DASH.audit.unshift({ minutes: 0, actor: 'priya@citycare', role: 'hospital', action: `${r.id} → ${REQUEST_STATUSES[r.status]}` });
        toast(`${r.id} advanced to “${REQUEST_STATUSES[r.status]}”.`, 'success');
        render();
      }
      break;
    }

    case 'notify':
      toast('Request broadcast to matching verified centres (demo). Delivery is rate-limited and audited.', 'success');
      break;

    case 'verify': verifyCentre(el.dataset.id, el.dataset.decision); break;

    case 'resolve-report': {
      const r = DASH.reports.find(x => x.id === el.dataset.id);
      if (r) { r.status = 'resolved'; DASH.audit.unshift({ minutes: 0, actor: 'admin@raktsetu', role: 'admin', action: `Closed report ${r.id}` }); toast(`${r.id} resolved.`, 'success'); render(); }
      break;
    }

    case 'export-zip': exportSiteZip(); break;

    case 'hero-prev': { const r = document.getElementById('heroCarousel'); if (r && r.__prev) r.__prev(); break; }
    case 'hero-next': { const r = document.getElementById('heroCarousel'); if (r && r.__next) r.__next(); break; }
    case 'hero-go': { const r = document.getElementById('heroCarousel'); if (r && r.__show) r.__show(parseInt(el.dataset.i, 10) || 0); break; }

    case 'nav-drop': {
      const item = el.closest('.nav-item');
      if (item) {
        const open = item.classList.toggle('open');
        el.setAttribute('aria-expanded', String(open));
      }
      break;
    }

    case 'set-role': if (setRole(el.dataset.role)) toast(`Switched to ${el.dataset.role} role.`, 'success'); break;
    case 'auth-signout': doSignOut(); break;
    case 'toast': toast(el.dataset.msg || 'Done', 'success'); break;

    /* ---- emergency modal ---- */
    case 'emergency-open': e.preventDefault(); openEmergencyModal(); break;
    case 'emergency-close': closeEmergencyModal(); break;
    case 'more-open': openSheet('moreSheet'); break;
    case 'more-close': closeSheet('moreSheet'); break;

    /* ---- welcome ---- */
    case 'welcome-dismiss':
      localStorage.setItem('raktsetu_seen_home', '1');
      navigate('/');
      break;
    case 'go':
      if (el.dataset.hash) location.hash = el.dataset.hash;
      break;

    /* ---- donor alerts ---- */
    case 'alert-help': SEC.donorFlow[el.dataset.id] = { stage: 'eta', eta: '' }; render(); break;
    case 'alert-cant': SEC.donorFlow[el.dataset.id] = { stage: 'declined' }; render(); break;
    case 'alert-eta': {
      const f = SEC.donorFlow[el.dataset.id];
      if (f) { f.eta = el.dataset.eta; f.stage = 'Confirmed'; }
      toast(t('etaSet', { eta: el.dataset.eta }), 'success');
      render();
      break;
    }
    case 'alert-advance': {
      const f = SEC.donorFlow[el.dataset.id];
      if (f) {
        const i = DONOR_FLOW.indexOf(f.stage);
        f.stage = DONOR_FLOW[Math.min(i + 1, DONOR_FLOW.length - 1)];
        toast(t('alertStage', { stage: f.stage }), 'success');
      }
      render();
      break;
    }
    case 'alert-reset': delete SEC.donorFlow[el.dataset.id]; render(); break;

    /* ---- donor profile ---- */
    case 'donor-toggle':
    case 'donor-toggle-check':
      SEC.donorStatus = SEC.donorStatus === 'available' ? 'paused' : 'available';
      toast(SEC.donorStatus === 'available' ? t('donorOn') : t('donorOff'), 'success');
      render();
      break;

    /* ---- doctor ---- */
    case 'doc-cat': SEC.doctorCat = el.dataset.cat; render(); break;
    case 'doc-cat-go': SEC.doctorCat = el.dataset.cat; location.hash = '#/doctor'; break;
    case 'ask-doctor':
      toast(t('askDoctorToast'), 'info');
      break;

    /* ---- health ---- */
    case 'health-quick':
      SEC.healthQ = el.dataset.q || '';
      SEC.healthSearched = true;
      render();
      break;
    case 'read-article':
      toast(t('articleToast'), 'info');
      break;

    /* ---- community ---- */
    case 'post-like': {
      const likedNow = !SEC.likes[el.dataset.id];
      SEC.likes[el.dataset.id] = likedNow;
      if (window.RAKT_LIVE && likedNow && /^[0-9a-f-]{36}$/i.test(el.dataset.id || '')) {
        apiFetch('/community/posts/' + el.dataset.id + '/like', { method: 'POST' })
          .catch(err => console.warn('[RaktSetu API] like not synced:', err.message));
      }
      render();
      break;
    }
    case 'post-save':
      SEC.saves[el.dataset.id] = !SEC.saves[el.dataset.id];
      toast(SEC.saves[el.dataset.id] ? t('savedToast') : t('unsavedToast'), 'success');
      render();
      break;
    case 'post-comment': toast(t('demoOnly'), 'info'); break;
    case 'camp-register':
      SEC.campsReg[el.dataset.id] = true;
      toast(t('campRegToast'), 'success');
      render();
      break;
    case 'share-story': toast(t('storyToast'), 'info'); break;
    case 'org-view': toast(t('orgViewToast'), 'info'); break;

    /* ---- profile ---- */
    case 'profile-menu': {
      const key = el.dataset.key;
      if (key === 'notifications') location.hash = '#/profile?tab=notifications';
      else if (key === 'security') location.hash = '#/profile?tab=security';
      else if (key === 'logout') {
        if (window.RaktAPI && RaktAPI.user && RaktAPI.user()) doSignOut();
        else toast(t('logoutToast'), 'info');
      }
      else if (key === 'donations') location.hash = '#/donor?tab=history';
      else toast(t('demoOnly'), 'info');
      break;
    }
    case 'sec-change': location.hash = '#/profile?tab=security'; break;
    case 'toggle-2fa':
      SEC.twoFA = !SEC.twoFA;
      toast(SEC.twoFA ? t('twoFAOn') : t('twoFAOff'), 'success');
      render();
      break;
    case 'set-lang': switchLang(el.dataset.lang); break;
    case 'logout':
      if (window.RaktAPI && RaktAPI.user && RaktAPI.user()) doSignOut();
      else toast(t('logoutToast'), 'info');
      break;
  }
});

/* change events: selects, checkboxes */
document.addEventListener('change', e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'set-sort') withParams({ sort: el.value });
  else if (action === 'toggle-verified') withParams({ verified: el.checked ? '1' : '' });
  else if (action === 'notif-toggle') toast(el.checked ? t('notifOn') : t('notifOff'), 'info');
  else if (action === 'pick-centre') { DASH.centreId = el.value; render(); }
  else if (action === 'toggle-operating') {
    const c = CENTRES.find(x => x.id === DASH.centreId);
    c.operating = el.checked;
    DASH.audit.unshift({
      minutes: 0, actor: 'anita.k@demo', role: 'centre',
      action: c.operating ? `Centre reopened (${c.name})` : `Centre marked temporarily closed (${c.name})`
    });
    if (window.RAKT_LIVE) {
      apiFetch('/blood/centre-status', { method: 'PUT', body: { status: c.operating ? 'operating' : 'temporarily_closed' } })
        .then(() => toast('Synced to API — public search now gates centre stock.', 'success'))
        .catch(err => toast('API sync failed: ' + err.message, 'error'));
    }
    toast(c.operating ? 'Centre marked as operating.' : 'Centre marked as closed — public results show “call to confirm”.', 'info');
    render();
  }
});

/* input events: directory filter */
document.addEventListener('input', e => {
  const el = e.target.closest('[data-action="filter-centres"]');
  if (!el) return;
  DASH.centreFilter = el.value;
  render();
  const again = document.querySelector('[data-action="filter-centres"]');
  if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
});

/* form submits */
document.addEventListener('submit', e => {
  const form = e.target;
  if (form.dataset.form === 'header-search') {
    e.preventDefault();
    const q = String(new FormData(form).get('q') || '').trim();
    if (!q) { toast(t('headerSearchEmpty'), 'error'); return; }
    const parsed = parseAIQuery(q);
    /* urgency alone is a parseAIQuery default — require a real search signal */
    if (parsed.group || parsed.component || parsed.area) {
      window.__AI_PARSED = parsed;
      runAI();
      return;
    }
    const ql = q.toLowerCase();
    const hit = CENTRES.find(c => (c.name || '').toLowerCase().includes(ql)) ||
                CENTRES.find(c => (c.city || '').toLowerCase().includes(ql));
    if (hit) { navigate('/centre/' + hit.id); return; }
    toast(t('headerSearchNoResult', { q }), 'error');
  } else if (form.dataset.form === 'search') {
    e.preventDefault();
    navigate('/search', readSearchForm(form));
  } else if (form.dataset.form === 'request') {
    e.preventDefault();
    const fd = new FormData(form);
    const group = fd.get('group') || 'O-';
    const component = fd.get('component');
    const qty = parseInt(fd.get('qty'), 10) || 1;
    const urgency = fd.get('urgency') || 'soon';
    const area = fd.get('area');
    const note = (fd.get('note') || '').trim();
    const id = 'BR-' + (1042 + DASH.requests.length);
    const loc = areaById(area);
    const matched = rankCentres({ group, component, loc }).slice(0, 4).map(r => r.centre.id);
    const hospitalId = (HOSPITALS[0] || {}).id || 'h1';
    DASH.requests.unshift({ id, hospitalId, group, component, qty, urgency, area, minutes: 0, status: 0, matched, note });
    DASH.audit.unshift({ minutes: 0, actor: 'priya@citycare', role: 'hospital', action: `Created blood request ${id} (${group} ${componentLabel(component)} ×${qty}, ${urgency})` });
    if (window.RAKT_LIVE && hospitalId !== 'h1') {
      apiFetch('/hospitals/request', { method: 'POST', body: {
        hospital_id: hospitalId,
        blood_group: group,
        component: componentLabel(component) || 'Whole Blood',
        quantity: qty,
        urgency,
        area: (loc && loc.name) || area || ''
      } }).then(r => { if (r && r.request && DASH.requests[0]) DASH.requests[0].apiId = r.request.id; })
        .catch(err => toast('Saved locally — API sync failed (' + err.message + ').', 'error'));
    }
    toast(`${id} created — matching ${matched.length} participating centres.`, 'success');
    DASH.hospitalTab = 'requests';
    render();
  } else if (form.dataset.form === 'emergency-request') {
    e.preventDefault();
    const fd = new FormData(form);
    const group = fd.get('group') || 'O-';
    const component = fd.get('component') || 'whole';
    const qty = parseInt(fd.get('qty'), 10) || 1;
    const area = fd.get('area') || 'saket';
    const matched = rankCentres({ group, component, loc: areaById(area) }).slice(0, 3).map(r => r.centre.id);
    SEC.emergencyDone = { id: 'ER-' + (201 + Math.floor(Math.random() * 80)), group, component, qty, area, matched };
    if (window.RAKT_LIVE) {
      const hid = (HOSPITALS[0] || {}).id;
      const loc = areaById(area);
      if (hid) apiFetch('/hospitals/request', { method: 'POST', body: {
        hospital_id: hid,
        blood_group: group,
        component: componentLabel(component) || 'Whole Blood',
        quantity: qty,
        urgency: 'emergency',
        area: (loc && loc.name) || area || ''
      } }).catch(err => toast('Emergency request saved locally — API sync failed (' + err.message + ').', 'error'));
    }
    toast(t('emgCreatedToast'), 'success');
    render();
  } else if (form.dataset.form === 'health-search') {
    e.preventDefault();
    const q = String(new FormData(form).get('hq') || '').trim();
    if (!q) { toast(t('healthSearchEmpty'), 'error'); return; }
    SEC.healthQ = q;
    SEC.healthSearched = true;
    if (window.RAKT_LIVE && RaktAPI.token()) {
      apiFetch('/health/question', { method: 'POST', body: { question: q } })
        .then(() => toast('Question saved to the RaktSetu health desk (API).', 'success'))
        .catch(err => toast('Question kept local — API sync failed (' + err.message + ').', 'error'));
    }
    render();
  } else if (form.dataset.form === 'change-password') {
    e.preventDefault();
    const fd = new FormData(form);
    if (fd.get('nw') !== fd.get('cnf')) { toast(t('passwordMismatch'), 'error'); return; }
    toast(t('passwordUpdated'), 'success');
    form.reset();
  } else if (form.dataset.form === 'auth-login') {
    e.preventDefault();
    authLogin(new FormData(form), form);
  } else if (form.dataset.form === 'auth-register') {
    e.preventDefault();
    authRegister(new FormData(form), form);
  }
});

/* Enter key inside AI box */
document.addEventListener('keydown', e => {
  if (e.target.id === 'aiInput' && e.key === 'Enter') {
    e.preventDefault();
    const btn = document.querySelector('[data-action="ai-parse"]');
    if (btn) btn.click();
  }
});

/* ---------------- header wiring ---------------- */
document.querySelectorAll('.lang-btn').forEach(b => {
  b.classList.toggle('active', b.dataset.lang === LANG);
  b.addEventListener('click', () => switchLang(b.dataset.lang));
});

document.getElementById('roleSelect').addEventListener('change', e => setRole(e.target.value));
document.getElementById('needBloodNow').addEventListener('click', e => { e.preventDefault(); openEmergencyModal(); });
document.getElementById('needBloodNowMobile').addEventListener('click', e => { e.preventDefault(); openEmergencyModal(); });
document.getElementById('fabEmergency').addEventListener('click', () => openEmergencyModal());

/* modal backdrop click + Escape */
document.addEventListener('click', e => {
  if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
    e.target.hidden = true;
    if (!document.querySelector('.modal-backdrop:not([hidden])')) document.body.classList.remove('modal-open');
  }
});

const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');
function closeMobileNav() {
  mainNav.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
}
navToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
});

/* login (demo roles) dropdown */
const loginBtn = document.getElementById('loginBtn');
if (loginBtn) {
  loginBtn.addEventListener('click', e => {
    e.stopPropagation();
    const drop = document.getElementById('loginDrop');
    const open = drop.classList.toggle('open');
    loginBtn.setAttribute('aria-expanded', String(open));
  });
}

/* close dropdowns on outside click / Escape */
document.addEventListener('click', e => {
  const loginDrop = document.getElementById('loginDrop');
  if (loginDrop && !loginDrop.contains(e.target)) {
    loginDrop.classList.remove('open');
    if (loginBtn) loginBtn.setAttribute('aria-expanded', 'false');
  }
  document.querySelectorAll('.nav-item.open').forEach(item => {
    if (!item.contains(e.target)) {
      item.classList.remove('open');
      const tog = item.querySelector('.drop-tog');
      if (tog) tog.setAttribute('aria-expanded', 'false');
    }
  });
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  closeEmergencyModal();
  closeSheet('moreSheet');
  const loginDrop = document.getElementById('loginDrop');
  if (loginDrop) loginDrop.classList.remove('open');
  if (loginBtn) loginBtn.setAttribute('aria-expanded', 'false');
  document.querySelectorAll('.nav-item.open').forEach(item => {
    item.classList.remove('open');
    const tog = item.querySelector('.drop-tog');
    if (tog) tog.setAttribute('aria-expanded', 'false');
  });
  closeMobileNav();
});

/* accessibility: larger text */
const a11yToggle = document.getElementById('a11yToggle');
if (a11yToggle) {
  const applyA11y = on => {
    document.documentElement.classList.toggle('a11y-lg', on);
    a11yToggle.setAttribute('aria-pressed', String(on));
  };
  applyA11y(localStorage.getItem('raktsetu_a11y') === '1');
  a11yToggle.addEventListener('click', () => {
    const on = !document.documentElement.classList.contains('a11y-lg');
    applyA11y(on);
    localStorage.setItem('raktsetu_a11y', on ? '1' : '0');
    toast(on ? t('a11yOn') : t('a11yOff'), 'info');
  });
}

/* compact header on scroll: keep the blue nav bar (with the emergency
   button) visible while hiding the branding/search/trust rows */
const siteHeader = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  if (siteHeader) siteHeader.classList.toggle('compact', window.scrollY > 160);
}, { passive: true });

/* ---------------- freshness ticker ---------------- */
setInterval(() => {
  document.querySelectorAll('[data-updated]').forEach(el => {
    const raw = el.getAttribute('data-updated');
    if (raw === '') return;
    const mins = parseInt(raw, 10) + 1;
    el.setAttribute('data-updated', mins);
    const f = freshness(mins);
    el.className = 'freshness ' + f.cls;
    el.innerHTML = `<span class="dot"></span>${esc(f.label)}`;
  });
}, 60000);

/* ---------------- live auto-refresh (polling) ---------------- */
/* Cheap fingerprint of everything the UI renders from the API. If a poll
   leaves it unchanged the DOM is left alone; any real change (inventory
   units, freshness clocks, request status, posts) triggers a re-render. */
function dataSnapshot() {
  try {
    return JSON.stringify([
      CENTRES.map(c => [c.id, c.operating, c.inventory.map(i => [i.id, i.qty, i.status, i.updatedAtMin])]),
      BLOOD_REQUESTS.map(r => [r.id, r.status, r.minutes, r.matched.join(',')]),
      DONOR_ALERTS.map(a => [a.id, a.minutes, a.responders]),
      DEMO_DOCTORS.map(d => [d.id, d.availability]),
      COMMUNITY_POSTS.map(p => [p.id, p.time, p.likes, p.comments]),
      [HOSPITALS.length, DEMO_PROFILE.email, DEMO_PROFILE.area, DEMO_DONOR.bloodGroup]
    ]);
  } catch (e) {
    return 'snap-' + Date.now(); /* never block a refresh on fingerprinting */
  }
}

/* don't clobber what the user is doing mid-tick */
function safeToAutoRender() {
  if (document.hidden) return false;
  if (document.body.classList.contains('modal-open')) return false;
  const ae = document.activeElement;
  if (ae && /^(INPUT|TEXTAREA|SELECT)$/i.test(ae.tagName)) return false;
  if (document.querySelector('.login-drop.open, .nav-item.open')) return false;
  return true;
}

let livePollTimer = null;
let autoRenderPending = false;

/* a render blocked by focus/modal is flushed as soon as it becomes safe */
function flushAutoRender() {
  if (!autoRenderPending || !safeToAutoRender()) return false;
  autoRenderPending = false;
  render({ keepScroll: true });
  return true;
}

function startLivePolling() {
  if (livePollTimer || !window.RaktAPI || !RaktAPI.refresh) return;
  const secs = parseInt(localStorage.getItem('raktsetu_poll'), 10);
  const ms = Math.max(1000, (secs > 0 ? secs : 60) * 1000);

  const tick = async () => {
    if (document.hidden) return;
    flushAutoRender();
    /* runs even when RAKT_LIVE is false so a down backend can recover
       without a reload */
    const before = dataSnapshot();
    const ok = await RaktAPI.refresh(); /* quiet re-sync: hydrates all stores */
    if (!ok) return;
    const { path, params } = parseHash();
    if (path === '/search') RaktAPI.maybeSearch(params, true);
    if (dataSnapshot() === before) return;
    if (safeToAutoRender()) render({ keepScroll: true });
    else autoRenderPending = true;
  };

  livePollTimer = setInterval(() => { tick(); }, ms);
  /* catch up immediately when the tab returns to the foreground or the
     user leaves a form field */
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  document.addEventListener('focusout', () => { flushAutoRender(); });
}

/* ---------------- boot ---------------- */
window.addEventListener('hashchange', render);

document.getElementById('year').textContent = new Date().getFullYear();
setLang(LANG);
document.getElementById('roleSelect').value = window.APP_ROLE;
applyStaticTranslations();
mountOverlays();
updateRoleVisibility();
dashInit();
render();
RaktAPI.boot().then(ok => { if (ok) render(); });
startLivePolling();
