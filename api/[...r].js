const L=require('./_lib');
module.exports=async(req,res)=>{
const u=new URL(req.url,'http://x'),Q=Object.fromEntries(u.searchParams),p=(Q.__p||u.pathname.split('/').slice(2).join('/')).split('/').filter(Boolean),path=p.join('/'),m=req.method;let b={};try{b=req.body||{}}catch(e){}if(typeof b==='string')b={text:b};
const ok=d=>res.json(d),er=(c,e)=>res.status(c).json({error:e}),{db,q}=L,J=JSON.stringify;
res.setHeader('Cache-Control','no-store');
try{
if(path==='register'&&m==='POST'){
 if(process.env.ALLOW_REGISTER!=='true'&&(await db('users?select=id&limit=1')).length)return er(403,'Pendaftaran ditutup');
 const email=String(b.email||'').trim().toLowerCase();
 if(!/^\S+@\S+\.\S+$/.test(email)||String(b.password||'').length<6)return er(400,'Email / kata sandi (min 6) tidak valid');
 if((await db(`users?email=eq.${q(email)}&select=id`)).length)return er(400,'Email sudah terdaftar');
 const[u]=await db('users',{method:'POST',body:J({email,name:String(b.name||'').slice(0,60)||email.split('@')[0],pass:L.hash(b.password)})});
 return ok({token:L.sign({uid:u.id})})}
if(path==='login'&&m==='POST'){
 const[u]=await db(`users?email=eq.${q(String(b.email||'').trim().toLowerCase())}`);
 if(!u||!L.check(String(b.password||''),u.pass))return er(401,'Email atau kata sandi salah');
 return ok({token:L.sign({uid:u.id})})}
if(p[0]==='pay'&&p[1]){
 const o=await L.get(p[1]);if(!o)return er(404,'tidak ditemukan');
 const[mc]=await db(`merchants?id=eq.${o.merchant_id}&select=name,qris`);
 let qr=null;if(o.status==='pending'&&mc&&mc.qris){try{qr=L.qrisDyn(mc.qris,o.amount)}catch{}}
 return ok({id:o.id,item:o.item,amount:o.amount,status:o.status,expires_at:o.expires_at,env:o.env,merchant:mc&&mc.name,qris:qr})}
if(path==='notify'&&m==='POST'){
 const tk=req.headers['x-merchant-token']||Q.token;
 const[mc]=await db(`merchants?notify_token=eq.${q(String(tk||''))}`);if(!mc)return er(401,'unauthorized');
 const amt=L.parseAmt(b);if(!amt){await db('mutations',{method:'POST',body:J({user_id:mc.user_id,merchant_id:mc.id,amount:0,text:String(b.text||'').slice(0,300)})});return er(400,'nominal tidak terbaca')}
 const now=new Date().toISOString();
 const rows=await db(`invoices?status=eq.pending&merchant_id=eq.${mc.id}&amount=eq.${amt}&expires_at=gt.${now}`,{method:'PATCH',body:J({status:'paid',paid_at:now})});
 await db('mutations',{method:'POST',body:J({user_id:mc.user_id,merchant_id:mc.id,amount:amt,text:String(b.text||'').slice(0,300),invoice_id:rows[0]?rows[0].id:null})});
 if(rows[0])await L.hook(rows[0]);
 return ok({matched:rows.length,id:rows[0]?rows[0].id:null})}
if(p[0]==='v1'&&p[1]==='payments'){
 const[k]=await db(`api_keys?hash=eq.${L.sha(String(req.headers['x-api-key']||''))}`);if(!k)return er(401,'API key tidak valid');
 if(m==='POST'&&!p[2]){
  const amt=parseInt(b.amount,10);if(!b.order_id||!amt||amt<1000)return er(400,'order_id & amount (min 1000) wajib');
  const o=await L.create({user_id:k.user_id,merchant_id:k.merchant_id,order_id:String(b.order_id).slice(0,60),item:String(b.item||b.order_id).slice(0,80),amount:amt,minutes:Math.min(+b.expires_minutes||15,1440),env:b.environment==='sandbox'?'sandbox':'live'});
  return ok(L.out(o,req))}
 if(p[2]){
  const o=await L.get(p[2]);if(!o||o.user_id!==k.user_id)return er(404,'tidak ditemukan');
  if(m==='POST'&&p[3]==='cancel'){if(o.status!=='pending')return er(400,'bukan pending');await db(`invoices?id=eq.${o.id}`,{method:'PATCH',body:J({status:'cancelled'})});o.status='cancelled'}
  return ok(L.out(o,req))}
 return er(404,'not found')}
const s=L.verify((req.headers.authorization||'').replace('Bearer ',''));if(!s)return er(401,'Silakan login terlebih dahulu');
const uid=s.uid;
if(path==='app'){res.setHeader('Content-Type','application/javascript; charset=utf-8');return res.send(require('fs').readFileSync(require('path').join(process.cwd(),'private','app.js'),'utf8'))}
if(path==='me'){
 if(m==='POST'){const u={};if(b.name)u.name=String(b.name).slice(0,60);if(b.email)u.email=String(b.email).trim().toLowerCase();
  if(b.password){if(b.password.length<6)return er(400,'Kata sandi min 6');u.pass=L.hash(b.password)}
  await db(`users?id=eq.${uid}`,{method:'PATCH',body:J(u)})}
 const[u]=await db(`users?id=eq.${uid}&select=id,email,name,plan,plan_until,created_at`);return ok(u)}
if(path==='settings'){
 if(m==='POST')await db(`users?id=eq.${uid}`,{method:'PATCH',body:J({webhook_url:b.webhook_url||null})});
 const[u]=await db(`users?id=eq.${uid}&select=webhook_url,webhook_secret`);return ok(u)}
if(path==='merchants'){
 if(m==='POST'){const qr=String(b.qris||'').trim();
  if(!L.qrisOk(qr))return er(400,'Kode QRIS tidak valid. Upload ulang gambar QRIS DANA kamu.');
  if(b.id){const[r]=await db(`merchants?id=eq.${q(String(b.id))}&user_id=eq.${uid}`,{method:'PATCH',body:J({qris:qr})});if(!r)return er(404,'Merchant tidak ditemukan');return ok(r)}
  if(!b.name)return er(400,'Nama merchant wajib');
  const[r]=await db('merchants',{method:'POST',body:J({user_id:uid,name:String(b.name).slice(0,40),dana_number:String(b.dana_number||'').slice(0,20),dana_name:String(b.dana_name||'').slice(0,40),qris:qr,notify_token:L.rand(16)})});return ok(r)}
 if(m==='DELETE'){await db(`merchants?id=eq.${q(Q.id)}&user_id=eq.${uid}`,{method:'DELETE'});return ok({})}
 return ok(await db(`merchants?user_id=eq.${uid}&order=created_at.desc`))}
if(path==='keys'){
 if(m==='POST'){const[mc]=await db(`merchants?id=eq.${q(String(b.merchant_id||''))}&user_id=eq.${uid}`);if(!mc)return er(400,'Pilih merchant');
  const key='pgk_'+L.rand(20);
  await db('api_keys',{method:'POST',body:J({user_id:uid,merchant_id:mc.id,name:String(b.name||'Key').slice(0,40),prefix:key.slice(0,10),hash:L.sha(key)})});return ok({key})}
 if(m==='DELETE'){await db(`api_keys?id=eq.${q(Q.id)}&user_id=eq.${uid}`,{method:'DELETE'});return ok({})}
 return ok(await db(`api_keys?user_id=eq.${uid}&select=id,name,prefix,merchant_id,created_at&order=created_at.desc`))}
if(path==='invoices'&&m==='GET'){
 let f=`invoices?user_id=eq.${uid}&order=created_at.desc&limit=${Math.min(+Q.limit||300,1000)}`;
 if(Q.days)f+=`&created_at=gte.${new Date(Date.now()-Q.days*864e5).toISOString()}`;
 if(Q.status)f+=`&status=eq.${q(Q.status)}`;
 if(Q.from)f+=`&created_at=gte.${q(Q.from)}`;if(Q.to)f+=`&created_at=lte.${q(Q.to+'T23:59:59')}`;
 if(Q.q){const t=String(Q.q).replace(/[^\w -]/g,'');if(t)f+=`&or=(id.ilike.*${t}*,order_id.ilike.*${t}*,item.ilike.*${t}*)`}
 return ok(await db(f))}
if(p[0]==='invoices'&&p[1]&&m==='POST'){
 const o=await L.get(p[1]);if(!o||o.user_id!==uid)return er(404,'tidak ditemukan');if(o.status!=='pending')return er(400,'Invoice bukan pending');
 const st=p[2]==='paid'?'paid':'cancelled';
 const[n]=await db(`invoices?id=eq.${o.id}`,{method:'PATCH',body:J({status:st,paid_at:st==='paid'?new Date().toISOString():null})});
 if(st==='paid')await L.hook(n);return ok(n)}
if(path==='test'&&m==='POST'){
 const[mc]=await db(`merchants?id=eq.${q(String(b.merchant_id||''))}&user_id=eq.${uid}`);if(!mc)return er(400,'Pilih merchant');
 return ok(await L.create({user_id:uid,merchant_id:mc.id,order_id:'TEST-'+Date.now().toString(36),item:'Uji pembayaran',amount:Math.max(1000,parseInt(b.amount,10)||10000),env:'sandbox'}))}
if(path==='mutations')return ok(await db(`mutations?user_id=eq.${uid}&order=created_at.desc&limit=200`));
if(path==='webhooks')return ok(await db(`webhook_logs?user_id=eq.${uid}&order=created_at.desc&limit=100`));
return er(404,'not found')
}catch(e){er(500,e.message)}};
