// Admin hediyeleri: admin, ismini yazarak her oyuncuya (hesaplı ya da misafir) balık gönderebilir ve kedi açabilir.
// Hediyeler yalnızca adminin gizli anahtarıyla imzalanır; oyun imzasız ya da sahte hediyeyi yok sayar.
(()=>{
const PUB=Uint8Array.from(atob('FrjqkNyDHHm+QfA3TA3Z3PXZg2KMtrV2E0HP0/JsCz0='),c=>c.charCodeAt(0));
const GIFT='ucankedi/g1/',BYNAME='ucankedi/g2/',USER='ucankedi/u1/',MAXAGE=60*864e5,SEEN=30*864e5;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let rid=get('rid');if(!rid){rid=Math.random().toString(36).slice(2,12);put('rid',rid)}
const enc=s=>new TextEncoder().encode(s),b64=u=>btoa(String.fromCharCode(...u)),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const me=()=>SESSION.trim().toLowerCase();

// ---------- bağlantı ----------
const inbox=new Map(),people=new Map();let clients=[],watching=false,redraw=0;
const live=()=>clients.filter(c=>c.connected);
function announce(c){if(nameState.ok)c.publish(USER+rid,JSON.stringify({n:clean(myName),a:SESSION?1:0,at:Date.now()}),{qos:1,retain:true})}
// ismim değişince o isme gelen hediyeleri dinle, listede yeni isimle görün
let sub='',helloAt=0;
function sync(){const want=nameState.ok?BYNAME+encodeURIComponent(norm(myName))+'/+':'';
 if(want!==sub){live().forEach(c=>{if(sub)c.unsubscribe(sub);if(want)c.subscribe(want,{qos:1})});sub=want;helloAt=0}
 if(want&&live().length&&Date.now()-helloAt>6e5){helloAt=Date.now();live().forEach(announce)}}
function read(buf){try{const m=JSON.parse(buf);if(!nacl.sign.detached.verify(enc(m.b),unb64(m.s),PUB))return null;return JSON.parse(m.b)}catch(e){return null}}
function message(topic,buf){
 if(topic.startsWith(BYNAME)){const g=read(buf);
  if(g&&g.v===2&&typeof g.id==='string'&&Math.abs(Date.now()-g.at)<MAXAGE){inbox.set(g.id,{...g,topic});apply()}return}
 if(topic.startsWith(GIFT+rid+'/')){const g=read(buf);
  if(g&&g.rid===rid&&typeof g.id==='string'&&Math.abs(Date.now()-g.at)<MAXAGE){inbox.set(g.id,g);apply()}return}
 if(topic.startsWith(USER)){let m;try{m=JSON.parse(buf)}catch(e){return}const id=topic.slice(USER.length),at=+(m&&m.at);
  if(!m||!(Math.abs(Date.now()-at)<SEEN)||people.size>500&&!people.has(id))return;
  const old=people.get(id);if(old&&old.at>=at)return;people.set(id,{n:clean(m.n),a:m.a===0?0:1,at});
  if(!redraw)redraw=setTimeout(()=>{redraw=0;if(view==='list')fill()},400)}}
BROKERS.forEach(url=>{let c;try{c=mqtt.connect(url,{connectTimeout:8000,reconnectPeriod:5000,keepalive:30})}catch(e){return}
 clients.push(c);c.on('error',()=>{});c.on('message',message);
 c.on('connect',()=>{announce(c);c.subscribe(GIFT+rid+'/+',{qos:1});if(sub)c.subscribe(sub,{qos:1});if(watching)c.subscribe(USER+'+')})});

// ---------- hediye alma ----------
const taken=()=>{try{return JSON.parse(get('gifts'))||[]}catch(e){return[]}};
function apply(){if(state!=='menu'||net)return;
 for(const[id,g]of inbox){
  const done=taken();
  if(!done.includes(id)){
   // bu telefondaki başka bir isme/hesaba aitse o isim kullanılana kadar bekler
   if(g.v===2?!(nameState.ok&&g.to===norm(myName)):!(SESSION&&g.to===me()))continue;
   const f=Math.max(0,Math.min(100000,Math.floor(+g.fish)||0)),cats=((+g.cats||0)&((1<<CATS.length)-1))>>>0;
   done.push(id);put('gifts',JSON.stringify(done.slice(-200)));
   const opened=CATS.filter((c,i)=>cats>>i&1&&!(owned>>i&1)).length;
   wallet+=f;save('fish',wallet);owned|=cats;save('owned',owned);
   popup([f?`🐟 ${f} balık`:'',opened?`🐱 ${opened} yeni kedi`:''].filter(Boolean).join('<br>')||'Kedilerin zaten açıktı');
   if(ui.classList.contains('main')&&panel.style.display!=='flex')menu()}
  inbox.delete(id);clients.forEach(c=>c.publish(g.topic||GIFT+rid+'/'+id,'',{qos:1,retain:true}))}}
setInterval(()=>{sync();apply()},1000);
function popup(text){let box=document.getElementById('gift');
 if(!box){box=document.createElement('div');box.id='gift';document.body.append(box);box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.closest('.card').remove();if(!box.children.length)box.remove()})}
 box.insertAdjacentHTML('beforeend',`<div class="card"><h2>🎁 Hediyen var!</h2>Admin sana gönderdi:<br><b>${text}</b><br><button class="big">Harika!</button></div>`)}

// ---------- admin ekranları (mod menünün içinde) ----------
let view='',target=null,pick=0,sending=false;
const keys=seed=>{try{const s=unb64(seed.replace(/-/g,'+').replace(/_/g,'/').replace(/\s+/g,'')+'=');
 if(s.length!==32)return null;const k=nacl.sign.keyPair.fromSeed(s);return b64(k.publicKey)===b64(PUB)?k:null}catch(e){return null}};
const myKeys=()=>keys(get('giftKey')||'');
const back='<button class="big" data-g="back">← Mod menü</button>';
const ago=at=>{const d=Math.floor((Date.now()-at)/864e5);return d<1?'bugün':d+' gün önce'};
function draw_(v,html){view=v;panel.innerHTML=html;panel.style.display='flex';panel.scrollTop=0}
function keyScreen(msg){draw_('key','<h2>🔑 Hediye anahtarı</h2><div class="card">Hediyeleri yalnızca sen gönderebilesin diye gizli anahtarın gerekiyor. Sana sohbette verilen anahtarı yapıştır (bir kez).</div>'
 +'<input id="gkey" type="text" placeholder="Anahtar" maxlength="80" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">'
 +(msg?`<div class="card">${msg}</div>`:'')+'<button class="big" data-g="savekey">Kaydet</button>'+back)}
function watch(){if(watching)return;watching=true;live().forEach(c=>c.subscribe(USER+'+'))}
// aynı isim bir kez görünür (en son açılan); yazdıkça süzülür
function byName(){const m=new Map();for(const[,p]of people){const k=norm(p.n),o=m.get(k);if(!o||p.at>o.at)m.set(k,p)}return m}
function fill(){const box=document.getElementById('gpeople');if(!box)return;const q=norm(document.getElementById('gname').value);
 const rows=[...byName()].filter(([k])=>!q||k.includes(q)).sort((a,b)=>b[1].at-a[1].at).slice(0,100);
 const html=rows.map(([k,p])=>`<button class="person" data-g="user" data-n="${esc(p.n)}">${p.a?'👤':'😺'} ${esc(p.n)}${k===norm(myName)?' (sen)':''}<small>${p.a?'hesaplı':'misafir'} · ${ago(p.at)}</small></button>`).join('')
  ||`<p class="note">${!live().length?'İnternet bağlantısı bekleniyor…':q?'Listede yok. İsmi tam yazıp yine de gönderebilirsin.':'Oyuncular aranıyor…'}</p>`;
 if(box.innerHTML!==html)box.innerHTML=html}
function listScreen(){watch();
 draw_('list','<h2>🎁 Oyuncular</h2><input id="gname" type="text" maxlength="12" placeholder="Oyuncunun ismini yaz" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">'
 +'<button class="big" data-g="byname">Bu isme gönder →</button><div id="gpeople"></div>'+back);fill()}
panel.addEventListener('input',e=>{if(e.target.id==='gname')fill()});
function choose(name){const k=norm(name),p=byName().get(k);target={n:p?p.n:name,seen:!!p,fish:0,armed:false};pick=0;sendScreen()}
function sendScreen(note){const p=target,all=(1<<CATS.length)-1;
 draw_('send',`<h2>🎁 ${esc(p.n)}</h2><div class="card">🐟 Gönderilecek balık<br><input id="gfish" type="number" inputmode="numeric" min="0" max="100000" value="${p.fish||''}" placeholder="0">`
 +'<div class="quick">'+[100,500,1000,5000].map(v=>`<button data-g="add" data-v="${v}">+${v}</button>`).join('')+'</div></div>'
 +'<div class="card">🐱 Açılacak kediler</div><div class="grid">'
 +CATS.map((c,i)=>`<button data-g="cat" data-v="${i}" class="${pick>>i&1?'sel':''}">${pick>>i&1?'✅ ':'⬜ '}${c[1]}</button>`).join('')
 +`<button data-g="allcats" class="${pick===all?'sel':''}">🌟 Hepsi</button></div>`
 +(p.seen?'':'<div class="card">Bu isim listede görünmüyor. Doğru yazdıysan, bu isimle oyunu açan kişi alır.</div>')
 +(note?`<div class="card">${note}</div>`:'')+'<button class="big" data-g="send">🎁 Gönder</button><button class="big" data-g="list">← Oyuncular</button><button class="free" data-g="free">🗑️ Bu ismi boşa çıkar</button>')}
const fishBox=()=>{const el=document.getElementById('gfish');return el?Math.max(0,Math.min(100000,Math.floor(+el.value)||0)):0};
function send(){const k=myKeys();if(!k)return keyScreen();
 const fish=fishBox();target.fish=fish;
 if(!fish&&!pick)return sendScreen('Önce balık yaz ya da kedi seç');
 if(!live().length)return sendScreen('İnternet yok, gönderilemedi');
 if(sending)return;sending=true;
 const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),body=JSON.stringify({id,v:2,to:norm(target.n),fish,cats:pick,at:Date.now()});
 const payload=JSON.stringify({b:body,s:b64(nacl.sign.detached(enc(body),k.secretKey))});
 let ok=false,left=live().length;const who=target.n;
 const end=()=>{if(!sending)return;sending=false;clearTimeout(timer);if(ok){target.fish=0;pick=0}
  if(view==='send')sendScreen(ok?`✅ Gönderildi! ${esc(who)} oyunu açınca alacak.`:'Gönderilemedi, tekrar dene')};
 const timer=setTimeout(end,8000);
 const topic=BYNAME+encodeURIComponent(norm(target.n))+'/'+id;
 live().forEach(c=>c.publish(topic,payload,{qos:1,retain:true},err=>{if(!err)ok=true;if(!--left||ok)end()}))}

const prevPanel=modPanel;
modPanel=function(info){view='';prevPanel(info);const grid=panel.querySelector('.grid');if(grid)grid.insertAdjacentHTML('beforeend','<button data-g="gift">🎁 Oyunculara gönder</button>')};
panel.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||!el.dataset.g||!isAdmin())return;const a=el.dataset.g;beep(600,900,.06,'sine',.08);
 if(a==='back'){modPanel()}
 else if(a==='gift'){myKeys()?listScreen():keyScreen()}
 else if(a==='savekey'){const v=document.getElementById('gkey').value.trim();if(!keys(v))return keyScreen('Bu anahtar yanlış, tamamını kopyaladığından emin ol');put('giftKey',v);listScreen()}
 else if(a==='list'){listScreen()}
 else if(a==='user'){choose(el.dataset.n)}
 else if(a==='byname'){const v=document.getElementById('gname').value.trim();if(norm(v).length>1)choose(v.slice(0,12));else document.getElementById('gname').focus()}
 else if(a==='free'){target.fish=fishBox();if(!target.armed){target.armed=true;sendScreen('Emin misin? Silip yeniden kuran biri eski ismini alamıyorsa kullan. Onaylamak için tekrar bas.')}else{target.armed=false;releaseName(target.n);sendScreen('✅ İsim boşa çıkarıldı')}}
 else if(a==='add'){target.fish=Math.min(100000,fishBox()+ +el.dataset.v);sendScreen()}
 else if(a==='cat'){target.fish=fishBox();pick^=1<<+el.dataset.v;sendScreen()}
 else if(a==='allcats'){target.fish=fishBox();const all=(1<<CATS.length)-1;pick=pick===all?0:all;sendScreen()}
 else if(a==='send'){send()}});

{const s=document.createElement('style');s.textContent='#gift{position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(20,14,44,.65);padding:16px;font-family:Fredoka,-apple-system,sans-serif;color:var(--ink)}'
 +'#gift .card:not(:first-child){display:none}#gift .card{text-align:center;min-width:240px}#gift b{font-size:22px}'
 +'#gpeople{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;flex:none}#gpeople .note{color:#fff}#mod .free{font-size:13px;width:auto;min-height:0;padding:6px 12px}'
 +'#mod .person{display:flex;justify-content:space-between;align-items:center;gap:8px;flex:none;width:min(320px,100%);font-size:17px}#mod .person small{font-size:12px;opacity:.7}'
 +'#mod .quick{display:flex;gap:6px;justify-content:center;margin-top:6px}#mod .quick button{font-size:14px;padding:6px 8px;width:auto;min-height:0;margin:0}#mod #gfish{width:160px;margin-top:6px}';document.head.appendChild(s)}
})();
