// Online koruma: her telefon, diğer oyunculardan gelen bilgiyi oyunun kurallarına göre denetler.
// Harita oda tohumundan üretildiği için herkes direklerin ve eşyaların yerini kendisi hesaplayabilir.
// İmkânsız bir hareket görülürse kurucu o oyuncuyu odadan atar; hile kurucudaysa oyuncular odadan ayrılır.
let guardCheck;
(()=>{
const PUB=Uint8Array.from(atob('FrjqkNyDHHm+QfA3TA3Z3PXZg2KMtrV2E0HP0/JsCz0='),c=>c.charCodeAt(0));
const S=sec=>Math.round(sec/STEP);
const enc=s=>new TextEncoder().encode(s),b64=u=>btoa(String.fromCharCode(...u)),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

// ---------- admin rozeti: adminin mod menü güçleri yalnızca gizli anahtarla imzalıysa kabul edilir ----------
function secret(){if(!isAdmin())return null;try{const s=unb64((localStorage.getItem('giftKey')||'').replace(/-/g,'+').replace(/_/g,'/').replace(/\s+/g,'')+'=');
  if(s.length!==32)return null;const k=nacl.sign.keyPair.fromSeed(s);return b64(k.publicKey)===b64(PUB)?k:null}catch(e){return null}}
let mine={tag:'',badge:''};
function badge(n){const tag=n.code+'|'+n.id;if(mine.tag===tag)return mine.badge;const k=secret();if(!k)return'';
 const at=Date.now();mine={tag,badge:at+'.'+b64(nacl.sign.detached(enc('adm|'+tag+'|'+at),k.secretKey))};return mine.badge}
const seen=new Map();
function isBadge(n,id,str){if(typeof str!=='string'||str.length<20||str.length>120)return false;const tag=n.code+'|'+id,key=tag+'|'+str;
 let ok=seen.get(key);if(ok===undefined){try{const[at,sig]=str.split('.');ok=Math.abs(Date.now()-at)<2*864e5&&nacl.sign.detached.verify(enc('adm|'+tag+'|'+at),unb64(sig),PUB)}catch(e){ok=false}
  if(seen.size>200)seen.clear();seen.set(key,ok)}return ok}

// ---------- haritanın zaman çizelgesi (her telefonda aynı) ----------
let line=null;
function timeline(n,step){const key=[n.seed,n.run,n.np,n.md].join(':');
 if(!line||line.key!==key)line={key,d:[0],passed:0,at:[],item:[],revive:[0],team:[0]};
 const l=line;
 while(l.d.length<=step){const d=l.d[l.d.length-1]+Math.min(150+l.passed*2,250)*MODES[n.md][1]*(1+.03*(n.np-1))*STEP;
  while(netPost(l.passed).dist<d)l.passed++;
  // eşyaya ulaşıldığı adım
  for(;;){const i=l.at.length,p=netPost(i);if(p.dist-36>d)break;l.at.push(l.d.length);l.item.push(p.item);
   l.revive.push(l.revive[i]+(p.item==='revive'?1:0));l.team.push(l.team[i]+(p.item==='team'?1:0))}
  l.d.push(d)}
 return l}
// oyunun şu anki adımı: ekran çizimi bir an durmuş olsa bile saatten hesaplanır
const nowStep=n=>Math.max(n.steps|0,((nowMs()-n.start)/1000/STEP)|0);
// bu ana kadar haritada kaç tane "diriltme" / "takım kalkanı" eşyası çıktı
function available(n,kind){const upto=nowStep(n)+S(5),l=timeline(n,upto);let i=l.at.length;while(i>0&&l.at[i-1]>upto)i--;return l[kind][i]}

// ---------- tek bir oyuncunun hareket denetimi ----------
// s: {id, st (oyun adımı), al (yükseklik), a (hayatta mı), cat}. true dönerse hile.
function inspect(n,s){let g=n.guard.get(s.id);
 const perks=(CATS[s.cat]||CATS[0])[4],charges=perks.shield>1?2:1;
 if(!g){g={next:0,bank:perks.shield||0,ghost:-1,grace:-1,dead:null,alive:null,last:-1,shAt:-1,hit:new Set(),bad:new Set()};n.guard.set(s.id,g)}
 const st=s.st;
 if(!(st>g.last&&st<=nowStep(n)+S(10)&&st<216000))return g.bad.size>2;
 g.last=st;
 const l=timeline(n,st),alive=!!s.a;
 // bu ana kadar geçilen eşyalar: en iyi ihtimalle hepsini aldığı varsayılır
 while(g.next<l.at.length&&l.at[g.next]<=st){const i=g.next++,item=l.item[i];
  if(item==='shield'||item==='team')g.bank=charges;
  else if(item==='ghost')g.ghost=l.at[i]+S(7.5);
  // kabuk yenilenmesinin tam yeri dışarıdan bilinemez: yenilenen kalkanlı kedilere sık sık hak tanınır
  if(perks.regen&&i%4===0)g.bank=charges}
 if(n.adminShAt>g.shAt){g.shAt=n.adminShAt;g.bank=charges}
 // ölüm anı olarak son "hayatta" görülen an alınır; hiç hayatta görülmediyse (sonradan katıldık) süre bilinemez
 if(!alive){if(g.dead===null)g.dead=g.alive===null?-1e9:g.alive;return g.bad.size>2}
 g.alive=st;
 if(g.dead!==null){   // dirilme: süre dolmuş ya da diriltme eşyası/admin olmalı
  const item=l.item.some((x,i)=>x==='revive'&&l.at[i]>=g.dead-S(3)&&l.at[i]<=st+S(1));
  if(!(st-g.dead>=S(7)||item||n.adminRvAt>=g.dead-S(3)))g.bad.add('r'+st);
  g.dead=null;g.grace=st+S(3.8);g.bank=perks.shield?charges:0}
 if(s.al<14||s.al>540)g.bad.add('b'+(st/60|0));   // oyun alanının dışında
 const d=l.d[st],i=Math.round((d-gateDist(0))/(gateDist(1)-gateDist(0)));
 if(i>=0){const rel=d+32-gateDist(i);
  if(rel>=14&&rel<=50){const p=netPost(i),osc=Math.sin(st*STEP*2+p.ph)*p.amp;
   // kedinin ortası direğin içindeyse
   if((s.al<p.alt-osc-5||s.al>p.alt+p.gap-osc+5)&&!g.hit.has(i)){g.hit.add(i);
    if(st<=g.ghost||st<=g.grace){}
    else if(g.bank>0){g.bank--;g.grace=st+S(1.8)}
    else g.bad.add('p'+i)}}}
 return g.bad.size>2}
guardCheck=inspect;

// ---------- sonuçlar ----------
function kick(n,p){(n.banned||(n.banned=new Set())).add(p.id);const out={t:'kick',to:p.id};
 dcSend(p,JSON.stringify(out));pub(n,out,true);setTimeout(()=>closeRtc(p),600);n.players.delete(p.id);
 msg=p.name+' hile şüphesiyle atıldı';msgT=3.5;beep(300,120,.4)}
// odadan ayrıl; bu turda toplanan balıklar sayılmaz
function walkOut(n,text){fish=0;n.playing=false;state='menu';reset();ui.className='';leave();waiting(text)}
const KICKED='Odadan çıkarıldın: oyun kurallarına uymayan bir hareket algılandı.';
const BADHOST='Bu odayı kuran kişide hile tespit edildi, odadan çıktın. Bu turun balıkları sayılmadı.';

// ---------- online motoruna bağlanma ----------
const prevState=myState;
myState=function(n){const m=prevState(n);if(!n.bot){if(n.playing)m.st=n.steps;const b=badge(n);if(b)m.ad=b}return m};
const prevSnap=snapshot;
snapshot=function(n){const snap=prevSnap(n);if(n.bot)return snap;
 snap.p.forEach(r=>{const p=r[0]===n.id?null:n.players.get(r[0]);r[13]=p?p.st:n.steps|0;r[14]=p?p.ad||'':badge(n)});return snap};
const prevBegin=begin;
begin=function(...a){prevBegin(...a);const n=net;if(!n||n.bot)return;n.guard=new Map();n.cheats=new Set();n.adminRvAt=n.adminShAt=-1;n.start0=n.start};

function fromPlayer(n,m,via,prev){
 const id=String(m.id||'').slice(0,12);
 if(n.banned&&n.banned.has(id)){if(nowMs()-(n.toldAt||0)>2000){n.toldAt=nowMs();pub(n,{t:'kick',to:id},true)}return}
 if(m.t!=='s')return prev(m,via);
 const admin=isBadge(n,id,m.ad),live=n.playing&&n.guard&&!!m.pl&&m.run===n.run&&!document.hidden;let extra=false;
 if(live&&!admin){const rv=available(n,'revive'),sh=available(n,'team');
  if((m.rv|0)>rv){m.rv=rv;extra=true}if((m.sh|0)>sh){m.sh=sh;extra=true}}
 const old=n.players.get(id),q=old?old.lastQ:-1,before=old?[old.rv|0,old.sh|0]:[0,0];
 prev(m,via);
 const p=n.players.get(id);if(net!==n||!p||p.lastQ!==m.q||m.q===q)return;
 p.ad=admin?m.ad:'';if(!live)return;
 p.st=m.st|0;
 if(admin){if(p.rv>before[0])n.adminRvAt=n.steps;if(p.sh>before[1])n.adminShAt=n.steps;return}
 // oyun adımı ilerlemeyen ya da çok ileride olan bir telefon denetlenemez
 if(p.a&&nowMs()>n.start+3000&&!document.hidden){p.odd=p.st===p.prevSt||p.st>nowStep(n)+S(10)?(p.odd|0)+1:0}else p.odd=0;
 p.prevSt=p.st;
 if(inspect(n,{id,st:p.st,al:p.al,a:p.a,cat:p.cat})||extra||p.odd>100)kick(n,p)}

function fromHost(n,m,via,prev){
 if(m.t==='kick'){if(m.to===n.id)walkOut(n,KICKED);return}
 if(m.t!=='r'||!Array.isArray(m.p)||!m.p.length)return prev(m,via);
 const hostId=String(m.p[0][0]),live=n.playing&&n.guard&&m.run===n.run,admins=new Set(),extra=new Set();
 m.p.forEach(r=>{if(isBadge(n,String(r[0]),r[14]))admins.add(String(r[0]))});
 if(live&&!document.hidden){
  m.sc=Math.min(+m.sc||0,n.passed+3);   // kurucu skoru şişiremez
  // kurucu oyunun akışını birkaç saniyeden fazla yavaşlatamaz/hızlandıramaz
  if(m.ph==='play'){const lag=Math.min(n.rtt/2,500),now=nowMs(),want=now+3000-(num(m.at,0,36e5)+lag),kept=num(want,n.start0-4000,n.start0+4000);
   if(kept!==want)m.at=now+3000-kept-lag}
  const rv=available(n,'revive'),sh=available(n,'team');
  m.p.forEach(r=>{const id=String(r[0]);if(id===n.id||admins.has(id))return;
   if((r[9]|0)>rv){r[9]=rv;extra.add(id)}if((r[10]|0)>sh){r[10]=sh;extra.add(id)}})}
 const before=new Map([...n.players].map(([id,p])=>[id,[p.rv|0,p.sh|0]]));
 prev(m,via);
 if(net!==n||n.lastQ!==m.q)return;
 for(const r of m.p.slice(0,MAXP)){const id=String(r[0]),p=n.players.get(id);if(!p||id===n.id)continue;
  p.st=r[13]|0;
  if(live&&n.playing&&p.pl){
   if(admins.has(id)){const b=before.get(id)||[0,0];if(p.rv>b[0])n.adminRvAt=n.steps;if(p.sh>b[1])n.adminShAt=n.steps}
   else if(inspect(n,{id,st:p.st,al:p.al,a:p.a,cat:p.cat})||extra.has(id)){
    if(id===hostId)return walkOut(n,BADHOST);
    n.cheats.add(id)}}
  if(n.cheats&&n.cheats.has(id)){p.a=0;p.pl=false}}}

const prevReceive=receive;
receive=function(m,via){const n=net;if(!n||!m||n.bot)return prevReceive(m,via);
 (n.role==='h'?fromPlayer:fromHost)(n,m,via,prevReceive)};

// ---------- admin ----------
const prevAction=modAction;
modAction=function(a){
 // anahtar yoksa takıma etki eden güçler hiç gönderilmez (diğer telefonlar hile sayardı)
 if(net&&!net.bot&&net.playing&&(a==='revall'||a==='shall')&&!secret())return modPanel('Önce hediye anahtarını gir');
 prevAction(a);const n=net;if(!n||n.bot||!n.playing)return;
 if(a==='revall'||a==='selfrev')n.adminRvAt=n.steps;else if(a==='shall')n.adminShAt=n.steps};
const prevPanel=modPanel;
modPanel=function(info){prevPanel(info);if(net&&!net.bot&&!secret()){const box=panel.querySelector('.mmb');
 if(box)box.insertAdjacentHTML('afterbegin','<p class="note" id="nokey">⚠️ Online\'da hile açmadan önce 🎁 Hediye bölümüne anahtarını gir. Yoksa diğer oyuncuların oyunu seni hileci sayar.</p>')}};
})();
