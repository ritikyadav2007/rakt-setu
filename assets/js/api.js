/* ============================================================
   RaktSetu — api.js
   Live API layer for the Express + PostgreSQL backend (/backend).
   On boot it signs into the demo session, hydrates the SPA's data
   stores (centres, inventory, hospitals, requests, doctors,
   community posts, profile) from the API, and flips RAKT_LIVE so
   the UI shows "Live API Data" chips. If the API is unreachable
   the bundled demo data stays in place and the app keeps working.
   ============================================================ */

window.RAKT_LIVE = false;

const API_BASE = localStorage.getItem('raktsetu_api') || 'http://localhost:5050/api';
const API_DEMO_SESSION = { email: 'aarav@raktsetu.demo', password: 'raktsetu123' };

/* live blood-search result ids (per query key) */
let RAKT_SEARCH_KEY = null;
let RAKT_SEARCH_IDS = null;

/* console transition guard: warn once when a background refresh starts
   failing, log once when it recovers — never spam every poll tick */
let RAKT_REFRESH_DOWN = false;

function apiToken() { return localStorage.getItem('raktsetu_token'); }
function setApiToken(t) { if (t) localStorage.setItem('raktsetu_token', t); else localStorage.removeItem('raktsetu_token'); }

/* the signed-in account (set only by a real login/register — the shared
   demo session that boot() establishes does not count as "signed in") */
function apiUser() {
  try { return JSON.parse(localStorage.getItem('raktsetu_user')); } catch (e) { return null; }
}
function setApiUser(u) { if (u) localStorage.setItem('raktsetu_user', JSON.stringify(u)); else localStorage.removeItem('raktsetu_user'); }

/* decode the JWT payload without verifying — signature checks belong to the server */
function apiJwtPayload(token) {
  try {
    const b64 = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4)));
  } catch (e) { return null; }
}

async function apiFetch(path, opts = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeout || 8000);
  try {
    const headers = { Accept: 'application/json' };
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    const token = apiToken();
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(API_BASE + path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: ctrl.signal
    });
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) {
      const err = new Error((data && data.message) || ('HTTP ' + res.status));
      err.status = res.status;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

/* ---------------- shape helpers (API ↔ SPA) ---------------- */
function apiComponentId(label) {
  const hit = COMPONENTS.find(c => c.label === label);
  return hit ? hit.id : (label || '');
}

function apiAreaMeta(value) {
  if (!value) return null;
  const s = String(value).toLowerCase();
  return AREAS.find(a =>
    a.id === s ||
    a.name.toLowerCase() === s ||
    a.name.split(',')[0].toLowerCase() === s ||
    (a.alt || []).some(x => String(x).toLowerCase() === s)
  ) || null;
}

function apiMinsSince(ts) {
  const m = Math.floor((Date.now() - new Date(ts).getTime()) / 60000);
  return isNaN(m) ? null : Math.max(0, m);
}

function apiInitials(name) {
  return String(name || '?').replace(/^Dr\.\s*/, '').split(/\s+/)
    .slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
}

function apiFmtDate(ts) {
  const d = new Date(ts);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function apiReplace(arr, next) { arr.splice(0, arr.length, ...next); }

function apiQtyStatus(qty) {
  return qty === 0 ? 'unavailable' : qty <= 3 ? 'limited' : 'available';
}

function apiUrgencyWord(u) {
  return u === 'emergency' ? 'High' : u === 'soon' ? 'Medium' : 'Low';
}

function apiRequestStage(status) {
  return { open: 1, being_coordinated: 3, fulfilled: 5, cancelled: 5 }[status] ?? 1;
}

/* ---------------- session ---------------- */
async function ensureSession(quiet) {
  if (apiToken()) {
    try {
      const p = await apiFetch('/profile');
      if (p && p.id) return p;
    } catch (e) {
      if (e.status === 401) { setApiToken(null); setApiUser(null); }
    }
  }
  try {
    const r = await apiFetch('/auth/login', { method: 'POST', body: API_DEMO_SESSION });
    if (r && r.token) setApiToken(r.token);
  } catch (e) {
    if (!quiet) console.warn('[RaktSetu API] demo login failed:', e.message);
    return null;
  }
  try { return await apiFetch('/profile'); } catch (e) { return null; }
}

/* ---------------- hydrators ---------------- */
function hydrateCentres(searchRows, centreRows) {
  /* /blood/centres returns {count, centres}; older builds returned a bare array */
  const centreList = Array.isArray(centreRows) ? centreRows : ((centreRows || {}).centres || []);
  const hoursById = new Map(centreList.map(c => [c.id, c]));
  const byCentre = new Map();
  (searchRows || []).forEach(r => {
    const cid = r.centre_id || r.id; /* search rows carry centre_id */
    if (!byCentre.has(cid)) byCentre.set(cid, { row: r, inv: [] });
    byCentre.get(cid).inv.push(r);
  });
  if (!byCentre.size) return false;

  const built = [];
  byCentre.forEach(({ row, inv }, id) => {
    const demo = CENTRES.find(c => c.name === row.name) || {};
    const meta = apiAreaMeta(row.area);
    const centreRow = hoursById.get(id);
    built.push({
      id,
      name: row.name,
      city: row.city || demo.city || '',
      area: meta ? meta.id : (demo.area || ''),
      address: row.address || demo.address || '',
      lat: meta ? meta.lat : demo.lat,
      lng: meta ? meta.lng : demo.lng,
      phone: row.phone || demo.phone || '',
      email: demo.email || '',
      hours: (centreRow && centreRow.opening_hours) || demo.hours || '',
      verified: !!row.verified,
      verifiedOn: demo.verifiedOn || null,
      /* the API gates closed centres server-side and reports centre_status;
         reflect it here so "call to confirm" gating works in live mode too */
      operating: row.centre_status ? row.centre_status !== 'temporarily_closed'
        : (centreRow && centreRow.status ? centreRow.status !== 'temporarily_closed'
          : (demo.operating !== undefined ? demo.operating : true)),
      type: demo.type || 'Blood Centre',
      since: demo.since || '',
      inventory: inv.map(r => ({
        id: r.inventory_id,
        group: r.blood_group,
        component: apiComponentId(r.component),
        qty: r.units,
        status: r.status || apiQtyStatus(r.units),
        updatedAtMin: apiMinsSince(r.last_updated)
      }))
    });
  });
  apiReplace(CENTRES, built);
  if (DASH && !CENTRES.some(c => c.id === DASH.centreId)) DASH.centreId = CENTRES[0].id;
  return true;
}

function hydrateHospitals(rows) {
  if (!rows || !rows.length) return;
  const built = rows.map(r => {
    const demo = HOSPITALS.find(h => h.name === r.name) || {};
    return {
      id: r.id,
      name: r.name,
      city: r.city || demo.city || '',
      area: demo.area || '',
      beds: demo.beds !== undefined ? demo.beds : null,
      contact: demo.contact || r.phone || '',
      verified: !!r.verified
    };
  });
  apiReplace(HOSPITALS, built);
}

function hydrateRequests(rows) {
  if (!rows || !rows.length) return;
  const demoRows = BLOOD_REQUESTS.slice();
  const used = new Set();
  const demoMatch = r => {
    const comp = apiComponentId(r.component);
    return demoRows.find(d => !used.has(d.id) && d.group === r.blood_group &&
      d.component === comp && d.qty === r.quantity) || null;
  };

  const built = rows.map(r => {
    const demo = demoMatch(r);
    if (demo) used.add(demo.id);
    const comp = apiComponentId(r.component);
    const areaMeta = apiAreaMeta(r.area);
    const urgency = ['routine', 'soon', 'emergency'].includes(r.urgency) ? r.urgency : 'routine';
    const matched = demo && demo.matched ? demo.matched.slice()
      : rankCentres({ group: r.blood_group, component: comp, loc: areaMeta }).slice(0, 4).map(x => x.centre.id);
    return {
      id: demo ? demo.id : ('BR-' + String(r.id).slice(0, 4).toUpperCase()),
      hospitalId: r.hospital_id,
      group: r.blood_group,
      component: comp,
      qty: r.quantity,
      urgency,
      area: r.area || '',
      minutes: apiMinsSince(r.created_at),
      status: apiRequestStage(r.status),
      matched,
      note: (demo && demo.note) || 'Requirement raised through RaktSetu.'
    };
  });
  apiReplace(BLOOD_REQUESTS, built);
  DASH.requests = BLOOD_REQUESTS.map(r => ({ ...r, matched: r.matched.slice() }));
  hydrateDonorAlerts(built);
}

/* donor-facing alerts are the live open blood requests */
function hydrateDonorAlerts(requests) {
  const distances = ['4.2 km', '6.8 km', '2.1 km'];
  const responders = [2, 5, 1];
  const demoAlerts = DONOR_ALERTS.slice();
  const built = requests.map((r, i) => {
    const hosp = HOSPITALS.find(h => h.id === r.hospitalId);
    const demo = demoAlerts[i];
    return {
      id: r.id,
      group: r.group,
      qty: r.qty,
      component: r.component,
      area: r.area || 'Delhi NCR',
      urgency: apiUrgencyWord(r.urgency),
      minutes: r.minutes,
      hospital: hosp ? hosp.name : 'Participating hospital',
      note: (demo && demo.note) || r.note,
      distance: (demo && demo.distance) || distances[i] || '—',
      responders: (demo && demo.responders) || responders[i] || 1
    };
  });
  apiReplace(DONOR_ALERTS, built);
}

function doctorCategory(spec) {
  const s = String(spec || '').toLowerCase();
  if (s.includes('general physician')) return 'general';
  if (s.includes('haemat') || s.includes('hemat')) return 'hematology';
  if (s.includes('cardio')) return 'cardiology';
  if (s.includes('emergency')) return 'emergency';
  return 'other';
}

function hydrateDoctors(rows) {
  if (!rows || !rows.length) return;
  const built = rows.map(r => {
    const demo = DEMO_DOCTORS.find(d => d.name === r.name) || {};
    return {
      id: r.id,
      name: r.name,
      initials: demo.initials || apiInitials(r.name),
      spec: r.specialization || demo.spec || '',
      category: demo.spec === r.specialization ? demo.category : doctorCategory(r.specialization),
      qualification: r.qualification || demo.qualification || '',
      exp: r.experience_years,
      /* the API's /doctors payload has no `verified` field — keep the demo
         verification state instead of silently downgrading every doctor */
      verified: r.verified === undefined ? !!demo.verified : !!r.verified,
      availability: r.available ? (demo.availability || 'Available for consultation') : 'Not available today',
      langs: demo.langs || 'English, हिंदी',
      reg: demo.reg || '—',
      photo: demo.photo || null
    };
  });
  apiReplace(DEMO_DOCTORS, built);
}

function hydrateCommunity(rows) {
  if (!rows || !rows.length) return;
  const demoRows = COMMUNITY_POSTS.slice();
  const built = rows.map(r => {
    const demo = demoRows.find(d => d.caption === r.content) || {};
    const badge = demo.badge || (r.role === 'doctor' ? 'Verified Doctor'
      : r.role === 'donor' ? 'Verified Donor'
      : r.role === 'organization' ? 'Verified Contributor' : 'Verified Member');
    return {
      id: r.id,
      type: r.post_type || 'general',
      author: r.name || 'RaktSetu member',
      initials: demo.initials || apiInitials(r.name),
      verified: !!r.is_verified,
      badge,
      time: apiMinsSince(r.created_at),
      likes: demo.likes || 0,
      comments: demo.comments || 0,
      art: demo.art || (r.post_type === 'awareness' ? 'awareness' : 'donation'),
      caption: r.content
    };
  });
  apiReplace(COMMUNITY_POSTS, built);
}

function hydrateProfile(p) {
  if (!p || !p.id) return;
  const area = p.area ? p.area + ' (broad area only)' : DEMO_DONOR.area;
  Object.assign(DEMO_DONOR, {
    name: p.name || DEMO_DONOR.name,
    initials: apiInitials(p.name),
    bloodGroup: p.blood_group || DEMO_DONOR.bloodGroup,
    area,
    verified: !!p.is_verified,
    since: apiFmtDate(p.created_at) || DEMO_DONOR.since
  });
  Object.assign(DEMO_PROFILE, {
    name: p.name || DEMO_PROFILE.name,
    initials: apiInitials(p.name),
    bloodGroup: p.blood_group || DEMO_PROFILE.bloodGroup,
    area,
    mobile: p.phone || DEMO_PROFILE.mobile,
    mobileVerified: !!p.phone,
    email: p.email || DEMO_PROFILE.email,
    joined: apiFmtDate(p.created_at) || DEMO_PROFILE.joined,
    accountType: (p.role || 'patient').toUpperCase(),
    verified: !!p.is_verified
  });
}

/* ---------------- live search filtering ---------------- */
function searchKeyOf(params) {
  return [params.group || '', params.component || ''].join('|');
}

function maybeLiveSearch(params, force) {
  if (!window.RAKT_LIVE) return;
  const key = searchKeyOf(params);
  if (key === RAKT_SEARCH_KEY && !force) return;
  const firstForKey = key !== RAKT_SEARCH_KEY;
  RAKT_SEARCH_KEY = key;
  /* a forced background refresh keeps the current pool visible until the
     fresh ids arrive, so results never flash unfiltered */
  if (firstForKey) RAKT_SEARCH_IDS = null;
  if (!params.group && !params.component) return;

  const q = new URLSearchParams();
  if (params.group) q.set('blood_group', params.group);
  if (params.component) q.set('component', componentLabel(params.component));
  /* Locality stays client-side (distance ranking over the NCR band);
     the API decides what stock actually matches. */
  apiFetch('/blood/search?' + q.toString()).then(res => {
    if (searchKeyOf(params) !== RAKT_SEARCH_KEY) return; /* query changed */
    RAKT_SEARCH_IDS = new Set((res.results || []).map(r => r.id));
    if (typeof render === 'function' && parseHash().path === '/search') render({ keepScroll: true });
  }).catch(err => {
    console.warn('[RaktSetu API] search query failed:', err.message);
  });
}

function liveSearchPool(params) {
  if (!window.RAKT_LIVE || !RAKT_SEARCH_IDS) return null;
  if (searchKeyOf(params) !== RAKT_SEARCH_KEY) return null;
  return CENTRES.filter(c => RAKT_SEARCH_IDS.has(c.id));
}

/* ---------------- live auth (login / register / sign-out) ---------------- */
async function apiLogin(email, password) {
  const r = await apiFetch('/auth/login', { method: 'POST', body: { email, password } });
  if (!r || !r.token) throw new Error((r && r.message) || 'Login failed');
  setApiToken(r.token);
  const claims = apiJwtPayload(r.token) || {};
  const user = r.user || { id: claims.id, name: email, role: claims.role };
  setApiUser(user);
  return user;
}

async function apiRegister(fields) {
  await apiFetch('/auth/register', { method: 'POST', body: fields });
  /* the API doesn\u2019t auto-login — sign in with the same credentials */
  return apiLogin(fields.email, fields.password);
}

function apiSignOut() {
  setApiToken(null);
  setApiUser(null);
}

/* ---------------- boot / background refresh ---------------- */
async function bootRaktAPI(opts) {
  const quiet = !!(opts && opts.quiet);
  try {
    const profile = await ensureSession(quiet);
    const [searchRes, centreRows] = await Promise.all([
      apiFetch('/blood/search'),
      apiFetch('/blood/centres')
    ]);
    const centresOk = hydrateCentres((searchRes || {}).results, centreRows);
    if (!centresOk) throw new Error('no inventory rows returned');

    const [hospRows, reqRows, docRows, postRows] = await Promise.all([
      apiFetch('/hospitals'),
      apiFetch('/hospitals/requests'),
      apiFetch('/doctors'),
      apiFetch('/community/posts')
    ]);
    hydrateHospitals(hospRows);
    hydrateRequests(reqRows);
    hydrateDoctors(docRows);
    hydrateCommunity(postRows);
    hydrateProfile(profile);

    window.RAKT_LIVE = true;
    window.RAKT_USER = profile || null;
    if (quiet && RAKT_REFRESH_DOWN) {
      RAKT_REFRESH_DOWN = false;
      console.info('[RaktSetu API] live refresh recovered.');
    }
    return true;
  } catch (e) {
    if (quiet) {
      /* background refresh: keep the last live data on screen, warn once */
      if (!RAKT_REFRESH_DOWN) {
        RAKT_REFRESH_DOWN = true;
        console.warn('[RaktSetu API] live refresh failed — keeping last live data. (' + (e && e.message) + ')');
      }
    } else {
      console.warn('[RaktSetu API] live data unavailable — using bundled demo data. (' + (e && e.message) + ')');
      window.RAKT_LIVE = false;
      RAKT_REFRESH_DOWN = true; /* quiet pollers stay silent until recovery */
    }
    return false;
  }
}

/* quiet re-sync used by the auto-refresh poller */
function refreshRaktAPI() { return bootRaktAPI({ quiet: true }); }

window.RaktAPI = {
  base: API_BASE,
  get: apiFetch,
  boot: bootRaktAPI,
  refresh: refreshRaktAPI,
  maybeSearch: maybeLiveSearch,
  liveSearchPool,
  session: ensureSession,
  token: apiToken,
  user: apiUser,
  jwt: apiJwtPayload,
  login: apiLogin,
  register: apiRegister,
  signOut: apiSignOut
};
