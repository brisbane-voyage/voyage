/* 數學大冒險：遊戲引擎（畫面、作答、星星、錯題本、存檔、安裝） */
(function(){
'use strict';
const W=window.MQ_WORLDS, AV=window.MQ_AV, U=window.MQ_GEN.util, {fr,frv,gcd,dec,shuffle}=U;
const KEY='math-quest-v1';
const NORMAL_Q=8, BOSS_HP=8, BOSS_HEARTS=3, REVIEW_IN_LEVEL=2, BOOK_CAP=60;
const LV_NAME=['第 1 關','第 2 關','第 3 關','魔王關'];
const $=s=>document.querySelector(s);
const app=$('#app');

/* ---------- 存檔 ---------- */
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1){s.stars=s.stars||{};s.wrong=(s.wrong||[]).filter(x=>!/估估看/.test(x.q));return s}/* 估估看已移除，舊錯題一併清掉 */}catch(e){}return {v:1,stars:{},wrong:[],sound:true,last:null,solved:0}}
let S=load();
/* 裝扮：S.kid 角色（boy/girl）、S.wear 穿戴、S.got 已拿到幾個配件（第一次過幾關就有幾個） */
S.wear=S.wear||{};
const clearedCount=()=>Object.values(S.stars).filter(x=>x>0).length;
S.got=Math.min(AV.TOTAL,Math.max(S.got||0,clearedCount()));   // 配件至少等於已過關數
function save(){
  for(let k=0;k<6;k++){try{localStorage.setItem(KEY,JSON.stringify(S));if(window.CL)CL.schedule();return true}catch(e){
    if(!S.wrong||!S.wrong.length)break;   // 存不下：先丟掉最舊的一半錯題（星星、配件一定要存得下）
    S.wrong.sort((a,b)=>a.t-b.t);S.wrong=S.wrong.slice(Math.ceil(S.wrong.length/2))}}
  return false;
}
/* ---------- 雲端帳號（cloud.js）：登入後進度自動同步；登出會先上傳再清空 ---------- */
function cloudPut(d,mode){
  if(mode==='clear'){localStorage.setItem(KEY,JSON.stringify({v:1,stars:{},wrong:[],sound:S.sound,last:null,solved:0}));location.reload();return}
  if(mode==='replace'){localStorage.setItem(KEY,JSON.stringify(d));return}
  let L;try{L=JSON.parse(localStorage.getItem(KEY))}catch(e){}L=L||{v:1,stars:{},wrong:[]};const C=d||{};
  const mx=(a,b)=>{a=a||{};Object.keys(b||{}).forEach(k=>{if((b[k]||0)>(a[k]||0))a[k]=b[k]});return a};
  L.stars=mx(L.stars,C.stars);L.got=Math.max(L.got||0,C.got||0);L.solved=Math.max(L.solved||0,C.solved||0);
  if(!L.kid)L.kid=C.kid;if(!L.name)L.name=C.name;if(!L.wear||!Object.keys(L.wear).length)L.wear=C.wear||{};
  const ks=new Set((L.wrong||[]).map(x=>x.k));L.wrong=(L.wrong||[]).concat((C.wrong||[]).filter(x=>!ks.has(x.k)));
  L.dex=mx(L.dex,C.dex);L.mxp=mx(L.mxp,C.mxp);L.evo=Object.assign({},C.evo||{},L.evo||{});if(!L.buddy)L.buddy=C.buddy;L.gbest=Object.assign({},L.gbest||{},C.gbest||{});
  ['balls','sballs','pts','wish','pin','day','streak','dailyC'].forEach(k=>{if(C[k]!=null)L[k]=C[k]});   // 雲端比較新：星幣、球、願望用雲端的
  localStorage.setItem(KEY,JSON.stringify(L));
}
const CL=window.CLOUD?CLOUD.make({app:'math',key:'math-quest-acct',get:()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return S}},put:cloudPut,
  has:()=>Object.keys(S.stars||{}).length>0||(S.got||0)>0||(S.pts||0)>0}):null;
window.CL=CL;
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

const lid=(g,mi,li)=>`${g}-${mi}-${li}`;
const star=(g,mi,li)=>S.stars[lid(g,mi,li)]||0;
const mapOpen=(g,mi)=>mi===0||star(g,mi-1,3)>0;
const lvOpen=(g,mi,li)=>mapOpen(g,mi)&&(li===0||star(g,mi,li-1)>0);
const world=g=>W.find(w=>w.g===g);
function worldStars(w){let s=0;w.maps.forEach((m,mi)=>{for(let li=0;li<4;li++)s+=star(w.g,mi,li)});return s}
const bookOf=g=>S.wrong.filter(x=>x.g===g);

/* ---------- 音效（Web Audio 合成） ---------- */
let AC=null;
function tone(seq){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();let t=AC.currentTime;
  seq.forEach(([f,d,type,vol])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type||'triangle';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.18,t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+0.02);t+=d*0.85})}catch(e){}}
const sfx={
  ok:()=>tone([[660,.11],[880,.16]]),
  bad:()=>{tone([[220,.18,'sawtooth',.08],[180,.22,'sawtooth',.06]]);if(navigator.vibrate)navigator.vibrate(60)},
  hit:()=>tone([[300,.06,'square',.1],[520,.1,'square',.08]]),
  tap:()=>tone([[520,.04,'sine',.06]]),
  win:()=>tone([[523,.12],[659,.12],[784,.12],[1047,.3]]),
  lose:()=>tone([[392,.2],[330,.2],[262,.35]]),
};

/* ---------- 怪物（原創 SVG） ---------- */
function monster(color,seed,cls){
  const v=seed%4, eyes=1+(seed%3), horn=seed%5;
  let body;
  if(v===0)body=`<path d="M20 92 C10 50 35 18 60 18 C85 18 110 50 100 92 C92 104 28 104 20 92Z" fill="${color}"/>`;
  else if(v===1)body=`<rect x="18" y="26" width="84" height="74" rx="26" fill="${color}"/>`;
  else if(v===2)body=`<path d="M22 100 L22 52 C22 28 40 16 60 16 C80 16 98 28 98 52 L98 100 L86 90 L74 100 L60 90 L46 100 L34 90Z" fill="${color}"/>`;
  else body=`<ellipse cx="60" cy="62" rx="44" ry="40" fill="${color}"/>`;
  let h='';
  if(horn===1)h=`<path d="M36 28 L30 6 L48 22Z M84 28 L90 6 L72 22Z" fill="#FFD166"/>`;
  else if(horn===2)h=`<circle cx="34" cy="20" r="10" fill="${color}"/><circle cx="86" cy="20" r="10" fill="${color}"/>`;
  else if(horn===3)h=`<path d="M60 18 L54 0 L66 0Z" fill="#FFD166"/><circle cx="60" cy="0" r="4" fill="#FF6B86"/>`;
  else if(horn===4)h=`<path d="M40 26 Q30 2 22 10 M80 26 Q90 2 98 10" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  let e='';const ex=eyes===1?[60]:eyes===2?[45,75]:[40,60,80];
  const IR=['#3FA9F5','#8BD650','#FFB020','#B57BFF','#FF7AA8'][seed%5];
  ex.forEach((x,i)=>{const y=eyes===3&&i===1?46:52,r=eyes===1?15:10,ir=r*.62;
    e+=`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#mqSclera)"/><circle cx="${x+r*.08}" cy="${y+r*.14}" r="${ir}" fill="${IR}"/><circle cx="${x+r*.08}" cy="${y+r*.14}" r="${ir*.52}" fill="#140c10"/><circle cx="${x+r*.3}" cy="${y-r*.18}" r="${r*.24}" fill="#fff"/><circle cx="${x-r*.2}" cy="${y+r*.42}" r="${r*.11}" fill="#fff" opacity=".85"/><path d="M${x-r*.95} ${y-r*.2} Q${x} ${y-r*1.25} ${x+r*.95} ${y-r*.2}" stroke="#1B1B2F" stroke-width="${eyes===1?2.6:2}" fill="none" stroke-linecap="round"/>`});
  const mouth=`<path d="M44 76 Q60 ${seed%2?88:70} 76 76" stroke="#1B1B2F" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 77 L53 83 L56 78Z M64 78 L67 83 L70 77Z" fill="#fff"/>`;
  return `<svg class="${cls||'mon'}" viewBox="-4 -6 128 116" aria-hidden="true"><defs><linearGradient id="mqSclera" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5DAE8"/><stop offset=".4" stop-color="#fff"/></linearGradient></defs><ellipse cx="60" cy="106" rx="38" ry="5" class="mon-shadow"/>${AV.clay(h+body)}<ellipse cx="42" cy="34" rx="11" ry="6" fill="#fff" opacity=".55" transform="rotate(-20 42 34)"/><circle cx="30" cy="46" r="3" fill="#fff" opacity=".6"/>${AV.clay(e)}${mouth}</svg>`;
}

/* ---------- 抓怪物：野生怪物、丟球、圖鑑、夥伴進化（原創怪物 MQ_MONS，畫法 MONART） ----------
   存檔（都在 math-quest-v1 裡）：S.dex{id:1 看過 / 2 抓到}、S.balls 球、S.sballs 高級球、S.mxp{id:經驗}、S.evo{id:1 已進化}、
   S.buddy 夥伴、S.day{d,n,got} 今天答對幾題、S.streak{last,n} 連續天數 */
const MONS=window.MQ_MONS||[],MA=window.MONART;
const WILD_HP=4,DAY_GOAL=20,EVO_XP=30,CATCH_RATE=.75;
S.dex=S.dex||{};S.mxp=S.mxp||{};S.evo=S.evo||{};S.buddy=S.buddy||null;
if(S.balls==null)S.balls=5;S.sballs=S.sballs||0;S.day=S.day||{d:'',n:0,got:0};S.streak=S.streak||{last:'',n:0};
/* 星幣與許願池：S.pts 星幣、S.wish [{id,t,p,st:'open'|'ask'|'done'|'idea',at}]、S.pin 爸媽密碼、S.dailyC 今天的每日挑戰是否完成、S.gbest 小遊戲最佳紀錄 */
S.pts=S.pts||0;S.wish=S.wish||[];S.pin=S.pin||'';S.dailyC=S.dailyC||'';S.gbest=S.gbest||{};
function addPts(n){if(n>0){S.pts=(S.pts||0)+n}return n}
const monById=id=>MONS.find(m=>m.id===id);
const monName=id=>{const m=monById(id);return m?(S.evo[id]&&m.evo?m.evo.n:m.n):''};
const monSvg=(id,cls)=>{const m=monById(id);if(!m||!MA)return '';return `<span class="dmon ${cls||''}">${MA.draw(m.spec,S.evo[id]&&m.evo?2:1)}</span>`};
const caughtN=()=>MONS.filter(m=>S.dex[m.id]===2).length;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function toast(t){const e=document.createElement('div');e.className='toast';e.innerHTML=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
function touchDay(){const t=today();if(S.day.d!==t){S.day={d:t,n:0,got:0}}
  if(S.streak.last!==t){const y=new Date(Date.now()-864e5),ys=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();S.streak.n=S.streak.last===ys?S.streak.n+1:1;S.streak.last=t;
    if(S.streak.n>0&&S.streak.n%7===0){S.sballs++;setTimeout(()=>toast(`🔥 連續 ${S.streak.n} 天！得到 1 顆 🌟 黃金球`),400)}}}
/* 答對一題：今日目標、夥伴經驗、野生怪物扣血 */
function onCorrect(){
  touchDay();S.day.n++;
  if(S.day.n>=DAY_GOAL&&!S.day.got){S.day.got=1;S.balls+=3;setTimeout(()=>toast('🎯 今天答對 20 題！得到 3 顆 🫧 抓抓球'),300)}
  if(S.buddy&&S.dex[S.buddy]===2)S.mxp[S.buddy]=(S.mxp[S.buddy]||0)+1;
  if(P&&P.wild&&P.wild.hp>0){P.wild.hp--;const w=$('.wild');if(w){w.outerHTML=wildBar();const m=$('.wild .dmon');if(m){m.classList.add('hit');}}}
}
function pickWild(g){
  const pool=MONS.filter(m=>m.g===g);if(!pool.length)return null;
  const fresh=pool.filter(m=>S.dex[m.id]!==2);const list=fresh.length&&Math.random()<.85?fresh:pool;
  const m=list[Math.floor(Math.random()*list.length)];if(!S.dex[m.id])S.dex[m.id]=1;return {id:m.id,hp:WILD_HP};
}
function wildBar(){const w=P.wild;return `<div class="wild ${w.hp?'':'tired'}">${monSvg(w.id)}<div class="winfo"><b>${w.hp?'野生的':'累了！'}${monName(w.id)}${S.dex[w.id]===2?' <small>已抓過</small>':''}</b>
  <div class="wpips">${Array.from({length:WILD_HP},(_,i)=>`<i class="${i<w.hp?'on':''}"></i>`).join('')}</div><small>${w.hp?`再答對 ${w.hp} 題，就能在過關時丟球抓牠`:'過關時丟球抓牠！'}</small></div></div>`}
/* 結算畫面：丟球區、進化 */
function catchPanel(p,win){
  if(!p.wild)return '';const w=p.wild,nm=monName(w.id);
  if(!win)return `<div class="catch run">${monSvg(w.id)}<p>${nm} 跑走了…過關就能再遇到牠！</p></div>`;
  if(w.hp>0)return `<div class="catch run">${monSvg(w.id)}<p>${nm} 還有力氣，跑走了！<br><small>下次多答對幾題就抓得到</small></p></div>`;
  return `<div class="catch" id="catchBox">${monSvg(w.id,'cm')}<p id="catchMsg"><b>${nm}</b> 累了，快丟球！</p>
    <div class="balls">${S.balls?`<button class="ballbtn" data-b="n">🫧 丟抓抓球 <small>剩 ${S.balls}</small></button>`:''}${S.sballs?`<button class="ballbtn super" data-b="s">🌟 黃金球 <small>剩 ${S.sballs}</small></button>`:''}</div>
    ${S.balls||S.sballs?'':'<p class="note">球用完了！每天答對 20 題可以拿 3 顆抓抓球。</p>'}</div>`;
}
function bindCatch(p){
  const box=$('#catchBox');if(!box)return;const w=p.wild;
  box.querySelectorAll('.ballbtn').forEach(b=>b.onclick=()=>{
    const sup=b.dataset.b==='s';if(sup){if(!S.sballs)return;S.sballs--}else{if(!S.balls)return;S.balls--}
    const ok=sup||Math.random()<CATCH_RATE;save();sfx.tap();
    box.querySelector('.balls').innerHTML='';const mon=box.querySelector('.dmon');mon.classList.add('inball');
    const ball=document.createElement('span');ball.className='pball'+(sup?' super':'');box.insertBefore(ball,mon);
    setTimeout(()=>{
      if(ok){const first=S.dex[w.id]!==2;S.dex[w.id]=2;if(first&&!S.buddy)S.buddy=w.id;if(!first)S.balls++;addPts(first?10:2);save();sfx.win();confetti();
        ball.classList.add('done');$('#catchMsg').innerHTML=first?`🎉 抓到了！<b>${monName(w.id)}</b> 加入圖鑑（${caughtN()}/${MONS.length}）`:`又抓到 <b>${monName(w.id)}</b> 一次！牠送你 1 顆 🫧 抓抓球`;
        if(first)box.insertAdjacentHTML('beforeend',`<button class="say" id="bSeeDex">📕 看圖鑑</button>`);const sd=$('#bSeeDex');if(sd)sd.onclick=()=>{pushNav();showDex(world(p.g).g)}}
      else{ball.remove();mon.classList.remove('inball');mon.classList.add('pop');sfx.bad();$('#catchMsg').innerHTML=`差一點！<b>${monName(w.id)}</b> 跳出來了，再丟一次！`;
        box.querySelector('.balls').innerHTML=(S.balls?`<button class="ballbtn" data-b="n">🫧 丟抓抓球 <small>剩 ${S.balls}</small></button>`:'')+(S.sballs?`<button class="ballbtn super" data-b="s">🌟 黃金球 <small>剩 ${S.sballs}</small></button>`:'')||'<p class="note">球用完了！每天答對 20 題可以拿 3 顆抓抓球。</p>';bindCatch(p)}
    },1900)});
}
function evoPanel(){
  const b=S.buddy,m=b&&monById(b);if(!m||!m.evo||S.evo[b]||(S.mxp[b]||0)<EVO_XP||S.dex[b]!==2)return '';
  S.evo[b]=1;save();
  return `<div class="evo"><div class="evrow"><span class="evfrom">${MA.draw(m.spec,1)}</span><span class="evarr">✨</span><span class="evto">${MA.draw(m.spec,2)}</span></div><p>🎉 <b>${m.n}</b> 進化成 <b>${m.evo.n}</b> 了！</p></div>`;
}
/* 圖鑑 */
function showDex(g){
  view='dex';g=g||(S.last||2);const w=world(g)||W[0];setTheme(w);
  const list=MONS.filter(m=>m.g===w.g);
  app.innerHTML=`<section class="screen">
    <div class="bar"><button class="bar-btn" id="bBack" aria-label="返回">‹</button><div class="grow"><b>📕 怪物圖鑑</b><small>抓到 ${caughtN()} / ${MONS.length} 隻</small></div><span class="pill sm">🫧 ${S.balls}　🌟 ${S.sballs}</span></div>
    <div class="tchips">${W.map(x=>`<button class="tchip ${x.g===w.g?'on':''}" data-g="${x.g}">${x.icon} ${x.name}</button>`).join('')}</div>
    <p class="note">在 ${w.name} 的小關卡會遇到這些怪物。答對題目讓牠累了，過關時就能丟球抓牠！</p>
    <div class="dexgrid">${list.map(m=>{const st=S.dex[m.id]||0;return `<button class="dexcard s${st} ${S.buddy===m.id?'buddy':''}" data-id="${m.id}">${monSvg(m.id)}<span>${st?monName(m.id):'？？？'}</span>${S.buddy===m.id?'<em>夥伴</em>':''}${S.evo[m.id]?'<i>★</i>':''}</button>`}).join('')}</div>
    <p class="note">選一隻抓到的怪物當夥伴，牠會跟著你答題變強，有些還會進化喔！</p>
  </section>`;
  $('#bBack').onclick=()=>{history.state&&history.state.mq?history.back():showHome()};
  app.querySelectorAll('.tchip[data-g]').forEach(b=>b.onclick=()=>{sfx.tap();showDex(+b.dataset.g)});
  app.querySelectorAll('.dexcard').forEach(b=>b.onclick=()=>{sfx.tap();monInfo(b.dataset.id,w.g)});
  window.scrollTo(0,0);
}
function monInfo(id,g){
  if($('.modal'))return;const m=monById(id),st=S.dex[id]||0;
  const d=document.createElement('div');d.className='modal';
  const xp=S.mxp[id]||0,ev=!!S.evo[id];
  d.innerHTML=st===2?`<div class="mbox pick"><div class="dexbig">${monSvg(id)}</div><h3>${monName(id)}</h3><p>${m.d}</p>
      ${m.evo?(ev?`<p class="note">⭐ 已經進化了！（原本是 ${m.n}）</p>`:`<p class="note">當夥伴答對 ${EVO_XP} 題就會進化：${xp}/${EVO_XP}</p><div class="wbar"><i style="width:${Math.min(100,xp/EVO_XP*100)}%;background:var(--wc)"></i></div>`):'<p class="note">這隻不會進化，但牠很可愛！</p>'}
      ${S.buddy===id?'<p class="note">✅ 現在是你的夥伴</p>':'<button class="big-btn" id="bBuddy">⭐ 設為夥伴</button>'}<button class="big-btn ghost" id="bClose">關閉</button></div>`
    :`<div class="mbox pick"><div class="dexbig">${monSvg(id,st?'gray':'sil')}</div><h3>${st?m.n:'還沒遇到的怪物'}</h3><p class="note">${st?'遇到過了，還沒抓到。答對題目讓牠累了，再丟球抓牠！':'去這個世界的小關卡闖關，就有機會遇到牠。'}</p><button class="big-btn ghost" id="bClose">關閉</button></div>`;
  document.body.appendChild(d);d.onclick=e=>{if(e.target===d)d.remove()};$('#bClose').onclick=()=>d.remove();
  const bb=$('#bBuddy');if(bb)bb.onclick=()=>{S.buddy=id;save();sfx.ok();d.remove();showDex(g)};
}

/* ---------- 導覽（支援手機返回鍵） ---------- */
let view='home', cur={g:null}, P=null;
function pushNav(){if(!(history.state&&history.state.mq))history.pushState({mq:1},'')}
window.addEventListener('popstate',()=>{
  if(view==='play'){if(confirm('要離開這一關嗎？這一關的進度不會保存。')){P=null;showWorld(cur.g)}pushNav();return}
  if(view==='table'&&tableFrom==='home'){stopSay();showHome();return}
  if(view==='result'||view==='book'||view==='table'){stopSay();showWorld(cur.g);pushNav();return}
  if(view==='games'&&window.MQG&&MQG.playing()){MQG.hub();pushNav();return}
  if(['world','wardrobe','dex','games','wish'].includes(view)){showHome();return}
});

function stars3(n,cls){let s='';for(let i=0;i<3;i++)s+=`<span class="${i<n?'st on':'st'}">★</span>`;return `<span class="stars ${cls||''}">${s}</span>`}

/* ---------- 首頁：自選年級 ---------- */
let homeAsked=false;
function showHome(){
  view='home';P=null;document.documentElement.style.setProperty('--wc','#E07A00');document.documentElement.style.setProperty('--wd','#A85A00');
  const total=W.reduce((a,w)=>a+worldStars(w),0);
  app.innerHTML=`<section class="screen home">
    <header class="hero">
      <div class="logo">${S.kid?AV.svg(S.kid,S.wear,'av hero-av'):monster('#FF9F1C',7,'mon logo-mon')}${S.buddy&&S.dex[S.buddy]===2?monSvg(S.buddy,'herobuddy'):''}</div>
      <h1>數學大冒險</h1>
      ${CL?`<div class="acct">${CL.chip()}</div>`:''}
      <button class="kname" id="bName">${S.name?`${S.kid==='boy'?'👦':'👧'} ${myName()} 的冒險 ✏️`:'✏️ 寫上你的名字'}</button>
      <p>選一個年級出發！五個世界都已開放。</p>
      <div class="pill">★ 已收集 ${total} 顆星星</div>
      <div class="hbtns"><button class="dressbtn" id="bDress">👕 換裝 ${S.got}/${AV.TOTAL}</button><button class="dressbtn dexbtn" id="bDex">📕 圖鑑 ${caughtN()}/${MONS.length}</button></div>
      <div class="daily"><span>🎯 今天答對 <b>${S.day.d===today()?S.day.n:0}</b>/${DAY_GOAL} 題${S.day.d===today()&&S.day.got?' ✅':'，達成送 3 顆抓抓球'}</span><span>🫧 ${S.balls}　🌟 ${S.sballs}</span></div>
    </header>
    <div class="hub">
      <button class="hubcard daily-c ${S.dailyC===today()?'done':''}" id="bDaily"><span class="hi">📅</span><span class="ht"><b>每日挑戰</b><small>${S.dailyC===today()?'今天完成了！明天再來 ✅':`${world(S.last||2).name}・8 題，完成送 30 🪙＋1 🫧`}</small></span></button>
      <button class="hubcard games-c" id="bGames"><span class="hi">🎮</span><span class="ht"><b>小遊戲</b><small>商店・打地鼠・披薩・時鐘</small></span></button>
      <button class="hubcard wish-c" id="bWish"><span class="hi">🌠</span><span class="ht"><b>許願池</b><small>🪙 ${S.pts} 個星幣</small></span></button>
      <button class="hubcard table-c" id="bTimes"><span class="hi">📖</span><span class="ht"><b>九九乘法表</b><small>每一排都有圖、口訣和唸給你聽</small></span></button>
    </div>
    <div class="worlds">${W.map(w=>{const s=worldStars(w),max=w.maps.length*12;const cleared=w.maps.filter((m,mi)=>star(w.g,mi,3)>0).length;
      return `<button class="wcard" data-g="${w.g}" style="--c:${w.color};--d:${w.dark}">
        <span class="wicon">${w.icon}</span>
        <span class="wtxt"><b>${w.name}</b><small>${w.sub}・${w.maps.length} 張地圖</small>
        <span class="wbar"><i style="width:${Math.round(s/max*100)}%"></i></span>
        <small>★ ${s}/${max}　地圖 ${cleared}/${w.maps.length}</small></span>
        <span class="go">›</span></button>`}).join('')}</div>
    <div class="tools">
      <button class="tbtn" id="bInstall">📲 裝到手機</button>
      <button class="tbtn" id="bBackup">💾 備份進度</button>
      <button class="tbtn" id="bSound">${S.sound?'🔊 音效開':'🔈 音效關'}</button>
      <button class="tbtn" id="bReset">🗑️ 重新開始</button>
    </div>
    <p class="foot">進度只存在這支手機（瀏覽器）裡，不會上傳。</p>
  </section>`;
  app.querySelectorAll('.wcard').forEach(b=>b.onclick=()=>{sfx.tap();S.last=+b.dataset.g;save();pushNav();showWorld(+b.dataset.g)});
  $('#bInstall').onclick=showInstall;
  $('#bBackup').onclick=showBackup;
  $('#bName').onclick=()=>{sfx.tap();askName()};
  $('#bDaily').onclick=()=>{sfx.tap();if(S.dailyC===today()&&!confirm('今天已經完成了，要再玩一次嗎？（不會再送獎勵）'))return;startDaily(S.last||2)};
  $('#bTimes').onclick=()=>{sfx.tap();pushNav();showTable(2,2,[],'home')};
  $('#bGames').onclick=()=>{sfx.tap();pushNav();MQG.hub()};
  $('#bWish').onclick=()=>{sfx.tap();pushNav();MQG.wish()};
  $('#bDex').onclick=()=>{sfx.tap();pushNav();showDex(S.last||2)};
  $('#bDress').onclick=()=>{sfx.tap();if(!S.kid)return showPicker();pushNav();showWardrobe()};
  $('#bSound').onclick=()=>{S.sound=!S.sound;save();showHome()};
  $('#bReset').onclick=()=>{if(confirm('確定要清除所有星星和錯題紀錄嗎？（配件和抓到的怪物也會清除）')&&confirm('真的要清除嗎？清除後無法復原。')){S={v:1,stars:{},wrong:[],sound:S.sound,last:null,solved:0,kid:S.kid,name:S.name,wear:{},got:0,dex:{},mxp:{},evo:{},buddy:null,balls:5,sballs:0,day:{d:'',n:0,got:0},streak:{last:'',n:0},pts:0,wish:S.wish,pin:S.pin,dailyC:'',gbest:{}};save();showHome()}};
  window.scrollTo(0,0);
  if(CL)CL.bind(app);
  if(CL&&CL.user()&&!S.name){S.name=cleanName(CL.user());save();const b=$('#bName');if(b)b.textContent=`${S.kid==='boy'?'👦':'👧'} ${myName()} 的冒險 ✏️`}
  if(CL&&!CL.user()&&!homeAsked){homeAsked=true;CL.first(()=>{if(!S.kid)showPicker()});return}
  if(!S.kid)showPicker();
}

const escH=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cleanName=t=>String(t||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,10);
const myName=()=>S.name?escH(S.name):'';
function askName(after){
  if($('.modal'))return;
  const d=document.createElement('div');d.className='modal';
  d.innerHTML=`<div class="mbox pick"><h3>✏️ 你的名字</h3><p class="note">寫上自己的名字（最多 10 個字）</p>
    <input class="nmin" id="nmIn" maxlength="10" autocomplete="off" placeholder="例如：小明" value="${myName()}">
    <button class="big-btn" id="nmOk">好了</button><button class="big-btn ghost" id="nmNo">取消</button></div>`;
  document.body.appendChild(d);const i=$('#nmIn');setTimeout(()=>i.focus(),50);
  const ok=()=>{S.name=cleanName(i.value);save();sfx.ok();d.remove();(after||showHome)()};
  $('#nmOk').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()};$('#nmNo').onclick=()=>d.remove();
}

/* ---------- 備份／還原進度（換手機、重裝 App 也能找回星星和配件） ---------- */
const enc=o=>'MQ1-'+btoa(unescape(encodeURIComponent(JSON.stringify(o))));
function dec64(t){t=(t||'').trim().replace(/\s+/g,'');if(!t.startsWith('MQ1-'))return null;try{return JSON.parse(decodeURIComponent(escape(atob(t.slice(4)))))}catch(e){return null}}
function showBackup(){
  if($('.modal'))return;
  const code=enc({v:1,stars:S.stars,got:S.got,kid:S.kid||null,name:S.name||'',wear:S.wear||{},solved:S.solved||0,dex:S.dex,mxp:S.mxp,evo:S.evo,buddy:S.buddy,balls:S.balls,sballs:S.sballs,pts:S.pts,wish:S.wish,pin:S.pin});
  const d=document.createElement('div');d.className='modal';
  d.innerHTML=`<div class="mbox"><h3>💾 備份進度</h3>
    <p class="note">把這串備份碼存起來（傳給自己、貼到記事本都可以）。換手機或重新安裝 App 後，貼回來就能找回星星和配件。</p>
    <textarea class="bkcode" id="bkCode" readonly>${code}</textarea>
    <button class="big-btn" id="bkCopy">複製備份碼</button>
    <h4>還原進度</h4><textarea class="bkcode" id="bkIn" placeholder="把備份碼貼在這裡"></textarea>
    <p class="note" id="bkMsg"></p>
    <button class="big-btn ghost" id="bkRestore">還原</button>
    <button class="big-btn ghost" id="bkClose">關閉</button></div>`;
  document.body.appendChild(d);
  d.onclick=e=>{if(e.target===d)d.remove()};$('#bkClose').onclick=()=>d.remove();
  $('#bkCopy').onclick=async()=>{const t=$('#bkCode');let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(e){t.select();try{ok=document.execCommand('copy')}catch(e2){}}
    $('#bkCopy').textContent=ok?'已複製 ✓':'請長按上面的文字複製'};
  $('#bkRestore').onclick=()=>{const o=dec64($('#bkIn').value);const m=$('#bkMsg');
    if(!o||typeof o.stars!=='object'){m.textContent='這不是正確的備份碼，請再貼一次。';return}
    if(!confirm('要還原這份備份嗎？星星會取兩邊比較多的，配件也會補齊。'))return;
    Object.keys(o.stars).forEach(k=>{if((o.stars[k]||0)>(S.stars[k]||0))S.stars[k]=o.stars[k]});
    S.got=Math.min(AV.TOTAL,Math.max(S.got||0,o.got||0,clearedCount()));
    if(o.kid)S.kid=o.kid;if(o.name)S.name=cleanName(o.name);if(o.wear&&Object.keys(o.wear).length)S.wear=o.wear;S.solved=Math.max(S.solved||0,o.solved||0);
    if(o.dex)Object.keys(o.dex).forEach(k=>{if((o.dex[k]||0)>(S.dex[k]||0))S.dex[k]=o.dex[k]});if(o.mxp)Object.keys(o.mxp).forEach(k=>{S.mxp[k]=Math.max(S.mxp[k]||0,o.mxp[k]||0)});if(o.evo)Object.assign(S.evo,o.evo);if(o.buddy&&!S.buddy)S.buddy=o.buddy;S.balls=Math.max(S.balls,o.balls||0);S.sballs=Math.max(S.sballs,o.sballs||0);S.pts=Math.max(S.pts||0,o.pts||0);if(o.wish&&o.wish.length&&!S.wish.length)S.wish=o.wish;if(o.pin&&!S.pin)S.pin=o.pin;
    save();d.remove();showHome();alert('還原完成！');};
}

/* ---------- 選角色 ---------- */
function showPicker(){
  if($('.modal'))return;
  const d=document.createElement('div');d.className='modal';
  d.innerHTML=`<div class="mbox pick"><h3>選一個你的冒險夥伴</h3><p class="note">每過一關，就能拿到一個裝扮的配件！</p>
    <input class="nmin" id="pkName" maxlength="10" autocomplete="off" placeholder="寫上你的名字" value="${myName()}">
    ${CL&&!CL.user()?`<p class="note">已經有帳號了？ <button class="cl-chip" id="pkLogin">☁️ 登入</button></p>`:''}
    <div class="kids"><button class="kid" data-k="boy">${AV.svg('boy',{},'av')}<b>男生</b></button><button class="kid" data-k="girl">${AV.svg('girl',{},'av')}<b>女生</b></button></div></div>`;
  document.body.appendChild(d);
  const pl=$('#pkLogin');if(pl)pl.onclick=()=>{d.remove();CL.ui('login',()=>{if(!S.kid)showPicker()})};
  d.querySelectorAll('.kid').forEach(b=>b.onclick=()=>{sfx.ok();S.kid=b.dataset.k;const n=cleanName($('#pkName').value);if(n)S.name=n;save();d.remove();showHome()});
}

/* ---------- 換裝 ---------- */
function showWardrobe(tab){
  view='wardrobe';tab=tab||'fit';
  const got=Array.from({length:S.got},(_,i)=>AV.item(i)),list=got.filter(it=>tab==='all'||it.slot===tab);
  const fits=AV.fitList(S.kid),fOpen=AV.fitOpen(S.got),fit=S.wear.fit|0;
  app.innerHTML=`<section class="screen">
    <div class="bar"><button class="bar-btn" id="bBack" aria-label="返回">‹</button><div class="grow"><b>👕 換裝</b><small>服裝 ${fOpen} / ${AV.FIT_N} 套・配件 ${S.got} / ${AV.TOTAL} 個</small></div></div>
    <div class="wpreview">${AV.svg(S.kid,S.wear,'av wav')}
      <div class="wkid"><button class="tchip ${S.kid==='boy'?'on':''}" data-k="boy">男生</button><button class="tchip ${S.kid==='girl'?'on':''}" data-k="girl">女生</button><button class="tchip" id="bUndress">配件全部拿掉</button></div>
      <button class="kname" id="bName">${S.name?`${myName()} ✏️`:'✏️ 寫上你的名字'}</button></div>
    <div class="tchips wtabs">${[['fit','👕 服裝'],['all','全部配件']].concat(AV.SLOTS).map(([k,n])=>`<button class="tchip ${tab===k?'on':''}" data-tab="${k}">${n}</button>`).join('')}</div>
    ${tab==='fit'?`<div class="wgrid">${fits.map((f,i)=>i<fOpen?`<button class="witem wfit ${fit===i?'on':''}" data-fit="${i}">${AV.svg(S.kid,{fit:i},'av mini')}<span>${f.n}</span></button>`
        :`<div class="witem wfit lock" aria-label="還沒解鎖">${AV.svg(S.kid,{fit:i},'av mini')}<span>🔒 再過 ${i*4-S.got} 關</span></div>`).join('')}</div>
      <p class="note wleft">${S.kid==='girl'?'女生':'男生'}有 ${AV.FIT_N} 套服裝。${fOpen<AV.FIT_N?'每拿到 4 個配件（第一次過 4 關），就多一套新服裝！':'🏆 全部服裝都收集完了！'}</p>`
    :S.got?`<div class="wgrid">${list.map(it=>`<button class="witem ${S.wear[it.slot]===it.i?'on':''}" data-i="${it.i}">${AV.svg(S.kid,{fit,[it.slot]:it.i},'av mini')}<span>${it.name}</span></button>`).join('')}</div>`
      :`<div class="empty"><p>還沒有配件喔！<br>去闖關，每過一關就能拿到一個 🎁</p></div>`}
    ${tab==='fit'?'':S.got<AV.TOTAL?`<p class="note wleft">還有 ${AV.TOTAL-S.got} 個配件等你來拿，繼續闖關吧！</p>`:'<p class="note wleft">🏆 全部配件都收集完了！</p>'}
  </section>`;
  $('#bBack').onclick=()=>{history.state&&history.state.mq?history.back():showHome()};
  app.querySelectorAll('.wkid [data-k]').forEach(b=>b.onclick=()=>{S.kid=b.dataset.k;save();showWardrobe(tab)});
  $('#bUndress').onclick=()=>{S.wear=S.wear.fit?{fit:S.wear.fit}:{};save();showWardrobe(tab)};
  app.querySelectorAll('.wfit[data-fit]').forEach(b=>b.onclick=()=>{sfx.tap();const i=+b.dataset.fit;if(i)S.wear.fit=i;else delete S.wear.fit;save();showWardrobe(tab)});
  $('#bName').onclick=()=>askName(()=>showWardrobe(tab));
  app.querySelectorAll('.wtabs .tchip').forEach(b=>b.onclick=()=>showWardrobe(b.dataset.tab));
  app.querySelectorAll('.witem[data-i]').forEach(b=>b.onclick=()=>{sfx.tap();const it=AV.item(+b.dataset.i);if(S.wear[it.slot]===it.i)delete S.wear[it.slot];else S.wear[it.slot]=it.i;save();showWardrobe(tab)});
  window.scrollTo(0,0);
}

/* ---------- 九九乘法表教學 ---------- */
const TIPS={0:'0 乘任何數，答案都是 0。',1:'1 乘任何數，答案就是那個數。',2:'2 的乘法答案都是雙數，每次多 2。',3:'每次多 3：3、6、9、12、15…',
  4:'4 的乘法，是 2 的乘法的兩倍。',5:'5 的乘法，答案的個位不是 5 就是 0。',6:'6 的乘法，是 3 的乘法的兩倍。',
  7:'每次多 7。想不起來時可以交換：7 × 3 和 3 × 7 一樣。',8:'8 的乘法，是 4 的乘法的兩倍。',9:'9 的乘法：答案的十位和個位加起來都是 9（例如 9 × 4 = 36，3 + 6 = 9）。'};
function dotsHTML(a,b){ // b 組，每組 a 個
  if(a===0)return `<div class="tgrps">${Array(b).fill('<span class="grp empty">0</span>').join('')}</div>`;
  return `<div class="tgrps">${Array.from({length:b},()=>`<span class="grp" style="grid-template-columns:repeat(${Math.min(a,5)},12px)">${'<i></i>'.repeat(a)}</span>`).join('')}</div>`;
}
let tableFrom='world';
// 口訣唸法：2×1=2 唸「二一二」、2×5=10 唸「二五一十」，不唸乘、等於
const ZD='零一二三四五六七八九';
const kj=(a,b)=>{const p=a*b,t=Math.floor(p/10),o=p%10;return ZD[a]+ZD[b]+(p<10?ZD[p]:p===10?'一十':(t>1?ZD[t]:'')+'十'+(o?ZD[o]:''))};
function showTable(g,focus,rows,from){
  view='table';tableFrom=from||'world';cur.g=g;const w=world(g);setTheme(w);rows=rows||[];
  let r=focus==null?2:focus,c=1;
  app.innerHTML=`<section class="screen ttab">
    <div class="bar"><button class="bar-btn" id="bBack" aria-label="返回">‹</button><div class="grow"><b>📖 九九乘法表</b><small>點一個數字，看看它的乘法</small></div></div>
    <div class="tchips">${[2,3,4,5,6,7,8,9,1,0].map(n=>`<button class="tchip ${rows.includes(n)?'hl':''}" data-n="${n}">${n} 的乘法</button>`).join('')}</div>
    <div class="tcard"><div class="tline" id="tLine"></div><div id="tDots"></div><p class="tsay" id="tSay"></p>
      <div class="tnav"><button class="say" id="tPrev">◀</button><button class="say" id="tSpeak">🔊 唸這一句</button><button class="say" id="tNext">▶</button></div></div>
    <div class="trow" id="tRow"></div>
    <div class="ttip" id="tTip"></div>
    <div class="tbtns"><button class="big-btn ghost" id="tAll">🔊 唸整排</button></div>
    <h3 class="th3">九九乘法表</h3>
    <div class="tgridwrap"><table class="tgrid"><tr><th>×</th>${[1,2,3,4,5,6,7,8,9].map(j=>`<th>${j}</th>`).join('')}</tr>
      ${[1,2,3,4,5,6,7,8,9].map(i=>`<tr><th>${i}</th>${[1,2,3,4,5,6,7,8,9].map(j=>`<td data-r="${i}" data-c="${j}">${i*j}</td>`).join('')}</tr>`).join('')}</table></div>
    <p class="note">橫的一排是「幾的乘法」，例如第 2 排就是 2 的乘法。交換兩個數答案一樣，所以表格沿著斜線對稱。</p>
  </section>`;
  const paint=()=>{
    $('#tLine').innerHTML=`${r} × ${c} = <b>${r*c}</b>`;
    $('#tDots').innerHTML=dotsHTML(r,c);
    $('#tSay').textContent=`${c} 個 ${r}，是 ${r*c}`;
    $('#tRow').innerHTML=[1,2,3,4,5,6,7,8,9].map(j=>`<button class="tl ${j===c?'on':''}" data-c="${j}">${r} × ${j} = ${r*j}</button>`).join('');
    $('#tRow').querySelectorAll('.tl').forEach(b=>b.onclick=()=>{c=+b.dataset.c;paint();say(kj(r,c))});
    $('#tTip').innerHTML='💡 '+TIPS[r];
    app.querySelectorAll('.tchip').forEach(b=>b.classList.toggle('on',+b.dataset.n===r));
    app.querySelectorAll('.tgrid td').forEach(td=>{const i=+td.dataset.r,j=+td.dataset.c;td.className=(i===r&&j===c)?'cur':(i===r)?'row':''});
  };
  app.querySelectorAll('.tchip').forEach(b=>b.onclick=()=>{sfx.tap();r=+b.dataset.n;c=1;paint()});
  app.querySelectorAll('.tgrid td').forEach(td=>td.onclick=()=>{r=+td.dataset.r;c=+td.dataset.c;paint();say(kj(r,c))});
  $('#tPrev').onclick=()=>{c=c>1?c-1:9;paint()};$('#tNext').onclick=()=>{c=c<9?c+1:1;paint()};
  $('#tSpeak').onclick=()=>say(kj(r,c));
  $('#tAll').onclick=()=>say([1,2,3,4,5,6,7,8,9].map(j=>kj(r,j)).join('，'));
  $('#bBack').onclick=()=>{stopSay();tableFrom==='home'?(history.state&&history.state.mq?history.back():showHome()):showWorld(g)};
  paint();window.scrollTo(0,0);
}

/* ---------- 世界：地圖列表 ---------- */
function setTheme(w){document.documentElement.style.setProperty('--wc',w.color);document.documentElement.style.setProperty('--wd',w.dark)}
function showWorld(g){
  view='world';cur.g=g;P=null;const w=world(g);setTheme(w);
  const nb=bookOf(g).length;
  app.innerHTML=`<section class="screen">
    <div class="bar"><button class="bar-btn" id="bBack" aria-label="回首頁">‹</button><div class="grow"><b>${w.icon} ${w.name}</b><small>${w.sub}</small></div><span class="pill sm">★ ${worldStars(w)}</span></div>
    <button class="bookbtn" id="bBook">📒 錯題本 <b>${nb}</b> 題 ${nb?'<span>去複習 ›</span>':'<span>目前沒有錯題</span>'}</button>
    ${w.maps.some(m=>m.lesson)?'<button class="bookbtn" id="bTable">📖 九九乘法表 <span>先學一學 ›</span></button>':''}
    <div class="path">${w.maps.map((m,mi)=>{const open=mapOpen(g,mi);const done=star(g,mi,3)>0;
      return `<div class="mcard ${open?'':'locked'} ${done?'done':''}">
        <div class="mhead"><span class="micon">${open?m.icon:'🔒'}</span><div><small>地圖 ${mi+1}</small><b>${m.t}</b><p>${m.d}</p></div></div>
        ${open&&m.lesson?`<button class="lessonbtn" data-mi="${mi}">📖 先學 ${m.lesson.filter(n=>n>1).join('、')} 的乘法</button>`:''}
        ${open?`<div class="levels">${[0,1,2,3].map(li=>{const o=lvOpen(g,mi,li),s=star(g,mi,li);
          return `<button class="lv ${li===3?'boss':''} ${o?'':'off'} ${s?'clear':''}" data-mi="${mi}" data-li="${li}" ${o?'':'disabled'}>
            ${li===3?monster(w.color,g*7+mi,'mon mini'):`<span class="lvn">${li+1}</span>`}
            <span class="lvt">${li===3?m.boss:LV_NAME[li]}</span>${o?stars3(s,'sm'):'<span class="lock">🔒</span>'}</button>`}).join('')}</div>`
        :`<p class="lockmsg">打敗「${w.maps[mi-1].boss}」就能解鎖</p>`}
      </div>`}).join('<div class="link"></div>')}</div>
  </section>`;
  $('#bBack').onclick=()=>{history.state&&history.state.mq?history.back():showHome()};
  $('#bBook').onclick=()=>{showBook(g)};
  const bt=$('#bTable');if(bt)bt.onclick=()=>{sfx.tap();pushNav();showTable(g,2)};
  app.querySelectorAll('.lessonbtn').forEach(b=>b.onclick=()=>{sfx.tap();pushNav();const L=w.maps[+b.dataset.mi].lesson;showTable(g,L[0],L)});
  app.querySelectorAll('.lv:not(.off)').forEach(b=>b.onclick=()=>{sfx.tap();startLevel(g,+b.dataset.mi,+b.dataset.li)});
  // 捲到目前進行中的地圖
  const firstOpen=[...app.querySelectorAll('.mcard')].filter(x=>!x.classList.contains('locked')&&!x.classList.contains('done')).shift();
  if(firstOpen&&firstOpen!==app.querySelector('.mcard'))setTimeout(()=>firstOpen.scrollIntoView({block:'center',behavior:'smooth'}),60);else window.scrollTo(0,0);
}

/* ---------- 出題 ---------- */
function gensFor(m,li){if(li===3)return m.gens;const L=m.gens.length;return m.gens.slice(Math.round(li*L/3),Math.round((li+1)*L/3))}
const MC_RATE=0.25, TF_RATE=0.12;   // 部分填答題改成四選一或判斷對錯
/* 出題：同一種題型不連續出現，一關裡同一種最多出 cap 次 */
function pickGen(gens,seen){
  const h=seen.hist||(seen.hist=[]),cnt=seen.cnt||(seen.cnt=new Map()),cap=Math.max(2,Math.ceil(NORMAL_Q/gens.length)+1);
  let ok=gens.filter(g=>g!==h[h.length-1]&&(cnt.get(g)||0)<cap);
  if(!ok.length)ok=gens.filter(g=>g!==h[h.length-1]);if(!ok.length)ok=gens;
  const g=ok[Math.floor(Math.random()*ok.length)];h.push(g);cnt.set(g,(cnt.get(g)||0)+1);return g;
}
function makeQ(gens,seen){let q,k=0;const g=pickGen(gens,seen);do{q=g();k++}while(k<12&&seen.has(q.q+(q.fig||'')));seen.add(q.q+(q.fig||''));
  if(q.a.t==='mc')return q;const r=Math.random();
  if(r<TF_RATE){const t=U.toTF(q);if(t!==q)return t}
  return r<TF_RATE+MC_RATE?U.toMC(q):q}
function startLevel(g,mi,li){
  const w=world(g),m=w.maps[mi],gens=gensFor(m,li);const seen=new Set();
  P={mode:li===3?'boss':'level',g,mi,li,gens,seen,queue:[],idx:0,first:0,total:0,hearts:BOSS_HEARTS,hp:BOSS_HP,cleared:0,reviewFixed:0};
  if(P.mode==='level'){P.wild=pickWild(g);save()}
  if(P.mode==='level'){
    for(let i=0;i<NORMAL_Q;i++)P.queue.push(makeQ(gens,seen));
    // 錯題再出現：同年級錯題（優先同一張地圖）插進這一關
    const book=bookOf(g).sort((a,b)=>(b.mi===mi)-(a.mi===mi)||a.t-b.t).slice(0,REVIEW_IN_LEVEL);
    book.forEach((r,i)=>P.queue.splice(3+i*3,0,Object.assign({},r,{review:r.id})));
  }else{P.queue.push(makeQ(gens,seen))}
  view='play';renderQ();
}
/* 每日挑戰：今天開放的地圖裡隨機出 8 題；第一次完成（≥1 星）送 30 星幣＋1 顆抓抓球 */
function startDaily(g){
  const w=world(g);let gens=[];w.maps.forEach((m,mi)=>{if(mapOpen(g,mi))gens=gens.concat(m.gens)});if(!gens.length)gens=w.maps[0].gens;
  const seen=new Set();P={mode:'level',daily:true,g,mi:-1,li:-1,gens,seen,queue:[],idx:0,first:0,total:0,hearts:BOSS_HEARTS,hp:BOSS_HP,cleared:0,reviewFixed:0};
  for(let i=0;i<NORMAL_Q;i++)P.queue.push(makeQ(gens,seen));P.wild=pickWild(g);save();
  view='play';renderQ();
}
function startReview(g){
  const list=shuffle(bookOf(g)).slice(0,10);if(!list.length)return;
  P={mode:'review',g,mi:-1,li:-1,queue:list.map(r=>Object.assign({},r,{review:r.id})),idx:0,first:0,total:0,reviewFixed:0,seen:new Set()};
  view='play';renderQ();
}

/* ---------- 作答畫面 ---------- */
function ansText(a){
  const u=a.u?(a.u==='%'?'%':' '+a.u):'';
  if(a.t==='num')return dec(a.v)+u;
  if(a.t==='multi')return a.parts.map(p=>`${p.pre||''} ${dec(p.v)} ${p.suf||''}`).join(' ');
  if(a.t==='mc')return a.opts[a.v];
  if(a.needMix)return frv(a.n,a.d,{mix:true});
  if(a.reduce)return frv(a.n,a.d,{reduce:true,mix:a.mix})+u;
  if(a.mix&&a.n>a.d)return `${fr(a.n,a.d)} 或 ${frv(a.n,a.d,{mix:true})}`;
  return fr(a.n,a.d);
}
function boxes(a){
  const unit=a.u?`<span class="lab">${a.u}</span>`:'';
  if(a.t==='num')return {html:`<div class="ans"><div class="box wide" data-i="0"></div>${unit}</div>`,n:1,first:0};
  if(a.t==='multi')return {html:`<div class="ans">${a.parts.map((p,i)=>`${p.pre?`<span class="lab">${p.pre}</span>`:''}<div class="box" data-i="${i}"></div>${p.suf?`<span class="lab">${p.suf}</span>`:''}`).join('')}</div>`,n:a.parts.length,first:0};
  if(a.t==='frac')return {html:`<div class="ans">${a.mix?`<div class="box" data-i="0"></div>`:''}<div class="fbox"><div class="box" data-i="1"></div><i></i><div class="box" data-i="2"></div></div>${unit}</div><p class="hint">${a.mix?(a.needMix?'左邊格子填整數，右邊填分子（上）和分母（下）':'左邊格子填整數，沒有整數就空著'):'上面填分子，下面填分母'}</p>`,n:3,first:a.mix&&a.needMix?0:1};
  return {html:'',n:0};
}
function hud(){
  if(P.mode==='boss')return `<div class="hearts">${[0,1,2].map(i=>`<span class="${i<P.hearts?'h on':'h'}">♥</span>`).join('')}</div>`;
  if(P.mode==='review')return `<span class="pill sm">📒 錯題複習 ${P.idx+1}/${P.queue.length}</span>`;
  const n=P.queue.length;return `<div class="prog"><i style="width:${P.idx/n*100}%"></i></div><span class="cnt">${P.idx+1}/${n}</span>`;
}
function renderQ(){
  stopSay();
  document.querySelectorAll('.confetti').forEach(x=>x.remove());
  const w=world(P.g);const q=P.queue[P.idx];P.q=q;P.vals=['','',''];P.done=false;
  const B=boxes(q.a);P.cur=B.first;
  const m=P.mi>=0?w.maps[P.mi]:null;
  const top=P.mode==='boss'?`<div class="arena">${monster(w.color,P.g*7+P.mi,'mon big')}<div class="bossinfo"><b>${m.boss}</b><div class="hp"><i style="width:${P.hp/BOSS_HP*100}%"></i></div><small>還要答對 ${P.hp} 題</small></div></div>`:'';
  app.innerHTML=`<section class="screen play">
    <div class="bar"><button class="bar-btn" id="bQuit" aria-label="離開">✕</button><div class="grow hud">${hud()}</div></div>
    ${top}${P.wild?wildBar():''}
    <div class="qcard ${q.review?'rev':''}">
      <div class="qtop">${q.review?'<span class="tag">📒 錯題再挑戰</span>':q.retry?'<span class="tag">🔁 再試一次</span>':'<span></span>'}<span class="qtools"><button class="say" id="bScr">✏️ 計算紙</button><button class="say" id="bSay">🔊 唸題目</button></span></div>
      <div class="qtext">${q.q}</div>${q.fig?`<div class="qfig">${q.fig}</div>`:''}
      ${q.a.t==='mc'?`<div class="opts ${q.a.cmp?'cmp':''} ${q.a.cmp&&q.a.opts.length===4?'c4':''} ${q.a.cmp&&q.a.opts.length===2?'c2':''} ${q.a.tf?'tf':''}">${q.a.opts.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>`:B.html}
    </div>
    ${q.a.t==='mc'?'':`<div class="pad">${['7','8','9','4','5','6','1','2','3','.','0','⌫'].map(k=>`<button class="key" data-k="${k}">${k}</button>`).join('')}
      ${B.n>1?'<button class="key next" data-k="next">下一格 ›</button>':''}<button class="key ok ${B.n>1?'':'full'}" data-k="ok">確定</button></div>`}
    <div class="scratch" id="scr" aria-label="計算紙"><div class="sbar"><button data-t="pen" class="on">✏️ 筆</button><button data-t="red">🖍️ 紅筆</button><button data-t="erase">🧽 擦</button><button data-t="clear">🗑️ 清除</button><span class="grow"></span><button data-t="close" class="sclose">收起 ▾</button></div><div class="sq" aria-hidden="true">${q.q}${q.fig?`<div class="qfig">${q.fig}</div>`:''}</div><canvas id="scv"></canvas></div>
    <div class="fb" id="fb"></div>
  </section>`;
  $('#bSay').onclick=()=>say(q.q);
  setupScratch();
  $('#bQuit').onclick=()=>{if(confirm('要離開這一關嗎？這一關的進度不會保存。')){P=null;showWorld(cur.g)}};
  if(q.a.t==='mc')app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(P.done)return;b.classList.add('pick');submit(+b.dataset.i)});
  else{
    app.querySelectorAll('.box').forEach(b=>b.onclick=()=>{P.cur=+b.dataset.i;paint()});
    app.querySelectorAll('.key').forEach(b=>b.onclick=()=>press(b.dataset.k));
    paint();
  }
  window.scrollTo(0,0);
}
function order(){return [...app.querySelectorAll('.box')].map(b=>+b.dataset.i)}
function paint(){app.querySelectorAll('.box').forEach(b=>{const i=+b.dataset.i;b.textContent=P.vals[i];b.classList.toggle('cur',i===P.cur&&!P.done)})}
function press(k){
  if(P.done){if(k==='ok')next();return}
  sfx.tap();const o=order();
  if(k==='ok'){if(o.every(i=>P.vals[i]===''))return shake();return submit()}
  if(k==='next'){const p=o.indexOf(P.cur);P.cur=o[(p+1)%o.length];return paint()}
  let v=P.vals[P.cur];
  if(k==='⌫')v=v.slice(0,-1);
  else if(k==='.'){if(P.q.a.t==='frac'||v.includes('.'))return shake();v=(v||'0')+'.'}
  else{if(v.length>=10)return;v=v==='0'?k:v+k}
  P.vals[P.cur]=v;paint();
}
function shake(){const c=app.querySelector('.qcard');if(!c)return;c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}

/* ---------- 計算紙（手指／觸控筆在格子紙上寫） ---------- */
let SC=null;
function setupScratch(){
  const box=$('#scr'),cv=$('#scv'),btn=$('#bScr');if(!box)return;
  SC={box,cv,ctx:cv.getContext('2d'),tool:'pen',sized:false,drawing:false,last:null};
  btn.onclick=()=>{box.classList.contains('on')?closeScratch():openScratch()};
  box.querySelectorAll('.sbar button').forEach(b=>b.onclick=()=>{const t=b.dataset.t;sfx.tap();
    if(t==='close')return closeScratch();
    if(t==='clear'){SC.ctx.clearRect(0,0,cv.width,cv.height);return}
    SC.tool=t;box.querySelectorAll('.sbar button').forEach(x=>x.classList.toggle('on',x===b))});
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);SC.drawing=true;SC.last=pos(e);dot(SC.last)};
  cv.onpointermove=e=>{if(!SC.drawing)return;e.preventDefault();const p=pos(e);line(SC.last,p);SC.last=p};
  cv.onpointerup=cv.onpointercancel=()=>{SC.drawing=false};
}
function penStyle(){const c=SC.ctx,dpr=window.devicePixelRatio||1;c.lineCap='round';c.lineJoin='round';
  if(SC.tool==='erase'){c.globalCompositeOperation='destination-out';c.lineWidth=26*dpr}
  else{c.globalCompositeOperation='source-over';c.lineWidth=3.5*dpr;c.strokeStyle=c.fillStyle=SC.tool==='red'?'#E0475E':getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()||'#13223A'}}
function line(a,b){const c=SC.ctx;penStyle();c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
function dot(a){const c=SC.ctx;penStyle();c.beginPath();c.arc(a[0],a[1],c.lineWidth/2,0,7);c.fill()}
function openScratch(){if(!SC)return;SC.box.classList.add('on');$('#bScr').classList.add('on');
  if(!SC.sized){const r=SC.cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;SC.cv.width=Math.round(r.width*dpr);SC.cv.height=Math.round(r.height*dpr);SC.sized=true}}
function closeScratch(){if(!SC)return;SC.box.classList.remove('on');const b=$('#bScr');if(b)b.classList.remove('on')}

/* ---------- 判斷對錯 ---------- */
const num=s=>/^\d*\.?\d+$/.test(s)?parseFloat(s):null;
const eq=(x,v)=>x!==null&&Math.abs(x-v)<1e-6;
function check(a,vals,choice){
  if(a.t==='mc')return choice===a.v;
  if(a.t==='num')return eq(num(vals[0]),a.v);
  if(a.t==='multi')return a.parts.every((p,i)=>eq(num(vals[i]),p.v));
  // 分數
  const isInt=s=>/^\d+$/.test(s);
  let w=0,n,d;
  if(a.mix&&vals[0]!==''){if(!isInt(vals[0]))return false;w=+vals[0]}
  if(vals[1]===''&&vals[2]===''){if(!(a.mix&&vals[0]!==''))return false;n=0;d=1}
  else{if(!isInt(vals[1])||!isInt(vals[2]))return false;n=+vals[1];d=+vals[2]}
  if(d===0)return false;
  if((w*d+n)*a.d!==a.n*d)return false;
  if(a.reduce){if(n>0&&gcd(n,d)!==1)return false;if(w>0&&n>=d)return false}
  if(a.needMix&&!(w>0&&n>0&&n<d))return false;
  return true;
}
function submit(choice){
  closeScratch();
  const q=P.q,ok=check(q.a,P.vals,choice);P.done=true;paint();
  const counts=!q.review&&!q.retry;
  if(counts){P.total++;if(ok){P.first++;addPts(1)}}
  if(ok){S.solved=(S.solved||0)+1;onCorrect()}
  if(q.review){if(ok){S.wrong=S.wrong.filter(x=>x.id!==q.review);P.reviewFixed++}else bumpWrong(q.review)}
  else if(!ok)addWrong(q);
  if(P.mode==='boss'){if(ok){P.hp--;hitMonster()}else{P.hearts--;const h=app.querySelectorAll('.h.on');if(h.length)h[h.length-1].classList.replace('on','lost')}}
  if(P.mode==='level'&&!ok&&!q.review&&!q.retry)P.queue.push(Object.assign({},q,{retry:1}));
  save();
  if(q.a.t==='mc')app.querySelectorAll('.opt').forEach((b,i)=>{b.disabled=true;if(i===q.a.v)b.classList.add('right');else if(i===choice)b.classList.add('wrong')});
  else app.querySelectorAll('.box').forEach(b=>b.classList.add(ok?'right':'wrong'));
  const fb=$('#fb');
  if(ok){sfx.ok();fb.innerHTML=`<div class="fbin good"><b>✔ 答對了！</b>${q.review?'<small>這題已從錯題本移除</small>':''}<button class="cont" id="bNext">繼續 ›</button></div>`}
  else{sfx.bad();fb.innerHTML=`<div class="fbin badc"><b>✘ 正確答案：<span class="ansv">${ansText(q.a)}</span></b><div class="exp">${q.e}</div><button class="say2" id="bSayE">🔊 唸解說</button><small>${q.review?'這題留在錯題本，下次再挑戰。':P.mode==='level'&&!q.retry?'這題已記進錯題本，等一下會再出現一次。':'這題已記進錯題本。'}</small><button class="cont" id="bNext">我懂了，繼續 ›</button></div>`}
  fb.classList.add('on');$('#bNext').onclick=()=>{stopSay();next()};const se=$('#bSayE');if(se)se.onclick=()=>say(q.e);
  if(ok)P.auto=setTimeout(()=>{if(P&&P.done&&P.q===q)next()},1100);
}
function hitMonster(){const m=app.querySelector('.mon.big');if(m){m.classList.remove('hit');void m.getBoundingClientRect();m.classList.add('hit')}sfx.hit();
  const hp=app.querySelector('.hp i');if(hp)hp.style.width=(P.hp/BOSS_HP*100)+'%'}
function next(){
  if(!P)return;clearTimeout(P.auto);
  if(P.mode==='boss'){
    if(P.hp<=0)return finish(true);if(P.hearts<=0)return finish(false);
    P.queue.push(makeQ(P.gens,P.seen));P.idx++;return renderQ();
  }
  P.idx++;if(P.idx>=P.queue.length)return finish(true);renderQ();
}

/* ---------- 錯題本 ---------- */
function addWrong(q){
  const k=q.q+(q.fig||'');const ex=S.wrong.find(x=>x.k===k);
  if(ex){ex.n++;ex.t=Date.now();return}
  S.wrong.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),k,g:P.g,mi:P.mi,q:q.q,fig:q.fig||'',a:q.a,e:q.e,n:1,t:Date.now(),src:`${world(P.g).maps[P.mi]?world(P.g).maps[P.mi].t:''}`});
  const mine=S.wrong.filter(x=>x.g===P.g);if(mine.length>BOOK_CAP){const old=mine.sort((a,b)=>a.t-b.t)[0];S.wrong=S.wrong.filter(x=>x!==old)}
}
function bumpWrong(id){const x=S.wrong.find(r=>r.id===id);if(x){x.n++;x.t=Date.now()}}
function showBook(g){
  view='book';cur.g=g;const w=world(g);setTheme(w);const list=bookOf(g).sort((a,b)=>b.t-a.t);
  app.innerHTML=`<section class="screen">
    <div class="bar"><button class="bar-btn" id="bBack" aria-label="返回">‹</button><div class="grow"><b>📒 錯題本</b><small>${w.name}・${w.sub}</small></div></div>
    ${list.length?`<button class="big-btn" id="bGo">開始複習（${Math.min(10,list.length)} 題）</button>
      <p class="note">答對就會從錯題本移除；平常闖關時，錯題也會自動再出現。</p>
      <div class="blist">${list.map(r=>`<div class="bitem"><small>${r.src}・錯 ${r.n} 次</small><div class="qtext sm">${r.q}</div>${r.fig?`<div class="qfig sm">${r.fig}</div>`:''}<details><summary>看答案</summary><p><b>答案：${ansText(r.a)}</b></p><p>${r.e}</p></details></div>`).join('')}</div>`
    :`<div class="empty">${monster(w.color,3)}<p>太棒了，目前沒有錯題！</p></div>`}
  </section>`;
  $('#bBack').onclick=()=>showWorld(g);
  if(list.length)$('#bGo').onclick=()=>startReview(g);
  window.scrollTo(0,0);
}

/* ---------- 結算 ---------- */
function finish(win){
  const p=P;view='result';const w=world(p.g);let stars=0,title,msg,unlock='';
  if(p.mode==='review'){
    title='複習完成！';msg=`這次清掉了 ${p.reviewFixed} 題錯題。`;stars=p.reviewFixed===p.queue.length?3:p.reviewFixed?2:0;
  }else if(p.mode==='boss'){
    stars=win?p.hearts:0;
    if(win){title=`${S.name?myName()+' ':''}打敗了 ${w.maps[p.mi].boss}！`;msg=`剩下 ${p.hearts} 顆愛心。`}else{title='差一點點！';msg='愛心用完了，複習一下再來挑戰魔王吧！'}
  }else{
    const n=p.total,c=p.first;stars=c===n?3:c>=n-2?2:c>=Math.ceil(n/2)?1:0;
    title=stars?(S.name?`${myName()}，過關了！`:'過關了！'):(S.name?`${myName()}，再挑戰一次！`:'再挑戰一次！');msg=`第一次就答對 ${c}/${n} 題。${stars?'':'答對一半以上就能過關。'}`;
  }
  let gift=null,fitGift=-1,earn=0;
  if(p.daily&&stars){title=(S.name?myName()+'，':'')+'每日挑戰完成！';if(S.dailyC!==today()){S.dailyC=today();earn+=addPts(30);S.balls++;unlock=`<div class="unlock">📅 今天的每日挑戰完成！送你 1 顆 🫧 抓抓球</div>`}}
  if(!p.daily&&p.mode==='level'&&stars)earn+=addPts(stars*5);
  if(p.mode==='boss'&&win)earn+=addPts(20+stars*5);
  if(!p.daily&&p.mode!=='review'&&stars){
    const k=lid(p.g,p.mi,p.li),before=S.stars[k]||0;
    if(!before&&S.got<AV.TOTAL){const f0=AV.fitOpen(S.got);gift=AV.item(S.got);S.got++;if(AV.fitOpen(S.got)>f0)fitGift=f0}   // 第一次過這一關：送一個配件；每 4 個配件多一套服裝
    if(p.li===3&&!before&&p.mi+1<w.maps.length)unlock=`<div class="unlock">🗺️ 新地圖解鎖：${w.maps[p.mi+1].t}</div>`;
    if(p.li===3&&!before&&p.mi+1===w.maps.length)unlock=`<div class="unlock">🏆 ${w.name}全破！你是${w.sub}數學勇者！</div>`;
    if(stars>before)S.stars[k]=stars;save();
  }
  stars?sfx.win():sfx.lose();
  if(earn)save();
  const nextLv=p.mode==='review'||p.daily?null:p.li<3?[p.mi,p.li+1]:p.mi+1<w.maps.length?[p.mi+1,0]:null;
  const canNext=stars&&nextLv&&lvOpen(p.g,nextLv[0],nextLv[1]);
  app.innerHTML=`<section class="screen result">
    <div class="rcard">
      ${p.mode==='boss'?monster(w.color,p.g*7+p.mi,'mon big '+(win?'beaten':'')):S.kid&&stars?`<div class="rav ${stars?'cheer':''}">${AV.svg(S.kid,S.wear,'av')}</div>`:''}
      <h2>${title}</h2>
      ${p.mode==='review'?'':`<div class="bigstars">${[0,1,2].map(i=>`<span class="${i<stars?'st on':'st'}" style="animation-delay:${.2+i*.25}s">★</span>`).join('')}</div>`}
      <p>${msg}</p>${p.mode!=='review'&&p.mode!=='boss'?`<p class="note">${p.mi>=0?w.maps[p.mi].t+'・'+LV_NAME[p.li]:''}</p>`:''}
      ${p.reviewFixed&&p.mode!=='review'?`<p class="note">順便清掉 ${p.reviewFixed} 題錯題 📒</p>`:''}
      ${unlock}
      <div class="earn">🪙 這一關得到 <b>${p.first+(earn||0)}</b> 個星幣　<small>共 ${S.pts} 個</small></div>
      ${p.mode==='level'?catchPanel(p,stars>0):''}${evoPanel()}
      ${gift?`<div class="gift"><div class="giftav">${AV.svg(S.kid||'boy',{[gift.slot]:gift.i},'av')}</div><div class="gtxt"><b>🎁 得到新配件！</b><span>${gift.name}</span>${S.kid?'<button class="say" id="bWear">馬上穿上</button>':''}</div></div>`:''}
      ${fitGift>0?`<div class="gift"><div class="giftav">${AV.svg(S.kid||'boy',{fit:fitGift},'av')}</div><div class="gtxt"><b>👕 得到新服裝！</b><span>${AV.fitList(S.kid)[fitGift].n}</span>${S.kid?'<button class="say" id="bWearFit">馬上換上</button>':''}</div></div>`:''}
      <div class="rbtns">
        ${canNext?`<button class="big-btn" id="bNextLv">下一關 ›</button>`:''}
        ${p.mode==='review'?(bookOf(p.g).length?`<button class="big-btn" id="bAgain">再複習一輪</button>`:''):`<button class="big-btn ${canNext?'ghost':''}" id="bAgain">${stars?'再玩一次':'再挑戰'}</button>`}
        <button class="big-btn ghost" id="bMap">回地圖</button>
      </div>
    </div>
  </section>`;
  if(stars)confetti();
  bindCatch(p);
  const bw=$('#bWear');if(bw)bw.onclick=()=>{S.wear[gift.slot]=gift.i;save();bw.textContent='已經穿上 ✓';bw.disabled=true;const r=$('.rav');if(r)r.innerHTML=AV.svg(S.kid,S.wear,'av')};
  const bf=$('#bWearFit');if(bf)bf.onclick=()=>{S.wear.fit=fitGift;save();bf.textContent='已經換上 ✓';bf.disabled=true;const r=$('.rav');if(r)r.innerHTML=AV.svg(S.kid,S.wear,'av')};
  if(canNext)$('#bNextLv').onclick=()=>startLevel(p.g,nextLv[0],nextLv[1]);
  const ag=$('#bAgain');if(ag)ag.onclick=()=>p.daily?startDaily(p.g):p.mode==='review'?startReview(p.g):startLevel(p.g,p.mi,p.li);
  $('#bMap').onclick=()=>p.daily?showHome():showWorld(p.g);
  P=null;window.scrollTo(0,0);
}
function confetti(){const box=document.createElement('div');box.className='confetti';const cs=['#FFB13D','#F0506E','#2EB872','#1E6FD9','#8B5CF6'];
  for(let i=0;i<60;i++){const s=document.createElement('i');s.style.left=Math.random()*100+'%';s.style.background=cs[i%5];s.style.animationDelay=Math.random()*.6+'s';s.style.animationDuration=1.6+Math.random()*1.4+'s';box.appendChild(s)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),3600)}

/* ---------- 唸題目（中文語音） ---------- */
function speechText(html){
  const d=document.createElement('div');d.innerHTML=html.replace(/<br\s*\/?>/g,'，');
  d.querySelectorAll('[aria-hidden]').forEach(x=>x.remove());
  d.querySelectorAll('.mx').forEach(m=>{const f=m.querySelector('.fr');const w=m.firstChild.textContent;m.replaceWith(`${w}又${f.children[1].textContent}分之${f.children[0].textContent}`)});
  d.querySelectorAll('.fr').forEach(f=>f.replaceWith(`${f.children[1].textContent}分之${f.children[0].textContent}`));
  d.querySelectorAll('div').forEach(x=>x.append('。'));
  let t=d.textContent;
  t=t.replace(/(\d+(?:\.\d+)?)\s*%/g,'百分之$1').replace(/(\d)\s*:\s*(\d)/g,'$1比$2').replace(/°/g,'度')
   .replace(/「\?」/g,'問號').replace(/=\s*\?/g,'等於多少？')
   .replace(/×/g,'乘').replace(/÷/g,'除以').replace(/\+/g,'加').replace(/−/g,'減').replace(/＝|=/g,'等於')
   .replace(/□/g,'框框').replace(/○/g,'圓圈').replace(/＞/g,'大於').replace(/＜/g,'小於').replace(/…/g,'餘')
   .replace(/[?？]/g,'？').replace(/[()（）]/g,' ').replace(/(\d),(?=\d{3})/g,'$1');
  return t.replace(/\s+/g,' ').replace(/[，、]\s*([，。])/g,'$1').replace(/([？。])\s*[。，]/g,'$1').replace(/。+/g,'。');
}
let zhVoice=null;
function pickVoice(){const vs=speechSynthesis.getVoices();zhVoice=vs.find(v=>/zh[-_]TW/i.test(v.lang))||vs.find(v=>/zh[-_](HK|Hant)/i.test(v.lang))||vs.find(v=>/^zh/i.test(v.lang))||null}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function stopSay(){try{speechSynthesis.cancel()}catch(e){}}
function say(html){
  if(!('speechSynthesis' in window)){alert('這個瀏覽器不能唸題目，請改用 Safari 或 Chrome。');return}
  stopSay();const u=new SpeechSynthesisUtterance(speechText(html));u.lang=zhVoice?zhVoice.lang:'zh-TW';if(zhVoice)u.voice=zhVoice;u.rate=.85;speechSynthesis.speak(u);
}

/* ---------- 實體鍵盤 ---------- */
document.addEventListener('keydown',e=>{
  if(view!=='play'||!P)return;
  if(P.done){if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}return}
  if(P.q.a.t==='mc'){const i='123'.indexOf(e.key);if(P.q.a.cmp&&'><='.includes(e.key))return submit('><='.indexOf(e.key));const j=+e.key-1;if(j>=0&&j<P.q.a.opts.length)submit(j);return}
  if(/^[0-9]$/.test(e.key))press(e.key);
  else if(e.key==='.')press('.');
  else if(e.key==='Backspace'){e.preventDefault();press('⌫')}
  else if(e.key==='Enter'){e.preventDefault();press('ok')}
  else if(e.key==='Tab'||e.key==='ArrowRight'||e.key==='/'||e.key===' '){e.preventDefault();press('next')}
});

/* ---------- 安裝 ---------- */
let deferred=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
function showInstall(){
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  const d=document.createElement('div');d.className='modal';
  d.innerHTML=`<div class="mbox"><h3>📲 裝到手機</h3>
    ${standalone?'<p>已經是 App 模式了，可以離線使用！</p>':`
    ${deferred?'<button class="big-btn" id="bDoInstall">立即安裝</button>':''}
    <h4>iPhone / iPad（Safari）</h4><ol><li>點下方的「分享」按鈕 <b>⬆︎</b></li><li>選「加入主畫面」</li><li>按「新增」</li></ol>
    <h4>Android（Chrome）</h4><ol><li>點右上角「⋮」</li><li>選「安裝應用程式」或「加到主畫面」</li></ol>
    <p class="note">裝好之後沒有網路也能玩，進度存在這支手機裡。</p>`}
    <button class="big-btn ghost" id="bClose">關閉</button></div>`;
  document.body.appendChild(d);
  d.onclick=e=>{if(e.target===d)d.remove()};$('#bClose').onclick=()=>d.remove();
  const bi=$('#bDoInstall');if(bi)bi.onclick=async()=>{deferred.prompt();await deferred.userChoice.catch(()=>{});deferred=null;d.remove()};
}

if('serviceWorker' in navigator&&location.protocol!=='file:'){
  const had=!!navigator.serviceWorker.controller;let rl=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!rl&&view!=='play'){rl=true;location.reload()}});   // 新版裝好就重新整理（作答中不打斷）
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})}).catch(()=>{}));
}

if(location.hash==='#test')window.__mq={get P(){return P},check,ansText,speechText,render:renderQ};
if(CL)CL.sync().then(ch=>{if(ch)location.reload()});
window.MQ={get S(){return S},setupScratch,closeScratch,save,sfx,confetti,toast,onCorrect,addPts,pushNav,showHome,setView:v=>{view=v},app,say,stopSay,today,world,W,escH,catchPanel};
showHome();
})();
