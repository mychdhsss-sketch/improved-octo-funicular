// Mod menünün kategorili görünümü. Düğmelerin işi admin.js ve gift.js içinde; burada menü yalnızca çizilir.
(()=>{
let tab='hile';
const TABS=[['hile','⚡','Hile'],['oyun','🎮','Oyun'],['esya','🎒','Eşya'],['online','👥','Online'],['hediye','🎁','Hediye']];
const CHEATS=['god','shield','magnet','mini','pilot'];

const row=(attr,icon,name,desc,end,cls='')=>`<button class="row ${cls}" ${attr}><span class="ic">${icon}</span><span class="tx"><b>${name}</b><small>${desc}</small></span>${end}</button>`;
const sw=v=>`<span class="sw${v?' on':''}"></span>`;
const go='<span class="go">›</span>';
// off: düğme şu an kullanılamıyorsa nedeni
const toggle=(k,icon,name,desc,off)=>row(off?'disabled':`data-z="t_${k}"`,icon,name,off||desc,sw(!off&&mods[k]),!off&&mods[k]?'active':'');
const act=(a,icon,name,desc,off,cls='')=>row(off?'disabled':`data-z="${a}"`,icon,name,off||desc,go,cls);

const PAGES={
 hile:()=>toggle('god','🛡️','God mode','Engeller sana bir şey yapamaz')
  +toggle('shield','♾️','Sınırsız kalkan','Kalkanın hiç bitmez')
  +toggle('magnet','🧲','Sürekli mıknatıs','Balıklar sana gelir')
  +toggle('mini','🐭','Minik kedi','Küçül, kapılardan rahat geç')
  +toggle('pilot','🤖','Otomatik pilot','Her kapıdan tam ortadan geçer'),
 oyun:online=>`<div class="row multi"><span class="ic">🐟</span><span class="tx"><b>Balık çarpanı</b><span class="seg">${[1,2,5,10].map(v=>`<button data-mx="${v}" class="${mods.fish===v?'on':''}">x${v}</button>`).join('')}</span></span></div>`
  +toggle('slow','🐢','Yavaş çekim','Oyun ağır akar',online&&'Online maçta kapalı')
  +act('score','➕','10 skor ekle','Oyun sırasında kullan',online&&'Online maçta kapalı')
  +toggle('cam','🎥','3D kamera','Oyunu 3D açıdan gör')
  +row('data-z="xmas"','🎄','Yılbaşı önizle','Temayı şimdiden gör',sw(xmasForced()),xmasForced()?'active':''),
 esya:()=>`<div class="have"><span>🐟 ${wallet} balık</span><span>🐱 ${CATS.filter((c,i)=>owned>>i&1).length}/${CATS.length} kedi</span></div>`
  +act('unlock','🔓','Tüm kedileri aç','Hepsi senin olsun')
  +act('money','💰','+1000 balık','Cüzdanına ekler')
  +act('claimall','🎯','Görevleri tamamla','Ödülleri Görevler ekranından al')
  +act('lock','🔒','Kedileri sıfırla','Yalnızca ilk kedi kalır','','danger'),
 online:online=>{const off=!online&&'Online maç sırasında çalışır';
  return act('revall','❤️','Herkesi dirilt','Ölen oyuncular geri döner',off)
  +act('shall','🤝','Herkese kalkan','Takımın hepsi korunur',off)
  +act('selfrev','⚡','Hemen doğ','Beklemeden geri dön',off)},
 hediye:()=>row('data-g="gift"','🎁','Oyunculara gönder','Balık yolla, kedi aç',go,'gift')
  +'<p class="note">İsmini yazarak hesabı olan ya da olmayan herkese gönderebilirsin. Hediye, oyuncu ana menüdeyken gelir.</p>'
};

const prevPanel=modPanel;
modPanel=function(info){
 const wasOpen=panel.style.display==='flex'&&!!panel.querySelector('.mm'),scroll=wasOpen?panel.scrollTop:0;
 prevPanel(info);   // gift.js kendi ekran durumunu burada sıfırlar
 const online=!!(net&&net.playing),used=CHEATS.filter(k=>mods[k]).length,extra=(mods.fish>1)+mods.slow+mods.cam,all=used+extra;
 const sub=online?(net.bot?'Bot maçı duraklatıldı':'Online maç arkada devam ediyor'):resumeAfter?'Oyun duraklatıldı':all?all+' hile açık':'Tüm hileler kapalı';
 const badge={hile:used,oyun:extra};
 panel.innerHTML=`<div class="mm${wasOpen?'':' in'}">
  <div class="mmh"><span class="crown">👑</span><span class="tx"><b>Admin Mod Menü</b><small>${sub}</small></span>${all?'<button class="off" data-mm="alloff">Hepsini kapat</button>':''}<button class="x" data-z="close" aria-label="Kapat">✕</button></div>
  <div class="mmt">${TABS.map(([id,ic,name])=>`<button data-tab="${id}" class="${tab===id?'on':''}"><span>${ic}</span>${name}${badge[id]?`<em>${badge[id]}</em>`:''}</button>`).join('')}</div>
  <div class="mmb">${PAGES[tab](online)}</div>
  ${info?`<div class="toast">✔ ${info}</div>`:''}
  <div class="mmf"><button class="big" data-z="close">▶ ${resumeAfter||online?'Oyuna dön':'Kapat'}</button></div></div>`;
 panel.scrollTop=scroll};

panel.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||!isAdmin())return;const d=el.dataset;
 // daily.js ana menüyü yenileyince mod menü kapanıyordu: geri aç
 if(d.z==='claimall'){if(panel.style.display!=='flex')modPanel('Görev ödülleri Görevler ekranında alınabilir');return}
 if(d.tab){tab=d.tab;panel.scrollTop=0}
 else if(d.mx)mods.fish=+d.mx;
 else if(d.mm==='alloff'){[...CHEATS,'slow','cam'].forEach(k=>mods[k]=false);mods.fish=1}
 else return;
 beep(600,900,.06,'sine',.08);modPanel()});

// Android geri tuşu: hediye ekranlarında mod menüye döner
const prevBack=window.goBack;
window.goBack=()=>{if(panel.style.display==='flex'&&!panel.querySelector('[data-z=close]')){modPanel();return true}return prevBack()};

{const s=document.createElement('style');s.textContent=`
#mod .mm{width:min(360px,100%);box-sizing:border-box;flex:none;margin:auto 0;background:#fff8ea;border:3px solid var(--ink);border-radius:26px;box-shadow:0 8px 0 var(--ink),0 20px 40px rgba(10,4,30,.5);overflow:hidden;text-align:left}
#mod .mm.in{animation:mmin .2s ease-out}@keyframes mmin{from{opacity:0;transform:translateY(14px) scale(.96)}}
#mod .mm button{margin:0;width:auto;min-height:0}
#mod .mm button *{pointer-events:none}
.mmh{display:flex;align-items:center;gap:9px;padding:11px 12px;background:linear-gradient(120deg,#2a1466,#5a2bb8);color:#fff;border-bottom:3px solid var(--ink)}
.mmh .crown{font-size:28px}.mmh .tx{flex:1;min-width:0;line-height:1.2}.mmh b{display:block;font-size:19px;color:#ffd23f}.mmh small{font-size:12px;font-weight:600;opacity:.85}
#mod .mm .mmh .off{font-size:11px;padding:6px 8px;border-radius:12px;border-width:2px;box-shadow:0 3px 0 var(--ink);line-height:1.1;max-width:66px}
#mod .mm .mmh .x{width:36px;height:36px;padding:0;border-radius:50%;font-size:17px;box-shadow:0 3px 0 var(--ink)}
.mmt{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;padding:9px 8px 11px;background:#efdfc0;border-bottom:3px solid var(--ink)}
#mod .mm .mmt button{position:relative;width:100%;padding:5px 0 4px;font-size:11.5px;border-width:2px;border-radius:13px;box-shadow:0 3px 0 var(--ink);background:#fffaf0;line-height:1.25}
.mmt span{display:block;font-size:20px}
#mod .mm .mmt button.on{background:linear-gradient(#ffe45e,#ffb52e);transform:translateY(2px);box-shadow:0 1px 0 var(--ink)}
.mmt em{position:absolute;right:-4px;top:-7px;min-width:18px;line-height:18px;text-align:center;font-style:normal;font-size:11px;background:#1faa4a;color:#fff;border:2px solid var(--ink);border-radius:11px}
.mmb{display:flex;flex-direction:column;gap:7px;padding:11px 10px;min-height:min(328px,48vh)}
#mod .mm .row{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:7px 10px 7px 8px;text-align:left;font:700 16px Fredoka,-apple-system,sans-serif;color:var(--ink);background:#fff;border:2px solid var(--ink);border-radius:16px;box-shadow:0 3px 0 rgba(43,29,68,.55);flex:none}
#mod .mm .row.active{background:#e3fbd6}
#mod .mm .row.danger{background:#ffe2e2}
#mod .mm .row.gift{background:linear-gradient(120deg,#fff1b8,#ffd0e4);padding-top:14px;padding-bottom:14px}
#mod .mm .row:disabled{opacity:.48;box-shadow:none;transform:none}
.row .ic{width:36px;height:36px;flex:none;display:flex;align-items:center;justify-content:center;font-size:20px;background:#f3e8ff;border-radius:11px}
.row .tx{flex:1;min-width:0;line-height:1.2}.row .tx b{display:block;font-size:15.5px}.row .tx small{display:block;font-size:12px;font-weight:500;opacity:.72}
.row .go{font-size:26px;line-height:1;opacity:.5}
.sw{flex:none;width:44px;height:25px;border-radius:20px;border:2px solid var(--ink);background:#d9d2e6;position:relative;box-sizing:border-box}
.sw::after{content:'';position:absolute;top:2px;left:2px;width:17px;height:17px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(20,8,50,.5);transition:left .15s}
.sw.on{background:#2fc45a}.sw.on::after{left:21px}
.seg{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:4px}
#mod .mm .seg button{width:100%;font-size:14px;padding:4px 0;border-width:2px;border-radius:10px;box-shadow:none;background:#f3e8ff}
#mod .mm .seg button.on{background:linear-gradient(#ffe45e,#ffb52e)}
.have{display:flex;gap:7px}.have span{flex:1;text-align:center;background:var(--ink);color:#fff;font-weight:700;font-size:14px;border-radius:14px;padding:6px 0}
.note{margin:4px 6px;font-size:13px;font-weight:500;line-height:1.45;text-align:center;opacity:.75}
.toast{margin:0 10px 9px;padding:7px 10px;text-align:center;font-weight:700;font-size:14px;background:var(--ink);color:#fff;border-radius:13px}
.mmf{padding:2px 12px 16px}#mod .mm .mmf button{width:100%;font-size:21px;padding:9px}
@media (max-width:340px){.mmh{gap:6px;padding:9px 8px}.mmh .crown{display:none}.mmh b{font-size:17px}.mmt{gap:3px;padding-left:5px;padding-right:5px}#mod .mm .mmt button{font-size:10.5px;min-width:0}.row .tx small{font-size:11px}}
@media (max-height:600px){.mmh{padding-top:7px;padding-bottom:7px}.mmt{padding-top:7px;padding-bottom:8px}.mmt span{font-size:17px}.mmb{gap:6px;padding-top:8px;padding-bottom:8px}#mod .mm .row{padding-top:4px;padding-bottom:4px}.row .ic{width:30px;height:30px;font-size:17px}.mmf{padding-bottom:12px}#mod .mm .mmf button{font-size:18px;padding:6px}}
#mod .mm .mmt button{min-width:0}
`;document.head.appendChild(s)}
})();
