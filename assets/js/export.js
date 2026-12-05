/* ============================================================
   RaktSetu — export.js
   Builds a hosting-ready .zip of the site in the browser.
   No dependencies: minimal ZIP writer (STORE method, UTF-8 names).

   Usage: click "Download site (.zip)" in the footer, or call
   exportSiteZip() from the console.
   ============================================================ */

/* Files packaged into the archive, relative to the site root.
   `.nojekyll` is synthesised (not fetched) so GitHub Pages
   serves the folder as-is without Jekyll processing. */
const EXPORT_FILES = [
  'index.html',
  'assets/css/styles.css',
  'assets/js/data.js',
  'assets/js/i18n.js',
  'assets/js/search.js',
  'assets/js/views.js',
  'assets/js/sections.js',
  'assets/js/api.js',
  'assets/js/app.js',
  'assets/js/export.js',
  'README.md',
  'DEPLOY.md',
  '.nojekyll',
  /* curated healthcare photography (see assets/images/) */
  'assets/images/hero-hospital.jpg',
  'assets/images/centre-environment.jpg',
  'assets/images/centre-emergency.jpg',
  'assets/images/centre-lab.jpg',
  'assets/images/donor-donation.jpg',
  'assets/images/hospital-team.jpg',
  'assets/images/hospital-coordination.jpg',
  'assets/images/doc-meera.jpg',
  'assets/images/doc-rajiv.jpg',
  'assets/images/doc-sanjana.jpg',
  'assets/images/doc-imran.jpg',
  'assets/images/doc-kavita.jpg',
  'assets/images/doc-arjun.jpg',
  'assets/images/health-consult.jpg',
  'assets/images/camp-blood-donation.jpg',
  'assets/images/camp-volunteers.jpg',
  'assets/images/camp-community.jpg',
  'assets/images/bloodbank-storage.jpg'
];

/* ---------------- CRC-32 (ZIP/PKZIP polynomial) ---------------- */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

/* ---------------- DOS date/time used by ZIP headers ---------------- */
function dosStamp(date) {
  const time = ((date.getHours() & 0x1F) << 11) |
               ((date.getMinutes() & 0x3F) << 5) |
               ((date.getSeconds() / 2) & 0x1F);
  const day = (((date.getFullYear() - 1980) & 0x7F) << 9) |
              (((date.getMonth() + 1) & 0x0F) << 5) |
              (date.getDate() & 0x1F);
  return { time: time & 0xFFFF, day: day & 0xFFFF };
}

/* ---------------- ZIP builder (STORE: no compression) ----------
   entries: [{ name: 'path/inside/zip.ext', data: Uint8Array }]
   Returns a Uint8Array holding a valid, self-extracting-order archive.
------------------------------------------------------------------ */
function buildZip(entries) {
  const enc = new TextEncoder();
  const stamp = dosStamp(new Date());
  const chunks = [];      // local headers + file data, in order
  const central = [];     // central directory records
  let offset = 0;         // local header offset within archive

  entries.forEach(e => {
    const nameBytes = enc.encode(e.name);
    const crc = crc32(e.data);
    const size = e.data.length;

    /* local file header (30 bytes + name) */
    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);       // signature
    lv.setUint16(4, 20, true);               // version needed
    lv.setUint16(6, 0x0800, true);           // flags: UTF-8 names
    lv.setUint16(8, 0, true);                // method: store
    lv.setUint16(10, stamp.time, true);
    lv.setUint16(12, stamp.day, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);            // compressed size
    lv.setUint32(22, size, true);            // uncompressed size
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);               // extra length
    local.set(nameBytes, 30);
    chunks.push(local, e.data);

    /* central directory record (46 bytes + name) */
    const cd = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);       // signature
    cv.setUint16(4, 20, true);               // version made by (2.0, MS-DOS)
    cv.setUint16(6, 20, true);               // version needed
    cv.setUint16(8, 0x0800, true);           // flags: UTF-8 names
    cv.setUint16(10, 0, true);               // method: store
    cv.setUint16(12, stamp.time, true);
    cv.setUint16(14, stamp.day, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);               // extra
    cv.setUint16(32, 0, true);               // comment
    cv.setUint16(34, 0, true);               // disk number
    cv.setUint16(36, 0, true);               // internal attrs
    cv.setUint32(38, 0o644 << 16, true);     // external attrs (unix rw-r--r--)
    cv.setUint32(42, offset, true);          // local header offset
    cd.set(nameBytes, 46);
    central.push(cd);

    offset += local.length + size;
  });

  /* end of central directory (22 bytes) */
  const centralSize = central.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);         // signature
  ev.setUint16(4, 0, true);                  // this disk
  ev.setUint16(6, 0, true);                  // disk with CD
  ev.setUint16(8, entries.length, true);     // entries on this disk
  ev.setUint16(10, entries.length, true);    // total entries
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);            // CD offset
  ev.setUint16(20, 0, true);                 // comment length

  const out = new Uint8Array(offset + centralSize + eocd.length);
  let pos = 0;
  chunks.concat(central, [eocd]).forEach(c => { out.set(c, pos); pos += c.length; });
  return out;
}

/* ---------------- fetch each file relative to the site root ---------------- */
async function collectExportEntries() {
  const synth = { '.nojekyll': new Uint8Array(0) }; // not served over HTTP
  const entries = [];
  const missing = [];

  for (const path of EXPORT_FILES) {
    if (path in synth) { entries.push({ name: path, data: synth[path] }); continue; }
    try {
      const res = await fetch(path, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      entries.push({ name: path, data: new Uint8Array(await res.arrayBuffer()) });
    } catch (err) {
      missing.push(`${path} (${err.message})`);
    }
  }
  if (missing.length) throw new Error('missing ' + missing.join(', '));
  return entries;
}

/* ---------------- trigger the download ---------------- */
async function exportSiteZip() {
  toast(t('exportBuilding'), 'info');
  try {
    const entries = await collectExportEntries();
    const zip = buildZip(entries);
    const blob = new Blob([zip], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'raktsetu-static.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    toast(t('exportDone', { n: entries.length, s: Math.round(zip.length / 1024) }), 'success');
  } catch (err) {
    toast(t('exportFail', { msg: err.message }), 'error');
  }
}
