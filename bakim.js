// Bakım molası: yönetici (ya da depodaki durum.json) açınca herkes bakım ekranına gelir.
// Yönetici komutu gizli anahtarla imzalanır; imzasız komut yok sayılır. Yönetici hesabı bakıma alınmaz.
(()=>{
// ---------- güncelleme notları (her güncellemede en üste eklenir) ----------
const Y='y',I='i',D='d',TAG={y:'YENİ',i:'İYİLEŞTİRME',d:'DÜZELTME'};
const NOTES=[
 ['39','2 Ocak',[[I,'Bakım molası ekranının yazıları ve düğmeleri ana ekranın tarzına getirildi']]],
 ['38','1 Ocak',[[Y,'Bakım molası ekranı'],[Y,'Güncelleme notları (çekiç düğmesi)']]],
 ['35–36','1 Ocak',[[Y,'Kartopu kartında satışın bitmesine kalan süre']]],
 ['34','31 Aralık',[[I,'Yılbaşı teması ve müziği açılışta hemen başlıyor']]],
 ['33','31 Aralık',[[D,'Dansçı kedinin mağazadaki bozuk görüntüsü']]],
 ['32','31 Aralık',[[Y,'Sınırlı süreli yılbaşı kedisi: Kartopu']]],
 ['31','31 Aralık',[[Y,'Yeni yıl hediyesi: herkese 2000 balık']]],
 ['30','31 Aralık',[[Y,'Yeni yıla geri sayım ve havai fişek gösterisi']]],
 ['29','30 Aralık',[[D,'Yılbaşı teması artık takvim değiştirerek açılamıyor']]],
 ['28','30 Aralık',[[I,'Online güvenliği: kurallara uymayan oyuncu odadan atılıyor']]],
 ['27','29 Aralık',[[Y,'Oyunculara isimle hediye gelebiliyor'],[I,'Her oyuncu ismi artık benzersiz']]],
 ['26','29 Aralık',[[Y,'Herkese açık ve özel odalar, sunucu listesi']]],
 ['25','29 Aralık',[[Y,'Bot Server: botlarla takım maçı'],[I,'İnternet yokken Online düğmesi kapalı görünüyor']]],
 ['24','28 Aralık',[[D,'Ölüm sesinin gecikmesi']]],
 ['21','28 Aralık',[[Y,'Yeni kedi: Ekmek']]],
 ['20','28 Aralık',[[Y,'Her gün yenilenen günlük görevler']]],
 ['18–19','27–28 Aralık',[[Y,'Sıralama tablosu'],[I,'Sıralama düğmesi sol üste alındı']]],
 ['İlk sürümler','Aralık',[[Y,'Online takım modu, jetpackli kediler, hesap sistemi'],[Y,'Hareketli Dansçı kedi, ölüm sesleri, oyun içi güncelleme'],[Y,'Yılbaşı teması'],[D,'Online gecikme ve bağlantı sorunları'],[D,'Ölüm sesi yeni tura taşmıyor']]]];

const PUB=Uint8Array.from(atob('FrjqkNyDHHm+QfA3TA3Z3PXZg2KMtrV2E0HP0/JsCz0='),c=>c.charCodeAt(0));
const TOPIC='ucankedi/bakim/v1',EN_UZUN=48*36e5;   // unutulursa 48 saat sonra kendiliğinden biter
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const enc=s=>new TextEncoder().encode(s),b64=u=>btoa(String.fromCharCode(...u)),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const simdi=()=>{const n=realNow();return n===null?Date.now():n};

// ---------- durum ----------
let st={on:false,t:0,end:0,raw:''},preview=false,shown=false;
try{const s=JSON.parse(get('bakim'));if(s&&+s.t)st={on:!!s.on,t:+s.t,end:+s.end||0,raw:String(s.raw||'')}}catch(e){}
// en yeni komut geçerlidir: eski bir "aç" mesajının tekrar gönderilmesi bir şey yapmaz
function take(n){if(!(n.t>st.t))return;st={on:!!n.on,t:n.t,end:+n.end||0,raw:n.raw||''};put('bakim',JSON.stringify(st));apply()}
const expired=()=>{const n=realNow();return n!==null&&n-st.t>EN_UZUN};
const active=()=>st.on&&!expired();

// ---------- 1) yönetici komutu: anında ----------
let clients=[];
const live=()=>clients.filter(c=>c.connected);
function message(topic,buf){if(topic!==TOPIC)return;try{const raw=String(buf),m=JSON.parse(raw);
  if(!nacl.sign.detached.verify(enc(m.b),unb64(m.s),PUB))return;const b=JSON.parse(m.b);if(b.k!=='bakim')return;take({on:b.on,t:+b.t,end:+b.end,raw})}catch(e){}}
// yöneticinin telefonu son komutu canlı tutar (başkası silerse yeniden yazar)
function republish(){if(isAdmin()&&st.raw)live().forEach(c=>c.publish(TOPIC,st.raw,{qos:1,retain:true}))}
BROKERS.forEach(url=>{let c;try{c=mqtt.connect(url,{connectTimeout:8000,reconnectPeriod:4000,keepalive:30})}catch(e){return}
 clients.push(c);c.on('error',()=>{});c.on('message',message);c.on('connect',()=>c.subscribe(TOPIC,{qos:1},()=>setTimeout(republish,1500)))});
setInterval(republish,6e4);
// ---------- 2) depodaki durum.json: yedek yol ----------
const FILE=window.TEST_STATUS||(BUILD.url?BUILD.url+'durum.json':'');
async function poll(){if(!FILE||document.hidden)return;
 try{const r=await fetch(FILE+'?t='+Math.floor(Date.now()/3e4),{cache:'no-store'});if(!r.ok)return;const j=await r.json();
  if(j&&+j.t)take({on:j.bakim===true,t:+j.t,end:+j.bitis})}catch(e){}}
setInterval(poll,45e3);poll();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});

// ---------- ekran ----------
const el=document.createElement('div');el.id='bakim';el.hidden=true;
el.innerHTML=`<i class="bk-cloud c1"></i><i class="bk-cloud c2"></i><i class="bk-cloud c3"></i><i class="bk-hill h1"></i><i class="bk-hill h2"></i>
 <div class="bk-top"><button class="bk-hammer" data-k="notes" aria-label="Güncelleme notları">🔨 Notlar</button><div class="bk-clock"><b></b><small></small></div></div>
 <div class="bk-mid"><div class="bk-stage"><i></i><canvas></canvas></div><span class="bk-name"></span>
  <div class="logo"><i data-k="title">UÇAN</i><b data-k="title">KEDİ</b></div><h2>🔧 BAKIM MOLASI<span class="bk-dots"><i>.</i><i>.</i><i>.</i></span></h2><p>Oyunu güzelleştiriyoruz, birazdan döneceğiz.</p></div>
 <div class="bk-eta"><div class="bk-tape"></div><small>⏰ Tahmini bitiş</small><b></b><span></span></div>
 <button class="bk-exit" data-k="exit">✕ Önizlemeyi kapat</button>
 <div class="bk-sheet" hidden></div>`;
document.body.appendChild(el);
const q=s=>el.querySelector(s),cvs=q('canvas'),cx=cvs.getContext('2d'),sheet=q('.bk-sheet');
const AYLAR=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],GUNLER=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const two=n=>String(n).padStart(2,'0'),saat=ms=>{const d=new Date(ms);return two(d.getHours())+':'+two(d.getMinutes())};
const set=(s,v)=>{const e=q(s);if(e.textContent!==v)e.textContent=v};
function texts(){const now=simdi(),d=new Date(now);
 set('.bk-clock b',saat(now));set('.bk-clock small',d.getDate()+' '+AYLAR[d.getMonth()]+' '+GUNLER[d.getDay()]);
 const end=st.on?st.end:0,left=Math.ceil((end-now)/6e4),ayniGun=new Date(end).toDateString()===d.toDateString();
 set('.bk-eta b',!end?'Yakında':(ayniGun?'':new Date(end).getDate()+' '+AYLAR[new Date(end).getMonth()]+' ')+saat(end));
 set('.bk-eta span',!end?'Bitiş saati henüz belli değil':left<=0?'Son rötuşlar yapılıyor, birazdan açılıyoruz':'yaklaşık '+(left>=60?Math.floor(left/60)+' sa ':'')+(left%60?left%60+' dk ':'')+'kaldı')}

// bütün kediler, 3 saniyede bir sırayla
let kedi=0,since=0,raf=0;
function paintCat(ms){if(!shown)return;raf=requestAnimationFrame(paintCat);
 if(!since||ms-since>=3000){if(since)kedi=(kedi+1)%CATS.length;since=ms;set('.bk-name',CATS[kedi][1]);const n=q('.bk-name');n.style.animation='none';void n.offsetWidth;n.style.animation=''}
 const w=cvs.clientWidth,h=cvs.clientHeight;if(!w)return;const r=Math.min(2,devicePixelRatio||1);
 if(cvs.width!==Math.round(w*r)||cvs.height!==Math.round(h*r)){cvs.width=Math.round(w*r);cvs.height=Math.round(h*r)}
 const k=Math.min(1,(ms-since)/320),pop=k<1?.6+.4*(1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2)):1;
 cx.setTransform(r,0,0,r,0,0);cx.clearRect(0,0,w,h);cx.globalAlpha=Math.min(1,k*1.6);
 const main=g;g=cx;try{g.save();g.translate(w/2,h/2+Math.sin(ms/420)*h*.025);g.scale(pop,pop);drawCat(CATS[kedi][0],0,0,w*.62,false);g.restore()}finally{g=main}}

// oyuncu o an ne yapıyorsa bırakılır; topladığı balık kaybolmaz
function kick(){
 if(net)leave();else if(state!=='menu'&&state!=='ready')endRun();
 panel.style.display='none';resumeAfter=false;stopVoice();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();menu()}
function apply(){if(expired()&&st.on){st.on=false;put('bakim',JSON.stringify(st))}
 const want=preview||(active()&&!isAdmin());
 modbtn.classList.toggle('bk',active());
 if(want===shown){if(shown&&!preview&&(net||state!=='menu'))kick();return}
 shown=want;el.hidden=!want;
 if(want){if(!preview)kick();sheet.hidden=true;since=0;texts();raf=requestAnimationFrame(paintCat)}
 else{cancelAnimationFrame(raf);menu()}
 q('.bk-exit').hidden=!preview}
setInterval(()=>{apply();if(shown)texts()},500);
// bakımdayken oyun müziği ve sesleri susar
const prevHold=musicHold;musicHold=()=>(shown&&!preview)||prevHold();
const prevBack=window.goBack;
window.goBack=()=>{if(shown){if(!sheet.hidden){sheet.hidden=true;return true}if(preview){preview=false;apply();return true}return false}return prevBack()};

function notes(){sheet.innerHTML=`<div class="bk-card"><header><b>🔨 Güncelleme Notları</b><button data-k="close" aria-label="Kapat">✕</button></header><div class="bk-list">`
 +NOTES.map(([v,date,rows],i)=>`<section><h3>${/^\d/.test(v)?'Güncelleme '+v:v}<small>${date}</small></h3>`+rows.map(([t,text])=>`<p><em class="${t}">${TAG[t]}</em><span>${text}</span></p>`).join('')+'</section>').join('')+'</div></div>';
 sheet.hidden=false}
// yönetici çıkış yapmışsa kilitli kalmasın: başlığa 7 kez dokununca giriş açılır
let taps=0,tapAt=0;
function adminForm(msg){sheet.innerHTML=`<div class="bk-card"><header><b>Yönetici girişi</b><button data-k="close">✕</button></header><div class="bk-list">
 <input id="bkname" type="text" placeholder="Hesap ismi" maxlength="12" autocapitalize="off" autocorrect="off" spellcheck="false"><input id="bkpass" type="password" placeholder="Şifre" maxlength="32">
 <p class="bk-err">${msg||''}</p><button class="big" data-k="login">Giriş yap</button></div></div>`;sheet.hidden=false}
el.addEventListener('click',e=>{if(e.target===sheet){sheet.hidden=true;return}const b=e.target.closest('[data-k]');if(!b)return;const a=b.dataset.k;
 if(a==='notes')notes();else if(a==='close')sheet.hidden=true;else if(a==='exit'){preview=false;apply()}
 else if(a==='title'){const n=Date.now();taps=n-tapAt<700?taps+1:1;tapAt=n;if(taps>=7){taps=0;adminForm()}}
 else if(a==='login'){const n=q('#bkname').value,p=q('#bkpass').value;if(n.trim().toLowerCase()!==ADMIN.name.toLowerCase())return adminForm('Bu hesap yönetici değil');const err=login(n,p);if(err)adminForm(err)}});

// ---------- yönetici: mod menüsü → Online sekmesi → Bakım molası ----------
const keys=()=>{try{const s=unb64((get('giftKey')||'').replace(/-/g,'+').replace(/_/g,'/').replace(/\s+/g,'')+'=');
 if(s.length!==32)return null;const k=nacl.sign.keyPair.fromSeed(s);return b64(k.publicKey)===b64(PUB)?k:null}catch(e){return null}};
let busy=false;
function send(on,end,done){const k=keys();if(!k)return done('Önce MOD → Hediye → Oyunculara gönder kısmından anahtarını gir');
 if(!live().length)return done('İnternet bağlantısı yok, gönderilemedi');
 if(busy)return;busy=true;const t=Math.max(Math.round(simdi()),st.t+1),body=JSON.stringify({k:'bakim',on,t,end}),raw=JSON.stringify({b:body,s:b64(nacl.sign.detached(enc(body),k.secretKey))});
 let ok=false,left=live().length;const end_=()=>{if(!busy)return;busy=false;clearTimeout(timer);if(ok)take({on,t,end,raw});done(ok?'':'Gönderilemedi, tekrar dene')};
 const timer=setTimeout(end_,8000);live().forEach(c=>c.publish(TOPIC,raw,{qos:1,retain:true},err=>{if(!err)ok=true;if(!--left||ok)end_()}))}
let pickEnd='';
function adminScreen(msg){const on=active();
 panel.innerHTML=`<h2>🔧 Bakım Molası</h2><div class="card">${on?'<b>ŞU AN AÇIK</b>'+(st.end?'<br>Tahmini bitiş: '+saat(st.end):''):'Şu an kapalı'}<br><small>Açınca oyundaki herkes bakım ekranına gelir. Sen gelmezsin.</small></div>
  <div class="card">Tahmini bitiş saati</div><input id="bkend" type="time" value="${pickEnd}">
  <div class="bk-quick">${[[30,'+30 dk'],[60,'+1 saat'],[120,'+2 saat'],[240,'+4 saat']].map(([m,l])=>`<button data-bk="plus" data-m="${m}">${l}</button>`).join('')}</div>
  ${msg?`<div class="card">${msg}</div>`:''}
  <button class="big" data-bk="on">${on?'Bitiş saatini güncelle':'🔧 Bakımı başlat'}</button>${on?'<button class="big" data-bk="off">✅ Bakımı bitir</button>':''}
  <button data-bk="preview">👁️ Ekranı önizle</button><button class="back" data-bk="back">← Mod menü</button>`;
 panel.style.display='flex';panel.scrollTop=0}
// saat geçmişte kalıyorsa yarın sayılır
function endTime(){const v=(document.getElementById('bkend')||{}).value||'';if(!v)return 0;pickEnd=v;const[h,m]=v.split(':').map(Number),d=new Date(simdi());d.setHours(h,m,0,0);
 return d.getTime()<=simdi()?d.getTime()+864e5:d.getTime()}
const prevPanel=modPanel;
modPanel=function(info){prevPanel(info);const tab=panel.querySelector('.mmt button.on'),box=panel.querySelector('.mmb');
 if(box&&tab&&tab.dataset.tab==='online')box.insertAdjacentHTML('afterbegin',`<button class="row gift" data-bk="open"><span class="ic">🔧</span><span class="tx"><b>Bakım molası</b><small>${active()?'Şu an açık':'Herkesi bakım ekranına al'}</small></span><span class="go">›</span></button>`)};
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.bk||!isAdmin())return;const a=b.dataset.bk;beep(600,900,.06,'sine',.08);
 if(a==='open'){pickEnd=st.on&&st.end?saat(st.end):'';adminScreen()}
 else if(a==='back')modPanel();
 else if(a==='plus'){pickEnd=saat(simdi()+ +b.dataset.m*6e4);adminScreen()}
 else if(a==='preview'){if(net||state!=='menu')return adminScreen('Önizleme ana menüden açılır');panel.style.display='none';preview=true;apply()}
 else if(a==='on'){const end=endTime();if(!end)return adminScreen('Önce tahmini bitiş saatini seç');
  adminScreen('Gönderiliyor…');send(true,end,err=>adminScreen(err||'✅ Bakım açık. Oyuncular bakım ekranında.'))}
 else if(a==='off'){adminScreen('Gönderiliyor…');send(false,0,err=>adminScreen(err||'✅ Bakım bitti, oyun herkese açık.'))}});

apply();
})();
