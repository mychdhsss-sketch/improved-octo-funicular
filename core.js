const cv=document.getElementById('c');let g=cv.getContext('2d');
// [kimlik, ad, fiyat, açıklama, özellikler]  (sıra değişmemeli: sahip olunan kediler sıraya göre saklanır)
const CATS=[
 ['tekir','Tekir',0,'Bildiğimiz yaramaz',{}],
 ['bagiran','Bağıran',30,'Balıklar 2 kat',{x2:1}],
 ['duman','Duman',60,'Balıkları uzaktan çeker',{pull:80}],
 ['saskin','Şaşkın',90,'Balıklar 2 kat',{x2:1}],
 ['havali','Havalı',130,'Güçler daha uzun sürer',{long:1}],
 ['hippi','Hippi',180,'Daha küçük, sıyrılır',{small:1}],
 ['noel','Noel',240,'Kalkanla başlar',{shield:1}],
 ['pamuk','Pamuk',400,'Kalkanla başlar, balık 2 kat',{shield:1,x2:1}],
 ['dansci','Dansçı',1000,'2 kullanımlık kalkanla doğar, balık 2 kat, mıknatıs gibi çeker',{shield:2,x2:1,pull:150}],
 ['ekmek','Ekmek',500,'Kalkanla başlar, kabuğu 25 kapıda bir yenilenir, tam ortadan geçişte +1 balık',{shield:1,regen:25,crumb:1}],
 ['kartopu','Kartopu',2000,'Yılbaşına özel, sınırlı süreli. 2 kullanımlık kalkan, balık 2 kat, mıknatıs, güçler uzun sürer',{shield:2,x2:1,pull:150,long:1}]];
const WEBP=['dansci','kartopu'];   // hareketli kediler
let onSale=id=>id!=='kartopu';     // sınırlı süreli kedi ne zaman satılır: newyear.js belirler
const imgs={};CATS.forEach(c=>{imgs[c[0]]=new Image();imgs[c[0]].src=asset('c_'+c[0]+(WEBP.includes(c[0])?'.webp':'.png'))});
const MODES=[['Rahat',.85,30],['Normal',1,0],['Zor',1.18,-18]];
const SESSION=(()=>{try{return localStorage.getItem('session')||''}catch(e){return''}})();
const OWN=['best','fish','sel','owned','mode','games','total','perfect','claimed','team'];
const key=k=>SESSION&&OWN.includes(k)?'u:'+SESSION.toLowerCase()+':'+k:k;
const load=(k,d)=>{try{const v=localStorage.getItem(key(k));return v===null||isNaN(+v)?d:+v}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(key(k),v)}catch(e){}};
let W,H,K,DPR,top0=0,GROUND=90,best=load('best',0),muted=load('muted',0),music=load('music',1),wallet=load('fish',0),sel=load('sel',0),owned=load('owned',1),mode=load('mode',1),
 games=load('games',0),total=load('total',0),perfect=load('perfect',0),claimed=load('claimed',0);
if(!CATS[sel])sel=0;
const perk=k=>CATS[sel][4][k]||0;
let myName=(()=>{try{return localStorage.getItem('name')||''}catch(e){return''}})()||'Kedi'+(10+Math.random()*90|0);
save('name',myName);
if(SESSION)myName=SESSION;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const GW=400;
let state='menu',y,vy,posts,parts=[],score,fish,t=0,dist=0,deadAt=0,flash=0,newBest=false,
 shield=0,slow=0,magnet=0,mini=0,ghost=0,safeT=0,combo=0,msg='',msgT=0,tilt=0,stage=0,prevStage=0,wipe=0,shake=0,pop=0,resumeT=0,trailT=0,banked=false,runId=0,gates=0;
const durMax={};
function size(){DPR=Math.min(devicePixelRatio||1,2);const w=innerWidth,h=innerHeight;cv.width=w*DPR;cv.height=h*DPR;
 K=Math.min(w/GW,h/640);W=w/K;H=h/K;g.setTransform(DPR*K,0,0,DPR*K,0,0);
 top0=Math.max(document.getElementById('safe').getBoundingClientRect().top/K,10);
 GROUND=Math.max(90,Math.min(190,(H-550)*.6))}   // uzun ekranlarda oyun alanı ortalanır
addEventListener('resize',size);size();
function reset(){y=H*.45;vy=0;posts=[];parts=[];score=0;fish=0;gates=0;flash=0;newBest=false;banked=false;
 shield=perk('shield');slow=magnet=safeT=combo=msgT=mini=ghost=resumeT=shake=pop=wipe=0;stage=0;tilt=0}
reset();

// ---------- ses ----------
let ac,out,musicBus,voice,voiceUntil=0,lastDie=-1,hum;const buffers=[],lead=[];
// kaydın başındaki sessiz/kısık kısım atlanır
const onset=b=>{const d=b.getChannelData(0);let peak=0,i=0;for(let k=0;k<d.length;k+=4)peak=Math.max(peak,Math.abs(d[k]));while(i<d.length&&Math.abs(d[i])<peak*.12)i++;return Math.max(0,i/b.sampleRate-.005)};
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
try{ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createDynamicsCompressor();out.connect(ac.destination);
 musicBus=ac.createGain();musicBus.gain.value=.5;musicBus.connect(out);
 DEATH.forEach((d,i)=>ac.decodeAudioData(Uint8Array.from(atob(d),c=>c.charCodeAt(0)).buffer,b=>{lead[i]=onset(b);buffers[i]=b},()=>{}))}catch(e){}
// Ses çıkışı sessizlikte uykuya geçmesin (uyanması sesi geciktirir): duyulmayacak kadar kısık, sürekli bir sinyal
try{const o=ac.createOscillator();hum=ac.createGain();o.frequency.value=25;hum.gain.value=0;o.connect(hum);hum.connect(ac.destination);o.start()}catch(e){}
function wake(){try{if(ac&&ac.state!=='running')ac.resume()}catch(e){}}
function stopVoice(){try{voice&&voice.stop()}catch(e){}voice=null;voiceUntil=0}
function deathSound(){if(muted||!ac)return;stopVoice();const ok=buffers.map((b,i)=>b?i:-1).filter(i=>i>=0);if(!ok.length)return;
 wake();lastDie=ok[Math.floor(Math.random()*ok.length)];
 voice=ac.createBufferSource();voice.buffer=buffers[lastDie];const a=ac.createGain();a.gain.value=1.8;voice.connect(a);a.connect(out);voice.start(0,lead[lastDie]);voiceUntil=ac.currentTime+voice.buffer.duration-lead[lastDie]}
function tone(f,to,d,type,v,when,bus){const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,when);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,when+d);
 a.gain.setValueAtTime(.001,when);a.gain.linearRampToValueAtTime(v,when+.008);a.gain.exponentialRampToValueAtTime(.001,when+d);o.connect(a);a.connect(bus);o.start(when);o.stop(when+d+.02)}
function beep(f,to,d,type='square',v=.06){if(muted||!ac)return;try{wake();tone(f,to,d,type,v*2.5,ac.currentTime,out)}catch(e){}}
// arka plan müziği: kısa, neşeli bir döngü
const MEL=[72,0,76,79,0,76,81,79,0,76,74,0,72,74,76,0,77,0,81,84,0,81,79,76,0,79,74,0,71,74,72,0],BASS=[48,45,53,55];
let noteAt=0,noteI=0;const hz=n=>440*2**((n-69)/12);
let musicHold=()=>true;   // noel.js yüklenince karar verir (o ana kadar yanlış müzik başlamasın)
setInterval(()=>{if(hum)hum.gain.value=muted||document.hidden?0:.001;
 if(!ac||muted||!music||document.hidden||ac.state!=='running'||ac.currentTime<voiceUntil||musicHold()){noteAt=0;return}
 if(!noteAt||noteAt<ac.currentTime)noteAt=ac.currentTime+.05;
 while(noteAt<ac.currentTime+.3){const n=MEL[noteI%MEL.length];if(n)tone(hz(n),hz(n),.22,'triangle',.055,noteAt,musicBus);
  if(noteI%4===0){const b=BASS[(noteI/8|0)%BASS.length]+(noteI%8?7:0);tone(hz(b),hz(b),.32,'sine',.11,noteAt,musicBus)}
  if(noteI%2===1)tone(5200,5200,.025,'square',.006,noteAt,musicBus);noteAt+=.19;noteI++}},80);
addEventListener('pointerdown',wake,true);

// ---------- oyun kuralları ----------
const CX=()=>W*.28;
const btnPause=()=>({x:12,y:top0,w:44,h:44});
const hit=(b,x,yy)=>x>=b.x-6&&x<=b.x+b.w+6&&yy>=b.y-6&&yy<=b.y+b.h+6;
const shieldMax=()=>perk('shield')>1?2:1;
const pullRange=()=>magnet>0?Math.max(150,perk('pull')*1.45):perk('pull');
const radius=()=>(perk('small')?15:19)*(mini>0?.6:1);
const catSize=()=>(perk('small')?56:68)*(mini>0?.62:1);
function regrow(n){const every=perk('regen');if(!every||!n||n%every||shield>=shieldMax())return;
 shield=shieldMax();msg='KABUK YENİLENDİ!';msgT=1.2;ringFx(CX(),y,'#ffc46b');beep(500,1500,.3,'sine',.12)}
function gainFish(x,yy){const n=perk('x2')?2:1;fish+=n;flyFish(x,yy);floatText(x+6,yy-18,'+'+n,'#ffd23f',17);beep(1200,1900,.15,'sine',.1)}
function power(type){const long=perk('long')?1.5:1,cx=CX();msgT=1.2;beep(500,1500,.3,'sine',.12);burst(cx,y,'spark',14,ICOL[type],150);
 if(type==='shield'){shield=Math.max(shield,shieldMax());msg='KALKAN!'}
 else if(type==='magnet'){magnet=durMax.magnet=6*long;msg='MIKNATIS!'}
 else if(type==='slow'){slow=durMax.slow=6*long;msg='YAVAŞLA!'}
 else if(type==='ghost'){safeT=ghost=durMax.ghost=4.5*long;msg='HAYALET!'}
 else if(type==='mini'){mini=durMax.mini=8*long;msg='MİNİK!'}}
function trail(dt){trailT-=dt;if(trailT>0)return;trailT=.05;
 smoke(CX()-catSize()*.42,y+catSize()*.2,CATS[sel][0]==='dansci'?`hsl(${(t*220)%360},100%,72%)`:CATS[sel][0]==='ekmek'?'#e9b96e':'rgba(255,255,255,.85)')}
function flap(){vy=-390;beep(420,760,.09,'triangle',.08);const cx=CX();for(let i=0;i<3;i++)smoke(cx-24,y+14,'#fff')}
function tap(x,yy){
 if(state==='ready'){if(hit(btnPause(),x,yy)){menu();return}state='play';flap();return}
 if(state==='play'){if(hit(btnPause(),x,yy)){pause();return}resumeT=0;flap()}}
cv.addEventListener('pointerdown',e=>{e.preventDefault();tap(e.clientX/K,e.clientY/K)});
addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();tap(W/2,H/2)}});

// ---------- menüler ----------
const ui=document.getElementById('ui');
const MISSIONS=[['10 oyun oyna',()=>games,10,20],['Toplam 50 kapı geç',()=>total,50,30],['Tek oyunda 20 puan',()=>best,20,40],
 ['15 tam ortadan geçiş',()=>perfect,15,40],['Toplam 300 kapı geç',()=>total,300,100],['Tek oyunda 60 puan',()=>best,60,150]];
function show(html,dim){ui.innerHTML=html;ui.className='on'+(dim?' dim':'');ui.scrollTop=0}
const btn=(a,label,cls='')=>`<button class="${cls}" data-a="${a}">${label}</button>`;
const ready=()=>MISSIONS.filter((m,i)=>!(claimed>>i&1)&&m[1]()>=m[2]).length;
const catPic=(i,cls='')=>`<canvas class="pv ${cls}" data-cat="${i}"></canvas>`;
function menu(){stopVoice();state='menu';reset();const r=ready();
 show(`<div class="stats"><span>🐟 ${wallet}</span><span>🏆 ${best}</span></div><div class="logo"><i>UÇAN</i><b>KEDİ</b></div>`+catPic(sel,'hero')+`<div class="tag">${CATS[sel][1]}</div>`
 +btn('start','▶ OYNA','big play')+'<button class="online" data-n="lobby">👥 Takım (Online)</button>'
 +`<div class="tiles">${btn('shop','🐱<small>Kediler</small>')}${btn('tasks','🎯<small>Görevler</small>'+(r?`<em>${r}</em>`:''))}${btn('settings','⚙️<small>Ayarlar</small>')}${btn('help','❓<small>Yardım</small>')}</div>`);
 ui.classList.add('main')}
function settings(){show(`<h2>Ayarlar</h2><div class="card">İsmin (online'da kedinin üstünde görünür)</div><input id="name" maxlength="12" value="${esc(myName)}" ${SESSION?'disabled':''} autocomplete="off" autocorrect="off">`
 +btn('mode','🎚️ Zorluk: '+MODES[mode][0])+btn('mute',muted?'🔇 Ses kapalı':'🔊 Ses açık')+btn('music',music?'🎵 Müzik açık':'🎵 Müzik kapalı')+`<div class="card"><small>Sürüm ${GAME_VERSION}</small></div>`
 +btn('checkupd','⬇️ Güncellemeleri denetle')+btn('menu','← Kaydet ve geri','big back'),true)}
ui.addEventListener('input',e=>{if(e.target.id!=='name')return;myName=e.target.value.trim().slice(0,12)||'Kedi';save('name',myName)});
const PERKS={shield:v=>v>1?'🛡️×2':'🛡️',x2:()=>'🐟×2',pull:()=>'🧲',long:()=>'⏳+',small:()=>'🐭',regen:v=>'🔁🛡️',crumb:()=>'🎯🐟'};
function shop(){const order=[10,8,0,1,2,3,4,5,6,7,9].filter(i=>owned>>i&1||onSale(CATS[i][0]));
 show(`<h2>Kediler · 🐟 ${wallet}</h2><div class="grid">`+order.map(i=>{const c=CATS[i],own=owned>>i&1,special=c[0]==='kartopu',tier=special?'legend yule':c[0]==='dansci'?'legend':c[2]>=200?'epic':c[2]>=60?'rare':'';
  return btn('cat'+i,(special?`<span class="ribbon">🎄 ${onSale(c[0])?'SINIRLI SÜRE':'YILBAŞI ÖZEL'}</span>`:tier==='legend'?'<span class="ribbon">★ EFSANE</span>':'')+catPic(i)+`<b>${c[1]}</b><small>${c[3]}</small>${special&&!own?'<small class="until">⏳ 2 Ocak 00:00\'a kadar</small>':''}<div class="chips">${Object.entries(c[4]).map(([k,v])=>`<span>${PERKS[k](v)}</span>`).join('')}</div><span class="price ${own?'ok':''}">${i===sel?'✓ Seçili':own?'Seç':'🐟 '+c[2]}</span>`,`catcard ${tier} ${i===sel?'sel':''}`)}).join('')+'</div>'+btn('menu','← Geri','back'),true)}
function tasks(){show('<h2>Görevler</h2>'+MISSIONS.map((m,i)=>{const v=Math.min(m[1](),m[2]),done=claimed>>i&1;
 return `<div class="card">${m[0]}<div class="bar"><i style="width:${v/m[2]*100}%"></i></div>${v}/${m[2]} · 🐟 ${m[3]} `+(done?'✅':v>=m[2]?'<br>'+btn('claim'+i,'Ödülü al'):'')+'</div>'}).join('')+btn('menu','← Geri','back'),true)}
function help(){show(`<h2>Nasıl oynanır</h2><div class="card">👆 Dokun: zıpla, direklerin arasından geç<br>🎯 Tam ortadan geç: art arda bonus puan<br>🛡️ Kalkan: bir çarpışmayı affeder<br>🧲 Mıknatıs: balıkları çeker<br>⏳ Yavaşlatma: zaman ağırlaşır<br>👻 Hayalet: direklerin içinden geç<br>🐭 Minik: küçül</div><div class="card">❤️ Diriltme (takım): ölenleri döndürür<br>🤝 Takım kalkanı: herkese kalkan<br>Her 20 puanda harita değişir<br>Online'da 100 puanda görünüm 3D olur<br>15 puandan sonra bazı direkler hareket eder</div>`+btn('menu','← Geri','back'),true)}
function start(){stopVoice();reset();state='ready';ui.className=''}
function over(){const medal=score>=40?'🥇 Altın Pati':score>=20?'🥈 Gümüş Pati':score>=10?'🥉 Bronz Pati':'10 puanda madalya';
 show(`<h2>${newBest?'✨ YENİ REKOR! ✨':'OYUN BİTTİ'}</h2><div class="card"><div class="bigscore">${score}</div>En iyi: <b>${best}</b> · 🐟 +${fish}<div class="medal">${medal}</div></div>`
 +btn('start','↻ Tekrar','big')+btn('shop','🐱 Kediler')+btn('menu','🏠 Ana menü','back'),true)}
ui.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||!el.dataset.a)return;const a=el.dataset.a;beep(600,900,.06,'sine',.07);
 if(a==='start')start();else if(a==='shop')shop();else if(a==='tasks')tasks();else if(a==='help')help();else if(a==='settings')settings();else if(a==='menu')menu();
 else if(a==='resume')resume();
 else if(a==='checkupd')location.reload();
 else if(a==='quitrun'){endRun();menu()}
 else if(a==='mode'){mode=(mode+1)%3;save('mode',mode);settings()}
 else if(a==='mute'){muted=muted?0:1;save('muted',muted);if(muted)stopVoice();settings()}
 else if(a==='music'){music=music?0:1;save('music',music);settings()}
 else if(a.startsWith('claim')){const i=+a.slice(5);if(!(claimed>>i&1)){claimed|=1<<i;wallet+=MISSIONS[i][3];save('claimed',claimed);save('fish',wallet);beep(800,1800,.35,'sine',.12)}tasks()}
 else if(a.startsWith('cat')){const i=+a.slice(3),c=CATS[i];
  if(!(owned>>i&1)){if(!onSale(c[0])){shop();return}
   if(wallet<c[2]){el.classList.remove('no');void el.offsetWidth;el.classList.add('no');el.querySelector('.price').textContent=(c[2]-wallet)+' balık eksik';return}
   wallet-=c[2];owned|=1<<i;save('fish',wallet);save('owned',owned);beep(600,2000,.45,'sine',.14)}
  sel=i;save('sel',sel);const sc=ui.scrollTop;shop();ui.scrollTop=sc}});
function pause(){state='pause';show('<h2>DURAKLATILDI</h2>'+btn('resume','▶ Devam','big back')+btn('quitrun','🏠 Ana menü'),true)}
function resume(){ui.className='';state='play';resumeT=1.5}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()});
// Android geri tuşu: açık ekranı kapatır; ana menüdeyken false döner (uygulamadan çıkılır)
window.goBack=()=>{const m=document.querySelector('#mod');if(m&&m.style.display==='flex'){m.querySelector('[data-z=close]').click();return true}
 if(ui.classList.contains('on')){if(ui.classList.contains('main'))return false;const b=ui.querySelector('.back')||ui.querySelector('[data-n=quit],[data-a=menu]');if(b)b.click();return true}
 if(state==='play'){pause();return true}if(state==='ready'){menu();return true}return false};

// ---------- oyun döngüsü ----------
function endRun(){if(banked)return;banked=true;games++;save('games',games);save('total',total);save('perfect',perfect);
 if(score>best){best=score;newBest=true;save('best',best)}wallet+=fish;save('fish',wallet)}
function deathFx(){const cx=CX();shake=1;burst(cx,y,'puff',12,'#fff',130);burst(cx,y,'feather',16,'#ffe2b8',170);burst(cx,y,'spark',14,'#ffd23f',220)}
function crash(floorHit){if(safeT>0){if(floorHit)vy=-390;return}
 if(shield>0){shield--;safeT=1.4;flash=.4;shake=.6;vy=floorHit?-420:-200;burst(CX(),y,'spark',18,'#9ef6ff',190);floatText(CX()+20,y-48,shield?'1 KALKAN KALDI':'KALKAN KIRILDI','#9ef6ff',16);beep(200,500,.2);return}die()}
function die(){deathSound();endRun();combo=0;state='over';deadAt=t;flash=.9;deathFx();const id=++runId;setTimeout(()=>{if(state==='over'&&id===runId)over()},900)}
function update(dt){
 if(state==='pause')return;
 t+=dt;fxUpdate(dt);flash=Math.max(0,flash-dt*4);msgT-=dt;wipe=Math.max(0,wipe-dt*1.1);
 const floor=H-GROUND;
 if(state==='menu'||state==='ready'){y=H*.45+Math.sin(t*3)*8;dist+=60*dt;if(state==='ready')trail(dt);return}
 if(state==='over'){if(y<floor-24){vy+=1200*dt;y=Math.min(floor-24,y+vy*dt)}return}
 if(resumeT>0){resumeT-=dt;return}
 safeT-=dt;slow-=dt;magnet-=dt;mini-=dt;ghost-=dt;
 const [,sm,extra]=MODES[mode];dt*=slow>0?.65:1;
 const speed=Math.min(150+score*2,250)*sm,gap=Math.max(200-score*1.3,158)+extra;
 vy=Math.min(vy+1150*dt,560);y+=vy*dt;dist+=speed*dt;trail(dt);
 if(y<22){y=22;vy=0}
 const last=posts[posts.length-1];
 if(!last||last.x<W-235){const lo=top0+80,hi=floor-gap-70;let gy=lo+Math.random()*Math.max(0,hi-lo);
  if(last)gy=Math.max(last.base-180,Math.min(last.base+180,gy));
  const r=Math.random();
  posts.push({x:W+40,gy,base:gy,gap,done:false,amp:score>=15&&Math.random()<.35?28:0,ph:Math.random()*6,
   item:r<.04?'shield':r<.075?'magnet':r<.11?'slow':r<.135?'ghost':r<.16?'mini':r<.7?'fish':null})}
 const cx=CX(),rad=radius();
 for(const p of posts){p.x-=speed*dt;p.gy=p.base+Math.sin(t*2+p.ph)*p.amp;
  if(p.item){const ix=p.x+32,iy=p.gy+p.gap/2,reach=p.item==='fish'?Math.max(34,pullRange()):34;
   if(Math.hypot(cx-ix,y-iy)<reach){if(p.item==='fish')gainFish(ix,iy);else power(p.item);p.item=null}}
  if(!p.done&&p.x+32<cx){p.done=true;total++;pop=1;regrow(++gates);
   if(Math.abs(y-(p.gy+p.gap/2))<20){combo++;perfect++;const bonus=Math.min(combo,3);score+=1+bonus;ringFx(cx,y,'#ffd23f');if(perk('crumb')){fish++;flyFish(cx,y);floatText(cx-10,y-30,'+1','#ffd23f',17)}floatText(cx+64,y-58,'MÜKEMMEL +'+bonus,'#ffd23f',19);beep(1000,2000,.18)}
   else{combo=0;score++;beep(880,1320,.12)}}
  const touch=(rx,ry,rw,rh)=>Math.hypot(cx-Math.max(rx,Math.min(cx,rx+rw)),y-Math.max(ry,Math.min(y,ry+rh)))<rad;
  if(touch(p.x+10,-50,44,p.gy+50)||touch(p.x,p.gy-22,64,22)||touch(p.x+10,p.gy+p.gap,44,H)||touch(p.x,p.gy+p.gap,64,22))crash();
  if(state!=='play')break}
 posts=posts.filter(p=>p.x>-80);
 if(y>floor-20){y=floor-20;if(state==='play')crash(true)}}

// ---------- ekrana çizim ----------
function setBiome(){const s=Math.floor((state==='menu'?0:score||0)/20)%BIOMES.length;
 if(s!==stage){prevStage=stage;stage=s;if(score>0&&state!=='menu'){wipe=1;msg=BIOMES[s].n+'!';msgT=1.8;beep(500,1600,.5,'sine',.1)}else wipe=0}}
function backdrop(floor){
 if(wipe<=0){scenery(stage,floor);return}
 const r=(1-wipe)*Math.hypot(W,H)+10;scenery(prevStage,floor);
 g.save();g.beginPath();g.arc(CX(),y,r,0,TAU);g.clip();scenery(stage,floor);g.restore();
 g.strokeStyle=`rgba(255,255,255,${wipe})`;g.lineWidth=10;g.beginPath();g.arc(CX(),y,r,0,TAU);g.stroke()}
function drawPlayer(){const cx=CX(),stretch=Math.max(-.07,Math.min(.09,-vy/4200));
 g.save();g.translate(cx,y);g.rotate(state==='ready'?0:Math.max(-.28,Math.min(.75,vy/720)));g.scale(1-stretch,1+stretch);
 if(safeT>0&&Math.floor(t*12)%2)g.globalAlpha=.45;
 drawCat(CATS[sel][0],0,0,catSize(),vy<-60);g.restore();
 if(shield>0&&state!=='over')bubble(cx,y,shield)}
function scene(showCat,under){const floor=H-GROUND;setBiome();
 g.save();if(shake>0)g.translate((Math.random()-.5)*14*shake,(Math.random()-.5)*14*shake);
 backdrop(floor);groundBack(floor,showCat);
 for(const p of posts){obstacle(p,floor);if(p.item)drawItem(p.item,p.x+32,p.gy+p.gap/2+Math.sin(t*5+p.x*.02)*3)}
 ground(floor);if(under)under();drawParts();if(showCat)drawPlayer();weather(floor);g.restore()}
function pill(x,yy,w,h){rr(x,yy,w,h,h/2,'rgba(43,29,68,.68)')}
function hud(){
 if(state==='play'||state==='pause'||state==='dead'){
  txt(score,W/2,top0+56,58*(1+pop*.22));
  g.font=`700 20px ${FONT}`;const w=g.measureText(String(fish)).width+52;pill(W/2-w/2,top0+90,w,30);drawFish(W/2-w/2+20,top0+105,.95);txt(fish,W/2-w/2+40,top0+106,19,'#fff','left');
  let row=0;const badge=(icon,left,max,col)=>{const by=top0+54+row++*34;pill(12,by,78,28);g.font='16px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(icon,28,by+15);
   if(max){rr(42,by+10,40,8,4,'rgba(255,255,255,.25)');rr(42,by+10,40*Math.max(0,Math.min(1,left/max)),8,4,col)}else txt('×'+left,62,by+15,17)};
  if(shield>0)badge('🛡️',shield);if(magnet>0)badge('🧲',magnet,durMax.magnet,'#ff6b6b');if(slow>0)badge('⏳',slow,durMax.slow,'#b08bff');if(ghost>0)badge('👻',ghost,durMax.ghost,'#c7f0ff');if(mini>0)badge('🐭',mini,durMax.mini,'#ffd166');
  if(msgT>0)txt(msg,W/2,top0+154,28*(1+Math.max(0,msgT-1)*.3),'#ffd23f')}
 if(state==='play'||state==='ready'){const q=btnPause();rr(q.x,q.y+4,q.w,q.h,14,INK);rr(q.x,q.y,q.w,q.h,14,'#fff6e0');rpath(q.x,q.y,q.w,q.h,14);ink(3);
  if(state==='play'){rr(q.x+13,q.y+12,6,20,2,INK);rr(q.x+25,q.y+12,6,20,2,INK)}else{g.strokeStyle=INK;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(q.x+27,q.y+13);g.lineTo(q.x+17,q.y+22);g.lineTo(q.x+27,q.y+31);g.stroke();g.lineCap='butt'}}
 if(state==='ready'){txt('HAZIR MISIN?',W/2,H*.24,42,'#ffd23f');const py=H*.62,k=(t*1.4)%1;
  g.strokeStyle=`rgba(255,255,255,${1-k})`;g.lineWidth=4;g.beginPath();g.arc(W/2,py,16+k*30,0,TAU);g.stroke();circle(W/2,py,14,'#fff');g.beginPath();g.arc(W/2,py,14,0,TAU);ink(3);txt('Zıplamak için dokun',W/2,py+56,24)}
 if(resumeT>0&&state==='play')txt(Math.ceil(resumeT*2),W/2,H*.34,84,'#ffd23f');
 if(flash>0){g.fillStyle=`rgba(255,255,255,${Math.min(1,flash)})`;g.fillRect(0,0,W,H)}}
function draw(){scene(state!=='menu',null);hud()}
// menü ve mağazadaki canlı kedi resimleri
function previews(){for(const c of ui.querySelectorAll('canvas.pv')){const w=c.clientWidth,h=c.clientHeight;if(!w)continue;
  const bw=Math.round(w*DPR),bh=Math.round(h*DPR);
  if(c.width!==bw||c.height!==bh){c.width=bw;c.height=bh}   // tarayıcının varsayılan boyutu (300×150) tesadüfen tutabilir: ikisine de bak
  const main=g;g=c.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,w,h);const i=+c.dataset.cat,id=CATS[i][0];
  drawCat(id,w/2,h/2+Math.sin(t*3+i)*h*.03,Math.min(w,h)*.68,false);g=main}}
let prev=0;
function loop(n){const dt=Math.min((n-prev)/1000||0,1/30);prev=n;update(dt);draw();if(ui.classList.contains('on'))previews();requestAnimationFrame(loop)}
if(document.fonts){document.fonts.load('700 20px Fredoka','Ağşİ')}
menu();requestAnimationFrame(loop);
