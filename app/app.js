// Yönlendirme, olaylar ve veritabanı bağlantısı.
const CT=[['randevu','cal','Randevu al'],['benim','ticket','Randevularım']],AT=[['bugun','home','Bugün'],['takvim','cal','Takvim'],['musteri','people','Müşteriler'],['kasa','cash','Kasa'],['daha','more','Diğer']];
const isP=t=>t==='bildirim'||AT.some(x=>x[0]===t)||MORE.some(x=>x[0]===t),isA=()=>isP(S.tab)||S.tab==='randevu'&&S.b.adm;
function draw(top){const a=isA();app.innerHTML=V[S.tab]();
  $('#nav').innerHTML=(a?AT:CT).map(([k,i,n])=>`<button data-a="go" data-v="${k}" ${k===S.tab||k==='daha'&&MORE.some(x=>x[0]===S.tab)?'aria-current="page"':''}>${ic(i)}<span>${n}</span></button>`).join('');
  const n=unseen().length;$('#nav').hidden=S.solo;document.body.classList.toggle('solo',S.solo);$('#bell').hidden=S.solo||!a;$('#bell').innerHTML=ic('bell')+(n?`<b class="num">${n}</b>`:'');$('#bell').setAttribute('aria-label',n?n+' yeni bildirim':'Bildirimler');$('#bell').setAttribute('aria-pressed',n>0);
  if(top)scrollTo(0,0)}
function go(t){if(MODE==='musteri'&&!CT.some(x=>x[0]===t))t='randevu';if(MODE==='panel'&&!isP(t)&&t!=='randevu')t='bugun';S.tab=t;try{if(!S.solo&&location.hash.slice(1)!==t)location.hash=t}catch{}draw(true)}
// Siteden gelen bağlantı: #al veya #al-<hizmet> yalnızca randevu ekranını açar
function solo(h){const m=/^al(?:-([a-z0-9-]+))?$/.exec(h);if(!m)return false;S.tab='randevu';S.b=cust0(/^(cocuk|ogrenci)$/.test(m[1])?{grp:m[1]}:m[1]?{pre:m[1]}:{});return true}
addEventListener('hashchange',()=>{if(!db)return;const h=location.hash.slice(1)||(MODE==='panel'?'bugun':'randevu');if(solo(h)){prep();draw(true);return}S.solo=false;if(h!==S.tab&&V[h]&&h!=='done')go(h)});
const setBig=v=>{document.documentElement.classList.toggle('big',v);$('#bigb').setAttribute('aria-pressed',v)};setBig(ls.get('big',false));
Object.assign(A,{
 go(v){if(MODE==='panel'&&v==='ana')v='bugun';if(v==='ana'){location.href='/';return}if(v==='randevu'&&(S.b.step===5||S.b.adm||S.b.edit||!S.b.svc.length))S.b=cust0();else if(S.b.adm)S.b=newB();if(v==='kasa'||v==='takvim')S.date=now().d;go(v)},
 async cikis(){await sb.auth.signOut();location.replace('/panel/')},big(){const v=!ls.get('big',false);ls.set('big',v);setBig(v)},close(){dlg.close()}});

const prep=()=>{const p=S.b.pre;if(p&&seen.services){delete S.b.pre;if(actS().some(s=>s.id===p)){S.b.svc=[p];S.b.step=2}}};
let dt;const changed=()=>{clearTimeout(dt);dt=setTimeout(()=>{ // yazı yazılan ekranı bozmadan canlı güncelle
  if(!seen.settings||!seen.staff||!seen.services)return;prep();if(seen.appts)announce();
  if(S.tab==='randevu'&&S.b.step>=4&&app.querySelector('#bf,.ticket'))return;
  if(S.tab==='musteri'&&$('#cl')){$('#cl').innerHTML=cList();return}
  if(S.tab==='benim'&&document.activeElement?.form?.id==='ff')return;
  const k=['#days','#agw'].map(s=>[s,$(s)?.scrollLeft]);draw();k.forEach(([s,x])=>{if(x&&$(s))$(s).scrollLeft=x})},60)};

dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t){if(!t.disabled)A[t.dataset.a]?.(t.dataset.v);return}
  const c=e.target.closest('[data-col]');if(c){const m=+c.dataset.o+Math.floor((e.clientY-c.getBoundingClientRect().top)/PX),q=DB.set.step||30,s=Math.floor(m/q)*q;if(!slots(S.date,c.dataset.col,q,{adm:true}).includes(s))return toast('Bu saat uygun değil: geçmiş, dolu veya kapalı.');S.b=newB({adm:true,staff:c.dataset.col,date:S.date,time:s});const f=actS(true).find(x=>st(c.dataset.col).skills?.includes(x.id));if(f)S.cat=f.cat;go('randevu')}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='c-q'){S.q=t.value;$('#cl').innerHTML=cList()}else if(t.form?.id==='bf'){keepForm();if(t.id==='b-name')suggest()}
  else if(t.dataset.pi){P.items[t.dataset.pi].price=Math.max(0,+t.value||0);payNote()}else if(t.id==='p-d'){P.dm=true;P.disc=Math.max(0,+t.value||0);payNote()}else if(t.id==='p-p'){P.paid=t.value===''?0:+t.value;payNote()}});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id==='p-c'){P.phone=t.value;P.name=t.value?t.selectedOptions[0].textContent:'';P.items=P.items.filter(x=>x.t!=='pkg'||P.phone).map(x=>({...x,own:null}));payDraw()}
  else if(t.dataset.own){const x=P.items[t.dataset.own];x.own=t.checked?packs(P.phone,x.id)[0]?.id:null;P.paid=null;payDraw()}
  else if(t.id==='p-add'&&t.value){const[k,i]=t.value.split('|'),x=by({prod:'products',pkg:'packages',svc:'services'}[k],i);P.items.push({t:k,id:i,name:x.name,price:x.price,staff:k==='svc'?(able([i])[0]?.id||null):null,own:null});P.paid=null;payDraw()}});
document.addEventListener('submit',async e=>{e.preventDefault();const id=e.target.id;
  if(id==='bf')return confirmB();
  if(id==='ff'){const p=phone(val('f-phone')),c=val('f-code').toLocaleUpperCase('en'),a=p&&c?await rpc('randevu_bul',{p_phone:p,p_code:c}).then(r=>pub.take(r)).catch(()=>null):null;if(!a)return toast('Bu telefon ve kodla eşleşen randevu yok.');S.find=a.id;mine.add(a.id);return draw(true)}
  if(id==='df'&&onSave){const b=dlg.querySelector('button.b:not([type=button])'),f=onSave;if(b.disabled)return;b.disabled=true;try{const m=await f();dlg.close();toast(typeof m==='string'?m:'Kaydedildi.')}catch(x){fail(x);b.disabled=false}}});

const msg=t=>app.innerHTML=`<div class="w sec"><p class="card" role="status">${t}</p></div>`;
async function boot(){
  const h=location.hash.slice(1);S.tab=MODE==='panel'?'bugun':'randevu';S.b=cust0();if(MODE==='musteri'){if(!solo(h)&&h==='benim')S.tab=h}else if(isP(h))S.tab=h;
  S.admin=MODE==='panel';db=sbdb;
  db.doc('settings/main').onSnapshot(s=>{DB.set=s.data()||{days:{}};seen.settings=1;changed()});
  for(const k of TABLES.slice(1))db.collection(k).onSnapshot(s=>{DB[k]=s.docs.map(x=>({...x.data(),id:x.id}));seen[k]=1;changed()});
  try{await start()}catch(e){console.error(e);msg('Şu an bağlanamadık. İnternetini kontrol edip sayfayı yenile.')}}
if(MODE==='musteri')boot();
