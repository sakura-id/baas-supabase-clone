/* Sally BaaS — engine simulasi lokal (localStorage) + UI dashboard.
   Semua fitur berjalan di browser: tabel, auth, storage, SQL, realtime,
   fungsi, RPC, kebijakan, migrasi, backup, tim, billing. Bukan server sungguhan. */
const LS = 'sally_baas_v1';
function simpleHash(s) { let h = 0; for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; } return 'simple-' + (h >>> 0).toString(16); }
async function sha256Hex(s) {
  try {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return 'sha256-' + Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) { /* jatuh ke hash sederhana */ }
  return simpleHash(s);
}
async function hashPassword(p) { return sha256Hex(p); }
function seed() {
  return {
    project: { name: 'my-awesome-app', url: 'https://my-awesome-app.sallybaas.app', region: 'Singapore (ap-southeast-1)', plan: 'PRO', anon: 'sally-demo-anon-eyJhbGciOiJIUzI1NiJ9.my-awesome-app.anon', service: 'sally-demo-service-eyJhbGciOiJIUzI1NiJ9.my-awesome-app.service' },
    tables: {
      profiles: { columns: [{ name: 'id', type: 'integer' }, { name: 'name', type: 'text' }, { name: 'email', type: 'text' }, { name: 'role', type: 'text' }], rows: [
        { id: 1, name: 'Rida', email: 'rida@contoh.com', role: 'admin' },
        { id: 2, name: 'Sally', email: 'sally@contoh.com', role: 'editor' },
        { id: 3, name: 'Budi', email: 'budi@contoh.com', role: 'user' } ] },
      posts: { columns: [{ name: 'id', type: 'integer' }, { name: 'title', type: 'text' }, { name: 'author', type: 'text' }, { name: 'likes', type: 'integer' }], rows: [
        { id: 1, title: 'Halo Sally BaaS', author: 'Rida', likes: 42 },
        { id: 2, title: 'Realtime itu seru', author: 'Sally', likes: 18 } ] },
      products: { columns: [{ name: 'id', type: 'integer' }, { name: 'name', type: 'text' }, { name: 'price', type: 'integer' }, { name: 'stock', type: 'integer' }], rows: [
        { id: 1, name: 'Kopi Gayo 250g', price: 85000, stock: 120 },
        { id: 2, name: 'Tas Kulit', price: 450000, stock: 15 } ] }
    },
    users: [
      { id: 1, name: 'Rida', email: 'rida@contoh.com', provider: 'email', confirmed: true, created: '2026-12-01', passHash: simpleHash('sally123'), hashAlgo: 'simple' },
      { id: 2, name: 'Sally', email: 'sally@contoh.com', provider: 'email', confirmed: true, created: '2026-12-03', passHash: simpleHash('sally123'), hashAlgo: 'simple' },
      { id: 3, name: 'Budi', email: 'budi@contoh.com', provider: 'email', confirmed: false, created: '2026-12-06', passHash: simpleHash('sally123'), hashAlgo: 'simple' } ],
    session: null,
    buckets: [ { name: 'avatars', public: true }, { name: 'uploads', public: false } ],
    files: [ { name: 'avatar-rida.png', bucket: 'avatars', size: '48 KB', sizeBytes: 49152, type: 'image/png', data: null, created: '2026-12-05' } ],
    channels: [ { name: 'room-1', subs: 3 }, { name: 'posts-changes', subs: 12 } ],
    presence: [ { name: 'Rida', status: 'online' }, { name: 'Sally', status: 'online' } ],
    functions: [
      { id: 1, name: 'hello-world', slug: 'hello-world', code: "return { hello: args.name || 'dunia' };", runs: 12, lastRun: '2026-12-07 10:00' },
      { id: 2, name: 'send-welcome-email', slug: 'send-welcome-email', code: "return { sent: true, to: args.email };", runs: 5, lastRun: '2026-12-06 09:30' },
      { id: 3, name: 'calc-discount', slug: 'calc-discount', code: "return { total: (args.price || 0) * 0.9 };", runs: 8, lastRun: '2026-12-07 08:15' } ],
    fnLogs: [],
    rpcDefs: [
      { name: 'get_user_count', desc: 'Hitung jumlah user terdaftar', args: '{}' },
      { name: 'get_total_stock_value', desc: 'Total nilai stok (harga x stok) semua produk', args: '{}' },
      { name: 'search_profiles', desc: 'Cari profil berdasarkan nama/email', args: '{"query":"Rida"}' },
      { name: 'get_table_stats', desc: 'Statistik satu tabel: jumlah baris dan kolom', args: '{"table":"profiles"}' } ],
    policies: [
      { id: 1, name: 'profiles dibaca semua', table: 'profiles', action: 'SELECT', role: 'anon', enabled: true },
      { id: 2, name: 'hanya admin ubah profiles', table: 'profiles', action: 'UPDATE', role: 'admin', enabled: true },
      { id: 3, name: 'user terdaftar tambah posts', table: 'posts', action: 'INSERT', role: 'authenticated', enabled: false } ],
    migrations: [
      { id: 1, name: 'buat tabel profiles', sql: 'CREATE TABLE profiles (id integer, name text, email text, role text);', applied: true, created: '2026-12-01' },
      { id: 2, name: 'tambah kolom likes ke posts', sql: 'ALTER TABLE posts ADD COLUMN likes integer;', applied: true, created: '2026-12-03' },
      { id: 3, name: 'tambah kolom avatar ke profiles', sql: 'ALTER TABLE profiles ADD COLUMN avatar text;', applied: false, created: '2026-12-07' } ],
    backups: [],
    team: [
      { id: 1, name: 'Rida', email: 'rida@contoh.com', role: 'owner', status: 'aktif' },
      { id: 2, name: 'Sally', email: 'sally@contoh.com', role: 'editor', status: 'aktif' },
      { id: 3, name: 'Budi', email: 'budi@contoh.com', role: 'viewer', status: 'diundang' } ],
    logs: [], sqlHistory: [], totalReq: 12840
  };
}
let db;
try { db = JSON.parse(localStorage.getItem(LS)) || seed(); } catch (e) { db = seed(); }
(function normalize() {
  const fresh = seed();
  Object.keys(fresh).forEach(k => { if (db[k] === undefined || db[k] === null) db[k] = fresh[k]; });
  if (!db.project) db.project = fresh.project;
  Object.values(db.tables || {}).forEach(t => {
    if (t.columns && t.columns.length && typeof t.columns[0] === 'string') {
      t.columns = t.columns.map(n => ({ name: n, type: n === 'id' || n === 'likes' || n === 'price' || n === 'stock' ? 'integer' : 'text' }));
    }
  });
  db.users.forEach(u => { if (!u.passHash) { u.passHash = simpleHash('sally123'); u.hashAlgo = 'simple'; } });
})();
const save = () => { try { localStorage.setItem(LS, JSON.stringify(db)); } catch (e) { toast('Penyimpanan browser penuh — hapus file besar dulu'); } };
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function toast(m) { const t = $('toast'); if (!t) return; t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2600); }
function log(type, msg) { db.logs.unshift({ t: new Date().toLocaleTimeString('id-ID'), type, msg }); db.logs = db.logs.slice(0, 200); save(); renderLogs(); renderLiveLog(); }
function addReq(n) { db.totalReq = (db.totalReq || 0) + (n || 1); save(); updateStats(); }
function colNames(t) { return t.columns.map(c => c.name); }
function colType(t, name) { const c = t.columns.find(x => x.name === name); return c ? c.type : 'text'; }
function parseVal(v) { v = String(v).trim(); if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) return v.slice(1, -1); if (v === 'true') return true; if (v === 'false') return false; if (v !== '' && !isNaN(+v)) return +v; return v; }
function splitVals(s) { const out = []; let cur = '', q = null; for (const ch of s) { if (q) { cur += ch; if (ch === q) q = null; } else if (ch === "'" || ch === '"') { q = ch; cur += ch; } else if (ch === ',') { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim() !== '') out.push(cur.trim()); return out; }
function download(name, content, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: type || 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

/* ---------- Navigasi ---------- */
const titles = {
  overview: ['Overview', 'Pantau kesehatan project kamu secara real-time.'],
  tables: ['Table Editor', 'Lihat, tambah, edit, dan hapus baris di tabel kamu.'],
  schema: ['Database / Schema', 'Daftar tabel, kolom, dan tipe datanya.'],
  auth: ['Authentication', 'Kelola user, provider, konfirmasi email, dan login simulasi.'],
  storage: ['Storage', 'Bucket dan file — upload, unduh, hapus.'],
  sql: ['SQL Editor', 'Jalankan query SQL langsung ke database simulasi.'],
  realtime: ['Realtime', 'Channel, presence, dan broadcast — simulasi lokal.'],
  functions: ['Edge Functions', 'Buat, edit, dan jalankan fungsi (simulasi lokal).'],
  rpc: ['RPC Explorer', 'Panggil fungsi RPC dengan argumen JSON.'],
  policies: ['Policies / RLS', 'Kebijakan akses per tabel (simulasi).'],
  migrations: ['Migrations', 'Riwayat perubahan skema database.'],
  api: ['API Docs & Keys', 'URL project, API key, dan contoh kode.'],
  logs: ['Logs', 'Semua request dan event tercatat di sini.'],
  backups: ['Backups', 'Export, import, dan reset data demo.'],
  team: ['Team & Roles', 'Undang anggota dan atur perannya.'],
  billing: ['Billing & Usage', 'Penggunaan database, storage, dan API.'],
  settings: ['Settings', 'Nama project, region, dan zona berbahaya.']
};
function showPage(p) {
  document.querySelectorAll('.page').forEach(e => e.classList.remove('active'));
  const el = $('page-' + p); if (el) el.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === p));
  if (titles[p]) { $('pageTitle').textContent = titles[p][0]; $('pageSub').textContent = titles[p][1]; }
  if (p === 'tables') renderTable();
  if (p === 'schema') renderSchema();
  if (p === 'auth') { renderAuth(); renderSession(); }
  if (p === 'storage') renderStorage();
  if (p === 'functions') renderFunctions();
  if (p === 'rpc') renderRpc();
  if (p === 'policies') renderPolicies();
  if (p === 'migrations') renderMigrations();
  if (p === 'api') renderApi();
  if (p === 'realtime') renderRealtime();
  if (p === 'logs') renderLogs();
  if (p === 'backups') renderBackups();
  if (p === 'team') renderTeam();
  if (p === 'billing') renderBilling();
  if (p === 'overview') updateStats();
  closeSidebar();
  log('GET', 'Buka halaman ' + p);
}
function toggleSidebar() { $('sidebar').classList.toggle('open'); $('sidebarOverlay').classList.toggle('show', $('sidebar').classList.contains('open')); }
function closeSidebar() { const s = $('sidebar'); if (s) s.classList.remove('open'); const o = $('sidebarOverlay'); if (o) o.classList.remove('show'); }

/* ---------- Overview + grafik real-time ---------- */
let chartData = Array.from({ length: 60 }, () => ({ get: 20 + Math.random() * 40, post: 5 + Math.random() * 15, rt: 2 + Math.random() * 8, err: Math.random() < .1 ? 2 : 0 }));
let reqSec = 0;
function drawChart() {
  const c = $('trafficChart'); if (!c || !c.offsetWidth) return;
  const ctx = c.getContext('2d'); const W = c.width = c.offsetWidth * 2, H = c.height = 360;
  ctx.clearRect(0, 0, W, H); ctx.strokeStyle = '#222';
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, H * i / 5); ctx.lineTo(W, H * i / 5); ctx.stroke(); }
  [['get', '#3ecf8e'], ['post', '#3b82f6'], ['rt', '#f59e0b'], ['err', '#ef4444']].forEach(([k, col]) => {
    ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = 3;
    chartData.forEach((d, i) => { const x = i / (chartData.length - 1) * W, y = H - (d[k] / 80) * H; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
  });
}
function tick() {
  const d = { get: 20 + Math.random() * 50, post: 5 + Math.random() * 20, rt: 2 + Math.random() * 10, err: Math.random() < .08 ? 3 : 0 };
  chartData.push(d); chartData.shift(); reqSec = Math.round(d.get + d.post + d.rt);
  const r = $('reqPerSec'); if (r) r.textContent = reqSec;
  db.totalReq = (db.totalReq || 0) + reqSec; save(); updateStats(); drawChart();
  const methods = ['GET', 'POST', 'GET', 'GET', 'POST']; const m = methods[Math.floor(Math.random() * methods.length)];
  const paths = ['/rest/v1/profiles', '/rest/v1/posts', '/auth/v1/token', '/storage/v1/object/avatars', '/realtime/v1/websocket'];
  const p = paths[Math.floor(Math.random() * paths.length)];
  const line = '<div class="log-line"><span class="m-' + (m === 'GET' ? 'get' : 'post') + '">' + m + '</span> ' + p + ' <span style="color:#6b7280">' + Math.round(20 + Math.random() * 180) + 'ms • ' + new Date().toLocaleTimeString('id-ID') + '</span></div>';
  const el = $('liveLog'); if (el) { el.insertAdjacentHTML('afterbegin', line); while (el.children.length > 30) el.lastChild.remove(); }
  if (Math.random() < .3) log(m, m + ' ' + p + ' — 200 OK');
}
setInterval(tick, 1000);
function resetChart() { chartData = Array.from({ length: 60 }, () => ({ get: 20 + Math.random() * 40, post: 5 + Math.random() * 15, rt: 2 + Math.random() * 8, err: 0 })); drawChart(); }
function simulateTraffic() { for (let i = 0; i < 5; i++) tick(); toast('Trafik simulasi ditambahkan ⚡'); log('POST', 'Simulasi trafik manual — 5 burst'); }
function totalRows() { return Object.values(db.tables).reduce((a, t) => a + t.rows.length, 0); }
function storageBytes() { return db.files.reduce((a, f) => a + (f.sizeBytes || 0), 0); }
function fmtKB(b) { if (b >= 1048576) return (b / 1048576).toFixed(2) + ' MB'; if (b >= 1024) return (b / 1024).toFixed(1) + ' KB'; return b + ' B'; }
function updateStats() {
  const rows = totalRows();
  $('statReq').textContent = (db.totalReq || 0).toLocaleString('id-ID');
  $('statRows').textContent = rows + ' baris total'; $('statDb').textContent = fmtKB(JSON.stringify(db.tables).length);
  $('statUsers').textContent = db.users.length; $('authCount').textContent = db.users.length;
  $('statStorage').textContent = fmtKB(storageBytes()); $('statFiles').textContent = db.files.length + ' file';
  $('statNewUsers').textContent = '+' + db.users.filter(u => u.created >= '2026-12-01').length + ' minggu ini';
  $('usagePct').textContent = Math.min(98, Math.round(rows / 5)) + '%'; $('usageFill').style.width = Math.min(98, rows / 5) + '%';
  $('overviewTables').innerHTML = Object.entries(db.tables).map(([n, t]) => '<div class="table-row"><span>🗄️ <b>' + esc(n) + '</b> <small style="color:#9ca3af">' + esc(colNames(t).join(', ')) + '</small></span><span>' + t.rows.length + ' baris</span></div>').join('') || '<p class="hint">Belum ada tabel.</p>';
  $('overviewFuncs').innerHTML = db.functions.map(f => '<div class="table-row"><span>⚡ <b>' + esc(f.name) + '</b></span><span>' + f.runs + 'x dijalankan</span></div>').join('') +
    db.migrations.map(m => '<div class="table-row"><span>🧭 <b>' + esc(m.name) + '</b></span><span class="badge ' + (m.applied ? 'badge-green' : 'badge-amber') + '">' + (m.applied ? 'applied' : 'pending') + '</span></div>').join('');
  const fc = $('fnCount'); if (fc) fc.textContent = db.functions.length;
  const fc2 = $('fnCount2'); if (fc2) fc2.textContent = db.functions.length + ' fungsi';
}
function renderLiveLog() { /* diisi oleh tick() */ }
function clearLogs() { const el = $('liveLog'); if (el) el.innerHTML = ''; toast('Log dibersihkan'); }

/* ---------- Table Editor + Schema ---------- */
let currentTable = 'profiles', editingId = null;
function renderTable() {
  const names = Object.keys(db.tables);
  if (!names.length) { $('tableSelect').innerHTML = ''; $('dataTable').querySelector('thead').innerHTML = ''; $('dataTable').querySelector('tbody').innerHTML = '<tr><td>Belum ada tabel. Buat tabel baru di halaman Schema.</td></tr>'; $('rowForm').innerHTML = ''; return; }
  if (!db.tables[currentTable]) currentTable = names[0];
  const sel = $('tableSelect'); sel.innerHTML = names.map(n => '<option ' + (n === currentTable ? 'selected' : '') + '>' + esc(n) + '</option>').join(''); currentTable = sel.value;
  const t = db.tables[currentTable];
  $('dataTable').querySelector('thead').innerHTML = '<tr>' + t.columns.map(c => '<th>' + esc(c.name) + ' <small style="color:#6b7280">' + esc(c.type) + '</small></th>').join('') + '<th></th></tr>';
  $('dataTable').querySelector('tbody').innerHTML = t.rows.map(r => '<tr>' + t.columns.map(c => '<td contenteditable onblur="editCell(' + r.id + ',\'' + esc(c.name) + '\',this.textContent)">' + esc(r[c.name]) + '</td>').join('') + '<td><button class="btn btn-sm" onclick="deleteRow(' + r.id + ')">🗑️</button></td></tr>').join('') || '<tr><td colspan="' + (t.columns.length + 1) + '">Belum ada baris.</td></tr>';
  $('rowForm').innerHTML = t.columns.filter(c => c.name !== 'id').map(c => '<label>' + esc(c.name) + ' (' + esc(c.type) + ')<input name="' + esc(c.name) + '" placeholder="' + esc(c.name) + '"></label>').join('') + '<button class="btn btn-green" type="submit">' + (editingId ? 'Simpan Perubahan' : 'Tambah Baris') + '</button>';
  updateStats();
}
function openAddRow() { editingId = null; renderTable(); const inp = $('rowForm').querySelector('input'); if (inp) inp.focus(); }
function editCell(id, col, val) {
  const t = db.tables[currentTable]; const r = t.rows.find(x => x.id === id); if (!r) return;
  r[col] = colType(t, col) === 'integer' && val !== '' && !isNaN(+val) ? +val : val;
  save(); log('POST', 'UPDATE ' + currentTable + ' SET ' + col + ' WHERE id=' + id); toast('Sel diperbarui');
}
function saveRow(e) {
  e.preventDefault(); const t = db.tables[currentTable]; const fd = new FormData(e.target); const obj = {};
  fd.forEach((v, k) => { obj[k] = colType(t, k) === 'integer' && v !== '' && !isNaN(+v) ? +v : v; });
  if (editingId) { Object.assign(t.rows.find(x => x.id === editingId), obj); log('POST', 'UPDATE ' + currentTable + ' id=' + editingId); }
  else { obj.id = Math.max(0, ...t.rows.map(r => r.id)) + 1; t.rows.push(obj); log('POST', 'INSERT INTO ' + currentTable + ' — id ' + obj.id); }
  editingId = null; save(); e.target.reset(); renderTable(); toast('Baris tersimpan ✅');
}
function deleteRow(id) { if (!confirm('Hapus baris id ' + id + '?')) return; db.tables[currentTable].rows = db.tables[currentTable].rows.filter(r => r.id !== id); save(); renderTable(); log('POST', 'DELETE FROM ' + currentTable + ' WHERE id=' + id); toast('Baris dihapus'); }
function addColumn() {
  const c = prompt('Nama kolom baru:'); if (!c) return;
  const ty = prompt('Tipe kolom (integer / text / boolean / date / numeric):', 'text') || 'text';
  db.tables[currentTable].columns.push({ name: c.trim(), type: ty.trim() || 'text' });
  db.tables[currentTable].rows.forEach(r => { r[c.trim()] = ''; });
  save(); renderTable(); toast('Kolom ' + c + ' ditambahkan');
}
function parseColsSpec(spec) {
  return spec.split(',').map(s => s.trim()).filter(Boolean).map(p => {
    const parts = p.split(':'); return { name: parts[0].trim(), type: (parts[1] || 'text').trim() };
  }).filter(c => c.name);
}
function createTable(e) {
  if (e) e.preventDefault();
  const name = $('schemaTableName').value.trim(); const spec = $('schemaTableCols').value.trim();
  if (!name) return toast('Nama tabel wajib diisi');
  if (db.tables[name]) return toast('Tabel ' + name + ' sudah ada');
  let cols = parseColsSpec(spec);
  if (!cols.find(c => c.name === 'id')) cols.unshift({ name: 'id', type: 'integer' });
  db.tables[name] = { columns: cols, rows: [] }; save(); renderSchema(); renderTable();
  log('POST', 'CREATE TABLE ' + name); toast('Tabel ' + name + ' dibuat ✅');
}
function createTablePrompt() {
  const name = prompt('Nama tabel baru:'); if (!name || db.tables[name]) return toast(name ? 'Tabel sudah ada' : 'Batal');
  db.tables[name.trim()] = { columns: [{ name: 'id', type: 'integer' }, { name: 'name', type: 'text' }], rows: [] };
  currentTable = name.trim(); save(); renderTable(); log('POST', 'CREATE TABLE ' + name); toast('Tabel ' + name + ' dibuat ✅');
}
function deleteTable(name) {
  if (!confirm('Hapus tabel ' + name + ' beserta semua barisnya?')) return;
  delete db.tables[name]; if (currentTable === name) currentTable = Object.keys(db.tables)[0] || '';
  save(); renderSchema(); renderTable(); log('POST', 'DROP TABLE ' + name); toast('Tabel ' + name + ' dihapus');
}
function deleteCurrentTable() { if (currentTable) deleteTable(currentTable); }
function renderSchema() {
  const names = Object.keys(db.tables);
  $('schemaCount').textContent = names.length + ' tabel • ' + totalRows() + ' baris';
  $('schemaList').innerHTML = names.map(n => {
    const t = db.tables[n];
    return '<div class="table-row"><span>🗄️ <b>' + esc(n) + '</b><br><small style="color:#9ca3af">' + t.columns.map(c => esc(c.name) + ':' + esc(c.type)).join(', ') + '</small></span><span>' + t.rows.length + ' baris <button class="btn btn-sm" onclick="addSchemaColumn(\'' + esc(n) + '\')">+ Kolom</button> <button class="btn btn-sm" onclick="deleteTable(\'' + esc(n) + '\')">Hapus Tabel</button></span></div>';
  }).join('') || '<p class="hint">Belum ada tabel.</p>';
}
function addSchemaColumn(table) {
  const c = prompt('Nama kolom baru untuk ' + table + ':'); if (!c) return;
  const ty = prompt('Tipe kolom:', 'text') || 'text';
  db.tables[table].columns.push({ name: c.trim(), type: ty.trim() || 'text' });
  db.tables[table].rows.forEach(r => { r[c.trim()] = ''; });
  save(); renderSchema(); renderTable(); toast('Kolom ditambahkan ke ' + table);
}
function deleteSchemaColumn(table, col) {
  if (col === 'id') return toast('Kolom id tidak bisa dihapus');
  if (!confirm('Hapus kolom ' + col + ' dari ' + table + '?')) return;
  db.tables[table].columns = db.tables[table].columns.filter(c => c.name !== col);
  db.tables[table].rows.forEach(r => { delete r[col]; });
  save(); renderSchema(); renderTable(); toast('Kolom ' + col + ' dihapus');
}

/* ---------- Auth ---------- */
function renderSession() {
  const s = db.session;
  const label = s ? 'Login: ' + s.name + ' (' + s.email + ')' : 'Belum login';
  $('sessionLabel').textContent = label;
  $('sessionInfo').textContent = label;
  $('sessionFoot').textContent = label;
}
async function loginUser(e) {
  e.preventDefault();
  const email = $('loginEmail').value.trim().toLowerCase();
  const pass = $('loginPass').value;
  const u = db.users.find(x => x.email.toLowerCase() === email);
  if (!u) { toast('User tidak ditemukan'); log('AUTH', 'Login gagal: ' + email); return; }
  let ok = false;
  if (u.hashAlgo === 'sha256') ok = (await sha256Hex(pass)) === u.passHash;
  else ok = simpleHash(pass) === u.passHash;
  if (!ok) { toast('Password salah'); log('AUTH', 'Login gagal (password): ' + email); return; }
  db.session = { email: u.email, name: u.name }; save(); renderSession();
  log('AUTH', 'Login berhasil: ' + email); toast('Halo, ' + u.name + ' ✅');
}
function logoutUser() { db.session = null; save(); renderSession(); toast('Logout (simulasi)'); log('AUTH', 'Logout'); }
function renderAuth() {
  const q = ($('authSearch').value || '').toLowerCase();
  $('authTable').querySelector('tbody').innerHTML = db.users.filter(u => u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)).map(u =>
    '<tr><td>👤 <b>' + esc(u.name) + '</b></td><td>' + esc(u.email) + '</td><td>' + esc(u.provider) + '</td><td>' + (u.confirmed ? '✅ Ya' : '⏳ Belum') + '</td><td>' + esc(u.created) + '</td><td><button class="btn btn-sm" onclick="toggleConfirm(' + u.id + ')">Toggle</button> <button class="btn btn-sm" onclick="deleteUser(' + u.id + ')">🗑️</button></td></tr>').join('');
  updateStats();
}
function openAddUser() { $('newEmail').focus(); }
async function addUser(e) {
  e.preventDefault();
  const email = $('newEmail').value.trim(), name = $('newName').value.trim(), pass = $('newPass').value;
  if (pass.length < 6) return toast('Password minimal 6 karakter');
  if (db.users.some(u => u.email === email)) return toast('Email sudah terdaftar');
  const hash = await hashPassword(pass);
  db.users.push({ id: Date.now(), name, email, provider: 'email', confirmed: false, created: new Date().toISOString().slice(0, 10), passHash: hash, hashAlgo: hash.startsWith('sha256-') ? 'sha256' : 'simple' });
  save(); e.target.reset(); renderAuth(); log('AUTH', 'User baru dibuat: ' + email); toast('User ' + name + ' dibuat ✅');
}
function toggleConfirm(id) { const u = db.users.find(x => x.id === id); if (!u) return; u.confirmed = !u.confirmed; save(); renderAuth(); log('AUTH', 'Konfirmasi ' + u.email + ' → ' + u.confirmed); }
function deleteUser(id) { if (!confirm('Hapus user ini?')) return; db.users = db.users.filter(u => u.id !== id); save(); renderAuth(); toast('User dihapus'); }

/* ---------- Storage ---------- */
let activeBucket = 'avatars';
function renderStorage() {
  $('bucketList').innerHTML = db.buckets.map(b => '<div class="bucket ' + (b.name === activeBucket ? 'active' : '') + '" onclick="setBucket(\'' + esc(b.name) + '\')">📁 <b>' + esc(b.name) + '</b> <small style="color:#9ca3af">' + (b.public ? 'public' : 'private') + ' • ' + db.files.filter(f => f.bucket === b.name).length + ' file</small></div>').join('');
  $('activeBucketLabel').textContent = 'Bucket aktif: ' + activeBucket;
  $('fileList').innerHTML = db.files.filter(f => f.bucket === activeBucket).map((f, i) => {
    const idx = db.files.indexOf(f);
    return '<div class="file-item"><span>📄 ' + esc(f.name) + ' <small style="color:#9ca3af">' + esc(f.size) + ' • ' + esc(f.type) + (f.data ? ' • isi tersimpan' : ' • hanya metadata') + '</small></span><span><button class="btn btn-sm" onclick="downloadFile(' + idx + ')" ' + (f.data ? '' : 'disabled') + '>⬇ Unduh</button> <button class="btn btn-sm" onclick="deleteFile(' + idx + ')">🗑️</button></span></div>';
  }).join('') || '<p class="hint">Belum ada file di bucket ini.</p>';
  updateStats();
}
function setBucket(n) { activeBucket = n; renderStorage(); }
function addBucket() { const n = prompt('Nama bucket baru:'); if (!n) return; if (db.buckets.some(b => b.name === n)) return toast('Bucket sudah ada'); db.buckets.push({ name: n.trim(), public: false }); save(); renderStorage(); toast('Bucket ' + n + ' dibuat'); }
function deleteBucket() {
  if (db.files.some(f => f.bucket === activeBucket)) return toast('Bucket tidak kosong — hapus dulu semua filenya');
  if (!confirm('Hapus bucket ' + activeBucket + '?')) return;
  db.buckets = db.buckets.filter(b => b.name !== activeBucket);
  activeBucket = db.buckets.length ? db.buckets[0].name : '';
  save(); renderStorage(); toast('Bucket dihapus');
}
function uploadFile(e) {
  const f = e.target.files[0]; if (!f) return;
  const done = data => {
    db.files.push({ name: f.name, bucket: activeBucket, size: (f.size / 1024).toFixed(1) + ' KB', sizeBytes: f.size, type: f.type || 'file', data: data, created: new Date().toISOString().slice(0, 10) });
    save(); renderStorage(); log('POST', 'Upload ' + f.name + ' → bucket ' + activeBucket);
    toast(data ? 'File ' + f.name + ' diupload ✅' : 'File besar — hanya metadata yang tersimpan');
  };
  if (f.size <= 1024 * 1024) {
    const r = new FileReader(); r.onload = () => done(r.result); r.onerror = () => done(null); r.readAsDataURL(f);
  } else done(null);
  e.target.value = '';
}
function downloadFile(i) {
  const f = db.files[i]; if (!f || !f.data) return toast('Isi file tidak tersimpan');
  const a = document.createElement('a'); a.href = f.data; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  toast('Mengunduh ' + f.name);
}
function deleteFile(i) { db.files.splice(i, 1); save(); renderStorage(); toast('File dihapus'); }
const dropzoneEl = $('dropzone');
if (dropzoneEl) dropzoneEl.addEventListener('click', () => $('fileInput').click());

/* ---------- SQL Editor ---------- */
function highlightSql() { const v = $('sqlInput').value; $('sqlHighlight').innerHTML = highlight(v); $('sqlMeta').textContent = v.split('\n').length + ' baris • ' + v.length + ' karakter'; }
function highlight(code) {
  code = esc(code);
  code = code.replace(/(--[^\n]*)/g, '<span class="tok-com">$1</span>');
  code = code.replace(/\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ORDER|BY|LIMIT|AND|OR|NOT|NULL|AS|JOIN|ON|GROUP|HAVING|DISTINCT|ALTER|ADD|COLUMN|DROP)\b/gi, '<span class="tok-kw">$1</span>');
  code = code.replace(/'([^']*)'/g, '<span class="tok-str">\'$1\'</span>');
  code = code.replace(/\b(\d+)\b/g, '<span class="tok-num">$1</span>');
  code = code.replace(/\b(count|sum|avg|now)\s*\(/gi, '<span class="tok-fn">$1</span>(');
  return code;
}
function syncScroll() { $('sqlHighlight').parentElement.scrollTop = $('sqlInput').scrollTop; $('sqlHighlight').parentElement.scrollLeft = $('sqlInput').scrollLeft; }
function sqlKey(e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runSql(); } }
function setSqlSample(k) {
  const samples = {
    select: "select * from profiles where role = 'admin' order by id limit 10;",
    insert: "insert into profiles (name, email, role) values ('Dewi', 'dewi@contoh.com', 'user');",
    update: "update profiles set role = 'editor' where name = 'Budi';",
    delete: "delete from posts where likes < 20;"
  };
  $('sqlInput').value = samples[k] || samples.select; highlightSql();
}
function matchWhere(row, where) {
  if (!where) return true;
  const conds = where.split(/\s+and\s+/i);
  return conds.every(c => {
    const m = c.trim().match(/^(\w+)\s*(=|!=|>=|<=|>|<|like)\s*(.+)$/i);
    if (!m) return true;
    const val = row[m[1]]; const want = parseVal(m[3]); const op = m[2].toLowerCase();
    if (op === 'like') return String(val ?? '').toLowerCase().includes(String(want).toLowerCase());
    if (op === '=') return String(val) === String(want);
    if (op === '!=') return String(val) !== String(want);
    if (typeof val === 'number' && typeof want === 'number') {
      if (op === '>') return val > want; if (op === '<') return val < want;
      if (op === '>=') return val >= want; if (op === '<=') return val <= want;
    }
    return String(val) === String(want);
  });
}
function resultTable(table, rows) {
  const t = db.tables[table];
  return '<div class="table-wrap"><table><thead><tr>' + t.columns.map(c => '<th>' + esc(c.name) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(r => '<tr>' + t.columns.map(c => '<td>' + esc(r[c.name]) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
function runSql() {
  const q = $('sqlInput').value.trim(); const t0 = performance.now();
  db.sqlHistory.unshift({ q, time: new Date().toLocaleTimeString('id-ID') }); db.sqlHistory = db.sqlHistory.slice(0, 10); save();
  let html = '';
  const clean = q.replace(/;\s*$/, '');
  if (/^select/i.test(clean)) {
    const m = clean.match(/^select\s+(.+?)\s+from\s+(\w+)(.*)$/i);
    if (!m || !db.tables[m[2]]) html = '<p class="hint">⚠️ Tabel tidak ditemukan.</p>';
    else {
      const table = m[2]; let rest = m[3] || '';
      const lim = rest.match(/limit\s+(\d+)/i); const limit = lim ? +lim[1] : null; rest = rest.replace(/limit\s+\d+/i, '');
      const ord = rest.match(/order\s+by\s+(\w+)(?:\s+(asc|desc))?/i); rest = rest.replace(/order\s+by\s+\w+(?:\s+(asc|desc))?/i, '');
      const wh = rest.match(/where\s+(.+)/i); const where = wh ? wh[1].trim() : null;
      let rows = db.tables[table].rows.filter(r => matchWhere(r, where));
      if (ord) { const col = ord[1]; const desc = (ord[2] || 'asc').toLowerCase() === 'desc'; rows = rows.slice().sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (desc ? -1 : 1)); }
      if (limit !== null) rows = rows.slice(0, limit);
      const cols = m[1].trim();
      html = resultTable(table, rows) + '<p class="hint">' + rows.length + ' baris • ' + (performance.now() - t0).toFixed(1) + ' ms</p>';
      if (cols !== '*') html = '<p class="hint">Kolom diminta: ' + esc(cols) + ' (ditampilkan semua kolom tabel)</p>' + html;
    }
  } else if (/^insert/i.test(clean)) {
    const tm = clean.match(/into\s+(\w+)\s*\(([^)]+)\)\s*values\s*\(([^)]+)\)/i);
    if (tm && db.tables[tm[1]]) {
      const t = db.tables[tm[1]]; const cols = tm[2].split(',').map(s => s.trim()); const vals = splitVals(tm[3]).map(parseVal);
      const obj = { id: Math.max(0, ...t.rows.map(r => r.id)) + 1 };
      cols.forEach((c, i) => { obj[c] = vals[i] !== undefined ? vals[i] : ''; });
      t.columns.forEach(c => { if (obj[c.name] === undefined) obj[c.name] = ''; });
      t.rows.push(obj); save(); html = '<p class="hint">✅ INSERT 0 1 — 1 baris ditambahkan ke ' + esc(tm[1]) + '</p>'; renderTable();
    } else html = '<p class="hint">⚠️ Format INSERT tidak dikenali. Contoh: insert into profiles (name, email, role) values (\'Dewi\', \'dewi@contoh.com\', \'user\');</p>';
  } else if (/^update/i.test(clean)) {
    const tm = clean.match(/^update\s+(\w+)\s+set\s+(.+?)(?:\s+where\s+(.+))?$/i);
    if (tm && db.tables[tm[1]]) {
      const t = db.tables[tm[1]]; let n = 0;
      t.rows.forEach(r => {
        if (!matchWhere(r, tm[3])) return;
        tm[2].split(',').forEach(pair => { const kv = pair.split('='); if (kv.length === 2) r[kv[0].trim()] = parseVal(kv[1]); });
        n++;
      });
      save(); html = '<p class="hint">✅ UPDATE ' + n + ' — ' + n + ' baris diubah di ' + esc(tm[1]) + '</p>'; renderTable();
    } else html = '<p class="hint">⚠️ Format UPDATE tidak dikenali.</p>';
  } else if (/^delete/i.test(clean)) {
    const tm = clean.match(/^delete\s+from\s+(\w+)(?:\s+where\s+(.+))?$/i);
    if (tm && db.tables[tm[1]]) {
      if (!tm[2]) html = '<p class="hint">⚠️ DELETE tanpa WHERE ditolak demi keamanan data demo.</p>';
      else {
        const before = db.tables[tm[1]].rows.length;
        db.tables[tm[1]].rows = db.tables[tm[1]].rows.filter(r => !matchWhere(r, tm[2]));
        save(); html = '<p class="hint">✅ DELETE ' + (before - db.tables[tm[1]].rows.length) + ' — baris dihapus dari ' + esc(tm[1]) + '</p>'; renderTable();
      }
    } else html = '<p class="hint">⚠️ Format DELETE tidak dikenali.</p>';
  } else html = '<p class="hint">⚠️ Query ini belum didukung demo ini. Didukung: SELECT, INSERT, UPDATE, DELETE sederhana.</p>';
  $('sqlResult').innerHTML = html;
  $('sqlHistory').innerHTML = db.sqlHistory.map(h => '<div onclick="loadHistory(this)">🕐 ' + esc(h.time) + ' — ' + esc(h.q) + '</div>').join('');
  log('SQL', 'SQL dijalankan: ' + q.slice(0, 60));
}
function loadHistory(el) { $('sqlInput').value = el.textContent.split('— ')[1] || ''; highlightSql(); }

/* ---------- Realtime ---------- */
function renderRealtime() {
  $('channelList').innerHTML = db.channels.map((c, i) => '<div class="table-row"><span>📡 <b>' + esc(c.name) + '</b></span><span>' + c.subs + ' subscriber <button class="btn btn-sm" onclick="unsub(' + i + ')">Unsubscribe</button></span></div>').join('');
  $('onlineCount').textContent = db.presence.length;
  $('presenceList').innerHTML = db.presence.map(p => '<div class="table-row"><span>🟢 <b>' + esc(p.name) + '</b></span><span>' + esc(p.status) + '</span></div>').join('');
}
function subscribeChannel() { const n = prompt('Nama channel:', 'room-' + (db.channels.length + 1)); if (!n) return; db.channels.push({ name: n.trim(), subs: 1 }); save(); renderRealtime(); log('POST', 'Subscribe channel ' + n); toast('Subscribed ke ' + n); }
function unsub(i) { db.channels.splice(i, 1); save(); renderRealtime(); }
function broadcastEvent() {
  const msg = 'Broadcast: hello dari Sally BaaS — ' + new Date().toLocaleTimeString('id-ID');
  $('broadcastLog').insertAdjacentHTML('afterbegin', '<div class="log-line"><span class="m-rt">📣</span> ' + esc(msg) + '</div>');
  log('POST', msg); toast('Broadcast terkirim 📣');
}

/* ---------- Edge Functions ---------- */
let editingFnId = null;
function renderFunctions() {
  $('fnList').innerHTML = db.functions.map(f => '<div class="table-row"><span>⚡ <b>' + esc(f.name) + '</b> <small style="color:#9ca3af">/' + esc(f.slug) + ' • ' + f.runs + 'x dijalankan • terakhir ' + esc(f.lastRun || '-') + '</small></span><span><button class="btn btn-sm" onclick="editFunction(' + f.id + ')">Edit</button> <button class="btn btn-sm btn-green" onclick="runFunctionById(' + f.id + ')">Jalankan</button> <button class="btn btn-sm" onclick="deleteFunction(' + f.id + ')">🗑️</button></span></div>').join('') || '<p class="hint">Belum ada fungsi.</p>';
  $('fnRunSelect').innerHTML = db.functions.map(f => '<option value="' + f.id + '">' + esc(f.name) + '</option>').join('');
  $('fnLog').innerHTML = (db.fnLogs || []).slice(0, 20).map(l => '<div class="log-line"><span style="color:#6b7280">' + esc(l.t) + '</span> ' + esc(l.msg) + '</div>').join('') || '<p class="hint">Belum ada log fungsi.</p>';
  updateStats();
}
function saveFunction(e) {
  e.preventDefault();
  const name = $('fnName').value.trim(), slug = $('fnSlug').value.trim(), code = $('fnCode').value;
  if (!name || !slug) return toast('Nama dan slug wajib diisi');
  if (editingFnId) {
    const f = db.functions.find(x => x.id === editingFnId); if (f) { f.name = name; f.slug = slug; f.code = code; }
    editingFnId = null; toast('Fungsi diperbarui');
  } else {
    db.functions.push({ id: Date.now(), name, slug, code, runs: 0, lastRun: '' }); toast('Fungsi dibuat ✅');
  }
  save(); clearFnForm(); renderFunctions(); log('POST', 'Simpan fungsi ' + slug);
}
function editFunction(id) {
  const f = db.functions.find(x => x.id === id); if (!f) return;
  editingFnId = id; $('fnName').value = f.name; $('fnSlug').value = f.slug; $('fnCode').value = f.code;
  showPage('functions'); $('fnName').focus();
}
function deleteFunction(id) { if (!confirm('Hapus fungsi ini?')) return; db.functions = db.functions.filter(f => f.id !== id); save(); renderFunctions(); toast('Fungsi dihapus'); }
function clearFnForm() { editingFnId = null; $('fnName').value = ''; $('fnSlug').value = ''; $('fnCode').value = "return { hello: args.name || 'dunia' };"; }
function runFunctionById(id) { $('fnRunSelect').value = String(id); runFunction(); }
function runFunction() {
  const id = +$('fnRunSelect').value; const f = db.functions.find(x => x.id === id); if (!f) return toast('Pilih fungsi dulu');
  let args = {};
  try { args = JSON.parse($('fnRunArgs').value || '{}'); } catch (e) { return toast('Argumen JSON tidak valid'); }
  const out = { function: f.slug, status: 'ok', args, result: { hello: args.name || 'dunia', echo: args }, note: 'Simulasi lokal — kode tidak dieksekusi di server.' };
  f.runs = (f.runs || 0) + 1; f.lastRun = new Date().toLocaleString('id-ID');
  db.fnLogs.unshift({ t: new Date().toLocaleTimeString('id-ID'), msg: 'RUN ' + f.slug + ' → ' + JSON.stringify(out.result) });
  db.fnLogs = db.fnLogs.slice(0, 50);
  save(); renderFunctions();
  $('fnOutput').innerHTML = '<pre><code>' + esc(JSON.stringify(out, null, 2)) + '</code></pre>';
  log('POST', 'Fungsi dijalankan: ' + f.slug); toast('Fungsi ' + f.name + ' dijalankan ✅');
}

/* ---------- RPC Explorer ---------- */
function renderRpc() {
  $('rpcList').innerHTML = db.rpcDefs.map(r => '<div class="table-row"><span>🔧 <b>' + esc(r.name) + '</b> <small style="color:#9ca3af">' + esc(r.desc) + '</small></span><span><button class="btn btn-sm" onclick="pickRpc(\'' + esc(r.name) + '\')">Panggil</button></span></div>').join('');
  $('rpcSelect').innerHTML = db.rpcDefs.map(r => '<option value="' + esc(r.name) + '">' + esc(r.name) + '</option>').join('');
  renderRpcArgs();
}
function pickRpc(name) { $('rpcSelect').value = name; renderRpcArgs(); }
function renderRpcArgs() {
  const d = db.rpcDefs.find(x => x.name === $('rpcSelect').value);
  if (d) $('rpcArgs').value = d.args;
}
function callRpc() {
  const name = $('rpcSelect').value;
  let args = {};
  try { args = JSON.parse($('rpcArgs').value || '{}'); } catch (e) { return toast('Argumen JSON tidak valid'); }
  let result;
  if (name === 'get_user_count') result = { count: db.users.length };
  else if (name === 'get_total_stock_value') result = { total: Object.values(db.tables).find(t => t) && db.tables.products ? db.tables.products.rows.reduce((a, r) => a + (r.price || 0) * (r.stock || 0), 0) : 0 };
  else if (name === 'search_profiles') { const q = String(args.query || '').toLowerCase(); result = { results: (db.tables.profiles ? db.tables.profiles.rows : []).filter(r => (r.name + ' ' + r.email).toLowerCase().includes(q)) }; }
  else if (name === 'get_table_stats') { const t = db.tables[args.table]; result = t ? { table: args.table, rows: t.rows.length, columns: colNames(t) } : { error: 'Tabel tidak ditemukan' }; }
  else result = { error: 'RPC tidak dikenal' };
  $('rpcOutput').innerHTML = '<pre><code>' + esc(JSON.stringify({ rpc: name, args, result }, null, 2)) + '</code></pre>';
  log('POST', 'RPC dipanggil: ' + name); toast('RPC ' + name + ' selesai ✅');
}

/* ---------- Policies / RLS ---------- */
function renderPolicies() {
  $('policyTable').querySelector('tbody').innerHTML = db.policies.map(p => '<tr><td><b>' + esc(p.name) + '</b></td><td>' + esc(p.table) + '</td><td>' + esc(p.action) + '</td><td>' + esc(p.role) + '</td><td><span class="badge ' + (p.enabled ? 'badge-green' : 'badge-amber') + '">' + (p.enabled ? 'aktif' : 'nonaktif') + '</span></td><td><button class="btn btn-sm" onclick="togglePolicy(' + p.id + ')">Toggle</button> <button class="btn btn-sm" onclick="deletePolicy(' + p.id + ')">🗑️</button></td></tr>').join('') || '<tr><td colspan="6">Belum ada kebijakan.</td></tr>';
  $('policyTableSel').innerHTML = Object.keys(db.tables).map(n => '<option>' + esc(n) + '</option>').join('');
}
function addPolicy(e) {
  e.preventDefault();
  db.policies.push({ id: Date.now(), name: $('policyName').value.trim(), table: $('policyTableSel').value, action: $('policyAction').value, role: $('policyRole').value, enabled: true });
  save(); e.target.reset(); renderPolicies(); log('POST', 'Kebijakan ditambahkan'); toast('Kebijakan ditambahkan ✅');
}
function togglePolicy(id) { const p = db.policies.find(x => x.id === id); if (!p) return; p.enabled = !p.enabled; save(); renderPolicies(); toast('Kebijakan ' + (p.enabled ? 'diaktifkan' : 'dinonaktifkan')); }
function deletePolicy(id) { if (!confirm('Hapus kebijakan ini?')) return; db.policies = db.policies.filter(p => p.id !== id); save(); renderPolicies(); toast('Kebijakan dihapus'); }

/* ---------- Migrations ---------- */
function renderMigrations() {
  $('migrationList').innerHTML = db.migrations.map(m => '<div class="table-row"><span>🧭 <b>' + esc(m.name) + '</b><br><small style="color:#9ca3af">' + esc(m.sql) + ' • ' + esc(m.created) + '</small></span><span><span class="badge ' + (m.applied ? 'badge-green' : 'badge-amber') + '">' + (m.applied ? 'applied' : 'pending') + '</span> ' + (m.applied ? '' : '<button class="btn btn-sm btn-green" onclick="applyMigration(' + m.id + ')">Apply</button>') + ' <button class="btn btn-sm" onclick="deleteMigration(' + m.id + ')">🗑️</button></span></div>').join('') || '<p class="hint">Belum ada migrasi.</p>';
}
function createMigration(e) {
  e.preventDefault();
  db.migrations.push({ id: Date.now(), name: $('migName').value.trim(), sql: $('migSql').value.trim(), applied: false, created: new Date().toISOString().slice(0, 10) });
  save(); e.target.reset(); renderMigrations(); log('POST', 'Migrasi dibuat'); toast('Migrasi dibuat ✅');
}
function applyMigration(id) { const m = db.migrations.find(x => x.id === id); if (!m) return; m.applied = true; save(); renderMigrations(); log('POST', 'Migrasi di-apply: ' + m.name); toast('Migrasi ' + m.name + ' di-apply ✅'); }
function deleteMigration(id) { if (!confirm('Hapus migrasi ini?')) return; db.migrations = db.migrations.filter(m => m.id !== id); save(); renderMigrations(); toast('Migrasi dihapus'); }

/* ---------- API ---------- */
function renderApi() {
  $('apiUrl').textContent = db.project.url; $('anonKey').textContent = db.project.anon;
  $('jsSnippet').innerHTML = highlight("import { createClient } from '@sally/baas-js'\n\nconst sally = createClient(\n  '" + db.project.url + "',\n  '" + db.project.anon.slice(0, 24) + "...'\n)\n\n// Ambil data\nconst { data, error } = await sally\n  .from('profiles')\n  .select('*')\n  .eq('role', 'admin')\n\n// Realtime\nsally.channel('room-1')\n  .on('changes', { event: '*', schema: 'public' }, payload => {\n    console.log('Perubahan:', payload)\n  })\n  .subscribe()");
  $('curlSnippet').textContent = "curl '" + db.project.url + "/rest/v1/profiles?role=eq.admin' \\\n  -H \"apikey: " + db.project.anon.slice(0, 24) + "...\" \\\n  -H \"Authorization: Bearer " + db.project.anon.slice(0, 24) + "...\"";
}
function copyText(id) { const el = $(id); if (!el) return; navigator.clipboard.writeText(el.textContent).then(() => toast('Disalin ke clipboard 📋')).catch(() => toast('Gagal menyalin')); }
function copyCode(btn) { const code = btn.closest('.code-block').querySelector('code'); if (code) navigator.clipboard.writeText(code.textContent).then(() => toast('Kode disalin 📋')); }
function revealKey() { const k = $('serviceKey'); k.textContent = k.textContent.includes('•') ? db.project.service : '••••••••••••••••'; }
function regenerateKeys() {
  db.project.anon = 'sally-demo-anon-' + Math.random().toString(36).slice(2) + '.anon';
  db.project.service = 'sally-demo-service-' + Math.random().toString(36).slice(2) + '.service';
  save(); renderApi(); toast('API keys diregenerasi 🔄');
}

/* ---------- Logs & Settings ---------- */
function renderLogs() {
  const f = $('logFilter') ? $('logFilter').value : 'all';
  $('allLogs').innerHTML = db.logs.filter(l => f === 'all' || l.type === f).map(l => '<div class="log-line"><span style="color:#6b7280">' + esc(l.t) + '</span> <span class="m-' + (l.type === 'GET' ? 'get' : l.type === 'POST' ? 'post' : l.type === 'AUTH' ? 'auth' : l.type === 'SQL' ? 'sql' : 'err') + '">' + esc(l.type) + '</span> ' + esc(l.msg) + '</div>').join('') || '<p class="hint">Belum ada log.</p>';
}
function switchProject() {
  const n = prompt('Nama project baru:', db.project.name); if (n) { db.project.name = n; $('projectNameLabel').textContent = n; $('setName').value = n; save(); toast('Project diubah jadi ' + n); }
}
function saveSettings(e) { e.preventDefault(); db.project.name = $('setName').value; db.project.region = $('setRegion').value; save(); $('projectNameLabel').textContent = db.project.name; toast('Pengaturan disimpan ✅'); }
function resetDemo() { if (!confirm('Reset SEMUA data demo ke awal?')) return; localStorage.removeItem(LS); db = seed(); save(); location.reload(); }

/* ---------- Backups ---------- */
function renderBackups() {
  $('backupList').innerHTML = db.backups.map((b, i) => '<div class="table-row"><span>💾 <b>' + esc(b.name) + '</b> <small style="color:#9ca3af">' + esc(b.created) + ' • ' + esc(b.size) + '</small></span><span><button class="btn btn-sm" onclick="downloadBackup(' + i + ')">Unduh</button></span></div>').join('') || '<p class="hint">Belum ada backup yang dicatat.</p>';
}
function exportBackup() {
  const name = ($('backupName').value.trim() || 'sally-baas-backup-' + new Date().toISOString().slice(0, 10)) + '.json';
  const json = JSON.stringify(db, null, 2);
  db.backups.unshift({ name, created: new Date().toLocaleString('id-ID'), size: fmtKB(json.length) });
  db.backups = db.backups.slice(0, 20);
  save(); download(name, json, 'application/json'); renderBackups();
  log('POST', 'Backup di-export: ' + name); toast('Backup di-export ✅');
}
function downloadBackup(i) { const b = db.backups[i]; if (!b) return; download(b.name, JSON.stringify(db, null, 2), 'application/json'); toast('Mengunduh ' + b.name); }
function applyImported(json) {
  const data = JSON.parse(json);
  if (!data || !data.tables || !data.users) throw new Error('File bukan backup Sally BaaS yang valid');
  db = data; save(); location.reload();
}
function importBackupFile(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { try { applyImported(r.result); } catch (err) { toast('Import gagal: ' + err.message); } };
  r.readAsText(f); e.target.value = '';
}
function importBackupText() {
  const t = $('importText').value.trim(); if (!t) return toast('Tempel JSON backup dulu');
  try { applyImported(t); } catch (err) { toast('Import gagal: ' + err.message); }
}

/* ---------- Team ---------- */
function renderTeam() {
  $('teamCount').textContent = db.team.length + ' anggota';
  $('teamTable').querySelector('tbody').innerHTML = db.team.map(m => '<tr><td><b>' + esc(m.name) + '</b></td><td>' + esc(m.email) + '</td><td><select onchange="changeMemberRole(' + m.id + ', this.value)">' + ['owner', 'admin', 'editor', 'viewer'].map(r => '<option ' + (m.role === r ? 'selected' : '') + '>' + r + '</option>').join('') + '</select></td><td>' + esc(m.status) + '</td><td>' + (m.role === 'owner' ? '' : '<button class="btn btn-sm" onclick="deleteMember(' + m.id + ')">🗑️</button>') + '</td></tr>').join('');
}
function inviteMember(e) {
  e.preventDefault();
  const email = $('inviteEmail').value.trim();
  if (db.team.some(m => m.email === email)) return toast('Email sudah ada di tim');
  db.team.push({ id: Date.now(), name: $('inviteName').value.trim(), email, role: $('inviteRole').value, status: 'diundang' });
  save(); e.target.reset(); renderTeam(); log('POST', 'Anggota diundang: ' + email); toast('Undangan dicatat ✅ (tidak ada email terkirim)');
}
function changeMemberRole(id, role) { const m = db.team.find(x => x.id === id); if (!m) return; m.role = role; save(); renderTeam(); toast('Peran ' + m.name + ' jadi ' + role); }
function deleteMember(id) { if (!confirm('Hapus anggota ini dari tim?')) return; db.team = db.team.filter(m => m.id !== id); save(); renderTeam(); toast('Anggota dihapus'); }

/* ---------- Billing ---------- */
function renderBilling() {
  $('planName').textContent = 'Paket ' + (db.project.plan || 'PRO');
  const dbBytes = JSON.stringify(db.tables).length;
  const stBytes = storageBytes();
  $('billDb').textContent = fmtKB(dbBytes) + ' / 512 MB';
  $('billDbBar').style.width = Math.min(100, dbBytes / (512 * 1024 * 1024) * 100) + '%';
  $('billStorage').textContent = fmtKB(stBytes) + ' / 1 GB';
  $('billStorageBar').style.width = Math.min(100, stBytes / (1024 * 1024 * 1024) * 100) + '%';
  $('billApi').textContent = (db.totalReq || 0).toLocaleString('id-ID') + ' / 1.000.000';
  $('billApiBar').style.width = Math.min(100, (db.totalReq || 0) / 1000000 * 100) + '%';
  $('billingSummary').innerHTML =
    '<div class="table-row"><span>🗄️ Tabel</span><span>' + Object.keys(db.tables).length + ' tabel • ' + totalRows() + ' baris</span></div>' +
    '<div class="table-row"><span>👥 Auth users</span><span>' + db.users.length + ' user</span></div>' +
    '<div class="table-row"><span>📁 Storage</span><span>' + db.files.length + ' file • ' + fmtKB(stBytes) + '</span></div>' +
    '<div class="table-row"><span>⚡ Edge Functions</span><span>' + db.functions.length + ' fungsi • ' + db.functions.reduce((a, f) => a + (f.runs || 0), 0) + 'x dijalankan</span></div>' +
    '<div class="table-row"><span>🧭 Migrasi applied</span><span>' + db.migrations.filter(m => m.applied).length + ' / ' + db.migrations.length + '</span></div>';
}
function upgradePlan() { db.project.plan = 'TEAM'; save(); renderBilling(); toast('Paket diubah jadi TEAM (simulasi, tidak ada tagihan)'); log('POST', 'Upgrade paket ke TEAM (simulasi)'); }

/* ---------- Init ---------- */
$('projectNameLabel').textContent = db.project.name; $('setName').value = db.project.name;
if ($('setRegion')) $('setRegion').value = db.project.region || 'Singapore (ap-southeast-1)';
renderTable(); renderAuth(); renderStorage(); renderApi(); renderRealtime(); renderLogs(); renderSchema(); renderFunctions(); renderRpc(); renderPolicies(); renderMigrations(); renderBackups(); renderTeam(); renderBilling(); renderSession(); updateStats(); highlightSql(); drawChart();
$('sqlHistory').innerHTML = db.sqlHistory.map(h => '<div>🕐 ' + esc(h.time) + ' — ' + esc(h.q) + '</div>').join('');
window.addEventListener('resize', drawChart);
log('GET', 'Dashboard dibuka — project ' + db.project.name);
