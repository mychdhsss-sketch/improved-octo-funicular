// Admin hediyeleri: admin, hesabı olan oyunculara balık gönderebilir ve kedi açabilir.
// Hediyeler yalnızca adminin gizli anahtarıyla imzalanır; oyun imzasız ya da sahte hediyeyi yok sayar.
(()=>{
const PUB=Uint8Array.from(atob('FrjqkNyDHHm+QfA3TA3Z3PXZg2KMtrV2E0HP0/JsCz0='),c=>c.charCodeAt(0));
const GIFT='ucankedi/g1/',USER='ucankedi/u1/',MAXAGE=60*864e5,SEEN=30*864e5;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let rid=get('rid');if(!rid){rid=Math.random().toString(36).slice(2,12);put('rid',rid)}
const enc=s=>new TextEncoder().encode(s),b64=u=>btoa(String.fromCharCode(...u)),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const me=()=>SESSION.trim().toLowerCase();

// ---------- bağlantı ----------
const inbox=new Map(),people=new Map();let clients=[],watching=false,redraw=0;
const live=()=>clients.filter(c=>c.connected);
function announce(c){if(SESSION)c.publish(USER+rid,JSON.stringify({n:clean(SESSION),at:Date.now()}),{qos:1,retain:true})}
function read(buf){try{const m=JSON.parse(buf);if(!nacl.sign.detached.verify(enc(m.b),unb64(m.s),PUB))return null;return JSON.parse(m.b)}catch(e){return null}}
function message(topic,buf){
 if(topic.startsWith(GIFT+rid+'/')){const g=read(buf);
  if(g&&g.rid===rid&&typeof g.id==='string'&&Math.abs(Date.now()-g.at)<MAXAGE){inbox.set(g.id,g);apply()}return}
 if(topic.startsWith(USER)){let m;try{m=JSON.parse(buf)}catch(e){return}const id=topic.slice(USER.length),at=+(m&&m.at);
  if(!m||!(Math.abs(Date.now()-at)<SEEN)||people.size>500&&!people.has(id))return;
  const old=people.get(id);if(old&&old.at>=at)return;people.set(id,{n:clean(m.n),at});
  if(!redraw)redraw=setTimeout(()=>{redraw=0;if(view==='list')listScreen()},400)}}
BROKERS.forEach(url=>{let c;try{c=mqtt.connect(url,{connectTimeout:8000,reconnectPeriod:5000,keepalive:30})}catch(e){return}
 clients.push(c);c.on('error',()=>{});c.on('message',message);
 c.on('connect',()=>{announce(c);c.subscribe(GIFT+rid+'/+',{qos:1});if(watching)c.subscribe(USER+'+')})});

// ---------- hediye alma ----------
const taken=()=>{try{return JSON.parse(get('gifts'))||[]}catch(e){return[]}};
function apply(){if(state!=='menu'||net||!SESSION)return;
 for(const[id,g]of inbox){
  const done=taken();
  if(!done.includes(id)){
   if(g.to!==me())continue;   // bu telefondaki başka bir hesaba ait: o hesap girene kadar bekler
   const f=Math.max(0,Math.min(100000,Math.floor(+g.fish)||0)),cats=((+g.cats||0)&((1<<CATS.length)-1))>>>0;
   done.push(id);put('gifts',JSON.stringify(done.slice(-200)));
   const opened=CATS.filter((c,i)=>cats>>i&1&&!(owned>>i&1)).length;
   wallet+=f;save('fish',wallet);owned|=cats;save('owned',owned);
   popup([f?`🐟 ${f} balık`:'',opened?`🐱 ${opened} yeni kedi`:''].filter(Boolean).join('<br>')||'Kedilerin zaten açıktı');
   if(ui.classList.contains('main')&&panel.style.display!=='flex')menu()}
  inbox.delete(id);clients.forEach(c=>c.publish(GIFT+rid+'/'+id,'',{qos:1,retain:true}))}}
setInterval(apply,1000);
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
function listScreen(){watch();const rows=[...people].sort((a,b)=>b[1].at-a[1].at).slice(0,100);
 draw_('list','<h2>🎁 Oyuncular</h2><div class="card">'+(rows.length?'Kime göndereceksin?':live().length?'Oyuncular aranıyor… Listede görünmek için güncel oyunu hesapla bir kez açmaları gerekiyor.':'İnternet bağlantısı bekleniyor…')+'</div>'
 +rows.map(([id,p])=>`<button class="person" data-g="user" data-id="${esc(id)}">😺 ${esc(p.n)}${id===rid?' (sen)':''}<small>${ago(p.at)}</small></button>`).join('')+back)}
function sendScreen(note){const p=target,all=(1<<CATS.length)-1;
 draw_('send',`<h2>🎁 ${esc(p.n)}</h2><div class="card">🐟 Gönderilecek balık<br><input id="gfish" type="number" inputmode="numeric" min="0" max="100000" value="${p.fish||''}" placeholder="0">`
 +'<div class="quick">'+[100,500,1000,5000].map(v=>`<button data-g="add" data-v="${v}">+${v}</button>`).join('')+'</div></div>'
 +'<div class="card">🐱 Açılacak kediler</div><div class="grid">'
 +CATS.map((c,i)=>`<button data-g="cat" data-v="${i}" class="${pick>>i&1?'sel':''}">${pick>>i&1?'✅ ':'⬜ '}${c[1]}</button>`).join('')
 +`<button data-g="allcats" class="${pick===all?'sel':''}">🌟 Hepsi</button></div>`
 +(note?`<div class="card">${note}</div>`:'')+'<button class="big" data-g="send">🎁 Gönder</button><button class="big" data-g="list">← Oyuncular</button>')}
const fishBox=()=>{const el=document.getElementById('gfish');return el?Math.max(0,Math.min(100000,Math.floor(+el.value)||0)):0};
function send(){const k=myKeys();if(!k)return keyScreen();
 const fish=fishBox();target.fish=fish;
 if(!fish&&!pick)return sendScreen('Önce balık yaz ya da kedi seç');
 if(!live().length)return sendScreen('İnternet yok, gönderilemedi');
 if(sending)return;sending=true;
 const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),body=JSON.stringify({id,rid:target.id,to:target.n.trim().toLowerCase(),fish,cats:pick,at:Date.now()});
 const payload=JSON.stringify({b:body,s:b64(nacl.sign.detached(enc(body),k.secretKey))});
 let ok=false,left=live().length;const who=target.n;
 const end=()=>{if(!sending)return;sending=false;clearTimeout(timer);if(ok){target.fish=0;pick=0}
  if(view==='send')sendScreen(ok?`✅ Gönderildi! ${esc(who)} oyunu açınca alacak.`:'Gönderilemedi, tekrar dene')};
 const timer=setTimeout(end,8000);
 live().forEach(c=>c.publish(GIFT+target.id+'/'+id,payload,{qos:1,retain:true},err=>{if(!err)ok=true;if(!--left||ok)end()}))}

const prevPanel=modPanel;
modPanel=function(info){view='';prevPanel(info);const grid=panel.querySelector('.grid');if(grid)grid.insertAdjacentHTML('beforeend','<button data-g="gift">🎁 Oyunculara gönder</button>')};
panel.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||!el.dataset.g||!isAdmin())return;const a=el.dataset.g;beep(600,900,.06,'sine',.08);
 if(a==='back'){modPanel()}
 else if(a==='gift'){myKeys()?listScreen():keyScreen()}
 else if(a==='savekey'){const v=document.getElementById('gkey').value.trim();if(!keys(v))return keyScreen('Bu anahtar yanlış, tamamını kopyaladığından emin ol');put('giftKey',v);listScreen()}
 else if(a==='list'){listScreen()}
 else if(a==='user'){const p=people.get(el.dataset.id);if(!p)return;target={id:el.dataset.id,n:p.n,fish:0};pick=0;sendScreen()}
 else if(a==='add'){target.fish=Math.min(100000,fishBox()+ +el.dataset.v);sendScreen()}
 else if(a==='cat'){target.fish=fishBox();pick^=1<<+el.dataset.v;sendScreen()}
 else if(a==='allcats'){target.fish=fishBox();const all=(1<<CATS.length)-1;pick=pick===all?0:all;sendScreen()}
 else if(a==='send'){send()}});

{const s=document.createElement('style');s.textContent='#gift{position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(20,14,44,.65);padding:16px}'
 +'#gift .card:not(:first-child){display:none}#gift .card{text-align:center;min-width:240px}#gift b{font-size:22px}'
 +'#mod .person{display:flex;justify-content:space-between;align-items:center;gap:8px;flex:none;width:min(320px,100%);font-size:17px}#mod .person small{font-size:12px;opacity:.7}'
 +'#mod .quick{display:flex;gap:6px;justify-content:center;margin-top:6px}#mod .quick button{font-size:14px;padding:6px 8px;width:auto;min-height:0;margin:0}#mod #gfish{width:160px;margin-top:6px}';document.head.appendChild(s)}
})();
