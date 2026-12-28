// Günlük görevler: ilerleme ve ödüller her gün telefonun saatiyle 00:00'da sıfırlanır.
(()=>{
OWN.push('dday','dgames','dtotal','dperfect','dbest');   // her hesabın kendi günü
const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
// gün değiştiyse bugünün başlangıç değerlerini kaydet ve ödülleri yeniden aç
function daily(){const day=today();if(load('dday',0)===day)return false;
 save('dday',day);save('dgames',games);save('dtotal',total);save('dperfect',perfect);save('dbest',0);claimed=0;save('claimed',0);return true}
const did=(now,key)=>Math.max(0,now-load(key,now));
const prog=[()=>did(games,'dgames'),()=>did(total,'dtotal'),()=>load('dbest',0),()=>did(perfect,'dperfect'),()=>did(total,'dtotal'),()=>load('dbest',0)];
MISSIONS.forEach((m,i)=>{if(prog[i])m[1]=prog[i]});

const prevEnd=endRun;
endRun=function(){const first=!banked;if(first)daily();prevEnd();if(first&&score>load('dbest',0))save('dbest',score)};

const prevTasks=tasks;
tasks=function(){daily();prevTasks();const d=new Date(),left=Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/60000);
 ui.querySelector('h2').insertAdjacentHTML('afterend',`<div class="card" id="dailyleft">📅 Günlük görevler<br><small>Yenilenmesine ${left>=60?Math.floor(left/60)+' sa ':''}${left%60} dk</small></div>`)};

// gece yarısı oyun açıksa hemen yenile
setInterval(()=>{if(!daily())return;if(document.getElementById('dailyleft'))tasks();else if(ui.classList.contains('main'))menu()},1000);

// admin menüsündeki "Görevleri aç" bugünün görevlerini doldurur
panel.addEventListener('click',e=>{const el=e.target.closest('button');if(!el||el.dataset.z!=='claimall'||!isAdmin())return;
 daily();save('dgames',games-10);save('dtotal',total-300);save('dperfect',perfect-15);save('dbest',60);
 if(ui.classList.contains('main'))menu()});

daily();if(ui.classList.contains('main'))menu();
})();
