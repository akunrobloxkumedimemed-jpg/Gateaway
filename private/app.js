const rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dt=s=>s?new Date(s).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'-';
let me=null,days=7;const P={};
const IC={dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',merchants:'<path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M9 20v-6h6v6"/>',transaksi:'<path d="M7 17L17 7M8 7h9v9"/>',mutasi:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',uji:'<path d="M9 3h6M10 3v6L4 20h16l-6-11V3"/>',keys:'<path d="M21 2l-9.6 9.6M15.5 7.5l3 3"/><circle cx="7" cy="17" r="4"/>',webhook:'<path d="M4 12h16M14 6l6 6-6 6"/>',profil:'<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/>',pengaturan:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',billing:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',docs:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',x:'<path d="M18 6L6 18M6 6l12 12"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',gem:'<path d="M6 3h12l4 6-10 12L2 9z"/>'};
const I=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n]||IC.info}</svg>`;
const pick=t=>/merchant|tambah/i.test(t)?'merchants':/transaksi|riwayat|invoice/i.test(t)?'transaksi':/mutasi/i.test(t)?'mutasi':/uji/i.test(t)?'uji':/key|keamanan|autentikasi/i.test(t)?'keys':/webhook/i.test(t)?'webhook':/profil|ubah/i.test(t)?'profil':/akun|paket/i.test(t)?'billing':/api|buat|cek|batal/i.test(t)?'docs':'info';
const hd=(e,t,p)=>`<div class="hd"><div class="eb">${e}</div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>`;
const tag=s=>`<span class="tag ${s}">${s}</span>`;
const tbl=(h,rows)=>`<div class="tw"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.length?rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${h.length}" class="mu" style="text-align:center;padding:22px">Belum ada data.</td></tr>`}</table></div>`;
const card=(t,body,sub)=>`<div class="card"><div class="ch"><span class="ic">${I(pick(t))}</span><h2>${t}</h2></div>${sub?`<p class="mu" style="margin:0 0 10px">${sub}</p>`:''}${body}</div>`;
const MENU=[['Ruang kerja',[['dashboard','Dashboard'],['merchants','Merchant QRIS'],['transaksi','Transaksi'],['mutasi','Mutasi masuk'],['uji','Uji pembayaran'],['keys','API Keys'],['webhook','Log webhook']]],['Pengaturan',[['profil','Profil'],['pengaturan','Pengaturan'],['billing','Billing'],['docs','Dokumentasi API']]]];
F.nav=o=>{$('#nav').classList.toggle('o',o);$('#ov').classList.toggle('o',o)};
function shell(){
 $('#app').innerHTML=`<div id="ov" onclick="F.nav(false)"></div><nav id="nav"><div class="nb"><span class="lg">PAY<i>GATE</i></span><button class="ib" onclick="F.nav(false)">${I('x')}</button></div><div class="sub2">PAYMENT AUTOMATION</div>${MENU.map(([g,l])=>`<small>${g.toUpperCase()}</small>`+l.map(([k,n])=>`<a href="#/${k}" data-k="${k}">${I(k)}${n}</a>`).join('')).join('')}<small></small><a href="#" onclick="F.out();return false">${I('x')}Keluar</a></nav>
 <div class="top"><button class="ib" onclick="F.nav(true)">${I('menu')}</button><b id="ttl"></b><button class="ib" onclick="F.theme()">${I('sun')}</button><span class="pill">${esc(me.plan)}</span><span class="av">${esc((me.name||'A')[0].toUpperCase())}</span><a class="ib" href="#/billing">${I('billing')}</a></div><main id="main"></main><footer>© PAYGATE · Otomasi pembayaran · <a href="#/docs">Dokumentasi API</a> · Perusahaan independen.</footer>`}
F.theme=()=>{const r=document.documentElement,l=r.dataset.theme==='light'?'dark':'light';r.dataset.theme=l;try{localStorage.setItem('th',l)}catch(e){}};
try{const th=localStorage.getItem('th');if(th)document.documentElement.dataset.theme=th}catch(e){}
async function route(){
 const k=(location.hash.slice(2)||'dashboard').split('?')[0],f=P[k]||P.dashboard;F.nav(false);
 document.querySelectorAll('#nav a[data-k]').forEach(a=>a.classList.toggle('on',a.dataset.k===k));
 const n=MENU.flatMap(x=>x[1]).find(x=>x[0]===k);$('#ttl').textContent=n?n[1]:'Dashboard';
 $('#main').innerHTML='<p class="mu">Memuat...</p>';
 try{$('#main').innerHTML=await f()}catch(e){$('#main').innerHTML=`<p class="er">${esc(e.message)}</p>`}}
async function start(){try{me=await api('me')}catch(e){return F.out()}shell();route()}
window.addEventListener('hashchange',()=>tok&&me&&route());
const reload=()=>route();
const invRow=o=>[esc(o.id),esc(o.order_id),rp(o.amount),tag(o.status)+(o.env==='sandbox'?' <span class="tag">sandbox</span>':''),dt(o.created_at)];
P.dashboard=async()=>{
 const[o,mc]=await Promise.all([api('invoices?days='+days+'&limit=1000'),api('merchants')]);
 const live=o.filter(x=>x.env==='live'&&x.status==='paid'),sb=o.filter(x=>x.env==='sandbox'&&x.status==='paid');
 const map={};for(let i=days-1;i>=0;i--)map[new Date(Date.now()-i*864e5).toISOString().slice(5,10)]=0;
 o.forEach(x=>{const k=x.created_at.slice(5,10);if(k in map)map[k]++});
 const ks=Object.keys(map),mx=Math.max(1,...Object.values(map)),w=300/ks.length;
 const svg=`<svg viewBox="0 0 300 90" style="width:100%">${ks.map((k,i)=>{const h=map[k]/mx*70;return `<rect x="${i*w+1}" y="${80-h}" width="${Math.max(2,w-3)}" height="${h}" rx="2" fill="var(--ac)"/>`}).join('')}<text x="0" y="90" font-size="7" fill="var(--mu)">${ks[0]}</text><text x="300" y="90" font-size="7" text-anchor="end" fill="var(--mu)">${ks[ks.length-1]}</text></svg>`;
 return `<div class="tabs">${[7,30,90].map(d=>`<button class="${d===days?'':'g'} sm" onclick="days=${d};route()">${d} hari</button>`).join('')}</div>
 <div class="grid" style="margin-bottom:14px"><div class="st"><span class="mu">Invoice dibuat</span><b>${o.length}</b></div><div class="st"><span class="mu">Paid live</span><b>${live.length}</b></div><div class="st"><span class="mu">Nominal paid live</span><b>${rp(live.reduce((a,x)=>a+x.amount,0))}</b></div><div class="st"><span class="mu">Paid sandbox</span><b>${sb.length}</b></div></div>
 ${card('Invoice per hari',svg)}
 ${card('Status sistem',`<div class="row"><span>API & dashboard</span><span class="tag on">ONLINE</span></div><div class="row"><span>Merchant terdaftar</span><b>${mc.length}</b></div><div class="row"><span>Konfirmasi DANA</span><span class="tag ${mc.length?'on':'cancelled'}">${mc.length?'DIKONFIGURASI':'BELUM ADA MERCHANT'}</span></div>`)}
 ${card('Transaksi terbaru',tbl(['Invoice','Order ID','Nominal','Status','Waktu'],o.slice(0,8).map(invRow)),'Delapan transaksi terakhir')}
 <a href="#/transaksi">Semua transaksi →</a>`};
P.merchants=async()=>{
 const l=await api('merchants');
 return hd('Merchant','Merchant DANA','Pasang QRIS DANA untuk pembayaran dan konfirmasi otomatis.')+card('Tambah merchant',`<form onsubmit="return F.addM(event)"><label>Nama merchant</label><input name="name" required><label>Gambar QRIS DANA</label><input type="file" accept="image/*" onchange="F.scanQR(this)"><textarea name="qris" rows="3" placeholder="Otomatis terisi setelah upload gambar QRIS" style="width:100%;word-break:break-all" required></textarea><button>Tambah merchant</button></form>`)+
 card('Merchant terdaftar',l.length?l.map(m=>`<div class="row" style="display:block"><b>${esc(m.name)}</b> <span class="${m.qris?'ok':'er'}">${m.qris?'QRIS terpasang':'QRIS belum dipasang'}</span><div class="mu" style="margin:6px 0">Token notifikasi (MacroDroid):</div><code style="word-break:break-all">${esc(m.notify_token)}</code><details style="margin-top:8px"><summary class="mu">${m.qris?'Ganti':'Pasang'} QRIS</summary><form onsubmit="return F.addM(event)"><input type="hidden" name="id" value="${m.id}"><label>Gambar QRIS DANA</label><input type="file" accept="image/*" onchange="F.scanQR(this)"><textarea name="qris" rows="3" placeholder="Otomatis terisi setelah upload gambar QRIS" style="width:100%;word-break:break-all" required></textarea><button class="sm">Simpan QRIS</button></form></details><div style="margin-top:8px"><button class="d sm" onclick="F.delM('${m.id}')">Hapus</button></div></div>`).join('')+`<p class="mu">MacroDroid: trigger notifikasi DANA → HTTP POST <code>${location.origin}/api/notify</code>, header <code>x-merchant-token: &lt;token&gt;</code>, body JSON <code>{"text":"[notification_text]"}</code></p>`:'<p class="mu">Belum ada merchant.</p>')};
F.addM=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));try{await api('merchants','POST',d);toast(d.id?'QRIS disimpan':'Merchant ditambah');reload()}catch(x){toast(x.message)}return false};
F.scanQR=async inp=>{const f=inp.files[0],ta=inp.form.querySelector('textarea[name=qris]');if(!f)return;
 try{if(!window.jsQR)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js';s.onload=ok;s.onerror=()=>no(new Error('Gagal memuat pembaca QR'));document.head.appendChild(s)});
  const img=await createImageBitmap(f),k=Math.min(1,1400/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k|0;c.height=img.height*k|0;
  const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);const r=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);
  if(!r||!r.data.startsWith('000201'))throw new Error('QRIS tidak terbaca, coba crop gambar ke kotak QR-nya saja');ta.value=r.data;toast('QRIS terbaca')}catch(x){toast(x.message)}};
F.delM=async id=>{if(confirm('Hapus merchant beserta invoice-nya?')){await api('merchants?id='+id,'DELETE');reload()}};
P.transaksi=async()=>{
 const h=location.hash.split('?')[1]||'',o=await api('invoices?'+h),v=new URLSearchParams(h);
 return hd('Transaksi','Riwayat transaksi','Pantau invoice live dan sandbox.')+card('Filter',`<form onsubmit="return F.flt(event)"><label>Cari</label><input name="q" value="${esc(v.get('q')||'')}" placeholder="invoice / order id / item"><label>Status</label><select name="status"><option value="">Semua</option>${['pending','paid','expired','cancelled'].map(s=>`<option ${v.get('status')===s?'selected':''}>${s}</option>`).join('')}</select><label>Dari</label><input type="date" name="from" value="${esc(v.get('from')||'')}"><label>Sampai</label><input type="date" name="to" value="${esc(v.get('to')||'')}"><button>Terapkan filter</button></form><button class="g full" onclick="location.hash='#/transaksi'">Reset</button>`)+
 card('Riwayat transaksi',tbl(['Invoice','Order ID','Nominal','Status','Waktu','Aksi'],o.map(x=>invRow(x).concat([x.status==='pending'?`<button class="sm" onclick="F.act('${x.id}','paid')">Paid</button> <button class="g sm" onclick="F.act('${x.id}','cancel')">Cancel</button> <a href="/pay/${x.id}" target="_blank">Buka</a>`:`<a href="/pay/${x.id}" target="_blank">Buka</a>`]))),`${o.length} invoice. Paid menyelesaikan invoice secara manual, pastikan dana sudah masuk.`)};
F.flt=e=>{e.preventDefault();const p=new URLSearchParams();for(const[k,v]of new FormData(e.target))if(v)p.set(k,v);location.hash='#/transaksi?'+p;return false};
F.act=async(id,a)=>{if(!confirm(a==='paid'?'Tandai PAID? Pastikan dana sudah masuk.':'Batalkan invoice?'))return;try{await api('invoices/'+id+'/'+a,'POST');toast('Berhasil');reload()}catch(x){toast(x.message)}};
P.mutasi=async()=>{const l=await api('mutations');return hd('Riwayat','Mutasi masuk','Notifikasi dana masuk dari MacroDroid dan invoice yang terkonfirmasi.')+card('Mutasi masuk',tbl(['Waktu','Nominal','Invoice','Notifikasi'],l.map(x=>[dt(x.created_at),rp(x.amount),x.invoice_id?esc(x.invoice_id):'<span class="mu">tidak cocok</span>',esc((x.text||'').slice(0,60))])),'Notifikasi dana masuk dari MacroDroid')};
P.uji=async()=>{const mc=await api('merchants');
 if(!mc.length)return card('Uji pembayaran','<p class="mu">Tambahkan merchant dulu.</p>');
 return hd('Sandbox','Uji pembayaran','Coba alur bayar tanpa uang sungguhan.')+card('Uji pembayaran',`<form onsubmit="return F.test(event)"><label>Merchant</label><select name="merchant_id">${mc.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><label>Nominal (Rp)</label><input name="amount" type="number" value="10000" min="1000"><button>Buat invoice sandbox</button></form><div id="tr"></div>`,'Invoice sandbox tidak dihitung sebagai nominal live.')};
F.test=async e=>{e.preventDefault();try{const o=await api('test','POST',Object.fromEntries(new FormData(e.target)));
 $('#tr').innerHTML=`<div class="row" style="margin-top:12px"><span>Invoice</span><b>${o.id}</b></div><div class="row"><span>Total</span><b>${rp(o.amount)}</b></div><div style="margin-top:12px;display:flex;gap:8px"><a class="btn" href="/pay/${o.id}" target="_blank">Buka halaman bayar</a><button class="g" onclick="F.act('${o.id}','paid')">Simulasi paid</button></div>`}catch(x){toast(x.message)}return false};
P.keys=async()=>{const[k,mc]=await Promise.all([api('keys'),api('merchants')]);
 return hd('Integrasi','API Keys','Kelola kunci akses untuk backend Anda.')+card('Keamanan API','<p class="mu">Jangan simpan API Key di frontend atau kirim lewat URL. Pakai header <code>X-API-Key</code> dari backend.</p><a href="#/docs">Lihat dokumentasi API →</a>')+
 card('Buat API Key',mc.length?`<form onsubmit="return F.addK(event)"><label>Nama</label><input name="name" placeholder="Bot / Website" required><label>Merchant</label><select name="merchant_id">${mc.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><button>Buat key</button></form><div id="nk"></div>`:'<p class="mu">Tambahkan merchant terlebih dahulu.</p>')+
 card('API Key Anda',tbl(['Nama','Prefix','Dibuat',''],k.map(x=>[esc(x.name),esc(x.prefix)+'…',dt(x.created_at),`<button class="d sm" onclick="F.delK('${x.id}')">Hapus</button>`])))};
F.addK=async e=>{e.preventDefault();try{const d=await api('keys','POST',Object.fromEntries(new FormData(e.target)));$('#nk').innerHTML=`<p class="mu" style="margin-top:12px">Salin sekarang, tidak ditampilkan lagi:</p><code style="word-break:break-all">${d.key}</code>`}catch(x){toast(x.message)}return false};
F.delK=async id=>{if(confirm('Hapus API key?')){await api('keys?id='+id,'DELETE');reload()}};
P.webhook=async()=>{const l=await api('webhooks');return hd('Integrasi','Log webhook','Riwayat pengiriman webhook ke aplikasi Anda.')+card('Log webhook',tbl(['Waktu','Invoice','Status','URL'],l.map(x=>[dt(x.created_at),esc(x.order_id),`<span class="${x.status_code>=200&&x.status_code<300?'ok':'er'}">${x.status_code||'gagal'}</span>`,esc(x.url)])))};
P.profil=async()=>hd('Akun','Profil','')+card(esc(me.name),`<p class="mu">${esc(me.email)} · paket ${esc(me.plan)}<br>Bergabung: ${dt(me.created_at)}</p>`)+
 card('Ubah profil',`<form onsubmit="return F.prof(event)"><label>Nama</label><input name="name" value="${esc(me.name)}"><label>Email</label><input name="email" type="email" value="${esc(me.email)}"><label>Kata sandi baru (opsional)</label><input name="password" type="password" minlength="6"><button>Simpan perubahan</button></form>`);
F.prof=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(e.target));if(!b.password)delete b.password;try{me=await api('me','POST',b);toast('Tersimpan');boot()}catch(x){toast(x.message)}return false};
P.pengaturan=async()=>{const s=await api('settings');
 return hd('Pengaturan','Pengaturan','Atur notifikasi webhook ke aplikasi Anda.')+card('Webhook',`<form onsubmit="return F.set(event)"><label>URL webhook</label><input name="webhook_url" type="url" value="${esc(s.webhook_url||'')}" placeholder="https://app-anda.com/webhook"><button>Simpan</button></form><p class="mu" style="margin-top:12px">Dikirim POST JSON saat invoice paid, dengan header <code>X-Signature: sha256=HMAC(body, secret)</code>.</p><label>Webhook secret</label><code style="word-break:break-all">${esc(s.webhook_secret)}</code>`)};
F.set=async e=>{e.preventDefault();try{await api('settings','POST',Object.fromEntries(new FormData(e.target)));toast('Tersimpan')}catch(x){toast(x.message)}return false};
P.billing=async()=>hd('Paket akses live','Billing','Pilih paket untuk merchant dan API Key Anda.')+card('Status akun',`<div class="row"><span>Paket</span><b>${esc(me.plan)}</b></div><div class="row"><span>Berlaku sampai</span><b>${dt(me.plan_until)}</b></div>`,'Penagihan dan perpanjangan paket belum diaktifkan.');
P.docs=async()=>{const o=location.origin;return hd('Dokumentasi developer','API PAYGATE','Buat invoice, cek status, dan batalkan invoice dari bot atau website Anda.')+
 card('Autentikasi',`<p class="mu">Header <code>X-API-Key</code> pada request server-side. Base URL: <code>${o}</code></p>`)+
 card('1. Buat invoice',`<pre>POST /api/v1/payments
X-API-Key: pgk_xxx
Content-Type: application/json

{"order_id":"ORDER-123","amount":15000,
 "expires_minutes":15,"environment":"live"}</pre><p class="mu">Respons: invoice_id, amount (sudah + kode unik), status, expires_at, pay_url.</p>`)+
 card('2. Cek status',`<pre>GET /api/v1/payments/{invoice_id}
X-API-Key: pgk_xxx</pre>`)+card('3. Batalkan',`<pre>POST /api/v1/payments/{invoice_id}/cancel
X-API-Key: pgk_xxx</pre>`)+
 card('4. Webhook',`<pre>POST {URL webhook Anda}
X-Signature: sha256=&lt;hmac&gt;

{"event":"payment.paid","invoice_id":"...","order_id":"ORDER-123","amount":15042,"status":"paid"}</pre>`)};
start();
