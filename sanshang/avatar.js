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
// 噴火龍（原創）：12 套衣服收集完後解鎖（Lv.0 龍蛋），之後每過一關升一級，最高 Lv.12
const DN=["龍蛋","破殼寶寶","小小龍","長出翅膀","小火花","背刺龍","大火球","紫焰龍","大翅膀","火焰尾巴","黃金鎧甲","黃金龍","噴火龍王"],DMAX=12;
function dragon(L){
 L=Math.max(0,Math.min(DMAX,L|0));
 if(L==0)return `<svg viewBox="0 -10 100 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="50" cy="108" rx="24" ry="4" fill="#000" opacity=".12"/><ellipse cx="50" cy="76" rx="24" ry="31" fill="#fff3e0" stroke="#ffcc80" stroke-width="2"/><circle cx="40" cy="64" r="6" fill="#ef5350"/><circle cx="60" cy="80" r="7" fill="#ef5350"/><circle cx="45" cy="93" r="4" fill="#ef5350"/><circle cx="62" cy="59" r="3.5" fill="#ef5350"/><path d="M34 52 L40 57 L45 51 L50 56" stroke="#8d6e63" stroke-width="1.6" fill="none" stroke-linecap="round"/>${star(76,48,4,"#ffd21f")}${star(24,62,3,"#ffd21f")}</svg>`;
 const T=L>=11?{b:"#ffb300",d:"#e08e00",w:"#ffe082",f:["#fff176","#ff7043"]}:L>=7?{b:"#7e57c2",d:"#5e35b1",w:"#b39ddb",f:["#80deea","#7c4dff"]}:{b:"#ef5350",d:"#c62828",w:"#ffab91",f:["#ffeb3b","#ff7043"]};
 const belly="#ffe0a3";let g="";
 // 翅膀
 if(L>=8)g+=`<path d="M38 70 Q14 40 6 56 Q16 58 12 70 Q22 68 20 80 Q30 76 36 84Z" fill="${T.w}" stroke="${T.d}" stroke-width="1.5"/><path d="M62 70 Q86 40 94 56 Q84 58 88 70 Q78 68 80 80 Q70 76 64 84Z" fill="${T.w}" stroke="${T.d}" stroke-width="1.5"/>`;
 else if(L>=3)g+=`<path d="M38 72 Q24 56 20 66 Q28 68 26 76 Q32 75 37 82Z" fill="${T.w}" stroke="${T.d}" stroke-width="1.2"/><path d="M62 72 Q76 56 80 66 Q72 68 74 76 Q68 75 63 82Z" fill="${T.w}" stroke="${T.d}" stroke-width="1.2"/>`;
 // 尾巴
 g+=`<path d="M36 94 Q18 100 16 86 Q22 92 34 86Z" fill="${T.b}"/>`;
 g+=L>=9?`<path d="M17 88 Q6 80 12 68 Q14 76 18 74 Q16 82 22 84Z" fill="${T.f[1]}"/><path d="M17 86 Q12 80 15 74 Q17 80 20 81Z" fill="${T.f[0]}"/>`:`<path d="M17 87 L9 82 L15 92Z" fill="${T.d}"/>`;
 // 背刺
 if(L>=5)g+=`<path d="M32 46 L25 42 L31 52Z M30 58 L22 56 L30 65Z M31 70 L23 70 L32 78Z" fill="${T.d}"/>`;
 // 身體、肚子、腳、手
 g+=`<ellipse cx="50" cy="84" rx="19" ry="20" fill="${T.b}"/><ellipse cx="51" cy="88" rx="12" ry="14" fill="${belly}"/><path d="M42 82 Q51 85 60 82 M41 89 Q51 92 61 89 M43 96 Q51 99 59 96" stroke="#f4b860" stroke-width="1.3" fill="none"/>`;
 if(L>=10)g+=`<path d="M39 78 Q51 72 63 78 L61 94 Q51 102 41 94Z" fill="#ffd54f" stroke="#e0a800" stroke-width="1.5"/><path d="M51 80 L55 86 L51 92 L47 86Z" fill="#e8383b"/>`;
 g+=`<ellipse cx="41" cy="103" rx="7" ry="4.5" fill="${T.d}"/><ellipse cx="60" cy="103" rx="7" ry="4.5" fill="${T.d}"/><ellipse cx="35" cy="83" rx="4" ry="6" fill="${T.b}" transform="rotate(25 35 83)"/><ellipse cx="66" cy="83" rx="4" ry="6" fill="${T.b}" transform="rotate(-25 66 83)"/>`;
 // 角
 if(L>=2)g+=`<path d="M39 34 L33 20 L45 30Z M61 33 L68 19 L57 30Z" fill="#fff8e1" stroke="#d7b98a" stroke-width="1"/>`;
 // 頭
 g+=`<circle cx="50" cy="50" r="19" fill="${T.b}"/><ellipse cx="57" cy="58" rx="13" ry="8.5" fill="${T.b}"/><ellipse cx="58" cy="60" rx="10" ry="5.5" fill="${belly}"/><circle cx="62" cy="55" r="1.2" fill="${T.d}"/><circle cx="67" cy="55.5" r="1.2" fill="${T.d}"/>`;
 g+=`<ellipse cx="43" cy="46" rx="4" ry="4.8" fill="#2b2a33"/><ellipse cx="56" cy="46" rx="4" ry="4.8" fill="#2b2a33"/><circle cx="44.4" cy="44.3" r="1.5" fill="#fff"/><circle cx="57.4" cy="44.3" r="1.5" fill="#fff"/><ellipse cx="38" cy="54" rx="3.5" ry="2" fill="#ff9aa2" opacity=".7"/><path d="M52 62 Q58 66 64 62" stroke="${T.d}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
 // 火
 if(L>=12)g+=`<path d="M70 60 Q84 50 98 56 Q90 60 98 64 Q84 70 70 62Z" fill="#ff7043"/><path d="M71 60 Q82 55 92 58 Q84 61 92 63 Q82 66 71 62Z" fill="#ffeb3b"/><path d="M72 60.5 Q78 59 84 60 Q78 62 72 61.5Z" fill="#80deea"/>`;
 else if(L>=6)g+=`<path d="M70 60 Q82 51 95 56 Q88 60 95 64 Q82 69 70 62Z" fill="${T.f[1]}"/><path d="M71 60 Q80 56 88 58.5 Q82 61 88 63 Q80 65 71 62Z" fill="${T.f[0]}"/>`;
 else if(L>=4)g+=`<circle cx="74" cy="60" r="3" fill="${T.f[1]}"/><circle cx="80" cy="58" r="2.2" fill="${T.f[0]}"/><circle cx="84" cy="62" r="1.6" fill="${T.f[1]}"/>`;
 // 皇冠
 if(L>=12)g+=`<path d="M38 33 L41 21 L46 28 L50 18 L54 28 L59 21 L62 33Z" fill="#ffd21f" stroke="#e0a800" stroke-width="1"/><circle cx="50" cy="26" r="1.8" fill="#e8383b"/>`+star(86,30,4,"#ffd21f")+star(14,40,3,"#ffd21f");
 const k=L==1?.62:.66+L*.03;
 let inner=`<g transform="translate(50 108) scale(${k.toFixed(3)}) translate(-50 -108)">${g}</g>`;
 if(L==1)inner+=`<path d="M24 82 L30 76 L36 83 L43 75 L50 83 L57 75 L64 83 L70 76 L76 82 Q76 108 50 108 Q24 108 24 82Z" fill="#fff3e0" stroke="#ffcc80" stroke-width="2"/><circle cx="38" cy="96" r="4" fill="#ef5350"/><circle cx="60" cy="98" r="5" fill="#ef5350"/>`;
 return `<svg viewBox="0 -10 100 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="50" cy="108" rx="22" ry="4" fill="#000" opacity=".12"/>${inner}</svg>`;
}
function avatar(g,o,lv){
 if(o=="dragon")return dragon(lv==null?(st().d||0):lv);
 const girl=g=="g",H=HAIR[girl?"g":"b"];
 let back="",lower="",body="",arm=arms("#4f8ef7"),under="",over="",top="",prop="",hair=true,pig=girl,bow="#ff6b9d";
 switch(o){
 case "princess":
  if(girl){lower=shoes("#ff6b9d");body=dress("#ff8fc0",22,`<path d="M29 101 Q34 97 39 101 Q44 97 50 101 Q56 97 61 101 Q66 97 71 101" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M42 63 L50 74 L58 63" fill="#ffd1e6"/>`);arm=arms("#ffb3d6")}
  else{back=`<path d="M36 63 L27 104 L73 104 L64 63Z" fill="#c62828"/>`;lower=legs("#fff","#6d4c41");body=torso("#2f7bf6",`<rect x="35" y="82" width="30" height="4" fill="#ffd21f"/><circle cx="50" cy="72" r="3" fill="#ffd21f"/>`);arm=arms("#2f7bf6")}
  top=`<path d="M36 22 L39 9 L45 17 L50 6 L55 17 L61 9 L64 22Z" fill="#ffd21f" stroke="#e0a800" stroke-width="1"/><circle cx="50" cy="13" r="2" fill="#e8383b"/>`;
  prop=`<path d="M71 86 L79 68" stroke="#b07cf7" stroke-width="2.5" stroke-linecap="round"/>`+star(80,65,6,"#ffd21f","#e0a800");break;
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
  top=`<path d="M25 40 Q25 14 50 14 Q75 14 75 40Z" fill="#263238"/><rect x="25" y="32" width="50" height="5" fill="#e8383b"/><path d="M75 33 L88 28 L85 36Z" fill="#e8383b"/><path d="M27 48 Q50 44 73 48 Q72 66 50 66 Q28 66 27 48Z" fill="#263238"/>`;hair=false;pig=false;
  prop=`<g transform="translate(76 84) rotate(20)"><path d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" fill="#b0bec5" stroke="#607d8b" stroke-width=".8"/></g>`;break;
 case "wizard":
  lower=shoes("#4527a0");body=dress("#5e35b1",20,star(44,80,3,"#ffd21f")+star(57,92,2.5,"#ffd21f")+star(52,70,2,"#ffd21f"));arm=arms("#5e35b1");
  top=`<path d="M33 28 L54 -6 L67 28Z" fill="#5e35b1"/><path d="M22 30 Q50 21 78 30 Q50 26 22 30Z" fill="#4527a0" stroke="#4527a0" stroke-width="4" stroke-linejoin="round"/>`+star(55,12,3.5,"#ffd21f");pig=false;
  prop=`<path d="M72 106 L72 66" stroke="#8d6e63" stroke-width="3" stroke-linecap="round"/><circle cx="72" cy="63" r="5" fill="#4fc3f7" stroke="#fff" stroke-width="1"/>`;break;
 case "pirate":
  lower=legs("#1565c0","#4e342e");body=torso("#fff",`<path d="M36 70 L64 70 M35.5 77 L64.5 77 M35 84 L65 84" stroke="#e8383b" stroke-width="3"/><path d="M37 63 L44 63 L42 92 L35 92Z M63 63 L56 63 L58 92 L65 92Z" fill="#3e2723"/>`);arm=arms("#fff");
  top=`<path d="M18 30 Q50 4 82 30 Q50 22 18 30Z" fill="#212121"/><circle cx="50" cy="20" r="3" fill="#fff"/>`;pig=false;
  over=`<circle cx="59" cy="44" r="4.8" fill="#111"/><path d="M26 37 L74 47" stroke="#111" stroke-width="1.5"/>`;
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
  top=star(67,22,6,"#ff8a65","#e64a19");bow="#26a69a";
  prop=`<circle cx="80" cy="70" r="2.5" fill="none" stroke="#81d4fa" stroke-width="1.2"/><circle cx="84" cy="62" r="1.8" fill="none" stroke="#81d4fa" stroke-width="1.2"/><circle cx="79" cy="56" r="1.3" fill="none" stroke="#81d4fa" stroke-width="1.2"/>`;break;
 default:
  if(girl){lower=legs(SK,"#ff6b5e");body=torso("#ff8fc0",`<path d="M35 82 L65 82 L69 97 L31 97Z" fill="#8e5bd8"/>`);arm=arms("#ff8fc0")}
  else{lower=legs("#3b4a6b","#e8383b");body=torso("#4f8ef7",star(50,74,5,"#fff"));arm=arms("#4f8ef7")}
 }
 const hairBack=girl&&hair?`<path d="M24 42 Q21 68 33 70 L67 70 Q79 68 76 42Z" fill="${H}"/>`:"";
 const head=`<circle cx="50" cy="40" r="25" fill="${SK}"/><circle cx="25.5" cy="43" r="4" fill="${SK}"/><circle cx="74.5" cy="43" r="4" fill="${SK}"/>`;
 const face=`<ellipse cx="41" cy="44" rx="3" ry="3.6" fill="#2b2a33"/><ellipse cx="59" cy="44" rx="3" ry="3.6" fill="#2b2a33"/><circle cx="42.1" cy="42.7" r="1.1" fill="#fff"/><circle cx="60.1" cy="42.7" r="1.1" fill="#fff"/><ellipse cx="34.5" cy="51" rx="4" ry="2.4" fill="#ff9aa2" opacity=".65"/><ellipse cx="65.5" cy="51" rx="4" ry="2.4" fill="#ff9aa2" opacity=".65"/><path d="M45 52 Q50 57 55 52" stroke="#c2185b" stroke-width="2" fill="none" stroke-linecap="round"/>`+(girl?`<path d="M37 40 L35 38 M63 40 L65 38" stroke="#2b2a33" stroke-width="1.2" stroke-linecap="round"/>`:"");
 const fringe=!hair?"":girl?`<path d="M25 42 Q23 14 50 14 Q77 14 75 42 Q72 27 62 25 Q56 31 50 26 Q44 31 38 25 Q28 27 25 42Z" fill="${H}"/>`:`<path d="M25 41 Q24 15 50 15 Q76 15 75 41 Q70 29 60 28 Q56 33 48 30 Q40 33 35 29 Q29 32 25 41Z" fill="${H}"/>`;
 const pigs=pig&&hair?`<circle cx="23" cy="46" r="8" fill="${H}"/><circle cx="77" cy="46" r="8" fill="${H}"/><path d="M26 35 L21 31 L21 39Z M26 35 L31 31 L31 39Z M74 35 L69 31 L69 39Z M74 35 L79 31 L79 39Z" fill="${bow}"/>`:"";
 return `<svg viewBox="0 -10 100 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${back}${hairBack}${lower}${body}${arm}${pigs}${head}${under}${face}${fringe}${over}${top}${prop}</svg>`;
}
const KEY="ww1:av";
function st(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}s=s||{};s.g=s.g||null;s.o=s.o||"casual";s.got=s.got||["casual"];s.pass=s.pass||0;if(s.d==null||isNaN(s.d))s.d=-1;return s}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
const dname=L=>`噴火龍 Lv.${L}・${DN[L]}`;
const oname=(o,g)=>{if(o=="dragon")return dname(Math.max(0,st().d));const x=OUT.find(y=>y.id==o)||OUT[0];return g=="b"&&x.nb?x.nb:x.n};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function name(){return (st().n||"").trim()}
function drawMe(){const s=st(),el=document.getElementById("me");if(!el)return;el.innerHTML=avatar(s.g||"g",s.o)+`<span>${name()?esc(name()):s.g?"換裝 👗":"選角色"}</span>`}
function wardrobe(){
 const s=st(),g=s.g||"g",left=OUT.length-s.got.length;
 let ov=document.getElementById("ward");if(!ov){ov=document.createElement("div");ov.id="ward";document.body.appendChild(ov)}
 ov.innerHTML=`<div class="wbox"><div class="whead"><b>我的角色</b><button class="wx" data-w="x">✕</button></div>
 <div class="wbig">${avatar(g,s.o)}</div><div class="wname">${name()?esc(name())+"・":""}${oname(s.o,g)}</div>
 <label class="wnm">✏️ 我的名字<input id="wnm" maxlength="12" placeholder="寫上你的名字" value="${esc(s.n||"")}" autocomplete="off"></label>
 <div class="wsex"><button class="tab ${g=="b"?"on":""}" data-g="b">👦 男生</button><button class="tab ${g=="g"?"on":""}" data-g="g">👧 女生</button></div>
 <div class="wtip">${left?`每過一關（一輪拿到 ⭐⭐ 以上）就能得到一套新衣服！還有 ${left} 套等你收集`:s.d<0?"🎉 衣服全部收集完成！再過一關就能解鎖神祕夥伴！":s.d<DMAX?`🐉 繼續過關讓噴火龍升級！還差 ${DMAX-s.d} 級變成龍王`:"👑 噴火龍已經是龍王了！你好厲害！"}</div>
 <div class="wgrid">`+OUT.map(x=>{const have=s.got.includes(x.id);return `<button class="wit ${have?"":"lock"} ${s.o==x.id?"on":""}" data-o="${x.id}">${avatar(g,x.id)}<span>${have?oname(x.id,g):"🔒 ？？？"}</span></button>`}).join("")+`</div>
 <div class="sec" style="margin:4px 0 8px">🐉 神祕夥伴</div>
 <button class="wit wdr ${s.d<0?"lock":""} ${s.o=="dragon"?"on":""}" data-o="dragon">${dragon(s.d<0?6:s.d)}<span>${s.d<0?"🔒 收集完 12 套衣服就能解鎖":dname(s.d)}</span>${s.d<0?"":`<span class="dlv">${Array.from({length:DMAX},(_,i)=>`<i class="${i<s.d?"on":""}"></i>`).join("")}</span>`}</button>
 <button class="go" data-w="x" style="width:100%">完成</button></div>`;
 ov.style.display="flex";
 const inp=ov.querySelector("#wnm");inp.oninput=()=>{const t=st();t.n=inp.value.slice(0,12);s.n=t.n;save(t);drawMe();ov.querySelector(".wname").textContent=(name()?name()+"・":"")+oname(t.o,t.g||"g")};
 ov.onclick=e=>{const b=e.target.closest("button");if(e.target==ov||(b&&b.dataset.w=="x")){if(!s.g){s.g=g;save(s)}ov.style.display="none";drawMe();return}if(!b)return;
  if(b.dataset.g){s.g=b.dataset.g;save(s);wardrobe();drawMe()}
  else if(b.dataset.o=="dragon"&&s.d>=0){s.o="dragon";if(!s.g)s.g=g;save(s);wardrobe();drawMe()}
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
  if(s.d>=DMAX){save(s);return ""}
  s.d++;save(s);
  if(s.d==0)return `<div class="gift"><div class="gtitle">🎁 ${who}過關獎勵：解鎖神祕夥伴！</div><div class="gav">${dragon(0)}</div><div class="wname">噴火龍的蛋！</div><div class="zh">繼續過關，蛋就會孵化、一級一級長大喔</div><button class="go" data-wear="dragon">帶牠出門 ✨</button></div>`;
  return `<div class="gift"><div class="gtitle">⬆️ ${who}噴火龍升級了！</div><div class="gav">${dragon(s.d)}</div><div class="wname">${dname(s.d)}</div>${s.d==DMAX?`<div class="zh">👑 變成龍王了，太厲害了！</div>`:`<div class="zh">再升 ${DMAX-s.d} 級變成龍王</div>`}<button class="go" data-wear="dragon">帶牠出門 ✨</button></div>`;
 }
 s.got.push(nx.id);save(s);const g=s.g||"g";
 return `<div class="gift"><div class="gtitle">🎁 ${name()?esc(name())+" 的":""}過關獎勵：得到新衣服！</div><div class="gav">${avatar(g,nx.id)}</div><div class="wname">${oname(nx.id,g)}</div><button class="go" data-wear="${nx.id}">馬上穿上 ✨</button></div>`;
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-wear]");if(!b)return;const s=st();s.o=b.dataset.wear;save(s);drawMe();b.textContent="已經穿上了！";b.disabled=true});
window.AV={avatar,dragon,DN,OUT,wardrobe,gift,drawMe,state:st,name,esc};
document.addEventListener("DOMContentLoaded",()=>{const el=document.getElementById("me");if(el)el.onclick=wardrobe;drawMe();if(!st().g)wardrobe()});
})();
