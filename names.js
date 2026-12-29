// Benzersiz oyuncu isimleri: her isim sunuculara "kalıcı mesaj" olarak kaydedilir, başka bir telefon aynı ismi alamaz.
// Büyük/küçük harf farkı sayılmaz. 45 gün hiç açılmayan (silinmiş) oyunun ismi boşa çıkar.
const norm=s=>Array.from(String(s).normalize('NFKC')).filter(c=>!(c.length===1&&c>='\uD800'&&c<='\uDFFF')).join('')
 .replace(/[\u0000-\u001f\u200b-\u200f\u2060\ufeff]/g,'').replace(/\s+/g,' ').trim().replace(/[İIı]/g,'i').toLowerCase();
const nameState={ok:false};   // bu telefonun ismi onaylandı mı
let releaseName=()=>{};
(()=>{
const ROOT='ucankedi/n1/',KEEP=45*864e5,ADMINNAME='Muha_t77';
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let rid=get('rid');if(!rid){rid=Math.random().toString(36).slice(2,12);put('rid',rid)}
const nickKey=()=>'nick:'+SESSION.toLowerCase();
if(SESSION&&get(nickKey()))myName=get(nickKey());
const topicOf=n=>ROOT+encodeURIComponent(norm(n));
const sinceOf=n=>{const k='since:'+norm(n);let v=+get(k);if(!v){v=Date.now();put(k,v)}return v};
const open=url=>mqtt.connect(url,{connectTimeout:6000,reconnectPeriod:0});

// 'free' | 'mine' | 'taken' | 'offline'
function lookup(name){return new Promise(resolve=>{
 if(norm(name)===norm(ADMINNAME)&&!isAdmin())return resolve('taken');
 const topic=topicOf(name),clients=[],records=[],timers=[];let done=false,subs=0;
 const end=()=>{if(done)return;done=true;timers.forEach(clearTimeout);clients.forEach(c=>c.end(true));
  const mine=records.filter(r=>r.o===rid),others=records.filter(r=>r.o!==rid),first=list=>Math.min(...list.map(r=>+r.since||r.at));
  // iki sunucu ayrı düştüyse ismi ilk alan haklıdır
  resolve(!subs?'offline':!others.length?(mine.length?'mine':'free'):mine.length&&first(mine)<=first(others)?'mine':'taken')};
 BROKERS.forEach(url=>{let c;try{c=open(url)}catch(e){return}clients.push(c);c.on('error',()=>{});
  c.on('connect',()=>c.subscribe(topic,{qos:1},err=>{if(err||done)return;subs++;if(subs===1)timers.push(setTimeout(end,4000));if(subs===clients.length)timers.push(setTimeout(end,1200))}));
  c.on('message',(t,buf)=>{if(t!==topic)return;let m;try{m=JSON.parse(buf)}catch(e){return}if(m&&Date.now()-m.at<KEEP)records.push(m)})});
 timers.push(setTimeout(end,7000))})}
function publish(name,payload){BROKERS.forEach(url=>{let c;try{c=open(url)}catch(e){return}const end=()=>{clearTimeout(timer);c.end(true)},timer=setTimeout(end,10000);
 c.on('error',end);c.on('connect',()=>c.publish(topicOf(name),payload,{qos:1,retain:true},end))})}
const claim=name=>publish(name,JSON.stringify({o:rid,n:name,at:Date.now(),since:sinceOf(name)}));
releaseName=name=>publish(name,'');

function setName(v){myName=v;if(SESSION)put(nickKey(),v);else save('name',v)}
// boş metin: oldu; aksi hâlde hata mesajı
async function rename(text){const v=String(text).replace(/[\u0000-\u001f]/g,'').trim().slice(0,12);
 if(Array.from(norm(v)).length<2)return'İsim en az 2 karakter olmalı';
 if(norm(v)===norm(myName)&&nameState.ok){setName(v);claim(v);return''}
 const r=await lookup(v);if(r==='taken')return'Bu isim kullanılıyor';if(r==='offline')return'İsmi kontrol etmek için internet gerekli';
 const old=myName,had=nameState.ok;setName(v);claim(v);nameState.ok=true;
 let local={};try{local=JSON.parse(get('accounts'))||{}}catch(e){}
 if(had&&norm(old)!==norm(v)&&!local[old.toLowerCase()])releaseName(old);
 return''}

// ---------- oyun açılınca ismi onayla ----------
let busy=false,clash='',later=0;
async function verify(){if(busy||clash)return;busy=true;const name=myName;
 const r=isAdmin()&&norm(name)===norm(ADMINNAME)?'mine':await lookup(name);busy=false;
 if(name!==myName)return;
 if(r==='offline')return;
 if(r!=='taken'){claim(name);nameState.ok=true;return}
 nameState.ok=false;
 // hazır verilen "Kedi42" ismi doluysa sessizce yenisi verilir
 if(!SESSION&&/^Kedi\d+$/.test(name)){setName('Kedi'+(1000+Math.random()*9000|0));verify()}else clash=name}
setTimeout(verify,800);
setInterval(()=>{if(nameState.ok){if(Date.now()-later>6e5){later=Date.now();claim(myName)}}else if(!net)verify()},20000);later=Date.now();
setInterval(()=>{if(clash&&state==='menu'&&!net&&!document.getElementById('namebox'))popup(clash)},1000);
function popup(name){const box=document.createElement('div');box.id='namebox';
 box.innerHTML=`<div class="card"><h2>İsim kullanılıyor</h2><b>${esc(name)}</b> ismi başka bir oyuncuda. Yeni bir isim yaz:<input id="nick2" maxlength="12" autocomplete="off" autocorrect="off" spellcheck="false"><div class="err"></div><button class="big" data-nm="popup">Kaydet</button><button data-nm="later">Sonra</button></div>`;
 document.body.append(box);
 box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.nm==='later'){clash='';busy=true;box.remove();return}
  const out=box.querySelector('.err');out.textContent='Kontrol ediliyor…';b.disabled=true;
  const err=await rename(box.querySelector('input').value);b.disabled=false;
  if(err)out.textContent=err;else{clash='';box.remove();if(ui.classList.contains('main'))menu()}})}

// ---------- ayarlar: isim "Kaydet" ile değişir ----------
const prevSettings=settings;
settings=function(){prevSettings();const input=document.getElementById('name');if(!input||SESSION)return;input.id='nick';
 input.insertAdjacentHTML('afterend','<button data-nm="save">✔ İsmi kaydet</button><div class="card" id="nickmsg" style="display:none"></div>')};
function say(id,text){const el=document.getElementById(id);if(el){el.textContent=text;el.style.display='block'}}
ui.addEventListener('click',async e=>{const el=e.target.closest('button');if(!el)return;
 const input=document.getElementById('nick'),leaving=input&&el.dataset.a==='menu'&&input.value.trim()!==myName;
 if(input&&(el.dataset.nm==='save'||leaving)){e.stopPropagation();beep(600,900,.06,'sine',.08);say('nickmsg','Kontrol ediliyor…');
  const err=await rename(input.value);if(!input.isConnected)return;
  if(err){say('nickmsg',err);if(leaving)input.value=myName}   // tekrar geri basınca eski isimle çıkılır
  else if(leaving)menu();else{input.value=myName;say('nickmsg','✅ İsim kaydedildi')}
  return}
 // hesap açarken de aynı isim ikinci kez alınamaz
 if(el.dataset.z==='doreg'){e.stopPropagation();beep(600,900,.06,'sine',.08);
  const n=document.getElementById('accname').value.trim(),p=document.getElementById('accpass').value;
  const show_=text=>{if(el.isConnected){say('accerr',text);el.disabled=false}};
  if(/^[A-Za-z0-9_çğıöşüÇĞİÖŞÜ]{3,12}$/.test(n)&&p.length>=4){el.disabled=true;say('accerr','İsim kontrol ediliyor…');
   const r=await lookup(n);if(!el.isConnected)return;
   if(r==='taken')return show_('Bu isim kullanılıyor');if(r==='offline')return show_('Hesap açmak için internet gerekli')}
  const err=register(n,p);if(err)return show_(err==='Bu isim alınmış'?'Bu isim kullanılıyor':err);
  claim(n);form('login','✅ Hesap oluşturuldu, şimdi giriş yap')}},true);

{const s=document.createElement('style');s.textContent='#namebox{position:fixed;inset:0;z-index:19;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(20,14,44,.65);padding:16px;font-family:Fredoka,-apple-system,sans-serif;color:var(--ink)}'
 +'#namebox .card{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;width:min(300px,100%);box-sizing:border-box}#namebox h2{margin:0;color:var(--ink);text-shadow:none}#namebox input{width:100%;box-sizing:border-box}#namebox button{width:100%}#namebox .err{color:#c0233f;font-weight:700;min-height:1em}';document.head.appendChild(s)}
})();
