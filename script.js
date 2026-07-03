const DEADLINE = new Date('2026-07-10T23:59:00');
const STORAGE_KEY = 'fst_reintegration_requests_v2';
const APPS_SCRIPT_URL = ''; // ضع رابط Google Apps Script هنا لاحقًا إذا أردت الحفظ في Google Sheets

function pad(n){return String(n).padStart(2,'0')}
function getRequests(){return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]')}
function setRequests(data){localStorage.setItem(STORAGE_KEY,JSON.stringify(data))}
function makeReceipt(){const d=new Date();return `RI-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${Math.random().toString(36).slice(2,7).toUpperCase()}`}

function updateCountdown(){
  const el=document.getElementById('countdown'); if(!el) return;
  const now=new Date(); let diff=DEADLINE-now;
  if(diff<=0){el.innerHTML='<div class="closed"><strong>مغلقة</strong><span>انتهى أجل الإيداع</span></div>'; const f=document.getElementById('reintegrationForm'); if(f){f.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=true)} return;}
  const days=Math.floor(diff/86400000); diff%=86400000;
  const hours=Math.floor(diff/3600000); diff%=3600000;
  const mins=Math.floor(diff/60000); diff%=60000;
  const secs=Math.floor(diff/1000);
  el.innerHTML=`<div><strong>${days}</strong><span>يوم</span></div><div><strong>${pad(hours)}</strong><span>ساعة</span></div><div><strong>${pad(mins)}</strong><span>دقيقة</span></div><div><strong>${pad(secs)}</strong><span>ثانية</span></div>`;
}
setInterval(updateCountdown,1000); updateCountdown();

const prev=document.getElementById('previousReintegration');
if(prev){prev.addEventListener('change',()=>{document.getElementById('previousYearWrap').classList.toggle('hidden',prev.value!=='نعم')})}

const form=document.getElementById('reintegrationForm');
if(form){
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    if(new Date()>DEADLINE){alert('انتهى أجل إيداع الطلبات.');return;}
    const fd=new FormData(form); const data=Object.fromEntries(fd.entries());
    data.receipt=makeReceipt(); data.createdAt=new Date().toLocaleString('ar-DZ'); data.isoDate=new Date().toISOString();
    const arr=getRequests(); arr.unshift(data); setRequests(arr);
    if(APPS_SCRIPT_URL){try{await fetch(APPS_SCRIPT_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})}catch(err){console.warn(err)}}
    document.getElementById('receiptBox').innerHTML=`<strong>رقم الوصل:</strong> ${data.receipt}<br><strong>الطالب:</strong> ${data.lastName} ${data.firstName}<br><strong>رقم التسجيل:</strong> ${data.matricule}<br><strong>تاريخ الإيداع:</strong> ${data.createdAt}<br><small>لا يعني استلام الطلب قبول إعادة الإدماج.</small>`;
    document.getElementById('receiptModal').hidden=false;
    form.reset();
  });
}
const closeModal=document.getElementById('closeModal'); if(closeModal){closeModal.onclick=()=>document.getElementById('receiptModal').hidden=true}

function renderAdmin(){
  const table=document.querySelector('#requestsTable tbody'); if(!table) return;
  const q=(document.getElementById('searchInput')?.value||'').trim().toLowerCase();
  const all=getRequests();
  const filtered=all.filter(r=>[r.receipt,r.firstName,r.lastName,r.matricule,r.department,r.speciality].join(' ').toLowerCase().includes(q));
  table.innerHTML=filtered.map(r=>`<tr><td>${r.receipt||''}</td><td>${r.lastName||''} ${r.firstName||''}</td><td>${r.matricule||''}</td><td>${r.department||''}</td><td>${r.level||''}</td><td>${r.requestType||''}</td><td>${r.createdAt||''}</td><td>${r.docsLink?`<a href="${r.docsLink}" target="_blank">فتح</a>`:'-'}</td></tr>`).join('') || '<tr><td colspan="8">لا توجد طلبات محفوظة في هذا الجهاز.</td></tr>';
  const today=new Date().toISOString().slice(0,10);
  const abandon=all.filter(r=>r.requestType==='تخلي عن التكوين').length;
  const excluded=all.filter(r=>r.requestType==='إقصاء بسبب التخلي عن التكوين').length;
  const todayCount=all.filter(r=>(r.isoDate||'').slice(0,10)===today).length;
  document.getElementById('totalCount').textContent=all.length;
  document.getElementById('abandonCount').textContent=abandon;
  document.getElementById('excludedCount').textContent=excluded;
  document.getElementById('todayCount').textContent=todayCount;
}
renderAdmin();
const searchInput=document.getElementById('searchInput'); if(searchInput){searchInput.addEventListener('input',renderAdmin)}
const exportBtn=document.getElementById('exportCsv'); if(exportBtn){exportBtn.addEventListener('click',()=>{
  const rows=getRequests(); if(!rows.length){alert('لا توجد بيانات للتصدير');return;}
  const cols=['receipt','createdAt','lastName','firstName','birthDate','matricule','nin','phone','email','department','speciality','level','lastYear','requestType','previousReintegration','previousYear','reasons','justification','docsLink'];
  const csv='\ufeff'+[cols.join(';'),...rows.map(r=>cols.map(c=>`"${String(r[c]||'').replaceAll('"','""')}"`).join(';'))].join('\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='reintegration_requests.csv'; a.click(); URL.revokeObjectURL(a.href);
})}
const clearBtn=document.getElementById('clearData'); if(clearBtn){clearBtn.addEventListener('click',()=>{if(confirm('هل تريد مسح البيانات المحلية من هذا الجهاز؟')){localStorage.removeItem(STORAGE_KEY);renderAdmin()}})}
