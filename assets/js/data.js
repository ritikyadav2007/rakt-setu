/* ============================================================
   RaktSetu — data.js
   Demo data layer. In production this is served by the API
   (PostgreSQL: Users, BloodCentres, Hospitals, Inventory,
   InventoryUpdates, BloodRequests, CentreVerification,
   Notifications, AuditLogs).
   ============================================================ */

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const COMPONENTS = [
  { id: 'whole', label: 'Whole Blood' },
  { id: 'rbc', label: 'Red Blood Cells (RBC)' },
  { id: 'platelets', label: 'Platelets' },
  { id: 'plasma', label: 'Plasma (FFP)' },
  { id: 'cryo', label: 'Cryoprecipitate' }
];

const URGENCIES = [
  { id: 'routine', label: 'Routine' },
  { id: 'soon', label: 'Soon (within hours)' },
  { id: 'emergency', label: 'Emergency (now)' }
];

/* Searchable areas — coordinates used for distance ranking */
const AREAS = [
  { id: 'cp', name: 'Connaught Place, Delhi', lat: 28.6315, lng: 77.2167, alt: ['कनॉट प्लेस', 'कनॉट'] },
  { id: 'saket', name: 'Saket, Delhi', lat: 28.5245, lng: 77.2066, alt: ['साकेत'] },
  { id: 'rohini', name: 'Rohini, Delhi', lat: 28.7495, lng: 77.0586, alt: ['रोहिणी', 'रोहिनी'] },
  { id: 'dwarka', name: 'Dwarka, Delhi', lat: 28.5921, lng: 77.0460, alt: ['द्वारका'] },
  { id: 'karolbagh', name: 'Karol Bagh, Delhi', lat: 28.6510, lng: 77.1900, alt: ['करोल बाग'] },
  { id: 'mayurvihar', name: 'Mayur Vihar, Delhi', lat: 28.6090, lng: 77.2960, alt: ['मयूर विहार'] },
  { id: 'gurugram', name: 'Gurugram, Haryana', lat: 28.4595, lng: 77.0266, alt: ['गुरुग्राम', 'गुड़गांव'] },
  { id: 'noida', name: 'Noida, UP', lat: 28.5355, lng: 77.3910, alt: ['नोएडा'] },
  { id: 'faridabad', name: 'Faridabad, Haryana', lat: 28.4089, lng: 77.3178, alt: ['फरीदाबाद'] }
];

/* Inventory spec helper: [group, componentId, qty, minutesSinceUpdate] */
function buildInventory(spec) {
  return spec.map(([group, component, qty, minutes], i) => ({
    id: 'inv-' + Math.random().toString(36).slice(2, 8) + '-' + i,
    group,
    component,
    qty,
    status: qty === 0 ? 'unavailable' : qty <= 3 ? 'limited' : 'available',
    updatedAtMin: minutes
  }));
}

/* Demo centres — Delhi NCR pilot region */
const CENTRES = [
  {
    id: 'c1',
    name: 'Swadeshi Blood Centre — Connaught Place',
    city: 'Delhi', area: 'cp',
    address: '14/Asaf Ali Road, Connaught Place, New Delhi 110001',
    lat: 28.6289, lng: 77.2229,
    phone: '+911145678901', email: 'info@swadeshicp.example.in',
    hours: '06:00 – 22:00 (24×7 for emergencies)',
    verified: true, verifiedOn: '12 Mar 2026',
    operating: true, type: 'Independent Blood Centre',
    since: 'Licensed since 2009 · NABH-aligned processes',
    inventory: buildInventory([
      ['O-', 'whole', 6, 4], ['O-', 'rbc', 3, 4], ['O+', 'whole', 14, 22],
      ['O+', 'rbc', 9, 22], ['A+', 'whole', 11, 55], ['A-', 'rbc', 2, 95],
      ['B+', 'platelets', 8, 12], ['AB+', 'plasma', 5, 140], ['B-', 'whole', 0, 430]
    ])
  },
  {
    id: 'c2',
    name: 'Rotary Blood Bank — Karol Bagh',
    city: 'Delhi', area: 'karolbagh',
    address: '2A, Desh Bandhu Gupta Road, Karol Bagh, New Delhi 110005',
    lat: 28.6518, lng: 77.1890,
    phone: '+911125754432', email: 'ops@rotarykb.example.in',
    hours: '08:00 – 20:00',
    verified: true, verifiedOn: '02 Feb 2026',
    operating: true, type: 'Charitable Blood Centre',
    since: 'Community-run since 1998',
    inventory: buildInventory([
      ['O+', 'whole', 12, 8], ['O-', 'whole', 2, 35], ['A+', 'rbc', 7, 45],
      ['B+', 'whole', 10, 160], ['B+', 'platelets', 4, 18], ['AB-', 'rbc', 1, 620],
      ['A-', 'whole', 3, 260], ['O+', 'plasma', 6, 75]
    ])
  },
  {
    id: 'c3',
    name: 'LifeLine Blood Centre — Saket',
    city: 'Delhi', area: 'saket',
    address: 'Plot 4, Press Enclave Road, Saket, New Delhi 110017',
    lat: 28.5245, lng: 77.2066,
    phone: '+911129561234', email: 'saket@lifeline.example.in',
    hours: '07:00 – 23:00',
    verified: true, verifiedOn: '21 Jan 2026',
    operating: true, type: 'Hospital Blood Centre',
    since: 'Part of LifeLine Multi-specialty Hospital',
    inventory: buildInventory([
      ['O-', 'rbc', 5, 6], ['O-', 'whole', 4, 6], ['A+', 'whole', 16, 30],
      ['A+', 'platelets', 9, 9], ['B-', 'rbc', 2, 180], ['AB+', 'whole', 7, 210],
      ['O+', 'rbc', 12, 40], ['A-', 'plasma', 4, 300], ['AB-', 'platelets', 0, 1500]
    ])
  },
  {
    id: 'c4',
    name: 'RedKart Blood Centre — Rohini',
    city: 'Delhi', area: 'rohini',
    address: 'Sector 7, Rohini, New Delhi 110085',
    lat: 28.7512, lng: 77.0724,
    phone: '+911127654321', email: 'contact@redkart.example.in',
    hours: '09:00 – 19:00',
    verified: true, verifiedOn: '08 Apr 2026',
    operating: false, type: 'Independent Blood Centre',
    since: 'Collection centre · currently closed, emergency line open',
    inventory: buildInventory([
      ['O+', 'whole', 9, 320], ['A+', 'whole', 6, 340], ['B+', 'rbc', 5, 300],
      ['O-', 'whole', 1, 260], ['AB+', 'plasma', 3, 410]
    ])
  },
  {
    id: 'c5',
    name: 'Sanjeevani Blood Centre — Dwarka',
    city: 'Delhi', area: 'dwarka',
    address: 'Sector 12, Dwarka, New Delhi 110078',
    lat: 28.5921, lng: 77.0460,
    phone: '+911128023344', email: 'dwarka@sanjeevani.example.in',
    hours: '08:00 – 21:00',
    verified: true, verifiedOn: '30 Nov 2025',
    operating: true, type: 'Independent Blood Centre',
    since: 'Serving west Delhi since 2012',
    inventory: buildInventory([
      ['O+', 'whole', 15, 14], ['O-', 'whole', 3, 70], ['B+', 'whole', 8, 26],
      ['A+', 'rbc', 6, 50], ['B-', 'whole', 2, 500], ['AB+', 'rbc', 4, 88],
      ['A+', 'platelets', 7, 11], ['O+', 'cryo', 2, 260]
    ])
  },
  {
    id: 'c6',
    name: 'Seva Blood Centre — Mayur Vihar',
    city: 'Delhi', area: 'mayurvihar',
    address: 'Phase 1, Mayur Vihar, New Delhi 110091',
    lat: 28.6090, lng: 77.2960,
    phone: '+911122779911', email: 'hello@sevablood.example.in',
    hours: '07:30 – 20:30',
    verified: true, verifiedOn: '17 Aug 2025',
    operating: true, type: 'Charitable Blood Centre',
    since: 'NGO-run centre · voluntary donor network',
    inventory: buildInventory([
      ['A+', 'whole', 13, 3], ['A-', 'whole', 4, 130], ['O+', 'whole', 10, 19],
      ['B+', 'platelets', 6, 7], ['O-', 'rbc', 2, 400], ['AB-', 'whole', 1, 1900]
    ])
  },
  {
    id: 'c7',
    name: 'MedFirst Blood Centre — Gurugram',
    city: 'Gurugram', area: 'gurugram',
    address: 'Sector 14, Golf Course Road, Gurugram 122001',
    lat: 28.4495, lng: 77.0360,
    phone: '+911244567789', email: 'ggn@medfirst.example.in',
    hours: '24×7',
    verified: true, verifiedOn: '05 May 2026',
    operating: true, type: 'Hospital Blood Centre',
    since: 'MedFirst Hospital, Level 2 Transfusion Unit',
    inventory: buildInventory([
      ['O-', 'rbc', 8, 2], ['O-', 'whole', 7, 2], ['A+', 'whole', 18, 25],
      ['B+', 'whole', 12, 34], ['AB+', 'platelets', 5, 15], ['A-', 'rbc', 3, 150],
      ['B-', 'rbc', 2, 700], ['O+', 'plasma', 11, 60], ['AB-', 'rbc', 1, 2600]
    ])
  },
  {
    id: 'c8',
    name: 'Noida Donor Centre — Sector 18',
    city: 'Noida', area: 'noida',
    address: 'Sector 18, Noida, UP 201301',
    lat: 28.5700, lng: 77.3200,
    phone: '+911204556677', email: 'sector18@noidadonor.example.in',
    hours: '09:00 – 21:00',
    verified: true, verifiedOn: '19 Sep 2025',
    operating: true, type: 'Independent Blood Centre',
    since: 'Walk-in donor centre · component separation on site',
    inventory: buildInventory([
      ['O+', 'whole', 11, 45], ['A+', 'rbc', 8, 38], ['B+', 'whole', 9, 210],
      ['O-', 'whole', 2, 300], ['AB+', 'rbc', 3, 95], ['A+', 'plasma', 6, 120]
    ])
  },
  {
    id: 'c9',
    name: 'Apna Blood Centre — Faridabad',
    city: 'Faridabad', area: 'faridabad',
    address: 'Neelam Bata Road, Faridabad, Haryana 121001',
    lat: 28.4100, lng: 77.3100,
    phone: '+911292665544', email: 'faridabad@apna.example.in',
    hours: '08:00 – 20:00',
    verified: false, verifiedOn: null,
    operating: true, type: 'Independent Blood Centre',
    since: 'Application under review (submitted 24 Sep 2026)',
    inventory: buildInventory([
      ['O+', 'whole', 7, 90], ['A+', 'whole', 5, 110], ['B+', 'rbc', 4, 70],
      ['AB+', 'whole', 2, 480]
    ])
  },
  {
    id: 'c10',
    name: 'City Curative Blood Centre — Rajouri Garden',
    city: 'Delhi', area: 'dwarka',
    address: 'Rajouri Garden, New Delhi 110027',
    lat: 28.6490, lng: 77.1210,
    phone: '+911125443322', email: 'rg@citycurative.example.in',
    hours: '06:30 – 22:30',
    verified: true, verifiedOn: '11 Jun 2026',
    operating: true, type: 'Hospital Blood Centre',
    since: 'City Curative Hospital, Blood Transfusion Services',
    inventory: buildInventory([
      ['O-', 'whole', 5, 28], ['O+', 'whole', 17, 16], ['A+', 'rbc', 9, 42],
      ['B-', 'whole', 2, 900], ['B+', 'platelets', 10, 5], ['AB-', 'whole', 0, 3000]
    ])
  },
  {
    id: 'c11',
    name: 'Asha Blood Centre — Lajpat Nagar',
    city: 'Delhi', area: 'saket',
    address: 'Central Market, Lajpat Nagar II, New Delhi 110024',
    lat: 28.5677, lng: 77.2433,
    phone: '+911129834455', email: 'lajpat@asha.example.in',
    hours: '09:00 – 20:00',
    verified: true, verifiedOn: '03 Mar 2026',
    operating: true, type: 'Charitable Blood Centre',
    since: 'Women-led trust · community donor drives',
    inventory: buildInventory([
      ['A-', 'whole', 3, 55], ['A+', 'whole', 12, 21], ['O+', 'whole', 14, 12],
      ['O-', 'rbc', 4, 18], ['B+', 'rbc', 7, 65], ['AB+', 'platelets', 3, 26]
    ])
  },
  {
    id: 'c12',
    name: 'Purani Dilli Blood Centre — Ballimaran',
    city: 'Delhi', area: 'karolbagh',
    address: 'Ballimaran, Chandni Chowk, New Delhi 110006',
    lat: 28.6560, lng: 77.2100,
    phone: '+911123221100', email: 'ballimaran@purani.example.in',
    hours: '10:00 – 18:00',
    verified: true, verifiedOn: '27 Dec 2025',
    operating: false, type: 'Independent Blood Centre',
    since: 'Old City centre · reopens 10:00 daily',
    inventory: buildInventory([
      ['O+', 'whole', 6, 780], ['B+', 'whole', 4, 810], ['A+', 'whole', 5, 760]
    ])
  }
];

/* ---- Inventory update history (audit trail per centre) ---- */
const UPDATE_HISTORY = [
  { centreId: 'c1', user: 'anita.k@swadeshicp', action: 'Updated O- Whole Blood: 5 → 6 units', minutes: 4 },
  { centreId: 'c1', user: 'anita.k@swadeshicp', action: 'Updated O- RBC: 2 → 3 units', minutes: 4 },
  { centreId: 'c1', user: 'ravi.m@swadeshicp', action: 'Updated B+ Platelets: 6 → 8 units', minutes: 12 },
  { centreId: 'c3', user: 'desk.saket@lifeline', action: 'Updated O- RBC: 4 → 5 units', minutes: 6 },
  { centreId: 'c3', user: 'desk.saket@lifeline', action: 'Marked AB- Platelets unavailable', minutes: 1500 },
  { centreId: 'c7', user: 'transfusion.medfirst', action: 'Published full inventory snapshot (14 rows)', minutes: 2 },
  { centreId: 'c2', user: 'ops@rotarykb', action: 'Updated O- Whole Blood: 3 → 2 units', minutes: 35 },
  { centreId: 'c5', user: 'dwarka@sanjeevani', action: 'Updated O+ Whole Blood: 12 → 15 units', minutes: 14 },
  { centreId: 'c4', user: 'redkart.ops', action: 'Set centre status to closed for today', minutes: 300 },
  { centreId: 'c10', user: 'rg@citycurative', action: 'Updated B+ Platelets: 8 → 10 units', minutes: 5 },
  { centreId: 'c12', user: 'ballimaran@purani', action: 'End-of-day snapshot saved', minutes: 780 },
  { centreId: 'c9', user: 'apna.newbie', action: 'Submitted inventory for the first time', minutes: 90 }
];

/* ---- Centre verification queue (admin) ---- */
const VERIFICATION_QUEUE = [
  {
    id: 'v1', centreId: 'c9', name: 'Apna Blood Centre — Faridabad',
    submittedBy: 'Harish Kumar (Centre In-charge)', submitted: '24 Sep 2026, 11:42',
    docs: ['License (State Blood Centre)', 'NOC', 'In-charge ID proof'], status: 'pending'
  },
  {
    id: 'v2', name: 'Shanti Kiran Blood Centre — Okhla',
    submittedBy: 'Dr. Meera Nair (Medical Director)', submitted: '28 Sep 2026, 16:05',
    docs: ['License (State Blood Centre)', 'NOC', 'Fire safety certificate'], status: 'pending',
    centreId: null
  },
  {
    id: 'v3', name: 'Gurugram Care Blood Centre — Sector 31',
    submittedBy: 'Vikas Sethi (Operations)', submitted: '30 Sep 2026, 09:20',
    docs: ['License', 'In-charge ID proof'], status: 'pending',
    centreId: null
  }
];

/* ---- Hospitals & blood requests ---- */
const HOSPITALS = [
  { id: 'h1', name: 'CityCare Super Speciality Hospital', city: 'Delhi', area: 'saket', beds: 320, contact: 'bloodbank@citycare.example.in', verified: true },
  { id: 'h2', name: 'MedFirst Hospital', city: 'Gurugram', area: 'gurugram', beds: 210, contact: 'transfusion@medfirst.example.in', verified: true },
  { id: 'h3', name: 'Sanjeevani District Hospital', city: 'Delhi', area: 'dwarka', beds: 140, contact: 'hhc@sanjeevani.example.in', verified: true }
];

const REQUEST_STATUSES = ['Created', 'Searching', 'Potential centre identified', 'Centre contacted', 'Confirmation pending', 'Resolved'];

const BLOOD_REQUESTS = [
  {
    id: 'BR-1041', hospitalId: 'h1', group: 'O-', component: 'rbc', qty: 4,
    urgency: 'emergency', area: 'saket', minutes: 9, status: 3,
    matched: ['c1', 'c7', 'c11'], note: 'Trauma case · OT scheduled'
  },
  {
    id: 'BR-1040', hospitalId: 'h1', group: 'A+', component: 'platelets', qty: 2,
    urgency: 'soon', area: 'saket', minutes: 74, status: 2,
    matched: ['c1', 'c3'], note: 'Platelet count critically low'
  },
  {
    id: 'BR-1038', hospitalId: 'h2', group: 'B+', component: 'whole', qty: 3,
    urgency: 'soon', area: 'gurugram', minutes: 260, status: 5,
    matched: ['c7', 'c5'], note: 'Elective surgery next morning'
  },
  {
    id: 'BR-1036', hospitalId: 'h3', group: 'AB-', component: 'rbc', qty: 1,
    urgency: 'routine', area: 'dwarka', minutes: 1450, status: 1,
    matched: [], note: 'Scheduled transfusion, seeking quoted availability'
  }
];

/* ---- Admin: reports, audit log, analytics ---- */
const USER_REPORTS = [
  { id: 'R-88', type: 'Stale inventory', target: 'Purani Dilli Blood Centre — Ballimaran', by: 'Public user', minutes: 45, severity: 'medium', status: 'open' },
  { id: 'R-87', type: 'Wrong phone number', target: 'RedKart Blood Centre — Rohini', by: 'Family member', minutes: 320, severity: 'high', status: 'open' },
  { id: 'R-85', type: 'Centre closed but shown open', target: 'Apna Blood Centre — Faridabad', by: 'Hospital staff', minutes: 1500, severity: 'low', status: 'resolved' }
];

const AUDIT_LOG = [
  { minutes: 2, actor: 'system', role: 'system', action: 'Inventory snapshot ingested from MedFirst Blood Centre (14 rows)' },
  { minutes: 9, actor: 'priya@citycare', role: 'hospital', action: 'Created blood request BR-1041 (O- RBC ×4, emergency)' },
  { minutes: 30, actor: 'admin@raktsetu', role: 'admin', action: 'Verified centre: City Curative Blood Centre — Rajouri Garden' },
  { minutes: 65, actor: 'anita.k@swadeshicp', role: 'centre', action: 'Inventory update ×3 accepted (freshness clock reset)' },
  { minutes: 180, actor: 'admin@raktsetu', role: 'admin', action: 'Closed report R-85 after operator confirmation' },
  { minutes: 420, actor: 'vikram.sethi', role: 'public', action: 'Emergency search: O- Whole Blood near Gurugram' },
  { minutes: 1500, actor: 'admin@raktsetu', role: 'admin', action: 'Flagged 3 centres for data-quality review (stale > 24h)' },
  { minutes: 2600, actor: 'admin@raktsetu', role: 'admin', action: 'Hospital account approved: Sanjeevani District Hospital' }
];

const SEARCH_ANALYTICS = [
  { group: 'O+', count: 312 }, { group: 'A+', count: 264 }, { group: 'B+', count: 231 },
  { group: 'O-', count: 178 }, { group: 'AB+', count: 96 }, { group: 'A-', count: 74 },
  { group: 'B-', count: 52 }, { group: 'AB-', count: 33 }
];

const NOTIFICATIONS = [
  { id: 'n1', to: 'Participating centres (Delhi NCR)', text: 'BR-1041: O- RBC ×4 needed at CityCare, Saket — emergency', minutes: 9, state: 'delivered' },
  { id: 'n2', to: 'MedFirst Blood Centre', text: 'Your inventory was last updated 3 days ago — please refresh', minutes: 4200, state: 'delivered' },
  { id: 'n3', to: 'Apna Blood Centre (pending)', text: 'Verification documents received — action pending', minutes: 2880, state: 'queued' }
];
