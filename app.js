/* Sally BaaS — simulated backend engine (localStorage) + UI.
   Semua fitur berfungsi: CRUD tabel, Auth, Storage, SQL, Realtime, Logs, API keys. */
const LS='sally_baas_v1';
const seed=()=>({
  project:{name:'my-awesome-app',url:'https://xyzcompany.supabase.co',anon:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh5emNvbXBhbnkiLCJyb2xlIjoiYW5vbiJ9.demo-anon-key',service:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.service_role.demo-key'},
  tables:{
    profiles:{columns:['id','name','email','role'],rows:[
      {id:1,name:'Rida',email:'rida@contoh.com',role:'admin'},
      {id:2,name:'Sally',email:'sally@contoh.com',role:'editor'},
      {id:3,name:'Budi',email:'budi@contoh.com',role:'user'}]},
    posts:{columns:['id','title','author','likes'],rows:[
      {id:1,title:'Hello Supabase',author:'Rida',likes:42},
      {id:2,title:'Realtime itu seru',author:'Sally',likes:18}]},
    products:{columns:['id','name','price','stock'],rows:[
      {id:1,name:'Kopi Gayo 250g',price:85000,stock:120},
      {id:2,name:'Tas Kulit',price:450000,stock:15}]}
  },
  users:[
    {id:1,name:'Rida',email:'rida@contoh.com',provider:'email',confirmed:true,created:'2026-12-01'},
    {id:2,name:'Sally',email:'sally@contoh.com',provider:'google',confirmed:true,created:'2026-12-03'},
    {id:3,name:'Budi',email:'budi@contoh.com',provider:'email',confirmed:false,created:'2026-12-06'}],
  buckets:[{name:'avatars',public:true},{name:'uploads',public:false}],
  files:[{name:'avatar-rida.png',bucket:'avatars',size:'48 KB',type:'image/png'}],
  channels:[{name:'room-1',subs:3},{name:'posts-changes',subs:12}],
  presence:[{name:'Rida',status:'online'},{name:'Sally',status:'online'}],
  logs:[], sqlHistory:[], totalReq:12840
});
let db;
try{ db=JSON.parse(localStorage.getItem(LS))||seed(); }catch(e){ db=seed(); }
const save=()=>localStorage.setItem(LS,JSON.stringify(db));
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function log(type,msg){db.logs.unshift({t:new Date().toLocaleTimeString('id-ID'),type,msg});db.logs=db.logs.slice(0,200);save();renderLogs();renderLiveLog();}
function addReq(n=1){db.totalReq+=n;save();updateStats();}

/* ---------- Navigasi ---------- */
const titles={overview:['Overview','Pantau kesehatan project kamu secara real-time.'],tables:['Table Editor','Lihat, tambah, edit, dan hapus baris di tabel kamu.'],auth:['Authentication','Kelola user, provider, dan konfirmasi email.'],storage:['Storage','Bucket dan file — upload, lihat, hapus.'],sql:['SQL Editor','Jalankan query PostgreSQL langsung ke database.'],realtime:['Realtime','Channel, presence, dan broadcast — live.'],api:['API Docs & Keys','URL project, API key, dan contoh kode.'],logs:['Logs','Semua request dan event tercatat di sini.'],settings:['Settings','Nama project, region, dan zona berbahaya.']};
function showPage(p){document.querySelectorAll('.page').forEach(e=>e.classList.remove('active'));$('page-'+p).classList.add('active');document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===p));$('pageTitle').textContent=titles[p][0];$('pageSub').textContent=titles[p][1];if(p==='tables')renderTable();if(p==='auth')renderAuth();if(p==='storage')renderStorage();if(p==='api')renderApi();if(p==='realtime')renderRealtime();if(p==='logs')renderLogs();log('GET','Buka halaman '+p);}

/* ---------- Overview + grafik real-time ---------- */
let chartData=Array.from({length:60},()=>({get:20+Math.random()*40,post:5+Math.random()*15,rt:2+Math.random()*8,err:Math.random()<.1?2:0}));
let reqSec=0;
function drawChart(){const c=$('trafficChart');if(!c)return;const ctx=c.getContext('2d');const W=c.width=c.offsetWidth*2,H=c.height=360;ctx.clearRect(0,0,W,H);ctx.strokeStyle='#222';for(let i=1;i<5;i++){ctx.beginPath();ctx.moveTo(0,H*i/5);ctx.lineTo(W,H*i/5);ctx.stroke();}
  const series=[['get','#3ecf8e'],['post','#3b82f6'],['rt','#f59e0b'],['err','#ef4444']];
  series.forEach(([k,col])=>{ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=3;chartData.forEach((d,i)=>{const x=i/(chartData.length-1)*W,y=H-(d[k]/80)*H;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();});}
function tick(){const d={get:20+Math.random()*50,post:5+Math.random()*20,rt:2+Math.random()*10,err:Math.random()<.08?3:0};chartData.push(d);chartData.shift();reqSec=Math.round(d.get+d.post+d.rt);$('reqPerSec').textContent=reqSec;addReq(reqSec);drawChart();
  const methods=['GET','POST','GET','GET','POST'];const m=methods[Math.floor(Math.random()*methods.length)];
  const paths=['/rest/v1/profiles','/rest/v1/posts','/auth/v1/token','/storage/v1/object/avatars','/realtime/v1/websocket'];
  const p=paths[Math.floor(Math.random()*paths.length)];
  const line=`<div class="log-line"><span class="m-${m==='GET'?'get':'post'}">${m}</span> ${p} <span style="color:#6b7280">${Math.round(20+Math.random()*180)}ms • ${new Date().toLocaleTimeString('id-ID')}</span></div>`;
  const el=$('liveLog');if(el){el.insertAdjacentHTML('afterbegin',line);while(el.children.length>30)el.lastChild.remove();}
  if(Math.random()<.3)log(m,m+' '+p+' — 200 OK');}
setInterval(tick,1000);
function resetChart(){chartData=Array.from({length:60},()=>({get:20+Math.random()*40,post:5+Math.random()*15,rt:2+Math.random()*8,err:0}));drawChart();}
function simulateTraffic(){for(let i=0;i<5;i++)tick();toast('Trafik simulasi ditambahkan ⚡');log('POST','Simulasi trafik manual — 5 burst');}
function updateStats(){$('statReq').textContent=db.totalReq.toLocaleString('id-ID');
  const rows=Object.values(db.tables).reduce((a,t)=>a+t.rows.length,0);
  $('statRows').textContent=rows+' baris total';$('statDb').textContent=(rows*2.4).toFixed(1)+' KB';
  $('statUsers').textContent=db.users.length;$('authCount').textContent=db.users.length;
  $('statStorage').textContent=db.files.length*48+' KB';$('statFiles').textContent=db.files.length+' file';
  $('usagePct').textContent=Math.min(98,Math.round(rows/5))+'%';$('usageFill').style.width=Math.min(98,rows/5)+'%';
  $('overviewTables').innerHTML=Object.entries(db.tables).map(([n,t])=>`<div class="table-row"><span>🗄️ <b>${esc(n)}</b> <small style="color:#9ca3af">${t.columns.join(', ')}</small></span><span>${t.rows.length} baris</span></div>`).join('');}
function renderLiveLog(){/* diisi oleh tick() */}
function clearLogs(){$('liveLog').innerHTML='';toast('Log dibersihkan');}

/* ---------- Table Editor ---------- */
let currentTable='profiles', editingId=null;
function renderTable(){const sel=$('tableSelect');sel.innerHTML=Object.keys(db.tables).map(n=>`<option ${n===currentTable?'selected':''}>${n}</option>`).join('');currentTable=sel.value;
  const t=db.tables[currentTable];
  $('dataTable').querySelector('thead').innerHTML='<tr>'+t.columns.map(c=>`<th>${esc(c)}</th>`).join('')+'<th></th></tr>';
  $('dataTable').querySelector('tbody').innerHTML=t.rows.map(r=>'<tr>'+t.columns.map(c=>`<td contenteditable onblur="editCell(${r.id},'${c}',this.textContent)">${esc(r[c])}</td>`).join('')+`<td><button class="btn btn-sm" onclick="deleteRow(${r.id})">🗑️</button></td></tr>`).join('');
  $('rowForm').innerHTML=t.columns.filter(c=>c!=='id').map(c=>`<label>${esc(c)}<input name="${esc(c)}" required placeholder="${esc(c)}"></label>`).join('')+'<button class="btn btn-green" type="submit">'+(editingId?'Simpan Perubahan':'Tambah Baris')+'</button>';
  updateStats();}
function openAddRow(){editingId=null;renderTable();$('rowForm').querySelector('input')?.focus();}
function editCell(id,col,val){const t=db.tables[currentTable];const r=t.rows.find(x=>x.id===id);if(r){r[col]=isNaN(+val)||val==='' ? val : +val;save();log('POST',`UPDATE ${currentTable} SET ${col} WHERE id=${id}`);toast('Sel diperbarui');}}
function saveRow(e){e.preventDefault();const t=db.tables[currentTable];const fd=new FormData(e.target);const obj={};fd.forEach((v,k)=>obj[k]=isNaN(+v)||v==='' ? v : +v);
  if(editingId){Object.assign(t.rows.find(x=>x.id===editingId),obj);log('POST',`UPDATE ${currentTable} id=${editingId}`);}else{obj.id=Math.max(0,...t.rows.map(r=>r.id))+1;t.rows.push(obj);log('POST',`INSERT INTO ${currentTable} — id ${obj.id}`);}
  editingId=null;save();e.target.reset();renderTable();toast('Baris tersimpan ✅');}
function deleteRow(id){if(!confirm('Hapus baris id '+id+'?'))return;db.tables[currentTable].rows=db.tables[currentTable].rows.filter(r=>r.id!==id);save();renderTable();log('POST',`DELETE FROM ${currentTable} WHERE id=${id}`);toast('Baris dihapus');}
function addColumn(){const c=prompt('Nama kolom baru:');if(!c)return;db.tables[currentTable].columns.push(c);db.tables[currentTable].rows.forEach(r=>r[c]='');save();renderTable();toast('Kolom '+c+' ditambahkan');}

/* ---------- Auth ---------- */
function renderAuth(){const q=($('authSearch').value||'').toLowerCase();
  $('authTable').querySelector('tbody').innerHTML=db.users.filter(u=>u.email.toLowerCase().includes(q)||u.name.toLowerCase().includes(q)).map(u=>`<tr><td>👤 <b>${esc(u.name)}</b></td><td>${esc(u.email)}</td><td>${esc(u.provider)}</td><td>${u.confirmed?'✅ Ya':'⏳ Belum'}</td><td>${esc(u.created)}</td><td><button class="btn btn-sm" onclick="toggleConfirm(${u.id})">Toggle</button> <button class="btn btn-sm" onclick="deleteUser(${u.id})">🗑️</button></td></tr>`).join('');updateStats();}
function openAddUser(){$('newEmail').focus();}
function addUser(e){e.preventDefault();const email=$('newEmail').value.trim(),name=$('newName').value.trim(),pass=$('newPass').value;
  if(pass.length<6)return toast('Password minimal 6 karakter');
  if(db.users.some(u=>u.email===email))return toast('Email sudah terdaftar');
  db.users.push({id:Date.now(),name,email,provider:'email',confirmed:false,created:new Date().toISOString().slice(0,10)});save();e.target.reset();renderAuth();log('AUTH','User baru dibuat: '+email);toast('User '+name+' dibuat ✅');}
function toggleConfirm(id){const u=db.users.find(x=>x.id===id);u.confirmed=!u.confirmed;save();renderAuth();log('AUTH','Konfirmasi '+u.email+' → '+u.confirmed);}
function deleteUser(id){if(!confirm('Hapus user ini?'))return;db.users=db.users.filter(u=>u.id!==id);save();renderAuth();toast('User dihapus');}

/* ---------- Storage ---------- */
let activeBucket='avatars';
function renderStorage(){$('bucketList').innerHTML=db.buckets.map(b=>`<div class="bucket ${b.name===activeBucket?'active':''}" onclick="setBucket('${b.name}')">📁 <b>${esc(b.name)}</b> <small style="color:#9ca3af">${b.public?'public':'private'} • ${db.files.filter(f=>f.bucket===b.name).length} file</small></div>`).join('');
  $('activeBucketLabel').textContent='Bucket aktif: '+activeBucket;
  $('fileList').innerHTML=db.files.filter(f=>f.bucket===activeBucket).map((f,i)=>`<div class="file-item"><span>📄 ${esc(f.name)} <small style="color:#9ca3af">${esc(f.size)} • ${esc(f.type)}</small></span><button class="btn btn-sm" onclick="deleteFile(${db.files.indexOf(f)})">🗑️</button></div>`).join('')||'<p class="hint">Belum ada file di bucket ini.</p>';updateStats();}
function setBucket(n){activeBucket=n;renderStorage();}
function addBucket(){const n=prompt('Nama bucket baru:');if(!n)return;db.buckets.push({name:n,public:false});save();renderStorage();toast('Bucket '+n+' dibuat');}
function uploadFile(e){const f=e.target.files[0];if(!f)return;db.files.push({name:f.name,bucket:activeBucket,size:(f.size/1024).toFixed(1)+' KB',type:f.type||'file'});save();renderStorage();log('POST','Upload '+f.name+' → bucket '+activeBucket);toast('File '+f.name+' diupload ✅');e.target.value='';}
function deleteFile(i){db.files.splice(i,1);save();renderStorage();toast('File dihapus');}
$('dropzone').addEventListener('click',()=>$('fileInput').click());

/* ---------- SQL Editor + syntax highlighting custom ---------- */
function highlightSql(){const v=$('sqlInput').value;$('sqlHighlight').innerHTML=highlight(v);$('sqlMeta').textContent=v.split('\n').length+' baris • '+v.length+' karakter';}
function highlight(code){
  code=esc(code);
  code=code.replace(/(--[^\n]*)/g,'<span class="tok-com">$1</span>');
  code=code.replace(/\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ORDER|BY|LIMIT|AND|OR|NOT|NULL|AS|JOIN|ON|GROUP|HAVING|DISTINCT)\b/gi,'<span class="tok-kw">$1</span>');
  code=code.replace(/'([^']*)'/g,'<span class="tok-str">\'$1\'</span>');
  code=code.replace(/\b(\d+)\b/g,'<span class="tok-num">$1</span>');
  code=code.replace(/\b(count|sum|avg|now|uuid_generate_v4)\s*\(/gi,'<span class="tok-fn">$1</span>(');
  return code;}
function syncScroll(){$('sqlHighlight').parentElement.scrollTop=$('sqlInput').scrollTop;$('sqlHighlight').parentElement.scrollLeft=$('sqlInput').scrollLeft;}
function sqlKey(e){if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();runSql();}}
function setSqlSample(k){$('sqlInput').value=k==='select'?'select * from profiles where role = \'admin\' order by id limit 10;':'insert into profiles (name, email, role) values (\'Dewi\', \'dewi@contoh.com\', \'user\');';highlightSql();}
function runSql(){const q=$('sqlInput').value.trim();const t0=performance.now();
  db.sqlHistory.unshift({q,time:new Date().toLocaleTimeString('id-ID')});db.sqlHistory=db.sqlHistory.slice(0,10);save();
  let html='',rows=[];
  const m=q.match(/from\s+(\w+)/i);const table=m?m[1]:null;
  if(/^select/i.test(q)&&table&&db.tables[table]){rows=db.tables[table].rows;
    const w=q.match(/where\s+(\w+)\s*=\s*'([^']+)'/i);if(w)rows=rows.filter(r=>String(r[w[1]])===w[2]);
    const l=q.match(/limit\s+(\d+)/i);if(l)rows=rows.slice(0,+l[1]);
    html='<div class="table-wrap"><table><thead><tr>'+(db.tables[table].columns.map(c=>`<th>${c}</th>`).join(''))+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+db.tables[table].columns.map(c=>`<td>${esc(r[c])}</td>`).join('')+'</tr>').join('')+'</tbody></table></div><p class="hint">'+rows.length+' baris • '+(performance.now()-t0).toFixed(1)+' ms</p>';}
  else if(/^insert/i.test(q)){const tm=q.match(/into\s+(\w+)/i);if(tm&&db.tables[tm[1]]){const vals=[...q.matchAll(/'([^']*)'/g)].map(x=>x[1]);const t=db.tables[tm[1]];const obj={id:Math.max(0,...t.rows.map(r=>r.id))+1};t.columns.slice(1).forEach((c,i)=>obj[c]=vals[i]||'');t.rows.push(obj);save();html='<p class="hint">✅ INSERT 0 1 — 1 baris ditambahkan ke '+tm[1]+'</p>';renderTable();}}
  else{html='<p class="hint">⚠️ Query dikenali, tapi demo ini mendukung SELECT dan INSERT sederhana. Coba contoh di atas.</p>';}
  $('sqlResult').innerHTML=html;
  $('sqlHistory').innerHTML=db.sqlHistory.map(h=>`<div onclick="loadHistory(this)">🕐 ${h.time} — ${esc(h.q)}</div>`).join('');
  log('POST','SQL dijalankan: '+q.slice(0,60));}
function loadHistory(el){$('sqlInput').value=el.textContent.split('— ')[1]||'';highlightSql();}

/* ---------- Realtime ---------- */
function renderRealtime(){$('channelList').innerHTML=db.channels.map((c,i)=>`<div class="table-row"><span>📡 <b>${esc(c.name)}</b></span><span>${c.subs} subscriber <button class="btn btn-sm" onclick="unsub(${i})">Unsubscribe</button></span></div>`).join('');
  $('onlineCount').textContent=db.presence.length;
  $('presenceList').innerHTML=db.presence.map(p=>`<div class="table-row"><span>🟢 <b>${esc(p.name)}</b></span><span>${esc(p.status)}</span></div>`).join('');}
function subscribeChannel(){const n=prompt('Nama channel:','room-'+(db.channels.length+1));if(!n)return;db.channels.push({name:n,subs:1});save();renderRealtime();log('POST','Subscribe channel '+n);toast('Subscribed ke '+n);}
function unsub(i){db.channels.splice(i,1);save();renderRealtime();}
function broadcastEvent(){const msg='Broadcast: hello dari Sally BaaS — '+new Date().toLocaleTimeString('id-ID');$('broadcastLog').insertAdjacentHTML('afterbegin',`<div class="log-line"><span class="m-rt">📣</span> ${msg}</div>`);log('POST',msg);toast('Broadcast terkirim 📣');}

/* ---------- API ---------- */
function renderApi(){$('apiUrl').textContent=db.project.url;$('anonKey').textContent=db.project.anon;
  $('jsSnippet').innerHTML=highlight(`import { createClient } from '@supabase/supabase-js'\n\nconst supabase = createClient(\n  '${db.project.url}',\n  '${db.project.anon.slice(0,24)}...'\n)\n\n// Ambil data\nconst { data, error } = await supabase\n  .from('profiles')\n  .select('*')\n  .eq('role', 'admin')\n\n// Realtime\nsupabase.channel('room-1')\n  .on('postgres_changes', { event: '*', schema: 'public' }, payload => {\n    console.log('Perubahan:', payload)\n  })\n  .subscribe()`);}
function copyText(id){navigator.clipboard.writeText($(id).textContent).then(()=>toast('Disalin ke clipboard 📋'));}
function copyCode(btn){navigator.clipboard.writeText($('jsSnippet').textContent).then(()=>toast('Kode disalin 📋'));}
function revealKey(){const k=$('serviceKey');k.textContent=k.textContent.includes('•')?db.project.service:'••••••••••••••••';}
function regenerateKeys(){db.project.anon='eyJhbGciOiJIUzI1NiJ9.'+Math.random().toString(36).slice(2)+'anon';db.project.service='eyJhbGciOiJIUzI1NiJ9.'+Math.random().toString(36).slice(2)+'service';save();renderApi();toast('API keys diregenerasi 🔄');}

/* ---------- Logs & Settings ---------- */
function renderLogs(){const f=$('logFilter')?.value||'all';
  $('allLogs').innerHTML=db.logs.filter(l=>f==='all'||l.type===f||(f==='ERROR'&&l.type==='ERROR')).map(l=>`<div class="log-line"><span style="color:#6b7280">${l.t}</span> <span class="m-${l.type==='GET'?'get':l.type==='POST'?'post':l.type==='AUTH'?'auth':'err'}">${l.type}</span> ${esc(l.msg)}</div>`).join('')||'<p class="hint">Belum ada log.</p>';}
function switchProject(){const n=prompt('Nama project baru:',db.project.name);if(n){db.project.name=n;$('projectNameLabel').textContent=n;$('setName').value=n;save();toast('Project diubah jadi '+n);}}
function saveSettings(e){e.preventDefault();db.project.name=$('setName').value;save();$('projectNameLabel').textContent=db.project.name;toast('Pengaturan disimpan ✅');}
function resetDemo(){if(!confirm('Reset SEMUA data demo ke awal?'))return;localStorage.removeItem(LS);db=seed();save();location.reload();}

/* ---------- Init ---------- */
$('projectNameLabel').textContent=db.project.name;$('setName').value=db.project.name;
renderTable();renderAuth();renderStorage();renderApi();renderRealtime();renderLogs();updateStats();highlightSql();drawChart();
$('sqlHistory').innerHTML=db.sqlHistory.map(h=>`<div>🕐 ${h.time} — ${esc(h.q)}</div>`).join('');
window.addEventListener('resize',drawChart);
log('GET','Dashboard dibuka — project '+db.project.name);
