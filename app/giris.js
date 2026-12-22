// Yönetici girişi ve tek seferlik şifre belirleme bağlantısı.
{const box=(t,p,f,b)=>{$('#nav').hidden=true;app.innerHTML=`<div class="w sec" style="max-width:27rem"><form id="gf" class="stack"><h2>${t}</h2>${p?`<p class="mute">${p}</p>`:''}${f}<p class="red" id="gm" role="alert"></p><button class="b l f">${b}</button></form></div>`};
const err=t=>{$('#gm').textContent=t;$('#gf .b').disabled=false};
const tok=/^#kurulum-([a-f0-9]{40})$/.exec(location.hash)?.[1];if(tok)history.replaceState(null,'','/panel/');
async function enter(){const{data:{session}}=await sb.auth.getSession();if(!session)return login();
  const{data,error}=await sb.from('admins').select('user_id').limit(1);if(error)return login('Bağlanamadık, tekrar dene.');if(!data.length){await sb.auth.signOut();return login('Bu hesabın panele giriş yetkisi yok.')}
  $('#nav').hidden=false;boot()}
function login(m=''){box('İşletme girişi','','<label for="g-e">E-posta<input id="g-e" type="email" autocomplete="username" required></label><label for="g-p">Şifre<input id="g-p" type="password" autocomplete="current-password" required></label>','Giriş yap');$('#gm').textContent=m;
  $('#gf').onsubmit=async e=>{e.preventDefault();$('#gf .b').disabled=true;const{error}=await sb.auth.signInWithPassword({email:val('g-e'),password:$('#g-p').value});error?err(error.status===400?'E-posta veya şifre yanlış.':'Giriş yapılamadı, biraz sonra tekrar dene.'):enter()}}
function setup(){box('Yönetici şifreni belirle','En az 10 karakter. Bu bağlantı tek seferliktir.','<label for="g-p">Yeni şifre<input id="g-p" type="password" minlength="10" autocomplete="new-password" required></label><label for="g-q">Şifre tekrar<input id="g-q" type="password" minlength="10" autocomplete="new-password" required></label>','Şifreyi kaydet ve gir');
  $('#gf').onsubmit=async e=>{e.preventDefault();const p=$('#g-p').value;if(p!==$('#g-q').value)return err('İki şifre aynı değil.');$('#gf .b').disabled=true;
    try{const r=await fetch(sb.supabaseUrl+'/functions/v1/kurulum',{method:'POST',headers:{'content-type':'application/json',apikey:sb.supabaseKey},body:JSON.stringify({token:tok,password:p})}),d=await r.json();if(!r.ok)return err(d.error||'Kurulamadı.');const{error}=await sb.auth.signInWithPassword({email:d.email,password:p});error?login('Şifre kaydedildi, şimdi giriş yap.'):enter()}catch{err('Bağlanamadık, tekrar dene.')}}}
tok?setup():enter()}
