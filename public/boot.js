const $=s=>document.querySelector(s);
let tok=null;try{tok=localStorage.getItem('t')}catch(e){}
const F={};window.F=F;
function toast(m){const t=$('#toast');t.textContent=m;t.className='show';setTimeout(()=>t.className='',2600)}
async function api(p,m='GET',b){
 const r=await fetch('/api/'+p,{method:m,headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:b?JSON.stringify(b):undefined});
 const d=await r.json().catch(()=>({}));
 if(r.status===401&&tok&&!/^(login|register)/.test(p)){F.out();throw new Error(d.error)}
 if(!r.ok)throw new Error(d.error||'Gagal');return d}
const GEM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 12L2 9z"/></svg>';
function authView(reg){
 $('#app').innerHTML=`<div class="card auth"><span class="ic">${GEM}</span><h1>${reg?'Daftar gratis':'Selamat datang kembali'}</h1><p class="mu">${reg?'Buat akun baru.':'Masukkan email dan kata sandi Anda.'}</p>
 <form id="f">${reg?'<label>Nama</label><input name="name" required>':''}<label>Email</label><input name="email" type="email" required><label>Kata sandi</label><input name="password" type="password" minlength="6" required><button>${reg?'Daftar':'Masuk'}</button></form>
 <p class="mu" style="margin-top:14px">${reg?'Sudah punya akun?':'Belum punya akun?'} <a href="#" id="sw">${reg?'Masuk':'Daftar gratis'}</a></p></div>`;
 $('#sw').onclick=e=>{e.preventDefault();authView(!reg)};
 $('#f').onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(e.target));
  try{const d=await api(reg?'register':'login','POST',b);tok=d.token;localStorage.setItem('t',tok);boot()}catch(x){toast(x.message)}}}
F.out=()=>{try{localStorage.removeItem('t')}catch(e){}location.reload()};
async function boot(){
 if(!tok)return authView(false);
 try{const r=await fetch('/api/app',{headers:{Authorization:'Bearer '+tok}});if(!r.ok)throw 0;
  const s=document.createElement('script');s.textContent=await r.text();document.head.appendChild(s)}catch(e){F.out()}
}
boot();
