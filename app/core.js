// Ortak yardımcılar, veri ve randevu motoru. Diğer dosyalar buradaki adları kullanır.
const $=s=>document.querySelector(s),app=$('#app'),dlg=$('#dlg');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tl=n=>(+n||0).toLocaleString('tr-TR')+'\u00a0₺';
const hm=m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const toMin=s=>{const[a,b]=s.split(':');return a*60+ +b};
const now=()=>{const s=new Date().toLocaleString('sv-SE',{timeZone:'Europe/Istanbul'});return{d:s.slice(0,10),m:toMin(s.slice(11,16))}};
const D=d=>new Date(d+'T12:00:00');
const add=(d,n)=>{const x=D(d);x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const fd=(d,o={weekday:'long',day:'numeric',month:'long'})=>D(d).toLocaleDateString('tr-TR',o);
const rel=d=>{const t=now().d;return d===t?'Bugün':d===add(t,1)?'Yarın':d===add(t,-1)?'Dün':fd(d)};
const phone=v=>{const p=String(v).replace(/\D/g,'').replace(/^(90|0)/,'');return /^5\d{9}$/.test(p)?p:null};
const fp=p=>p?`0${p.slice(0,3)} ${p.slice(3,6)} ${p.slice(6,8)} ${p.slice(8)}`:'';
const ini=n=>String(n||'?').split(' ').map(x=>x[0]).slice(0,2).join('');
const low=s=>String(s).toLocaleLowerCase('tr');
const rid=(n=12)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b%31]).join('');
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('makas.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('makas.'+k,JSON.stringify(v))}catch{}}};
const mine={get:()=>ls.get('mine',[]),add(id){ls.set('mine',[id,...this.get().filter(y=>y!==id)].slice(0,20))}};
let tt;const toast=t=>{$('#toast').textContent=t;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',4500)};
const GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'],GK=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const DUR={bekliyor:'Onay bekliyor',onayli:'Onaylı',geldi:'Salonda',tamamlandi:'Ödendi',gelmedi:'Gelmedi',iptal:'İptal',blok:'Kapalı saat'};

const IC={bell:'M6 17V11a6 6 0 0112 0v6l1.500 2h-15zM10 21h4',pin:'M12 21s7-6.500 7-11.500a7 7 0 00-14 0C5 14.500 12 21 12 21zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',tel:'M6 3h4l1.500 5-2.500 1.500a12 12 0 005.500 5.500l1.500-2.500 5 1.500v4c0 1-1 2-2 2C11 20 4 13 4 5c0-1 1-2 2-2z',go:'M5 12h14M13 6l6 6-6 6',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',cal:'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4',ticket:'M4 7h16v4a1.5 1.5 0 000 3v4H4v-4a1.5 1.5 0 000-3zM14 7v11',people:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.5a3.5 3.5 0 010 6.5M18 14.5c2.2.8 3.5 2.700 3.500 5.500',cash:'M3 7h18v11H3zM12 15a2.500 2.500 0 100-5 2.500 2.500 0 000 5M6 10v0M18 15v0',more:'M4 5h6v6H4zM14 5h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',check:'M5 12.500l4.500 4.500L19 7.500',plus:'M12 5v14M5 12h14',lock:'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3',msg:'M4 5h16v11H11l-5 4v-4H4z',box:'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9',pack:'M4 9h16v11H4zM12 9v11M4 9l2-4h12l2 4M8 14h0',chart:'M4 20h16M7 20v-7M12 20V5M17 20v-10',gear:'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5zM9 19.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',wait:'M12 21a8.500 8.500 0 100-17 8.500 8.500 0 000 17zM12 8v5l3 2',
 razor:'M5 4h14v5H5zM12 9v12M8 6.500h8',dryer:'M3 8a5 5 0 015-5h12l-2 5 2 4H8a5 5 0 01-5-4zM8 12l1.500 9h4L12 12M8 7.500h0',bottle:'M8 10h8v11H8zM10 10V6h4v4M10 6V3h5M8 15h8'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const IMG=[[/çocuk/i,'koltuk'],[/saç.*sakal/i,'hero'],[/sakal|tıraş/i,'sakal'],[/saç|kesim/i,'kesim']],pic=s=>`/img/${s.img||IMG.find(x=>x[0].test(s.name))?.[1]||'lavabo'}.jpg`;
const face=t=>/^[a-z0-9-]+$/.test(t.photo||'')?`<img class="av" src="/img/${t.photo}.jpg" alt="">`:`<span class="av">${esc(ini(t.name))}</span>`;
const catIc=c=>/erkek|sakal|berber/i.test(c)?'razor':/kad/i.test(c)?'dryer':'bottle';
const scissors=(st='')=>`<svg class="sc" style="${st}" viewBox="-110 -230 220 420" aria-hidden="true"><g class="bl a"><path d="M-9 14 C-13-60-7-150 5-226 C17-150 16-60 11 8 L-12 80 L-30 74Z" fill="#e5c29b"/><ellipse cx="-34" cy="122" rx="31" ry="46" transform="rotate(14 -34 122)" fill="none" stroke="#e5c29b" stroke-width="15"/></g><g class="bl z"><path d="M9 14 C13-60 7-150 -5-226 C-17-150-16-60-11 8 L12 80 L30 74Z" fill="#0f0f0f" stroke="#e5c29b" stroke-width="4"/><ellipse cx="34" cy="122" rx="31" ry="46" transform="rotate(-14 34 122)" fill="none" stroke="#e5c29b" stroke-width="15"/></g><circle r="8" fill="#e5c29b" stroke="#e5c29b" stroke-width="4"/></svg>`;

/* ---------- Durum ---------- */
const V={},A={};                       // V: ekranlar, A: düğme işlemleri
const S={tab:'ana',cat:'',date:now().d,range:30,q:'',find:null,solo:false,admin:null,b:null,last:null};
const DB={set:null,staff:[],services:[],appts:[],sales:[],customers:[],products:[],packages:[],owned:[],waits:[],orders:[]};
let db=null;const seen={};
const newB=o=>({step:1,svc:[],staff:'any',date:null,time:null,name:'',phone:'',note:'',grp:'',rep:0,repN:4,edit:null,adm:false,...o});S.b=newB();
const by=(k,id)=>DB[k].find(x=>x.id===id),svc=id=>by('services',id),st=id=>by('staff',id);
const actS=adm=>DB.services.filter(x=>x.active!==false&&(adm||x.online!==false)).sort((a,b)=>(a.sort||99)-(b.sort||99)),actT=()=>DB.staff.filter(x=>x.active!==false);
const cats=adm=>[...new Set(actS(adm).map(x=>x.cat))];
const live=a=>a.status!=='iptal',visit=a=>a.status!=='blok';

/* ---------- Randevu motoru ---------- */
const able=ids=>actT().filter(t=>ids.every(i=>(t.skills||[]).includes(i)));
const total=ids=>ids.map(svc).filter(Boolean).reduce((a,x)=>({min:a.min+x.min,price:a.price+x.price}),{min:0,price:0});
// Çocuk ve öğrenci indirimi: oranlar Ayarlar'dan gelir
const groups=()=>(DB.set?.groups||[]).filter(g=>g.pct>0),grpOf=id=>groups().find(g=>g.id===id),cut=(p,id)=>Math.round(p*(1-(grpOf(id)?.pct||0)/100));
const hours=d=>DB.set?.days?.[D(d).getDay()]||null;
const offDay=(t,d)=>(t.off||[]).includes(D(d).getDay());
const clash=(list,t,d,s,len,skip)=>list.some(a=>a.id!==skip&&live(a)&&a.staff===t&&a.date===d&&a.start<s+len&&s<a.start+a.dur);
function slots(d,tid,len,{skip,adm}={}){
  const h=hours(d),t=st(tid);if(!h||!t||offDay(t,d))return[];
  const n=now(),out=[],lead=adm?-30:(DB.set.lead??60);
  const min=d<n.d?1e9:d===n.d?n.m+lead:d===add(n.d,1)?n.m+lead-1440:0;
  for(let s=h.o;s+len<=h.c;s+=DB.set.step||30)if(s>=min&&!clash(DB.appts,tid,d,s,len,skip))out.push(s);
  return out}
function options(b,d){ // saat -> o saatte boş uzmanlar
  const len=total(b.svc).min,m=new Map();
  for(const t of able(b.svc))if(b.staff==='any'||t.id===b.staff)for(const s of slots(d,t.id,len,{skip:b.edit,adm:b.adm}))m.set(s,[...(m.get(s)||[]),t.id]);
  return new Map([...m].sort((a,b)=>a[0]-b[0]))}
const load=(t,d)=>DB.appts.filter(a=>a.staff===t&&a.date===d&&live(a)).reduce((n,a)=>n+a.dur,0);
const pickStaff=b=>(options(b,b.date).get(b.time)||[]).slice().sort((x,y)=>load(x,b.date)-load(y,b.date))[0];
// Tek tek seçilenleri daha ucuza getiren hazır paketi bulur
function deal(b){const p=cut(total(b.svc).price,b.grp);return actS(b.adm).filter(s=>s.parts?.length>1&&!b.svc.includes(s.id)).map(s=>{const rest=b.svc.filter(i=>!s.parts.includes(i)),has=s.parts.filter(i=>b.svc.includes(i));return{s,n:has.length===s.parts.length?has.length:0,svc:[...rest,s.id],save:p-cut(total([...rest,s.id]).price,b.grp)}}).filter(x=>x.n&&x.save>0).sort((a,b)=>b.save-a.save)[0]}
function nearest(){const s=actS()[0];if(!s)return null;const b=newB({svc:[s.id]});for(let i=0;i<14;i++){const d=add(now().d,i),o=[...options(b,d)][0];if(o)return{d,t:o[0],staff:o[1][0]}}return null}
const holder=rid(),strip=({id,...r})=>JSON.parse(JSON.stringify(r));
async function reserve(id,a){ // aynı uzman+gün kilidi: iki kişi aynı saati alamaz
  const lock=db.doc(`locks/${a.date}_${a.staff}`);let ok=false;
  for(let i=0;i<9&&!ok;i++){ok=(await lock.acquire({holder,ttlMs:5000})).acquired;if(!ok)await new Promise(r=>setTimeout(r,800))}
  if(!ok)throw{user:'Bu saate şu anda başka biri bakıyor. Birkaç saniye sonra tekrar dene.'};
  const snap=await db.collection('appts').where('date','==',a.date).get();
  if(clash(snap.docs.map(x=>({...x.data(),id:x.id})),a.staff,a.date,a.start,a.dur,id))throw{user:'Bu saat az önce doldu. Lütfen başka bir saat seç.',full:true};
  return db.doc('appts/'+id).set(a)}
const save=(k,id,o)=>db.doc(k+'/'+id).set(o),patch=(k,id,o)=>db.doc(k+'/'+id).update(o),drop=(k,id)=>db.doc(k+'/'+id).delete();
const fail=e=>toast(e?.user||(e?.code==='invalid_argument'?'Bu işlem için yetkin yok.':'Kaydedilemedi. Bağlantını kontrol edip tekrar dene.'));

/* ---------- Müşteri, borç ve paket hesapları ---------- */
const balance=p=>DB.sales.reduce((n,s)=>s.phone!==p?n:s.kind==='satis'?n+(s.due||0):s.kind==='tahsilat'?n-s.total:n,0);
const packs=(p,sid)=>DB.owned.filter(o=>o.phone===p&&o.used<o.total&&(!sid||o.svc===sid));
function custs(){const m=new Map(),g=(p,n)=>{if(!m.has(p))m.set(p,{phone:p,name:n,n:0,sum:0,no:0,last:'',next:'',l:[]});return m.get(p)};
  for(const c of DB.customers)Object.assign(g(c.id,c.name),{doc:c});
  for(const a of DB.appts)if(a.phone&&visit(a)){const c=g(a.phone,a.name);c.l.push(a);if(a.status==='tamamlandi'){c.n++;if(a.date>c.last)c.last=a.date}if(a.status==='gelmedi')c.no++;if(['onayli','bekliyor'].includes(a.status)&&a.date>=now().d&&(!c.next||a.date<c.next))c.next=a.date;if(!c.doc)c.name=a.name}
  for(const s of DB.sales)if(s.phone&&s.kind==='satis')g(s.phone,s.name).sum+=s.total;
  return[...m.values()].sort((a,b)=>a.name.localeCompare(b.name,'tr'))}

/* ---------- İletişim ve yol tarifi ---------- */
const dest=()=>{const c=DB.set||{};return c.lat&&c.lng?`${+c.lat},${+c.lng}`:`Makas İncek Erkek Kuaförü ${c.address||''}`};
const maps=k=>{const q=encodeURIComponent(dest());return{g:`https://www.google.com/maps/dir/?api=1&destination=${q}${DB.set?.placeId?'&destination_place_id='+encodeURIComponent(DB.set.placeId):''}`,a:`https://maps.apple.com/?daddr=${q}`,y:`https://yandex.com.tr/harita/?rtext=~${q}&rtt=auto`}[k]};
const ext=(h,t,i,c='o')=>`<a class="b ${c}" target="_blank" rel="noopener" href="${esc(h)}">${i?ic(i):''}${t}</a>`;
const quick=()=>{const p=DB.set?.phone;return `<div class="qk">${p?ext(`https://wa.me/90${p}?text=${encodeURIComponent('Merhaba, randevu hakkında yazıyorum.')}`,'WhatsApp','msg'):''}${ext(maps('g'),'Yol tarifi','pin')}${p?`<a class="b" href="tel:+90${esc(p)}">${ic('tel')}Ara</a>`:''}</div>`};

/* ---------- Yönetici bildirimleri ---------- */
// Müşterinin yaptığı her işlem randevunun kendisine evt/evtAt/seen olarak yazılır; ayrı kayıt gerekmez.
const SITE='/';
const evt=k=>({evt:k,evtAt:new Date().toISOString(),seen:false}),EVT={yeni:'Yeni randevu',degisti:'Saat değişti',iptal:'Müşteri iptal etti',siparis:'Yeni sipariş'};
const oSum=o=>o.items.map(x=>`${x.qty} × ${x.name}`).join(', ');
const news=()=>[...DB.appts.filter(a=>a.evt),...DB.orders.map(o=>({...o,evt:'siparis',evtAt:o.at,order:true,title:oSum(o)}))].filter(a=>a.evtAt).sort((a,b)=>b.evtAt.localeCompare(a.evtAt)),unseen=()=>news().filter(a=>a.seen===false);
const tell=a=>wa(DB.set?.phone||'',`${a.status==='bekliyor'?'Onay bekleyen randevu':'Yeni randevu'}: ${a.name}, ${fd(a.date)} saat ${hm(a.start)}, ${a.title}. Telefon: ${fp(a.phone)}. Kod: ${a.code}`);
let told=null;
function announce(){ // panel açıkken gelen yeni bildirimi sesli ve yazılı duyur
  const l=unseen();if(told&&isA()){const n=l.find(a=>!told.has(a.id+a.evtAt));if(n){toast(`${EVT[n.evt]}: ${n.name}, ${n.order?n.title:rel(n.date)+' '+hm(n.start)}`);
    try{const c=new AudioContext(),t=c.currentTime;[660,880].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12,t+i*.18);g.gain.exponentialRampToValueAtTime(.001,t+i*.18+.3);o.connect(g).connect(c.destination);o.start(t+i*.18);o.stop(t+i*.18+.3)})}catch{}}}
  told=new Set(l.map(a=>a.id+a.evtAt))}

/* ---------- Mesaj ve pencere ---------- */
const wa=(p,t)=>`https://wa.me/90${encodeURIComponent(p)}?text=${encodeURIComponent(t)}`;
const remind=a=>wa(a.phone,`Merhaba ${a.name}, Makas İncek randevunuzu hatırlatırız: ${fd(a.date)} saat ${hm(a.start)}, ${a.title}. Randevu kodunuz ${a.code}. Gelemeyecekseniz lütfen bize haber verin.`);
const waB=(href,t='WhatsApp',c='o',x='')=>`<a class="b ${c}" target="_blank" rel="noopener" ${x} href="${esc(href)}">${ic('msg')}${t}</a>`;
let onSave=null;
const sheet=(html,fn)=>{onSave=fn||null;dlg.innerHTML=`<form id="df" novalidate>${html}</form>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0};
const head=t=>`<div class="row sp" style="flex-wrap:nowrap"><h2>${t}</h2><button type="button" class="chip" data-a="close">Kapat</button></div>`;
const foot=(t='Kaydet')=>`<button class="b l f">${t}</button>`;
const ask=(t,p,btn,fn)=>sheet(`<h2>${t}</h2><p>${p}</p><div class="g2"><button type="button" class="b o" data-a="close">Vazgeç</button><button class="b r">${btn}</button></div>`,fn);
const val=i=>$('#'+i).value.trim(),opt=(l,v)=>l.map(([k,n])=>`<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(n)}</option>`).join('');
const need=(id,t)=>{const v=val(id);if(!v){$('#'+id).focus();throw{user:t}}return v};
const needP=id=>{const p=phone(val(id));if(!p){$('#'+id).focus();throw{user:'Cep telefonunu 05xx xxx xx xx biçiminde yaz.'}}return p};
const numv=(id,t)=>{const v=+val(id);if(!Number.isFinite(v)||v<0||val(id)===''){$('#'+id).focus();throw{user:t}}return v};
