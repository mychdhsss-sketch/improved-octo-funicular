// ---------- Yılbaşı teması: her yıl 31 Aralık 00:00'dan 2 Ocak 00:00'a kadar, Türkiye saatiyle ----------
// Telefonun takvimi ileri alınabildiği için tarih internetten sorulur; telefonun saatine güvenilmez.
const TR=3*36e5;   // Türkiye saati (UTC+3)
const isNewYear=ms=>{const d=new Date(ms+TR),m=d.getUTCMonth(),day=d.getUTCDate();return(m===11&&day===31)||(m===0&&day===1)};
let clock=null;   // {at: gerçek an (ms), perf: o andaki performance.now()}
const realNow=()=>clock?clock.at+(performance.now()-clock.perf):null;
const TIME_SOURCES=[
 // güncelleme sunucusu: "expires" = sunucunun saati + önbellek süresi
 [()=>BUILD.url&&BUILD.url+'manifest.json',res=>{const age=/max-age=(\d+)/.exec(res.headers.get('cache-control')||'');
   return age?Date.parse(res.headers.get('expires'))-age[1]*1000:0}],
 [()=>'https://www.cloudflare.com/cdn-cgi/trace',async res=>{const m=/^ts=(\d+(?:\.\d+)?)$/m.exec(await res.text());return m?m[1]*1000:0}]];
async function askTime([url,read]){const u=url();if(!u)return false;const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),7000),p0=performance.now();
 try{const res=await fetch(u+'?t='+Math.random().toString(36).slice(2),{cache:'no-store',signal:stop.signal});if(!res.ok)return false;
  const ms=await read(res),p1=performance.now();if(!(ms>17e11))return false;clock={at:ms+(p1-p0)/2,perf:p1};return true}
 catch(e){return false}finally{clearTimeout(timer)}}
let asking=false,asked=-1e9;
async function syncClock(){if(asking)return;asking=true;asked=performance.now();
 await new Promise(done=>{let left=TIME_SOURCES.length;TIME_SOURCES.forEach(s=>askTime(s).then(ok=>{if(ok||!--left)done()}))});
 asking=false;checkXmas();syncIcon()}
const xmasForced=()=>{try{return isAdmin()&&localStorage.getItem('xmasPreview')==='1'}catch(e){return false}};
let XMAS=false;
const newYearNo=()=>{const d=new Date((realNow()??Date.now())+TR);return d.getUTCMonth()===0?d.getUTCFullYear():d.getUTCFullYear()+1};
// uygulama ikonu (yalnızca ikon değiştirebilen uygulama sürümlerinde: 14+)
// istek her seferinde yeniden gönderilir (uygulama zaten doğru ikondaysa bir şey yapmaz)
function syncIcon(){const want=XMAS?'noel':'normal';if(BUILD.version<14)return;
 if(!XMAS&&!clock&&isNewYear(Date.now()))return;   // tarih henüz doğrulanamadı: ikona dokunma
 try{if(window.AndroidApp&&AndroidApp.setIcon)AndroidApp.setIcon(want);
  else{const h=window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.app;if(h)h.postMessage('icon:'+want)}}catch(e){}}

// müzik: Jingle Bells (halk ezgisi)
const NORMAL_TUNE=[MEL.slice(),BASS.slice()];
const JINGLE=[[76,0,76,0,76,0,0,0, 76,0,76,0,76,0,0,0, 76,0,79,0,72,0,0,74, 76,0,0,0,0,0,0,0,
 77,0,77,0,77,0,0,77, 77,0,76,0,76,0,76,76, 76,0,74,0,74,0,76,0, 74,0,0,0,79,0,0,0],[48,48,48,48,53,48,50,55]];
function setTune(t){MEL.splice(0,MEL.length,...t[0]);BASS.splice(0,BASS.length,...t[1]);noteI=0}

// Son doğrulanan yılbaşı tarihi saklanır: sonraki açılışta tema ve müzik cevap beklemeden başlar.
// Yalnızca internetten doğrulanan 31 Aralık–1 Ocak anı yazıldığı için takvimi ileri almak bir şey açmaz.
const seenXmas=()=>{try{const s=+localStorage.getItem('xmasSeen'),d=Date.now();return isNewYear(s)&&isNewYear(d)&&d>s-36e5&&d-s<2*864e5}catch(e){return false}};
function remember(now){try{const s=+localStorage.getItem('xmasSeen');
 if(!isNewYear(now)){if(s)localStorage.removeItem('xmasSeen')}else if(Math.abs(now-s)>6e4)localStorage.setItem('xmasSeen',Math.round(now))}catch(e){}}
// hiç kayıt yoksa (ilk açılış) normal müzik çalıp sonra değişmesin diye en çok 4 saniye beklenir
const OPENED=performance.now();
musicHold=()=>!clock&&!XMAS&&isNewYear(Date.now())&&performance.now()-OPENED<4000;

function checkXmas(){const now=realNow();if(now!==null)remember(now);
 const v=(now===null?seenXmas():isNewYear(now))||xmasForced();
 if(v!==XMAS){XMAS=v;setTune(v?JINGLE:NORMAL_TUNE);document.body.classList.toggle('xmas',v);if(ui.classList.contains('main'))menu()}}

// ---------- çizim yardımcıları ----------
function santaHat(x,y,w,a){g.save();g.translate(x,y);g.rotate(a);const sway=Math.sin(performance.now()/300)*w*.04;
 g.beginPath();g.moveTo(-w*.48,0);g.quadraticCurveTo(-w*.3,-w*.82,w*.08,-w*.8);g.quadraticCurveTo(w*.46,-w*.74,w*.66+sway,-w*.3);
 g.quadraticCurveTo(w*.34,-w*.5,w*.3,-w*.42);g.quadraticCurveTo(w*.46,-w*.2,w*.48,0);g.closePath();
 g.fillStyle=vgrad(-w*.8,0,['#ff4d5e','#b3132b']);g.fill();ink(Math.max(1.4,w*.045));
 const lw=Math.max(1.2,w*.04);circle(w*.66+sway,-w*.27,w*.14,'#fff');g.beginPath();g.arc(w*.66+sway,-w*.27,w*.14,0,TAU);ink(lw);
 rpath(-w*.58,-w*.11,w*1.16,w*.24,w*.12);g.fillStyle='#fff';g.fill();ink(lw);g.restore()}
// ---------- kedilerin şapkası: gerçek fotoğraftan kesilmiş Noel şapkası ----------
const hatImg=new Image();hatImg.src=asset('c_hat.png');
const HATPIC={ax:302.7,ay:238,angle:-.347,width:349.2,pad:40};   // kürk kenarının orta noktası, eğimi ve genişliği
let hatRing=null;   // kediyle aynı beyaz + koyu kenarlık
function ringOfHat(){if(hatRing)return hatRing;const P=HATPIC.pad,w=hatImg.naturalWidth,h=hatImg.naturalHeight;
 const mk=()=>{const c=document.createElement('canvas');c.width=w+P*2;c.height=h+P*2;return c};
 const ring=(r,col)=>{const c=mk(),x=c.getContext('2d');for(let i=0;i<24;i++){const a=i/24*TAU;x.drawImage(hatImg,P+Math.cos(a)*r,P+Math.sin(a)*r)}x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return c};
 const out=mk(),x=out.getContext('2d');x.drawImage(ring(30,INK),0,0);x.drawImage(ring(19,'#fff'),0,0);return hatRing=out}
function hatPart(pic,pad,x,y,w,a){const k=w/HATPIC.width;g.save();g.translate(x,y);g.rotate(a-HATPIC.angle);
 g.drawImage(pic,-(HATPIC.ax+pad)*k,-(HATPIC.ay+pad)*k,pic.width*k,pic.height*k);g.restore()}
// her kedi için: [x, y, genişlik, eğim] (x, y, genişlik resmin oranı olarak). Noel'in şapkası zaten var.
const HATS={tekir:[.60,.16,.44,-.24],bagiran:[.63,.135,.41,.06],duman:[.50,.16,.48,-.04],saskin:[.60,.22,.46,-.34],havali:[.51,.19,.46,-.04],hippi:[.31,.12,.32,-.08],pamuk:[.36,.12,.39,-.06],ekmek:[.66,.07,.46,.16]};
const DHEAD=[[0.44,0.244],[0.449,0.249],[0.439,0.234],[0.423,0.206],[0.412,0.188],[0.407,0.183],[0.4,0.176],[0.394,0.168],[0.39,0.166],[0.386,0.171],[0.386,0.178],[0.388,0.184],[0.389,0.188],[0.391,0.187],[0.399,0.174],[0.413,0.149],[0.424,0.131],[0.429,0.124],[0.439,0.117],[0.448,0.113],[0.462,0.12],[0.486,0.142],[0.503,0.161],[0.509,0.17],[0.518,0.185],[0.528,0.199],[0.543,0.205],[0.569,0.202],[0.585,0.193],[0.591,0.183],[0.599,0.165],[0.609,0.148],[0.622,0.138],[0.642,0.129],[0.657,0.126],[0.663,0.13],[0.672,0.139],[0.677,0.15],[0.678,0.163],[0.679,0.183],[0.679,0.192],[0.678,0.191],[0.675,0.187],[0.67,0.18],[0.661,0.169],[0.643,0.153],[0.63,0.143],[0.626,0.144],[0.621,0.151],[0.615,0.159],[0.607,0.173],[0.592,0.197],[0.58,0.211],[0.574,0.212],[0.563,0.213],[0.551,0.212],[0.533,0.199],[0.501,0.172],[0.48,0.156],[0.472,0.152],[0.461,0.149],[0.451,0.149],[0.439,0.159],[0.419,0.18],[0.406,0.196],[0.403,0.204],[0.416,0.222]];

function fir(x,y,s,lights){g.fillStyle='#4a2f1f';g.fillRect(x-4*s,y-12*s,8*s,12*s);
 for(let n=0;n<3;n++){const by=y-(8+n*22)*s,hw=(34-n*8)*s,h=34*s;g.beginPath();g.moveTo(x-hw,by);g.lineTo(x,by-h);g.lineTo(x+hw,by);g.closePath();g.fillStyle=['#14603f','#19744a','#1f8a56'][n];g.fill();
  g.beginPath();g.moveTo(x-hw*.42,by-h*.58);g.lineTo(x,by-h);g.lineTo(x+hw*.42,by-h*.58);g.quadraticCurveTo(x,by-h*.44,x-hw*.42,by-h*.58);g.fillStyle='#f4fbff';g.fill();
  if(lights)for(let k=0;k<4;k++){const lx=x+(k-1.5)*hw*.42,ly=by-6*s-((k+n)%2)*7*s,c=['#ffd23f','#ff5470','#5ee0ff','#8cff7a'][(k+n)%4],on=Math.sin(t*4+k*2+n*3+x*.01)>-.3;if(on)glow(lx,ly,8*s,c,.8);circle(lx,ly,2.6*s,on?c:'#27543d')}}
 if(lights){glow(x,y-90*s,14*s,'#ffe98a',.9);star(x,y-90*s,8*s,'#ffe25c')}}
function snowman(x,y,s){const ball=(dy,r)=>{circle(x,y-dy*s,r*s,'#f7fbff');g.beginPath();g.arc(x,y-dy*s,r*s,0,TAU);ink(1.5)};
 ball(16,18);ball(44,13);ball(66,10);for(const dy of[40,48])circle(x,y-dy*s,2*s,INK);
 circle(x-4*s,y-69*s,1.8*s,INK);circle(x+4*s,y-69*s,1.8*s,INK);g.beginPath();g.moveTo(x,y-65*s);g.lineTo(x+13*s,y-63*s);g.lineTo(x,y-61*s);g.fillStyle='#ff8a2b';g.fill();
 rr(x-12*s,y-58*s,24*s,6*s,3*s,'#d7263d');rr(x+4*s,y-55*s,6*s,16*s,3*s,'#d7263d');santaHat(x,y-74*s,19*s,.1)}
function house(x,y,w,h,col){rr(x,y-h,w,h+6,3,col);g.beginPath();g.moveTo(x-6,y-h+2);g.lineTo(x+w/2,y-h-w*.42);g.lineTo(x+w+6,y-h+2);g.closePath();g.fillStyle='#f4fbff';g.fill();
 for(let k=0;k<2;k++){const wx=x+w*.18+k*w*.42;glow(wx+w*.11,y-h*.55,w*.3,'#ffcf5c',.45);rr(wx,y-h*.7,w*.22,w*.22,2,'#ffdf7a');g.fillStyle=col;g.fillRect(wx+w*.1,y-h*.7,2,w*.22);g.fillRect(wx,y-h*.7+w*.1,w*.22,2)}}
function sleigh(x,y){g.save();g.translate(x,y);g.fillStyle='#0b1030';g.strokeStyle='rgba(255,230,150,.75)';g.lineWidth=1.2;
 for(let k=0;k<3;k++){const dx=34+k*30,b=Math.sin(t*6+k)*3;g.beginPath();g.moveTo(8,4);g.lineTo(dx-6,b);g.stroke();
  oval(dx,b,10,5.5,'#8a5a36');circle(dx+10,b-7,4.2,'#8a5a36');g.fillStyle='#8a5a36';for(const lx of[-7,-2,4,8])g.fillRect(dx+lx,b+3,2,9+Math.sin(t*9+lx+k)*2);
  g.strokeStyle='#d9b48a';g.beginPath();g.moveTo(dx+10,b-10);g.lineTo(dx+8,b-17);g.moveTo(dx+11,b-10);g.lineTo(dx+16,b-16);g.stroke();g.strokeStyle='rgba(255,230,150,.75)';
  if(k===2){glow(dx+14,b-7,9,'#ff3b3b',1);circle(dx+14,b-7,2.2,'#ff5a5a')}}
 g.beginPath();g.moveTo(-34,-8);g.quadraticCurveTo(-30,12,-10,10);g.lineTo(10,10);g.quadraticCurveTo(18,4,14,-4);g.quadraticCurveTo(4,4,-10,-2);g.quadraticCurveTo(-22,-14,-34,-8);g.fillStyle='#c4182f';g.fill();ink(1.5);
 g.strokeStyle='#ffd23f';g.lineWidth=2;g.beginPath();g.moveTo(-28,16);g.lineTo(14,16);g.quadraticCurveTo(22,14,19,8);g.stroke();
 circle(-6,-9,8,'#d7263d');circle(-4,-20,5.5,'#ffd9b8');circle(-3,-16,5,'#fff');santaHat(-4,-24,13,.2);oval(-24,-12,9,10,'#8a3b2a');g.restore()}
function fireworks(floor){for(let k=0;k<3;k++){const T=2.8,u=(t+k*.93)/T,n=Math.floor(u),p=u-n,x=W*(.12+.76*hash(n,31+k)),y=top0+80+hash(n,41+k)*floor*.3,col=['#ffd23f','#ff6fae','#6fe8ff','#9dff7a','#c79bff'][(n+k)%5];
  if(p<.22){const q=p/.22;g.globalAlpha=.8;circle(x,floor-(floor-y)*q,2,'#ffe9b0')}
  else{const q=(p-.22)/.78,r=18+Math.sqrt(q)*62,A=Math.max(0,1-q);g.globalAlpha=A;if(q<.25)glow(x,y,50,col,.8*(1-q*4));
   for(let i=0;i<18;i++){const a=i/18*TAU;circle(x+Math.cos(a)*r,y+Math.sin(a)*r+q*q*34,2.6,col);circle(x+Math.cos(a)*r*.66,y+Math.sin(a)*r*.66+q*q*26,1.6,'#fff')}}
  g.globalAlpha=1}}
function garland(y){const n=Math.ceil(W/34)+1;g.strokeStyle='#14603f';g.lineWidth=3;g.beginPath();for(let i=0;i<n;i++){const x=i*34;g.moveTo(x,y);g.quadraticCurveTo(x+17,y+13,x+34,y)}g.stroke();
 for(let i=0;i<n;i++){const x=i*34+17,c=['#ffd23f','#ff5470','#5ee0ff','#8cff7a'][i%4],on=Math.floor(t*2.5+i)%3!==0;if(on)glow(x,y+13,12,c,.85);oval(x,y+13,3.6,5.2,on?c:'#7b8a99')}}

// ---------- normal çizimlerin yılbaşı hâlleri ----------
const plain={scenery,weather,ground,groundBack,pillar,cap,drawCat,drawFish,setBiome,menu,draw};
const WINTER=[['#0b1440','#22387a','#5b73bd'],['#1a0f3d','#43226a','#93508f'],['#05263a','#0e5670','#58a9ac']];
const WINTER_NAMES=['KAR KÖYÜ','IŞIKLI ORMAN','KUTUP GECESİ'];

scenery=function(i,floor){if(!XMAS)return plain.scenery(i,floor);const v=i%3;
 g.fillStyle=vgrad(0,floor,WINTER[v]);g.fillRect(0,0,W,H);
 for(let k=0;k<70;k++){const x=wrap(hash(k,51)*900-dist*.02,W),y=hash(k,52)*floor*.8;g.globalAlpha=.5+.5*Math.sin(t*2.5+k);if(k%13===0)star(x,y,4,'#fff6c0');else circle(x,y,k%5?1:1.8,'#fff')}g.globalAlpha=1;
 const mx=W-72,my=top0+132;glow(mx,my,100,'#dfe9ff',.55);circle(mx,my,30,'#f4f8ff');circle(mx-8,my-6,7,'#dbe5f7');circle(mx+10,my+8,5,'#dbe5f7');
 fireworks(floor);
 const sp=(t+9)%13;if(sp<8)sleigh(-160+sp/8*(W+320),top0+200+Math.sin(sp*1.7)*16);
 ridge(floor,dist*.09,100,90,140,'#3f5694',true,true);ridge(floor,dist*.18,56,56,104,'#6f86bd',false);
 let off=dist*.3,k0=Math.floor(off/96);
 for(let j=-2;j<W/96+2;j++){const k=j+k0,x=j*96-wrap(off,96);if(k&1)house(x+14,floor-18,56+hash(k,53)*14,40+hash(k,54)*24,['#8d3b52','#3c5f8f','#7a5537','#4f7a64'][wrap(k>>1,4)]);else fir(x+40,floor-14,.8+hash(k,55)*.45,true)}
 rr(-10,floor-24,W+20,34,12,'#dfeaff');
 off=dist*.62;k0=Math.floor(off/150);
 for(let j=-1;j<W/150+2;j++){const k=j+k0,x=j*150-wrap(off,150)+hash(k,56)*50;if(wrap(k,3)===0)snowman(x+40,floor,.82);else fir(x+40,floor,.55+hash(k,57)*.3,wrap(k,3)===1)}
 for(let x=-wrap(dist*.62,44);x<W+44;x+=44)oval(x+20,floor+2,30,11,'#f4f9ff')};

weather=function(floor){if(!XMAS)return plain.weather(floor);
 for(let i=0;i<70;i++){const x=wrap(i*71-dist*.22+Math.sin(t+i)*14,W),y=wrap(i*43+t*(30+i%28),floor);g.globalAlpha=.55+(i%3)*.2;circle(x,y,1+i%3,'#fff')}g.globalAlpha=1};

function giftBox(x,y,s,col,rib){rr(x-10*s,y-8*s,20*s,18*s,2,col);rr(x-12*s,y-13*s,24*s,7*s,2,col);g.fillStyle=rib;g.fillRect(x-2.5*s,y-13*s,5*s,23*s);oval(x-5*s,y-16*s,5*s,3.4*s,rib,-.4);oval(x+5*s,y-16*s,5*s,3.4*s,rib,.4)}
ground=function(floor){if(!XMAS)return plain.ground(floor);
 g.fillStyle=vgrad(floor,H,['#e9f2ff','#8fa9da']);g.fillRect(0,floor,W,H-floor);
 for(let x=-wrap(dist*.9,120)-60;x<W+120;x+=120){oval(x,floor+46,54,11,'rgba(255,255,255,.65)');oval(x+60,floor+92,62,12,'rgba(255,255,255,.45)')}
 for(let i=Math.floor(dist/120)-1;(i*120-dist)<W+60;i++){const x=i*120-dist+hash(i,61)*50,yy=floor+38+hash(i,62)*Math.max(0,H-floor-58),c=wrap(i,3);
  oval(x,yy+10,18,5,'rgba(70,100,160,.25)');giftBox(x,yy,.8+hash(i,63)*.4,['#d7263d','#2a9d63','#4a6fd8'][c],['#ffd23f','#ff6f7f','#ffffff'][c])}
 g.fillStyle='#fff';g.fillRect(0,floor,W,12);for(let x=-wrap(dist,26);x<W+26;x+=26)circle(x+13,floor+11,10,'#fff');
 g.fillStyle=INK;g.fillRect(0,floor-1,W,2)};

groundBack=function(floor,shadow){if(!XMAS)return plain.groundBack(floor,shadow);const B=BIOMES[stage],c=B.top;B.top='#f4f9ff';plain.groundBack(floor,shadow);B.top=c};

// direkler: baston şeker; başlıklar: karlı hediye kapağı (çarpışma alanı aynı)
pillar=function(x,a,b){if(!XMAS)return plain.pillar(x,a,b);const h=b-a,L=x+10;if(h<=0)return;solid(L,a,44,h,'#e9eef7');
 g.fillStyle='#fdfdff';g.fillRect(L,a,44,h);g.save();g.beginPath();g.rect(L,a,44,h);g.clip();
 for(let y1=a-44;y1<b;y1+=40){g.beginPath();g.moveTo(L,y1+22);g.lineTo(L+44,y1);g.lineTo(L+44,y1+17);g.lineTo(L,y1+39);g.closePath();g.fillStyle='#e02c42';g.fill();
  g.beginPath();g.moveTo(L,y1+44);g.lineTo(L+44,y1+22);g.lineTo(L+44,y1+25);g.lineTo(L,y1+47);g.fillStyle='#2a9d63';g.fill()}
 g.restore();g.fillStyle=hgrad(L,L+44,['rgba(0,0,0,.18)','rgba(255,255,255,.45)','rgba(255,255,255,0)','rgba(0,0,0,.3)']);g.fillRect(L,a,44,h);
 g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(L,a);g.lineTo(L,b);g.moveTo(L+44,a);g.lineTo(L+44,b);g.stroke()};
cap=function(x,y1,top){if(!XMAS)return plain.cap(x,y1,top);solid(x,y1,64,22,'#c4182f',.24);
 rpath(x,y1,64,22,8);g.fillStyle=vgrad(y1,y1+22,['#f0445a','#a80f28']);g.fill();ink(2.2);
 g.fillStyle='#ffd23f';g.fillRect(x+27,y1+1,10,20);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+6,y1+4,18,4);
 if(top){for(let k=0;k<6;k++){const ix=x+4+k*11;tri(ix,y1+21,8,-(7+(k%3)*5),'#eaf6ff')}rr(x+2,y1+17,60,7,3.5,'#fff')}
 else{rr(x+1,y1-5,62,10,5,'#fff');circle(x+13,y1-4,6,'#fff');circle(x+51,y1-4,7,'#fff');
  oval(x+25,y1-7,9,4.5,'#2a9d63',-.45);oval(x+39,y1-7,9,4.5,'#2a9d63',.45);for(const[dx,dy]of[[29,-6],[35,-6],[32,-10]])circle(x+dx,y1+dy,3,'#e02c42')}};

drawFish=function(x,y,s){plain.drawFish(x,y,s);if(XMAS&&s>.8)santaHat(x+5*s,y-7*s,10*s,.25)};

// sıra önemli: şapkanın kenarlığı → kedi → şapka; böylece ikisi tek çıkartma gibi görünür
drawCat=function(id,x,y0,m,boost){const img=imgs[id];
 let hat=null;
 if(XMAS&&img&&img.complete&&img.naturalWidth&&hatImg.complete&&hatImg.naturalWidth){
  if(id==='dansci'){const h=m*1.22,w=h*GIF.w/GIF.h,p=DHEAD[Math.floor(performance.now()%GIF.ms/GIF.ms*GIF.n)];hat=[(p[0]-.5)*w,(p[1]-.44)*h,w*.46,-.12]}
  else if(HATS[id]){const[fx,fy,fw,a]=HATS[id],st=sticker(img),w=st.w*m,h=st.h*m;hat=[(fx-.5)*w,(fy-.5)*h,fw*w,a]}}
 if(!hat)return plain.drawCat(id,x,y0,m,boost);
 g.save();g.translate(x,y0);hatPart(ringOfHat(),HATPIC.pad,...hat);g.restore();
 plain.drawCat(id,x,y0,m,boost);
 g.save();g.translate(x,y0);hatPart(hatImg,0,...hat);g.restore()};

setBiome=function(){const before=msg;plain.setBiome();if(XMAS&&msg!==before&&msg===BIOMES[stage].n+'!')msg=WINTER_NAMES[stage%3]+'!'};
draw=function(){plain.draw();if(XMAS&&(state==='menu'||state==='ready'))garland(top0-6)};
menu=function(){plain.menu();if(!XMAS)return;const logo=ui.querySelector('.logo');if(logo)logo.insertAdjacentHTML('afterend',`<div class="nybanner">🎄 MUTLU YILLAR ${newYearNo()} 🎄</div>`)};

// yönetici: tarihi beklemeden temayı görmek için
function toggleXmasPreview(){try{localStorage.setItem('xmasPreview',xmasForced()?'0':'1')}catch(e){}checkXmas();syncIcon()}

{const s=document.createElement('style');s.textContent='.nybanner{flex:none;color:#fff;font:700 17px Fredoka,sans-serif;background:linear-gradient(#f0445a,#a80f28);border:3px solid #2b1d44;border-radius:14px;padding:2px 14px;box-shadow:0 4px 0 rgba(43,29,68,.4)}body.xmas .logo{margin-top:14px}';document.head.appendChild(s)}
checkXmas();menu();
setInterval(()=>{checkXmas();
 // doğrulanamadıysa sık, doğrulandıysa arada bir yeniden sor
 if(performance.now()-asked>(clock?3e5:15e3))syncClock()},1000);
setInterval(syncIcon,5000);
setTimeout(syncIcon,1500);
syncClock();
window.addEventListener('online',syncClock);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkXmas();syncClock()}});
