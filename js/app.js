/* ---------- 文法：把講解轉成有聲卡片 ---------- */
function clean(s){return s.replace(/[（(][^)）]*[)）]/g,"").replace(/[×✓→]/g," ").replace(/\s+/g," ").trim()}
function grammarUnit(u){
const les=u.lesson[0];const cards=[{k:"info",h:les.h,p:les.p}];
const ex=les.ex;
ex.forEach(e=>{const en=e[0];cards.push({k:"sent",en,zh:e[1],say:clean(en.split("（")[0].split("(")[0].replace(/^×.*?→\s*✓/,"").replace(/^×/,"").replace(/✓/,""))})});
const pool=ex.map(e=>clean(e[0].split("（")[0].split("(")[0].replace(/^×.*?→\s*✓/,"").replace(/^×/,"")).replace(/\s*vs\s.*$/,"")).filter(x=>x.length>3);
const n=Math.min(3,pool.length-1);
for(let i=0;i<n;i++){const t=pool[i];const others=pool.filter(x=>x!==t);shuffle(others);cards.push({k:"listen",say:t,prompt:"你聽到哪一句？",o:shuffle([t,others[0],others[1]].filter(Boolean)),a:t,e:""})}
u.quiz.forEach(q=>cards.push({k:"mc",q:q.q,o:q.o,a:q.a,e:q.e}));
return cards;
}
GRAMMAR.forEach(w=>w.units.forEach(u=>{u.cards=(window.grammarUnit2||grammarUnit)(u);u.i=u.i||"📘"}));
const $=s=>document.querySelector(s);
/* ---------- 程度：IELTS Band 3–7 ---------- */
const BANDS={
3:{d:"幾乎從零開始：字母、發音、最常用的生活單字",rate:.88},
4:{d:"會一點基礎：短句溝通、旅行常用字、基礎文法",rate:.92},
5:{d:"能聊日常話題：時態、比較、說出理由",rate:.96},
6:{d:"能討論議題：完成式、被動、關係子句、論述字彙",rate:1},
7:{d:"目標高分：進階句型、抽象議題、學術字彙",rate:1.03}};
/* 每座島適合的程度範圍；地圖會把符合目前程度的島標成「推薦」 */
const WB={p1:[3,3],p2:[3,4],p3:[3,4],p4:[3,5],w2:[4,5],w3:[5,6],w4:[6,7],w5:[6,7]};
/* ---------- 狀態 ---------- */
const KEY="ielts-voyage-v2";
const DEFAULT={xp:0,done:{},stars:{},streak:0,last:"",todayXP:0,todayDate:"",badges:[],perfect:0,band:0,voice:"",wrong:{},drafts:{}};
let S=load();
function load(){try{const r=localStorage.getItem(KEY);return r?Object.assign({},DEFAULT,JSON.parse(r)):{...DEFAULT}}catch(e){return {...DEFAULT}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function band(){return S.band||4}
function today(){return new Date().toISOString().slice(0,10)}
function lvl(){return Math.floor(S.xp/200)+1}
/* ---------- 島嶼與關卡（依程度動態產生單字與口說） ---------- */
let WORLDS=[],ALL=[];
function buildWorlds(){
const b=band();const P=PHONICS,G=GRAMMAR;const [si,tt]=speakWorlds(b);
const X=window.studyWorlds?studyWorlds():{wt:[]};
WORLDS=[...P,vocabWorld(b),X.vx,X.ck,tt,...G.filter(w=>w.id!=="w5"),X.rd,...X.wt,...G.filter(w=>w.id==="w5"),si].filter(w=>w&&w.units&&w.units.length);
WORLDS.forEach(w=>{if(!w.band)w.band=WB[w.id]||[3,7]});
ALL=[];WORLDS.forEach((w,wi)=>w.units.forEach((u,ui)=>ALL.push({w:wi,u:ui,id:w.id+"-"+ui})));
}
function isRec(w){const b=band();return b>=w.band[0]&&b<=w.band[1]}
function nextIndex(){let i=ALL.findIndex(x=>!S.done[x.id]&&isRec(WORLDS[x.w]));if(i<0)i=ALL.findIndex(x=>!S.done[x.id]);return i}
/* ---------- 語音：美式英文 ---------- */
let VOICE=null,RATE=.9;
const BAD_VOICE=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|hysterical|deranged|pipe|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i;
function scoreVoice(v){let s=/en[-_]US/i.test(v.lang)?100:/^en/i.test(v.lang)?10:-999;const id=v.name+" "+v.voiceURI;if(/premium/i.test(id))s+=70;else if(/natural|neural|online/i.test(id))s+=60;else if(/enhanced/i.test(id))s+=45;if(/compact/i.test(id))s-=25;if(/google us english|samantha|ava|allison|aria|jenny|michelle|nicky|evan|joelle|zoe/i.test(v.name))s+=15;if(BAD_VOICE.test(v.name))s-=80;return s}
function enVoices(){if(!("speechSynthesis"in window))return [];return speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)).sort((a,b)=>scoreVoice(b)-scoreVoice(a))}
function pickVoice(){const vs=enVoices();if(!vs.length)return;VOICE=(S.voice&&vs.find(v=>v.voiceURI===S.voice))||vs[0];
const note=document.getElementById("audio-note");const good=/premium|enhanced|natural|neural|online/i.test(VOICE.name+" "+VOICE.voiceURI);
if(!/en[-_]US/i.test(VOICE.lang)){note.classList.add("on")}else if(!good&&/iPhone|iPad|Mac/i.test(navigator.userAgent)){note.innerHTML="🔊 目前是手機內建的精簡語音，聽起來比較像機器人。到 iPhone「設定 → 輔助使用 → 朗讀內容 → 聲音 → 英文」下載 <b>Ava（高品質）</b>，再到「船長日誌」選它，就會變成自然的美國口音。";note.classList.add("on")}else note.classList.remove("on")}
if("speechSynthesis"in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;setTimeout(()=>{if(!VOICE&&!enVoices().length)document.getElementById("audio-note").classList.add("on")},2500)}else document.getElementById("audio-note").classList.add("on");
function utter(t,rate){const u=new SpeechSynthesisUtterance(t);if(VOICE)u.voice=VOICE;u.lang=VOICE?VOICE.lang:"en-US";u.rate=rate||RATE;return u}
function wait(ms){return new Promise(r=>setTimeout(r,ms))}
function say(t,rate){return new Promise(res=>{if(!("speechSynthesis"in window)||!t)return res();speechSynthesis.cancel();const u=utter(t,rate);u.onend=u.onerror=()=>res();speechSynthesis.speak(u);setTimeout(res,1800)})}
let SEQ=0;
/* 短母音音檔：用 Web Audio 播放（iOS 不需每次點擊才能播；靜音鍵下也照常發聲） */
let ACX=null;const BUF={};
try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
function acx(){if(!ACX){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ACX=new A()}if(ACX.state==="suspended")ACX.resume();return ACX}
document.addEventListener("touchend",()=>acx(),{once:true});document.addEventListener("click",()=>acx(),{once:true});
async function clip(n){const c=acx();if(!c)return;try{if(!BUF[n])BUF[n]=await fetch("assets/snd/"+n+".mp3").then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no)))}catch(e){return}
return new Promise(res=>{const s=c.createBufferSource();s.buffer=BUF[n];s.connect(c.destination);s.onended=()=>res();s.start();setTimeout(res,BUF[n].duration*1000+300)})}
function sayPart(p,rate){return p&&typeof p==="object"?clip(p.clip):say(p,rate)}
/* 積木：先唸字母名稱，再唸音標的聲音 */
function letterName(g){return g.replace(/-/g,"").toUpperCase().split("").join(", ")+"."}
function blockSound(s){return s.clip?{clip:s.clip}:s.say+"."}
/* 分段朗讀：每段之間停 gap 毫秒（字母音與範例字分開唸） */
async function speakParts(parts,btn,rate,gap=800){if(!("speechSynthesis"in window))return;const my=++SEQ;btn&&btn.classList.add("playing");
for(let i=0;i<parts.length;i++){if(my!==SEQ)return;if(typeof parts[i]==="object"){await clip(parts[i].clip)}else await new Promise(res=>{speechSynthesis.cancel();const u=utter(parts[i],rate);u.onend=u.onerror=()=>res();speechSynthesis.speak(u);setTimeout(res,Math.max(5000,parts[i].split(/\s+/).length*700/(rate||RATE)))});if(i<parts.length-1)await wait(gap)}
if(my===SEQ&&btn)btn.classList.remove("playing")}
function speak(t,btn,rate){if(!("speechSynthesis"in window)||!t)return;SEQ++;speechSynthesis.cancel();const u=utter(t,rate);
if(btn){btn.classList.add("playing");u.onend=u.onerror=()=>btn.classList.remove("playing")}speechSynthesis.speak(u)}
function stopAll(){SEQ++;if(typeof TIMER!=="undefined")clearInterval(TIMER);if("speechSynthesis"in window)speechSynthesis.cancel();if(window.stopRec)stopRec()}
function applyBand(){RATE=BANDS[band()].rate;buildWorlds()}
applyBand();
/* ---------- 上方狀態列 ---------- */
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("on"));$("#"+id).classList.add("on");window.scrollTo(0,0)}
function renderBar(){$("#s-streak").textContent=S.streak;$("#s-xp").textContent=S.xp;$("#s-lv").textContent=lvl();
if(S.todayDate!==today()){S.todayDate=today();S.todayXP=0;save()}
const p=Math.min(100,Math.round(S.todayXP/50*100));$("#goal-ring").style.setProperty("--p",p);$("#goal-pct").textContent=p+"%";
$("#goal-text").textContent=p>=100?"今日目標達成，再多闖一關也行。":S.todayXP>0?`今天已拿 ${S.todayXP} XP，再 ${50-S.todayXP} 就達標。`:"今天還沒出航，先選一座島吧。"}
/* ---------- 程度選擇 ---------- */
function bandPicker(el,onPick){
el.innerHTML=`<div class="band-grid">${[3,4,5,6,7].map(n=>`<button class="band-btn ${S.band===n?"on":""}" data-b="${n}"><b>${n}</b><small>${BANDS[n].d}</small></button>`).join("")}</div>`;
el.querySelectorAll(".band-btn").forEach(x=>x.onclick=()=>{S.band=+x.dataset.b;save();applyBand();onPick&&onPick()});
}
function renderLevel(){
const el=$("#level-card");
if(!S.band){el.innerHTML=`<h3>先選你的英文程度</h3><p class="tip" style="margin:0 0 10px">依 IELTS 級分選擇，系統會推薦適合的關卡、單字、口說題目和語速。所有關卡都開放，隨時可以跳關或改程度。</p><div id="bp"></div>`;bandPicker($("#bp"),()=>{renderLevel();renderMap()});return}
const nx=nextIndex();const t=nx>=0?ALL[nx]:null;
el.innerHTML=`<div class="lv-row"><div><small>目前程度</small><b>IELTS Band ${S.band}</b></div><button class="chip" id="lv-change">更改程度</button></div><p class="tip" style="margin:4px 0 10px">${BANDS[S.band].d}</p>
${t?`<button class="cta" id="lv-go">▶ 從推薦關卡開始：${WORLDS[t.w].units[t.u].t}</button>`:`<p><b>推薦關卡都完成了！</b>可以挑戰更高程度。</p>`}
<div class="jump">${WORLDS.map((w,i)=>`<button class="chip ${isRec(w)?"reco":""}" data-w="${i}">${w.icon} ${w.name.split(" ")[0]}</button>`).join("")}</div>`;
$("#lv-change").onclick=()=>{el.innerHTML=`<h3>選擇英文程度</h3><div id="bp"></div>`;bandPicker($("#bp"),()=>{renderLevel();renderMap()})};
if(t)$("#lv-go").onclick=()=>startLesson(t.w,t.u);
el.querySelectorAll(".jump .chip").forEach(c=>c.onclick=()=>document.getElementById("world-"+c.dataset.w).scrollIntoView({behavior:"smooth",block:"start"}));
}
/* ---------- 地圖：全部開放，可跳關 ---------- */
/* 每座島的島主（Phonimon 3D，js/mon3d.js 會把它變成立體角色） */
const BOSS={p1:["vox","VOX 聲紋狐","🦊"],p2:["quinta","QUINTA 五音鯊","🦈"],p3:["silente","SILENT E 魔E鰻","🐍"],p4:["krash","KRASH 碎音蟹","🦀"],w2:["tensor","TENSOR 時態龜","🐢"],w3:["relativa","RELATIVA 連結蛇","🐍"],w4:["inverto","INVERTO 倒裝魟","🐟"],w5:["harbour","HARBOUR 聯盟鯨","🐋"]};
function renderMap(){
renderLevel();
const nx=nextIndex();const m=$("#map");m.innerHTML="";
WORLDS.forEach((w,wi)=>{
const sec=document.createElement("div");sec.className="world"+(isRec(w)?" reco":"");sec.id="world-"+wi;
const range=w.band[0]===w.band[1]?`Band ${w.band[0]}`:w.band[0]===3&&w.band[1]===7?"所有程度":`Band ${w.band[0]}–${w.band[1]}`;
const bo=BOSS[w.id];
sec.innerHTML=`<div class="world-head${bo?" has-boss":""}">${bo?`<div class="boss-wrap"><div class="mon-stage boss" data-mon="${bo[0]}"><span class="fb">${bo[2]}</span></div><small class="boss-name">島主 ${bo[1]}</small></div>`:""}<div class="wh-txt"><h2>${w.icon} ${w.name}</h2><div class="pills"><span class="pill">${range}</span>${isRec(w)?`<span class="pill reco">推薦</span>`:""}</div><span>${w.sub}</span></div></div><div class="sea-path"></div>`;
const path=sec.querySelector(".sea-path");
w.units.forEach((u,ui)=>{
const idx=ALL.findIndex(x=>x.w===wi&&x.u===ui);const id=ALL[idx].id;
const st=S.done[id]?"done":idx===nx?"now":"open";
const n=document.createElement("div");n.className="node "+st;
const stars=S.stars[id]?"★".repeat(S.stars[id])+"☆".repeat(3-S.stars[id]):"";
n.innerHTML=`<button class="pin" aria-label="${u.t}">${st==="done"?"✓":u.i}</button><div class="label"><b>${u.t}</b><small>${u.label?u.label():st==="done"?"已通關，可重玩":st==="now"?`推薦下一關・${u.cards.length} 張卡片`:`${u.cards.length} 張卡片`}</small><div class="stars">${stars}</div></div>`;
n.querySelector(".pin").addEventListener("click",()=>startLesson(wi,ui));
path.appendChild(n);
});
m.appendChild(sec);
});
}
/* ---------- 課程流程 ---------- */
let L=null;
function startLesson(wi,ui){
const u0=WORLDS[wi].units[ui];const u=u0.dyn?Object.assign({},u0,{cards:u0.dyn()}):u0;
L={wi,ui,u,id:WORLDS[wi].id+"-"+ui,step:0,hearts:5,correct:0,combo:0,picked:null,total:u.cards.filter(c=>["listen","mc","order","speak","input","rq","wfree"].includes(c.k)).length};
show("scr-lesson");if(window.CATCH)CATCH.start();renderStep();
}
function hl(w,h){if(!h)return w;
if(h.includes("_")){const [v,e]=h.split("_");const i=w.toLowerCase().lastIndexOf(v);if(i>=0&&w.toLowerCase().endsWith(e))return w.slice(0,i)+"<em>"+w.slice(i,i+1)+"</em>"+w.slice(i+1,-1)+"<em>"+w.slice(-1)+"</em>";return w}
const i=w.toLowerCase().indexOf(h.toLowerCase());if(i<0)return w;return w.slice(0,i)+"<em>"+w.slice(i,i+h.length)+"</em>"+w.slice(i+h.length)}
function speedRow(){const nr=BANDS[band()].rate;return `<div class="speed"><button class="chip ${RATE<.7?"on":""}" data-r=".65">慢速</button><button class="chip ${RATE>=.7?"on":""}" data-r="${nr}">正常</button></div>`}
function bindSpeed(b){b.querySelectorAll(".speed .chip").forEach(c=>c.onclick=()=>{RATE=+c.dataset.r;b.querySelectorAll(".speed .chip").forEach(x=>x.classList.toggle("on",x===c))})}
function wordBlocks(c){
/* 有「·」的字是音節卡：積木 = 音節，重音音節標色 */
if(c.w.includes("·")){const syl=c.w.split("·");const si=syl.findIndex(s=>s.toLowerCase()===String(c.hl).toLowerCase());return {syl:true,segs:syl.map((s,i)=>({g:s,ipa:i===si?"重音":"",say:""}))}}
return {syl:false,segs:segment(c.say||c.w)};
}
function renderStep(){
const b=$("#lesson-body");const c=L.u.cards[L.step];
$("#hearts").textContent="❤".repeat(L.hearts)+"♡".repeat(5-L.hearts);
$("#prog").style.width=(L.step/L.u.cards.length*100)+"%";
if(!c){finish(true);return}
const tag=`<span class="tag">${WORLDS[L.wi].name}｜${L.u.t}</span>`;
const next=`<button class="cta" id="next">${L.step===L.u.cards.length-1?"完成這關":"下一張"}</button>`;
if(window.renderStudy&&window.renderStudy(c,b,tag,next)){window.scrollTo(0,0);return}
if(c.k==="info"){
b.innerHTML=`<div class="card">${tag}<h3>${c.h}</h3><p>${c.p}</p>${c.say?`<div class="play-row"><button class="play" id="p1">🔊 聽整組</button></div>`:""}</div>${next}`;
if(c.say)$("#p1").onclick=e=>speak(c.say,e.currentTarget);
}else if(c.k==="letter"){
b.innerHTML=`<div class="card">${tag}<div class="big-letter"><div class="L">${c.L}<small>${c.L.toLowerCase()}</small></div><div class="snd">聲音 ${c.s}</div><div class="zh">${c.w} ${c.zh}</div></div>
<div class="play-row"><button class="play" id="p1">🔊 ${c.L} · ${c.w}</button><button class="play sm" id="p2" aria-label="只唸單字">${c.w}</button></div>${speedRow()}<p class="tip">嘴型：${c.tip}。跟著唸三次：${c.L}，${c.L}，${c.w}。</p>${c.adv?`<div class="ex" style="display:flex;align-items:center;gap:8px;background:var(--sea);border-radius:14px;padding:10px 12px;margin-top:10px"><div style="flex:1"><b>進階字：${c.adv}</b><span class="zh" style="display:block;font-size:14px">${c.advzh}</span></div><button class="spk play sm" id="p3" style="height:40px;min-width:40px;font-size:16px">🔊</button></div>`:""}</div>${next}`;
const playL=btn=>c.parts?speakParts(c.parts,btn):speak(c.say,btn);$("#p1").onclick=e=>playL(e.currentTarget);$("#p2").onclick=e=>speak(c.w,e.currentTarget);if(c.adv)$("#p3").onclick=e=>speak(c.adv,e.currentTarget);bindSpeed(b);
setTimeout(()=>playL($("#p1")),250);
}else if(c.k==="word"){
const {syl,segs}=wordBlocks(c);const word=(c.say||c.w).replace(/·/g,"");
const blocks=segs.map((s,i)=>`<button class="blk ${s.silent?"silent":""} ${syl&&s.ipa?"stress":""}" data-i="${i}"><span class="g">${s.g}</span><span class="ipa">${s.ipa}</span></button>`).join('<span class="plus">+</span>');
b.innerHTML=`<div class="card">${tag}<div class="big-word"><div class="W">${hl(c.w,c.hl)}</div><div class="zh">${c.zh}</div></div>
<div class="blocks">${blocks}</div>
<div class="play-row"><button class="play sm" id="p3">${syl?"🥁 一拍一拍唸":"🧩 一塊一塊唸"}</button><button class="play" id="p1">🔊 拼起來</button></div>${c.tip?`<p class="tip">${c.tip}</p>`:""}<p class="tip">${syl?"每塊是一個音節，標色的是重音。點積木會慢速唸整個字。":"每塊積木先唸字母，停一下再唸它的音標聲音，最後拼成整個字。點每塊積木可單獨聽。灰色積木不發音。"}</p></div>${next}`;
$("#p1").onclick=e=>speak(word,e.currentTarget);
b.querySelectorAll(".blk").forEach(k=>k.onclick=()=>{k.classList.add("hit");setTimeout(()=>k.classList.remove("hit"),400);if(syl)speak(word,null,.6);else blockOne(segs[+k.dataset.i])});
const blockOne=async sg=>{const my=++SEQ;await say(letterName(sg.g),.8);if(sg.silent||my!==SEQ)return;await wait(700);if(my===SEQ)await sayPart(blockSound(sg),.8)};
/* 拼讀流程：每塊先唸字母 → 停頓 → 唸音標聲音，全部唸完再拼起整個字 */
const blend=async btn=>{const my=++SEQ;const bl=b.querySelectorAll(".blk");btn&&btn.classList.add("playing");
if(syl){for(let i=0;i<segs.length;i++){if(my!==SEQ)return;bl[i].classList.add("hit");await wait(380);bl[i].classList.remove("hit")}}
else for(let i=0;i<segs.length;i++){const sg=segs[i];if(my!==SEQ)return;bl[i].classList.add("hit");await say(letterName(sg.g),.8);if(my!==SEQ)return;if(!sg.silent){await wait(700);if(my!==SEQ)return;await sayPart(blockSound(sg),.75)}bl[i].classList.remove("hit");await wait(700)}
if(my!==SEQ)return;btn&&btn.classList.remove("playing");await wait(900);if(my===SEQ)speak(word,$("#p1"),syl?.6:.8)};
$("#p3").onclick=e=>blend(e.currentTarget);
setTimeout(()=>syl?speak(word,$("#p1")):blend($("#p3")),250);
}else if(c.k==="sent"){
b.innerHTML=`<div class="card">${tag}<div class="sent">${c.en}</div><div class="zh">${c.zh}</div>
<div class="play-row"><button class="play" id="p1">🔊 聽句子</button><button class="play sm" id="p2">🐢 慢速</button></div><p class="tip">聽完後按暫停跟讀一次，再按下一張。</p></div>${next}`;
$("#p1").onclick=e=>speak(c.say,e.currentTarget);$("#p2").onclick=e=>speak(c.say,e.currentTarget,.6);
setTimeout(()=>speak(c.say,$("#p1")),250);
}else if(c.k==="vocab"){window.renderVocab(c,b,tag,next);
}else if(c.k==="speak"){window.renderSpeak(c,b,tag);return;
}else if(c.k==="listen"){
const opts=c.o.map(o=>`<button class="opt" data-v="${o}">${o}</button>`).join("");
b.innerHTML=`<div class="card">${tag}<div class="q">${c.prompt||"聽一聽，你聽到哪一個？"}</div><div class="play-row"><button class="play" id="p1">🔊 再聽一次</button><button class="play sm" id="p2">🐢</button></div>
<div class="opts ${c.o.every(o=>o.length<=8)?"grid2":""}" id="opts">${opts}</div><div class="feedback" id="fb"></div></div><button class="cta" id="check" disabled>確認</button>`;
$("#p1").onclick=e=>speak(c.say,e.currentTarget);$("#p2").onclick=e=>speak(c.say,e.currentTarget,.55);
setTimeout(()=>speak(c.say,$("#p1")),300);
b.querySelectorAll(".opt").forEach(o=>o.onclick=()=>{b.querySelectorAll(".opt").forEach(x=>x.classList.remove("sel"));o.classList.add("sel");L.picked=o.dataset.v;$("#check").disabled=false});
$("#check").onclick=()=>check(o=>o.dataset.v===c.a,c.a,c.e);
return;
}else if(window.renderExtra&&window.renderExtra(c,b,tag,next)){return;}else if(c.k==="mc"){
if(window.fixAnswerIndex)window.fixAnswerIndex(c);const qt=c.q.replace(/___/g,'<span class="blank">&nbsp;</span>');
b.innerHTML=`<div class="card">${tag}<div class="q">${qt}</div><div class="opts" id="opts">${c.o.map((o,i)=>`<button class="opt" data-i="${i}">${/[A-Za-z]{2,}/.test(o)?`<span class="mini">🔊</span>`:""}<span>${o}</span></button>`).join("")}</div><div class="feedback" id="fb"></div></div><button class="cta" id="check" disabled>確認</button>`;
b.querySelectorAll(".opt").forEach(o=>{o.onclick=()=>{b.querySelectorAll(".opt").forEach(x=>x.classList.remove("sel"));o.classList.add("sel");L.picked=+o.dataset.i;$("#check").disabled=false};
const mi=o.querySelector(".mini");if(mi)mi.onclick=ev=>{ev.stopPropagation();speak(clean(c.o[+o.dataset.i]))}});
$("#check").onclick=()=>check(o=>+o.dataset.i===c.a,c.o[c.a],c.e);
return;
}
$("#next").onclick=()=>{stopAll();L.step++;renderStep()};
}
function check(isRight,answerText,explain){
const opts=[...document.querySelectorAll(".opt")];const fb=$("#fb");
opts.forEach(o=>o.disabled=true);
const sel=opts.find(o=>o.classList.contains("sel"));const ok=isRight(sel);const cc=L.u.cards[L.step];if(!ok&&cc&&cc.vw&&window.addWrong)addWrong(cc.vw);
opts.find(isRight).classList.add("ok");if(!ok)sel.classList.add("bad");
if(ok){window.sfx&&sfx.ok(L.combo+1);L.correct++;L.combo++;fb.className="feedback on ok";fb.innerHTML=`${["太棒了！","正確！","漂亮！","就是這樣！"][L.combo%4]}<small>${explain}</small>`;if(L.combo>=2)showCombo(L.combo)}
else{window.sfx&&sfx.bad();L.combo=0;L.hearts--;fb.className="feedback on bad";fb.innerHTML=`差一點。正確答案：${answerText}<small>${explain}</small>`;$("#hearts").textContent="❤".repeat(L.hearts)+"♡".repeat(5-L.hearts);if(/[A-Za-z]{2,}/.test(answerText))setTimeout(()=>speak(clean(answerText)),300)}
const btn=$("#check");btn.disabled=false;
if(L.hearts<=0){btn.textContent="體力用完了，回頭再聽一次";btn.onclick=()=>finish(false);return}
btn.textContent=L.step===L.u.cards.length-1?"看結果":"下一張";btn.onclick=()=>{L.step++;renderStep()};
}
function showCombo(n){const c=$("#combo");c.textContent=`${n} 連擊 🔥`;c.classList.remove("pop");void c.offsetWidth;c.classList.add("pop")}
function finish(passed){
stopAll();
const pct=L.total?L.correct/L.total:1;const stars=passed?(pct===1?3:pct>=.75?2:1):0;
let gain=passed?10+L.correct*8+(pct===1?20:0):L.correct*4;
if(passed&&!S.done[L.id])gain+=20;
const d=today();
if(S.last!==d){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);S.streak=S.last===y?S.streak+1:1;S.last=d}
if(S.todayDate!==d){S.todayDate=d;S.todayXP=0}
S.xp+=gain;S.todayXP+=gain;
if(passed){S.done[L.id]=true;S.stars[L.id]=Math.max(S.stars[L.id]||0,stars);if(pct===1)S.perfect++}
const nb=awardBadges();save();renderBar();window.sfx&&(passed?sfx.pass(stars):sfx.fail());if(nb.length&&window.sfx)setTimeout(()=>sfx.badge(),900);
$("#result-body").innerHTML=`<div class="big mon-stage result-mon" data-mon="vox" data-mood="${passed?"cheer":"sigh"}"><span class="fb">${passed?(stars===3?"🏆":"⛵"):"🌧️"}</span></div><h2>${passed?(stars===3?"滿分通關！":"通關成功"):"這次先靠岸休息"}</h2><p>${passed?`${L.u.t} 完成，答對 ${L.correct} / ${L.total} 題`:`答對 ${L.correct} / ${L.total} 題。再聽一次卡片，下次一定過。`}</p>
<div class="rows"><div><b>+${gain}</b><small>XP</small></div><div><b>${"★".repeat(stars)}${"☆".repeat(3-stars)}</b><small>星星</small></div><div><b>${S.streak} 天</b><small>連續航行</small></div><div><b>Lv ${lvl()}</b><small>航海等級</small></div></div>
${window.CATCH?CATCH.finish(passed):""}
${nb.length?`<div class="card" style="margin-bottom:10px">新徽章：${nb.map(b=>b.em+" "+b.n).join("、")}</div>`:""}
<button class="cta" id="r-next">${passed?"回到地圖":"重新挑戰"}</button><button class="cta ghost" id="r-again" style="margin-top:10px">${passed?"再玩一次這關":"回到地圖"}</button>`;
$("#r-next").onclick=()=>passed?(renderMap(),show("scr-map")):startLesson(L.wi,L.ui);
$("#r-again").onclick=()=>passed?startLesson(L.wi,L.ui):(renderMap(),show("scr-map"));
show("scr-result");if(window.CATCH)CATCH.after();if(passed)confetti(stars===3?160:70);
}
/* ---------- 徽章 ---------- */
function worldDone(id){const w=WORLDS.find(x=>x.id===id);return !!w&&w.units.every((u,i)=>S.done[id+"-"+i])}
function anyDone(prefix){return Object.keys(S.done).some(k=>k.startsWith(prefix))}
const BADGES=[
{id:"first",em:"⚓",n:"首航",d:"完成第一關",t:()=>Object.keys(S.done).length>=1},
{id:"p1",em:"🔤",n:"字母島船長",d:"通過字母島",t:()=>worldDone("p1")},
{id:"p2",em:"🅰️",n:"短母音船長",d:"通過短母音灣",t:()=>worldDone("p2")},
{id:"p3",em:"✨",n:"長母音船長",d:"通過長母音礁",t:()=>worldDone("p3")},
{id:"p4",em:"🔗",n:"子音峽船長",d:"通過子音峽",t:()=>worldDone("p4")},
{id:"w2",em:"🧱",n:"基礎文法",d:"通過基礎灣",t:()=>worldDone("w2")},
{id:"w4",em:"🌊",n:"高階文法",d:"通過深海峽",t:()=>worldDone("w4")},
{id:"ladder",em:"🪜",n:"單字攀登者",d:"完成 10 組 5.5 單字",t:()=>Object.keys(S.done).filter(k=>k.startsWith("vx-")).length>=10},
{id:"chef",em:"👨‍🍳",n:"廚房英文通",d:"通過西廚英文",t:()=>worldDone("ck")},
{id:"reader",em:"🗼",n:"閱讀達人",d:"完成 6 篇閱讀",t:()=>Object.keys(S.done).filter(k=>k.startsWith("rd-")).length>=6},
{id:"writer",em:"✍️",n:"動筆了",d:"完成一篇 Task 2",t:()=>Object.keys(S.drafts||{}).some(k=>k.startsWith("wb-")&&S.drafts[k].split(/\s+/).length>=250)},
{id:"vocab",em:"📚",n:"單字收藏家",d:"完成一組分級單字",t:()=>anyDone("v")},
{id:"speak",em:"🎙️",n:"開口說",d:"完成一關口說練習",t:()=>anyDone("si")||anyDone("tt")},
{id:"travel",em:"🌏",n:"旅行達人",d:"完成五大旅行會話",t:()=>worldDone("tt")},
{id:"w5",em:"🏙️",n:"抵達布里斯本",d:"通過所有關卡",t:()=>ALL.every(x=>S.done[x.id])},
{id:"perfect",em:"💯",n:"零失誤",d:"任一關滿分",t:()=>S.perfect>=1},
{id:"streak7",em:"🔥",n:"七日不斷",d:"連續 7 天",t:()=>S.streak>=7},
{id:"xp1000",em:"⚡",n:"千分水手",d:"累積 1000 XP",t:()=>S.xp>=1000}];
function awardBadges(){const n=[];BADGES.forEach(b=>{if(!S.badges.includes(b.id)&&b.t()){S.badges.push(b.id);n.push(b)}});return n}
function renderVoicePick(){
const el=$("#voice-pick");const vs=enVoices();
if(!vs.length){el.innerHTML=`<p class="tip">這台裝置沒有英文語音。iPhone：設定 → 輔助使用 → 朗讀內容 → 聲音 → 英文，下載「美國」語音。</p>`;return}
el.innerHTML=`<select id="voice-sel">${vs.map(v=>`<option value="${v.voiceURI}" ${VOICE&&v.voiceURI===VOICE.voiceURI?"selected":""}>${v.name}（${v.lang}）${/en[-_]US/i.test(v.lang)?" 美式":""}</option>`).join("")}</select><button class="chip" id="voice-test">🔊 試聽</button>
<p class="tip">聽起來像機器人，多半是手機只有內建的「精簡版」語音。<b>iPhone 免費下載自然人聲：</b>設定 → 輔助使用 → 朗讀內容 → 聲音 → 英文 → 選「Ava（高品質）」、「Zoe（高品質）」或「Evan（增強）」並下載（約 100–400MB，建議連 Wi‑Fi）。下載完回到這裡選它；名稱有 Premium／高品質、Enhanced／增強 的最自然。</p>`;
$("#voice-sel").onchange=e=>{S.voice=e.target.value;save();pickVoice();speak("Hello! Welcome aboard. Let's practice English together.")};
$("#voice-test").onclick=()=>speak("Hello! Welcome aboard. Let's practice English together.");
}
function renderProfile(){
const done=Object.keys(S.done).length;const stars=Object.values(S.stars).reduce((a,b)=>a+b,0);
$("#prof-rows").innerHTML=`<div><b>${S.xp}</b><small>總 XP</small></div><div><b>${ALL.filter(x=>S.done[x.id]).length} / ${ALL.length}</b><small>已通關</small></div><div><b>${stars}</b><small>星星</small></div><div><b>${S.streak} 天</b><small>連續航行</small></div>`;
bandPicker($("#prof-band"),()=>{renderProfile();renderMap()});
renderVoicePick();
$("#abc").innerHTML=ABC.map(a=>`<button data-s="${a[0]}. ${a[0].toLowerCase()}. ${a[2]}." aria-label="${a[0]} ${a[2]}">${a[0]}</button>`).join("");
$("#abc").querySelectorAll("button").forEach(b=>b.onclick=()=>speak(b.dataset.s));
$("#badges").innerHTML=BADGES.map(b=>`<div class="badge ${S.badges.includes(b.id)?"":"off"}"><div class="em">${b.em}</div><b>${b.n}</b><small>${b.d}</small></div>`).join("");
}
/* ---------- 彩帶 ---------- */
function confetti(n){
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const c=$("#confetti"),x=c.getContext("2d");c.width=innerWidth;c.height=innerHeight;
const cols=["#1E6FD9","#FFB13D","#2EB872","#F0506E","#F5B700"];
const ps=Array.from({length:n},()=>({x:Math.random()*c.width,y:-20-Math.random()*200,r:4+Math.random()*6,v:2+Math.random()*3,a:Math.random()*6,s:Math.random()*.2-.1,col:cols[Math.random()*cols.length|0]}));
let t=0;(function f(){x.clearRect(0,0,c.width,c.height);ps.forEach(p=>{p.y+=p.v;p.x+=Math.sin(p.a);p.a+=p.s;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.col;x.fillRect(-p.r/2,-p.r/2,p.r,p.r*1.6);x.restore()});if(++t<140)requestAnimationFrame(f);else x.clearRect(0,0,c.width,c.height)})();
}
/* ---------- 安裝成 App ---------- */
let deferredInstall=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e});
$("#btn-install").onclick=async()=>{if(deferredInstall){deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;return}show("scr-install")};
$("#btn-install-back").onclick=()=>show("scr-map");
if(matchMedia("(display-mode: standalone)").matches||navigator.standalone){$("#install-card").style.display="none"}
document.addEventListener("touchend",function unlock(){if("speechSynthesis"in window){const u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u)}document.removeEventListener("touchend",unlock)},{once:true});
$("#btn-home").onclick=()=>{stopAll();renderMap();show("scr-map");if(window.CATCH)CATCH.renderHero()};
$("#btn-dex").onclick=()=>{stopAll();show("scr-dex");if(window.CATCH)CATCH.dex()};
$("#btn-profile").onclick=()=>{stopAll();renderProfile();show("scr-profile")};
$("#btn-quit").onclick=()=>{if(confirm("離開這一關？這關的進度不會保存。")){stopAll();renderMap();show("scr-map")}};
$("#btn-theme").onclick=()=>{const r=document.documentElement;const cur=r.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");r.dataset.theme=cur==="dark"?"light":"dark";try{localStorage.setItem(KEY+"-theme",r.dataset.theme)}catch(e){}};
$("#btn-reset").onclick=()=>{if(confirm("確定要清除所有進度與徽章？（程度與語音設定會保留）")){S={...DEFAULT,done:{},stars:{},badges:[],band:S.band,voice:S.voice};save();renderBar();renderProfile()}};
try{const th=localStorage.getItem(KEY+"-theme");if(th)document.documentElement.dataset.theme=th}catch(e){}
renderBar();renderMap();
if("serviceWorker"in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))}
