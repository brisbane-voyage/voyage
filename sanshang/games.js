// 三上英語：小遊戲（單字泡泡、ABC 字母火車、精靈餵食、心情小劇場）、每日挑戰、星幣與許願池（原創）
// 用 index.html 的全域：U、u、stage、speak、tts、AZ、shuf、pic、exQ、celebrate、start、nav、m；精靈圖鑑 SP、畫法 MONART。
// 存檔 ww1:shop {pts 星幣, wish [{id,e,t,p,st:'open'|'ask'|'done'|'idea'}], pin 爸媽密碼, best{遊戲:星}, daily 今天日期}（會跟著雲端帳號同步）
(function(){
const K="ww1:shop";
const ld=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(K))}catch(e){}s=s||{};s.pts=s.pts||0;s.wish=s.wish||[];s.best=s.best||{};return s};
const sv=s=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const R=n=>Math.random()*n|0,pickOne=a=>a[R(a.length)];
function toast(t){const e=document.createElement("div");e.className="toast";e.innerHTML=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
function add(n){if(!(n>0))return 0;const s=ld();s.pts+=n;sv(s);bar();return n}
const GAMES=[
 {id:"bubble",i:"🫧",n:"單字泡泡",d:"聽英文，戳破對的泡泡"},
 {id:"train",i:"🚂",n:"ABC 字母火車",d:"把缺的字母車廂接上去"},
 {id:"feed",i:"🍪",n:"精靈餵食",d:"聽句子，把對的東西餵給精靈"},
 {id:"mood",i:"🎭",n:"心情小劇場",d:"看情境，選出正確的回答"},
];
let G=null;
const ROUNDS=6;
function bar(){const el=document.getElementById("sghub");if(!el)return;const s=ld(),dd=s.daily==today();
 el.innerHTML=`<button class="sgb daily ${dd?"done":""}" data-sg="daily"><span>📅</span><b>每日挑戰</b><small>${dd?"今天完成了 ✅":"送 30 🪙＋1 🫧"}</small></button><button class="sgb games" data-sg="games"><span>🎮</span><b>小遊戲</b><small>4 種遊戲</small></button><button class="sgb wish" data-sg="wish"><span>🌠</span><b>許願池</b><small>🪙 ${s.pts}</small></button>`;
 el.onclick=e=>{const b=e.target.closest("[data-sg]");if(!b)return;({daily,games:hub,wish})[b.dataset.sg]()}}
function show(html){stage.innerHTML=html;stage.scrollIntoView({block:"start",behavior:"smooth"})}
function words(){const w=U[u].w;return w.length>=4?w:U[3].w}
/* ---------- 每日挑戰：用評量練習的題目，今天第一次完成送 30 星幣＋1 顆抓抓球 ---------- */
function daily(){window.DAILY=true;m="test";start();stage.insertAdjacentHTML("afterbegin",`<div class="sgdaily">📅 每日挑戰：${U[u].n} 評量練習，完成就有獎勵！</div>`);stage.scrollIntoView({block:"start",behavior:"smooth"})}
function onRoundEnd(st){   // celebrate() 會呼叫：一般練習一輪 ⭐×5，每日挑戰再加獎勵
 let earn=add(st*5),msg="";
 if(window.DAILY&&m=="test"){window.DAILY=false;const s=ld();if(s.daily!=today()&&st>=1){s.daily=today();s.pts+=30;sv(s);earn+=30;try{const d=JSON.parse(localStorage.getItem("ww1:dex"))||{};d.balls=(d.balls==null?5:d.balls)+1;localStorage.setItem("ww1:dex",JSON.stringify(d));SP.bar()}catch(e){}msg="📅 每日挑戰完成！再送 1 顆 🫧 抓抓球"}}
 const box=document.querySelector("#stage .end");if(box&&earn)box.insertAdjacentHTML("beforeend",`<div class="earn">🪙 得到 <b>${earn}</b> 個星幣　<small>共 ${ld().pts} 個</small>${msg?`<br>${msg}`:""}</div>`);
 bar()}
/* ---------- 遊戲大廳 ---------- */
function hub(){G=null;window.DAILY=false;const s=ld();
 show(`<div class="sgtitle">🎮 小遊戲<small>用 ${esc(U[u].n)} 的單字來玩；第一次就答對可以拿星幣</small></div><div class="sglist">${GAMES.map(g=>`<button class="sgcard" data-g="${g.id}"><span class="gi">${g.i}</span><span><b>${g.n}</b><small>${g.d}</small>${s.best[g.id]?`<small class="gb">最佳 ${"⭐".repeat(s.best[g.id])}</small>`:""}</span></button>`).join("")}</div>`);
 stage.querySelectorAll(".sgcard").forEach(b=>b.onclick=()=>play(b.dataset.g))}
function play(id){G={id,g:GAMES.find(x=>x.id==id),round:0,ok:0,first:true};({bubble,train,feed,mood})[id]()}
function frame(body){return `<div class="prog"><span>${G.g.i} ${G.g.n}</span><span>第 ${G.round+1} / ${ROUNDS} 題</span></div><div class="gdots">${Array.from({length:ROUNDS},(_,i)=>`<i class="${i<G.round?"on":i==G.round?"cur":""}"></i>`).join("")}</div>${body}<div class="msg" id="msg"></div><button class="say sm sgback" id="sgBack">← 回小遊戲</button>`}
function bind(){document.getElementById("sgBack").onclick=hub}
function right(fn,txt){if(G.first){G.ok++;SP.hit();add(1)}document.getElementById("msg").textContent=(G.first?"答對了！🎉 ":"完成了 👍 ")+(txt||"");
 setTimeout(()=>{G.round++;G.first=true;if(G.round>=ROUNDS)end();else fn()},1300)}
function wrong(b){G.first=false;b.classList.remove("bad");void b.offsetWidth;b.classList.add("bad");document.getElementById("msg").textContent="再試一次 🤔"}
function end(){const st=G.ok==ROUNDS?3:G.ok>=ROUNDS-2?2:G.ok>=3?1:0,s=ld(),id=G.id;
 if(st>(s.best[id]||0)){s.best[id]=st;sv(s)}const earn=add(st*5);
 show(`<div class="end"><div class="stars">${ST(st)}</div><div class="en">${st>=2?"太厲害了！":"再玩一次會更好！"}</div><div class="zh">第一次就答對 ${G.ok} / ${ROUNDS} 題</div><div class="earn">🪙 得到 <b>${G.ok+earn}</b> 個星幣　<small>共 ${ld().pts} 個</small></div><button class="go" id="sgAgain">再玩一次</button> <button class="go alt" id="sgHub">其他遊戲</button></div>`);
 if(st>=2)celebrate(3,1);document.getElementById("sgAgain").onclick=()=>play(id);document.getElementById("sgHub").onclick=hub;G=null}
/* 單字泡泡：聽英文，戳破對的泡泡（單數題看圖、雙數題看字） */
function bubble(){const ws=words(),a=pickOne(ws),opts=shuf([a,...shuf(ws.filter(v=>v!=a)).slice(0,3)]),byWord=G.round%2==1;
 show(frame(`<div class="q"><button class="say" data-s="${a[0]}">🔊 聽一聽</button><div class="zh">${byWord?"戳破寫著這個單字的泡泡":"戳破這個東西的泡泡"}</div></div><div class="bubbles">${opts.map((w,i)=>`<button class="bub" data-a="${w[0]}" style="--d:${i*.4}s;--x:${(i%2?1:-1)*(4+i*2)}px">${byWord?`<span class="en">${w[0]}</span>`:pic(w)}</button>`).join("")}</div>`));bind();
 stage.querySelector(".say").onclick=()=>speak(a[0]);setTimeout(()=>speak(a[0]),300);
 stage.querySelector(".bubbles").onclick=e=>{const b=e.target.closest(".bub");if(!b||b.classList.contains("pop"))return;if(b.dataset.a==a[0]){b.classList.add("pop");speak(a[0]);right(bubble,`${a[0]}（${a[1]}）`)}else wrong(b)}}
/* ABC 字母火車：補上缺的車廂（大寫、小寫輪流） */
function train(){const st=R(21),low=G.round%2==1,seq=AZ.slice(st,st+5).split(""),miss=1+R(3),ans=seq[miss],f=c=>low?c.toLowerCase():c;
 const opts=shuf([ans,...shuf(AZ.split("").filter(c=>c!=ans&&Math.abs(c.charCodeAt(0)-ans.charCodeAt(0))<5)).slice(0,2)]);
 show(frame(`<div class="q"><div class="zh">火車少了一節車廂，是哪個${low?"小寫":"大寫"}字母？</div></div><div class="trainbox"><div class="train"><span class="loco">🚂</span>${seq.map((c,i)=>`<span class="car ${i==miss?"miss":""}">${i==miss?"?":f(c)}</span>`).join("")}</div></div><div class="grid3">${opts.map(c=>`<button class="opt" data-a="${c}"><span class="big" style="font-size:40px">${f(c)}</span></button>`).join("")}</div>`));bind();
 stage.querySelector(".grid3").onclick=e=>{const b=e.target.closest(".opt");if(!b)return;if(b.dataset.a==ans){b.classList.add("good");const car=stage.querySelector(".car.miss");car.textContent=f(ans);car.classList.add("fill");speak(ans.toLowerCase());right(train,`${seq.map(f).join(" ")}`)}else wrong(b)}}
/* 精靈餵食：聽句子，點對的東西餵給精靈 */
const SENT=[w=>`I have ${w[0]}.`,w=>`I'm ${w[0]} years old.`,w=>`I'm ${w[0]}.`,w=>`It's a ${w[0]}.`,w=>`It's ${w[0]}.`,w=>w[0]=="Santa Claus"?"It's Santa Claus.":`It's a ${w[0]}.`];
function feed(){const ws=U[u].w,a=pickOne(ws),opts=shuf([a,...shuf(ws.filter(v=>v!=a)).slice(0,2)]),sent=(SENT[u]||SENT[3])(a);
 const s=JSON.parse(localStorage.getItem("ww1:dex")||"{}"),pool=SP.ALL.filter(x=>s.dex&&s.dex[x.id]==2),eater=s.buddy&&SP.ALL.find(x=>x.id==s.buddy)||pickOne(pool.length?pool:SP.LETTERS.slice(0,6));
 show(frame(`<div class="q"><div class="eater" id="eater">${MONART.draw(eater.spec,1)}</div><button class="say" data-s="${sent}">🔊 ${sent}</button><div class="zh">精靈想要什麼？點一下餵牠吃！</div></div><div class="grid3">${opts.map(w=>`<button class="opt food" data-a="${w[0]}">${pic(w)}<span class="zh">${w[1]}</span></button>`).join("")}</div>`));bind();
 stage.querySelector(".say").onclick=()=>tts(sent);setTimeout(()=>tts(sent),300);
 stage.querySelector(".grid3").onclick=e=>{const b=e.target.closest(".opt");if(!b)return;if(b.dataset.a==a[0]){b.classList.add("good","eaten");document.getElementById("eater").classList.add("yum");right(feed,`${sent}`)}else wrong(b)}}
/* 心情小劇場：看情境完成對話（用考卷的對話題型） */
function mood(){let q;try{q=exQ(["dlg"],1)[0]}catch(e){}if(!q||!q.opts)q=exQ(["sc"],1)[0];
 const eater=pickOne(SP.LETTERS);
 show(frame(`<div class="stagebox"><div class="actor">${MONART.draw(eater.spec,1)}</div><div class="bubble2">${q.q}</div></div>${q.rd?`<button class="say sm" data-s="${q.rd.replace(/"/g,"&quot;")}">🔊 唸給我聽</button>`:""}<div class="col">${q.opts.map((o,i)=>`<button class="opt line" data-i="${i}">${o.h}</button>`).join("")}</div>`));bind();
 const sb=stage.querySelector(".say.sm");if(sb)sb.onclick=()=>tts(q.rd);
 stage.querySelector(".col").onclick=e=>{const b=e.target.closest(".opt");if(!b)return;const o=q.opts[+b.dataset.i];if(o.ok){b.classList.add("good");stage.querySelector(".actor").classList.add("yum");right(mood,q.rev||"")}else wrong(b)}}
/* ---------- 許願池（爸媽設定獎勵、4 位數密碼確認兌換） ---------- */
const PRE=[["🍦","吃一支冰淇淋",60],["📺","多看 20 分鐘卡通",40],["🛝","去公園玩",50],["📖","買一本新故事書",150],["🍕","晚餐吃披薩",120],["🎮","玩桌遊一局",30]];
function wish(){G=null;window.DAILY=false;const s=ld(),list=s.wish.filter(w=>w.st!="done"),done=s.wish.filter(w=>w.st=="done").slice(-5).reverse();
 show(`<div class="sgtitle">🌠 許願池<small>存星幣，跟爸爸媽媽換真的獎勵</small></div><div class="wbank"><span class="wcoin">🪙</span><div><b>${s.pts}</b><small>我的星幣</small></div></div>
 <p class="zh" style="text-align:center">答對題目、練習過關、玩小遊戲、抓到精靈都能得到星幣。存夠了按「許願」，再請爸爸媽媽輸入密碼確認。</p>
 ${list.length?`<div class="wlist">${list.map(w=>{const can=w.p!=null&&s.pts>=w.p;return `<div class="wcard ${w.st}"><span class="wem">${w.e||"🎁"}</span><div class="wtx"><b>${esc(w.t)}</b>${w.p==null?"<small>等爸媽決定要幾個星幣</small>":`<div class="wbar2"><i style="width:${Math.min(100,s.pts/w.p*100)}%"></i></div><small>${Math.min(s.pts,w.p)} / ${w.p} 🪙</small>`}</div>${w.st=="ask"?'<span class="wst">⏳ 等爸媽確認</span>':w.p==null?"":`<button class="wgo ${can?"":"off"}" data-wish="${w.id}">${can?"🌠 許願":"還差 "+(w.p-s.pts)}</button>`}</div>`}).join("")}</div>`:`<p class="zh" style="text-align:center;margin:20px 0">還沒有願望喔！請爸爸媽媽設定獎勵，或寫下你想要的東西。</p>`}
 <div class="sgbtns"><button class="go alt" id="wIdea">✏️ 我想要…</button><button class="go" id="wPar">👩 爸媽設定</button></div>
 ${done.length?`<div class="sec">🎉 兌換過的願望</div><div class="wdone">${done.map(w=>`<span>${w.e||"🎁"} ${esc(w.t)}</span>`).join("")}</div>`:""}`);
 stage.querySelectorAll("[data-wish]").forEach(b=>b.onclick=()=>{const s=ld(),w=s.wish.find(x=>x.id==b.dataset.wish);if(!w||s.pts<w.p){toast(`還差 ${w.p-s.pts} 個星幣，加油！`);return}w.st="ask";sv(s);celebrate(3,1);toast("🌠 許願成功！請爸爸媽媽來確認");wish()});
 document.getElementById("wIdea").onclick=()=>{const t=prompt("你想要什麼獎勵？（爸爸媽媽會決定要幾個星幣）");if(!t||!t.trim())return;const s=ld();s.wish.push({id:Date.now().toString(36),e:"💭",t:t.trim().slice(0,20),p:null,st:"idea"});sv(s);wish()};
 document.getElementById("wPar").onclick=()=>gate(parent)}
function gate(fn){const s=ld();
 if(!s.pin){const a=prompt("爸媽第一次使用：請設定 4 位數密碼（孩子不要知道喔）");if(!a)return;if(!/^\d{4}$/.test(a)){alert("請輸入 4 個數字");return}if(prompt("再輸入一次密碼確認")!==a){alert("兩次不一樣，請再試一次");return}s.pin=a;sv(s);return fn()}
 const a=prompt("請輸入爸媽密碼（4 位數）");if(a==null)return;if(a===s.pin)return fn();alert("密碼不對喔")}
function parent(){const s=ld(),find=id=>s.wish.find(w=>w.id==id);
 show(`<div class="sgtitle">👩 爸媽設定<small>設定獎勵、確認兌換、送星幣</small></div>
 ${s.wish.filter(w=>w.st=="ask").map(w=>`<div class="wcard ask"><span class="wem">${w.e||"🎁"}</span><div class="wtx"><b>${esc(w.t)}</b><small>孩子想兌換：${w.p} 🪙（目前 ${s.pts}）</small></div><button class="wgo" data-ok="${w.id}">✅ 兌換</button><button class="wgo off" data-no="${w.id}">退回</button></div>`).join("")}
 <div class="sec">獎勵清單</div><div class="wlist">${s.wish.filter(w=>w.st!="done").map(w=>`<div class="wcard"><span class="wem">${w.e||"🎁"}</span><div class="wtx"><b>${esc(w.t)}</b><small>${w.p==null?"孩子的願望，還沒設定星幣":w.p+" 🪙"}</small></div><button class="wgo" data-price="${w.id}">✏️ 星幣</button><button class="wgo off" data-del="${w.id}">刪除</button></div>`).join("")||'<p class="zh">還沒有獎勵，從下面加一個吧。</p>'}</div>
 <div class="sec">快速加入</div><div class="row" style="flex-wrap:wrap">${PRE.map((p,i)=>`<button class="chip" data-pre="${i}">${p[0]} ${p[1]}・${p[2]}</button>`).join("")}</div>
 <div class="sgbtns"><button class="go alt" id="pAdd">＋ 自己寫一個</button><button class="go alt" id="pBonus">🪙 送星幣</button><button class="go alt" id="pPin">🔑 改密碼</button><button class="go" id="pDone">完成</button></div>
 <p class="note">兌換成功時會扣掉星幣。有登入雲端帳號的話，星幣和願望會跟著帳號同步。</p>`);
 const re=()=>{sv(s);parent()};
 stage.querySelectorAll("[data-ok]").forEach(b=>b.onclick=()=>{const w=find(b.dataset.ok);if(s.pts<w.p){alert("星幣不夠，先退回吧");return}s.pts-=w.p;w.st="done";s.wish.push({id:Date.now().toString(36)+"r",e:w.e,t:w.t,p:w.p,st:"open"});sv(s);celebrate(3,1);toast(`🎉 兌換成功：${w.t}`);bar();parent()});
 stage.querySelectorAll("[data-no]").forEach(b=>b.onclick=()=>{find(b.dataset.no).st="open";re()});
 stage.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(!confirm("刪除這個獎勵？"))return;s.wish=s.wish.filter(w=>w.id!=b.dataset.del);re()});
 stage.querySelectorAll("[data-price]").forEach(b=>b.onclick=()=>{const w=find(b.dataset.price),v=parseInt(prompt(`「${w.t}」要幾個星幣？`,w.p||50),10);if(!(v>0))return;w.p=v;if(w.st=="idea")w.st="open";if(w.e=="💭")w.e="🎁";re()});
 stage.querySelectorAll("[data-pre]").forEach(b=>b.onclick=()=>{const p=PRE[+b.dataset.pre];s.wish.push({id:Date.now().toString(36),e:p[0],t:p[1],p:p[2],st:"open"});re()});
 document.getElementById("pAdd").onclick=()=>{const t=prompt("獎勵名稱（例如：週末去動物園）");if(!t||!t.trim())return;const v=parseInt(prompt("需要幾個星幣？","100"),10);if(!(v>0))return;s.wish.push({id:Date.now().toString(36),e:"🎁",t:t.trim().slice(0,20),p:v,st:"open"});re()};
 document.getElementById("pBonus").onclick=()=>{const v=parseInt(prompt("要送孩子幾個星幣？","10"),10);if(!(v>0))return;s.pts+=v;re();toast(`🪙 送出 ${v} 個星幣`);bar()};
 document.getElementById("pPin").onclick=()=>{const a=prompt("新的 4 位數密碼");if(!a)return;if(!/^\d{4}$/.test(a)){alert("請輸入 4 個數字");return}s.pin=a;sv(s);toast("密碼改好了")};
 document.getElementById("pDone").onclick=wish}
window.SG={add,bar,hub,wish,daily,onRoundEnd};
document.addEventListener("DOMContentLoaded",bar);
})();
