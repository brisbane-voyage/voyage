/* 數學大冒險：小遊戲（怪物商店、九九打地鼠、分披薩派對、時鐘救援）與許願池
   全部原創。共用 app.js 透過 window.MQ 提供的存檔與音效；答對會算進今日目標和夥伴經驗（MQ.onCorrect）。
   許願池：爸媽設定獎勵和需要的星幣；孩子存夠了按「許願」，要爸媽輸入 4 位數密碼才會兌換成功。 */
(function(){
'use strict';
const Q=window.MQ,$=s=>document.querySelector(s),R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const S=()=>Q.S,grade=()=>S().last||2;
let G=null;   // 目前在玩的遊戲狀態
const GAMES=[
 {id:'shop',icon:'🛒',n:'怪物商店',d:'怪物開店囉！付剛好的錢、算出要找多少錢。',c:'#2EB872'},
 {id:'whack',icon:'🔨',n:'九九打地鼠',d:'60 秒內打中正確答案的地鼠！',c:'#E8803A'},
 {id:'pizza',icon:'🍕',n:'分披薩派對',d:'把披薩切好、放上配料，做出題目的分數。',c:'#E0475E'},
 {id:'clock',icon:'⏰',n:'時鐘救援',d:'把時鐘撥到正確時間，救出被困住的怪物。',c:'#3B82F6'},
];
function head(t,sub){return `<div class="bar"><button class="bar-btn" id="gBack" aria-label="返回">‹</button><div class="grow"><b>${t}</b><small>${sub||''}</small></div><span class="pill sm">🪙 ${S().pts}</span></div>`}
function setTheme(c){document.documentElement.style.setProperty('--wc',c);document.documentElement.style.setProperty('--wd',c)}
/* ---------- 遊戲大廳 ---------- */
function hub(){
  G=null;Q.setView('games');setTheme('#E07A00');document.documentElement.style.setProperty('--wd','#A85A00');
  Q.app.innerHTML=`<section class="screen">${head('🎮 小遊戲','玩遊戲也能賺星幣，還會算進今天的答題目標')}
   <div class="glist">${GAMES.map(g=>{const b=S().gbest[g.id];return `<button class="gcard" data-g="${g.id}" style="--c:${g.c}"><span class="gi">${g.icon}</span><span class="gt"><b>${g.n}</b><small>${g.d}</small>${b?`<small class="gb">最佳：${'★'.repeat(b.st||0)}${b.sc!=null?`　${b.sc} 分`:''}</small>`:''}</span></button>`}).join('')}</div>
   <p class="note">題目難度跟著你最近選的年級（${Q.world(grade()).sub}）。</p></section>`;
  $('#gBack').onclick=()=>{history.state&&history.state.mq?history.back():Q.showHome()};
  Q.app.querySelectorAll('.gcard').forEach(b=>b.onclick=()=>{Q.sfx.tap();start(b.dataset.g)});
  scrollTo(0,0);
}
function start(id){const g=GAMES.find(x=>x.id===id);setTheme(g.c);G={id,g,round:0,ok:0,first:true};({shop:shopQ,whack:whackStart,pizza:pizzaQ,clock:clockQ})[id]()}
const ROUNDS=6;
function good(){Q.sfx.ok();Q.onCorrect();if(G.first){G.ok++;Q.addPts(1)}Q.save()}
function bad(el){Q.sfx.bad();G.first=false;if(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}}
function nextRound(fn){G.round++;G.first=true;if(G.round>=ROUNDS)return end(G.ok===ROUNDS?3:G.ok>=ROUNDS-2?2:G.ok>=3?1:0,`第一次就答對 ${G.ok}/${ROUNDS} 題`);setTimeout(fn,900)}
function frame(body,sub){
  Q.app.innerHTML=`<section class="screen game">${head(G.g.icon+' '+G.g.n,sub)}${G.id!=='whack'?`<div class="gprog">${Array.from({length:ROUNDS},(_,i)=>`<i class="${i<G.round?'on':i===G.round?'cur':''}"></i>`).join('')}</div>`:''}${body}</section>`;
  $('#gBack').onclick=()=>{if(G&&G.timer)clearInterval(G.timer);hub()};
}
function end(st,msg,score){
  if(G.timer)clearInterval(G.timer);
  const s=S(),b=s.gbest[G.id]||{},earn=Q.addPts(st*5);
  if(st>(b.st||0)||(score!=null&&score>(b.sc||0)))s.gbest[G.id]={st:Math.max(st,b.st||0),sc:score!=null?Math.max(score,b.sc||0):b.sc};
  Q.save();st?Q.sfx.win():Q.sfx.lose();
  const id=G.id;
  Q.app.innerHTML=`<section class="screen result"><div class="rcard"><div class="gbig">${G.g.icon}</div><h2>${st?'太厲害了！':'再玩一次會更好！'}</h2>
   <div class="bigstars">${[0,1,2].map(i=>`<span class="${i<st?'st on':'st'}" style="animation-delay:${.2+i*.25}s">★</span>`).join('')}</div><p>${msg}</p>
   <div class="earn">🪙 得到 <b>${G.ok+earn}</b> 個星幣　<small>共 ${s.pts} 個</small></div>
   <div class="rbtns"><button class="big-btn" id="gAgain">再玩一次</button><button class="big-btn ghost" id="gHub">其他遊戲</button><button class="big-btn ghost" id="gWish">🌠 去許願池</button></div></div></section>`;
  if(st)Q.confetti();
  $('#gAgain').onclick=()=>start(id);$('#gHub').onclick=hub;$('#gWish').onclick=wish;
  G=null;scrollTo(0,0);
}
/* 計算紙（和闖關的一樣：筆、紅筆、擦、清除；上方附縮小的題目） */
const scratch=sq=>`<div class="scratch" id="scr" aria-label="計算紙"><div class="sbar"><button data-t="pen" class="on">✏️ 筆</button><button data-t="red">🖍️ 紅筆</button><button data-t="erase">🧽 擦</button><button data-t="clear">🗑️ 清除</button><span class="grow"></span><button data-t="close" class="sclose">收起 ▾</button></div><div class="sq" aria-hidden="true">${sq}</div><canvas id="scv"></canvas></div>`;
/* ---------- 怪物商店：付剛好的錢／找錢 ---------- */
const MONEY=[[1000,'b'],[500,'b'],[100,'b'],[50,'c'],[10,'c'],[5,'c'],[1,'c']];
const GOODS=[['🍎','蘋果'],['🧃','果汁'],['🍙','飯糰'],['📒','筆記本'],['🧸','小熊'],['🎈','氣球'],['🍦','冰淇淋'],['🖍️','蠟筆'],['🪀','溜溜球'],['📚','故事書'],['⚽','足球'],['🎨','畫具']];
function money(v,cls){return `<button class="mny ${MONEY.find(m=>m[0]===v)[1]==='b'?'bill':'coin'} v${v} ${cls||''}" data-v="${v}"><span>${v}</span></button>`}
function shopQ(){
  const g=grade(),max=g<=2?500:g===3?1000:2000,price=g<=2?(R(45)+5)*(R(2)?10:1)+R(10):R(max-60)+60;
  const change=G.round%2===1,item=pick(GOODS);
  const paid=change?([100,500,1000,2000].find(x=>x>price)||1000):0;
  G.target=change?paid-price:price;G.tray=[];
  const coins=MONEY.filter(m=>m[0]<=Math.max(G.target,1)*1||m[0]<=100).map(m=>m[0]).filter(v=>v<=Math.max(1000,G.target));
  const askTxt=change?`${item[1]} ${price} 元，你付了 <b>${paid}</b> 元，要找多少錢？`:`${item[1]} ${price} 元，付剛好的錢`;
  frame(`<div class="qcard shop"><div class="qtop"><span></span><span class="qtools"><button class="say" id="bScr">✏️ 計算紙</button></span></div><div class="seller">${Q.catchPanel?'' :''}<span class="sicon">${item[0]}</span><div class="stag"><b>${item[1]}</b><span>${price} 元</span></div></div>
    <p class="ask">${change?`你付了 <b>${paid}</b> 元，怪物老闆要找你多少錢？<br><small>點下面的錢，放出要找的錢</small>`:`付剛好 <b>${price}</b> 元！<br><small>點下面的錢放進盤子</small>`}</p>
    <div class="tray" id="tray"><span class="tph">盤子是空的</span></div>
    <div class="wallet">${coins.map(v=>money(v)).join('')}</div>
    <div class="gbtns"><button class="big-btn ghost" id="gClr">清空盤子</button><button class="big-btn" id="gPay">${change?'找錢':'付錢'}</button></div></div>${scratch(`<p>${askTxt}</p>`)}`,'錢幣與加減');
  Q.setupScratch();
  const tray=$('#tray');
  const paint=()=>{tray.innerHTML=G.tray.length?G.tray.map((v,i)=>money(v,'in').replace('data-v',`data-i="${i}" data-v`)).join(''):'<span class="tph">盤子是空的</span>'};
  Q.app.querySelectorAll('.wallet .mny').forEach(b=>b.onclick=()=>{Q.sfx.tap();if(G.tray.length>=24)return;G.tray.push(+b.dataset.v);G.tray.sort((a,b)=>b-a);paint()});
  tray.onclick=e=>{const b=e.target.closest('.mny');if(!b)return;G.tray.splice(+b.dataset.i,1);paint()};
  $('#gClr').onclick=()=>{G.tray=[];paint()};
  $('#gPay').onclick=()=>{Q.closeScratch();const sum=G.tray.reduce((a,b)=>a+b,0);
    if(sum===G.target){good();tray.classList.add('ok');tray.insertAdjacentHTML('beforeend',`<span class="yay">✔ 剛好 ${sum} 元！</span>`);nextRound(shopQ)}
    else{bad($('.qcard'));Q.toast(sum<G.target?`還不夠喔！現在是 ${sum} 元`:`太多了！現在是 ${sum} 元`)}};
}
/* ---------- 九九打地鼠：60 秒 ---------- */
function whackStart(){
  G.score=0;G.left=60;G.round=0;
  frame(`<div class="qcard whack"><div class="wtop"><span class="wtime" id="wt">⏱️ 60</span><span class="wq" id="wq"></span><span class="wsc" id="ws">0 分</span></div>
    <div class="holes">${Array.from({length:9},(_,i)=>`<button class="hole" data-i="${i}"><span class="mole"></span></button>`).join('')}</div>
    <p class="note">打中答案正確的地鼠 +1 分；打錯會少 2 秒。</p></div>`,'九九乘法');
  const a=Math.min(9,grade()<=2?9:9);
  const newQ=()=>{const x=R(8)+2,y=R(8)+2;G.ans=x*y;$('#wq').textContent=`${x} × ${y} = ?`;
    const opts=new Set([G.ans]);while(opts.size<4){const d=pick([x,y,1,2,10,-x,-y,-1]);const v=G.ans+d;if(v>0)opts.add(v)}
    const holes=shuffle([0,1,2,3,4,5,6,7,8]).slice(0,4),vals=shuffle([...opts]);
    Q.app.querySelectorAll('.hole').forEach(h=>{h.classList.remove('up','hit','miss');h.querySelector('.mole').textContent=''});
    holes.forEach((hi,k)=>{const h=Q.app.querySelector(`.hole[data-i="${hi}"]`);h.querySelector('.mole').textContent=vals[k];h.dataset.v=vals[k];setTimeout(()=>h.classList.add('up'),k*90)})};
  Q.app.querySelector('.holes').onclick=e=>{const h=e.target.closest('.hole.up');if(!h||!G)return;
    if(+h.dataset.v===G.ans){h.classList.add('hit');G.score++;G.ok++;Q.addPts(1);Q.sfx.ok();Q.onCorrect();$('#ws').textContent=G.score+' 分';setTimeout(newQ,250)}
    else{h.classList.add('miss');Q.sfx.bad();G.left=Math.max(0,G.left-2)}};
  newQ();
  G.timer=setInterval(()=>{if(!G)return;G.left--;const t=$('#wt');if(t)t.textContent='⏱️ '+G.left;
    if(G.left<=0){const sc=G.score,st=sc>=15?3:sc>=10?2:sc>=5?1:0;G.ok=0;Q.save();end(st,`60 秒打中 ${sc} 隻地鼠${(S().gbest.whack||{}).sc<sc?'・新紀錄！🎉':''}`,sc)}},1000);
}
/* ---------- 分披薩派對：切幾片、放配料 ---------- */
function pizzaTarget(){const g=grade();const ds=g<=2?[2,3,4]:g===3?[2,3,4,5,6,8]:[3,4,5,6,8,10,12];const d=pick(ds),n=g<=2?1:R(d-1)+1;return [n,d]}
function pizzaSvg(cuts,on){
  const r=92,c=100;let s=`<svg class="pz" viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="url(#gPzCrust)"/><circle cx="100" cy="100" r="${r}" fill="url(#gPzSauce)"/>`;
  for(let i=0;i<cuts;i++){const a0=-Math.PI/2+i*2*Math.PI/cuts,a1=a0+2*Math.PI/cuts;const x0=c+r*Math.cos(a0),y0=c+r*Math.sin(a0),x1=c+r*Math.cos(a1),y1=c+r*Math.sin(a1);
    const d=cuts===1?`M${c} ${c-r} A${r} ${r} 0 1 1 ${c-.01} ${c-r}Z`:`M${c} ${c} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${cuts===2?0:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`;
    const am=(a0+a1)/2,tx=c+r*.6*Math.cos(am),ty=c+r*.6*Math.sin(am);
    s+=`<path class="slice ${on[i]?'on':''}" data-i="${i}" d="${d}"/>`+(on[i]?`<g pointer-events="none"><circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${cuts>8?6:9}" fill="#E0475E"/><circle cx="${(tx-3).toFixed(1)}" cy="${(ty-3).toFixed(1)}" r="2.4" fill="#fff" opacity=".6"/></g>`:'')}
  return s+'</svg>';
}
function pizzaQ(){
  const [n,d]=pizzaTarget();G.n=n;G.d=d;G.cuts=1;G.on=[false];
  const draw=()=>{$('#pzbox').innerHTML=pizzaSvg(G.cuts,G.on);$('#pzinfo').innerHTML=`切成 <b>${G.cuts}</b> 片，放了配料的有 <b>${G.on.filter(Boolean).length}</b> 片`};
  frame(`<div class="qcard pizza"><p class="ask">做出 <span class="fr"><span>${n}</span><span>${d}</span></span> 的番茄披薩！</p><p class="tip">先選要切成幾片，再點披薩放上番茄。</p>
    <div class="cuts">${[1,2,3,4,5,6,8,10,12].map(k=>`<button class="tchip ${k===1?'on':''}" data-k="${k}">${k} 片</button>`).join('')}</div>
    <div id="pzbox" class="pzbox"></div><p class="pzinfo" id="pzinfo"></p>
    <div class="gbtns"><button class="big-btn" id="gDone">做好了！</button></div></div>`,'分數');
  draw();
  Q.app.querySelectorAll('.cuts .tchip').forEach(b=>b.onclick=()=>{Q.sfx.tap();G.cuts=+b.dataset.k;G.on=Array(G.cuts).fill(false);Q.app.querySelectorAll('.cuts .tchip').forEach(x=>x.classList.toggle('on',x===b));draw()});
  $('#pzbox').onclick=e=>{const s=e.target.closest('.slice');if(!s)return;Q.sfx.tap();const i=+s.dataset.i;G.on[i]=!G.on[i];draw()};
  $('#gDone').onclick=()=>{const k=G.on.filter(Boolean).length;
    if(k*G.d===G.n*G.cuts&&k>0){good();Q.toast(G.cuts===G.d?`✔ 答對了！${G.n}/${G.d}`:`✔ 答對了！${k}/${G.cuts} 和 ${G.n}/${G.d} 一樣大`);nextRound(pizzaQ)}
    else{bad($('.qcard'));Q.toast(G.cuts%G.d&&G.d%G.cuts?`提示：要切成 ${G.d} 片（或 ${G.d} 的倍數）`:`現在是 ${k}/${G.cuts}，再想想看`)}};
}
/* ---------- 時鐘救援：撥分針（時針會跟著走） ---------- */
function clockSvg(min){
  const m=min%60,h=(min/60)%12,ma=m*6,ha=h*30;let s=`<svg class="ck" viewBox="0 0 220 220"><circle cx="110" cy="110" r="104" fill="url(#gCkRim)"/><circle cx="110" cy="110" r="92" fill="#FFFDF6"/>`;
  for(let i=0;i<60;i++){const a=i*Math.PI/30,r1=i%5?86:80;s+=`<line x1="${(110+r1*Math.sin(a)).toFixed(1)}" y1="${(110-r1*Math.cos(a)).toFixed(1)}" x2="${(110+89*Math.sin(a)).toFixed(1)}" y2="${(110-89*Math.cos(a)).toFixed(1)}" stroke="#3a3a4a" stroke-width="${i%5?1:2.6}"/>`}
  for(let i=1;i<=12;i++){const a=i*Math.PI/6;s+=`<text x="${(110+66*Math.sin(a)).toFixed(1)}" y="${(117-66*Math.cos(a)).toFixed(1)}" text-anchor="middle" font-size="19" font-weight="900" fill="#2b2a33">${i}</text>`}
  s+=`<line x1="110" y1="110" x2="${(110+46*Math.sin(ha*Math.PI/180)).toFixed(1)}" y2="${(110-46*Math.cos(ha*Math.PI/180)).toFixed(1)}" stroke="#2b2a33" stroke-width="9" stroke-linecap="round"/>`;
  s+=`<line x1="110" y1="110" x2="${(110+74*Math.sin(ma*Math.PI/180)).toFixed(1)}" y2="${(110-74*Math.cos(ma*Math.PI/180)).toFixed(1)}" stroke="#3B82F6" stroke-width="6" stroke-linecap="round"/><circle cx="${(110+74*Math.sin(ma*Math.PI/180)).toFixed(1)}" cy="${(110-74*Math.cos(ma*Math.PI/180)).toFixed(1)}" r="11" fill="#3B82F6" opacity=".3"/>`;
  return s+`<circle cx="110" cy="110" r="7" fill="#E0475E"/></svg>`;
}
function clockQ(){
  const g=grade(),step=g<=2?5:1,th=R(12)+1,tm=g<=2?R(12)*5:R(60),pm=R(2);
  G.target=((th%12)*60+tm)%720;G.step=step;G.min=(R(12)*60+R(12)*5)%720;if(G.min===G.target)G.min=(G.min+65)%720;
  const lab=`${pm?'下午':'上午'} ${th} 點${tm?` ${tm} 分`:'整'}`;
  frame(`<div class="qcard clock"><p class="ask">把時鐘撥到 <b>${lab}</b></p><p class="tip">拖動藍色的長針（分針），短針會自己跟著走；也可以按下面的按鈕。</p>
    <div class="ckbox" id="ckbox"></div><p class="cknow" id="cknow"></p>
    <div class="ckbtns"><button class="tchip" data-d="-60">−1 小時</button><button class="tchip" data-d="-${step}">−${step} 分</button><button class="tchip" data-d="${step}">+${step} 分</button><button class="tchip" data-d="60">+1 小時</button></div>
    <div class="gbtns"><button class="big-btn" id="gDone">撥好了！</button></div></div>`,'認識時間');
  const box=$('#ckbox');
  const draw=()=>{box.innerHTML=clockSvg(G.min);const h=Math.floor(G.min/60)||12,m=G.min%60;$('#cknow').textContent=`現在：${h} 點 ${m} 分`};
  draw();
  Q.app.querySelectorAll('.ckbtns .tchip').forEach(b=>b.onclick=()=>{Q.sfx.tap();G.min=((G.min+ +b.dataset.d)%720+720)%720;draw()});
  let drag=false;
  const ang=e=>{const r=box.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return (Math.atan2(x,-y)*180/Math.PI+360)%360};
  box.onpointerdown=e=>{drag=true;box.setPointerCapture(e.pointerId);move(e)};
  const move=e=>{if(!drag)return;e.preventDefault();let m=Math.round(ang(e)/6/G.step)*G.step%60;const cur=G.min%60;let d=m-cur;if(d>30)d-=60;if(d<-30)d+=60;G.min=((G.min+d)%720+720)%720;draw()};
  box.onpointermove=move;box.onpointerup=box.onpointercancel=()=>{drag=false};
  $('#gDone').onclick=()=>{if(G.min===G.target){good();box.classList.add('ok');Q.toast('✔ 時間對了！怪物得救了 🎉');nextRound(clockQ)}else{bad($('.qcard'));Q.toast('還不對喔，看看短針指在哪裡')}};
}
/* ---------- 許願池 ---------- */
const PRESETS=[['🍦','吃一支冰淇淋',60],['📺','多看 20 分鐘卡通',40],['🛝','去公園玩',50],['📖','買一本新故事書',150],['🍕','晚餐吃披薩',120],['🎮','玩桌遊一局',30]];
function wish(){
  G=null;Q.setView('wish');setTheme('#8B5CF6');document.documentElement.style.setProperty('--wd','#6A3FD1');
  const s=S(),list=s.wish.filter(w=>w.st!=='done'),done=s.wish.filter(w=>w.st==='done').slice(-5).reverse();
  Q.app.innerHTML=`<section class="screen">${head('🌠 許願池','存星幣，跟爸爸媽媽換真的獎勵')}
   <div class="wbank"><span class="wcoin">🪙</span><div><b>${s.pts}</b><small>我的星幣</small></div></div>
   <p class="note">答對題目、過關、玩小遊戲、抓到怪物都能得到星幣。存夠了按「許願」，再請爸爸媽媽輸入密碼確認。</p>
   ${list.length?`<div class="wlist">${list.map(w=>{const can=w.p!=null&&s.pts>=w.p;return `<div class="wcard ${w.st}" data-id="${w.id}"><span class="wem">${w.e||'🎁'}</span><div class="wtx"><b>${Q.escH(w.t)}</b>${w.p==null?'<small>等爸媽決定要幾個星幣</small>':`<div class="wbar2"><i style="width:${Math.min(100,s.pts/w.p*100)}%"></i></div><small>${Math.min(s.pts,w.p)} / ${w.p} 🪙</small>`}</div>
     ${w.st==='ask'?'<span class="wst">⏳ 等爸媽確認</span>':w.p==null?'':`<button class="wgo ${can?'':'off'}" data-wish="${w.id}">${can?'🌠 許願':'還差 '+(w.p-s.pts)}</button>`}</div>`}).join('')}</div>`
    :`<div class="empty"><p>還沒有願望喔！<br>請爸爸媽媽設定獎勵，或寫下你想要的東西。</p></div>`}
   <div class="gbtns"><button class="big-btn ghost" id="wIdea">✏️ 我想要…</button><button class="big-btn" id="wParent">👩 爸媽設定</button></div>
   ${done.length?`<h3 class="th3">🎉 兌換過的願望</h3><div class="wdone">${done.map(w=>`<span>${w.e||'🎁'} ${Q.escH(w.t)}</span>`).join('')}</div>`:''}
  </section>`;
  $('#gBack').onclick=()=>{history.state&&history.state.mq?history.back():Q.showHome()};
  Q.app.querySelectorAll('[data-wish]').forEach(b=>b.onclick=()=>{const w=s.wish.find(x=>x.id===b.dataset.wish);if(!w||s.pts<w.p){Q.toast(`還差 ${w.p-s.pts} 個星幣，加油！`);return}
    w.st='ask';w.at=Date.now();Q.save();Q.sfx.win();Q.confetti();Q.toast('🌠 許願成功！請爸爸媽媽來確認');wish()});
  $('#wIdea').onclick=()=>{const t=prompt('你想要什麼獎勵？（爸爸媽媽會決定要幾個星幣）');if(!t||!t.trim())return;s.wish.push({id:Date.now().toString(36),e:'💭',t:t.trim().slice(0,20),p:null,st:'idea'});Q.save();wish()};
  $('#wParent').onclick=()=>pinGate(parent);
}
function pinGate(fn){const s=S();
  if(!s.pin){const a=prompt('爸媽第一次使用：請設定 4 位數密碼（孩子不要知道喔）');if(!a)return;if(!/^\d{4}$/.test(a)){alert('請輸入 4 個數字');return}const b=prompt('再輸入一次密碼確認');if(a!==b){alert('兩次不一樣，請再試一次');return}s.pin=a;Q.save();return fn()}
  const a=prompt('請輸入爸媽密碼（4 位數）');if(a==null)return;if(a===s.pin)return fn();alert('密碼不對喔');
}
function parent(){
  const s=S();Q.setView('wish');
  Q.app.innerHTML=`<section class="screen">${head('👩 爸媽設定','設定獎勵、確認兌換、加星幣')}
   ${s.wish.filter(w=>w.st==='ask').map(w=>`<div class="wcard ask"><span class="wem">${w.e||'🎁'}</span><div class="wtx"><b>${Q.escH(w.t)}</b><small>孩子想兌換：${w.p} 🪙（目前有 ${s.pts}）</small></div><button class="wgo" data-ok="${w.id}">✅ 兌換</button><button class="wgo off" data-no="${w.id}">退回</button></div>`).join('')}
   <h3 class="th3">獎勵清單</h3>
   <div class="wlist">${s.wish.filter(w=>w.st!=='done').map(w=>`<div class="wcard"><span class="wem">${w.e||'🎁'}</span><div class="wtx"><b>${Q.escH(w.t)}</b><small>${w.p==null?'孩子的願望，還沒設定星幣':w.p+' 🪙'}</small></div><button class="wgo" data-price="${w.id}">✏️ 星幣</button><button class="wgo off" data-del="${w.id}">刪除</button></div>`).join('')||'<p class="note">還沒有獎勵，從下面加一個吧。</p>'}</div>
   <h3 class="th3">快速加入</h3><div class="tchips">${PRESETS.map((p,i)=>`<button class="tchip" data-pre="${i}">${p[0]} ${p[1]}・${p[2]}</button>`).join('')}</div>
   <div class="gbtns"><button class="big-btn ghost" id="pAdd">＋ 自己寫一個獎勵</button><button class="big-btn ghost" id="pBonus">🪙 送孩子星幣（做家事等）</button><button class="big-btn ghost" id="pPin">🔑 改密碼</button><button class="big-btn" id="pDone">完成</button></div>
   <p class="note">兌換成功時會扣掉星幣。星幣和願望只存在這支手機裡；可以用首頁的「💾 備份進度」一起備份。</p></section>`;
  $('#gBack').onclick=wish;$('#pDone').onclick=wish;
  const find=id=>s.wish.find(w=>w.id===id);
  Q.app.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>{const w=find(b.dataset.ok);if(s.pts<w.p){alert('星幣不夠，先退回吧');return}s.pts-=w.p;w.st='done';w.at=Date.now();
    s.wish.push({id:Date.now().toString(36)+'r',e:w.e,t:w.t,p:w.p,st:'open'});   // 同一個獎勵可以再存一次
    Q.save();Q.sfx.win();Q.confetti();Q.toast(`🎉 兌換成功：${w.t}`);parent()});
  Q.app.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>{find(b.dataset.no).st='open';Q.save();parent()});
  Q.app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(!confirm('刪除這個獎勵？'))return;s.wish=s.wish.filter(w=>w.id!==b.dataset.del);Q.save();parent()});
  Q.app.querySelectorAll('[data-price]').forEach(b=>b.onclick=()=>{const w=find(b.dataset.price),v=prompt(`「${w.t}」要幾個星幣？`,w.p||50);if(v==null)return;const n=parseInt(v,10);if(!(n>0)){alert('請輸入大於 0 的數字');return}w.p=n;if(w.st==='idea')w.st='open';if(w.e==='💭')w.e='🎁';Q.save();parent()});
  Q.app.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{const p=PRESETS[+b.dataset.pre];s.wish.push({id:Date.now().toString(36),e:p[0],t:p[1],p:p[2],st:'open'});Q.save();parent()});
  $('#pAdd').onclick=()=>{const t=prompt('獎勵名稱（例如：週末去動物園）');if(!t||!t.trim())return;const v=parseInt(prompt('需要幾個星幣？','100'),10);if(!(v>0))return;s.wish.push({id:Date.now().toString(36),e:'🎁',t:t.trim().slice(0,20),p:v,st:'open'});Q.save();parent()};
  $('#pBonus').onclick=()=>{const v=parseInt(prompt('要送孩子幾個星幣？','10'),10);if(!(v>0))return;Q.addPts(v);Q.save();Q.toast(`🪙 送出 ${v} 個星幣`);parent()};
  $('#pPin').onclick=()=>{const a=prompt('新的 4 位數密碼');if(!a)return;if(!/^\d{4}$/.test(a)){alert('請輸入 4 個數字');return}s.pin=a;Q.save();Q.toast('密碼改好了')};
  scrollTo(0,0);
}
window.MQG={hub,wish,playing:()=>!!G};
})();
