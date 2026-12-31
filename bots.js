// Ana menüde bölünmüş "Online | Bot Server" düğmesi, internet denetimi ve botlarla takım maçı.
// Bot maçı online modun motorunu sunucusuz kullanır; botlar oyuncu gibi zıplar, hata yapar, ölür ve yeniden doğar.
(()=>{
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const MAXBOT=10;
let count=Math.max(0,Math.min(MAXBOT,+get('bots')||0));

// ---------- internet var mı ----------
const PROBES=window.TEST_PROBES||['https://www.gstatic.com/generate_204','https://cp.cloudflare.com/generate_204',
 'https://raw.githubusercontent.com/mychdhsss-sketch/improved-octo-funicular/main/manifest.json'];
let hasNet=navigator.onLine!==false,checking=false;
function paint(){const b=ui.querySelector('[data-n=lobby]'),w=ui.querySelector('.nonet');if(!b||!w)return;b.disabled=!hasNet;w.style.display=hasNet?'none':'block'}
function setNet(v){hasNet=v;paint()}
// adreslerden biri bile yanıt verirse internet var
function check(){if(navigator.onLine===false)return setNet(false);if(checking)return;checking=true;let left=PROBES.length,done=false;
 const end=ok=>{if(done||!ok&&--left>0)return;done=true;checking=false;setNet(ok)};
 PROBES.forEach(url=>{const ctl=window.AbortController?new AbortController():null;let over_=false;
  const once=ok=>{if(over_)return;over_=true;clearTimeout(timer);end(ok)},timer=setTimeout(()=>{if(ctl)ctl.abort();once(false)},5000);
  fetch(url+'?t='+Date.now(),{mode:'no-cors',cache:'no-store',signal:ctl?ctl.signal:undefined}).then(()=>once(true),()=>once(false))})}
addEventListener('online',check);addEventListener('offline',()=>setNet(false));
let ticks=0;setInterval(()=>{ticks++;if(!net&&state==='menu'&&!document.hidden&&(!hasNet||ticks%5===0))check()},3000);

// ---------- ana menü ----------
const prevMenu=menu;
menu=function(){prevMenu();const old=ui.querySelector('[data-n=lobby]');if(!old)return;
 const duo=document.createElement('div');duo.className='duo';
 duo.innerHTML='<div><span class="nonet">📡 İnternet yok</span><button class="online" data-n="lobby">🌐 Online</button></div>'
  +`<div><button class="online botbtn" data-b="bots">🤖 Bot Server<small>${count}/${MAXBOT} bot</small></button></div>`;
 old.replaceWith(duo);paint();check()};

// ---------- bot kadrosu ----------
const NAMES=['Mert','Zeynep','Efe','Elif','kedici34','Arda','Defne','PamukPati','Yiğit_06','Nisa','BoraTR','Miraç','Ecrin','Kaan','minnoş','Berk','Azra','Toprak'];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let squad=null;
function roster_(){if(!squad){const names=shuffle(NAMES.filter(n=>n.toLowerCase()!==myName.toLowerCase())),cats=shuffle(CATS.map((c,i)=>i).filter(i=>onSale(CATS[i][0])));
  squad=names.slice(0,MAXBOT).map((n,i)=>({name:n,cat:cats[i%cats.length]}))}
 return squad}
function botScreen(){const team=roster_().slice(0,count);
 show('<h2>🤖 Bot Server</h2><div class="card">Botlarla takım maçı, internet gerekmez. Bot sayısını sen ayarla; kişi arttıkça oyun zorlaşır.</div>'
  +`<div class="stepper"><button data-b="dec" ${count?'':'disabled'}>−</button><div><b>${count}/${MAXBOT}</b><small>bot</small></div><button data-b="inc" ${count<MAXBOT?'':'disabled'}>+</button></div>`
  +`<button class="big" data-b="go" ${count?'':'disabled'}>▶ Başlat</button>`
  +(team.length?`<div class="list ${team.length>4?'many':''}">${team.map(p=>`<div>${catPic(p.cat)}${esc(p.name)}</div>`).join('')}</div>`:'<div class="card">+ ile en az 1 bot ekle</div>')
  +btn('menu','← Geri','back'),true)}

// ---------- maçı kur ----------
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.6;
function startBots(){if(!count)return botScreen();leave();
 const n=net=newNet('h','BOT');n.bot=true;n.ready=true;n.paused=n.resumeAt=0;n.rvSeen=n.shSeen=0;n.teamUsed={};
 const skills=shuffle(Array.from({length:count},(_,i)=>count>1?.35+.6*i/(count-1):.65));
 roster_().slice(0,count).forEach((r,i)=>{const perks=CATS[r.cat][4];
  n.players.set('bot'+i,{id:'bot'+i,name:r.name,cat:r.cat,heard:nowMs(),via:undefined,
   brain:{s:skills[i],y:0,vy:0,off:0,gate:-1,wait:0,tap:0,freeze:0,lapse:0,safe:0,shield:perks.shield||0,max:perks.shield||0,rad:perks.small?15:19,got:{},slot:i}})});
 const elapsed=0;begin(Math.random()*1e9|0,mode,Date.now(),Math.min(count+1,10),elapsed);
 n.players.forEach(p=>{p.run=n.run;p.brain.y=H-GROUND-FH/2;p.brain.vy=0})}

// ---------- bot davranışı ----------
function gatesNow(){const n=net,floor=H-GROUND,cx=W*.28,time=n.steps*STEP,list=[];
 for(let i=Math.max(0,n.passed-2);i<n.passed+4;i++){const p=netPost(i),gy=floor-p.alt-p.gap+Math.sin(time*2+p.ph)*p.amp;
  list.push({i,x:cx+p.dist-n.d-32,gy,gap:p.gap,mid:gy+p.gap/2,item:p.item})}
 return list}
const botX=b=>W*.28-22-(b.slot%3)*16;   // ekranda çizildiği yer (online moddaki gibi biraz geride)
const bots=()=>[...net.players.values()].filter(p=>p.brain);
function shieldUp(p){const b=p.brain;b.shield=Math.max(b.shield,b.max>1?2:1)}
function rise(p,gates){const b=p.brain,g=gates.find(q=>q.x+64+b.rad>W*.28);
 p.a=1;p.w=0;b.y=g?g.mid:H-GROUND-FH/2;b.vy=0;b.safe=3;b.hover=1.2;b.shield=b.max;b.tap=b.freeze=b.wait=0;
 p.al=p.shown=H-GROUND-b.y;ringFx(botX(b),b.y,'#7dff7a')}
function down(p){const b=p.brain;p.a=0;p.w=RESPAWN;p.vy=0;b.shield=0;
 burst(botX(b),b.y,'feather',10,'#ffe2b8',130);floatText(botX(b)+20,b.y-24,p.name+' düştü','#ff9bd2',13)}
function hurt(p,floorHit){const b=p.brain;if(b.safe>0){if(floorHit)b.vy=-390;return}
 if(b.shield>0){b.shield--;b.safe=1.4;b.vy=floorHit?-420:-200;burst(botX(b),b.y,'spark',10,'#9ef6ff',140);return}
 down(p)}
// şimdi zıplarsam / beklersem kaç adım sağ kalırım? (bir oyuncunun göz kararı tahmini)
function fate(b,gates,flapNow,target,steps){const cx=W*.28,floor=H-GROUND,ceil=floor-FH,move=speedNow()*STEP;let y_=b.y,v=flapNow?-390:b.vy;
 const first=gates.find(g=>g.x+64+b.rad>cx);
 for(let k=0;k<steps;k++){
  // ileride bir sonraki direğe geçince hedef de ona göre değişir
  const ahead=gates.find(g=>g.x-move*k+64+b.rad>cx),aim=!ahead||ahead===first?target:ahead.mid+27;
  if(k>5&&y_>aim&&v>(y_>aim+55?-250:0))v=-390;
  v=Math.min(v+1150*STEP,560);y_+=v*STEP;if(y_<ceil+20){y_=ceil+20;v=0}
  if(y_>floor-20)return k;
  const d=move*(k+1),r=b.rad+1;
  for(const g of gates){const x=g.x-d;if(x>cx+r||x+64<cx-r)continue;
   const touch=(rx,ry,rw,rh)=>Math.hypot(cx-Math.max(rx,Math.min(cx,rx+rw)),y_-Math.max(ry,Math.min(y_,ry+rh)))<r;
   if(touch(x+10,-50,44,g.gy+50)||touch(x,g.gy-22,64,22)||touch(x+10,g.gy+g.gap,44,H)||touch(x,g.gy+g.gap,64,22))return k}}
 return steps}
// bir oyuncu gibi düşün: hedefi biraz ıskalar, geç tepki verir, bazen dalar
function think(p,gates){const b=p.brain,cx=W*.28,weak=1-b.s,k=gates.findIndex(q=>q.x+64+b.rad>cx),g=gates[k];
 const next=g&&gates[k+1],drop=next?next.mid-g.mid:0,past=g&&g.x+32<cx,edge=g?g.gap/2-b.rad-4:0;
 if(g){
  if(g.i!==b.gate){b.gate=g.i;b.off=gauss()*(2+weak*15);b.lapse=0;
   const r=Math.random(),slip=.014+weak*weak*.2;
   if(r<slip/2)b.lapse=40+Math.random()*70;                               // direğe yaklaşınca dalıp geç kalacak
   else if(r<slip)b.off=(Math.random()<.5?-1:1)*(34+Math.random()*28)}    // boşluğu yanlış ayarlayacak
  if(b.lapse&&g.x-cx<b.lapse){b.freeze=.14+Math.random()*.2;b.lapse=0}}
 // sıradaki boşluğa hazırlık: aşağıdaysa zıplamayı bırakıp alçal, yukarıdaysa boşluğun üstünden çık
 let target=(g?g.mid:H-GROUND-FH/2)+27+b.off;
 if(past&&drop>10)target=g.mid+edge+b.off*.5;
 else if(drop>90)target=g.mid+40+b.off;
 else if(past&&drop<-60)target=g.mid+10+b.off*.5;
 b.freeze-=STEP;
 if(b.tap>0){b.tap-=STEP;if(b.tap<=0&&b.freeze<=0)b.vy=-390;return}
 b.wait-=STEP;if(b.freeze>0||b.wait>0)return;
 b.wait=.015+Math.random()*(.02+weak*.05);
 const steps=Math.round(24+b.s*8),jump=fate(b,gates,true,target,steps),stay=fate(b,gates,false,target,steps);
 if(jump>stay||jump===stay&&b.y+b.vy*.06>target&&b.vy>(b.y>target+120?-320:b.y>target+55?-250:-110))b.tap=.008+Math.random()*(.01+weak*.035)}
function collect(p,g){const n=net,b=p.brain,type=g.item;b.got[g.i]=true;
 if(type==='shield')shieldUp(p);
 else if(type==='ghost')b.safe=Math.max(b.safe,4.5);
 else if((type==='team'||type==='revive')&&!n.teamUsed[g.i]){
  const fallen=state==='dead'||bots().some(q=>!q.a);
  if(type==='team'){n.teamUsed[g.i]=true;p.sh++;bots().forEach(q=>{if(q.a)shieldUp(q)})}
  else if(fallen){n.teamUsed[g.i]=true;p.rv++;const gates=gatesNow();bots().forEach(q=>{if(!q.a)rise(q,gates)})}}}
function botStep(){const n=net,floor=H-GROUND,ceil=floor-FH,cx=W*.28,gates=gatesNow();
 // oyuncunun (ya da mod menünün) dirilttiği / kalkan verdiği takım
 if(n.rv>n.rvSeen){n.rvSeen=n.rv;bots().forEach(p=>{if(!p.a)rise(p,gates)})}
 if(n.sh>n.shSeen){n.shSeen=n.sh;bots().forEach(p=>{if(p.a)shieldUp(p)})}
 const alive=state==='play'||bots().some(p=>p.a);
 for(const p of bots()){const b=p.brain;p.heard=nowMs();
  if(!p.a){if(alive){p.w-=STEP;if(p.w<=0)rise(p,gates)}continue}
  b.safe-=STEP;
  if(b.hover>0){b.hover-=STEP}else{think(p,gates);b.vy=Math.min(b.vy+1150*STEP,560);b.y+=b.vy*STEP}
  if(b.y<ceil+20){b.y=ceil+20;b.vy=0}
  for(const g of gates){
   if(g.item&&!b.got[g.i]&&Math.hypot(cx-(g.x+32),b.y-g.mid)<34)collect(p,g);
   const touch=(rx,ry,rw,rh)=>Math.hypot(cx-Math.max(rx,Math.min(cx,rx+rw)),b.y-Math.max(ry,Math.min(b.y,ry+rh)))<b.rad;
   if(touch(g.x+10,-50,44,g.gy+50)||touch(g.x,g.gy-22,64,22)||touch(g.x+10,g.gy+g.gap,44,H)||touch(g.x,g.gy+g.gap,64,22)){hurt(p,false);break}}
  if(p.a&&b.y>floor-20){b.y=floor-20;hurt(p,true)}
  if(p.a){p.al=p.shown=floor-b.y;p.vy=b.vy;p.at=0}}}
const prevStep=step;
step=function(){const n=net;prevStep();if(net===n&&n&&n.bot&&n.playing)botStep()};

// ---------- duraklatma: bot maçı gerçekten durur ----------
const botting=()=>!!(net&&net.bot&&net.playing);
function hold(){net.paused=net.paused||nowMs();net.resumeAt=0}
function carryOn(){if(botting()&&net.paused){ui.className='';net.resumeAt=nowMs()+1200}}
const prevPause=pause;
pause=function(){if(!botting())return prevPause();hold();
 show('<h2>DURAKLATILDI</h2><button class="big back" data-b="resume">▶ Devam</button><button data-n="quit">🏠 Ana menü</button>',true)};
const prevUpdate=update;
update=function(dt){const n=net;
 if(n&&n.bot&&n.playing&&n.paused){const now=nowMs();n.players.forEach(p=>p.heard=now);
  if(!n.resumeAt||now<n.resumeAt)return;
  n.start+=now-n.paused;n.prev=now;n.paused=n.resumeAt=0}
 prevUpdate(dt)};
const prevDraw=draw;
draw=function(){prevDraw();if(botting()&&net.resumeAt)txt(Math.max(1,Math.ceil((net.resumeAt-nowMs())/400)),W/2,H*.34,84,'#ffd23f')};
const prevTap=tap;
tap=function(x,yy){if(botting()&&net.paused)return;prevTap(x,yy)};
// uygulama arka plana geçerse ölmek yerine duraklar
const prevDie=die;
die=function(){if(botting()&&document.hidden)return pause();prevDie()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&botting()&&!net.paused)pause()});
// mod menü açıkken de durur
const openMod=modbtn.onclick;
modbtn.onclick=()=>{if(botting()&&isAdmin())hold();openMod()};
const prevClose=closePanel;
closePanel=function(){prevClose();if(botting()&&net.paused&&!ui.classList.contains('on'))carryOn()};
// Android geri tuşu: beklerken de duraklatır (uygulamadan çıkmasın)
const prevBack=window.goBack;
window.goBack=()=>{if(panel.style.display!=='flex'&&!ui.classList.contains('on')&&net&&net.playing&&state==='dead'){pause();return true}return prevBack()};

// ---------- maç sonu ----------
const prevFinish=finish;
finish=function(sc,lost){const n=net;if(!(n&&n.bot))return prevFinish(sc,lost);
 n.playing=false;n.over=true;state='over';deadAt=t;score=sc;wallet+=fish;save('fish',wallet);games++;save('games',games);total+=n.gates;save('total',total);
 const old=+get('botbest')||0,rec=sc>old;if(rec)put('botbest',sc);
 show(`<h2>${rec?'✨ YENİ REKOR! ✨':'TAKIM DÜŞTÜ'}</h2><div class="card"><div class="bigscore">${sc}</div>En iyi: <b>${Math.max(sc,old)}</b> · 🐟 +${fish}<br><small>${roster().map(p=>esc(p[1])).join(', ')}</small></div>`
  +'<button class="big" data-b="go">↻ Tekrar</button><button data-b="bots">🤖 Bot Server</button><button class="back" data-n="quit">🏠 Ana menü</button>',true)};

ui.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||!el.dataset.b)return;const a=el.dataset.b;beep(600,900,.06,'sine',.08);
 if(a==='bots'){if(net)menu();botScreen()}
 else if(a==='inc'||a==='dec'){count=Math.max(0,Math.min(MAXBOT,count+(a==='inc'?1:-1)));put('bots',count);const sc=ui.scrollTop;botScreen();ui.scrollTop=sc}
 else if(a==='go')startBots();
 else if(a==='resume')carryOn()});

{const s=document.createElement('style');s.textContent='.duo{display:flex;width:min(330px,100%);flex:none;align-items:stretch}.duo>div{flex:1;min-width:0;position:relative;display:flex}'
 +'.duo button{width:100%;font-size:19px;padding:9px 4px;line-height:1.15;display:flex;flex-direction:column;align-items:center;justify-content:center}'
 +'.duo>div:first-child button{border-radius:18px 0 0 18px}.duo>div:last-child button{border-radius:0 18px 18px 0;border-left-width:0}'
 +'.duo button.botbtn{background:linear-gradient(#c9b6ff,#9a78f0);font-size:17px}.duo button small{display:block;font-size:12px;opacity:.75}'
 +'.duo button:disabled{background:linear-gradient(#77728a,#544f66);color:#c9c5d6;box-shadow:0 3px 0 var(--ink);transform:none;pointer-events:none}'
 +'.nonet{display:none;position:absolute;left:50%;top:-13px;transform:translateX(-50%);z-index:1;white-space:nowrap;background:#e0455f;color:#fff;font-weight:700;font-size:12px;border:2px solid var(--ink);border-radius:12px;padding:1px 9px}'
 +'.stepper{display:flex;align-items:center;gap:14px;flex:none}.stepper button{width:64px;font-size:30px;padding:4px 0}.stepper div{background:#fff6e0;border:3px solid var(--ink);border-radius:18px;min-width:120px;padding:4px 0}'
 +'.stepper b{display:block;font-size:30px;line-height:1.1}.stepper small{font-weight:600;opacity:.7}button:disabled[data-b]:not(.row){opacity:.45}';document.head.appendChild(s)}
if(ui.classList.contains('main'))menu();
})();
