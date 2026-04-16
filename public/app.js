/* =====================================================
   BSA-Stock — British School Algiers
   Main JavaScript (bsa-stock.js)
   ===================================================== */

// ── DARK MODE ──
function toggleDarkMode() {
  const isDark = document.body.classList.toggle('dark-mode');
  document.getElementById('dark-toggle-btn').textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
  localStorage.setItem('bsa_darkmode', isDark ? '1' : '0');
}
(function initDarkMode() {
  if (localStorage.getItem('bsa_darkmode') === '1') {
    document.body.classList.add('dark-mode');
    const btn = document.getElementById('dark-toggle-btn');
    if (btn) btn.textContent = '☀️ Light Mode';
  }
})();

// ── USERS (password = 12345 for all) ──
const USERS = [
  { username: 'teacher',            password: '12345', role: 'teacher',           displayRole: 'Teacher',           color: '#0e9f6e' },
  { username: 'HoF',                password: '12345', role: 'hof',               displayRole: 'Head of Faculty',    color: '#1a56db' },
  { username: 'provider',           password: '12345', role: 'provider',          displayRole: 'Provider',           color: '#d03801' },
  { username: 'delivery person',    password: '12345', role: 'delivery',          displayRole: 'Delivery Person',    color: '#0694a2' },
  { username: 'delivery assistant', password: '12345', role: 'delivery-assistant',displayRole: 'Delivery Assistant', color: '#0694a2' },
  { username: 'admin',              password: '12345', role: 'admin',             displayRole: 'Administrator',      color: '#7e3af2' },
];

const BASIC_ITEMS = ['pen','pens','pencil','pencils','paper','notebook','notebooks','stapler','scissors','marker','markers','sticky notes','eraser','ruler','highlighter','chalk'];
function isBasicItem(name) { const n = name.toLowerCase(); return BASIC_ITEMS.some(b => n.includes(b)); }

let currentUser = null;
let filterSearch = { stationery:'', books:'', equipment:'' };
let filterCat    = { stationery:'', books:'', equipment:'' };
let filterBookSizeVal = '', filterReqStatus = '', filterDeliveryStatus = '';
let selectedPriority = '', selectedDay = '';
let calYear = new Date().getFullYear(), calMonth = new Date().getMonth();

// ── DEFAULT DATA ──
const defaultData = {
  stationery: [
    {id:1, name:'Blue Ballpoint Pens',  cat:'Writing',     qty:850, min:100, loc:'Storage A'},
    {id:2, name:'A4 Printer Paper',     cat:'Paper',       qty:620, min:50,  loc:'Storage A'},
    {id:3, name:'Notebooks (A5)',       cat:'Paper',       qty:540, min:50,  loc:'Storage B'},
    {id:4, name:'Permanent Markers',    cat:'Writing',     qty:380, min:40,  loc:'Storage A'},
    {id:5, name:'Stapler',              cat:'Organisation',qty:75,  min:10,  loc:'Admin Room'},
    {id:6, name:'Scissors',             cat:'Art',         qty:200, min:30,  loc:'Storage B'},
    {id:7, name:'Sticky Notes',         cat:'Organisation',qty:720, min:80,  loc:'Storage A'},
    {id:8, name:'Whiteboard Markers',   cat:'Writing',     qty:490, min:60,  loc:'Storage A'},
  ],
  books: [
    {id:1,  name:'Standard Grid Book',     cat:'Grid Book',    size:'A4', qty:980, min:100, loc:'Book Store'},
    {id:2,  name:'Large Grid Book',        cat:'Grid Book',    size:'A3', qty:18,  min:50,  loc:'Book Store'},   // LOW STOCK
    {id:3,  name:'Small Grid Book',        cat:'Grid Book',    size:'A5', qty:760, min:80,  loc:'Book Store'},
    {id:4,  name:'Lined Writing Book',     cat:'Writing Book', size:'A4', qty:1000,min:100, loc:'Book Store'},
    {id:5,  name:'Small Writing Book',     cat:'Writing Book', size:'A5', qty:880, min:80,  loc:'Book Store'},
    {id:6,  name:'Ruled Exercise Book',    cat:'Ruled Book',   size:'A4', qty:12,  min:60,  loc:'Book Store'},   // LOW STOCK
    {id:7,  name:'Graph Book',             cat:'Graph Book',   size:'A4', qty:310, min:40,  loc:'Book Store'},
    {id:8,  name:'Sketch Book',            cat:'Sketch Book',  size:'A3', qty:3,   min:20,  loc:'Art Room'},     // LOW STOCK
    {id:9,  name:'Blank Journal',          cat:'Blank Book',   size:'B5', qty:240, min:25,  loc:'Book Store'},
    {id:10, name:'Exercise Book (Small)', cat:'Exercise Book', size:'A5', qty:570, min:60,  loc:'Book Store'},
  ],
  equipment: [
    {id:1,  name:'Dell Laptop (Student)',  cat:'Computing',    qty:22,  min:5,  loc:'IT Room'},
    {id:2,  name:'Epson Projector',        cat:'Audio/Visual', qty:8,   min:2,  loc:'IT Store'},
    {id:3,  name:'iPad (Gen 9)',           cat:'Computing',    qty:15,  min:3,  loc:'IT Room'},
    {id:4,  name:'Scientific Calculator', cat:'Lab',          qty:120, min:20, loc:'Maths Dept'},
    {id:5,  name:'Microscope',             cat:'Lab',          qty:18,  min:4,  loc:'Science Lab'},
    {id:6,  name:'Football',               cat:'Sports',       qty:40,  min:8,  loc:'Sports Store'},
    {id:7,  name:'Basketball',             cat:'Sports',       qty:30,  min:6,  loc:'Sports Store'},
    {id:8,  name:'Tennis Racket',          cat:'Sports',       qty:35,  min:8,  loc:'Sports Store'},
    {id:9,  name:'Badminton Set',          cat:'Sports',       qty:20,  min:4,  loc:'Sports Store'},
    {id:10, name:'Athletics Track Set',    cat:'Sports',       qty:12,  min:2,  loc:'Sports Store'},
  ],
  requests:[], deliveries:[], log:[],
  nextId: { stationery:9, books:11, equipment:11 }
};

function loadData() {
  try { const d = localStorage.getItem('bsastock_v4'); return d ? JSON.parse(d) : JSON.parse(JSON.stringify(defaultData)); }
  catch(e) { return JSON.parse(JSON.stringify(defaultData)); }
}
function saveData() { localStorage.setItem('bsastock_v4', JSON.stringify(db)); }
let db = loadData();
if (!db.deliveries) db.deliveries = [];
if (!db.equipment || db.equipment.length < 6) { db.equipment = JSON.parse(JSON.stringify(defaultData.equipment)); saveData(); }
let charts = {};

// ── DATETIME ──
function updateDatetime() {
  const now = new Date();
  document.getElementById('datetime-display').textContent =
    '🕐 ' + now.toLocaleDateString('en-GB', {weekday:'short',day:'2-digit',month:'short',year:'numeric'}) +
    '  ' + now.toLocaleTimeString('en-GB', {hour:'2-digit',minute:'2-digit',second:'2-digit'});
}
setInterval(updateDatetime, 1000);
updateDatetime();

// ── NOTIFICATION BANNER ──
function showNotif(msg) {
  document.getElementById('notif-msg').textContent = msg;
  const b = document.getElementById('notif-banner');
  b.style.display = 'flex';
  setTimeout(() => dismissNotif(), 7000);
}
function dismissNotif() { document.getElementById('notif-banner').style.display = 'none'; }

// ── SIDEBAR ──
function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); document.getElementById('sidebar-overlay').classList.toggle('open'); }
function closeSidebar()   { document.getElementById('sidebar').classList.remove('open'); document.getElementById('sidebar-overlay').classList.remove('open'); }

// ── AUTH ──
function doLogin() {
  const displayName = document.getElementById('login-displayname').value.trim();
  const roleVal     = document.getElementById('login-role').value;
  const p           = document.getElementById('login-password').value.trim();
  const errEl       = document.getElementById('login-error');
  if (!displayName) { errEl.style.display='block'; errEl.textContent='Please enter your full name.'; return; }
  if (!roleVal)     { errEl.style.display='block'; errEl.textContent='Please select your role.'; return; }
  if (!p)           { errEl.style.display='block'; errEl.textContent='Please enter your password.'; return; }
  const found = USERS.find(u => u.role === roleVal && u.password === p);
  if (!found) { errEl.style.display='block'; errEl.textContent='❌ Incorrect password. Please try again.'; return; }
  errEl.style.display = 'none';
  currentUser = { name:displayName, username:found.username, role:found.role, displayRole:found.displayRole, color:found.color };
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  applyRole();
  refreshAll();
  const defaultPage = isTeacher() ? 'requests' : isDelivery() ? 'delivery' : 'dashboard';
  showPage(defaultPage);
  checkPendingNotifs();
}

function doLogout() {
  currentUser = null;
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('app').style.display = 'none';
  ['login-displayname','login-role','login-password'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('notif-banner').style.display = 'none';
}

function checkPendingNotifs() {
  if (!currentUser) return;
  const pending = db.requests.filter(r => r.status === 'pending');
  if ((isAdmin() || isHOF() || isProvider()) && pending.length > 0) {
    showNotif(`📋 You have ${pending.length} pending request${pending.length > 1 ? 's' : ''} awaiting your review.`);
  } else if (isDelivery()) {
    const myDel = db.requests.filter(r => r.delivery === 'delivery' && r.status === 'approved' && (r.deliveryStatus || 'pending') === 'pending');
    if (myDel.length > 0) showNotif(`🚚 You have ${myDel.length} delivery item${myDel.length > 1 ? 's' : ''} to process.`);
  } else if (isTeacher()) {
    const myReqs = db.requests.filter(r => r.teacherName === currentUser.name || r.teacher === currentUser.username);
    const inTransit = myReqs.filter(r => r.delivery === 'delivery' && r.deliveryStatus === 'in-transit');
    const delivered = myReqs.filter(r => r.delivery === 'delivery' && r.deliveryStatus === 'delivered' && !(r.replies||[]).some(x => x.isReceipt));
    if (delivered.length > 0) showNotif(`📦 ${delivered.length} item${delivered.length > 1 ? 's' : ''} delivered — please confirm receipt in Requests!`);
    else if (inTransit.length > 0) showNotif(`🚛 ${inTransit.length} item${inTransit.length > 1 ? 's are' : ' is'} currently in transit to you.`);
  }
}

function isAdmin()   { return currentUser && currentUser.role === 'admin'; }
function isHOF()     { return currentUser && currentUser.role === 'hof'; }
function isTeacher() { return currentUser && currentUser.role === 'teacher'; }
function isProvider(){ return currentUser && currentUser.role === 'provider'; }
function isDelivery(){ return currentUser && (currentUser.role === 'delivery' || currentUser.role === 'delivery-assistant'); }
function canApprove(){ return isAdmin() || isHOF(); }
function canRequest(){ return isTeacher() || isHOF() || isAdmin(); }
function canSeeAllRequests() { return isAdmin() || isHOF() || isProvider() || isDelivery(); }
function canSeeInventoryFull()  { return isAdmin() || isProvider(); }
function canSeeInventoryBrief() { return isHOF() || isDelivery(); }

function applyRole() {
  const r = currentUser.role;
  document.getElementById('sidebar-name').textContent = currentUser.name;
  document.getElementById('sidebar-role').textContent = currentUser.displayRole;
  const av = document.getElementById('sidebar-avatar');
  av.textContent = currentUser.name[0].toUpperCase();
  av.style.background = currentUser.color + '33';
  av.style.color = currentUser.color;

  const show = (id, vis) => { const el = document.getElementById(id); if (el) el.style.display = vis ? '' : 'none'; };

  document.querySelectorAll('.admin-only').forEach(el => el.style.display = isAdmin() ? '' : 'none');
  document.querySelectorAll('.admin-provider-only').forEach(el => el.style.display = (isAdmin() || isProvider()) ? '' : 'none');

  ['stationery','books','equipment'].forEach(m => {
    const btn = document.getElementById('btn-order-' + m);
    if (btn) btn.style.display = canRequest() ? '' : 'none';
  });
  show('btn-new-request', canRequest());

  const showInv = isAdmin() || isProvider() || isHOF() || isDelivery();
  show('nav-stationery', showInv); show('nav-books', showInv); show('nav-equipment', showInv);
  show('nav-inv-section', showInv);
  show('nav-delivery', isAdmin() || isDelivery() || isProvider());
  show('nav-dashboard', !isTeacher());
  show('nav-dash-section', !isTeacher());
  show('nav-requests', isAdmin() || isTeacher() || isHOF() || isDelivery() || isProvider());
  show('nav-log', isAdmin() || isProvider());

  const actTh = document.getElementById('requests-actions-th');
  if (actTh) actTh.style.display = canApprove() ? '' : 'none';
}

// ── NAVIGATION ──
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const pg = document.getElementById('page-' + id);
  if (!pg) return;
  pg.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(item => {
    if (item.getAttribute('onclick') && item.getAttribute('onclick').includes("'" + id + "'")) item.classList.add('active');
  });
  if (id === 'stationery') { renderTable('stationery'); if (canSeeInventoryFull()) renderModuleChart('stationery'); }
  if (id === 'books')      { renderTable('books');      if (canSeeInventoryFull()) renderModuleChart('books'); }
  if (id === 'equipment')  { renderTable('equipment');  if (canSeeInventoryFull()) renderModuleChart('equipment'); }
  if (id === 'requests') renderRequests();
  if (id === 'delivery')   renderDelivery();
  if (id === 'log')        { renderLog(); renderLogCharts(); renderCalendar(); }
  if (id === 'dashboard')  renderDashboard();
  closeSidebar();
}

function refreshAll() {
  renderTable('stationery'); renderTable('books'); renderTable('equipment');
  renderRequests(); renderDelivery();
  if (!isTeacher()) renderDashboard();
}

// ── STOCK STATUS ──
function stockStatus(qty, min) {
  if (qty === 0) return ['Out of Stock', 'badge-red'];
  if (qty < min) return ['Low Stock', 'badge-amber'];
  return ['In Stock', 'badge-green'];
}

// ── RENDER TABLE ──
function renderTable(module) {
  const body   = document.getElementById(module + '-body');
  const items  = db[module];
  const search = filterSearch[module].toLowerCase();
  const cat    = filterCat[module];
  const hofMode = isHOF() && !isAdmin();

  let rows = items.filter(i =>
    (!search || i.name.toLowerCase().includes(search) || i.cat.toLowerCase().includes(search)) &&
    (!cat    || i.cat === cat)
  );
  if (module === 'books' && filterBookSizeVal) rows = rows.filter(i => i.size === filterBookSizeVal);
  if (!rows.length) { body.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📭</div>No items found</div></td></tr>`; return; }

  const canEdit  = isAdmin();
  const canOrder = canRequest();

  body.innerHTML = rows.map(item => {
    const [lbl, cls] = stockStatus(item.qty, item.min);
    const qtyColor = item.qty === 0 ? 'var(--red)' : item.qty < item.min ? 'var(--amber)' : 'var(--green)';
    let actions = '';
    if (canEdit) actions += `<button class="btn-sm secondary" style="padding:4px 8px;font-size:10px" onclick="openEditModal('${module}',${item.id})">Edit</button> `;
    if (isAdmin() || isProvider()) actions += `<button class="btn-sm secondary" style="padding:4px 8px;font-size:10px" onclick="openRestockItem('${module}',${item.id})">+Stock</button> `;
    if (canOrder) actions += `<button class="btn-sm green" style="padding:4px 8px;font-size:10px" onclick="openOrderItemModal('${module}',${item.id})">Request</button> `;
    if (canEdit) actions += `<button class="btn-sm red" style="padding:4px 8px;font-size:10px" onclick="deleteItem('${module}',${item.id})">Del</button>`;

    if (module === 'books') {
      return `<tr>
        <td><div class="item-name">${item.name}</div></td>
        <td><span class="badge badge-blue">${item.cat}</span></td>
        <td>${item.size || '—'}</td>
        <td><span class="qty-display" style="color:${qtyColor}">${hofMode ? 'In Stock' : item.qty}</span></td>
        <td><span class="badge ${cls}">${lbl}</span></td>
        <td><div style="display:flex;gap:4px;flex-wrap:wrap">${actions}</div></td>
      </tr>`;
    }
    return `<tr>
      <td><div class="item-name">${item.name}</div></td>
      <td><span class="badge badge-teal">${item.cat}</span></td>
      <td><span class="qty-display" style="color:${qtyColor}">${hofMode ? 'In Stock' : item.qty}</span></td>
      <td><span class="badge ${cls}">${lbl}</span></td>
      ${hofMode ? '' : `<td style="color:var(--text2);font-size:11px">${item.loc}</td>`}
      <td><div style="display:flex;gap:4px;flex-wrap:wrap">${actions}</div></td>
    </tr>`;
  }).join('');
}

// ── MODULE CHART ──
function renderModuleChart(module) {
  if (!canSeeInventoryFull()) return;
  const canvasId = 'chart-' + module;
  if (charts[canvasId]) { charts[canvasId].destroy(); delete charts[canvasId]; }
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const items = db[module].slice(0, 14);
  charts[canvasId] = new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels: items.map(i => i.name.length > 14 ? i.name.substring(0,14) + '…' : i.name),
      datasets: [
        { label:'In Stock', data:items.map(i=>i.qty), backgroundColor:'rgba(26,86,219,0.65)', borderRadius:4 },
        { label:'Min Level',data:items.map(i=>i.min), backgroundColor:'rgba(194,120,3,0.4)',  borderRadius:4 }
      ]
    },
    options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ labels:{ font:{ size:11 }}}}, scales:{ y:{ beginAtZero:true }, x:{ ticks:{ font:{ size:10 }}}}}
  });
}

// ── DASHBOARD ──
function renderDashboard() {
  if (isTeacher()) return;
  const all     = [...db.stationery,...db.books,...db.equipment];
  const low     = all.filter(i => i.qty < i.min && i.qty > 0);
  const out     = all.filter(i => i.qty === 0);
  const pending = db.requests.filter(r => r.status === 'pending');

  document.getElementById('dash-stats').innerHTML = `
    <div class="stat-card"><div class="stat-label">Total Items</div><div class="stat-value" style="color:var(--accent)">${all.length}</div><div class="stat-sub">across all modules</div></div>
    <div class="stat-card"><div class="stat-label">Low Stock</div><div class="stat-value" style="color:var(--amber)">${low.length}</div><div class="stat-sub">need restocking</div></div>
    <div class="stat-card"><div class="stat-label">Out of Stock</div><div class="stat-value" style="color:var(--red)">${out.length}</div><div class="stat-sub">items depleted</div></div>
    <div class="stat-card"><div class="stat-label">Pending Requests</div><div class="stat-value" style="color:var(--purple)">${pending.length}</div><div class="stat-sub">awaiting approval</div></div>`;

  const bar = document.getElementById('low-stock-bar');
  if (low.length) { bar.style.display='flex'; document.getElementById('low-stock-count').textContent = low.length+' item'+(low.length>1?'s':''); }
  else bar.style.display = 'none';

  document.getElementById('dash-low-stock-list').innerHTML = !low.length
    ? '<div class="empty-state" style="padding:16px 0"><div class="empty-icon" style="font-size:20px">✅</div>All items stocked</div>'
    : low.slice(0,6).map(i => { const[l,c]=stockStatus(i.qty,i.min); return `<div class="alert-item"><span>${i.name}</span><span class="badge ${c}">${i.qty} left</span></div>`; }).join('');

  document.getElementById('dash-pending-list').innerHTML = !pending.length
    ? '<div class="empty-state" style="padding:16px 0"><div class="empty-icon" style="font-size:20px">🎉</div>No pending requests</div>'
    : pending.slice(0,5).map(r => `<div class="alert-item"><span>${r.teacherName||r.teacher} — ${r.item}</span><span class="badge badge-amber">×${r.qty}</span></div>`).join('');

  const recent = [...db.log].reverse().slice(0,8);
  document.getElementById('dash-log-body').innerHTML = recent.length ? recent.map(l => `
    <tr>
      <td style="color:var(--text2);font-size:11px">${l.time}</td>
      <td><span class="badge ${actionBadge(l.action)}">${l.action}</span></td>
      <td>${l.item}</td>
      <td>${l.qty !== undefined ? (l.qty > 0 ? '+'+l.qty : l.qty) : '—'}</td>
      <td style="color:var(--text2)">${l.by}</td>
    </tr>`).join('')
    : '<tr><td colspan="5"><div class="empty-state">No activity yet</div></td></tr>';

  const badge = document.getElementById('req-badge');
  badge.style.display = pending.length ? '' : 'none';
  badge.textContent = pending.length;
  setTimeout(() => renderDashboardCharts(), 50);
}

function renderDashboardCharts() {
  if (!canSeeInventoryFull()) return;
  ['chart-stock-modules','chart-stock-status'].forEach(id => { if (charts[id]) { charts[id].destroy(); delete charts[id]; }});
  const c1 = document.getElementById('chart-stock-modules');
  if (c1) charts['chart-stock-modules'] = new Chart(c1.getContext('2d'), {type:'bar',data:{
    labels:['Stationery','Books','Sports & Equip'],
    datasets:[{label:'Total Units',data:[db.stationery.reduce((a,i)=>a+i.qty,0),db.books.reduce((a,i)=>a+i.qty,0),db.equipment.reduce((a,i)=>a+i.qty,0)],backgroundColor:['rgba(26,86,219,0.7)','rgba(14,159,110,0.7)','rgba(126,58,242,0.7)'],borderRadius:6}]
  },options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}});
  const all = [...db.stationery,...db.books,...db.equipment];
  const ok = all.filter(i=>i.qty>=i.min).length, lw = all.filter(i=>i.qty<i.min&&i.qty>0).length, ot = all.filter(i=>i.qty===0).length;
  const c2 = document.getElementById('chart-stock-status');
  if (c2) charts['chart-stock-status'] = new Chart(c2.getContext('2d'), {type:'doughnut',data:{
    labels:['In Stock','Low Stock','Out of Stock'],
    datasets:[{data:[ok,lw,ot],backgroundColor:['rgba(14,159,110,0.8)','rgba(194,120,3,0.8)','rgba(224,36,36,0.8)'],borderWidth:2,borderColor:'#fff'}]
  },options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{font:{size:11}}}}}});
}

// ── REQUESTS ──
function renderRequests() {
  const body = document.getElementById('requests-body');
  let reqs = canSeeAllRequests()
    ? db.requests
    : db.requests.filter(r => r.teacher === currentUser.username || r.teacherName === currentUser.name);
  if (filterReqStatus) reqs = reqs.filter(r => r.status === filterReqStatus);
  reqs = [...reqs].reverse();
  if (!reqs.length) { body.innerHTML='<tr><td colspan="13"><div class="empty-state"><div class="empty-icon">📭</div>No requests found</div></td></tr>'; return; }
  body.innerHTML = reqs.map(r => {
    const [lbl,cls] = r.status==='pending' ? ['Pending','badge-amber'] : r.status==='approved' ? ['Approved','badge-green'] : ['Rejected','badge-red'];
    const mBadge = r.module==='stationery' ? 'badge-blue' : r.module==='books' ? 'badge-teal' : 'badge-purple';
    const priBadge = r.priority==='NOW' ? 'badge-red' : r.priority&&r.priority.includes('P1') ? 'badge-red' : r.priority&&r.priority.includes('P2') ? 'badge-orange' : 'badge-blue';
    const replyCount = r.replies ? r.replies.length : 0;
    // Receipt indicator
    const hasReceipt = (r.replies||[]).some(x => x.isReceipt);
    const receiptBadge = r.deliveryStatus==='delivered' ? (hasReceipt ? ' <span class="badge badge-green" style="font-size:9px">✅ Rcvd</span>' : ' <span class="badge badge-amber" style="font-size:9px">⏳ Pending</span>') : '';
    let actions = '';
    if (canApprove() && r.status === 'pending') {
      actions = `<div style="display:flex;gap:4px">
        <button class="btn-sm green" style="padding:4px 9px;font-size:11px" onclick="approveRequest(${r.id})">✓</button>
        <button class="btn-sm red"   style="padding:4px 9px;font-size:11px" onclick="rejectRequest(${r.id})">✕</button>
      </div>`;
    }
    return `<tr>
      <td style="font-size:10px;color:var(--text2);white-space:nowrap">${r.date}</td>
      <td style="font-weight:700">${r.teacherName||r.teacher}</td>
      <td><span class="badge badge-purple">${r.classroom||'—'}</span></td>
      <td style="font-weight:700">${r.item}</td>
      <td><span class="badge ${mBadge}">${r.module}</span></td>
      <td>${r.qty}</td>
      <td><span class="badge ${priBadge}" style="font-size:10px">${r.priority||'—'}</span></td>
      <td><span class="badge badge-teal" style="font-size:10px">${r.delivery==='delivery'?'🚚 Del':'🏫 Pick'}</span></td>
      <td class="eta-badge">${r.eta||'—'}</td>
      <td style="color:var(--text2);font-size:11px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.note||'—'}</td>
      <td><span class="badge ${cls}">${lbl}</span>${receiptBadge}</td>
      <td><button class="btn-sm secondary" style="padding:4px 9px;font-size:11px" onclick="openReplyModal(${r.id})">💬 ${replyCount||''}</button></td>
      <td id="req-action-${r.id}" style="${canApprove()?'':'display:none'}">${actions}</td>
    </tr>`;
  }).join('');
}

// ── DELIVERY / FACILITIES MANAGEMENT ──
function renderDelivery() {
  const dStats = document.getElementById('delivery-stats');
  const allDel  = db.requests.filter(r => r.delivery === 'delivery');
  const pendDel = allDel.filter(r => r.deliveryStatus==='pending' || !r.deliveryStatus);
  const transit = allDel.filter(r => r.deliveryStatus === 'in-transit');
  const done    = allDel.filter(r => r.deliveryStatus === 'delivered');
  if (dStats) dStats.innerHTML = `
    <div class="stat-card"><div class="stat-label">Total Deliveries</div><div class="stat-value" style="color:var(--accent)">${allDel.length}</div></div>
    <div class="stat-card"><div class="stat-label">Pending</div><div class="stat-value" style="color:var(--amber)">${pendDel.length}</div></div>
    <div class="stat-card"><div class="stat-label">In Transit</div><div class="stat-value" style="color:var(--teal)">${transit.length}</div></div>
    <div class="stat-card"><div class="stat-label">Delivered</div><div class="stat-value" style="color:var(--green)">${done.length}</div></div>`;
  const body = document.getElementById('delivery-body');
  let reqs = db.requests.filter(r => r.delivery === 'delivery' && r.status === 'approved');
  if (filterDeliveryStatus) reqs = reqs.filter(r => (r.deliveryStatus||'pending') === filterDeliveryStatus);
  reqs = [...reqs].reverse();
  if (!reqs.length) { body.innerHTML='<tr><td colspan="9"><div class="empty-state"><div class="empty-icon">🚚</div>No deliveries found</div></td></tr>'; return; }
  const canUpdate = isAdmin() || currentUser.role==='delivery' || currentUser.role==='delivery-assistant';
  body.innerHTML = reqs.map(r => {
    const ds = r.deliveryStatus || 'pending';
    const dsCls   = ds==='delivered' ? 'badge-green' : ds==='in-transit' ? 'badge-teal' : 'badge-amber';
    const dsIcon  = ds==='delivered' ? '✅ Delivered' : ds==='in-transit' ? '🚛 In Transit' : '⏳ Pending';
    const priBadge = r.priority==='NOW' ? 'badge-red' : 'badge-blue';
    const hasReceipt = (r.replies||[]).some(x => x.isReceipt);
    const rcpt = ds==='delivered' ? (hasReceipt ? ' <span class="badge badge-green" style="font-size:9px">✅ Confirmed</span>' : ' <span class="badge badge-amber" style="font-size:9px">⏳ Awaiting</span>') : '';
    const actions = canUpdate ? `<button class="btn-sm" style="padding:6px 12px;font-size:11px" onclick="openDeliveryUpdate(${r.id})">📝 Update</button>` : '—';
    return `<tr>
      <td style="font-size:11px;color:var(--text2)">${r.date}</td>
      <td style="font-weight:700">${r.item}</td>
      <td>${r.teacherName||r.teacher}</td>
      <td><span class="badge badge-purple">${r.classroom||'—'}</span></td>
      <td>${r.qty}</td>
      <td><span class="badge ${priBadge}">${r.priority||'—'}</span></td>
      <td class="eta-badge">${r.eta||'—'}</td>
      <td><span class="badge ${dsCls}">${dsIcon}</span>${rcpt}</td>
      <td>${actions}</td>
    </tr>`;
  }).join('');
}

function openDeliveryUpdate(reqId) {
  const req = db.requests.find(r => r.id === reqId);
  if (!req) return;
  document.getElementById('delivery-update-id').value  = reqId;
  document.getElementById('delivery-update-sub').textContent = `${req.item} × ${req.qty} → ${req.classroom||'?'}`;
  document.getElementById('delivery-update-status').value = req.deliveryStatus || 'pending';
  document.getElementById('delivery-update-eta').value = req.eta || '';
  openModal('modal-delivery-update');
}

function confirmDeliveryUpdate() {
  const id = parseInt(document.getElementById('delivery-update-id').value);
  const req = db.requests.find(r => r.id === id);
  if (!req) return;
  const newStatus = document.getElementById('delivery-update-status').value;
  const newEta    = document.getElementById('delivery-update-eta').value.trim();
  req.deliveryStatus = newStatus;
  req.eta = newEta;
  if (!req.replies) req.replies = [];
  const statusMessages = {
    'pending':    '⏳ Your delivery is now queued and pending dispatch.',
    'in-transit': '🚛 Your item is on its way — currently in transit! ETA: ' + (newEta || 'to be confirmed'),
    'delivered':  '📦 Your item has been delivered! Please confirm receipt by replying below.'
  };
  req.replies.push({ from:currentUser.name, role:currentUser.displayRole+' (Delivery Update)', msg:statusMessages[newStatus]||`Status updated to: ${newStatus}`, time:new Date().toLocaleString(), isSystem:true });
  addLog('delivery-update', req.module, req.item, undefined, currentUser.name, `Status → ${newStatus}`);
  saveData(); closeModal('modal-delivery-update'); renderDelivery(); renderRequests();
  toast('Delivery status updated ✓', 'green');
}

// ── APPROVE / REJECT ──
function approveRequest(reqId) {
  const req = db.requests.find(r => r.id === reqId);
  if (!req) return;
  const item = db[req.module].find(i => i.id === req.itemId);
  if (!item) return;
  if (req.qty > item.qty) { toast(`Not enough stock! Only ${item.qty} available`,'red'); return; }
  finalApprove(reqId);
}
function finalApprove(reqId) {
  const req  = db.requests.find(r => r.id === reqId);
  if (!req) return;
  const item = db[req.module].find(i => i.id === req.itemId);
  item.qty -= req.qty;
  req.status = 'approved';
  if (!req.replies) req.replies = [];
  req.replies.push({ from:currentUser.name, role:currentUser.displayRole, msg:'Your request has been approved. ✅', time:new Date().toLocaleString() });
  if (req.delivery === 'delivery') req.deliveryStatus = 'pending';
  addLog('approved', req.module, req.item, -req.qty, currentUser.name, `Approved for ${req.teacherName||req.teacher}`);
  saveData(); renderRequests(); renderDashboard(); renderDelivery();
  toast(`Request approved ✓`, 'green');
  if (req.delivery === 'delivery') showNotif(`🚚 New delivery reserved: ${req.item} × ${req.qty} to Room ${req.classroom||'?'}`);
}
function approveHighQty() { const id=parseInt(document.getElementById('high-qty-reqid').value); closeModal('modal-high-qty'); finalApprove(id); }
function rejectHighQty()  { const id=parseInt(document.getElementById('high-qty-reqid').value); closeModal('modal-high-qty'); rejectRequest(id); }

function autoApproveIfBasic(req) {
  const item = db[req.module].find(i => i.id === req.itemId);
  if (!item) return false;
  // Basic items always auto-approved — delivery option preserved as chosen
  if (isBasicItem(req.item) && req.qty <= item.qty) {
    req.status = 'approved';
    item.qty -= req.qty;
    if (req.delivery === 'delivery') req.deliveryStatus = 'pending';
    if (!req.replies) req.replies = [];
    req.replies.push({ from:'System', role:'Auto-Approval', msg:'✅ Auto-approved! Basic supply item.', time:new Date().toLocaleString() });
    addLog('approved', req.module, req.item, -req.qty, 'Auto', 'Auto-approved basic item');
    return true;
  }
  return false;
}

function rejectRequest(reqId) {
  const req = db.requests.find(r => r.id === reqId);
  if (!req) return;
  req.status = 'rejected';
  if (!req.replies) req.replies = [];
  req.replies.push({ from:currentUser.name, role:currentUser.displayRole, msg:'Your request has been rejected.', time:new Date().toLocaleString() });
  addLog('rejected', req.module, req.item, 0, currentUser.name, `Rejected for ${req.teacherName||req.teacher}`);
  saveData(); renderRequests(); renderDashboard();
  toast('Request rejected', 'red');
}

// ── REPLY & RECEIPT ──
function openReplyModal(reqId) {
  const req = db.requests.find(r => r.id === reqId);
  if (!req) return;
  document.getElementById('reply-req-id').value = reqId;
  document.getElementById('reply-modal-sub').textContent = `${req.item} × ${req.qty} — by ${req.teacherName||req.teacher}`;
  document.getElementById('reply-text').value = '';
  renderReplyThread(req);
  openModal('modal-reply');
}

function renderReplyThread(req) {
  const thread  = document.getElementById('reply-thread');
  const replies = req.replies || [];
  if (!replies.length) { thread.innerHTML = '<div style="text-align:center;color:var(--text3);padding:14px;font-size:12px">No messages yet.</div>'; return; }
  thread.innerHTML = replies.map(r => {
    let cls = 'user-msg';
    if (r.isSystem || r.isReceipt) cls = 'delivery-msg';
    else if (['Administrator','HoF','Provider','Auto-Approval'].some(k => r.role && r.role.includes(k)) || r.from === 'System') cls = 'admin-msg';
    return `<div class="reply-msg ${cls}"><div class="reply-meta">${r.role||r.from} · ${r.time}</div><div>${r.msg}</div></div>`;
  }).join('');
  // Confirm receipt button for teachers on delivered items
  const isDelivered    = req.deliveryStatus === 'delivered';
  const alreadyConfirmed = (req.replies||[]).some(r => r.isReceipt);
  if (isTeacher() && isDelivered && !alreadyConfirmed) {
    thread.innerHTML += `<div style="margin-top:10px;text-align:center"><button class="btn-confirm green" style="font-size:12px;padding:8px 18px" onclick="confirmReceipt(${req.id})">✅ Confirm I received this item</button></div>`;
  }
  thread.scrollTop = thread.scrollHeight;
}

function confirmReceipt(reqId) {
  const req = db.requests.find(r => r.id === reqId);
  if (!req) return;
  if (!req.replies) req.replies = [];
  req.replies.push({ from:currentUser.name, role:currentUser.displayRole, msg:`✅ Confirmed received by ${currentUser.name}. Item has been received successfully.`, time:new Date().toLocaleString(), isReceipt:true });
  addLog('confirmed', req.module, req.item, undefined, currentUser.name, 'Teacher confirmed receipt');
  saveData();
  renderReplyThread(req); renderRequests(); renderDelivery();
  toast('Receipt confirmed ✓', 'green');
  showNotif(`✅ ${currentUser.name} confirmed receipt of ${req.item} × ${req.qty}`);
}

function submitReply() {
  const reqId = parseInt(document.getElementById('reply-req-id').value);
  const msg   = document.getElementById('reply-text').value.trim();
  if (!msg) { toast('Please type a message','amber'); return; }
  const req = db.requests.find(r => r.id === reqId);
  if (!req) return;
  if (!req.replies) req.replies = [];
  req.replies.push({ from:currentUser.name, role:currentUser.displayRole, msg, time:new Date().toLocaleString() });
  saveData(); document.getElementById('reply-text').value = '';
  renderReplyThread(req); renderRequests();
  toast('Reply sent ✓', 'green');
}

// ── PRIORITY ──
function selectPriority(p) {
  selectedPriority = p;
  document.querySelectorAll('.p-cell').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.p-cell').forEach(c => { if (c.getAttribute('onclick') === `selectPriority('${p}')`) c.classList.add('selected'); });
  updatePriorityDisplay();
}
function selectDay(d) {
  selectedDay = selectedDay === d ? '' : d;
  document.querySelectorAll('.day-cell').forEach(c => c.classList.toggle('selected', c.getAttribute('onclick') === `selectDay('${d}')` && selectedDay === d));
  updatePriorityDisplay();
}
function updatePriorityDisplay() {
  const el = document.getElementById('priority-display');
  if (selectedPriority === 'NOW') { el.textContent = '🚨 Bring it right now'; return; }
  let txt = '';
  if (selectedDay && selectedPriority) txt = `📅 ${selectedDay} — ${selectedPriority}`;
  else if (selectedDay)      txt = `📅 ${selectedDay}`;
  else if (selectedPriority) txt = selectedPriority;
  el.textContent = txt;
}
function getPriorityLabel() {
  if (selectedPriority === 'NOW') return 'NOW';
  if (selectedDay && selectedPriority) return `${selectedDay} ${selectedPriority}`;
  return selectedPriority || selectedDay || '';
}

// ── ORDER MODAL ──
function openOrderModal(module) {
  selectedPriority = ''; selectedDay = '';
  document.querySelectorAll('.p-cell').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.day-cell').forEach(c => c.classList.remove('selected'));
  document.getElementById('priority-display').textContent = '';
  if (module) document.getElementById('order-module').value = module;
  populateOrderItems();
  ['order-qty','order-note'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('order-teacher-name').value = currentUser.name;
  document.getElementById('order-classroom').value = '';
  document.getElementById('order-delivery').value = 'pickup';
  openModal('modal-order');
}
function openOrderItemModal(module, id) { openOrderModal(module); document.getElementById('order-item').value = id; }
function populateOrderItems() {
  const mod = document.getElementById('order-module').value;
  const sel = document.getElementById('order-item');
  sel.innerHTML = db[mod].map(i => `<option value="${i.id}">${i.name}</option>`).join('');
}
function confirmOrder() {
  const mod      = document.getElementById('order-module').value;
  const id       = parseInt(document.getElementById('order-item').value);
  const qty      = parseInt(document.getElementById('order-qty').value);
  const note     = document.getElementById('order-note').value.trim();
  const teacherName = document.getElementById('order-teacher-name').value.trim() || currentUser.name;
  const classroom = document.getElementById('order-classroom').value;
  const delivery  = document.getElementById('order-delivery').value;
  const priority  = getPriorityLabel();
  if (!qty || qty < 1) { toast('Enter a valid quantity','amber'); return; }
  const item = db[mod].find(i => i.id === id);
  if (!item) return;
  if (qty > item.qty) { toast('Not enough stock for this item. Please contact admin.','amber'); return; }
  const req = {
    id:Date.now(), date:new Date().toLocaleString(),
    teacher:currentUser.username, teacherName, classroom,
    module:mod, itemId:id, item:item.name, qty, note, delivery, priority,
    status:'pending', deliveryStatus:delivery==='delivery'?'pending':null, eta:'', replies:[]
  };
  db.requests.push(req);
  addLog('request', mod, item.name, qty, currentUser.name, note || 'Request submitted');
  const wasAuto = autoApproveIfBasic(req);
  saveData(); closeModal('modal-order');
  renderRequests(); renderDashboard(); renderDelivery();
  if (!wasAuto) showNotif(`📋 New request: ${item.name} × ${qty} by ${teacherName}`);
  toast(wasAuto ? 'Auto-approved ✓ (basic item)' : 'Request submitted — awaiting approval', wasAuto ? 'green' : 'blue');
}

// ── RESTOCK ──
function openRestockItem(module, id) {
  const item = db[module].find(i => i.id === id);
  if (!item) return;
  document.getElementById('restock-id').value = id;
  document.getElementById('restock-module').value = module;
  document.getElementById('restock-item-name').value = item.name;
  document.getElementById('restock-current').value = item.qty;
  ['restock-qty','restock-supplier','restock-note'].forEach(x => document.getElementById(x).value = '');
  openModal('modal-restock');
}
function openRestockModal(module) { document.getElementById('rp-module').value = module||'stationery'; populateRestockPick(); openModal('modal-restock-pick'); }
function populateRestockPick() {
  const mod = document.getElementById('rp-module').value;
  document.getElementById('rp-item').innerHTML = db[mod].map(i => `<option value="${i.id}">${i.name} (${i.qty} in stock)</option>`).join('');
}
function proceedRestock() { const mod=document.getElementById('rp-module').value; const id=parseInt(document.getElementById('rp-item').value); closeModal('modal-restock-pick'); openRestockItem(mod,id); }
function confirmRestock() {
  const id  = parseInt(document.getElementById('restock-id').value);
  const mod = document.getElementById('restock-module').value;
  const qty = parseInt(document.getElementById('restock-qty').value);
  if (!qty || qty < 1) { toast('Enter a valid quantity','amber'); return; }
  const item = db[mod].find(i => i.id === id);
  if (!item) return;
  item.qty += qty;
  const note = [document.getElementById('restock-supplier').value, document.getElementById('restock-note').value].filter(Boolean).join(' — ');
  addLog('restock', mod, item.name, qty, currentUser.name, note||'Stock replenished');
  saveData(); closeModal('modal-restock'); renderTable(mod); renderModuleChart(mod); renderDashboard();
  toast(`+${qty} added to ${item.name} ✓`, 'green');
}

// ── ADD / EDIT / DELETE ──
let currentAddModule = null;
function openAddModal(module) {
  currentAddModule = module;
  document.getElementById('modal-add-sub').textContent = 'Add a new item to ' + module;
  ['add-name','add-qty','add-min','add-loc'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('add-cat').value = ''; document.getElementById('add-size').value = '';
  document.getElementById('add-size-wrapper').style.display = module === 'books' ? '' : 'none';
  openModal('modal-add');
}
function confirmAdd() {
  const name = document.getElementById('add-name').value.trim();
  const cat  = document.getElementById('add-cat').value.trim();
  const qty  = parseInt(document.getElementById('add-qty').value) || 0;
  const min  = parseInt(document.getElementById('add-min').value) || 5;
  const loc  = document.getElementById('add-loc').value.trim();
  const size = document.getElementById('add-size').value;
  if (!name) { toast('Please enter an item name','amber'); return; }
  const item = { id:db.nextId[currentAddModule]++, name, cat:cat||'Other', qty, min, loc:loc||'Storage' };
  if (currentAddModule === 'books') item.size = size || 'A4';
  db[currentAddModule].push(item);
  addLog('added', currentAddModule, name, qty, currentUser.name, 'New item added');
  saveData(); closeModal('modal-add'); renderTable(currentAddModule); renderModuleChart(currentAddModule); renderDashboard();
  toast('Item added ✓', 'green');
}
function openEditModal(module, id) {
  const item = db[module].find(i => i.id === id);
  if (!item) return;
  document.getElementById('edit-id').value = id; document.getElementById('edit-module').value = module;
  document.getElementById('edit-name').value = item.name; document.getElementById('edit-cat').value = item.cat;
  document.getElementById('edit-min').value = item.min;   document.getElementById('edit-loc').value = item.loc;
  document.getElementById('edit-size-wrapper').style.display = module === 'books' ? '' : 'none';
  if (module === 'books') document.getElementById('edit-size').value = item.size || '';
  openModal('modal-edit');
}
function confirmEdit() {
  const id  = parseInt(document.getElementById('edit-id').value);
  const mod = document.getElementById('edit-module').value;
  const item = db[mod].find(i => i.id === id);
  if (!item) return;
  item.name = document.getElementById('edit-name').value.trim() || item.name;
  item.cat  = document.getElementById('edit-cat').value.trim()  || item.cat;
  item.min  = parseInt(document.getElementById('edit-min').value) || item.min;
  item.loc  = document.getElementById('edit-loc').value.trim()  || item.loc;
  if (mod === 'books') item.size = document.getElementById('edit-size').value || item.size;
  addLog('edited', mod, item.name, undefined, currentUser.name, 'Item updated');
  saveData(); closeModal('modal-edit'); renderTable(mod); renderModuleChart(mod); renderDashboard();
  toast('Item updated ✓', 'green');
}
function deleteItem(module, id) {
  const item = db[module].find(i => i.id === id);
  if (!item || !confirm(`Delete "${item.name}"?`)) return;
  db[module] = db[module].filter(i => i.id !== id);
  addLog('deleted', module, item.name, undefined, currentUser.name, 'Item removed');
  saveData(); renderTable(module); renderModuleChart(module); renderDashboard();
  toast('Item deleted', 'red');
}

// ── LOG ──
function renderLog() {
  const body = document.getElementById('log-body');
  const logs = [...db.log].reverse();
  if (!logs.length) { body.innerHTML='<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📜</div>No activity recorded yet</div></td></tr>'; return; }
  body.innerHTML = logs.map(l => `
    <tr>
      <td style="font-size:11px;color:var(--text2);white-space:nowrap">${l.time}</td>
      <td><span class="badge ${actionBadge(l.action)}">${l.action}</span></td>
      <td><span class="badge badge-blue">${l.module}</span></td>
      <td style="font-weight:700">${l.item}</td>
      <td>${l.qty !== undefined ? (l.qty > 0 ? '+'+l.qty : l.qty) : '—'}</td>
      <td style="color:var(--text2)">${l.by}</td>
      <td style="color:var(--text2);font-size:11px">${l.note||'—'}</td>
    </tr>`).join('');
  setTimeout(() => renderLogCharts(), 50);
}
function renderLogCharts() {
  ['chart-log-actions','chart-log-modules'].forEach(id => { if (charts[id]) { charts[id].destroy(); delete charts[id]; }});
  const actions = {}, modules = {};
  db.log.forEach(l => { actions[l.action]=(actions[l.action]||0)+1; modules[l.module]=(modules[l.module]||0)+1; });
  const c1 = document.getElementById('chart-log-actions');
  if (c1) charts['chart-log-actions'] = new Chart(c1.getContext('2d'), {type:'doughnut',data:{labels:Object.keys(actions),datasets:[{data:Object.values(actions),backgroundColor:['rgba(26,86,219,0.8)','rgba(14,159,110,0.8)','rgba(194,120,3,0.8)','rgba(224,36,36,0.8)','rgba(126,58,242,0.8)','rgba(6,148,162,0.8)'],borderWidth:2,borderColor:'#fff'}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{font:{size:10}}}}}});
  const c2 = document.getElementById('chart-log-modules');
  if (c2) charts['chart-log-modules'] = new Chart(c2.getContext('2d'), {type:'bar',data:{labels:Object.keys(modules),datasets:[{label:'Events',data:Object.values(modules),backgroundColor:'rgba(26,86,219,0.7)',borderRadius:4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}});
}

// ── CALENDAR ──
function renderCalendar() {
  const now = new Date();
  const title = document.getElementById('cal-title');
  if (title) title.textContent = new Date(calYear,calMonth).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  const grid = document.getElementById('cal-grid');
  if (!grid) return;
  const firstDay    = new Date(calYear,calMonth,1).getDay();
  const daysInMonth = new Date(calYear,calMonth+1,0).getDate();
  const activityDays = {};
  db.log.forEach(l => { try { const d=new Date(l.time); if(d.getFullYear()===calYear&&d.getMonth()===calMonth){const k=d.getDate();activityDays[k]=(activityDays[k]||0)+1;} }catch(e){} });
  let html = '';
  for (let i = 0; i < firstDay; i++) html += '<div class="cal-day"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d===now.getDate()&&calMonth===now.getMonth()&&calYear===now.getFullYear();
    const hasAct  = activityDays[d];
    const cls = [isToday?'today':'',hasAct?'has-activity':''].filter(Boolean).join(' ');
    html += `<div class="cal-day ${cls}" onclick="showCalDay(${d})">${d}${hasAct&&!isToday?`<div class="cal-dot"></div>`:''}</div>`;
  }
  grid.innerHTML = html;
}
function showCalDay(day) {
  const logs = db.log.filter(l => { try { const d=new Date(l.time); return d.getDate()===day&&d.getMonth()===calMonth&&d.getFullYear()===calYear; }catch(e){return false;} });
  const el = document.getElementById('cal-log-detail');
  if (!el) return;
  if (!logs.length) { el.textContent = `No activity on ${day}/${calMonth+1}/${calYear}`; return; }
  el.innerHTML = `<strong>${logs.length} events on ${day}/${calMonth+1}/${calYear}:</strong><br>` + logs.map(l => `<span style="color:var(--accent)">${l.action}</span> — ${l.item} by ${l.by}`).join('<br>');
}
function calPrev() { calMonth--; if (calMonth < 0) { calMonth=11; calYear--; } renderCalendar(); }
function calNext() { calMonth++; if (calMonth > 11) { calMonth=0; calYear++; } renderCalendar(); }

// ── FILTERS ──
function filterTable(module, val) { filterSearch[module] = val; renderTable(module); }
function filterTableCat(module, val) { filterCat[module] = val; renderTable(module); }
function filterBookSize(val) { filterBookSizeVal = val; renderTable('books'); }
function filterRequests(val) { filterReqStatus = val; renderRequests(); }
function filterDelivery(val) { filterDeliveryStatus = val; renderDelivery(); }

// ── MODALS ──
function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.modal-overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) o.classList.remove('open'); }));
document.getElementById('login-password').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });

// ── LOG / TOAST ──
function addLog(action, module, item, qty, by, note) {
  db.log.push({ time:new Date().toLocaleString(), action, module, item, qty, by, note });
  if (db.log.length > 300) db.log = db.log.slice(-300);
}
function actionBadge(action) {
  if (action==='restock'||action==='approved'||action==='confirmed') return 'badge-green';
  if (action==='order'||action==='request')   return 'badge-blue';
  if (action==='rejected')                    return 'badge-red';
  if (action==='added')                       return 'badge-teal';
  if (action==='deleted')                     return 'badge-red';
  if (action==='edited')                      return 'badge-orange';
  if (action==='delivery-update')             return 'badge-teal';
  return 'badge-purple';
}
function toast(msg, type='green') {
  const el = document.getElementById('toast');
  const colors = { green:'var(--green)', amber:'var(--amber)', red:'var(--red)', blue:'var(--accent)' };
  el.textContent = msg;
  el.style.borderColor = colors[type] || colors.green;
  el.style.color = colors[type] || colors.green;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3000);
}
