/* ---------- 抓寶系統（航向布里斯本）：起始夥伴三選一、野生怪物對戰、丟球、道館賽、圖鑑、進化 ----------
   怪物全部原創（海洋與澳洲動物主題，畫法 js/mons-art.js，和數學、三上英語共用同一份）；每隻的英文名字就是一個單字。
   3D 八傑（js/mon3d.js）是每座島的道館館主：島上最後一關＝道館賽，通關拿道館徽章；8 枚集滿 → 布里斯本聯盟，傳說怪物現身。
   存檔（ielts-voyage-v2 裡）：dex{id:1 看過/2 抓到}、mxp{id}、evo{id}、buddy、starter、balls、sballs、ballDay、gym{世界id:1}
   用到 app.js 的全域：S、save、L、show、speak、confetti、renderMap、renderBar、WORLDS、BOSS、today */
(function(){
"use strict";
const M=(id,z,n,en,spec,evo)=>({id,z,n,en,spec,evo:evo||null});
const STARTERS=[
 M("s1",-1,"浪浪","dolphin",{body:"blob",c:"#3fa9f5",top:"fin",tail:"fish",tc:"#7fd3ff",belly:"#dff3ff",mouth:"open",ir:"#1f5fa0",feet:false},{n:"巨浪海豚",en:"ocean dolphin",spec:{c:"#1f7fd9",wings:"fairy",wc:"#bfe9ff",extra:"gem",xc:"#ffe066"}}),
 M("s2",-1,"尤尤","koala",{body:"round",c:"#9aa6b8",top:"bear",c2:"#ffffff",belly:"#e8ecf2",extra:"none",mouth:"smile",ir:"#2f6b3a",pat:"none"},{n:"森林王無尾熊",en:"koala king",spec:{c:"#7f8ca2",extra:"crown",evoExtra:"scarf",xc2:"#4caf50"}}),
 M("s3",-1,"跳跳","kangaroo",{body:"pear",c:"#f29a4a",top:"fox",c2:"#ffe2c4",tail:"curl",belly:"#ffe2c4",mouth:"open",ir:"#7a3a10"},{n:"拳擊袋鼠王",en:"boxer kangaroo",spec:{c:"#e07a2a",extra:"scarf",xc:"#e8383b",evoExtra:"crown"}}),
];
const WILD=[
 /* 0 海灘與大海 */
 M("w01",0,"碎浪蟹","crab",{body:"wide",c:"#ff6b4a",top:"antenna",c2:"#fff3b0",mouth:"w",ir:"#7a1010",pat:"spots",pc:"#ffb08a"},{n:"盔甲大蟹",en:"king crab",spec:{c:"#d8342a",extra:"helmet",xc:"#ffd23f"}}),
 M("w02",0,"星星海星","starfish",{body:"round",c:"#ffc04d",top:"star",c2:"#ff8a3a",pat:"stars",pc:"#fff3c4",mouth:"smile",ir:"#a0500a"}),
 M("w03",0,"小海馬","seahorse",{body:"bean",c:"#ffd23f",top:"tuft",c2:"#ffb020",tail:"curl",mouth:"o",ir:"#8a5a10",arms:false,feet:false}),
 M("w04",0,"墨墨章魚","octopus",{body:"blob",c:"#b36bff",pat:"spots",pc:"#e3c6ff",mouth:"o",ir:"#4a1a8a"},{n:"深海大王章魚",en:"giant octopus",spec:{c:"#7c3aed",extra:"crown"}}),
 M("w05",0,"漂漂水母","jellyfish",{body:"blob",c:"#ff9fd6",top:"halo",c2:"#ffe0f2",mouth:"smile",ir:"#a01f6a",arms:false,feet:false}),
 M("w06",0,"海龜寶","turtle",{body:"wide",c:"#5ccf8a",top:"shell",c2:"#3f9b6a",pat:"scales",pc:"#2f7a50",mouth:"smile",ir:"#1f5a3a"},{n:"千年海龜",en:"sea turtle",spec:{c:"#2fae6a",extra:"gem",xc:"#5ad8ff"}}),
 M("w07",0,"小企鵝","penguin",{body:"pear",c:"#3b5aa0",belly:"#ffffff",wings:"bird",wc:"#2a4080",mouth:"beak",ir:"#1a1a3a"}),
 M("w08",0,"沙沙鷗","seagull",{body:"pear",c:"#ffffff",top:"tuft",c2:"#d0d6e0",wings:"bird",wc:"#c9d2e0",mouth:"beak",ir:"#3a3a5a"}),
 /* 1 澳洲叢林 */
 M("w09",1,"尤加利熊","koala",{body:"round",c:"#a8b0bc",top:"bear",c2:"#ffffff",belly:"#e8ecf2",mouth:"smile",ir:"#2a2a3a",top2:null}),
 M("w10",1,"跳跳袋鼠","kangaroo",{body:"pear",c:"#d9935a",top:"fox",c2:"#ffe0c0",tail:"curl",belly:"#ffe0c0",mouth:"open",ir:"#5a2a10"}),
 M("w11",1,"毛毛袋熊","wombat",{body:"wide",c:"#9a7a5a",top:"bear",c2:"#c9a98a",mouth:"w",ir:"#3a2010",belly:"#c9a98a"},{n:"地洞袋熊王",en:"wombat king",spec:{c:"#7a5a3a",extra:"crown"}}),
 M("w12",1,"微笑短尾袋鼠","quokka",{body:"round",c:"#c99a6a",top:"bear",c2:"#e8c8a8",mouth:"open",ir:"#3a2010",belly:"#f0dcc4"}),
 M("w13",1,"刺刺針鼴","echidna",{body:"wide",c:"#8a6a4a",top:"crystal",c2:"#e8d0b0",mouth:"o",ir:"#2a1a10"}),
 M("w14",1,"鴨嘴獸","platypus",{body:"wide",c:"#8a5a3a",tail:"leaf",tc:"#6a4024",mouth:"beak",ir:"#2a1a10",belly:"#c9a080"},{n:"超能鴨嘴獸",en:"super platypus",spec:{c:"#5a8acf",extra:"glasses"}}),
 M("w15",1,"長腿鴯鶓","emu",{body:"pear",c:"#7a6a5a",top:"tuft",c2:"#4a3a2a",mouth:"beak",ir:"#c0802a",wings:"bird",wc:"#5a4a3a"}),
 M("w16",1,"哈哈笑翠鳥","kookaburra",{body:"pear",c:"#c9a878",top:"tuft",c2:"#7a5a3a",wings:"bird",wc:"#5a8acf",mouth:"beak",ir:"#3a2010",belly:"#ffffff"},{n:"大笑王翠鳥",en:"laughing king",spec:{extra:"crown"}}),
 /* 2 珊瑚礁與河流 */
 M("w17",2,"鱷魚寶","crocodile",{body:"wide",c:"#5aa84a",pat:"scales",pc:"#3a7a2a",tail:"snake",mouth:"fang",ir:"#d9a000",belly:"#d8f0b8"},{n:"河流鱷魚王",en:"river crocodile",spec:{c:"#3a8a3a",extra:"crown",top:"horn2",c2:"#ffe08a"}}),
 M("w18",2,"綠樹蛙","frog",{body:"wide",c:"#5ee08a",top:"bear",c2:"#5ee08a",mouth:"open",ir:"#d9a000",belly:"#f0ffd0",pat:"spots",pc:"#2fa05a"}),
 M("w19",2,"大嘴鵜鶘","pelican",{body:"pear",c:"#ffffff",wings:"bird",wc:"#d8dee8",mouth:"beak",ir:"#3a3a5a",top:"tuft",c2:"#ffb020"}),
 M("w20",2,"傘蜥","lizard",{body:"round",c:"#d9a05a",top:"mane",c2:"#ff7a3a",tail:"snake",mouth:"fang",ir:"#7a3a10"}),
 M("w21",2,"藍閃蝶","butterfly",{body:"bean",c:"#3b82f6",wings:"fairy",wc:"#7fd3ff",top:"antenna",c2:"#ffe066",mouth:"smile",ir:"#1a3a8a",lash:true},{n:"極光閃蝶",en:"rainbow butterfly",spec:{c:"#8b5cf6",wc:"#ffd6f5",extra:"crown"}}),
 M("w22",2,"倒掛狐蝠","bat",{body:"round",c:"#7a5a4a",top:"cat",wings:"bat",wc:"#4a3a3a",mouth:"fang",ir:"#d9a000"}),
 M("w23",2,"鳳頭鸚鵡","cockatoo",{body:"pear",c:"#ffffff",top:"tuft",c2:"#ffd23f",wings:"bird",wc:"#e8eef6",mouth:"beak",ir:"#2a2a3a"}),
 M("w24",2,"水龍蜥","water dragon",{body:"bean",c:"#4fbf8a",top:"tuft",c2:"#2f8a5a",tail:"snake",pat:"scales",pc:"#2f8a5a",mouth:"smile",ir:"#d9a000"},{n:"瀑布水龍",en:"waterfall dragon",spec:{wings:"dragon",wc:"#9ef0c8"}}),
 /* 3 布里斯本城市與天空 */
 M("w25",3,"垃圾桶朱鷺","ibis",{body:"pear",c:"#ffffff",top:"tuft",c2:"#2b2a33",wings:"bird",wc:"#e0e4ec",mouth:"beak",ir:"#2b2a33"}),
 M("w26",3,"彩虹吸蜜鸚鵡","lorikeet",{body:"pear",c:"#3b82f6",belly:"#ffb020",wings:"bird",wc:"#4caf50",mouth:"beak",ir:"#e8383b",top:"tuft",c2:"#2a5ad8"},{n:"彩虹鸚鵡王",en:"rainbow king",spec:{extra:"crown",pat:"stars",pc:"#ffe066"}}),
 M("w27",3,"黑白喜鵲","magpie",{body:"pear",c:"#2b2a33",belly:"#ffffff",wings:"bird",wc:"#ffffff",mouth:"beak",ir:"#e8383b"}),
 M("w28",3,"黏黏壁虎","gecko",{body:"bean",c:"#a8d86a",pat:"spots",pc:"#6a9a3a",tail:"snake",mouth:"smile",ir:"#d9a000"}),
 M("w29",3,"金色野犬","dingo",{body:"round",c:"#e8a64a",top:"fox",c2:"#fff1d6",tail:"fluffy",tc:"#e8a64a",belly:"#fff1d6",mouth:"open",ir:"#5a2a10"},{n:"沙漠狼王",en:"desert dingo",spec:{c:"#d0802a",extra:"scarf",xc:"#3b82f6"}}),
 M("w30",3,"嗡嗡蜂","bee",{body:"round",c:"#ffd23f",top:"antenna",c2:"#2b2a33",wings:"bug",pat:"stripes",pc:"#3a2e1e",mouth:"open",ir:"#8a5226"}),
 M("w31",3,"夜行貓頭鷹","owl",{body:"pear",c:"#8a6a4a",top:"tuft",c2:"#5a4030",wings:"bird",mouth:"beak",ir:"#ffb020",belly:"#e8d8c0"},{n:"智者貓頭鷹",en:"wise owl",spec:{extra:"glasses"}}),
 M("w32",3,"負鼠","possum",{body:"round",c:"#9aa0b0",top:"cat",tail:"curl",mouth:"w",ir:"#2a2a3a",belly:"#e8ecf2"}),
];
const LEGEND=M("L1",-2,"南十字星龍","southern cross",{body:"round",c:"#ffd23f",top:"star",c2:"#ffffff",wings:"dragon",wc:"#ffe9a0",tail:"flame",tc:"#ff9f1c",pat:"stars",pc:"#fff7d6",extra:"crown",mouth:"open",ir:"#3b82f6"});
const ALLM=[...STARTERS,...WILD,LEGEND];ALLM.forEach(x=>{if(x.evo)x.spec.evo=x.evo.spec});
const byId=id=>ALLM.find(x=>x.id===id);
const EVO=40,BALLS0=5,RATE_LOW=.7,RATE_ZERO=.9;
const st=()=>{S.dex=S.dex||{};S.mxp=S.mxp||{};S.evo=S.evo||{};S.gym=S.gym||{};if(S.balls==null)S.balls=BALLS0;S.sballs=S.sballs||0;return S};
const nm=x=>S.evo&&S.evo[x.id]&&x.evo?x.evo.n:x.n, en=x=>S.evo&&S.evo[x.id]&&x.evo?x.evo.en:x.en;
const art=(x,cls)=>`<span class="cm ${cls||""}">${MONART.draw(x.spec,S.evo&&S.evo[x.id]&&x.evo?2:1)}</span>`;
const caught=()=>ALLM.filter(x=>S.dex&&S.dex[x.id]===2).length;
function toast(t){const e=document.createElement("div");e.className="ctoast";e.innerHTML=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2800)}
const $=s=>document.querySelector(s);
/* ---------- 對戰：每關一隻野生怪物（島上最後一關是 3D 館主） ---------- */
let B=null,BOX="#battle";
function zoneOf(wi){return wi%4}
function pickWild(wi){const z=zoneOf(wi),pool=WILD.filter(x=>x.z===z),fresh=pool.filter(x=>S.dex[x.id]!==2),list=fresh.length&&Math.random()<.85?fresh:pool;return list[Math.random()*list.length|0]}
function isGym(wi,ui){const w=WORLDS[wi];return !!(BOSS[w.id]&&ui===w.units.length-1)}
function start(){st();B=null;BOX="#battle";const box=$(BOX);if(!box)return;
  if(!L||L.total<3){box.innerHTML="";return}
  const gym=isGym(L.wi,L.ui);const need=Math.max(3,Math.round(L.total*.7));
  if(gym){const bo=BOSS[WORLDS[L.wi].id];B={gym:true,wid:WORLDS[L.wi].id,name:bo[1],kind:bo[0],em:bo[2],hp:100,dmg:100/need}}
  else{const x=pickWild(L.wi);if(!S.dex[x.id]){S.dex[x.id]=1;save()}B={id:x.id,hp:100,dmg:100/need,tries:0}}
  draw();hookCorrect();
}
function hookCorrect(){let c=L.correct||0;try{delete L.correct}catch(e){}Object.defineProperty(L,"correct",{configurable:true,enumerable:true,get:()=>c,set:v=>{if(v>c)hit(v-c);c=v}})}
function draw(anim){const box=$(BOX);if(!box||!B)return;const b=S.buddy&&byId(S.buddy);
  const low=B.hp<30,mon=B.gym?`<div class="mon-stage cbig gymmon" data-mon="${B.kind}"><span class="fb">${B.em}</span></div>`:art(byId(B.id),"cbig wild"+(anim?" "+anim:""));
  box.innerHTML=`<div class="arena ${B.gym?"gym":""}">${b?`<div class="mine">${art(b,"cmine")}</div>`:""}<div class="foe">${mon}</div>
   <div class="binfo"><b>${B.gym?"🏟️ 道館賽：館主 "+B.name:"野生的 "+nm(byId(B.id))}${!B.gym&&S.dex[B.id]===2?" <small>已抓過</small>":""}</b>
   <div class="hpbar"><i style="width:${Math.max(0,B.hp)}%" class="${low?"low":""}"></i></div>
   <small>${B.gym?(B.hp>0?"答對題目，讓夥伴攻擊館主！":"館主倒下了！完成這關就拿到道館徽章"):B.hp<=0?"牠倒下了！快丟球":low?"牠快不行了！可以丟球了":"答對題目，夥伴就會攻擊牠"}</small>
   ${!B.gym&&low?`<div class="cballs">${S.balls?`<button class="cball" data-b="n">🫧 丟球 <small>${S.balls}</small></button>`:""}${S.sballs?`<button class="cball gold" data-b="s">🌟 <small>${S.sballs}</small></button>`:""}${!S.balls&&!S.sballs?`<small>沒有球了，今日目標達成送 3 顆</small>`:""}</div>`:""}</div></div>`;
  box.querySelectorAll(".cball").forEach(bt=>bt.onclick=()=>throwBall(bt.dataset.b==="s"));
}
function hit(n){if(!B)return;B.hp=Math.max(0,B.hp-B.dmg*n);if(S.buddy&&S.dex[S.buddy]===2)S.mxp[S.buddy]=(S.mxp[S.buddy]||0)+n;
  const m=$(BOX+" .cmine");if(m){m.classList.remove("atk");void m.offsetWidth;m.classList.add("atk")}
  setTimeout(()=>{draw("hit");if(B&&B.gym&&window.MON3D)try{MON3D.react&&MON3D.react("sad")}catch(e){}},260)}
function throwBall(sup){if(!B||B.gym||B.done)return;if(sup){if(!S.sballs)return;S.sballs--}else{if(!S.balls)return;S.balls--}save();
  const x=byId(B.id),rate=sup?1:B.hp<=0?RATE_ZERO:RATE_LOW,ok=Math.random()<rate,foe=$(BOX+" .foe");B.tries++;
  foe.insertAdjacentHTML("beforeend",`<span class="pball ${sup?"gold":""}"></span>`);foe.querySelector(".cm").classList.add("inball");
  window.sfx&&sfx.tap&&sfx.tap();
  setTimeout(()=>{if(!B)return;
    if(ok){const first=S.dex[x.id]!==2;S.dex[x.id]=2;if(!first)S.balls++;B.done=true;save();window.sfx&&sfx.badge&&sfx.badge();confetti(80);try{speak(x.en)}catch(e){}
      $(BOX).innerHTML=`<div class="arena caught">${art(x,"cbig")}<div class="binfo"><b>🎉 抓到了！${nm(x)}</b><small>英文是 <b>${x.en}</b>（${first?`加入圖鑑 ${caught()}/${ALLM.length}`:"又抓到一次，送你 1 顆球"}）</small><button class="cball" id="cSay">🔊 ${x.en}</button></div></div>`;
      const cs=$("#cSay");if(cs)cs.onclick=()=>speak(x.en)}
    else{window.sfx&&sfx.bad&&sfx.bad();toast(`差一點！${nm(x)} 跳出來了`);draw("pop")}},1900)}
/* 結算：道館徽章、進化、球、沒抓到的可以在這裡丟 */
function finish(passed){st();let h="";const d=today();
  if(S.todayXP>=50&&S.ballDay!==d){S.ballDay=d;S.balls+=3;h+=`<div class="cbox">🎯 今日目標達成！得到 3 顆 🫧 抓抓球</div>`}
  if(S.streak>0&&S.streak%7===0&&S.sDay!==d){S.sDay=d;S.sballs++;h+=`<div class="cbox">🔥 連續 ${S.streak} 天！得到 1 顆 🌟 黃金球</div>`}
  if(B&&B.gym&&passed&&!S.gym[B.wid]){S.gym[B.wid]=1;const n=Object.keys(S.gym).length;h+=`<div class="cbox gymwin">🏅 打敗館主 ${B.name}！得到道館徽章（${n}/8）${n>=8?"<br>🏆 八枚徽章集滿！布里斯本聯盟的傳說怪物出現了，去圖鑑看看！":""}</div>`;
    if(n>=8&&!S.dex.L1)S.dex.L1=1}
  if(B&&!B.gym&&!B.done){if(B.hp<30)h+=`<div id="rbattle"></div>`;else h+=`<div class="cbox">野生的 ${nm(byId(B.id))} 跑走了…答對多一點題，牠的血少於 30% 就能丟球</div>`}
  const b=S.buddy&&byId(S.buddy);
  if(b&&b.evo&&!S.evo[b.id]&&(S.mxp[b.id]||0)>=EVO){S.evo[b.id]=1;h+=`<div class="cbox evo"><div class="evrow">${MONART.draw(b.spec,1)}<span>✨</span>${MONART.draw(b.spec,2)}</div>🎉 ${b.n} 進化成 <b>${b.evo.n}</b>（${b.evo.en}）！</div>`;setTimeout(()=>{try{speak(b.evo.en)}catch(e){}},800)}
  save();if(!(B&&!B.gym&&!B.done&&B.hp<30))B=null;return h;
}
function after(){if(B&&$("#rbattle")){BOX="#rbattle";draw()}}
/* ---------- 起始夥伴三選一 ---------- */
function starter(){st();if(S.starter)return;const ov=document.createElement("div");ov.className="cov";
  ov.innerHTML=`<div class="cpick"><h2>選一個起始夥伴！</h2><p>牠會陪你一起答題、攻擊野生怪物，答對越多題就會進化。</p><div class="cstarters">${STARTERS.map(x=>`<button class="cst" data-id="${x.id}">${art(x)}<b>${x.n}</b><small>${x.en}</small></button>`).join("")}</div></div>`;
  document.body.appendChild(ov);
  ov.querySelectorAll(".cst").forEach(bt=>bt.onclick=()=>{const x=byId(bt.dataset.id);S.starter=x.id;S.buddy=x.id;S.dex[x.id]=2;save();try{speak(x.en)}catch(e){}confetti(60);ov.remove();toast(`🎉 ${x.n}（${x.en}）成為你的夥伴！`);renderHero()})}
/* ---------- 圖鑑 ---------- */
function dex(tab){st();tab=tab||"all";const sec=$("#scr-dex");if(!sec)return;
  const groups=[["s","起始夥伴",STARTERS],["0","海灘與大海",WILD.filter(x=>x.z===0)],["1","澳洲叢林",WILD.filter(x=>x.z===1)],["2","珊瑚礁與河流",WILD.filter(x=>x.z===2)],["3","布里斯本城市",WILD.filter(x=>x.z===3)],["L","布里斯本聯盟",[LEGEND]]];
  const gb=Object.keys(BOSS).map(k=>`<span class="gbadge ${S.gym[k]?"on":""}" title="${BOSS[k][1]}">${S.gym[k]?BOSS[k][2]:"🔒"}</span>`).join("");
  sec.innerHTML=`<div class="hero"><h1>📕 怪物圖鑑</h1><p>抓到 ${caught()} / ${ALLM.length} 隻・🫧 ${S.balls}　🌟 ${S.sballs}</p></div>
   <div class="card gymrow"><b>🏅 道館徽章 ${Object.keys(S.gym).length}/8</b><div class="gbadges">${gb}</div><small>每座島最後一關是道館賽，打敗 3D 館主就能拿到徽章；8 枚集滿解鎖布里斯本聯盟。</small></div>
   ${groups.map(([k,t,list])=>`<h3 class="dexh">${t}</h3><div class="dexg">${list.map(x=>{const s=S.dex[x.id]||0;return `<button class="dexc s${s} ${S.buddy===x.id?"buddy":""}" data-id="${x.id}">${art(x)}<b>${s===2?nm(x):s?x.n:"？？？"}</b><small>${s===2?en(x):s?"還沒抓到":""}</small>${S.buddy===x.id?"<em>夥伴</em>":""}${S.evo[x.id]?"<i>★</i>":""}</button>`}).join("")}</div>`).join("")}
   <div id="dexinfo"></div><p class="tip">每一關都可能遇到野生怪物：答對題目讓夥伴攻擊，牠的血少於 30% 就能丟球。英文名字點一下會唸給你聽。</p>`;
  sec.querySelectorAll(".dexc").forEach(bt=>bt.onclick=()=>{const x=byId(bt.dataset.id),s=S.dex[x.id]||0,el=$("#dexinfo");
    el.innerHTML=s===2?`<div class="card dexd">${art(x)}<div><h3>${nm(x)}</h3><button class="cball" id="dSay">🔊 ${en(x)}</button><p>${x.evo?(S.evo[x.id]?"⭐ 已經進化了！":`當夥伴答對 ${EVO} 題會進化：${S.mxp[x.id]||0}/${EVO}`):"這隻不會進化，但牠很可愛！"}</p>${S.buddy===x.id?"<p>✅ 現在是你的夥伴</p>":`<button class="cta" id="dBuddy">⭐ 設為夥伴</button>`}</div></div>`
      :`<div class="card dexd">${art(x,s?"gray":"sil")}<div><h3>${s?x.n:"還沒遇到"}</h3><p>${x.id==="L1"&&!s?"集滿 8 枚道館徽章才會出現":s?"遇到過了！答對題目讓牠累了再丟球":"去闖關就有機會遇到"}</p></div></div>`;
    const sy=$("#dSay");if(sy)sy.onclick=()=>speak(en(x));const bd=$("#dBuddy");if(bd)bd.onclick=()=>{S.buddy=x.id;save();dex();renderHero()};
    el.scrollIntoView({block:"nearest",behavior:"smooth"})});
  if(S.dex.L1===1&&Object.keys(S.gym).length>=8){const lb=sec.querySelector('[data-id="L1"]');if(lb)lb.insertAdjacentHTML("afterend",`<button class="cta" id="legend">🏆 挑戰傳說：丟黃金球抓南十字星龍</button>`);const lg=$("#legend");if(lg)lg.onclick=()=>{if(!S.sballs){S.sballs=1}S.sballs--;S.dex.L1=2;save();confetti(160);try{speak("Southern Cross!")}catch(e){}toast("🏆 抓到傳說的南十字星龍！");dex()}}
}
/* 首頁：夥伴站在 VOX 旁邊；地圖上方圖鑑捷徑 */
function renderHero(){st();const h=$(".hero.hero-3d");if(!h)return;let el=$("#heroBuddy");const b=S.buddy&&byId(S.buddy);
  if(!el){el=document.createElement("button");el.id="heroBuddy";el.className="buddyrow";el.onclick=()=>{show("scr-dex");dex()};h.insertAdjacentElement("afterend",el)}
  el.innerHTML=`${b?art(b):`<span class="cm">📕</span>`}<span class="bt"><b>${b?"夥伴 "+nm(b):"怪物圖鑑"}</b><small>${b?en(b)+"・":""}圖鑑 ${caught()}/${ALLM.length}・道館徽章 ${Object.keys(S.gym).length}/8</small></span><span class="bb">🫧 ${S.balls}${S.sballs?`　🌟 ${S.sballs}`:""}</span>`}
window.CATCH={start,finish,after,dex,starter,renderHero,draw,STARTERS,WILD,LEGEND,ALL:ALLM};
})();
/* 開啟時：首頁放夥伴、第一次打開選起始夥伴 */
if(window.CATCH){CATCH.renderHero();setTimeout(CATCH.starter,400)}
