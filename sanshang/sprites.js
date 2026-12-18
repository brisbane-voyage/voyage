// 三上英語：字母精靈圖鑑（原創，26 隻字母精靈＋6 隻單元精靈）。畫法在 mons-art.js（和數學共用）。
// 玩法：練習一輪時會出現野生精靈，第一次就答對會讓牠累（3 格）；一輪拿到 ⭐⭐ 以上、牠累了，就能丟抓抓球。
// 存檔 ww1:dex {dex{id:1 看過/2 抓到}, xp{id}, evo{id}, buddy, balls, sb, day{d,n,got}, streak{last,n}}
(function(){
const S=(id,L,w,zh,spec,evo)=>({id,L,w,zh,spec,evo:evo||null});
const LETTERS=[
S("A","A","ant","螞蟻",{body:"bean",c:"#ff6b5e",top:"antenna",c2:"#ffd23f",mouth:"smile",ir:"#8a1f1f"},{n:"queen ant",zh:"螞蟻女王",spec:{extra:"crown",wings:"bug"}}),
S("B","B","bear","熊",{body:"round",c:"#b07a4a",top:"bear",c2:"#f0c9a0",belly:"#f0c9a0",mouth:"smile",ir:"#3a2216"},{n:"king bear",zh:"熊大王",spec:{extra:"crown",c:"#9a6236"}}),
S("C","C","cat","貓",{body:"round",c:"#ffb04a",top:"cat",tail:"curl",mouth:"w",ir:"#2f9e44",belly:"#fff1d6"},{n:"magic cat",zh:"魔法貓",spec:{extra:"hat",xc:"#7c5cff"}}),
S("D","D","dog","狗",{body:"round",c:"#e8c08a",top:"bear",ec:"#a5713e",c2:"#c78f55",mouth:"open",ir:"#5a3216",belly:"#fff6e6"},{n:"hero dog",zh:"英雄狗",spec:{extra:"scarf",xc:"#e8383b",wings:"bird",wc:"#ffffff"}}),
S("E","E","elephant","大象",{body:"wide",c:"#9bb2d6",top:"trunk",mouth:"smile",ir:"#2a3a5a"}),
S("F","F","fox","狐狸",{body:"round",c:"#ff8a3a",top:"fox",c2:"#fff1e0",tail:"fluffy",tc:"#ff8a3a",belly:"#fff1e0",mouth:"w",ir:"#5a2a10",lash:true}),
S("G","G","goat","山羊",{body:"round",c:"#f4efe4",top:"curl",c2:"#b89a6a",mouth:"w",ir:"#8a6a3a"}),
S("H","H","hippo","河馬",{body:"wide",c:"#b09ad8",top:"bear",c2:"#ffc4e1",mouth:"open",ir:"#3a2a6a",belly:"#e6dcff"}),
S("I","I","iguana","鬣蜥",{body:"bean",c:"#5ed18a",top:"tuft",c2:"#2fa05a",tail:"snake",pat:"scales",pc:"#2f8a5a",mouth:"smile",ir:"#c79410"}),
S("J","J","jellyfish","水母",{body:"blob",c:"#ff9fd6",top:"none",pat:"spots",pc:"#ffffff",mouth:"o",ir:"#a01f6a",arms:false,feet:false},{n:"rainbow jellyfish",zh:"彩虹水母",spec:{c:"#b39cff",top:"halo",c2:"#ffe066",pat:"stars"}}),
S("K","K","koala","無尾熊",{body:"round",c:"#a8b0bc",top:"bear",c2:"#ffffff",mouth:"smile",ir:"#2a2a3a",belly:"#e8ecf2"}),
S("L","L","lion","獅子",{body:"round",c:"#ffc04d",top:"mane",c2:"#e8803a",mouth:"open",ir:"#8a4b10",belly:"#fff1c6"},{n:"lion king",zh:"獅子王",spec:{extra:"crown"}}),
S("M","M","monkey","猴子",{body:"round",c:"#a86a3a",top:"bear",c2:"#f5d0a8",tail:"curl",belly:"#f5d0a8",mouth:"open",ir:"#3a2010"}),
S("N","N","narwhal","獨角鯨",{body:"blob",c:"#6ec8ff",top:"horn1",c2:"#fff3c4",tail:"fish",mouth:"smile",ir:"#1f5fa0",arms:false,feet:false}),
S("O","O","owl","貓頭鷹",{body:"pear",c:"#8a7ad8",top:"tuft",c2:"#6a5ac0",wings:"bird",mouth:"beak",ir:"#ffb020",belly:"#e9e3ff"},{n:"wise owl",zh:"智慧貓頭鷹",spec:{extra:"glasses"}}),
S("P","P","panda","熊貓",{body:"round",c:"#ffffff",top:"bear",ec:"#2b2a33",c2:"#555566",mouth:"smile",ir:"#2b2a33",pat:"none"}),
S("Q","Q","quail","鵪鶉",{body:"pear",c:"#c98a5a",top:"tuft",c2:"#7a4a2a",mouth:"beak",ir:"#3a2216",pat:"spots",pc:"#8a5a3a",belly:"#f5e0c8"}),
S("R","R","rabbit","兔子",{body:"round",c:"#ffffff",top:"bunny",mouth:"w",ir:"#e0508a",lash:true},{n:"moon rabbit",zh:"月亮兔",spec:{c:"#fff3c4",extra:"crown",wings:"fairy"}}),
S("S","S","snake","蛇",{body:"bean",c:"#7cd36b",tail:"snake",pat:"stripes",pc:"#3f9b4b",mouth:"fang",ir:"#c79410",arms:false,feet:false},{n:"sky snake",zh:"飛天蛇",spec:{wings:"dragon",wc:"#c6f5b8",top:"horn2",c2:"#ffe08a"}}),
S("T","T","tiger","老虎",{body:"round",c:"#ff9a3a",top:"cat",pat:"stripes",pc:"#3a2010",tail:"stripe",mouth:"open",ir:"#2f9e44",belly:"#fff1e0"}),
S("U","U","unicorn","獨角獸",{body:"round",c:"#fff6fb",top:"horn1",c2:"#ffd23f",tail:"fluffy",tc:"#ff9fd6",mouth:"smile",ir:"#7c5cff",lash:true},{n:"sky unicorn",zh:"天馬獨角獸",spec:{wings:"fairy",wc:"#c9e8ff",pat:"stars",pc:"#ffd6f0"}}),
S("V","V","volcano","火山",{body:"pear",c:"#a0705a",top:"flame",c2:"#ff6a2a",mouth:"open",ir:"#7a1010",pat:"spots",pc:"#7a503a"}),
S("W","W","whale","鯨魚",{body:"wide",c:"#3b9cff",top:"fin",tail:"fish",mouth:"smile",ir:"#123a6a",belly:"#d6ecff",feet:false},{n:"star whale",zh:"星空鯨",spec:{c:"#5a5acf",pat:"stars",pc:"#ffe066",extra:"gem",xc:"#5ad8ff"}}),
S("X","X","x-ray fish","X光魚",{body:"round",c:"#c9f0ff",top:"fin",tail:"fish",tc:"#7fd3ff",pat:"stripes",pc:"#7fb8d8",mouth:"o",ir:"#1f6fd1",feet:false}),
S("Y","Y","yak","犛牛",{body:"wide",c:"#8a5a3a",top:"curl",c2:"#f0e0c0",mouth:"w",ir:"#2a1a10",belly:"#b88a6a"}),
S("Z","Z","zebra","斑馬",{body:"round",c:"#f6f6fa",top:"tuft",c2:"#2b2a33",pat:"scales",pc:"#2b2a33",tail:"stripe",mouth:"smile",ir:"#2b2a33",belly:"#ffffff"}),
];
LETTERS.forEach(x=>x.spec.letter=x.L.toUpperCase()+x.L.toLowerCase());
const UNITS=[
S("u0",null,"number","數字精靈",{body:"blob",c:"#ffd23f",top:"star",c2:"#ff6b5e",letter:"123",mouth:"open",ir:"#c25a00"},{n:"super number",zh:"超級數字精靈",spec:{extra:"crown",wings:"fairy"}}),
S("u1",null,"birthday","生日精靈",{body:"bean",c:"#ffd0e5",top:"flame",c2:"#ffb020",pat:"stars",pc:"#ff6b9d",mouth:"open",ir:"#c0267a"}),
S("u2",null,"feelings","心情精靈",{body:"round",c:"#ff8fb1",top:"antenna",c2:"#ffe066",mouth:"smile",ir:"#c0267a",lash:true},{n:"rainbow feelings",zh:"彩虹心情精靈",spec:{c:"#b39cff",wings:"fairy",extra:"gem"}}),
S("u3",null,"toy","玩具精靈",{body:"wide",c:"#5aa9f0",top:"antenna",c2:"#ff5d73",extra:"helmet",xc:"#ffd23f",mouth:"open",ir:"#123a6a"}),
S("u4",null,"color","顏色精靈",{body:"blob",c:"#7cd36b",top:"petal",c2:"#ff8fd0",pat:"spots",pc:"#ffd23f",mouth:"smile",ir:"#7c5cff"}),
S("u5",null,"snow","雪人精靈",{body:"round",c:"#ffffff",top:"cloud",extra:"scarf",xc:"#e8383b",mouth:"smile",ir:"#1f6fd1"},{n:"snow king",zh:"雪國國王",spec:{evoExtra:"crown",c:"#e6f4ff"}}),
];
const ALL=LETTERS.concat(UNITS);ALL.forEach(x=>{if(x.evo)x.spec.evo=x.evo.spec});
const HP=3,GOAL=20,EVO=30,RATE=.75,KEY="ww1:dex";
const ld=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}s=s||{};s.dex=s.dex||{};s.xp=s.xp||{};s.evo=s.evo||{};if(s.balls==null)s.balls=5;s.sb=s.sb||0;s.day=s.day||{d:"",n:0,got:0};s.streak=s.streak||{last:"",n:0};return s};
const sv=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const byId=id=>ALL.find(x=>x.id==id);
const nm=(x,s)=>s.evo[x.id]&&x.evo?x.evo.zh:x.zh, en=(x,s)=>s.evo[x.id]&&x.evo?x.evo.n:x.w;
const art=(x,s,cls)=>`<span class="dmon ${cls||""}">${MONART.draw(x.spec,s.evo[x.id]&&x.evo?2:1)}</span>`;
const title=(x,s)=>(x.L?x.L+x.L.toLowerCase()+" ":"")+nm(x,s);
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const caught=s=>ALL.filter(x=>s.dex[x.id]==2).length;
function toast(t){const e=document.createElement("div");e.className="toast";e.innerHTML=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
let W=null;   // 這一輪的野生精靈 {id,hp}
function pick(unitWords){
 const s=ld();let pool;
 if(Math.random()<.2&&unitWords.unit!=null)pool=[UNITS[unitWords.unit]];
 else{const ls=new Set((unitWords.text||"").toUpperCase().replace(/[^A-Z]/g,"").split(""));pool=LETTERS.filter(x=>ls.has(x.L));if(pool.length<3)pool=LETTERS}
 const fresh=pool.filter(x=>s.dex[x.id]!=2),list=fresh.length&&Math.random()<.85?fresh:pool,x=list[Math.random()*list.length|0];
 if(!s.dex[x.id]){s.dex[x.id]=1;sv(s)}return x.id;
}
const SP={
 ALL,LETTERS,UNITS,
 start(info){W=info?{id:pick(info),hp:HP}:null;SP.bar()},
 stop(){W=null},
 head(){if(!W)return "";const s=ld(),x=byId(W.id);return `<div class="wildsp ${W.hp?"":"tired"}">${art(x,s)}<div class="winfo"><b>${W.hp?"野生的 ":"累了！"}${title(x,s)}${s.dex[x.id]==2?" <small>已抓過</small>":""}</b><div class="wpips">${Array.from({length:HP},(_,i)=>`<i class="${i<W.hp?"on":""}"></i>`).join("")}</div><small>${W.hp?`第一次就答對 ${W.hp} 題，牠就會累`:"這一輪拿到 ⭐⭐ 就能丟球！"}</small></div></div>`},
 hit(){const s=ld(),t=today();
  if(s.day.d!=t)s.day={d:t,n:0,got:0};
  if(s.streak.last!=t){const y=new Date(Date.now()-864e5),ys=y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate();s.streak.n=s.streak.last==ys?s.streak.n+1:1;s.streak.last=t;if(s.streak.n%7==0){s.sb++;setTimeout(()=>toast(`🔥 連續 ${s.streak.n} 天！得到 1 顆 🌟 黃金球`),400)}}
  s.day.n++;if(s.day.n>=GOAL&&!s.day.got){s.day.got=1;s.balls+=3;setTimeout(()=>toast("🎯 今天答對 20 題！得到 3 顆 🫧 抓抓球"),300)}
  if(s.buddy&&s.dex[s.buddy]==2)s.xp[s.buddy]=(s.xp[s.buddy]||0)+1;
  sv(s);if(W&&W.hp>0){W.hp--;const e=document.querySelector(".wildsp");if(e){e.outerHTML=SP.head();const m=document.querySelector(".wildsp .dmon");if(m)m.classList.add("hit")}}
  SP.bar()},
 end(st){const box=document.querySelector("#stage .end");if(!box){W=null;return}
  let h="";const s=ld();
  if(W){const x=byId(W.id);
   if(st>=2&&W.hp==0)h+=`<div class="catch" id="spCatch">${art(x,s,"cm")}<p id="spMsg"><b>${title(x,s)}</b> 累了，快丟球！</p><div class="balls"></div></div>`;
   else h+=`<div class="catch run">${art(x,s)}<p>${title(x,s)} 跑走了…<br><small>${st<2?"拿到 ⭐⭐ 以上":"第一次就答對多一點題"}，下次就抓得到！</small></p></div>`}
  const b=s.buddy&&byId(s.buddy);
  if(b&&b.evo&&!s.evo[b.id]&&s.dex[b.id]==2&&(s.xp[b.id]||0)>=EVO){s.evo[b.id]=1;sv(s);h+=`<div class="evo"><div class="evrow"><span class="evfrom">${MONART.draw(b.spec,1)}</span><span class="evarr">✨</span><span class="evto">${MONART.draw(b.spec,2)}</span></div><p>🎉 <b>${b.zh}</b> 進化成 <b>${b.evo.zh}</b>（${b.evo.n}）了！</p></div>`;setTimeout(()=>{try{tts(`Wow! ${b.evo.n}!`)}catch(e){}},600)}
  if(h){box.insertAdjacentHTML("beforeend",h);SP.balls()}
 },
 balls(){const box=document.getElementById("spCatch");if(!box)return;const s=ld(),bb=box.querySelector(".balls");
  bb.innerHTML=(s.balls?`<button class="ballbtn" data-b="n">🫧 丟抓抓球 <small>剩 ${s.balls}</small></button>`:"")+(s.sb?`<button class="ballbtn super" data-b="s">🌟 黃金球 <small>剩 ${s.sb}</small></button>`:"")||`<p class="zh">球用完了！每天答對 20 題可以拿 3 顆抓抓球。</p>`;
  bb.onclick=e=>{const b=e.target.closest(".ballbtn");if(!b||!W)return;const s=ld(),sup=b.dataset.b=="s";if(sup){if(!s.sb)return;s.sb--}else{if(!s.balls)return;s.balls--}sv(s);
   const ok=sup||Math.random()<RATE,x=byId(W.id),mon=box.querySelector(".dmon");bb.innerHTML="";mon.classList.remove("pop");mon.classList.add("inball");
   const ball=document.createElement("span");ball.className="pball"+(sup?" super":"");box.insertBefore(ball,mon);
   setTimeout(()=>{const s=ld();
    if(ok){const first=s.dex[x.id]!=2;s.dex[x.id]=2;if(first&&!s.buddy)s.buddy=x.id;if(!first)s.balls++;sv(s);if(window.SG)SG.add(first?10:2);ball.classList.add("done");
     document.getElementById("spMsg").innerHTML=first?`🎉 抓到了！<b>${title(x,s)}</b>（${en(x,s)}）加入圖鑑！`:`又抓到 <b>${title(x,s)}</b>！牠送你 1 顆 🫧 抓抓球`;
     try{tts(x.L?`${x.L}. ${x.w}!`:`${x.w}!`)}catch(e){}if(window.celebrate)celebrate(3,1);W=null;SP.bar()}
    else{ball.remove();mon.classList.remove("inball");mon.classList.add("pop");document.getElementById("spMsg").innerHTML=`差一點！<b>${title(x,s)}</b> 跳出來了，再丟一次！`;SP.balls()}
   },1900)}},
 bar(){const el=document.getElementById("spbar");if(!el)return;const s=ld(),d=s.day.d==today()?s.day.n:0,b=s.buddy&&byId(s.buddy);
  el.innerHTML=`<button class="spdex" id="spDexBtn">${b&&s.dex[b.id]==2?art(b,s,"bud"):`<span class="ico">📕</span>`}<span>精靈圖鑑 <b>${caught(s)}/${ALL.length}</b></span></button><span class="spinfo">🎯 今天 ${d}/${GOAL}${s.day.d==today()&&s.day.got?" ✅":""}<br>🫧 ${s.balls}　🌟 ${s.sb}</span>`;
  document.getElementById("spDexBtn").onclick=()=>SP.dex()},
 dex(tab){const s=ld();tab=tab||"L";const list=tab=="L"?LETTERS:UNITS;
  let ov=document.getElementById("sdex");if(!ov){ov=document.createElement("div");ov.id="sdex";document.body.appendChild(ov)}
  ov.innerHTML=`<div class="wbox"><div class="whead"><b>📕 精靈圖鑑　${caught(s)}/${ALL.length}</b><button class="wx" data-x="1">✕</button></div>
  <div class="wsex"><button class="tab ${tab=="L"?"on":""}" data-t="L">🔤 字母精靈</button><button class="tab ${tab=="U"?"on":""}" data-t="U">📚 單元精靈</button></div>
  <div class="wtip">練習時第一次就答對，讓精靈累了；一輪拿到 ⭐⭐ 就能丟抓抓球。抓到的精靈點一下可以聽英文、當夥伴！</div>
  <div class="sgrid">`+list.map(x=>{const st=s.dex[x.id]||0;return `<button class="scard s${st} ${s.buddy==x.id?"buddy":""}" data-id="${x.id}">${art(x,s)}<span>${st==2?title(x,s):x.L?x.L+x.L.toLowerCase()+" ？？？":"？？？"}</span>${s.buddy==x.id?"<em>夥伴</em>":""}${s.evo[x.id]?"<i>★</i>":""}</button>`}).join("")+`</div>
  <div id="sinfo"></div><button class="go" data-x="1" style="width:100%">完成</button></div>`;
  ov.style.display="flex";
  ov.onclick=e=>{const b=e.target.closest("button");if(e.target==ov||(b&&b.dataset.x)){ov.style.display="none";SP.bar();return}if(!b)return;
   if(b.dataset.t)return SP.dex(b.dataset.t);
   if(b.dataset.bud){const s=ld();s.buddy=b.dataset.bud;sv(s);return SP.dex(tab)}
   if(b.dataset.say){try{tts(b.dataset.say)}catch(e){}return}
   if(b.dataset.id){const x=byId(b.dataset.id),s=ld(),st=s.dex[x.id]||0,el=document.getElementById("sinfo"),xp=s.xp[x.id]||0;
    el.innerHTML=st==2?`<div class="sinfo">${art(x,s)}<div><b>${title(x,s)}</b><br><button class="say sm" data-say="${x.L?x.L+". "+en(x,s):en(x,s)}">🔊 ${en(x,s)}</button><div class="zh">${x.evo?(s.evo[x.id]?"⭐ 已經進化了！":`當夥伴第一次就答對 ${EVO} 題會進化：${xp}/${EVO}`):"這隻精靈不會進化"}</div>${s.buddy==x.id?`<div class="zh">✅ 現在是你的夥伴</div>`:`<button class="go" data-bud="${x.id}" style="margin-top:6px;padding:8px 18px;font-size:15px">⭐ 設為夥伴</button>`}</div></div>`
     :`<div class="sinfo">${art(x,s,st?"gray":"sil")}<div><b>${st?title(x,s):"還沒遇到"}</b><div class="zh">${st?"遇到過了，還沒抓到！":"去練習就有機會遇到"}</div></div></div>`;
    el.scrollIntoView({block:"nearest",behavior:"smooth"})}};
 }
};
window.SP=SP;
document.addEventListener("DOMContentLoaded",()=>SP.bar());
})();
