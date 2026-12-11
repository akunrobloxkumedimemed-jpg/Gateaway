const crypto=require('crypto');
const U=process.env.SUPABASE_URL,K=process.env.SUPABASE_SERVICE_KEY,S=process.env.APP_SECRET||'';
async function db(p,o={}){const r=await fetch(`${U}/rest/v1/${p}`,{...o,headers:{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json',Prefer:'return=representation',...(o.headers||{})}});const t=await r.text();if(!r.ok)throw new Error(t||r.statusText);return t?JSON.parse(t):[]}
const q=encodeURIComponent,sha=s=>crypto.createHash('sha256').update(s).digest('hex'),rand=n=>crypto.randomBytes(n).toString('hex');
const mac=p=>crypto.createHmac('sha256',S).update(p).digest('base64url');
const sign=d=>{const p=Buffer.from(JSON.stringify({...d,exp:Date.now()+30*864e5})).toString('base64url');return p+'.'+mac(p)};
const verify=t=>{try{const[p,s]=String(t).split('.');if(mac(p)!==s)return null;const d=JSON.parse(Buffer.from(p,'base64url'));return d.exp>Date.now()?d:null}catch{return null}};
const hash=(pw,salt=rand(8))=>salt+':'+crypto.scryptSync(pw,salt,32).toString('hex');
const check=(pw,h)=>hash(pw,h.split(':')[0])===h;
function parseAmt(b){if(b.amount)return parseInt(String(b.amount).replace(/\D/g,''),10);const m=String(b.text||'').match(/Rp\.?\s*([\d.,]+)/i);if(!m)return 0;return parseInt(m[1].replace(/[.,]\d{2}$/,'').replace(/[.,]/g,''),10)||0}
async function get(id){const[o]=await db(`invoices?id=eq.${q(id)}`);if(o&&o.status==='pending'&&new Date(o.expires_at)<new Date()){await db(`invoices?id=eq.${q(id)}`,{method:'PATCH',body:JSON.stringify({status:'expired'})});o.status='expired'}return o}
async function create({user_id,merchant_id,order_id,item,amount,minutes=15,env='live'}){
 const now=new Date();
 await db(`invoices?status=eq.pending&expires_at=lt.${now.toISOString()}`,{method:'PATCH',body:JSON.stringify({status:'expired'})});
 const act=await db(`invoices?status=eq.pending&merchant_id=eq.${merchant_id}&select=amount`);
 const used=new Set(act.map(x=>x.amount));let total=0;
 for(let i=0;i<60;i++){const c=amount+1+Math.floor(Math.random()*99);if(!used.has(c)){total=c;break}}
 if(!total)throw new Error('Sistem sibuk, coba lagi');
 const id='INV'+Date.now().toString(36).toUpperCase()+Math.floor(Math.random()*99);
 const[o]=await db('invoices',{method:'POST',body:JSON.stringify({id,user_id,merchant_id,order_id,item,base_amount:amount,amount:total,env,expires_at:new Date(now.getTime()+minutes*6e4).toISOString()})});
 return o}
async function hook(o){
 const[u]=await db(`users?id=eq.${o.user_id}&select=webhook_url,webhook_secret`);if(!u||!u.webhook_url)return;
 const body=JSON.stringify({event:'payment.paid',invoice_id:o.id,order_id:o.order_id,amount:o.amount,environment:o.env,status:'paid',paid_at:o.paid_at});
 const sig=crypto.createHmac('sha256',u.webhook_secret||'').update(body).digest('hex');let code=0;
 try{const r=await fetch(u.webhook_url,{method:'POST',headers:{'Content-Type':'application/json','X-Signature':'sha256='+sig},body});code=r.status}catch{}
 await db('webhook_logs',{method:'POST',body:JSON.stringify({user_id:o.user_id,order_id:o.id,url:u.webhook_url,status_code:code,payload:body})})}
const out=(o,req)=>({invoice_id:o.id,order_id:o.order_id,amount:o.amount,status:o.status,environment:o.env,expires_at:o.expires_at,pay_url:`https://${req.headers.host}/pay/${o.id}`});
function crc(s){let c=0xFFFF;for(let i=0;i<s.length;i++){c^=s.charCodeAt(i)<<8;for(let j=0;j<8;j++)c=c&0x8000?((c<<1)^0x1021)&0xFFFF:(c<<1)&0xFFFF}return c.toString(16).toUpperCase().padStart(4,'0')}
function tlv(s){const t=[];let i=0;while(i<s.length){const id=s.substr(i,2),n=parseInt(s.substr(i+2,2),10);if(!/^\d\d$/.test(id)||isNaN(n))throw new Error('QRIS tidak valid');t.push([id,s.substr(i+4,n)]);i+=4+n}return t}
function qrisOk(s){s=String(s||'').trim();if(!s.startsWith('000201')||!s.includes('5802ID')||!/6304[0-9A-F]{4}$/i.test(s))return false;return crc(s.slice(0,-4))===s.slice(-4).toUpperCase()}
function qrisDyn(s,amount){let o='';for(const[id,v]of tlv(String(s).trim())){if(id==='54'||id==='63')continue;if(id==='58'){const a=String(amount);o+='54'+String(a.length).padStart(2,'0')+a}o+=id+String((id==='01'?'12':v).length).padStart(2,'0')+(id==='01'?'12':v)}o+='6304';return o+crc(o)}
module.exports={qrisOk,qrisDyn,db,q,sha,rand,sign,verify,hash,check,parseAmt,get,create,hook,out};
