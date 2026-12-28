// Admin otomatik pilotu: zıplayarak değil, jetpack'i yumuşakça yöneterek uçar; her kapıdan tam ortadan geçer.
(()=>{
const G=1150,UP=900,DOWN=560;
// gates: soldan sağa direkler {x, gap, mid(sn sonra boşluk ortası)}; dönen değer: bu adımda gitmesi gereken dikey hız
function aim(gates,speed,dt){
 const cx=W*.28,rad=radius(),i=gates.findIndex(p=>p.x+64+rad+2>cx),p=gates[i];
 let goal=H*.45,time=.25,drift=0;
 if(p){const wait=(p.x-rad-2-cx)/speed;
  if(wait>0){goal=p.mid(wait);time=Math.max(wait*.55,.06)}            // yaklaşırken direğe varmadan hizalan
  else{const mid=p.mid(dt),next=gates[i+1];goal=mid;time=.05;drift=(mid-p.mid(0))/dt;
   if(next&&p.x+32<cx-speed*dt-6){           // kapı sayıldıktan sonra yön değiştir
    const room=Math.max(0,p.gap/2-rad-6);       // ortayı geçince boşluğun içinde sonrakine doğru kay
    goal=Math.max(mid-room,Math.min(mid+room,next.mid(Math.max(0,(next.x-rad-cx)/speed))));time=.07}}}
 return Math.max(-UP,Math.min(DOWN,drift+(goal-y)/Math.max(time,dt)))}
const flying=()=>on('pilot')&&state==='play';

// yalnızca ilk zıplayışı yapar; uçuşu aşağıdaki iki kanca yönetir
autopilot=function(){if(state==='ready'){state='play';flap()}};

const prevUpdate=update;
update=function(dt){
 if(flying()&&!(net&&net.playing)&&resumeT<=0){
  const clock=dt*(mods.slow?.6:1),move=clock*(slow-clock>0?.65:1),[,sm]=MODES[mode];
  if(move>0){const speed=Math.min(150+score*2,250)*sm,rate=clock/move;
   const gates=posts.map(p=>({x:p.x-speed*move,gap:p.gap,mid:s=>p.base+Math.sin((t+s*rate)*2+p.ph)*p.amp+p.gap/2}));
   vy=aim(gates,speed,move)-G*move}}   // oyunun yerçekimi eklenince istenen hız kalır
 prevUpdate(dt)};

const prevStep=step;
step=function(){
 if(flying()&&net){const n=net,speed=speedNow(),floor=H-GROUND,d=n.d+speed*STEP,time=n.steps*STEP,cx=W*.28,gates=[];
  for(let i=Math.max(0,n.passed-2);i<n.passed+4;i++){const p=netPost(i);
   gates.push({x:cx+p.dist-d-32,gap:p.gap,mid:s=>floor-p.alt-p.gap/2+Math.sin((time+s)*2+p.ph)*p.amp})}
  n.hover=0;vy=aim(gates,speed,STEP)-G*STEP}
 prevStep()};

// pilot açıkken hiçbir çarpma sayılmaz (ör. tam direğin dibindeyken açılırsa)
const prevCrash=crash;
crash=function(floorHit){if(on('pilot')){if(floorHit)vy=-390;return}prevCrash(floorHit)};
})();
