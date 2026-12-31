// Tüm çizimler: kediler, jetpack'ler, haritalar, direkler, efektler.
// Ortak durum (g, W, H, t, dist, y, vy, tilt...) index.html içinde tanımlıdır.
const TAU=Math.PI*2;
const FONT='Fredoka,-apple-system,"Arial Rounded MT Bold",sans-serif';
const INK='#2b1d44';

// ---------- temel şekiller ----------
function rpath(x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function rr(x,y,w,h,r,f){rpath(x,y,w,h,r);g.fillStyle=f;g.fill()}
function circle(x,y,r,f){g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fillStyle=f;g.fill()}
function oval(x,y,rx,ry,f,a=0){g.beginPath();g.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),a,0,TAU);g.fillStyle=f;g.fill()}
function ink(w=2){g.lineWidth=w;g.strokeStyle=INK;g.lineJoin='round';g.stroke()}
function vgrad(y0,y1,stops){const s=g.createLinearGradient(0,y0,0,y1);stops.forEach((c,i)=>s.addColorStop(i/(stops.length-1),c));return s}
function hgrad(x0,x1,stops){const s=g.createLinearGradient(x0,0,x1,0);stops.forEach((c,i)=>s.addColorStop(i/(stops.length-1),c));return s}
function glow(x,y,r,color,a=1){const s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,color);s.addColorStop(1,'rgba(255,255,255,0)');const o=g.globalAlpha;g.globalAlpha=o*a;g.fillStyle=s;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=o}
function tri(x,y,w,h,f){g.beginPath();g.moveTo(x,y);g.lineTo(x+w/2,y-h);g.lineTo(x+w,y);g.closePath();g.fillStyle=f;g.fill()}
function txt(s,x,y,px,f='#fff',al='center'){g.font=`700 ${px}px ${FONT}`;g.textAlign=al;g.textBaseline='middle';
 g.lineJoin='round';g.lineWidth=Math.max(3,px/5.5);g.strokeStyle=INK;g.strokeText(s,x,y+px*.04);g.strokeText(s,x,y);g.fillStyle=f;g.fillText(s,x,y)}
const hash=(n,m)=>((Math.sin(n*127.1+m*311.7)*43758.5453)%1+1)%1;
const wrap=(v,span)=>((v%span)+span)%span;

// ---------- balık ve güçler ----------
function drawFish(x,y,s){g.save();g.translate(x,y);g.scale(s,s);
 const w=Math.sin(t*9+x*.05)*2.5;
 g.beginPath();g.moveTo(5,0);g.quadraticCurveTo(11,-3,15,-8+w);g.quadraticCurveTo(13,0,15,8+w);g.quadraticCurveTo(11,3,5,0);g.fillStyle='#ff7a2f';g.fill();ink(1.6);
 g.beginPath();g.ellipse(-2,0,11,7.5,0,0,TAU);g.fillStyle=vgrad(-8,8,['#ffd27a','#ff9f2e','#f0701c']);g.fill();ink(1.6);
 g.beginPath();g.moveTo(-3,-7);g.quadraticCurveTo(2,-12,6,-5);g.fillStyle='#ff7a2f';g.fill();
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.3;g.beginPath();g.arc(-1,0,5,-1,1);g.stroke();
 circle(-7,-2,2.6,'#fff');circle(-7.4,-2,1.5,INK);g.restore()}
const ICONS={shield:'🛡️',magnet:'🧲',slow:'⏳',ghost:'👻',mini:'🐭',revive:'❤️',team:'🤝'};
const ICOL={shield:'#59d7ff',magnet:'#ff6b6b',slow:'#b08bff',ghost:'#c7f0ff',mini:'#ffd166',revive:'#ff7ab8',team:'#7dffa8'};
function drawItem(type,x,y,s=1){
 if(type==='fish'){glow(x,y,26*s,'#ffe9a8',.8);drawFish(x,y,1.2*s);return}
 const p=1+Math.sin(t*6)*.06;glow(x,y,36*s*p,ICOL[type],.9);
 circle(x,y,18*s*p,'#fff');g.lineWidth=3*s;g.strokeStyle=ICOL[type];g.beginPath();g.arc(x,y,18*s*p,0,TAU);g.stroke();
 g.strokeStyle=INK;g.lineWidth=2*s;g.beginPath();g.arc(x,y,20*s*p,0,TAU);g.stroke();
 g.strokeStyle='#fff';g.lineWidth=2.5*s;for(let i=0;i<2;i++){g.beginPath();g.arc(x,y,24*s*p,t*3+i*Math.PI,t*3+i*Math.PI+.9);g.stroke()}
 g.font=`${20*s}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText(ICONS[type],x,y+1)}

// ---------- jetpack ----------
// Her kedi için ayrı yerleşim. tank = [x, y, açı, boy]; x,y kedi resminin merkezine göre (genişlik/yükseklik oranı)
const JETS={
 tekir:{col:['#e63946','#ffd23f'],tanks:[[-.20,-.10,.55,.52],[.30,-.06,.30,.46]]},
 bagiran:{col:['#457b9d','#f1faee'],tanks:[[-.14,-.20,-.42,.50],[.46,.08,.28,.52]]},
 duman:{col:['#6c757d','#ff9f1c'],tanks:[[-.43,.04,-.20,.58],[.43,.04,.20,.58]]},
 saskin:{col:['#2a9d8f','#e9c46a'],tanks:[[-.34,-.08,-.38,.56],[.45,-.06,.22,.54]]},
 havali:{col:['#222831','#00d1ff'],tanks:[[-.40,.14,-.20,.56],[.40,.14,.20,.56]]},
 hippi:{col:['#9b5de5','#f15bb5'],tanks:[[-.30,.04,-.24,.50],[.22,-.02,.22,.50]]},
 noel:{col:['#c1121f','#2b9348'],tanks:[[-.38,.16,-.30,.54],[.43,.04,.28,.54]]},
 pamuk:{col:['#ff8fab','#a2d2ff'],tanks:[[-.40,-.10,-.55,.52],[.20,-.33,.22,.50]]},
 kartopu:{col:['#d7263d','#2a9d63'],tanks:[[-.30,.10,-.22,.46],[.30,.09,.22,.46]]},
 dansci:{col:['#ffc93c','#7b2ff7'],tanks:[[-.30,.10,-.22,.52],[.31,.05,.22,.52]]},
 ekmek:{col:['#c9772f','#fff0cf'],tanks:[[-.47,.10,-.20,.56],[.47,.10,.20,.56]]}};
function tank(len,col,boost,ph){const L=len,R=L*.2,fl=L*(boost?.8:.42)*(1+Math.sin(t*38+ph)*.14);
 glow(0,L*.62+fl*.25,L*(boost?.55:.38),'#ffb21a',.75);
 const flame=(wd,l,c)=>{g.beginPath();g.moveTo(-wd,L*.56);g.quadraticCurveTo(-wd*1.2,L*.56+l*.45,0,L*.56+l);g.quadraticCurveTo(wd*1.2,L*.56+l*.45,wd,L*.56);g.fillStyle=c;g.fill()};
 flame(R*.8,fl,'#ff6a00');flame(R*.5,fl*.65,'#ffd60a');flame(R*.22,fl*.35,'#fff');
 const lw=Math.max(1.2,L*.04);
 g.beginPath();g.moveTo(-R*.55,L*.42);g.lineTo(-R*.82,L*.58);g.lineTo(R*.82,L*.58);g.lineTo(R*.55,L*.42);g.closePath();g.fillStyle=hgrad(-R,R,['#9aa0b8','#4a4f66']);g.fill();ink(lw);
 g.beginPath();g.moveTo(-R,L*.44);g.lineTo(-R,-L*.26);g.quadraticCurveTo(-R*.85,-L*.54,0,-L*.58);g.quadraticCurveTo(R*.85,-L*.54,R,-L*.26);g.lineTo(R,L*.44);g.closePath();g.fillStyle=col[0];g.fill();
 g.fillStyle=col[1];g.fillRect(-R,-L*.2,R*2,L*.11);g.fillRect(-R,L*.24,R*2,L*.11);
 g.fillStyle=hgrad(-R,R,['rgba(255,255,255,.5)','rgba(255,255,255,0)','rgba(0,0,0,.35)']);g.fill();ink(lw)}

// ---------- kediler ----------
const stickers={};
// fotoğraf kedilerine beyaz çıkartma kenarlığı (bir kez hazırlanır)
function sticker(img){const key=img.src;if(stickers[key])return stickers[key];
 const max=300,q=max/Math.max(img.naturalWidth,img.naturalHeight),w=Math.round(img.naturalWidth*q),h=Math.round(img.naturalHeight*q),pad=14;
 const mk=()=>{const c=document.createElement('canvas');c.width=w+pad*2;c.height=h+pad*2;return c};
 const ring=(src,r)=>{const c=mk(),x=c.getContext('2d');for(let i=0;i<20;i++){const a=i/20*TAU;x.drawImage(src,pad+Math.cos(a)*r,pad+Math.sin(a)*r,w,h)}return c};
 const fill=(c,color)=>{const x=c.getContext('2d');x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,c.width,c.height);return c};
 const out=mk(),x=out.getContext('2d');
 x.drawImage(fill(ring(img,11),INK),0,0);x.drawImage(fill(ring(img,7),'#fff'),0,0);x.drawImage(img,pad,pad,w,h);
 return stickers[key]={c:out,w:w/max,h:h/max,cw:out.width/max,ch:out.height/max}}

// GIF'ten hazırlanan hareketli kedi: 67 kare, 10 sütun (yeşil ekran silinmiş, kenarlıklı)
const GIF={cols:10,n:67,w:243,h:260,ms:2230};
// hareketli kediler: kare düzeni, süre, boy (diğer kedilere göre) ve ışık rengi
const ANIM={dansci:{...GIF,scale:1.22,glow:'#c9a2ff',hue:0},
 kartopu:{cols:5,n:15,w:283,h:442,ms:600,scale:1.38,glow:'#bfe6ff',hue:1}};
function drawCat(id,x,y0,m,boost){g.save();g.translate(x,y0);
 const j=JETS[id],anim=ANIM[id],img=imgs[id],ok=img&&img.complete&&img.naturalWidth;
 const st=!anim&&ok?sticker(img):null;
 const h=anim?m*anim.scale:st?st.h*m:m,w=anim?h*anim.w/anim.h:st?st.w*m:m;
 if(anim)glow(0,0,m*(.78+Math.sin(performance.now()/250)*.05),anim.glow,.55);
 for(let i=0;i<j.tanks.length;i++){const[tx,ty,a,s]=j.tanks[i];g.save();g.translate(tx*w,ty*h);g.rotate(a);tank(s*m,j.col,boost,i*2);g.restore()}
 if(anim&&ok){const f=Math.floor(performance.now()%anim.ms/anim.ms*anim.n);   // oyun dursa da dans etmeye devam eder
  g.drawImage(img,f%anim.cols*anim.w,Math.floor(f/anim.cols)*anim.h,anim.w,anim.h,-w/2,-h/2,w,h);
  const A=g.globalAlpha;for(let i=0;i<3;i++){const a=t*2.2+i*TAU/3;g.globalAlpha=A*(.5+.5*Math.abs(Math.sin(a)));star(Math.cos(a)*w*.66,Math.sin(a)*h*.24,m*.055,anim.hue?['#fff','#ffd23f','#9fdcff'][i]:`hsl(${(t*40+i*120)%360},100%,75%)`)}g.globalAlpha=A}
 else if(st)g.drawImage(st.c,-st.cw*m/2,-st.ch*m/2,st.cw*m,st.ch*m);else circle(0,0,m*.35,'#aaa');
 g.restore()}
function star(x,y,r,f){g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rad=i%2?r*.42:r;g.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad)}g.closePath();g.fillStyle=f;g.fill()}

// ---------- haritalar ----------
const BIOMES=[
 {n:'ŞEHİR',sky:['#3d8bf2','#7fc4ff','#d9f1ff'],gr:'#c96f4a',top:'#7ed957',dk:'#a9583a',far:'#8fbfe0',mid:'#63a9a8',post:'#e3b176',ln:'#b07c3f',cap:'#8e54c7'},
 {n:'ORMAN',sky:['#3fb9a8','#93dfc0','#eefbd8'],gr:'#7a5232',top:'#59b045',dk:'#5c3b22',far:'#7cc39a',mid:'#3d8a5b',post:'#a06a3c',ln:'#70461f',cap:'#43a047'},
 {n:'ÇÖL',sky:['#7b4bb7','#ff7e5f','#ffd58a'],gr:'#d9994a',top:'#f6c56b',dk:'#bd7a35',far:'#c96a63',mid:'#d98a4a',post:'#55a862',ln:'#34763f',cap:'#e0526a'},
 {n:'KAR',sky:['#28457f','#6f93d6','#e9f3ff'],gr:'#b7cdea',top:'#ffffff',dk:'#96b0d8',far:'#8fa9d6',mid:'#4f769e',post:'#a9e4f8',ln:'#5fb3da',cap:'#eaf8ff'},
 {n:'UZAY',sky:['#070722','#24135a','#5a2a7a'],gr:'#5c5478',top:'#9a8fbc',dk:'#423c5c',far:'#322660',mid:'#43346f',post:'#7a89ad',ln:'#46506e',cap:'#ff4f9e'}];

function cloud(x,y,s,a){g.globalAlpha=a;g.beginPath();g.arc(x,y,18*s,Math.PI*.5,Math.PI*1.5);g.arc(x+18*s,y-14*s,19*s,Math.PI,Math.PI*1.85);g.arc(x+42*s,y-8*s,17*s,Math.PI*1.3,TAU);g.arc(x+54*s,y+4*s,14*s,Math.PI*1.5,Math.PI*.5);g.closePath();g.fillStyle=vgrad(y-34*s,y+18*s,['#ffffff','#dcecff']);g.fill();g.globalAlpha=1}
function ridge(floor,off,base,amp,step,col,sharp,snow){const k0=Math.floor(off/step),pts=[];
 for(let i=-1;i<W/step+3;i++){const k=i+k0;pts.push([i*step-wrap(off,step),floor-base-hash(k,sharp?3:7)*amp,k])}
 g.beginPath();g.moveTo(pts[0][0],floor);
 pts.forEach((p,i)=>{if(!i){g.lineTo(p[0],p[1]);return}const q=pts[i-1];
  if(sharp){g.lineTo((p[0]+q[0])/2,Math.min(p[1],q[1])-amp*.45*hash(p[2],9)-10);g.lineTo(p[0],p[1])}else g.bezierCurveTo(q[0]+step*.5,q[1],p[0]-step*.5,p[1],p[0],p[1])});
 g.lineTo(pts[pts.length-1][0],floor);g.closePath();g.fillStyle=col;g.fill();
 if(snow)for(let i=1;i<pts.length;i++){const p=pts[i],q=pts[i-1],mx=(p[0]+q[0])/2,my=Math.min(p[1],q[1])-amp*.45*hash(p[2],9)-10;
  g.beginPath();g.moveTo(mx,my);g.lineTo(mx+(p[0]-mx)*.34,my+(p[1]-my)*.34);g.lineTo(mx+3,my+11);g.lineTo(mx-(mx-q[0])*.34,my+(q[1]-my)*.34);g.closePath();g.fillStyle='#fff';g.fill()}}

function scenery(i,floor){const B=BIOMES[i];
 g.fillStyle=vgrad(0,floor,B.sky);g.fillRect(0,0,W,H);
 const sx=W-76,sy=top0+128;
 if(i===0){glow(sx,sy,100,'#fff3b0',.9);circle(sx,sy,30,'#ffe25c');circle(sx-7,sy-7,19,'#fff08f')}
 if(i===1){glow(sx,sy,130,'#ffffd0',.95);circle(sx,sy,26,'#fffbd6');
  g.save();g.globalAlpha=.12;g.fillStyle='#fff';for(let k=0;k<4;k++){const a=1.9+k*.28+Math.sin(t*.4+k)*.03;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a)*H,sy+Math.sin(a)*H);g.lineTo(sx+Math.cos(a+.1)*H,sy+Math.sin(a+.1)*H);g.fill()}g.restore()}
 if(i===2){const by=floor-190;glow(W*.62,by,170,'#ffd27a',.9);circle(W*.62,by,62,vgrad(by-62,by+62,['#fff0a8','#ff8a5c']));g.fillStyle=B.sky[1];for(let k=0;k<4;k++)g.fillRect(W*.62-66,by+14+k*13,132,2+k)}
 if(i===3){for(let k=0;k<3;k++){g.beginPath();for(let x=0;x<=W+20;x+=20)g.lineTo(x,top0+90+k*34+Math.sin(x*.016+t*.7+k*2)*24);for(let x=W+20;x>=-20;x-=20)g.lineTo(x,top0+150+k*34+Math.sin(x*.012+t*.5+k)*30);g.closePath();
   g.fillStyle=vgrad(top0+70+k*34,top0+180+k*34,[['rgba(110,255,190,0)','rgba(110,255,190,.34)','rgba(110,255,190,0)'],['rgba(150,180,255,0)','rgba(150,180,255,.3)','rgba(150,180,255,0)'],['rgba(220,140,255,0)','rgba(220,140,255,.22)','rgba(220,140,255,0)']][k]);g.fill()}
  circle(sx,sy,24,'#f4f8ff');circle(sx+9,sy-6,21,'rgba(120,150,215,.85)')}
 if(i===4){for(let k=0;k<4;k++)glow(wrap(k*170-dist*.03,W+240)-120,100+hash(k,4)*floor*.6,120,['#a54bff','#ff4fa0','#3a8bff','#38d6c8'][k],.28);
  for(let k=0;k<80;k++){const x=wrap(hash(k,1)*900-dist*(k%3?.02:.06),W),y=hash(k,2)*floor,tw=.6+.4*Math.sin(t*3+k);g.globalAlpha=tw;if(k%11===0)star(x,y,4.5,'#fff6c0');else circle(x,y,k%4?1:1.7,'#fff')}g.globalAlpha=1;
  const px=wrap(W*.78-dist*.05+80,W+200)-100,py=top0+170;glow(px,py,78,'#ffb26b',.5);circle(px,py,36,vgrad(py-36,py+36,['#ffc08a','#e8633f']));oval(px-9,py-9,9,6,'rgba(255,255,255,.3)',-.6);
  g.strokeStyle='#ffe0a8';g.lineWidth=5;g.beginPath();g.ellipse(px,py,62,13,-.3,-.25,Math.PI+.25);g.stroke();
  const mx=wrap(W*.2-dist*.08,W+120)-60;circle(mx,floor*.46,17,'#7ad7ff');circle(mx-5,floor*.46-4,5,'#b8ecff')}
 if(i<2)for(let k=0;k<6;k++){const x=wrap(k*170-dist*(.08+hash(k,5)*.1),W+220)-110;cloud(x,top0+70+hash(k,6)*floor*.38,.6+hash(k,8)*.6,.5+hash(k,2)*.4)}
 if(i===2)for(let k=0;k<4;k++){const x=wrap(k*220-dist*.07,W+220)-110;g.globalAlpha=.45;rr(x,top0+60+k*44,90+k*12,9,5,'#ffd9c0');g.globalAlpha=1}

 if(i===0){// uzak silüet + pencereli binalar + çalılar
  let off=dist*.14,k0=Math.floor(off/46);
  for(let j=-1;j<W/46+2;j++){const k=j+k0,x=j*46-wrap(off,46),h=110+hash(k,11)*120;rr(x,floor-h,40,h,3,B.far);if(k%3===0){g.fillStyle=B.far;g.fillRect(x+18,floor-h-16,3,16)}}
  off=dist*.32;k0=Math.floor(off/74);
  for(let j=-1;j<W/74+2;j++){const k=j+k0,x=j*74-wrap(off,74),h=58+hash(k,13)*86,col=['#63a9a8','#7895c4','#8f86bd','#5f9fc0'][wrap(k,4)];
   solid(x,floor-h,60,h,col,.12);rr(x,floor-h,60,h+10,5,col);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+4,floor-h+4,7,h);rr(x-2,floor-h-5,64,8,4,'rgba(0,0,0,.22)');
   for(let row=0;row<Math.floor((h-24)/22);row++)for(let c=0;c<2;c++)rr(x+13+c*23,floor-h+12+row*22,12,13,2,hash(k*7+row,c)>.72?'#ffe98a':'#dff3ff')}
  off=dist*.6;k0=Math.floor(off/58);
  for(let j=-1;j<W/58+2;j++){const k=j+k0,x=j*58-wrap(off,58),r=14+hash(k,17)*10;circle(x+10,floor-4,r,'#46a85a');circle(x+32,floor,r*1.15,'#57bd66');circle(x+28,floor-r*.5,r*.4,'#72d47a')}}
 if(i===1){ridge(floor,dist*.1,110,70,130,B.far,false);ridge(floor,dist*.2,60,55,96,'#57a878',false);
  const off=dist*.4,k0=Math.floor(off/62);
  for(let j=-2;j<W/62+2;j++){const k=j+k0,x=j*62-wrap(off,62),h=80+hash(k,19)*80;g.fillStyle='#6b4327';g.fillRect(x+27,floor-22,11,22);
   for(let n=0;n<3;n++){const wy=floor-16-n*h*.24,ww=70-n*13;tri(x+32-ww/2,wy,ww,h*.5,B.mid);tri(x+32-ww/2,wy,ww/2,h*.5,'rgba(255,255,255,.1)')}}
  for(let k=0;k<16;k++){const x=wrap(hash(k,21)*700-dist*.5,W),y=floor-30-hash(k,22)*220+Math.sin(t*2+k)*10,a=.5+.5*Math.sin(t*4+k*3);glow(x,y,9,'#fff59a',a)}}
 if(i===2){ridge(floor,dist*.1,70,120,150,B.far,false);
  const off=dist*.16,k0=Math.floor(off/230);
  for(let j=-1;j<W/230+2;j++){const k=j+k0,x=j*230-wrap(off,230),h=90+hash(k,23)*70;g.beginPath();g.moveTo(x+10,floor);g.lineTo(x+34,floor-h);g.lineTo(x+96,floor-h);g.lineTo(x+128,floor);g.closePath();g.fillStyle='#a9505c';g.fill();g.fillStyle='rgba(255,220,180,.2)';g.fillRect(x+34,floor-h,62,9);g.fillRect(x+30,floor-h*.6,72,5)}
  ridge(floor,dist*.34,24,46,120,B.mid,false);
  const o2=dist*.55,q=Math.floor(o2/150);
  for(let j=-1;j<W/150+2;j++){const k=j+q,x=j*150-wrap(o2,150)+hash(k,25)*60,s=.7+hash(k,26)*.5;g.save();g.translate(x,floor);g.scale(s,s);
   rr(-7,-80,14,84,7,'#3f8a55');rr(-24,-58,22,10,5,'#3f8a55');rr(-24,-76,10,26,5,'#3f8a55');rr(2,-46,22,10,5,'#3f8a55');rr(14,-68,10,30,5,'#3f8a55');rr(-3,-76,3,72,2,'rgba(255,255,255,.22)');g.restore()}}
 if(i===3){ridge(floor,dist*.08,90,90,140,B.far,true,true);ridge(floor,dist*.18,40,60,100,'#6c8cbc',true,true);
  const off=dist*.4,k0=Math.floor(off/80);
  for(let j=-2;j<W/80+2;j++){const k=j+k0,x=j*80-wrap(off,80),h=56+hash(k,27)*56;g.fillStyle='#5a4030';g.fillRect(x+27,floor-18,9,18);
   for(let n=0;n<3;n++){const wy=floor-12-n*h*.28,ww=60-n*12;tri(x+32-ww/2,wy,ww,h*.55,B.mid);tri(x+32-ww*.2,wy-h*.33,ww*.4,h*.22,'#fff')}}}
 if(i===4){ridge(floor,dist*.14,50,100,120,B.far,true);ridge(floor,dist*.34,16,44,90,B.mid,false);
  const off=dist*.34,k0=Math.floor(off/90);for(let j=-1;j<W/90+2;j++){const k=j+k0,x=j*90-wrap(off,90)+40;oval(x,floor-10-hash(k,29)*20,12+hash(k,30)*10,4,'rgba(0,0,0,.25)')}}
 // ufukta yumuşak pus
 g.fillStyle=vgrad(floor-90,floor,['rgba(255,255,255,0)',i===4?'rgba(150,90,200,.22)':'rgba(255,255,255,.3)']);g.fillRect(0,floor-90,W,90)}

function weather(floor){
 if(stage===3)for(let i=0;i<55;i++){const x=wrap(i*71-dist*.2+Math.sin(t+i)*12,W),y=wrap(i*43+t*(28+i%24),floor);g.globalAlpha=.5+(i%3)*.25;circle(x,y,i%3+1,'#fff')}
 if(stage===1)for(let i=0;i<9;i++){const x=wrap(i*97-dist*.7+Math.sin(t*2+i)*20,W+40)-20,y=wrap(i*67+t*(24+i*3),floor);g.globalAlpha=.85;oval(x,y,6,2.8,['#a6d94a','#d9c34a','#6fbf4a'][i%3],Math.sin(t*3+i)*1.4)}
 g.globalAlpha=1}

// ---------- zemin ----------
function drawBone(x,y,a){g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=.35;rr(-12,-3,24,6,3,'#fff6e0');for(const sx of[-12,12]){circle(sx,-3.5,4,'#fff6e0');circle(sx,3.5,4,'#fff6e0')}g.restore()}
function ground(floor){const B=BIOMES[stage];
 g.fillStyle=vgrad(floor,H,[B.gr,B.dk]);g.fillRect(0,floor,W,H-floor);
 for(let row=0;floor+28+row*24<H;row++){const off=wrap(dist+row*23,54);for(let x=-off;x<W;x+=54){rr(x,floor+28+row*24,34,9,4,'rgba(0,0,0,.16)');rr(x+3,floor+28+row*24,26,2.5,2,'rgba(255,255,255,.14)')}}
 // toprakta çakıl ve fosiller (yerle birlikte kayar)
 for(let i=Math.floor(dist/90)-1;(i*90-dist)<W+60;i++){const x=i*90-dist+hash(i,3)*50,yy=floor+34+hash(i,7)*Math.max(0,H-floor-60),r=hash(i,11);
  if(r<.45){oval(x,yy,9+r*14,6+r*7,'rgba(0,0,0,.24)');oval(x-2,yy-2,5+r*8,2+r*3,'rgba(255,255,255,.2)')}
  else if(r<.62)drawBone(x,yy,hash(i,13)*1.2-.6)}
 g.fillStyle=B.top;g.fillRect(0,floor,W,13);
 for(let x=-wrap(dist,22);x<W+22;x+=22){circle(x+11,floor+12,8,B.top)}
 g.fillStyle='rgba(255,255,255,.4)';g.fillRect(0,floor+2,W,3);g.fillStyle=INK;g.fillRect(0,floor-1,W,2)}

// ---------- 3D görünüm ----------
const vp=()=>({x:W*.5,y:H*.38+(y-H*.38)*.45});
function face(pts,col,shade){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=col;g.fill();g.fillStyle=shade;g.fill();g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;g.stroke()}
function solid(x,a,w,h,col,depth=.2){if(!tilt)return;const v=vp(),k=1-depth*tilt,P=(px,py)=>[v.x+(px-v.x)*k,v.y+(py-v.y)*k],b=a+h,r=x+w;
 if(v.y<a)face([[x,a],[r,a],P(r,a),P(x,a)],col,'rgba(255,255,255,.3)');
 if(v.y>b)face([[x,b],[r,b],P(r,b),P(x,b)],col,'rgba(0,0,0,.4)');
 if(v.x<x)face([[x,a],P(x,a),P(x,b),[x,b]],col,'rgba(0,0,0,.28)');
 if(v.x>r)face([[r,a],P(r,a),P(r,b),[r,b]],col,'rgba(0,0,0,.28)')}
function groundBack(floor,showShadow){if(!tilt)return;const B=BIOMES[stage],v=vp(),k=1-.3*tilt,back=v.y+(floor-v.y)*k,X=(x,f)=>v.x+(x-v.x)*f;
 g.fillStyle=B.top;g.fillRect(0,back,W,floor-back);
 g.fillStyle='rgba(0,0,0,.14)';for(let x=-(dist%80)-240;x<W+240;x+=80){g.beginPath();g.moveTo(x,floor);g.lineTo(x+40,floor);g.lineTo(X(x+40,k),back);g.lineTo(X(x,k),back);g.fill()}
 if(showShadow){const up=Math.max(0,Math.min(1,(floor-y)/500));oval(W*.28,(back+floor)/2,30-up*14,9-up*4,`rgba(0,0,0,${.35*tilt*(1-up*.6)})`)}}

// ---------- direkler (çarpışma alanı: gövde x+10..x+54, başlık x..x+64, 22 yüksek) ----------
function pillar(x,a,b){const B=BIOMES[stage],h=b-a;if(h<=0)return;solid(x+10,a,44,h,B.post);
 const L=x+10;g.fillStyle=B.post;g.fillRect(L,a,44,h);
 g.save();g.beginPath();g.rect(L,a,44,h);g.clip();g.strokeStyle=B.ln;g.lineWidth=2;
 if(stage===0){for(let y1=a+6;y1<b;y1+=8){g.beginPath();g.moveTo(L,y1);g.quadraticCurveTo(L+22,y1+6,L+44,y1+3);g.stroke()}}
 else if(stage===1){for(let k=0;k<4;k++){g.beginPath();for(let y1=a;y1<=b+20;y1+=20)g.lineTo(L+6+k*11+Math.sin(y1*.09+k)*2.5,y1);g.stroke()}for(let y1=a+40;y1<b-12;y1+=90){oval(L+22,y1,7,10,B.ln);oval(L+22,y1,3,5,'#c89060')}}
 else if(stage===2){for(let k=1;k<4;k++){g.beginPath();g.moveTo(L+k*11,a);g.lineTo(L+k*11,b);g.stroke()}g.strokeStyle='#f3ffd8';g.lineWidth=1.4;for(let y1=a+10;y1<b;y1+=18)for(let k=1;k<4;k++){g.beginPath();g.moveTo(L+k*11-3,y1-3);g.lineTo(L+k*11+3,y1+1);g.moveTo(L+k*11+3,y1-3);g.lineTo(L+k*11-3,y1+1);g.stroke()}}
 else if(stage===3){for(let y1=a;y1<b;y1+=38){g.beginPath();g.moveTo(L,y1+24);g.lineTo(L+18,y1+6);g.lineTo(L+44,y1+30);g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(L+4,y1+20);g.lineTo(L+18,y1+8);g.lineTo(L+20,y1+30);g.fill()}}
 else{for(let y1=a+14;y1<b;y1+=34){g.fillStyle=B.ln;g.fillRect(L,y1,44,7);circle(L+12,y1+3.5,2.4,Math.sin(t*5+y1*.1)>0?'#7dffef':'#31607a');circle(L+32,y1+3.5,2.4,Math.sin(t*5+y1*.1+2)>0?'#ff8ad0':'#7a3160')}}
 g.restore();
 g.fillStyle=hgrad(L,L+44,['rgba(0,0,0,.14)','rgba(255,255,255,.38)','rgba(255,255,255,0)','rgba(0,0,0,.34)']);g.fillRect(L,a,44,h);
 g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(L,a);g.lineTo(L,b);g.moveTo(L+44,a);g.lineTo(L+44,b);g.stroke()}
function cap(x,y1,top){const B=BIOMES[stage];solid(x,y1,64,22,B.cap,.24);
 rpath(x,y1,64,22,8);g.fillStyle=B.cap;g.fill();g.fillStyle=vgrad(y1,y1+22,['rgba(255,255,255,.45)','rgba(255,255,255,0)','rgba(0,0,0,.3)']);g.fill();ink(2.2);
 rr(x+7,y1+4,36,4.5,2.5,'rgba(255,255,255,.55)');circle(x+50,y1+6.2,2.2,'rgba(255,255,255,.55)');
 if(stage===3){const e=top?y1+22:y1;g.fillStyle='#f4fcff';if(top)for(let k=0;k<5;k++)tri(x+6+k*11,e-1,9,-(6+hash(k,x|0)*0+(k%2)*5),'#eafaff');else{rr(x+2,y1-5,60,9,5,'#fff');circle(x+16,y1-4,6,'#fff');circle(x+44,y1-5,7,'#fff')}}
 if(stage===1&&!top){oval(x+10,y1-2,8,4,'#66bb6a',-.6);oval(x+54,y1-2,8,4,'#66bb6a',.6)}
 if(stage===4){glow(x+32,y1+11,34,'#ff6fbf',.35)}}
function obstacle(p,floor){pillar(p.x,-10,p.gy-12);cap(p.x,p.gy-22,true);pillar(p.x,p.gy+p.gap+12,floor);cap(p.x,p.gy+p.gap,false)}

// ---------- parçacıklar ----------
function burst(x,y,type,n,color,speed=120){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=speed*(.35+Math.random());
 parts.push({type,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,gy:type==='feather'?140:type==='spark'?260:0,l:.5+Math.random()*.4,max:.9,r:3+Math.random()*4,color,a:Math.random()*TAU,va:(Math.random()-.5)*8})}}
function floatText(x,y,s,color='#fff',px=18){parts.push({type:'text',x,y,vx:0,vy:-46,l:.9,max:.9,s,color,px})}
function ringFx(x,y,color){parts.push({type:'ring',x,y,vx:0,vy:0,l:.45,max:.45,color})}
function smoke(x,y,color){parts.push({type:'puff',x,y:y+Math.random()*6,vx:-90-Math.random()*50,vy:30+Math.random()*40,l:.42,max:.42,r:3+Math.random()*3,color})}
// toplanan balık kediye doğru uçar (mıknatıs etkisi burada görünür)
function flyFish(x,y){parts.push({type:'fly',x,y,vx:0,vy:0,l:.32,max:.32})}
function fxUpdate(dt){shake=Math.max(0,shake-dt*3.2);pop=Math.max(0,pop-dt*4);
 for(const p of parts){p.l-=dt;if(p.type==='fly'){const k=Math.min(1,dt/Math.max(p.l+dt,.01));p.x+=(W*.28-p.x)*k;p.y+=(y-p.y)*k;continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.gy)p.vy+=p.gy*dt;if(p.va)p.a+=p.va*dt}
 parts=parts.filter(p=>p.l>0);if(parts.length>260)parts.splice(0,parts.length-260)}
function drawParts(){for(const p of parts){const k=Math.max(0,p.l/p.max);g.globalAlpha=Math.min(1,k*1.6);
  if(p.type==='puff')circle(p.x,p.y,p.r*(2-k),p.color||'#fff');
  else if(p.type==='spark')star(p.x,p.y,p.r*1.5*k+1,p.color);
  else if(p.type==='feather')oval(p.x,p.y,p.r*1.6,p.r*.6,p.color,p.a);
  else if(p.type==='text')txt(p.s,p.x,p.y,p.px,p.color);
  else if(p.type==='ring'){g.strokeStyle=p.color;g.lineWidth=6*k+1;g.beginPath();g.arc(p.x,p.y,18+(1-k)*55,0,TAU);g.stroke()}
  else if(p.type==='fly'){glow(p.x,p.y,18,'#ffe9a8',.8);drawFish(p.x,p.y,1)}}
 g.globalAlpha=1}
function bubble(x,y,charges){const r=42+Math.sin(t*5)*1.5;
 const s=g.createRadialGradient(x,y,r*.55,x,y,r);s.addColorStop(0,'rgba(120,230,255,0)');s.addColorStop(1,'rgba(120,230,255,.45)');circle(x,y,r,s);
 g.strokeStyle='#9ef6ff';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();
 if(charges>1){g.strokeStyle='#ffe45c';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r+6,0,TAU);g.stroke()}
 g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3.5;g.lineCap='round';g.beginPath();g.arc(x,y,r-7,3.6,4.4);g.stroke();g.lineCap='butt'}
