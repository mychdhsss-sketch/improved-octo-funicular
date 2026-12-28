// Sıralama: her telefon kendi rekorunu online modun kullandığı sunuculara "kalıcı mesaj" olarak bırakır.
// Oyun her açıldığında kayıt tazelenir; 14 gün tazelenmeyen (silinmiş) kayıtlar listeden düşer.
(()=>{
const ROOT='ucankedi/lb1/',TTL=14*864e5;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let rid=get('rid');if(!rid){rid=Math.random().toString(36).slice(2,12);put('rid',rid)}
// telefonda bir satır: hesapla oynandıysa hesabın rekoru (çıkış yapınca misafir kaydı onun yerine geçmez)
function mine(){if(isAdmin()||!(best>0))return null;   // hile açık olan hesap sıralamaya girmez
 if(SESSION)put('lbAcc','1');else if(get('lbAcc'))return null;
 return{n:clean(myName),s:best,c:sel}}
const open=url=>mqtt.connect(url,{connectTimeout:8000,reconnectPeriod:0});
const sent=[],tried=[];
function send(){const row=mine();if(!row)return;const line=JSON.stringify(row);
 BROKERS.forEach((url,i)=>{if(sent[i]===line||Date.now()-(tried[i]||0)<30000&&sent[i]!==undefined)return;
  let c;try{c=open(url)}catch(e){return}tried[i]=Date.now();sent[i]=line;
  const end=ok=>{clearTimeout(timer);if(!ok){sent[i]='';}c.end(true)},timer=setTimeout(()=>end(false),12000);
  c.on('error',()=>end(false));
  c.on('connect',()=>c.publish(ROOT+rid,JSON.stringify({...row,at:Date.now()}),{qos:1,retain:true},err=>end(!err)))})}
setInterval(send,5000);setTimeout(send,1200);

// ---------- ekran ----------
let close=()=>{};
function board(){close();
 show('<h2>🏅 Sıralama</h2><div id="board"><div class="card">Yükleniyor…</div></div>'+btn('menu','← Geri','back'),true);
 const box=document.getElementById('board'),found=new Map(),clients=[];let reached=false,soon=0,waited=false;
 const render=final=>{if(!box.isConnected){close();return}
  const own=mine();if(own)found.set(rid,{...own,at:Date.now()});
  // aynı ismin en yeni kaydı kalır (silip yeniden kuran iki kez görünmesin); hazır "Kedi42" isimleri hariç
  const names=new Map();for(const[id,r]of found){const key=/^Kedi\d*$/.test(r.n)?id:r.n.toLowerCase(),old=names.get(key);if(!old||r.at>old[1].at)names.set(key,[id,r])}
  const rows=[...names.values()].sort((a,b)=>b[1].s-a[1].s||a[1].at-b[1].at).slice(0,50);
  const note=isAdmin()?'<div class="card">👑 Admin hesabı sıralamaya girmez</div>':'';
  box.innerHTML=note+(rows.map(([id,r],n)=>`<div class="rank${id===rid&&own?' me':''}"><b>${['🥇','🥈','🥉'][n]||n+1}</b>${catPic(r.c)}<span>${esc(r.n)}</span><em>🏆 ${r.s}</em></div>`).join('')
   ||`<div class="card">${!final?'Yükleniyor…':reached?'Henüz kimse yok. İlk sen ol!':'Sunucuya bağlanılamadı. İnternetini kontrol et.'}</div>`)
   +(final&&!reached&&rows.length?'<div class="card">Sunucuya bağlanılamadı, yalnızca senin kaydın görünüyor.</div>':'')};
 const later=()=>{if(!soon&&waited)soon=setTimeout(()=>{soon=0;render(false)},300)};
 BROKERS.forEach(url=>{let c;try{c=open(url)}catch(e){return}clients.push(c);c.on('error',()=>{});
  c.on('connect',()=>{reached=true;c.subscribe(ROOT+'+')});
  c.on('message',(topic,buf)=>{let m;try{m=JSON.parse(buf)}catch(e){return}const id=topic.slice(ROOT.length),s=Math.floor(+(m&&m.s)),at=+(m&&m.at);
   if(!(s>0&&s<100000)||!(Math.abs(Date.now()-at)<TTL)||found.size>2000&&!found.has(id))return;
   if(found.has(id)&&found.get(id).at>=at)return;
   found.set(id,{n:clean(m.n),s,c:CATS[m.c|0]?m.c|0:0,at});later()})});
 const t1=setTimeout(()=>{waited=true;render(false)},1500),t2=setTimeout(()=>{render(true);close()},6000);
 close=()=>{clearTimeout(t1);clearTimeout(t2);clearTimeout(soon);clients.forEach(c=>c.end(true));close=()=>{}}}

const prevMenu=menu;
menu=function(){close();prevMenu();ui.querySelector('.stats').insertAdjacentHTML('afterbegin','<button class="rankbtn" data-c="board">🏅 Sıralama</button>')};
ui.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||el.dataset.c!=='board')return;beep(600,900,.06,'sine',.08);board()});
{const s=document.createElement('style');s.textContent='.stats button.rankbtn{width:auto;min-height:0;margin:0 0 3px;font-size:14px;padding:8px 11px;border-radius:16px;white-space:nowrap}#board{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;flex:none}'
 +'.rank{display:flex;align-items:center;gap:8px;width:min(330px,100%);box-sizing:border-box;background:#fff6e0;border:3px solid var(--ink);border-radius:16px;padding:3px 12px;font-weight:700}'
 +'.rank b{width:30px;font-size:18px;flex:none}.rank canvas.pv{width:50px;height:40px}.rank span{flex:1;text-align:left;overflow:hidden;white-space:nowrap}.rank em{font-style:normal;flex:none}.rank.me{background:linear-gradient(#ffe45e,#ffd06a)}'
 +'@media (max-height:620px){canvas.hero{width:150px;height:96px}.logo{margin-top:8px}}@media (max-width:340px){.logo{transform:scale(.82);transform-origin:top center}}';document.head.appendChild(s)}
if(ui.classList.contains('main'))menu();
})();
