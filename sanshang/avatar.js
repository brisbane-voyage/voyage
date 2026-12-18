// 原創角色換裝：avatar(性別, 衣服id) 產生 SVG；過關（一輪 ≥ 2 星）依序得到下一套衣服；12 套收集完後解鎖噴火龍並逐級升級
(function(){
const SK="#ffd9b8",HAIR={b:"#4a2f1d",g:"#6b3a1f"};
const OUT=[
 {id:"casual",n:"日常裝"},
 {id:"princess",n:"公主",nb:"王子"},
 {id:"hood",n:"小紅帽"},
 {id:"knight",n:"騎士"},
 {id:"ninja",n:"忍者"},
 {id:"wizard",n:"魔法師"},
 {id:"pirate",n:"海盜"},
 {id:"astro",n:"太空人"},
 {id:"dino",n:"恐龍裝"},
 {id:"santa",n:"聖誕老人"},
 {id:"hero",n:"超級英雄"},
 {id:"mermaid",n:"人魚"}
];
const star=(cx,cy,r,f,st)=>{let p="";for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;p+=(i?"L":"M")+(cx+rr*Math.cos(a)).toFixed(1)+" "+(cy+rr*Math.sin(a)).toFixed(1)}return `<path d="${p}Z" fill="${f}"${st?` stroke="${st}" stroke-width="1"`:""}/>`};
const torso=(c,x="")=>`<path d="M37 63 Q50 59 63 63 L65 92 L35 92Z" fill="${c}"/>${x}`;
const dress=(c,w=20,x="")=>`<path d="M38 62 Q50 58 62 62 L${50+w} 103 Q50 108 ${50-w} 103Z" fill="${c}"/>${x}`;
const legs=(p,s)=>`<rect x="41" y="88" width="7" height="16" rx="3" fill="${p}"/><rect x="52" y="88" width="7" height="16" rx="3" fill="${p}"/><ellipse cx="44" cy="105" rx="6" ry="3.5" fill="${s}"/><ellipse cx="56" cy="105" rx="6" ry="3.5" fill="${s}"/>`;
const shoes=s=>`<ellipse cx="44" cy="105" rx="6" ry="3.5" fill="${s}"/><ellipse cx="56" cy="105" rx="6" ry="3.5" fill="${s}"/>`;
const arms=c=>`<path d="M38 66 L30 84" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M62 66 L70 84" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle cx="29.5" cy="87" r="4" fill="${SK}"/><circle cx="70.5" cy="87" r="4" fill="${SK}"/>`;
// 立體黏土光影：純色 fill 換成「左上亮、右下暗」的同色放射漸層（漸層放在頁面上的 #clay-defs，只定義一次）
const CLAY={};let cdefs=null;const NS="http://www.w3.org/2000/svg";
const hx=c=>{c=c.slice(1).toLowerCase();return c.length==3?c.split("").map(x=>x+x).join(""):c};
const mix=(h,t,k)=>"#"+[0,2,4].map(i=>{const a=parseInt(h.substr(i,2),16),b=parseInt(t.substr(i,2),16);return Math.round(a+(b-a)*k).toString(16).padStart(2,"0")}).join("");
function grad(c){const h=hx(c),id="cl"+h;
 if(!CLAY[id]&&typeof document!="undefined"&&(document.body||document.documentElement)){
  if(!cdefs){const sv=document.createElementNS(NS,"svg");sv.setAttribute("id","clay-defs");sv.setAttribute("aria-hidden","true");sv.setAttribute("style","position:absolute;width:0;height:0;overflow:hidden");cdefs=document.createElementNS(NS,"defs");sv.appendChild(cdefs);(document.body||document.documentElement).appendChild(sv)}
  const white=h=="ffffff",g=document.createElementNS(NS,"radialGradient");
  [["id",id],["cx",".4"],["cy",".34"],["r",".78"],["fx",".32"],["fy",".24"]].forEach(a=>g.setAttribute(a[0],a[1]));
  [[0,white?"#ffffff":mix(h,"ffffff",.5)],[.5,"#"+h],[1,white?"#d6dfec":mix(h,"000000",.3)]].forEach(([o,col])=>{const s=document.createElementNS(NS,"stop");s.setAttribute("offset",o);s.setAttribute("stop-color",col);g.appendChild(s)});
  cdefs.appendChild(g);CLAY[id]=1}
 return `url(#${id})`}
const clay=s=>s.replace(/fill="(#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})"/g,(m,c)=>`fill="${grad(c)}"`);
// 皮克斯風格的頭（原創）：大眼睛（有顏色的瞳孔＋兩個亮點）、溫暖的皮膚光影、柔軟有亮澤的頭髮。座標：頭中心 (50,41)
const PXDEF=`<radialGradient id="pxSkin" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#FFEBDA"/><stop offset=".55" stop-color="#FFD7B8"/><stop offset=".85" stop-color="#F7BB98"/><stop offset="1" stop-color="#EFA582"/></radialGradient>
<radialGradient id="pxIris" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#3A2010"/><stop offset=".42" stop-color="#8A5226"/><stop offset=".78" stop-color="#B9773A"/><stop offset="1" stop-color="#5A3216"/></radialGradient>
<linearGradient id="pxSclera" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9DDEA"/><stop offset=".38" stop-color="#FFFFFF"/></linearGradient>
<radialGradient id="pxBlush"><stop offset="0" stop-color="#FF8FA3" stop-opacity=".75"/><stop offset="1" stop-color="#FF8FA3" stop-opacity="0"/></radialGradient>
<radialGradient id="pxShine" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<clipPath id="pxEyeL"><ellipse cx="40.5" cy="45.5" rx="6" ry="7"/></clipPath><clipPath id="pxEyeR"><ellipse cx="59.5" cy="45.5" rx="6" ry="7"/></clipPath>`;
let pxOK=false;
function pxDefs(){if(pxOK||typeof document=="undefined")return;grad("#ffffff");if(!cdefs)return;cdefs.insertAdjacentHTML("beforeend",PXDEF);pxOK=true}
const eye=(cx,id,girl)=>`<ellipse cx="${cx}" cy="45.5" rx="6" ry="7" fill="url(#pxSclera)"/><g clip-path="url(#${id})"><circle cx="${cx+(cx<50?.6:-.6)}" cy="46.6" r="5.1" fill="url(#pxIris)"/><circle cx="${cx+(cx<50?.6:-.6)}" cy="46.6" r="2.6" fill="#170c08"/><path d="M${cx-6} 40 Q${cx} 37 ${cx+6} 40 L${cx+6} 42.5 Q${cx} 39.5 ${cx-6} 42.5Z" fill="#000" opacity=".12"/></g><circle cx="${cx+2.2}" cy="43.8" r="1.9" fill="#fff"/><circle cx="${cx-1.6}" cy="49" r=".9" fill="#fff" opacity=".85"/><path d="M${cx-6.2} 44 Q${cx-.3} 36.4 ${cx+6.2} 43.4" stroke="#3a2016" stroke-width="${girl?1.5:1.1}" fill="none" stroke-linecap="round"/>`+(girl?(cx<50?`<path d="M${cx-5.8} 42 Q${cx-7.6} 41.2 ${cx-8.2} 39.4 M${cx-4.6} 40.2 Q${cx-5.8} 38.8 ${cx-5.8} 37.4" stroke="#3a2016" stroke-width=".9" fill="none" stroke-linecap="round"/>`:`<path d="M${cx+5.8} 41.6 Q${cx+7.6} 40.8 ${cx+8.2} 39 M${cx+4.6} 39.8 Q${cx+5.8} 38.4 ${cx+5.8} 37" stroke="#3a2016" stroke-width=".9" fill="none" stroke-linecap="round"/>`):"");
function pxHead(girl,H,o){o=o||{};pxDefs();
 const hair=o.hair!==false,shade=`<ellipse cx="50" cy="64.5" rx="11.5" ry="2.8" fill="#000" opacity=".16"/>`;
 const ears=[24.6,75.4].map(x=>`<ellipse cx="${x}" cy="45.5" rx="4.3" ry="5" fill="url(#pxSkin)"/><path d="M${x+(x<50?1.4:-1.4)} 43.5 Q${x} 45.5 ${x+(x<50?1.2:-1.2)} 48" stroke="#E79878" stroke-width="1.1" fill="none" stroke-linecap="round"/>`).join("");
 const head=shade+ears+`<path d="M50 16.5 C66 16.5 76 27 76 41.5 C76 56 64.5 65.5 50 65.5 C35.5 65.5 24 56 24 41.5 C24 27 34 16.5 50 16.5Z" fill="url(#pxSkin)"/><ellipse cx="38" cy="30" rx="9" ry="6" fill="url(#pxShine)"/>`;
 const brow=hair?`<path d="M35.4 33.4 Q40.4 30.2 45 32.2" stroke="${H}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".9"/><path d="M55 32.2 Q59.6 30.2 64.6 33.4" stroke="${H}" stroke-width="1.5" opacity=".9" fill="none" stroke-linecap="round"/>`:"";
 const face=`<ellipse cx="32.5" cy="53" rx="5.4" ry="3.6" fill="url(#pxBlush)"/><ellipse cx="67.5" cy="53" rx="5.4" ry="3.6" fill="url(#pxBlush)"/>`+eye(40.5,"pxEyeL",girl)+eye(59.5,"pxEyeR",girl)+brow+
  `<ellipse cx="50" cy="51.8" rx="2" ry="1.4" fill="#F0A283"/><circle cx="49.3" cy="51.3" r=".55" fill="#fff" opacity=".8"/>`+
  `<path d="M45.6 55.2 Q50 56.2 54.4 55.2 Q53.9 60 50 60.2 Q46.1 60 45.6 55.2Z" fill="#8A2434"/><path d="M47 58.6 Q50 56.8 53 58.6 Q51.8 60.1 50 60.2 Q48.2 60.1 47 58.6Z" fill="#FF7F92"/><path d="M46.3 55.5 Q50 56.4 53.7 55.5 L53.5 56.6 Q50 57.3 46.5 56.6Z" fill="#fff"/>`;
 let fr="";
 if(hair){
  const p=girl?(o.long?"M24 47 Q19 15 50 13.5 Q81 15 76 47 Q75 34 69 27 Q62 31 53 25.5 Q47 33 37 31 Q29 35 24 47Z":"M24 46 Q20 15.5 50 14 Q80 15.5 76 46 Q74 33 68 27.5 Q60 31 52 25.5 Q46 33 36.5 30.5 Q29 34 24 46Z")
    :"M24 44 Q21 17 47 14.5 Q67 12.5 75.5 28 Q78 36 76 44 Q73 33 66.5 30 Q60 34.5 52.5 29 Q46 35 38 30.5 Q30 34 24 44Z";
  fr=`<path d="${p}" fill="#000" opacity=".13" transform="translate(0 1.8)"/><path d="${p}" fill="${H}"/><path d="M31 25 Q41 16.5 55 17.5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".38"/><path d="M61 20 Q67 22.5 70.5 27.5" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".3"/><path d="M44 18 Q40 23 38 30 M56 17 Q56 22 53 27 M66 22 Q66 26 67.5 29" stroke="#000" stroke-width=".8" fill="none" opacity=".14" stroke-linecap="round"/>`}
 const back=girl&&hair?(o.long?`<path d="M24 42 Q17 74 26 92 Q31 96 37 90 Q40 80 40 70 L60 70 Q60 80 63 90 Q69 96 74 92 Q83 74 76 42Z" fill="${H}"/><path d="M27 60 Q25 76 30 88 M73 60 Q75 76 70 88" stroke="#fff" stroke-width="1.6" fill="none" opacity=".22" stroke-linecap="round"/>`
   :`<path d="M24 42 Q20 66 31 72 L69 72 Q80 66 76 42Z" fill="${H}"/>`):"";
 return {back,head,face,fringe:fr};
}
// 噴火龍（原創）：12 套衣服收集完後解鎖（Lv.0 龍蛋），之後每過一關升一級，最高 Lv.12
const DN=["龍蛋","破殼寶寶","小火龍","尾巴火焰","長出小角","長高了","長出翅膀","噴出火焰","翡翠龍","冰晶龍","黃金龍","紫晶龍","黑焰龍王"],DMAX=12;
const flame=(x,y,r,c1,c2,o)=>`<path d="M${x} ${y+r} C${x-r*1.1} ${y+r*.8} ${x-r*.9} ${y-r*.3} ${x-r*.35} ${y-r*.7} C${x-r*.4} ${y-r*1.2} ${x-r*.1} ${y-r*1.6} ${x+r*.1} ${y-r*2} C${x+r*.3} ${y-r*1.3} ${x+r*.9} ${y-r*1} ${x+r*.8} ${y-r*.2} C${x+r*1.1} ${y+r*.3} ${x+r*.7} ${y+r} ${x} ${y+r}Z" fill="${c2}" stroke="${o||"none"}" stroke-width="1"/><path d="M${x} ${y+r*.8} C${x-r*.6} ${y+r*.6} ${x-r*.5} ${y} ${x-r*.15} ${y-r*.4} C${x} ${y-r*.8} ${x+r*.1} ${y-r*1} ${x+r*.15} ${y-r*1.2} C${x+r*.5} ${y-r*.5} ${x+r*.55} ${y+r*.2} ${x} ${y+r*.8}Z" fill="${c1}"/>`;
function dragon(L,part){
 L=Math.max(0,Math.min(DMAX,L|0));
 const SV=x=>`<svg viewBox="0 -10 100 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${clay(x)}</svg>`;
 if(L==0)return SV(`<defs><radialGradient id="dgegg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f3d9b0"/></radialGradient></defs><ellipse cx="50" cy="108" rx="24" ry="4" fill="#000" opacity=".15"/><path d="M50 44 C66 44 75 66 75 82 C75 98 64 107 50 107 C36 107 25 98 25 82 C25 66 34 44 50 44Z" fill="url(#dgegg)" stroke="#8a5a2b" stroke-width="1.8"/><path d="M33 70 L40 66 L44 72 L50 67 L56 73 L61 67 L67 71" stroke="#e8453c" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M30 88 L38 84 L44 90 L50 85 L56 91 L62 85 L70 89" stroke="#e8453c" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M57 50 L54 57 L58 60" stroke="#8a5a2b" stroke-width="1.4" fill="none"/><ellipse cx="40" cy="58" rx="4" ry="7" fill="#fff" opacity=".7" transform="rotate(25 40 58)"/>${star(78,52,4,"#ffd21f")}${star(22,66,3,"#ffd21f")}`);
 const dark=L>=12,id=dark?"k":L==11?"p":L==10?"y":L==9?"i":L==8?"g":"r";
 const T={
  k:{b1:"#5b5590",b2:"#24213d",be1:"#e8e2ff",be2:"#a497ee",w1:"#8c9eff",w2:"#283593",o:"#0e0c1c",f:["#e0f7fa","#29b6f6"],eye:"#4dd0ff",hn:"#2b2840"},
  p:{b1:"#d38bff",b2:"#7b1fa2",be1:"#fff0fb",be2:"#f3b8e6",w1:"#ffc1f0",w2:"#ab47bc",o:"#3a0a4a",f:["#fff0fb","#ff4fd8"],eye:"#ffd740",hn:"#fbe9ff"},
  y:{b1:"#ffe066",b2:"#e09a00",be1:"#fffdf0",be2:"#ffe0a0",w1:"#fff3b0",w2:"#ff8f00",o:"#5a3a00",f:["#fffde7","#ff5722"],eye:"#e53935",hn:"#fff8e1"},
  i:{b1:"#8fe3ff",b2:"#2a86c9",be1:"#ffffff",be2:"#c8ecff",w1:"#e1f5fe",w2:"#4fc3f7",o:"#0d3550",f:["#ffffff","#80deea"],eye:"#1e88e5",hn:"#e3f2fd"},
  g:{b1:"#5ee08a",b2:"#1b8a4a",be1:"#fbffe0",be2:"#d4e88a",w1:"#c5f2a0",w2:"#2e9e5b",o:"#0d3b20",f:["#fff59d","#ff9800"],eye:"#ffca28",hn:"#f1f8e9"},
  r:{b1:"#ff7a45",b2:"#d4251c",be1:"#fff3c4",be2:"#ffc46b",w1:"#ffe082",w2:"#ff8f00",o:"#5a1a10",f:["#fff59d","#ff6d00"],eye:"#ffca28",hn:"#fff3dc"}}[id];
 const defs=`<defs><linearGradient id="dgb${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${T.b1}"/><stop offset="1" stop-color="${T.b2}"/></linearGradient><linearGradient id="dge${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.be1}"/><stop offset="1" stop-color="${T.be2}"/></linearGradient><linearGradient id="dgw${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.w1}"/><stop offset="1" stop-color="${T.w2}"/></linearGradient></defs>`;
 const B=`fill="url(#dgb${id})" stroke="${T.o}" stroke-width="1.6" stroke-linejoin="round"`,E=`fill="url(#dge${id})" stroke="${T.o}" stroke-width="1.2" stroke-linejoin="round"`,W=`fill="url(#dgw${id})" stroke="${T.o}" stroke-width="1.6" stroke-linejoin="round"`;
 let g="",cut=-1;const fr=2.5+L*.55;
 if(L<=4){ // 寶寶：圓滾滾、大眼睛、尾巴有火
  g+=`<path d="M38 96 C28 102 18 98 15 88 C20 92 28 92 36 88Z" ${B}/>`+flame(15,82,fr,T.f[0],T.f[1],T.o);
  g+=`<path d="M36 100 C32 92 34 76 42 70 C48 66 58 66 62 72 C68 80 68 94 62 100 C56 106 42 106 36 100Z" ${B}/><path d="M36 99 C33 92 34 80 40 72 C38 82 39 94 44 104 C40 103 37 102 36 99Z" fill="${T.o}" opacity=".25"/><path d="M44 74 C50 72 56 74 58 80 C60 88 58 96 54 100 C50 102 46 102 44 98 C42 90 42 80 44 74Z" ${E}/><path d="M44 82 Q51 84 58 82 M43 90 Q51 92 59 90" stroke="${T.o}" stroke-width=".8" fill="none" opacity=".5"/>`;
  g+=`<path d="M36 100 C34 106 40 108 46 107 C47 104 44 101 42 100Z M56 100 C56 106 62 108 67 106 C67 102 63 100 60 99Z" ${B}/><path d="M39 107 L40 105 M43 107 L43.5 105 M60 106.5 L60.5 104.5 M64 106 L64 104" stroke="#fff" stroke-width="1"/>`;
  g+=`<path d="M60 80 C66 82 69 86 68 90" stroke="${T.o}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M60 80 C66 82 69 86 68 90" stroke="${T.b2}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
  if(L>=4)g+=`<path d="M40 40 C36 34 34 30 35 26 C39 29 43 34 45 38Z M53 37 C54 31 57 27 61 25 C61 30 59 35 57 39Z" fill="${T.hn}" stroke="${T.o}" stroke-width="1.2" stroke-linejoin="round"/>`;
  g+=`<path d="M30 56 C30 42 40 34 52 35 C62 36 68 42 72 50 C78 52 80 58 77 62 C74 67 64 68 56 68 C42 70 30 66 30 56Z" ${B}/><path d="M60 64 C66 66 74 65 77 62 C75 68 66 70 58 68Z" ${E}/><circle cx="73" cy="55" r="1" fill="${T.o}"/><path d="M31 58 C34 66 46 69 56 68 C44 66 36 62 31 58Z" fill="${T.o}" opacity=".25"/><path d="M38 41 C42 38 47 37 52 37" stroke="#fff" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/>`;
  g+=`<ellipse cx="47" cy="52" rx="5.5" ry="7" fill="#fff" stroke="${T.o}" stroke-width="1.2"/><ellipse cx="62" cy="51" rx="4.8" ry="6.5" fill="#fff" stroke="${T.o}" stroke-width="1.2"/><ellipse cx="48" cy="53" rx="3.8" ry="5" fill="#2b2a33"/><ellipse cx="62.8" cy="52" rx="3.4" ry="4.6" fill="#2b2a33"/><circle cx="49.4" cy="50.6" r="1.8" fill="#fff"/><circle cx="64" cy="49.8" r="1.6" fill="#fff"/><ellipse cx="38" cy="60" rx="3.5" ry="2" fill="#ff8a80" opacity=".7"/><path d="M58 63 Q63 66 68 63" stroke="${T.o}" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M62 64.3 L63 66.4 L64 64.3" fill="#fff"/>`;
 }else{ // 長大：側身站立、長脖子、翅膀、噴火
  const big=false;
  if(L>=6)g+=big?`<path d="M54 56 L64 24 L94 6 C88 16 92 22 96 26 C88 26 86 32 88 38 C80 36 76 42 76 48 C70 46 66 52 64 58Z" ${W}/><path d="M54 56 L64 24 L94 6 M64 24 L96 26 M64 24 L88 38 M62 30 L76 48" stroke="${T.o}" stroke-width="1.3" fill="none"/>`
   :`<path d="M54 58 L62 36 L80 28 C78 34 82 38 84 40 C78 40 76 46 74 50 C68 48 64 54 62 60Z" ${W}/><path d="M62 36 L80 28 M62 36 L84 40 M62 40 L74 50" stroke="${T.o}" stroke-width="1.1" fill="none"/>`;
  g+=`<path d="M44 92 C30 102 12 100 8 86 C7 80 9 74 12 70 C13 80 20 90 40 84Z" ${B}/>`+flame(11,64,fr*.8,T.f[0],T.f[1],T.o);
  g+=`<path d="M52 82 C58 84 62 92 60 100 L64 104 L52 105 L50 98Z" fill="${T.b2}" stroke="${T.o}" stroke-width="1.6" stroke-linejoin="round"/>`;
  g+=`<path d="M48 50 C38 56 34 70 36 84 C38 96 46 100 54 98 C62 96 64 86 62 74 C61 64 58 56 58 50 C56 44 50 44 48 50Z" ${B}/>`;
  g+=`<path d="M48 50 C40 58 37 70 38 84 C40 94 46 98 52 98 C44 92 42 78 44 64 C45 58 47 53 48 50Z" fill="${T.o}" opacity=".28"/><path d="M50 50 C47 54 46 58 46 62" stroke="#fff" stroke-width="1.6" opacity=".55" fill="none" stroke-linecap="round"/>`;
  g+=`<path d="M56 52 C60 60 62 74 60 86 C58 94 52 98 47 96 C52 84 54 66 52 52Z" ${E}/><path d="M53 60 L58 60 M54 68 L60.5 68 M54 76 L61 76 M53 84 L60 84 M51 91 L58 90" stroke="${T.o}" stroke-width=".9" opacity=".55"/>`;
  if(L>=10)g+=`<path d="M48 62 C54 58 60 60 62 64 L61 80 C56 86 50 84 46 80Z" fill="#ffd54f" stroke="#8a5a00" stroke-width="1.3" stroke-linejoin="round"/><path d="M54 66 L58 72 L54 78 L50 72Z" fill="${dark?"#29b6f6":"#e8383b"}" stroke="#8a5a00" stroke-width=".8"/>`;
  g+=`<path d="M42 84 C34 86 30 96 34 102 L32 106 L48 106 L48 100 C50 94 48 88 42 84Z" ${B}/><path d="M32 106 L33 103 L35 106 L36.5 103 L38 106" fill="#fff" stroke="${T.o}" stroke-width=".7"/>`;
  g+=`<path d="M56 60 C62 64 66 70 66 76 C66 78 68 80 70 79" stroke="${T.o}" stroke-width="7.5" fill="none" stroke-linecap="round"/><path d="M56 60 C62 64 66 70 66 76 C66 78 68 80 70 79" stroke="${T.b1}" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M69 77 L73 77 M70 80 L73 81" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`;
  if(L>=6)g+=big?`<path d="M46 54 L34 22 L4 12 C10 22 8 30 4 36 C14 34 16 42 14 48 C22 44 26 50 26 58 C32 54 38 58 40 64Z" ${W}/><path d="M46 54 L34 22 L4 12 M34 22 L4 36 M34 22 L14 48 M36 30 L26 58" stroke="${T.o}" stroke-width="1.3" fill="none"/><circle cx="34" cy="22" r="1.8" fill="${T.hn}" stroke="${T.o}"/>`
   :`<path d="M46 56 L36 34 L16 28 C20 34 18 38 16 42 C22 42 24 46 24 50 C30 48 34 54 38 62Z" ${W}/><path d="M46 56 L36 34 L16 28 M36 34 L16 42 M36 38 L24 50" stroke="${T.o}" stroke-width="1.1" fill="none"/>`;
  cut=g.length;
  g+=`<path d="M48 54 C46 44 50 34 58 30 L66 34 C62 40 60 48 60 56Z" ${B}/>`;
  g+=`<path d="M58 22 C52 16 44 12 36 12 C42 16 48 22 52 30Z" fill="${T.hn}" stroke="${T.o}" stroke-width="1.3" stroke-linejoin="round"/><path d="M62 20 C60 13 55 8 48 6 C52 11 55 16 56 24Z" fill="${T.hn}" stroke="${T.o}" stroke-width="1.3" stroke-linejoin="round"/>`;
  if(dark)g+=flame(40,12,4,T.f[0],T.f[1])+flame(49,7,3.2,T.f[0],T.f[1]);
  const open=L>=7;
  g+=open?`<path d="M64 36 C72 40 80 40 84 38 C82 43 74 46 66 44Z" ${B}/><path d="M68 39.5 L70 42 L72 39.8 M75 39.6 L76.5 42 L78 39.4" fill="#fff" stroke="${T.o}" stroke-width=".5"/>`:"";
  g+=`<path d="M52 32 C52 22 60 16 68 18 C72 19 76 22 80 24 L88 28 C90 30 89 33 86 34 L74 36 C68 38 58 40 54 36Z" ${B}/><path d="M54 34 C58 39 66 38 74 36 L72 38 C64 40 57 40 54 36Z" fill="${T.o}" opacity=".3"/><path d="M58 22 C62 19 68 19 72 21" stroke="#fff" stroke-width="1.4" opacity=".6" fill="none" stroke-linecap="round"/><path d="M86 28.5 L87.5 30" stroke="${T.o}" stroke-width="1.2" stroke-linecap="round"/>`;
  g+=open?`<path d="M74 35.8 L76 38 L77.6 35.5 M80 35 L81.5 37.2 L82.6 34.8" fill="#fff" stroke="${T.o}" stroke-width=".5"/>`:`<path d="M70 36 L84 33" stroke="${T.o}" stroke-width="1.2" stroke-linecap="round"/>`;
  g+=`<path d="M62 26 C64 22 70 21 73 24 C71 28 65 29 62 26Z" fill="${T.eye}" stroke="${T.o}" stroke-width="1.1"/><ellipse cx="68.5" cy="25" rx="1.2" ry="2.4" fill="#111"/><circle cx="67.2" cy="23.8" r=".7" fill="#fff"/><path d="M60 22 L67 20.5 L75 22.5" stroke="${T.o}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M56 31 L52 34 L57 34" fill="${T.hn}" stroke="${T.o}" stroke-width=".8"/>`;
  if(open){const c2=T.f[1],c1=T.f[0],big2=L>=12?1.2:1;g+=`<g transform="translate(84 40) scale(${big2}) translate(-84 -40)"><path d="M83 40 C88 33 94 32 99 30 C96 35 99 38 100 40 C98 44 99 47 100 52 C94 50 88 48 83 42Z" fill="${c2}" stroke="${T.o}" stroke-width=".8"/><path d="M84 40.5 C88 37 92 36 96 35 C94 39 95 42 96 46 C92 45 88 44 84 41.5Z" fill="${c1}"/></g>`}
  if(L>=12)g+=`<path d="M57 19 L58 9 L62 14 L65 6 L68 14 L72 9 L72 19Z" fill="#ffd21f" stroke="#8a5a00" stroke-width="1" stroke-linejoin="round"/><circle cx="65" cy="15" r="1.6" fill="#29b6f6"/>`+star(92,14,3.5,"#80deea")+star(16,46,3,"#80deea")+star(86,62,2.5,"#80deea");
 }
 const k=L==1?.62:L<=4?.7+L*.03:.84+(L-5)*.02;
 if(part&&cut>=0)g=part=="back"?g.slice(0,cut):g.slice(cut);
 let inner=`<g transform="translate(50 108) scale(${k.toFixed(3)}) translate(-50 -108)">${g}</g>`;
 if(L==1)inner+=`<path d="M24 84 L30 77 L36 85 L43 76 L50 84 L57 76 L64 84 L70 77 L76 84 C76 100 66 108 50 108 C34 108 24 100 24 84Z" fill="url(#dgegg1)" stroke="#8a5a2b" stroke-width="1.8" stroke-linejoin="round"/><path d="M30 96 L38 92 L44 98 L50 93 L56 99 L62 93 L70 97" stroke="#e8453c" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
 return SV(`<defs><radialGradient id="dgegg1" cx=".35" cy=".2" r=".9"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f3d9b0"/></radialGradient></defs>${defs}${part=="front"?"":`<ellipse cx="50" cy="108" rx="24" ry="4" fill="#000" opacity=".15"/>`}${inner}`);
}
// 第三階段：噴火龍變成龍王後，每過一關得到一把武器（原創），拿在人物右手
const WN=["木劍","鐵劍","弓箭","長槍","戰斧","魔法杖","雷電鎚","冰霜劍","火焰劍","星星權杖","彩虹弓","傳說聖劍"],WMAX=12,WO="#3b2a22";
const blade=(c1,c2,len=36,w=3.2)=>`<path d="M${-w} -6 L${-w} ${-len} L0 ${-len-6} L${w} ${-len} L${w} -6Z" fill="${c1}" stroke="${WO}" stroke-width="1.1" stroke-linejoin="round"/><path d="M0 -7 L0 ${-len-3}" stroke="${c2}" stroke-width="1.3"/>`;
const hilt=(gc="#ffd54f",gw=7)=>`<rect x="${-gw}" y="-8" width="${gw*2}" height="3.4" rx="1.5" fill="${gc}" stroke="${WO}" stroke-width="1"/><rect x="-1.6" y="-5" width="3.2" height="9" rx="1" fill="#6d3b1a" stroke="${WO}" stroke-width=".8"/><circle cx="0" cy="5.5" r="2.2" fill="${gc}" stroke="${WO}" stroke-width=".8"/>`;
function weapon(i){
 switch(i){
 case 0:return `<path d="M-2.8 -6 L-2.8 -30 Q0 -36 2.8 -30 L2.8 -6Z" fill="#d7a26a" stroke="${WO}" stroke-width="1.1"/><path d="M-1 -10 L-1 -28" stroke="#b07a45" stroke-width=".9"/>`+hilt("#a1683a",6);
 case 1:return blade("#eef2f5","#b0bec5")+hilt();
 case 2:return `<path d="M-2 -28 Q14 -1 -2 26" stroke="#8d5524" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M-2 -28 Q14 -1 -2 26" stroke="${WO}" stroke-width="5" fill="none" opacity=".25"/><path d="M-2 -28 L-2 26" stroke="#fff" stroke-width=".8"/><path d="M-8 6 L18 -10" stroke="#6d3b1a" stroke-width="1.6"/><path d="M18 -10 L13 -11 L15 -6Z" fill="#cfd8dc" stroke="${WO}" stroke-width=".8"/><path d="M-8 6 L-11 3 M-8 6 L-10 9" stroke="#e53935" stroke-width="1.6"/>`;
 case 3:return `<path d="M0 10 L0 -44" stroke="${WO}" stroke-width="4" stroke-linecap="round"/><path d="M0 10 L0 -44" stroke="#a1683a" stroke-width="2.4" stroke-linecap="round"/><path d="M-3.5 -44 L0 -58 L3.5 -44 L0 -41Z" fill="#eef2f5" stroke="${WO}" stroke-width="1" stroke-linejoin="round"/><path d="M-3 -41 Q-6 -36 -3 -33 M3 -41 Q6 -36 3 -33 M0 -41 L0 -33" stroke="#e53935" stroke-width="1.8" fill="none"/>`;
 case 4:return `<path d="M0 10 L0 -36" stroke="${WO}" stroke-width="4" stroke-linecap="round"/><path d="M0 10 L0 -36" stroke="#8d5524" stroke-width="2.4" stroke-linecap="round"/><path d="M1 -34 Q16 -44 18 -28 Q16 -14 1 -22Z" fill="#dfe6ea" stroke="${WO}" stroke-width="1.1" stroke-linejoin="round"/><path d="M14 -40 Q19 -28 14 -16" stroke="#fff" stroke-width="1.2" fill="none"/><path d="M-1 -32 L-7 -29 L-1 -25Z" fill="#b0bec5" stroke="${WO}" stroke-width=".8"/>`;
 case 5:return `<path d="M0 10 L0 -36" stroke="${WO}" stroke-width="4" stroke-linecap="round"/><path d="M0 10 L0 -36" stroke="#7e57c2" stroke-width="2.4" stroke-linecap="round"/><path d="M-5 -36 Q0 -32 5 -36 L4 -40 L-4 -40Z" fill="#ffd54f" stroke="${WO}" stroke-width=".8"/><circle cx="0" cy="-44" r="9" fill="#80deea" opacity=".35"/><circle cx="0" cy="-44" r="5.5" fill="#4dd0e1" stroke="${WO}" stroke-width="1"/><circle cx="-1.8" cy="-46" r="1.6" fill="#fff"/>`+star(9,-52,2.5,"#fff59d")+star(-9,-40,2,"#fff59d");
 case 6:return `<path d="M0 10 L0 -26" stroke="${WO}" stroke-width="4" stroke-linecap="round"/><path d="M0 10 L0 -26" stroke="#8d5524" stroke-width="2.4" stroke-linecap="round"/><rect x="-11" y="-38" width="22" height="13" rx="2.5" fill="#90a4ae" stroke="${WO}" stroke-width="1.1"/><path d="M-11 -34 L11 -34" stroke="#cfd8dc" stroke-width="1.2"/><path d="M2 -37 L-3 -31 L1 -31 L-2 -26 L4 -33 L0 -33Z" fill="#ffeb3b" stroke="#f57f17" stroke-width=".6"/><path d="M13 -42 L17 -46 M15 -36 L20 -37 M-13 -42 L-17 -46" stroke="#ffeb3b" stroke-width="1.4" stroke-linecap="round"/>`;
 case 7:return `<path d="M-3.2 -6 L-3.2 -38 L0 -46 L3.2 -38 L3.2 -6Z" fill="#b3e5fc" stroke="#0d3550" stroke-width="1.1" stroke-linejoin="round"/><path d="M0 -8 L0 -42" stroke="#fff" stroke-width="1.3"/><path d="M-3 -18 L-7 -21 L-3 -23 M3 -28 L7 -31 L3 -33" stroke="#e1f5fe" stroke-width="1" fill="#b3e5fc"/><path d="M-8 -6.5 L8 -6.5 M-6 -9.5 L-8 -4 M6 -9.5 L8 -4" stroke="#4fc3f7" stroke-width="2.4" stroke-linecap="round"/>`+hilt("#81d4fa",0).replace(/<rect x="0"[^>]*>/,"")+star(7,-44,2.2,"#e1f5fe");
 case 8:return `<path d="M-3.4 -6 L-3.4 -36 L0 -44 L3.4 -36 L3.4 -6Z" fill="#ff7043" stroke="#5a1a10" stroke-width="1.1" stroke-linejoin="round"/><path d="M0 -8 L0 -40" stroke="#ffeb3b" stroke-width="1.6"/><path d="M-3.4 -12 Q-9 -18 -5 -24 Q-8 -30 -3.4 -32 M3.4 -16 Q9 -22 5 -28 Q8 -34 3.4 -36" stroke="#ff6d00" stroke-width="1.4" fill="#ffab40"/><path d="M0 -44 Q-5 -50 -1 -56 Q0 -51 3 -53 Q5 -48 0 -44Z" fill="#ffca28" stroke="#ff6d00" stroke-width=".8"/>`+hilt("#e53935");
 case 9:return `<path d="M0 10 L0 -34" stroke="${WO}" stroke-width="4" stroke-linecap="round"/><path d="M0 10 L0 -34" stroke="#ffd54f" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="-42" r="11" fill="#fff59d" opacity=".35"/><circle cx="0" cy="-42" r="8" fill="none" stroke="#ffd54f" stroke-width="1.6"/>`+star(0,-42,8,"#ffd21f","#8a5a00")+`<circle cx="0" cy="-42" r="1.8" fill="#ff4081"/>`;
 case 10:return ["#e53935","#ff9800","#ffeb3b","#43a047","#1e88e5","#8e24aa"].map((c,k)=>`<path d="M${-2+k*.9} -28 Q${14+k*.9} -1 ${-2+k*.9} 26" stroke="${c}" stroke-width="1.2" fill="none"/>`).join("")+`<path d="M-2 -28 L-2 26" stroke="#fff" stroke-width=".8"/><path d="M-8 6 L19 -11" stroke="#fff" stroke-width="1.6"/><path d="M19 -11 L13 -12 L16 -6Z" fill="#ff80ab" stroke="${WO}" stroke-width=".8"/>`+star(-6,-24,2.4,"#fff59d")+star(16,18,2,"#fff59d");
 default:return `<path d="M0 -26 L0 -66" stroke="#fffde7" stroke-width="16" opacity=".35" stroke-linecap="round"/><path d="M-4 -6 L-4 -46 L0 -56 L4 -46 L4 -6Z" fill="#fffde7" stroke="#8a5a00" stroke-width="1.2" stroke-linejoin="round"/><path d="M0 -8 L0 -50" stroke="#ffd54f" stroke-width="1.6"/><path d="M-4 -8 Q-14 -14 -16 -22 Q-10 -16 -4 -14Z M4 -8 Q14 -14 16 -22 Q10 -16 4 -14Z" fill="#ffd54f" stroke="#8a5a00" stroke-width=".9"/><circle cx="0" cy="-8" r="3" fill="#29b6f6" stroke="#8a5a00" stroke-width=".8"/>`+hilt("#ffd54f",5)+star(9,-52,2.6,"#fff59d")+star(-9,-38,2,"#fff59d");
 }
}
const WR=[18,15,0,8,14,10,12,15,15,10,0,12];
const wpn=(i,l)=>`<g transform="${l?"translate(29.5 87) scale(-1 1)":"translate(70.5 87)"} rotate(${WR[i]})">${weapon(i)}</g>`;
const wicon=i=>`<svg viewBox="-24 -66 48 78" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${clay(weapon(i))}</svg>`;
function avatar(g,o,lv,w,wl){
 if(o=="dragon")return dragon(lv==null?(st().d||0):lv);
 const girl=g=="g",H=HAIR[girl?"g":"b"];
 let back="",lower="",body="",arm=arms("#4f8ef7"),under="",over="",top="",prop="",hair=true,pig=girl,bow="#ff6b9d",longH=false;
 switch(o){
 case "princess":
  if(girl){lower=shoes("#ff6b9d");
   body=`<path d="M38 70 Q50 66 62 70 L75 101 Q50 110 25 101Z" fill="#ff8fc0"/><path d="M40 72 Q50 69 60 72 L69 99 Q50 105 31 99Z" fill="#ffd1e8" opacity=".75"/><path d="M26 101 Q30 97 34 102 Q38 98 42 103 Q46 99 50 104 Q54 99 58 103 Q62 98 66 102 Q70 97 74 101" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`+star(38,90,1.8,"#fff")+star(60,94,1.6,"#fff")+star(50,84,1.4,"#fff")+`<path d="M39.5 61.5 Q50 57.5 60.5 61.5 L59.5 73.5 Q50 76.5 40.5 73.5Z" fill="#ff6fae"/><path d="M50 64.2 C48.4 62.4 45.8 63.6 46.6 65.8 L50 69.4 L53.4 65.8 C54.2 63.6 51.6 62.4 50 64.2Z" fill="#7fd3ff" stroke="#fff" stroke-width=".7"/>`;
   arm=arms(SK)+`<ellipse cx="37.5" cy="64.5" rx="5" ry="4.4" fill="#ffc4e1"/><ellipse cx="62.5" cy="64.5" rx="5" ry="4.4" fill="#ffc4e1"/>`;pig=false;longH=true}
  else{back=`<path d="M36 63 L27 104 L73 104 L64 63Z" fill="#c62828"/>`;lower=legs("#fff","#6d4c41");body=torso("#2f7bf6",`<rect x="35" y="82" width="30" height="4" fill="#ffd21f"/><circle cx="50" cy="72" r="3" fill="#ffd21f"/>`);arm=arms("#2f7bf6")}
  top=girl?`<path d="M37.5 24 L40 13.5 L45 19.5 L50 8.5 L55 19.5 L60 13.5 L62.5 24 Q50 21 37.5 24Z" fill="#ffd54a" stroke="#d99a00" stroke-width=".9" stroke-linejoin="round"/><circle cx="50" cy="15.5" r="2.3" fill="#ff4f8b"/><circle cx="42" cy="19.2" r="1.3" fill="#7fd3ff"/><circle cx="58" cy="19.2" r="1.3" fill="#7fd3ff"/><circle cx="40" cy="13.5" r="1" fill="#fff"/><circle cx="50" cy="8.5" r="1.1" fill="#fff"/><circle cx="60" cy="13.5" r="1" fill="#fff"/>`
   :`<path d="M36 22 L39 9 L45 17 L50 6 L55 17 L61 9 L64 22Z" fill="#ffd21f" stroke="#e0a800" stroke-width="1"/><circle cx="50" cy="13" r="2" fill="#e8383b"/>`;
  prop=`<path d="M71 86 L79 68" stroke="#c99cff" stroke-width="2.5" stroke-linecap="round"/>`+star(80,65,6.5,"#ffd21f","#e0a800")+`<circle cx="80" cy="65" r="1.6" fill="#fff"/><path d="M87 59 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1Z M73 58 l.7 1.6 1.6.7 -1.6.7 -.7 1.6 -.7 -1.6 -1.6 -.7 1.6 -.7Z" fill="#fff6a8"/>`;break;
 case "hood":
  back=`<path d="M21 46 Q19 13 50 11 Q81 13 79 46 L87 104 L13 104Z" fill="#d62828"/>`;
  if(girl){lower=shoes("#5d4037");body=dress("#fff3e0",18,`<path d="M42 70 L58 70 L61 96 L39 96Z" fill="#fff"/>`)}else{lower=legs("#5d4037","#3e2723");body=torso("#fff3e0")}
  arm=arms("#fff3e0");over=`<path d="M44 61 L50 64 L56 61 L56 67 L50 64 L44 67Z" fill="#e63946"/>`;
  top=`<path d="M22 50 Q20 13 50 12 Q80 13 78 50 Q76 25 50 23 Q24 25 22 50Z" fill="#e63946"/>`;pig=false;
  prop=`<path d="M64 86 L80 86 L77 97 L67 97Z" fill="#c68642"/><path d="M66 86 Q72 76 78 86" stroke="#8d5524" stroke-width="2" fill="none"/><circle cx="70" cy="85" r="3" fill="#e8383b"/>`;break;
 case "knight":
  lower=legs("#78909c","#546e7a");body=torso("#b0bec5",`<path d="M50 66 L50 86 M42 74 L58 74" stroke="#e8383b" stroke-width="3"/>`);arm=arms("#90a4ae");
  top=`<path d="M23 46 Q23 13 50 13 Q77 13 77 46 L71 46 Q71 27 50 27 Q29 27 29 46Z" fill="#cfd8dc" stroke="#90a4ae" stroke-width="1"/><path d="M50 14 Q55 1 67 4 Q59 7 55 15Z" fill="#e8383b"/>`;hair=false;pig=false;
  prop=`<rect x="70" y="60" width="3" height="25" fill="#eceff1" stroke="#90a4ae" stroke-width=".8"/><rect x="66" y="83" width="11" height="3" rx="1" fill="#8d6e63"/><path d="M16 73 L33 73 L33 87 Q25 97 16 87Z" fill="#2f7bf6" stroke="#ffd21f" stroke-width="2"/>`+star(24.5,82,4.5,"#ffd21f");break;
 case "ninja":
  lower=legs("#263238","#111");body=torso("#263238",`<rect x="35" y="80" width="30" height="4" fill="#e8383b"/>`);arm=arms("#37474f");
  top=`<path d="M25 40 Q25 14 50 14 Q75 14 75 40Z" fill="#263238"/><rect x="25" y="32" width="50" height="5" fill="#e8383b"/><path d="M75 33 L88 28 L85 36Z" fill="#e8383b"/><path d="M25 52 Q50 48 75 52 Q72 66 50 66.5 Q28 66 25 52Z" fill="#263238"/>`;hair=false;pig=false;
  prop=`<g transform="translate(76 84) rotate(20)"><path d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" fill="#b0bec5" stroke="#607d8b" stroke-width=".8"/></g>`;break;
 case "wizard":
  lower=shoes("#4527a0");body=dress("#5e35b1",20,star(44,80,3,"#ffd21f")+star(57,92,2.5,"#ffd21f")+star(52,70,2,"#ffd21f"));arm=arms("#5e35b1");
  top=`<path d="M33 28 L54 -6 L67 28Z" fill="#5e35b1"/><path d="M22 30 Q50 21 78 30 Q50 26 22 30Z" fill="#4527a0" stroke="#4527a0" stroke-width="4" stroke-linejoin="round"/>`+star(55,12,3.5,"#ffd21f");pig=false;
  prop=`<path d="M72 106 L72 66" stroke="#8d6e63" stroke-width="3" stroke-linecap="round"/><circle cx="72" cy="63" r="5" fill="#4fc3f7" stroke="#fff" stroke-width="1"/>`;break;
 case "pirate":
  lower=legs("#1565c0","#4e342e");body=torso("#fff",`<path d="M36 70 L64 70 M35.5 77 L64.5 77 M35 84 L65 84" stroke="#e8383b" stroke-width="3"/><path d="M37 63 L44 63 L42 92 L35 92Z M63 63 L56 63 L58 92 L65 92Z" fill="#3e2723"/>`);arm=arms("#fff");
  top=`<path d="M18 30 Q50 4 82 30 Q50 22 18 30Z" fill="#212121"/><circle cx="50" cy="20" r="3" fill="#fff"/>`;pig=false;
  over=`<path d="M26 36 L74 41" stroke="#111" stroke-width="1.5"/><ellipse cx="59.5" cy="45" rx="7" ry="7.6" fill="#1b1b1b"/><ellipse cx="57.6" cy="42.6" rx="2.2" ry="1.4" fill="#fff" opacity=".25"/>`;
  prop=`<path d="M71 86 Q84 74 80 60" stroke="#cfd8dc" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="67" y="84" width="9" height="3" fill="#ffd21f"/>`;break;
 case "astro":
  back=`<rect x="31" y="62" width="38" height="27" rx="6" fill="#b0bec5"/>`;lower=legs("#eceff1","#90a4ae");body=torso("#eceff1",`<rect x="43" y="70" width="14" height="9" rx="2" fill="#2f7bf6"/><circle cx="47" cy="74.5" r="1.5" fill="#e8383b"/><circle cx="53" cy="74.5" r="1.5" fill="#ffd21f"/>`);arm=arms("#eceff1");
  top=`<circle cx="50" cy="40" r="30" fill="#bbdefb" fill-opacity=".3" stroke="#e0e0e0" stroke-width="4"/><path d="M33 24 Q40 17 49 16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  prop=`<path d="M71 87 L71 62" stroke="#90a4ae" stroke-width="2"/><path d="M71 62 L85 66 L71 70Z" fill="#e8383b"/>`;break;
 case "dino":
  back=`<path d="M60 90 Q86 96 94 82 Q88 104 58 100Z" fill="#66bb6a"/>`;lower=legs("#66bb6a","#388e3c");body=torso("#66bb6a",`<ellipse cx="50" cy="79" rx="9" ry="11" fill="#fff59d"/>`);arm=arms("#66bb6a");
  top=`<path d="M36 17 L40 5 L45 14 L50 2 L55 14 L60 5 L64 17Z" fill="#388e3c"/><path d="M23 46 Q22 12 50 12 Q78 12 77 46 Q74 26 50 25 Q26 26 23 46Z" fill="#66bb6a"/><circle cx="38" cy="19" r="3" fill="#fff"/><circle cx="62" cy="19" r="3" fill="#fff"/><circle cx="38" cy="19" r="1.4" fill="#222"/><circle cx="62" cy="19" r="1.4" fill="#222"/>`;hair=false;pig=false;break;
 case "santa":
  if(girl){lower=shoes("#212121");body=dress("#d32f2f",19,`<path d="M31 100 Q50 106 69 100 L70 104 Q50 110 30 104Z" fill="#fff"/>`)}
  else{lower=legs("#d32f2f","#212121");body=torso("#d32f2f",`<rect x="35" y="88" width="30" height="5" fill="#fff"/>`)}
  body+=`<rect x="35.5" y="78" width="29" height="4" fill="#212121"/><rect x="47" y="77" width="6" height="6" fill="none" stroke="#ffd21f" stroke-width="1.5"/>`;arm=arms("#d32f2f");
  top=`<path d="M28 28 Q36 2 74 12 L70 30Z" fill="#d32f2f"/><rect x="24" y="25" width="52" height="8" rx="4" fill="#fff"/><circle cx="75" cy="12" r="5" fill="#fff"/>`;pig=false;
  prop=`<rect x="64" y="84" width="14" height="12" rx="1" fill="#2eaf62"/><path d="M71 84 L71 96 M64 90 L78 90" stroke="#ffd21f" stroke-width="2"/>`;break;
 case "hero":
  back=`<path d="M37 62 L24 104 L76 104 L63 62Z" fill="#e8383b"/>`;lower=legs("#2f7bf6","#e8383b");body=torso("#2f7bf6",star(50,75,7,"#ffd21f"));arm=arms("#2f7bf6");
  under=`<path d="M30 39 Q50 33 70 39 L70 47 Q61 51 55 46 Q50 43 45 46 Q39 51 30 47Z" fill="#e8383b"/>`;bow="#e8383b";break;
 case "mermaid":
  lower=`<path d="M37 84 Q34 100 46 106 L38 116 L50 111 L62 116 L54 106 Q66 100 63 84Z" fill="#26a69a"/><path d="M42 92 Q46 95 50 92 Q54 95 58 92 M44 99 Q47 102 50 99 Q53 102 56 99" stroke="#80cbc4" stroke-width="1.5" fill="none"/>`;
  body=torso("#80deea",girl?`<circle cx="44" cy="70" r="4.5" fill="#f48fb1"/><circle cx="56" cy="70" r="4.5" fill="#f48fb1"/>`:`<path d="M37 63 L50 80 L63 63" stroke="#26a69a" stroke-width="3" fill="none"/>`);arm=arms(SK);
  top=star(67,22,6,"#ff8a65","#e64a19");bow="#26a69a";if(girl){pig=false;longH=true}
  prop=`<circle cx="80" cy="70" r="2.5" fill="none" stroke="#81d4fa" stroke-width="1.2"/><circle cx="84" cy="62" r="1.8" fill="none" stroke="#81d4fa" stroke-width="1.2"/><circle cx="79" cy="56" r="1.3" fill="none" stroke="#81d4fa" stroke-width="1.2"/>`;break;
 default:
  if(girl){lower=legs(SK,"#ff6b5e");body=torso("#ff8fc0",`<path d="M35 82 L65 82 L69 97 L31 97Z" fill="#8e5bd8"/>`);arm=arms("#ff8fc0")}
  else{lower=legs("#3b4a6b","#e8383b");body=torso("#4f8ef7",star(50,74,5,"#fff"));arm=arms("#4f8ef7")}
 }
 const P=pxHead(girl,H,{hair,long:longH}),hairBack=P.back,head=P.head,face=P.face,fringe=P.fringe;
 const pigs=pig&&hair?`<circle cx="22.5" cy="47" r="8.4" fill="${H}"/><circle cx="77.5" cy="47" r="8.4" fill="${H}"/><path d="M18.5 43 Q21 40.5 24.5 41.5 M75.5 41.5 Q79 40.5 81.5 43" stroke="#fff" stroke-width="1.3" fill="none" opacity=".35" stroke-linecap="round"/><path d="M27 35 Q22 29.5 20.5 34 Q20 38.5 27 36.5Z M27 35 Q32 29.5 33.5 34 Q34 38.5 27 36.5Z M73 35 Q68 29.5 66.5 34 Q66 38.5 73 36.5Z M73 35 Q78 29.5 79.5 34 Q80 38.5 73 36.5Z" fill="${bow}"/><circle cx="27" cy="35.6" r="1.6" fill="${bow}"/><circle cx="73" cy="35.6" r="1.6" fill="${bow}"/>`:"";
 if(w!=null&&w>=0)prop=wpn(w,wl);
 const sh=wl?"":`<ellipse cx="50" cy="107" rx="22" ry="3.6" fill="#000" opacity=".13"/>`;   // 腳下的影子（騎龍時不畫）
 return `<svg viewBox="0 -10 100 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${sh}${clay(back+hairBack+lower+body+arm+pigs+head+under+face+fringe+over+top+prop)}</svg>`;
}
const KEY="ww1:av";
function st(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}s=s||{};s.g=s.g||null;s.o=s.o||"casual";s.got=s.got||["casual"];s.pass=s.pass||0;if(s.d==null||isNaN(s.d))s.d=-1;if(s.o=="dragon"){s.o="casual";s.m=true}s.m=!!s.m&&s.d>=0;s.w=s.w|0;if(s.wo==null||s.wo>=s.w)s.wo=s.w-1;return s}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
const dname=L=>`噴火龍 Lv.${L}・${DN[L]}`;
const oname=(o,g)=>{if(o=="dragon")return dname(Math.max(0,st().d));const x=OUT.find(y=>y.id==o)||OUT[0];return g=="b"&&x.nb?x.nb:x.n};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function name(){return (st().n||"").trim()}
// 人物＋噴火龍：Lv.0–4 帶著龍蛋／小龍；Lv.5 起騎在龍背上
const place=(svg,x,y,sc,vh=128)=>svg.replace('viewBox="0 -10 100 128"',`x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(100*sc).toFixed(1)}" height="${(vh*sc).toFixed(1)}" viewBox="0 -10 100 ${vh}"`);
const OL=(id,r)=>`<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/><feFlood flood-color="#3b2a22"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function ride(g,o,L,w){
 const kid=avatar(g,o,null,w,L>=5),f=n=>n.toFixed(1);let inner;
 if(L<5)inner=`<defs>${OL("kolb",.9)}</defs><g filter="url(#kolb)">${place(kid,-6,16,.78)}</g>`+place(dragon(L),47,43,.55);
 else{const k=.84+(L-5)*.02,W=(x,y)=>[50+(x-50)*k,108-(108-y)*k],[sx,sy]=W(41,62),sc=.44,kx=sx-50*sc,ky=sy-96*sc;
  const blanket=`<path d="M${f(sx-10)} ${f(sy-3)} Q${f(sx)} ${f(sy-6)} ${f(sx+10)} ${f(sy-3)} L${f(sx+9)} ${f(sy+12)} Q${f(sx+4.5)} ${f(sy+14)} ${f(sx)} ${f(sy+12)} Q${f(sx-4.5)} ${f(sy+14)} ${f(sx-9)} ${f(sy+12)}Z" fill="#1565c0" stroke="#0d2c54" stroke-width="1" stroke-linejoin="round"/><path d="M${f(sx-9)} ${f(sy+10)} Q${f(sx-4.5)} ${f(sy+12)} ${f(sx)} ${f(sy+10)} Q${f(sx+4.5)} ${f(sy+12)} ${f(sx+9)} ${f(sy+10)}" stroke="#ffd54f" stroke-width="1.6" fill="none"/>`;
  const saddle=`<path d="M${f(sx-11)} ${f(sy-9)} Q${f(sx-9)} ${f(sy-2)} ${f(sx)} ${f(sy-1)} Q${f(sx+9)} ${f(sy-2)} ${f(sx+11)} ${f(sy-9)} Q${f(sx+13)} ${f(sy-1)} ${f(sx+8)} ${f(sy+3)} Q${f(sx)} ${f(sy+5)} ${f(sx-8)} ${f(sy+3)} Q${f(sx-13)} ${f(sy-1)} ${f(sx-11)} ${f(sy-9)}Z" fill="#8d4a1c" stroke="#3e1f0a" stroke-width="1" stroke-linejoin="round"/>`;
  inner=`<defs>${OL("kolr",.75)}</defs>`+place(dragon(L,"back"),0,0,1)+blanket+saddle+`<g filter="url(#kolr)">${place(kid,kx,ky,sc)}</g>`+place(dragon(L,"front"),0,0,1)}
 return `<svg viewBox="0 -10 100 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}
function me(){const s=st(),g=s.g||"g";return s.m?ride(g,s.o,s.d,s.wo):avatar(g,s.o,null,s.wo)}
function drawMe(){const s=st(),el=document.getElementById("me");if(!el)return;el.innerHTML=me()+`<span>${name()?esc(name()):s.g?"換裝 👗":"選角色"}</span>`}
function wardrobe(){
 const s=st(),g=s.g||"g",left=OUT.length-s.got.length;
 let ov=document.getElementById("ward");if(!ov){ov=document.createElement("div");ov.id="ward";document.body.appendChild(ov)}
 ov.innerHTML=`<div class="wbox"><div class="whead"><b>我的角色</b><button class="wx" data-w="x">✕</button></div>
 <div class="wbig">${me()}</div><div class="wname">${name()?esc(name())+"・":""}${oname(s.o,g)}${s.m?"＋"+DN[s.d]:""}${s.wo>=0?"＋"+WN[s.wo]:""}</div>
 <label class="wnm">✏️ 我的名字<input id="wnm" maxlength="12" placeholder="寫上你的名字" value="${esc(s.n||"")}" autocomplete="off"></label>
 <div class="wsex"><button class="tab ${g=="b"?"on":""}" data-g="b">👦 男生</button><button class="tab ${g=="g"?"on":""}" data-g="g">👧 女生</button></div>
 <div class="wtip">${left?`每過一關（一輪拿到 ⭐⭐ 以上）就能得到一套新衣服！還有 ${left} 套等你收集`:s.d<0?"🎉 衣服全部收集完成！再過一關就能解鎖神祕夥伴！":s.d<DMAX?`🐉 繼續過關讓噴火龍升級！還差 ${DMAX-s.d} 級變成龍王`:s.w<WMAX?`⚔️ 噴火龍已經是龍王了！繼續過關收集武器，還有 ${WMAX-s.w} 把`:"🏆 衣服、噴火龍、武器全部收集完成！你是英語大英雄！"}</div>
 <div class="wgrid">`+OUT.map(x=>{const have=s.got.includes(x.id);return `<button class="wit ${have?"":"lock"} ${s.o==x.id?"on":""}" data-o="${x.id}">${avatar(g,x.id)}<span>${have?oname(x.id,g):"🔒 ？？？"}</span></button>`}).join("")+`</div>
 <div class="sec" style="margin:4px 0 8px">🐉 神祕夥伴</div>
 <button class="wit wdr ${s.d<0?"lock":""} ${s.m?"on":""}" data-o="dragon">${dragon(s.d<0?6:s.d)}<span>${s.d<0?"🔒 收集完 12 套衣服就能解鎖":dname(s.d)+`<br><b class="wdt">${s.m?"✅ 一起出門中（點一下收起來）":s.d<5?"點一下：帶牠一起出門":"點一下：騎上噴火龍"}</b>`}</span>${s.d<0?"":`<span class="dlv">${Array.from({length:DMAX},(_,i)=>`<i class="${i<s.d?"on":""}"></i>`).join("")}</span>`}</button>
 <div class="sec" style="margin:4px 0 8px">⚔️ 武器</div>
 <div class="wgrid">`+WN.map((n,i)=>`<button class="wit wwp ${i<s.w?"":"lock"} ${s.wo==i?"on":""}" data-wp="${i}">${wicon(i)}<span>${i<s.w?n:"🔒 ？？？"}</span></button>`).join("")+`</div>
 <button class="go" data-w="x" style="width:100%">完成</button></div>`;
 ov.style.display="flex";
 const inp=ov.querySelector("#wnm");inp.oninput=()=>{const t=st();t.n=inp.value.slice(0,12);s.n=t.n;save(t);drawMe();ov.querySelector(".wname").textContent=(name()?name()+"・":"")+oname(t.o,t.g||"g")};
 ov.onclick=e=>{const b=e.target.closest("button");if(e.target==ov||(b&&b.dataset.w=="x")){if(!s.g){s.g=g;save(s)}ov.style.display="none";drawMe();return}if(!b)return;
  if(b.dataset.g){s.g=b.dataset.g;save(s);wardrobe();drawMe()}
  else if(b.dataset.wp!=null&&+b.dataset.wp<s.w){const i=+b.dataset.wp;s.wo=s.wo==i?-1:i;save(s);wardrobe();drawMe()}
  else if(b.dataset.wp!=null){const t=ov.querySelector(".wtip");t.textContent="噴火龍變成龍王之後，每過一關就能得到一把武器！";t.classList.remove("shake");void t.offsetWidth;t.classList.add("shake")}
  else if(b.dataset.o=="dragon"&&s.d>=0){s.m=!s.m;if(!s.g)s.g=g;save(s);wardrobe();drawMe()}
  else if(b.dataset.o=="dragon"){const t=ov.querySelector(".wtip");t.textContent="先把 12 套衣服收集完，就能解鎖神祕夥伴！";t.classList.remove("shake");void t.offsetWidth;t.classList.add("shake")}
  else if(b.dataset.o&&s.got.includes(b.dataset.o)){s.o=b.dataset.o;if(!s.g)s.g=g;save(s);wardrobe();drawMe()}
  else if(b.dataset.o){const t=ov.querySelector(".wtip");t.textContent="這套還沒解鎖，再過一關試試看！";t.classList.remove("shake");void t.offsetWidth;t.classList.add("shake")}};
}
// 一輪結束時呼叫：stars >= 2 算過關；回傳要附在結果畫面的 HTML
function gift(stars){
 if(stars<2)return "";
 const s=st();s.pass++;const nx=OUT.find(x=>!s.got.includes(x.id));
 if(!nx){
  const who=name()?esc(name())+" 的":"";
  if(s.d>=DMAX){
   if(s.w>=WMAX){save(s);return ""}
   const i=s.w++;save(s);
   return `<div class="gift"><div class="gtitle">⚔️ ${who}過關獎勵：得到新武器！</div><div class="gav">${s.m?ride(s.g||"g",s.o,s.d,i):avatar(s.g||"g",s.o,null,i)}</div><div class="wname">${WN[i]}</div><div class="zh">${i+1<WMAX?`還有 ${WMAX-i-1} 把武器等你收集`:"🏆 全部武器收集完成！"}</div><button class="go" data-wear="w${i}">裝備上 ✨</button></div>`;
  }
  s.d++;save(s);
  if(s.d==0)return `<div class="gift"><div class="gtitle">🎁 ${who}過關獎勵：解鎖神祕夥伴！</div><div class="gav">${dragon(0)}</div><div class="wname">噴火龍的蛋！</div><div class="zh">繼續過關，蛋就會孵化、一級一級長大喔</div><button class="go" data-wear="dragon">帶牠出門 ✨</button></div>`;
  return `<div class="gift"><div class="gtitle">⬆️ ${who}噴火龍升級了！</div><div class="gav">${ride(s.g||"g",s.o,s.d)}</div><div class="wname">${dname(s.d)}</div>${s.d==DMAX?`<div class="zh">👑 變成龍王了，太厲害了！</div>`:`<div class="zh">再升 ${DMAX-s.d} 級變成龍王</div>`}<button class="go" data-wear="dragon">${s.d<5?"帶牠出門 ✨":"騎上去 ✨"}</button></div>`;
 }
 s.got.push(nx.id);save(s);const g=s.g||"g";
 return `<div class="gift"><div class="gtitle">🎁 ${name()?esc(name())+" 的":""}過關獎勵：得到新衣服！</div><div class="gav">${avatar(g,nx.id)}</div><div class="wname">${oname(nx.id,g)}</div><button class="go" data-wear="${nx.id}">馬上穿上 ✨</button></div>`;
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-wear]");if(!b)return;const s=st(),v=b.dataset.wear,wp=/^w\d+$/.test(v);if(v=="dragon")s.m=true;else if(wp)s.wo=+v.slice(1);else s.o=v;save(s);drawMe();b.textContent=v=="dragon"?(s.d<5?"一起出門囉！":"騎上去了！"):wp?"裝備好了！":"已經穿上了！";b.disabled=true});
window.AV={avatar,dragon,ride,me,DN,WN,weapon,wicon,OUT,wardrobe,gift,drawMe,state:st,name,esc};
document.addEventListener("DOMContentLoaded",()=>{const el=document.getElementById("me");if(el)el.onclick=wardrobe;drawMe();if(!st().g)wardrobe()});
})();
