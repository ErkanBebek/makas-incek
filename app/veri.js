// Supabase bağlantısı. Ekranlar "db" üzerinden konuşur; müşteri sayfası yalnızca herkese açık işlemleri çağırır.
const sb=supabase.createClient('https://dsirwpyogcejbryhjclx.supabase.co','sb_publishable_2emXZ4Sjat1zZqvGSd8wxQ_5vKOXBAi',{auth:{storageKey:'makas.oturum'}});
const MODE=document.body.dataset.mode; // musteri | panel
const FULL='Bu saat az önce doldu. Lütfen başka bir saat seç.';
const oops=e=>{if(e.code==='23P01')return{user:FULL,full:true};if(e.code==='P0001')return{user:e.message,full:e.message===FULL};if(e.code==='42501'||e.code==='PGRST301')return{user:'Oturumun kapanmış. Çıkış yapıp yeniden gir.'};console.error(e);return e};
const run=async q=>{const{data,error}=await q;if(error)throw oops(error);return data};
const rpc=(f,a)=>run(sb.rpc(f,a));
const cache={},subs={};
const snap=(id,r)=>({id,exists:!!r,data:()=>r});
const rows=(k,w=[])=>({docs:Object.entries(cache[k]||{}).filter(([,r])=>w.every(([f,o,v])=>o==='=='?r[f]===v:r[f]>=v)).map(([i,r])=>snap(i,r))});
const fire=k=>(subs[k]||[]).forEach(f=>f());
const put=(k,id,r)=>{(cache[k]??={})[id]=r;fire(k)},rem=(k,id)=>{if(cache[k])delete cache[k][id];fire(k)};
/* randevu satırı <-> ekran nesnesi */
const COL=['code','date','start','dur','staff','services','title','price','name','phone','note','status','source','reminded','evt','seen','grp'];
const toRow=(k,o)=>{if(k==='appts'){const r={};for(const c of COL)if(c in o)r[c]=o[c];if('evtAt'in o)r.evt_at=o.evtAt;return r}if(k==='sales'){return{date:o.date,data:o}}return{data:o}};
const from=(k,r)=>k==='appts'?{...Object.fromEntries(COL.map(c=>[c,r[c]])),price:+r.price,evtAt:r.evt_at,created:r.created_at}:r.data;

const store={ // yönetici: tablolar
  async load(k){let out=[],n=0;for(;;){let q=sb.from(k).select('*').order('id').range(n,n+999);if(k==='appts')q=q.gte('date',add(now().d,-365));const d=await run(q);out=out.concat(d);if(d.length<1000)break;n+=1000}cache[k]=Object.fromEntries(out.map(r=>[r.id,from(k,r)]));fire(k)},
  async set(k,id,o){put(k,id,from(k,await run(sb.from(k).upsert({id,...toRow(k,o)}).select().single())))},
  async update(k,id,o){if(k!=='appts')return this.set(k,id,{...(await this.get(k,id)),...o});put(k,id,from(k,await run(sb.from(k).update(toRow(k,o)).eq('id',id).select().single())))},
  async del(k,id){await run(sb.from(k).delete().eq('id',id));rem(k,id)},
  async get(k,id){const r=await run(sb.from(k).select('*').eq('id',id).maybeSingle());return r?from(k,r):undefined},
  async day(d){return(await run(sb.from('appts').select('*').eq('date',d))).map(r=>snap(r.id,from('appts',r)))}};

const codes={get:()=>ls.get('kod',[]),add(p,c){ls.set('kod',[{p,c},...this.get().filter(x=>x.c!==c)].slice(0,12))}};
const pub={ // müşteri: yalnızca veritabanı işlemleri
  key(id){const a=cache.appts?.[id];return{p_phone:a.phone,p_code:a.code}},
  take(r){if(!r)return null;const{id,...o}=r;codes.add(o.phone,o.code);mine.add(id);for(const[i,x]of Object.entries(cache.appts))if(x.status==='dolu'&&x.staff===o.staff&&x.date===o.date&&x.start===o.start)delete cache.appts[i];put('appts',id,{note:'',...o,price:+o.price});return{...o,id}},
  async refresh(){const[s,b,own]=await Promise.all([rpc('salon'),rpc('dolu_saatler'),Promise.all(codes.get().map(x=>rpc('randevu_bul',{p_phone:x.p,p_code:x.c}).catch(()=>null)))]);
    cache.settings={main:s.settings};for(const k of ['staff','services'])cache[k]=Object.fromEntries(s[k].map(({id,...r})=>[id,r]));
    cache.appts=Object.fromEntries(b.map((x,i)=>['d'+i,{...x,status:'dolu'}]));own.forEach(r=>this.take(r));['settings','staff','services','appts'].forEach(fire)},
  async set(k,id,o){if(k==='waits')return rpc('beklemeye_yaz',{p_services:o.services,p_staff:o.staff,p_date:o.date,p_name:o.name,p_phone:o.phone});
    try{const old=cache.appts?.[id],r=old?await rpc('randevu_tasi',{...this.key(id),p_date:o.date,p_start:o.start}):await rpc('randevu_olustur',{p_group:o.grp||null,p_services:o.services,p_staff:o.staff,p_date:o.date,p_start:o.start,p_name:o.name,p_phone:o.phone,p_note:o.note});return this.take(r)}
    catch(e){if(e.full)await this.refresh().catch(()=>{});throw e}},
  async update(k,id,o){if(o.status!=='iptal')throw{user:'Bu işlem yapılamıyor.'};this.take(await rpc('randevu_iptal',this.key(id)))},
  async day(){return[]},async get(k,id){return cache[k]?.[id]},async del(){throw{user:'Bu işlem yapılamıyor.'}}};
const B=MODE==='panel'?store:pub;
const sbdb={
  collection:(k,w=[])=>({where:(f,o,v)=>sbdb.collection(k,[...w,[f,o,v]]),async get(){return{docs:await B.day(w[0][2])}},onSnapshot(cb){(subs[k]??=[]).push(()=>cb(rows(k,w)));if(cache[k])cb(rows(k,w))}}),
  doc:p=>{const[k,id]=p.split('/');return{set:o=>B.set(k,id,o),update:o=>B.update(k,id,o),delete:()=>B.del(k,id),async get(){return snap(id,await B.get(k,id))},async acquire(){return{acquired:true}},onSnapshot(cb){(subs[k]??=[]).push(()=>cb(snap(id,cache[k]?.[id])));if(cache[k])cb(snap(id,cache[k][id]))}}}};
const TABLES=['settings','staff','services','appts','sales','customers','products','packages','owned','waits','orders'];
async function start(){ // ilk yükleme ve canlı güncelleme
  if(MODE==='musteri'){await pub.refresh();document.addEventListener('visibilitychange',()=>{if(!document.hidden)pub.refresh().catch(()=>{})});setInterval(()=>{if(!document.hidden)pub.refresh().catch(()=>{})},60000);return}
  await Promise.all(TABLES.map(k=>store.load(k)));
  const ch=sb.channel('panel');for(const k of TABLES)ch.on('postgres_changes',{event:'*',schema:'public',table:k},p=>p.eventType==='DELETE'?rem(k,p.old.id):put(k,p.new.id,from(k,p.new)));
  let was=false;ch.subscribe(s=>{if(s==='SUBSCRIBED'){if(was)TABLES.forEach(k=>store.load(k).catch(()=>{}));was=true}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)store.load('appts').catch(()=>{})})}
