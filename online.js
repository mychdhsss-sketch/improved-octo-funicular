// 10 kişiye kadar takım modu. Kurucu odayı yönetir; mümkünse doğrudan (WebRTC), değilse MQTT sunucusu üzerinden.
const BROKERS=window.TEST_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const FH=550,STEP=1/60,RESPAWN=10;
let net=null,teamBest=load('team',0);
const solo={update,draw,tap,die,pause,menu};
const nb=(a,l,c='')=>`<button class="${c}" data-n="${a}">${l}</button>`;
function rng(seed,i){let a=(seed+i*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let v=Math.imul(a^a>>>15,1|a);v^=v+Math.imul(v^v>>>7,61|v);return((v^v>>>14)>>>0)/4294967296}}
const MAXP=10,T3D=window.TEST_3D||100,GCOL=['#7dff7a','#ffd23f','#7df9ff','#ff9bd2','#ffb27a','#c9a6ff','#fff','#b5f26d','#ff8a8a','#9ec5ff'];
const nowMs=()=>performance.now();
const num=(v,lo,hi)=>Math.max(lo,Math.min(hi,+v||0));
const clean=v=>String(v==null?'':v).replace(/[\u0000-\u001f]/g,'').slice(0,12)||'Kedi';
const catId=i=>(CATS[i]||CATS[0])[0];
const rtcOpen=l=>l&&l.dc&&l.dc.readyState==='open';
const fresh=l=>rtcOpen(l)&&nowMs()-l.dcRx<1500;
const isHost=()=>net&&net.role==='h';
function pub(n,obj,all){const str=typeof obj==='string'?obj:JSON.stringify(obj);
 n.links.forEach((c,i)=>{if(c&&c.connected&&(all||n.via<0||n.via===i))c.publish(n.base+(n.role==='h'?'down':'up'),str,{qos:all?1:0})})}
function dcSend(l,str){if(rtcOpen(l)){try{l.dc.send(str)}catch(e){}}}
// ---- WebRTC (kurucu her oyuncuya ayrı kanal açar) ----
function closeRtc(l){try{l.pc&&l.pc.close()}catch(e){}l.pc=l.dc=null}
function wire(n,l,dc){l.dc=dc;dc.onmessage=e=>{if(net!==n)return;let m;try{m=JSON.parse(e.data)}catch(x){return}l.dcRx=nowMs();receive(m,-1)}}
const gathered=pc=>new Promise(res=>{if(pc.iceGatheringState==='complete')return res();
 pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete')res()});setTimeout(res,2000)});
function newPc(l){closeRtc(l);const pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]});l.pc=pc;return pc}
async function offer(n,p){if(!window.RTCPeerConnection||window.NO_RTC)return;try{const pc=newPc(p),k=p.k=(p.k||0)+1;
 wire(n,p,pc.createDataChannel('kedi',{ordered:false,maxRetransmits:0}));
 await pc.setLocalDescription(await pc.createOffer());await gathered(pc);
 if(net===n&&p.pc===pc)pub(n,{t:'offer',to:p.id,k,sdp:pc.localDescription.sdp},true)}catch(e){}}
async function answer(n,m){if(!window.RTCPeerConnection||window.NO_RTC||n.offerK===m.k)return;n.offerK=m.k;try{const pc=newPc(n);
 pc.ondatachannel=e=>{if(n.pc===pc)wire(n,n,e.channel)};
 await pc.setRemoteDescription({type:'offer',sdp:String(m.sdp)});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);
 if(net===n&&n.pc===pc)pub(n,{t:'answer',id:n.id,k:m.k,sdp:pc.localDescription.sdp},true)}catch(e){}}
// ---- oda ----
function newNet(role,code){return{role,code,base:'ucankedi/v5/'+code+'/',id:Math.random().toString(36).slice(2,10),links:[],via:-1,q:0,lastQ:0,
 players:new Map(),run:0,playing:false,phase:'lobby',rtt:0,dcRx:0,sendT:0,relayT:0,started:nowMs(),heard:0,ready:false,joined:false,x:0,tx:0,np:1,score:0}}
function leave(){if(!net)return;const n=net;if(n.playing){wallet+=fish;fish=0;save('fish',wallet)}net=null;clearInterval(n.timer);
 const bye=JSON.stringify(n.role==='h'?{t:'close'}:{t:'bye',id:n.id});
 if(n.role==='h')n.players.forEach(p=>dcSend(p,bye));else dcSend(n,bye);
 n.links.forEach(c=>{if(c&&c.connected)c.publish(n.base+(n.role==='h'?'down':'up'),bye,{qos:1})});
 setTimeout(()=>{n.players.forEach(closeRtc);closeRtc(n);n.links.forEach(c=>c&&c.end())},500)}
function lobby(){menu();show(`<h2>Takım Modu</h2><div class="card">Kodu bilen herkes katılır (en fazla ${MAXP} kişi). Kişi arttıkça oyun zorlaşır. 100 puanda görünüm 3D olur!<br>İsmin: <b>${esc(myName)}</b></div>`
 +nb('host','Oda kur','big')+nb('pad','Odaya katıl','big online')+btn('menu','← Geri','back'),true)}
let typed='';
function pad(){show(`<h2>Oda kodu</h2><div id="code">${(typed+'·····').slice(0,5)}</div><div class="pad">`
 +[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(k=>nb('k'+k,k)).join('')+'</div>'+nb('lobby','← Geri','back'),true)}
function waiting(text){show(`<h2>Takım Modu</h2><div class="card">${text}</div>`+nb('quit','← Vazgeç','back'),true)}
function connect(role,code){leave();const n=net=newNet(role,code);waiting('Sunucuya bağlanılıyor…');
 BROKERS.forEach((url,i)=>{let c;try{c=mqtt.connect(url,{connectTimeout:8000,reconnectPeriod:1500,keepalive:20})}catch(e){return}
  n.links[i]=c;c.on('error',()=>{});
  c.on('connect',()=>{if(net!==n)return;c.subscribe(n.base+(role==='h'?'up':'down'),{qos:1},err=>{if(err||net!==n||n.ready)return;n.ready=true;
    if(role==='h')room();else if(!n.joined)waiting('Oda aranıyor: '+code)})});
  c.on('message',(topic,buf)=>{if(net!==n)return;let m;try{m=JSON.parse(buf)}catch(e){return}receive(m,i)})});
 n.timer=setInterval(tick,50)}
// oyuncu listesi: [id,isim,kedi]
const roster=()=>isHost()?[[net.id,myName,sel],...[...net.players.values()].map(p=>[p.id,p.name,p.cat])]:[...net.players.values()].map(p=>[p.id,p.name,p.cat]);
const quality=()=>{const n=net;if(!n)return'';if(isHost())return'Sen kurucusun: oyunu açık tut';
 return n.rtt?(fresh(n)?'⚡ Doğrudan bağlantı':'☁️ Sunucu üzerinden')+' · '+Math.round(n.rtt)+' ms':'Bağlantı ölçülüyor…'};
let shownRoom='';
function room(force){const n=net,r=roster(),key=JSON.stringify(r);if(!force&&key===shownRoom&&ui.querySelector('#link'))return;shownRoom=key;const sc=ui.scrollTop;
 show(`<h2>Oda <span style="letter-spacing:4px">${n.code}</span></h2><div class="card">${r.length}/${MAXP} oyuncu · Zorluk +${Math.max(0,r.length-1)}</div><div class="list ${r.length>4?'many':''}">`
 +r.map(p=>`<div>${catPic(CATS[p[2]]?p[2]:0)}${esc(p[1])}${p[0]===n.id?' (sen)':''}</div>`).join('')+`</div><div class="card" id="link">${quality()}</div>`
 +(n.role==='h'?(r.length>1?nb('go','▶ Başlat','big'):'<div class="card">Arkadaşların bu kodu girsin…</div>'):'<div class="card">Kurucunun başlatması bekleniyor…</div>')+nb('swap','🐱 Kedini değiştir')+nb('quit','← Odadan çık','back'),true);ui.scrollTop=sc}
function myState(n){const m={t:'s',id:n.id,q:++n.q,n:myName,c:sel,run:n.run,pl:n.playing?1:0,ct:Math.round(nowMs())};
 if(n.playing)Object.assign(m,{a:state==='play'?1:0,al:Math.round(H-GROUND-y),vy:Math.round(vy),w:Math.ceil(n.wait),rv:n.rv,sh:n.sh});return m}
function snapshot(n){const now=nowMs(),me=myState(n);
 const list=[[n.id,myName,sel,me.pl,me.a||0,me.al||0,me.vy||0,0,me.w||0,me.rv||0,me.sh||0,0,0]];
 n.players.forEach(p=>list.push([p.id,p.name,p.cat,p.pl&&p.run===n.run?1:0,p.a,p.al,p.vy,0,p.w,p.rv,p.sh,Math.round(now-p.heard),p.ct!=null?Math.round(p.ct+now-p.heard):0]));
 return{t:'r',q:++n.q,ph:n.phase,run:n.run,seed:n.seed,md:n.md,np:n.np,at:n.playing?Math.round(now-n.start+3000):0,sc:n.score,p:list}}
function push(urgent){const n=net;if(!n)return;const now=nowMs();n.sendT=now;
 if(n.role==='h'){const str=JSON.stringify(snapshot(n));const need=new Set();n.players.forEach(p=>{dcSend(p,str);if(!fresh(p))need.add(p.via)});
  if(need.size&&(urgent||now-n.relayT>(n.playing?140:450))){n.relayT=now;
   n.links.forEach((c,i)=>{if(c&&c.connected&&(need.has(i)||need.has(undefined)))c.publish(n.base+'down',str)})}}
 else{const str=JSON.stringify(myState(n));dcSend(n,str);
  if(!fresh(n)&&(urgent||now-n.relayT>(n.joined?(n.playing?120:600):900))){n.relayT=now;pub(n,str,!n.joined)}}}
const sendState=push;
function tick(){const n=net;if(!n)return;const now=nowMs();
 if(!n.ready){if(now-n.started>12000){leave();waiting('Sunucuya bağlanılamadı. İnternetini kontrol edip tekrar dene.')}return}
 if(n.role==='h'){let gone=false;n.players.forEach((p,id)=>{
   if(now-p.heard>25000){closeRtc(p);n.players.delete(id);gone=true}
   else if(!rtcOpen(p)&&now-p.offerT>15000&&p.tries<2&&!n.playing){p.tries++;p.offerT=now;offer(n,p)}});
  if(gone&&!n.playing&&n.phase==='lobby')room()}
 else if(!n.joined){if(!n.warned&&now-n.started>15000){n.warned=true;waiting('Oda '+n.code+' henüz bulunamadı, aramaya devam ediyorum. Kurucunun oyunu açık tutması gerekir.')}}
 else if(now-n.heard>25000){const was=n.playing;if(was)finish(n.score,true);else{leave();waiting('Kurucuyla bağlantı koptu.')}return}
 if(now-n.sendT>(n.playing?(n.role==='h'?65:50):450))push();
 const el=document.getElementById('link');if(el)el.textContent=quality()}
function receive(m,via){const n=net,now=nowMs();if(!n||!m)return;
 if(n.role==='h'){
  const id=String(m.id||'').slice(0,12);if(!id||id===n.id)return;
  if(m.t==='answer'){const p=n.players.get(id);if(p&&p.pc&&m.k===p.k&&p.pc.signalingState==='have-local-offer')p.pc.setRemoteDescription({type:'answer',sdp:String(m.sdp)}).catch(()=>{});return}
  if(m.t==='bye'){const p=n.players.get(id);if(p){closeRtc(p);n.players.delete(id);if(!n.playing&&n.phase==='lobby')room()}return}
  if(m.t!=='s')return;let p=n.players.get(id);
  if(p&&via>=0)p.via=via;
  if(!p){if(n.players.size>=MAXP-1){pub(n,{t:'full',to:id},true);return}
   p={id,lastQ:0,a:0,al:0,vy:0,x:0,w:0,rv:0,sh:0,offerT:now,tries:0,dcRx:0,via:via>=0?via:undefined};n.players.set(id,p);
   Object.assign(p,{name:clean(m.n),cat:num(m.c,0,CATS.length-1)|0,heard:now});offer(n,p);push(true)}
  if(m.q<=p.lastQ)return;p.lastQ=m.q;
  Object.assign(p,{name:clean(m.n),cat:num(m.c,0,CATS.length-1)|0,heard:now,ct:+m.ct||0,pl:!!m.pl,run:m.run});
  if(m.pl&&m.run===n.run)Object.assign(p,{a:m.a?1:0,al:num(m.al,0,FH),vy:num(m.vy,-700,700),w:num(m.w,0,10),rv:m.rv|0,sh:m.sh|0,at:now});
  if(!n.playing&&n.phase==='lobby')room();return}
 if(m.t==='close'){if(n.playing)finish(n.score,true);else{leave();waiting('Kurucu odayı kapattı.')}return}
 if(m.t==='full'){if(m.to===n.id&&!n.joined){leave();waiting('Oda dolu ('+MAXP+' kişi).')}return}
 if(m.t==='offer'){if(m.to===n.id)answer(n,m);return}
 if(m.t!=='r'||!Array.isArray(m.p)||m.q<=n.lastQ)return;
 const mine=m.p.find(r=>r[0]===n.id);if(!mine)return;
 n.lastQ=m.q;n.heard=now;if(!n.joined){n.joined=true;n.via=via}
 if(mine[12]){const r=now-mine[12];if(r>=0&&r<8000)n.rtt=n.rtt?n.rtt*.85+r*.15:r}
 const seen=new Set();
 m.p.slice(0,MAXP).forEach(r=>{const id=String(r[0]);seen.add(id);let p=n.players.get(id);if(!p){p={id};n.players.set(id,p)}
  Object.assign(p,{name:clean(r[1]),cat:num(r[2],0,CATS.length-1)|0,pl:!!r[3],a:r[4]?1:0,al:num(r[5],0,FH),vy:num(r[6],-700,700),w:num(r[8],0,10),rv:r[9]|0,sh:r[10]|0,heard:now-num(r[11],0,60000),at:now})});
 n.players.forEach((p,id)=>{if(!seen.has(id))n.players.delete(id)});
 n.phase=m.ph;
 if(m.ph==='play'){const elapsed=num(m.at,0,36e5)+Math.min(n.rtt/2,500);
  if(m.run!==n.run)begin(m.seed|0,num(m.md,0,2)|0,m.run,num(m.np,1,MAXP)|0,elapsed);
  else if(n.playing){n.score=m.sc;const want=now+3000-elapsed;if(Math.abs(want-n.start)>150)n.start+=(want-n.start)*.05}}
 else if(n.playing&&m.ph==='over'&&m.run===n.run)finish(num(m.sc,0,1e6));
 else if(!n.playing&&m.ph==='lobby'){if(n.over){n.over=false;state='menu';reset()}room()}
 else if(!n.playing&&!n.over&&!ui.querySelector('.list'))room()}
// ---- oyun ----
const gateDist=i=>420+i*235;
function netPost(i){const n=net,r=rng(n.seed,i),[,,extra]=MODES[n.md],k=n.np-1;
 const gap=Math.max(Math.max(200-i*1.3,160)+extra-4*k,135),a=r(),b=r(),c=r(),e=r();
 const team=k>0;
 return{gap,alt:70+a*(FH-gap-140),amp:i>=Math.max(3,15-k*2)&&b<.3+.03*k?28+2*k:0,ph:c*6,
  item:e<.035?'shield':e<.065?'magnet':e<.095?'ghost':e<.12?'mini':team&&e<.155?'revive':team&&e<.18?'team':e<.7?'fish':null,dist:gateDist(i)}}
const speedNow=()=>Math.min(150+net.passed*2,250)*MODES[net.md][1]*(1+.03*(net.np-1));
function begin(seed,md,run,np,elapsed){const n=net;stopVoice();reset();ui.className='';state='play';shownRoom='';n.over=false;runId++;
 const late=elapsed>5000;
 Object.assign(n,{seed,md,run,np,playing:true,phase:'play',start:nowMs()+3000-elapsed,steps:0,d:0,passed:0,wait:0,hover:0,got:{},heard:nowMs(),score:0,rv:0,sh:0,seen:{},late,prev:0,lerp:0,gates:0});
 n.players.forEach(p=>{p.a=1;p.shown=null;p.al=FH/2;p.vy=0;p.w=0;p.pl=true;p.at=0;if(isHost()){p.run=null;p.rv=p.sh=0}});
 y=H-GROUND-FH/2;vy=0;
 if(late){fastForward(Math.floor((elapsed-3000)/1000/STEP));state='dead';n.wait=RESPAWN}}
function fastForward(due){const n=net;while(n.steps<due){n.steps++;n.d+=speedNow()*STEP;while(netPost(n.passed).dist<n.d)n.passed++}score=n.passed}
const others=()=>[...net.players.values()].filter(p=>p.id!==net.id&&p.pl);
const anyAlive=()=>others().some(p=>p.a&&nowMs()-p.heard<8000);
function finish(sc,lost){const n=net;n.playing=false;n.over=true;state='over';deadAt=t;score=sc;wallet+=fish;save('fish',wallet);games++;save('games',games);total+=n.gates;save('total',total);
 const rec=sc>teamBest;if(rec){teamBest=sc;save('team',sc)}
 const names=roster().map(p=>esc(p[1])).join(', ');
 show(`<h2>${rec?'✨ TAKIM REKORU! ✨':'TAKIM DÜŞTÜ'}</h2><div class="card"><div class="bigscore">${sc}</div>En iyi: <b>${teamBest}</b> · 🐟 +${fish}<br><small>${names}</small></div>`
 +(lost?'<div class="card">Kurucuyla bağlantı koptu.</div>':n.role==='h'?nb('go','↻ Tekrar','big')+nb('toroom','👥 Odaya dön'):'<div class="card">Kurucu tekrar başlatabilir…</div>')+nb('quit','🏠 Ana menü','back'),true);
 if(lost)leave()}
function revive(by){const n=net,p=netPost(n.passed);state='play';safeT=3;shield=perk('shield');n.hover=1.2;vy=0;y=H-GROUND-p.alt-p.gap/2;
 ringFx(CX(),y,'#7dff7a');burst(CX(),y,'spark',18,'#7dff7a',170);msg=by?by+' DİRİLTTİ!':'GERİ DOĞDUN!';msgT=1.5;stopVoice();beep(400,1400,.4,'sine',.12);push(true)}
function powers(){const n=net;for(const p of others()){const s=n.seen[p.id]||(n.seen[p.id]=n.late?{rv:p.rv,sh:p.sh}:{rv:0,sh:0});
  if(p.rv>s.rv){s.rv=p.rv;if(state==='dead')revive(p.name)}
  if(p.sh>s.sh){s.sh=p.sh;if(state==='play'){shield=Math.max(shield,shieldMax());ringFx(CX(),y,'#7dffa8');msg=p.name+' KALKAN VERDİ';msgT=1.2;beep(500,1500,.3,'sine',.12)}}}}
function collect(i,type,x,yy){const n=net;n.got[i]=true;
 if(type==='fish'){gainFish(x,yy);return}
 if(type!=='team'&&type!=='revive'){power(type);return}
 msgT=1.2;beep(500,1500,.3,'sine',.12);burst(CX(),y,'spark',14,ICOL[type],150);
 if(type==='team'){n.sh++;shield=Math.max(shield,shieldMax());msg='TAKIM KALKANI!';push(true)}
 else if(others().some(p=>!p.a)){n.rv++;msg='HERKESİ DİRİLTTİN!';push(true)}else{fish+=3;msg='+3 BALIK'}}
function place(){const n=net,floor=H-GROUND,cx=W*.28,time=n.steps*STEP;posts=[];
 for(let i=Math.max(0,n.passed-2);i<n.passed+7;i++){const p=netPost(i),x=cx+p.dist-n.d-32;if(x<-80)continue;if(x>W+80)break;
  const gy=floor-p.alt-p.gap+Math.sin(time*2+p.ph)*p.amp;
  posts.push({i,x,gy,gap:p.gap,item:n.got[i]?null:p.item})}}
function step(){const n=net;n.steps++;const move=speedNow()*STEP;n.d+=move;const floor=H-GROUND,ceil=floor-FH,cx=CX();
 safeT-=STEP;magnet-=STEP;mini-=STEP;ghost-=STEP;
 while(netPost(n.passed).dist<n.d){n.passed++;score=n.passed;pop=1;if(state==='play'){n.gates++;regrow(n.gates);beep(880,1320,.12)}}
 place();
 if(state!=='play')return;
 if(n.hover>0)n.hover-=STEP;else{vy=Math.min(vy+1150*STEP,560);y+=vy*STEP}
 if(y<ceil+20){y=ceil+20;vy=0}
 const rad=radius();
 for(const p of posts){if(p.item){const ix=p.x+32,iy=p.gy+p.gap/2,reach=p.item==='fish'?Math.max(34,pullRange()):34;
    if(Math.hypot(cx-ix,y-iy)<reach){const type=p.item;p.item=null;collect(p.i,type,ix,iy)}}
  const touch=(rx,ry,rw,rh)=>Math.hypot(cx-Math.max(rx,Math.min(cx,rx+rw)),y-Math.max(ry,Math.min(y,ry+rh)))<rad;
  if(touch(p.x+10,-50,44,p.gy+50)||touch(p.x,p.gy-22,64,22)||touch(p.x+10,p.gy+p.gap,44,H)||touch(p.x,p.gy+p.gap,64,22))crash();
  if(state!=='play')return}
 if(y>floor-20){y=floor-20;crash(true)}}
die=function(){if(!net||!net.playing)return solo.die();
 deathSound();deathFx();state='dead';net.wait=RESPAWN;flash=.9;shield=0;magnet=slow=mini=ghost=0;ui.className='';push(true)};
update=function(dt){if(!net||!net.playing)return solo.update(dt);const n=net,now=nowMs();
 t+=dt;flash=Math.max(0,flash-dt*4);msgT-=dt;wipe=Math.max(0,wipe-dt*1.1);fxUpdate(dt);if(now>=n.start){dist+=speedNow()*dt;if(state==='play')trail(dt)}
 if(now<n.start){y=H-GROUND-FH/2;place()}else{const due=Math.floor((now-n.start)/1000/STEP);
  if(due-n.steps>120){if(state==='play')die();fastForward(due-60)}
  while(net===n&&n.playing&&n.steps<due)step();n.lerp=Math.max(0,Math.min(1,(now-n.start)/1000/STEP-n.steps))}
 if(net!==n||!n.playing)return;
 const passedTime=Math.max(0,now-Math.max(n.prev||now,n.start))/1000;n.prev=now;
 if(state==='dead'&&now>n.start&&anyAlive()){n.wait-=passedTime;if(n.wait<=0)revive()}
 powers();
 if(n.passed>=T3D){if(!tilt){msg='3D!';msgT=2;flash=.7;beep(300,1800,.6,'sawtooth',.08)}tilt=Math.min(1,tilt+dt/1.5)}
 if(isHost()){n.score=n.passed;
  const early=now-n.start<4000;
  const alive=state==='play'||[...n.players.values()].some(p=>p.pl&&(p.run===n.run?p.a&&now-p.heard<8000:early));
  if(now>n.start&&!alive){n.phase='over';n.playing=false;n.score=n.passed;push(true);
   pub(n,snapshot(n),true);finish(n.passed)}}};
// ---- çizim ----
function mates(){const n=net,now=nowMs(),floor=H-GROUND,cx=CX();others().forEach((p,i)=>{if(!p.a)return;
  const d=p.at?Math.min((now-p.at+Math.min(n.rtt/2,300))/1000,.3):0,goal=Math.max(20,Math.min(FH-20,p.al-p.vy*d-575*d*d));
  if(p.shown==null)p.shown=goal;p.shown+=(goal-p.shown)*.3;
  const x=cx-22-(i%3)*16,yy=floor-p.shown,col=GCOL[i%GCOL.length];   // kendi kedinin arkasında, biraz geride
  g.globalAlpha=now-p.heard>2000?.25:.68;drawCat(catId(p.cat),x,yy,54,p.vy<-60);g.globalAlpha=1;txt(p.name,x,yy-40-(i%4)*13,13,col)})}
draw=function(){if(!net||!net.playing)return solo.draw();const n=net,st=state;
 // fizik 60 Hz; çizimde ara değerle akıcılaştır
 const k=nowMs()>=n.start?STEP*n.lerp:0,dx=speedNow()*k,dy=st==='play'&&n.hover<=0?vy*k:0;
 posts.forEach(p=>p.x-=dx);y+=dy;
 scene(st==='play',mates);
 if(st==='play')txt(myName,CX(),y-catSize()*.5-14,14,'#fff');
 posts.forEach(p=>p.x+=dx);y-=dy;
 hud();
 const list=others(),alive=list.filter(p=>p.a).length+(st==='play'?1:0);
 const ax=isAdmin()?62/K:0;   // köşede admin MOD düğmesi varsa sayaç onun soluna kayar
 pill(W-84-ax,top0,72,32);txt('👥 '+alive+'/'+(list.length+1),W-48-ax,top0+17,17);
 if(nowMs()-n.heard>3000&&!isHost())txt('Bağlantı zayıf…',W/2,H-24,16,'#ffd23f');else if(!isHost()&&n.rtt)txt(quality(),W/2,H-24,13);
 if(st==='dead'){const alive_=anyAlive();txt(alive_?'Geri doğuyorsun':'Takım arkadaşı bekleniyor…',W/2,H*.3,26,'#ffd23f');if(alive_)txt(Math.max(1,Math.ceil(n.wait)),W/2,H*.3+52,60)}
 const left=n.start-nowMs();if(left>0)txt(Math.ceil(left/1000),W/2,H*.32,90,'#ffd23f')};
tap=function(x,yy){if(!net||!net.playing)return solo.tap(x,yy);
 if(state==='play'&&hit(btnPause(),x,yy)){pause();return}
 if(state==='play'&&nowMs()>=net.start){net.hover=0;flap();push(true)}};
pause=function(){if(!net||!net.playing)return solo.pause();show('<h2>Oyun durmaz!</h2>'+nb('back','▶ Devam','big back')+nb('quit','🚪 Ayrıl','red'),true)};
menu=function(){leave();solo.menu()};
ui.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||!el.dataset.n)return;const a=el.dataset.n;beep(600,900,.06,'sine',.08);
 if(a==='lobby')lobby();else if(a==='quit')menu();else if(a==='back')ui.className='';
 else if(a==='host')connect('h',String(10000+Math.random()*90000|0));
 else if(a==='pad'){typed='';pad()}
 else if(a[0]==='k'){const k=a.slice(1);if(k==='⌫')typed=typed.slice(0,-1);else if(k!=='✓'&&typed.length<5)typed+=k;
  if(typed.length===5)connect('g',typed);else pad()}
 else if(a==='toroom'&&isHost()){net.phase='lobby';net.over=false;state='menu';reset();push(true);room(true)}
 else if(a==='swap'&&net&&!net.playing){do sel=(sel+1)%CATS.length;while(!(owned>>sel&1));save('sel',sel);if(isHost()){room(true);push(true)}else{const me=net.players.get(net.id);if(me)me.cat=sel;room(true);push(true)}}
 else if(a==='go'&&isHost()&&!net.playing&&net.players.size){const n=net;begin(Math.random()*1e9|0,mode,Date.now(),n.players.size+1,0);push(true);pub(n,snapshot(n),true)}});
document.addEventListener('visibilitychange',()=>{if(!net)return;
 if(document.hidden){if(net.playing&&state==='play')die()}else{net.heard=nowMs();net.players.forEach(p=>p.heard=nowMs());net.links.forEach(c=>{if(c&&!c.connected)c.reconnect()})}});
// ölüm sesi: herhangi bir düğmeye basınca anında kesilir
ui.addEventListener('click',e=>{if(e.target.closest('button'))stopVoice()},true);
menu();
