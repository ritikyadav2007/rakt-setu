/* ============================================================
   RaktSetu — search.js
   Freshness, distance, smart ranking and natural-language
   (AI) query parsing. Ranking uses non-medical factors only:
   match · reported availability · freshness · distance ·
   verification · operating status.
   ============================================================ */

/* ---------- small helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const componentLabel = id => (COMPONENTS.find(c => c.id === id) || {}).label || id;
const urgencyLabel = id => (URGENCIES.find(u => u.id === id) || {}).label || id;
const areaById = id => AREAS.find(a => a.id === id);

/* ---------- freshness ---------- */
function freshness(minutes) {
  if (minutes == null) return { key: 'never', cls: 'unknown', label: t('never'), score: 0 };
  let label, cls, score;
  if (minutes < 1) label = t('updatedMin1');
  else if (minutes < 60) label = t('updatedMin', { n: Math.round(minutes) });
  else if (minutes < 24 * 60) label = minutes < 120 ? t('updatedHour1') : t('updatedHour', { n: Math.round(minutes / 60) });
  else label = minutes < 48 * 60 ? t('updatedDay1') : t('updatedDay', { n: Math.round(minutes / 1440) });

  if (minutes <= 60) { cls = 'fresh'; score = 1; }
  else if (minutes <= 6 * 60) { cls = 'aging'; score = 0.62; }
  else { cls = 'stale'; score = 0.2; }

  return { cls, label, score, minutes };
}

function freshnessHTML(minutes) {
  const f = freshness(minutes);
  return `<span class="freshness ${f.cls}" data-updated="${minutes == null ? '' : minutes}"><span class="dot"></span>${esc(f.label)}</span>`;
}

/* ---------- distance ---------- */
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371, rad = d => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function distanceFrom(centre, loc) {
  if (!loc || loc.lat == null) return null;
  return haversine(loc.lat, loc.lng, centre.lat, centre.lng);
}

/* ---------- inventory lookup ---------- */
function matchingInventory(centre, group, component) {
  return centre.inventory.filter(inv =>
    (!group || inv.group === group) && (!component || inv.component === component)
  );
}

function bestEntry(entries) {
  if (!entries.length) return null;
  return entries.slice().sort((a, b) => (b.qty - a.qty) || (a.updatedAtMin - b.updatedAtMin))[0];
}

function centreFreshnessMinutes(centre) {
  return Math.min(...centre.inventory.map(i => i.updatedAtMin));
}

/* ---------- centre closure gate ---------- */
/* A temporarily-closed centre never presents stock as available. The live API
   enforces this server-side (units → 0, status call_to_confirm); these helpers
   mirror the same rule in the demo UI so old stock can't look takeable. */
function centreClosed(centre) { return centre.operating === false; }
function qtyLabel(centre, entry) {
  return centreClosed(centre) ? t('callToConfirm') : `${entry.qty}u`;
}

/* ---------- smart matching & ranking (non-medical factors) ---------- */
function rankCentres({ group, component, loc, verifiedOnly = false, pool = null }) {
  const rows = (pool || CENTRES).map(centre => {
    const entries = matchingInventory(centre, group, component);
    const entry = bestEntry(entries);
    const distance = distanceFrom(centre, loc);

    // factor scores
    const matchScore = entry ? (entry.qty > 0 ? 1 : 0.35) : 0;
    const freshScore = entry ? freshness(entry.updatedAtMin).score : 0;
    const distScore = distance == null ? 0.5 : Math.max(0, 1 - distance / 35); // 0–35 km band
    const verifyScore = centre.verified ? 1 : 0.45;
    const openScore = centre.operating ? 1 : 0.4;

    const total = matchScore === 0 ? 0 : Math.round(
      (matchScore * 0.34 + freshScore * 0.24 + distScore * 0.2 + verifyScore * 0.12 + openScore * 0.10) * 100
    );

    return { centre, entry, distance, score: total, entries };
  }).filter(r => r.entry && r.entry.qty > 0);

  return rows.filter(r => !verifiedOnly || r.centre.verified)
    .sort((a, b) => b.score - a.score);
}

function sortRows(rows, sort, loc) {
  const copy = rows.slice();
  if (sort === 'distance' && loc) copy.sort((a, b) => (a.distance ?? 1e9) - (b.distance ?? 1e9));
  else if (sort === 'fresh') copy.sort((a, b) => a.entry.updatedAtMin - b.entry.updatedAtMin);
  else copy.sort((a, b) => b.score - a.score);
  return copy;
}

/* ---------- natural-language (AI) query parsing ---------- */
const GROUP_PATTERNS = [
  /\bab[\s-]?negative\b/i, /\bab[\s-]?positive\b/i, /\bo[\s-]?negative\b/i, /\bo[\s-]?positive\b/i,
  /\ba[\s-]?negative\b/i, /\ba[\s-]?positive\b/i, /\bb[\s-]?negative\b/i, /\bb[\s-]?positive\b/i,
  /\b(abo?\s*)?neg\b/i
];
const GROUP_WORDS = {
  'AB-': ['ab negative', 'abneg', 'ab-'], 'AB+': ['ab positive', 'abpos', 'ab+'],
  'O-': ['o negative', 'o neg', 'o-', 'o-ve'], 'O+': ['o positive', 'o pos', 'o+', 'o+ve'],
  'A-': ['a negative', 'a neg', 'a-', 'a-ve'], 'A+': ['a positive', 'a pos', 'a+', 'a+ve'],
  'B-': ['b negative', 'b neg', 'b-', 'b-ve'], 'B+': ['b positive', 'b pos', 'b+', 'b+ve']
};

function parseAIQuery(text) {
  const q = (text || '').toLowerCase().trim();
  const out = { group: null, component: null, area: null, urgency: null, qty: null, raw: text };

  // blood group — longest phrases first so "ab negative" wins over "a negative"
  const candidates = Object.entries(GROUP_WORDS)
    .flatMap(([g, words]) => words.map(w => ({ g, w })))
    .sort((a, b) => b.w.length - a.w.length);
  for (const { g, w } of candidates) {
    if (q.includes(w)) { out.group = g; break; }
  }
  if (!out.group) {
    const m = q.match(/\b([aboab]{1,2})\s*([+-])\b/);
    if (m) out.group = (m[1].toUpperCase() + m[2]).replace('OAB', 'AB');
  }

  // component (English + हिन्दी keywords)
  if (/(platelet|thrombo|प्लेटलेट)/.test(q)) out.component = 'platelets';
  else if (/(plasma|ffp|प्लाज़्मा|प्लाज्मा)/.test(q)) out.component = 'plasma';
  else if (/(\brbc\b|red blood|red cells|packed|prbc|\bcells\b|आरबीसी|लाल रक्त)/.test(q)) out.component = 'rbc';
  else if (/(cryo|fibrinogen|क्रायो)/.test(q)) out.component = 'cryo';
  else if (/(whole blood|संपूर्ण रक्त|थक्का)/.test(q)) out.component = 'whole';

  // urgency
  if (/(urgent|emergency|asap|immediately|now|today|टुकड़|तुरंत|आपात|अभी)/.test(q)) out.urgency = 'emergency';
  else if (/(soon|tonight|within hours|जल्द|आज)/.test(q)) out.urgency = 'soon';
  else out.urgency = 'routine';

  // location (area name or "my location")
  if (/(my (location|place)|near me|मेरे पास|मेरी लोकेशन)/.test(q)) out.area = 'MYLOCATION';
  else {
    const area = AREAS.find(a => {
      const city = a.name.split(',')[0].toLowerCase();
      return q.includes(city) || q.includes(a.id) || (a.alt || []).some(x => q.includes(x));
    });
    if (area) out.area = area.id;
  }

  // quantity
  const qty = q.match(/(\d+)\s*(units?|bags?|pints?|यूनिट)/);
  if (qty) out.qty = Math.min(20, parseInt(qty[1], 10));

  return out;
}

/* sample prompts for the AI box */
const AI_SAMPLES = [
  'I need O-negative blood near Saket urgently',
  '2 units of platelets in Gurugram tonight',
  'B+ whole blood near my location',
  'मुझे द्वारका के पास तुरंत O-नेगेटिव रक्त चाहिए'
];

/* ---------- misc formatting ---------- */
function fmtPhone(p) { return p; }
function mapsUrl(c) { return `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`; }
function statusBadge(status) {
  const map = { available: ['badge-available', t('statusAvailable')], limited: ['badge-limited', t('statusLimited')], unavailable: ['badge-unavailable', t('statusUnavailable')] };
  const [cls, label] = map[status] || map.unavailable;
  return `<span class="badge ${cls}">${esc(label)}</span>`;
}
function pipeStatus(i) {
  return `<div class="pipeline">${REQUEST_STATUSES.map((s, idx) => `
    ${idx ? '<span class="chev">›</span>' : ''}
    <span class="stage ${idx < i ? 'done' : idx === i ? 'current' : ''}">${esc(s)}</span>`).join('')}
  </div>`;
}
