// ---------- Yeni yıl gecesi: 4 saat kala geri sayım, tam 00:00'da havai fişek gösterisi ----------
// Zaman noel.js'teki internet saatinden gelir (realNow), telefonun takvimi bir şeyi değiştirmez.
(()=>{
const COUNT=4*36e5,SHOW=10*6e4;   // sayaç süresi ve gösteri süresi
// içinde bulunulan yılbaşı gecesinin 00:00 anı (Türkiye saati): yaklaşan ya da az önce geçen
function midnight(now){const d=new Date(now+TR);return Date.UTC(d.getUTCMonth()===11?d.getUTCFullYear()+1:d.getUTCFullYear(),0,1)-TR}
const left=()=>{const now=realNow();return now===null?null:midnight(now)-now};
let previewUntil=0;
// gösteri sürüyorsa kaçıncı saniyesinde olduğunu verir
function showTime(){if(performance.now()<previewUntil)return 8-(previewUntil-performance.now())/1000+12;
 const l=left();return l!==null&&l<=0&&l>-SHOW?-l/1000:null}

// ---------- havai fişek ----------
const COLORS=['#ffd23f','#ff5470','#5ee0ff','#8cff7a','#c79bff','#ff9a3d','#ffffff'];
const GAP=.33,LIFE=2;
const rnd=(n,k)=>{const x=Math.sin(n*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
function paint(c,w,top,height,time){const n=Math.floor(time/GAP);
 for(let j=Math.max(0,n-6);j<=n;j++){const age=(time-j*GAP)/LIFE;if(age<0||age>1)continue;
  const x=w*(.1+.8*rnd(j,1)),y=top+height*(.08+.55*rnd(j,2)),col=COLORS[(rnd(j,3)*COLORS.length)|0],size=Math.min(w,460)*(.17+.13*rnd(j,4));
  if(age<.18){const q=age/.18,from=top+height;c.globalAlpha=.9;c.strokeStyle='#ffe9b0';c.lineWidth=2.5;
   c.beginPath();c.moveTo(x,from-(from-y)*q+22);c.lineTo(x,from-(from-y)*q);c.stroke()}
  else{const q=(age-.18)/.82,r=size*(1-Math.pow(1-q,3)),fade=Math.max(0,1-q*q),drop=q*q*36;
   if(q<.16){c.globalAlpha=.55*(1-q/.16);c.fillStyle=col;c.beginPath();c.arc(x,y,size*.45,0,7);c.fill()}
   c.globalAlpha=fade;
   for(let i=0;i<30;i++){const a=i/30*Math.PI*2+rnd(j,5),ring=i%2?1:.62,px=x+Math.cos(a)*r*ring,py=y+Math.sin(a)*r*ring+drop;
    c.strokeStyle=c.fillStyle=i%2?col:'#fff';c.lineWidth=2;c.beginPath();c.moveTo(x+Math.cos(a)*r*ring*.82,y+Math.sin(a)*r*ring*.82+drop*.7);c.lineTo(px,py);c.stroke();
    c.beginPath();c.arc(px,py,i%2?2.7:1.9,0,7);c.fill()}}}
 c.globalAlpha=1}

// oyun sırasında: gökyüzünde, direklerin arkasında
const prevScenery=scenery;
scenery=function(i,floor){prevScenery(i,floor);const s=showTime();if(s!==null&&!ui.classList.contains('on'))paint(g,W,top0,floor-top0,s)};

// menü ekranlarında: düğmelerin üstünde, dokunmayı engellemeyen ayrı bir katman
const fx=document.createElement('canvas');fx.id='nyfx';document.body.appendChild(fx);const fc=fx.getContext('2d');
let drawn=false,boomed=-1,hailed=false;
function frame(){requestAnimationFrame(frame);const s=showTime(),menuUp=ui.classList.contains('on');
 if(s===null||!menuUp){if(drawn){fc.clearRect(0,0,fx.width,fx.height);drawn=false}}
 else{const r=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;
  if(fx.width!==Math.round(w*r)||fx.height!==Math.round(h*r)){fx.width=Math.round(w*r);fx.height=Math.round(h*r)}
  fc.setTransform(r,0,0,r,0,0);fc.clearRect(0,0,w,h);paint(fc,w,0,h,s);drawn=true}
 if(s===null){hailed=false;return}
 // patlama sesleri (ses kapalıysa beep çalmaz)
 const b=Math.floor((s-LIFE*.18)/GAP);
 if(b!==boomed&&!document.hidden){boomed=b;if(b%2===0){beep(150+rnd(b,6)*90,45,.32,'sine',.09);beep(1900+rnd(b,7)*900,600,.18,'triangle',.018)}}
 if(!hailed){hailed=true;if(!menuUp&&!announce){msg='MUTLU YILLAR! 🎆';msgT=4}}}

// ---------- yeni yıl hediyesi: 1 Ocak'ta herkese 2000 balık (her profil yılda bir kez) ----------
const GIFT=2000;
OWN.push('nygift');   // hesapların ve misafirin hediyesi ayrı sayılır
let announce=false;
function giveGift(){const now=realNow();if(now===null)return;   // yalnızca doğrulanmış internet saatiyle
 const d=new Date(now+TR),year=d.getUTCFullYear();if(d.getUTCMonth()!==0||d.getUTCDate()!==1||load('nygift',0)>=year)return;
 save('nygift',year);if(load('nygift',0)!==year)return;   // kaydedilemiyorsa tekrar tekrar verme
 wallet+=GIFT;save('fish',wallet);announce=true;
 if(!ui.classList.contains('on')){msg='+'+GIFT+' 🐟 YENİ YIL HEDİYESİ!';msgT=5}
 else if(ui.classList.contains('main'))menu()}
// pencere, oyunu bölmemek için menü ekranındayken açılır
function showGift(){if(!announce||!ui.classList.contains('on')||panel.style.display==='flex')return;announce=false;
 const box=document.createElement('div');box.id='nygift';
 box.innerHTML=`<div class="card"><h2>🎆 Mutlu yıllar!</h2>Yeni yıl hediyen:<br><b>🐟 ${GIFT} balık</b><br><button class="big">Teşekkürler!</button></div>`;
 box.querySelector('button').onclick=()=>box.remove();document.body.appendChild(box);beep(660,1320,.25,'sine',.1)}
setInterval(()=>{giveGift();showGift()},300);

// ---------- geri sayım: ana ekranda oyunun adının üstünde ----------
const two=v=>String(v).padStart(2,'0');
function countdown(){const l=ui.classList.contains('main')?left():null,logo=ui.querySelector('.logo');let box=ui.querySelector('.nycount');
 if(l===null||l<=0||l>COUNT||!logo){if(box)box.remove();return}
 if(!box){logo.insertAdjacentHTML('beforebegin','<div class="nycount"><small>Yeni yıla</small><b></b></div>');box=ui.querySelector('.nycount')}
 const s=Math.ceil(l/1000),text=two(s/3600|0)+':'+two((s/60|0)%60)+':'+two(s%60),b=box.querySelector('b');
 if(b.textContent!==text){b.textContent=text;box.classList.toggle('last',s<=10)}}
const prevMenu=menu;
menu=function(){prevMenu();countdown()};
setInterval(countdown,200);

// yönetici "Yılbaşı önizle"yi açınca gösteriden kısa bir örnek oynar
const prevToggle=toggleXmasPreview;
toggleXmasPreview=function(){prevToggle();previewUntil=xmasForced()?performance.now()+8000:0};

{const s=document.createElement('style');s.textContent='#nyfx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}'
 +'.nycount{flex:none;display:flex;align-items:center;gap:9px;color:#fff;font-family:Fredoka,sans-serif;background:linear-gradient(#3a1f7a,#1d1147);border:3px solid #2b1d44;border-radius:16px;padding:3px 14px;box-shadow:0 4px 0 rgba(43,29,68,.4)}'
 +'.nycount small{font-size:14px;font-weight:700}.nycount b{font-size:25px;color:#ffd23f;font-variant-numeric:tabular-nums;letter-spacing:1px}'
 +'.nycount.last b{color:#ff6f7f;animation:nytick 1s infinite}@keyframes nytick{from{transform:scale(1.25)}}'
 +'.nycount{margin-top:36px}body.xmas .nycount+.logo{margin-top:0}.nycount~.nybanner{display:none}'
 +'#nygift{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:rgba(20,14,44,.5);padding:16px;font-family:Fredoka,-apple-system,sans-serif;color:var(--ink);text-align:center}'
 +'#nygift .card{min-width:240px}#nygift b{font-size:28px}';document.head.appendChild(s)}
frame();countdown();
})();

// ---------- sınırlı süreli kedi Kartopu: 31 Aralık 2026 23:00 → 2 Ocak 2027 00:00 (Türkiye saati) ----------
// Süre bitince satılmaz; o zamana kadar alanlarda kalır. Yönetici "yılbaşı önizleme" açıkken erken görebilir.
const SALE_FROM=Date.UTC(2026,11,31,23)-TR,SALE_TO=Date.UTC(2027,0,2)-TR;
onSale=id=>{if(id!=='kartopu')return true;const now=realNow();return xmasForced()||(now!==null&&now>=SALE_FROM&&now<SALE_TO)};
let selling=false;
setInterval(()=>{const v=onSale('kartopu');if(v===selling)return;selling=v;
 if(ui.classList.contains('on')&&ui.querySelector('.catcard')){const sc=ui.scrollTop;shop();ui.scrollTop=sc}},500);

// ---------- satış sayacı: ana ekranda sağ üstte ve mağazadaki kartın sağ üstünde ----------
// Kartopu satıştayken, satıştan kalkmasına ne kadar kaldığı görünür (internet saatiyle).
function saleLeft(){const now=realNow();if(now===null||!onSale('kartopu')||now>=SALE_TO)return null;
 const s=Math.ceil((SALE_TO-now)/1000),two=n=>String(n).padStart(2,'0');return two(s/3600|0)+':'+two(s/60%60|0)+':'+two(s%60)}
function saleTimer(){const left=saleLeft(),main=ui.classList.contains('on')&&ui.classList.contains('main'),card=ui.querySelector('.catcard[data-a=cat10]');
 let chip=ui.querySelector('.salechip'),tag=ui.querySelector('.saletime');
 if(left===null||!main){if(chip)chip.remove()}
 else{if(!chip){ui.insertAdjacentHTML('beforeend','<button class="salechip" data-a="shop"><span>🎄 Kartopu</span><b></b><span>kaldı</span></button>');chip=ui.querySelector('.salechip')}
  chip.classList.toggle('low',isAdmin());   // yöneticide mod düğmesinin altında
  const b=chip.querySelector('b');if(b.textContent!==left)b.textContent=left}
 // yöneticide sayaç daha aşağıda olduğu için kutlama yazısı onun altına iner
 const banner=main&&chip&&chip.isConnected&&ui.querySelector('.nybanner');
 if(banner){const c=chip.getBoundingClientRect(),r=banner.getBoundingClientRect();   // çakışıyorsa yazıyı sayacın altına indir
  if(c.left<r.right&&c.top<r.bottom&&r.top<c.bottom)banner.style.marginTop=(parseFloat(banner.style.marginTop)||0)+Math.ceil(c.bottom-r.top)+4+'px'}
 if(left===null||!card){if(tag)tag.remove()}
 else{if(!tag){card.insertAdjacentHTML('beforeend','<span class="saletime"></span>');tag=card.querySelector('.saletime')}
  const v='⏳ '+left;if(tag.textContent!==v)tag.textContent=v}}
const saleMenu=menu;menu=function(){saleMenu();saleTimer()};
const saleShop=shop;shop=function(){saleShop();saleTimer()};
setInterval(saleTimer,250);
saleTimer();
