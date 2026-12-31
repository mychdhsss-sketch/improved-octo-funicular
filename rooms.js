// Public / Private oda ve "Sunucular" listesi.
// Public odanın kurucusu birkaç saniyede bir "buradayım" mesajı yollar; liste yalnızca o an sesi gelen odaları gösterir,
// böylece kapanmış oda listede kalmaz. Private oda hiçbir şey duyurmaz, yalnızca kodla girilir.
(()=>{
const ROOMS='ucankedi/pub3/',ALIVE=8000;

// ---------- kurucu: odayı duyur ----------
function announce(extra){const n=net;if(!n||n.role!=='h'||!n.public||!n.ready)return;
 const msg=JSON.stringify(extra||{n:myName,c:sel,p:n.players.size+1,s:n.playing?1:0});
 n.links.forEach(c=>{if(c&&c.connected)c.publish(ROOMS+n.code,msg)})}
setInterval(announce,2500);
const prevLeave=leave;
leave=function(){announce({x:1});prevLeave()};

// ---------- takım modu girişi ----------
lobby=function(){menu();show(`<h2>Takım Modu</h2><div class="card">En fazla ${MAXP} kişi. Kişi arttıkça oyun zorlaşır. 100 puanda görünüm 3D olur!<br>İsmin: <b>${esc(myName)}</b></div>`
 +'<button class="big" data-r="create">➕ Oda kur</button><button class="big online" data-r="servers">🌍 Sunucular</button>'
 +nb('pad','🔢 Kodla katıl')+btn('menu','← Geri','back'),true)};
function createScreen(){show('<h2>Oda kur</h2>'
 +'<button class="vis pubv" data-r="public"><b>🌍 Public</b><small>Sunucular listesinde görünür, herkes katılabilir</small></button>'
 +'<button class="vis" data-r="private"><b>🔒 Private</b><small>Listede görünmez, yalnızca kodu bilen girer</small></button>'
 +nb('lobby','← Geri','back'),true)}
function create(open){connect('h',String(10000+Math.random()*90000|0));if(net)net.public=open}
const prevRoom=room;
room=function(force){prevRoom(force);const n=net;if(!n||n.role!=='h'||ui.querySelector('#vis'))return;
 const h=ui.querySelector('h2');if(!h)return;
 h.insertAdjacentHTML('afterend',`<div class="tag" id="vis">${n.public?'🌍 Public · Sunucular listesinde':'🔒 Private · kodu arkadaşlarına söyle'}</div>`);
 announce()};

// ---------- sunucular listesi ----------
let stop=()=>{};
function servers(){stop();
 show('<h2>🌍 Sunucular</h2><div id="rooms"><div class="card">Açık odalar aranıyor…</div></div>'+nb('lobby','← Geri','back'),true);
 const box=document.getElementById('rooms'),found=new Map(),clients=[],began=performance.now();let shown='';
 BROKERS.forEach(url=>{let c;try{c=mqtt.connect(url,{connectTimeout:8000,reconnectPeriod:3000})}catch(e){return}
  clients.push(c);c.on('error',()=>{});c.on('connect',()=>c.subscribe(ROOMS+'+'));
  c.on('message',(topic,buf,packet)=>{if(packet&&packet.retain)return;const code=topic.slice(ROOMS.length);if(!/^\d{5}$/.test(code))return;
   let m;try{m=JSON.parse(buf)}catch(e){return}if(!m)return;if(m.x){found.delete(code);render();return}
   if(!found.has(code)&&found.size>=60)return;
   found.set(code,{n:clean(m.n),c:CATS[m.c|0]?m.c|0:0,p:Math.max(1,Math.min(MAXP,m.p|0)),s:m.s?1:0,seen:performance.now()});
   if(!shown.includes(`data-code="${code}"`))render()})});
 function render(){const now=performance.now();for(const[code,r]of found)if(now-r.seen>ALIVE)found.delete(code);
  // bekleyen odalar önce, dolu olanlar en sonda; yerleri zıplamasın diye kod sırasıyla
  const rank=r=>r.p>=MAXP?2:r.s;
  const rows=[...found].sort((a,b)=>rank(a[1])-rank(b[1])||a[0].localeCompare(b[0]));
  const html=rows.map(([code,r])=>`<button class="server" data-r="join" data-code="${code}" ${r.p>=MAXP?'disabled':''}>${catPic(r.c)}<span><b>${esc(r.n)}</b><small>👥 ${r.p}/${MAXP} · ${r.p>=MAXP?'Dolu':r.s?'Oyunda':'Bekliyor'}</small></span><em>${r.p>=MAXP?'':'Katıl'}</em></button>`).join('')
   ||(clients.some(c=>c.connected)?now-began<3500?'<div class="card">Açık odalar aranıyor…</div>':'<div class="card">Şu an açık public oda yok. İlk odayı sen kur!</div><button data-r="public">🌍 Public oda kur</button>'
     :now-began<6000?'<div class="card">Sunucuya bağlanılıyor…</div>':'<div class="card">Sunucuya bağlanılamadı. İnternetini kontrol et.</div>');
  if(html!==shown){shown=html;box.innerHTML=html}}
 const timer=setInterval(()=>{if(box.isConnected)render();else stop()},700);
 stop=()=>{clearInterval(timer);clients.forEach(c=>c.end(true));stop=()=>{}}}

ui.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||!el.dataset.r)return;const a=el.dataset.r,code=el.dataset.code;beep(600,900,.06,'sine',.08);
 if(a==='create')createScreen();else if(a==='servers')servers();
 else{stop();if(a==='public')create(true);else if(a==='private')create(false);else if(a==='join')connect('g',code)}});

{const s=document.createElement('style');s.textContent='#rooms{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;flex:none}'
 +'button.vis{display:flex;flex-direction:column;gap:3px;width:min(320px,100%);padding:16px 12px}button.vis b{font-size:25px}button.vis small{font-size:13px;font-weight:500;line-height:1.35}button.vis.pubv{background:linear-gradient(#6ff0c0,#23b98f)}'
 +'button.server{display:flex;align-items:center;gap:8px;width:min(340px,100%);padding:6px 10px;text-align:left}.server canvas.pv{width:56px;height:46px;flex:none}'
 +'.server span{flex:1;min-width:0}.server b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.server small{display:block;font-size:12px;font-weight:600;opacity:.75}'
 +'.server em{font-style:normal;font-size:14px;background:var(--ink);color:#fff;border-radius:11px;padding:5px 10px;flex:none}.server em:empty{display:none}button.server:disabled{opacity:.5}';document.head.appendChild(s)}
})();
