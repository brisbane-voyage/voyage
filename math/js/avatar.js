/* 數學大冒險：原創角色（男生、女生）與裝扮配件
   24 種配件 × 5 種顏色 = 120 個，剛好每過一關（第一次過關）拿一個 */
(function(){
'use strict';
const SKIN='#FFD9B8',INK='#2B2B3A';
const COLORS=[['紅','#F0506E'],['藍','#3B82F6'],['綠','#22B573'],['紫','#8B5CF6'],['金','#F5B700']];
const star=(cx,cy,r,fill)=>{let p=[];for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;p.push((cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1))}return `<polygon points="${p.join(' ')}" fill="${fill}"/>`};
const heart=(cx,cy,s,fill)=>`<path d="M${cx} ${cy+s*.9} C${cx-s*1.6} ${cy-s*.2} ${cx-s*.6} ${cy-s*1.3} ${cx} ${cy-s*.35} C${cx+s*.6} ${cy-s*1.3} ${cx+s*1.6} ${cy-s*.2} ${cx} ${cy+s*.9}Z" fill="${fill}"/>`;
/* 立體黏土光影：把 SVG 裡的純色 fill 換成「左上亮、右下暗」的放射漸層（同色系），
   每個形狀都像圓滾滾的黏土；漸層只定義一次，放在頁面上的 #clay-defs。 */
const CLAY={};let cdefs=null;
const hx=c=>{c=c.slice(1).toLowerCase();return c.length===3?c.split('').map(x=>x+x).join(''):c};
const mix=(h,t,k)=>'#'+[0,2,4].map(i=>{const a=parseInt(h.substr(i,2),16),b=parseInt(t.substr(i,2),16);return Math.round(a+(b-a)*k).toString(16).padStart(2,'0')}).join('');
function grad(c){
  const h=hx(c),id='cl'+h;
  if(!CLAY[id]&&typeof document!=='undefined'){
    if(!cdefs){const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('id','clay-defs');sv.setAttribute('aria-hidden','true');sv.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden');cdefs=document.createElementNS('http://www.w3.org/2000/svg','defs');sv.appendChild(cdefs);(document.body||document.documentElement).appendChild(sv)}
    const white=h==='ffffff',g=document.createElementNS('http://www.w3.org/2000/svg','radialGradient');
    g.setAttribute('id',id);g.setAttribute('cx','.4');g.setAttribute('cy','.34');g.setAttribute('r','.78');g.setAttribute('fx','.32');g.setAttribute('fy','.24');
    [[0,white?'ffffff':mix(h,'ffffff',.5)],[.5,'#'+h],[1,white?'#d6dfec':mix(h,'000000',.3)]].forEach(([o,col])=>{const st=document.createElementNS('http://www.w3.org/2000/svg','stop');st.setAttribute('offset',o);st.setAttribute('stop-color',col[0]==='#'?col:'#'+col);g.appendChild(st)});
    cdefs.appendChild(g);CLAY[id]=1}
  return `url(#${id})`;
}
const clay=s=>s.replace(/fill="(#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})"/g,(m,c)=>`fill="${grad(c)}"`);
// 皮克斯風格的頭（原創）：大眼睛（有顏色的瞳孔＋兩個亮點）、溫暖的皮膚光影、柔軟有亮澤的頭髮。座標：頭中心 (50,41)
const PXDEF=`<radialGradient id="pxSkin" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#FFEBDA"/><stop offset=".55" stop-color="#FFD7B8"/><stop offset=".85" stop-color="#F7BB98"/><stop offset="1" stop-color="#EFA582"/></radialGradient>
<radialGradient id="pxIris" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#3A2010"/><stop offset=".42" stop-color="#8A5226"/><stop offset=".78" stop-color="#B9773A"/><stop offset="1" stop-color="#5A3216"/></radialGradient>
<linearGradient id="pxSclera" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9DDEA"/><stop offset=".38" stop-color="#FFFFFF"/></linearGradient>
<radialGradient id="pxBlush"><stop offset="0" stop-color="#FF8FA3" stop-opacity=".75"/><stop offset="1" stop-color="#FF8FA3" stop-opacity="0"/></radialGradient>
<radialGradient id="pxShine" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<clipPath id="pxEyeL"><ellipse cx="40.5" cy="45.5" rx="6" ry="7"/></clipPath><clipPath id="pxEyeR"><ellipse cx="59.5" cy="45.5" rx="6" ry="7"/></clipPath>`;
let pxOK=false;
function pxDefs(){if(pxOK||typeof document==="undefined")return;grad("#ffffff");if(!cdefs)return;cdefs.insertAdjacentHTML("beforeend",PXDEF);pxOK=true}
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
/* 每個配件：slot、名稱、畫法（f = 前景；b = 身體後面） */
const ITEMS=[
 {id:'cap',slot:'head',n:'棒球帽',f:c=>`<path d="M46 74 Q48 26 100 26 Q152 26 154 74Z" fill="${c}"/><path d="M96 66 Q150 58 180 74 Q150 84 96 76Z" fill="${c}" opacity=".85"/><circle cx="100" cy="27" r="5" fill="#fff" opacity=".8"/>`},
 {id:'balloon',slot:'hand',n:'氣球',f:c=>`<path d="M162 182 Q170 140 176 104" stroke="#9AA3B2" stroke-width="2" fill="none"/><ellipse cx="178" cy="82" rx="20" ry="24" fill="${c}"/><ellipse cx="171" cy="73" rx="5" ry="8" fill="#fff" opacity=".45"/>`},
 {id:'rglass',slot:'face',n:'圓眼鏡',f:c=>`<circle cx="79" cy="102" r="17" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="4"/><circle cx="121" cy="102" r="17" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="4"/><path d="M96 100 Q100 96 104 100" stroke="${c}" stroke-width="4" fill="none"/>`},
 {id:'bowtie',slot:'neck',n:'領結',f:c=>`<path d="M100 154 L80 143 L80 165Z M100 154 L120 143 L120 165Z" fill="${c}"/><circle cx="100" cy="154" r="5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`},
 {id:'cape',slot:'back',n:'披風',b:c=>`<path d="M64 146 L38 232 Q100 246 162 232 L136 146Z" fill="${c}"/>`,f:c=>`<path d="M68 146 Q100 158 132 146" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`},
 {id:'bow',slot:'head',n:'蝴蝶結',f:c=>`<path d="M138 42 L164 26 L162 60Z M138 42 L112 26 L114 60Z" fill="${c}"/><circle cx="138" cy="43" r="7" fill="${c}" stroke="#fff" stroke-width="2"/>`},
 {id:'wand',slot:'hand',n:'魔法棒',f:c=>`<path d="M160 186 L182 140" stroke="#8B5A2B" stroke-width="5" stroke-linecap="round"/>${star(184,134,14,c)}<circle cx="178" cy="120" r="2" fill="#FFD166"/><circle cx="196" cy="130" r="2" fill="#FFD166"/>`},
 {id:'cheek',slot:'face',n:'星星貼紙',f:c=>`${star(60,121,8,c)}${star(140,121,8,c)}`},
 {id:'scarf',slot:'neck',n:'圍巾',f:c=>`<path d="M64 142 Q100 160 136 142 L136 156 Q100 172 64 156Z" fill="${c}"/><rect x="110" y="152" width="16" height="34" rx="4" fill="${c}"/><path d="M112 176 h12 M112 182 h12" stroke="#fff" stroke-width="2" opacity=".7"/>`},
 {id:'crown',slot:'head',n:'皇冠',f:c=>`<polygon points="58,64 66,26 84,50 100,18 116,50 134,26 142,64" fill="#F7C948" stroke="#B08A16" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="48" r="6" fill="${c}"/><circle cx="78" cy="54" r="4.5" fill="${c}"/><circle cx="122" cy="54" r="4.5" fill="${c}"/>`},
 {id:'wings',slot:'back',n:'小翅膀',b:c=>`<path d="M66 160 Q20 120 14 170 Q24 206 70 190Z" fill="#fff" stroke="${c}" stroke-width="4"/><path d="M134 160 Q180 120 186 170 Q176 206 130 190Z" fill="#fff" stroke="${c}" stroke-width="4"/><path d="M30 168 Q46 172 60 180 M170 168 Q154 172 140 180" stroke="${c}" stroke-width="3" fill="none"/>`},
 {id:'lolly',slot:'hand',n:'棒棒糖',f:c=>`<path d="M160 186 L172 142" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M160 186 L172 142" stroke="#D8DEE8" stroke-width="5" stroke-linecap="round" opacity=".5"/><circle cx="175" cy="128" r="17" fill="${c}"/><path d="M175 128 m-9 0 a9 9 0 1 1 9 9 a6 6 0 1 1 -6 -6 a3 3 0 1 1 3 3" stroke="#fff" stroke-width="2.5" fill="none"/>`},
 {id:'sung',slot:'face',n:'墨鏡',f:c=>`<rect x="60" y="89" width="37" height="25" rx="9" fill="#1B1B2F" stroke="${c}" stroke-width="3"/><rect x="103" y="89" width="37" height="25" rx="9" fill="#1B1B2F" stroke="${c}" stroke-width="3"/><path d="M97 98 h6" stroke="${c}" stroke-width="3"/><path d="M66 95 l9 0" stroke="#fff" stroke-width="2" opacity=".5"/>`},
 {id:'medal',slot:'neck',n:'獎牌',f:c=>`<path d="M84 146 L98 172 M116 146 L102 172" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="178" r="11" fill="#F7C948" stroke="#B08A16" stroke-width="2.5"/>${star(100,178,6,'#fff')}`},
 {id:'beanie',slot:'head',n:'毛線帽',f:c=>`<path d="M44 78 Q46 22 100 22 Q154 22 156 78Z" fill="${c}"/><rect x="42" y="66" width="116" height="16" rx="8" fill="${c}" stroke="#fff" stroke-width="2" stroke-opacity=".6"/><circle cx="100" cy="20" r="11" fill="#fff"/>`},
 {id:'flag',slot:'hand',n:'小旗子',f:c=>`<path d="M164 190 L164 106" stroke="#8B5A2B" stroke-width="4" stroke-linecap="round"/><path d="M164 108 L198 120 L164 134Z" fill="${c}"/>`},
 {id:'bag',slot:'back',n:'書包',b:c=>`<rect x="48" y="146" width="104" height="66" rx="18" fill="${c}"/>`,f:c=>`<path d="M74 146 L74 196 M126 146 L126 196" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`},
 {id:'hglass',slot:'face',n:'愛心眼鏡',f:c=>`${heart(79,103,13,c)}${heart(121,103,13,c)}<path d="M94 100 h12" stroke="${c}" stroke-width="3"/>`},
 {id:'neckl',slot:'neck',n:'項鍊',f:c=>`<path d="M72 146 Q100 168 128 146" stroke="#E6C36A" stroke-width="2.5" fill="none"/>${[78,86,94,106,114,122].map((x,i)=>`<circle cx="${x}" cy="${148+[2,6,8,8,6,2][i]}" r="3" fill="#fff" stroke="#E6C36A"/>`).join('')}${heart(100,164,6,c)}`},
 {id:'bunny',slot:'head',n:'兔耳髮箍',f:c=>`<ellipse cx="76" cy="16" rx="11" ry="30" fill="#fff" stroke="${c}" stroke-width="3" transform="rotate(-12 76 16)"/><ellipse cx="124" cy="16" rx="11" ry="30" fill="#fff" stroke="${c}" stroke-width="3" transform="rotate(12 124 16)"/><ellipse cx="76" cy="18" rx="5" ry="20" fill="${c}" opacity=".45" transform="rotate(-12 76 18)"/><ellipse cx="124" cy="18" rx="5" ry="20" fill="${c}" opacity=".45" transform="rotate(12 124 18)"/><path d="M50 64 Q100 30 150 64" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`},
 {id:'sword',slot:'hand',n:'小寶劍',f:c=>`<polygon points="166,168 186,112 192,114 174,170" fill="#E3E8F0" stroke="#9AA3B2" stroke-width="2"/><path d="M158 166 L182 176" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M168 172 L162 188" stroke="#8B5A2B" stroke-width="6" stroke-linecap="round"/>`},
 {id:'wreath',slot:'head',n:'花圈',f:c=>[[56,62],[66,46],[82,36],[100,32],[118,36],[134,46],[144,62]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="9" fill="${i%2?'#fff':c}"/><circle cx="${x}" cy="${y}" r="3" fill="#FFD166"/>`).join('')},
 {id:'wizard',slot:'head',n:'魔法帽',f:c=>`<path d="M60 66 L104 -12 L140 66Z" fill="${c}"/><ellipse cx="100" cy="66" rx="54" ry="10" fill="${c}"/>${star(100,36,9,'#FFD166')}${star(116,8,5,'#FFD166')}`},
 {id:'hband',slot:'head',n:'星星髮帶',f:c=>`<path d="M46 70 Q100 18 154 70" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>${star(100,34,13,'#FFD166')}`},
];
const SLOTS=[['head','頭上'],['face','臉上'],['neck','脖子'],['back','背後'],['hand','手上']];
const TOTAL=ITEMS.length*COLORS.length;   // 120
const item=i=>{const b=ITEMS[i%ITEMS.length],k=(Math.floor(i/ITEMS.length)+i%ITEMS.length)%COLORS.length;return {i,base:b,slot:b.slot,color:COLORS[k][1],name:COLORS[k][0]+'色'+b.n}};
/* ---------- 服裝（男生、女生各 12 套，原創） ----------
   t 身體：tee 上衣／dress 洋裝／gown 長禮服／robe 長袍／tutu 芭蕾舞裙／tail 人魚尾巴
   c 衣服顏色、ol 白衣服的描邊、sl 袖子（l 長袖／s 短袖／n 無袖）、sc 袖子顏色
   b 下身（shorts 短褲／pants 長褲／skirt 裙子）、bc 下身顏色、lc 腿（褲襪）顏色、sh 鞋子顏色、boot 靴子
   d 衣服上的圖案（畫在身體上）、bk 身體後面（尾巴、翅膀、披風） */
/* 長禮服分層：在 gown 裙子上畫一段橫條（y1→y2） */
const gx=y=>72-(y-176)*0.5;   // 裙子左邊的 x（右邊對稱）
const band=(y1,y2,c)=>{y1=Math.max(176,y1);return `<path d="M${gx(y1)} ${y1} L${200-gx(y1)} ${y1} L${200-gx(y2)} ${y2} Q100 ${y2+8} ${gx(y2)} ${y2}Z" fill="${c}"/>`};
const flower=(x,y,r,c)=>[0,72,144,216,288].map(a=>`<circle cx="${(x+Math.cos(a*Math.PI/180)*r*.6).toFixed(1)}" cy="${(y+Math.sin(a*Math.PI/180)*r*.6).toFixed(1)}" r="${(r*.5).toFixed(1)}" fill="${c}"/>`).join('')+`<circle cx="${x}" cy="${y}" r="${(r*.35).toFixed(1)}" fill="#FFD166"/>`;
const sflake=(x,y,r)=>`<path d="M${x-r} ${y} h${2*r} M${x} ${y-r} v${2*r} M${x-r*.7} ${y-r*.7} l${r*1.4} ${r*1.4} M${x+r*.7} ${y-r*.7} l${-r*1.4} ${r*1.4}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
const cape=c=>`<path d="M70 146 L46 228 Q100 242 154 228 L130 146Z" fill="${c}"/>`;
const belt=c=>`<rect x="66" y="188" width="68" height="7" fill="${c}"/>`;
const FITS={
/* 男生：英雄系列（都是原創，不畫成任何現有的英雄） */
boy:[
 {n:'見習英雄',t:'tee',c:'#5AA9F0',b:'shorts',bc:'#3B5A8C',d:()=>`<path d="M90 142 L100 154 L110 142" fill="#fff" opacity=".7"/>${star(100,172,10,'#FFD166')}`},
 {n:'閃電英雄',t:'tee',c:'#5B4BD6',b:'pants',bc:'#5B4BD6',boot:1,sh:'#E63946',bk:()=>cape('#E63946'),d:()=>`<circle cx="100" cy="166" r="13" fill="#FFD166"/><path d="M103 155 L93 168 L100 168 L96 178 L107 164 L100 164Z" fill="#E63946"/>${belt('#FFD166')}`},
 {n:'火焰英雄',t:'tee',c:'#E8552A',b:'pants',bc:'#B83E1A',boot:1,sh:'#FFB703',bk:()=>cape('#FFB703'),d:()=>`<path d="M100 152 Q90 164 94 174 Q96 166 100 168 Q98 176 104 180 Q114 172 108 160 Q106 168 102 166 Q106 158 100 152Z" fill="#FFD166"/>${belt('#FFB703')}<path d="M78 222 q5 -8 10 0 q5 -8 10 0 M102 222 q5 -8 10 0 q5 -8 10 0" stroke="#FFB703" stroke-width="3" fill="none"/>`},
 {n:'冰霜英雄',t:'tee',c:'#BFE6FF',b:'pants',bc:'#7CC4F0',boot:1,sh:'#E8F6FF',bk:()=>cape('#3D8FD1'),d:()=>`<circle cx="100" cy="166" r="13" fill="#3D8FD1"/>${sflake(100,166,8)}${belt('#E3E8F0')}`},
 {n:'星際英雄',t:'tee',c:'#1D2B53',b:'pants',bc:'#1D2B53',boot:1,sh:'#C3CCD8',d:()=>`<path d="M100 154 L112 174 L88 174Z" fill="#3EE6FF"/><path d="M72 150 L86 190 M128 150 L114 190" stroke="#3EE6FF" stroke-width="3"/>${belt('#C3CCD8')}<path d="M80 212 h18 M102 212 h18" stroke="#3EE6FF" stroke-width="3"/>`},
 {n:'綠葉英雄',t:'tee',c:'#2E9E5B',b:'pants',bc:'#1F7A45',boot:1,sh:'#7A4A26',bk:()=>cape('#A3D977'),d:()=>`<path d="M100 154 Q116 160 108 178 Q100 182 94 176 Q88 160 100 154Z" fill="#A3D977"/><path d="M100 158 Q102 168 99 178" stroke="#1F7A45" stroke-width="2" fill="none"/>${belt('#7A4A26')}`},
 {n:'勇者盔甲',t:'tee',c:'#C3CCD8',sc:'#8A96A6',b:'pants',bc:'#5C6370',boot:1,sh:'#7A4A26',bk:()=>cape('#3D5A80'),d:()=>`<path d="M100 144 V192" stroke="#8A96A6" stroke-width="2"/><path d="M86 156 L114 156 L114 172 Q114 184 100 190 Q86 184 86 172Z" fill="#3D5A80" stroke="#F5C542" stroke-width="2.5"/>${star(100,171,7,'#F5C542')}${belt('#7A4A26')}`},
 {n:'忍者英雄',t:'tee',c:'#2B2D42',b:'pants',bc:'#2B2D42',sh:'#1B1B2F',d:()=>`<path d="M82 143 L112 186 M118 143 L98 170" stroke="#4A4E69" stroke-width="3"/><rect x="66" y="184" width="68" height="8" fill="#E63946"/><path d="M128 190 L136 206 M132 190 L142 202" stroke="#E63946" stroke-width="4" stroke-linecap="round"/><path d="M80 214 h18 M80 220 h18 M102 214 h18 M102 220 h18" stroke="#4A4E69" stroke-width="2"/>`},
 {n:'太空英雄',t:'tee',c:'#F1F3F7',ol:1,b:'pants',bc:'#F1F3F7',boot:1,sh:'#9AA3B2',d:()=>`<rect x="84" y="154" width="32" height="20" rx="5" fill="#3D5A80"/><circle cx="92" cy="164" r="3" fill="#FF6B6B"/><circle cx="100" cy="164" r="3" fill="#FFD166"/><circle cx="108" cy="164" r="3" fill="#6BCB77"/><rect x="66" y="190" width="68" height="7" fill="#9AA3B2"/>${star(76,150,5,'#3D5A80')}`},
 {n:'救火英雄',t:'tee',c:'#E8552A',b:'pants',bc:'#E8552A',boot:1,sh:'#2B2D42',d:()=>`<rect x="66" y="176" width="68" height="7" fill="#F7D046"/><rect x="66" y="178.5" width="68" height="2" fill="#E3E8F0"/><path d="M100 144 V200" stroke="#B83E1A" stroke-width="2"/><rect x="78" y="214" width="20" height="5" fill="#F7D046"/><rect x="102" y="214" width="20" height="5" fill="#F7D046"/>`},
 {n:'黃金英雄',t:'tee',c:'#F5C542',sc:'#E0A82E',b:'pants',bc:'#C98E1C',boot:1,sh:'#8C5A12',bk:()=>cape('#FFFFFF'),d:()=>`<path d="M84 150 L116 150 L110 184 L90 184Z" fill="#E0A82E"/><path d="M100 158 L108 168 L100 178 L92 168Z" fill="#E63946"/><path d="M98 162 l3 0 l-4 6" stroke="#fff" stroke-width="1.5" fill="none"/>${belt('#8C5A12')}`},
 {n:'彩虹英雄',t:'tee',c:'#FFFFFF',ol:1,b:'pants',bc:'#3B5A8C',boot:1,sh:'#3B5A8C',bk:()=>cape('#3B82F6'),d:()=>`<path d="M74 168 L100 152 L126 168" stroke="#F0506E" stroke-width="5" fill="none"/><path d="M74 176 L100 160 L126 176" stroke="#F5B700" stroke-width="5" fill="none"/><path d="M74 184 L100 168 L126 184" stroke="#22B573" stroke-width="5" fill="none"/><path d="M74 192 L100 176 L126 192" stroke="#3B82F6" stroke-width="5" fill="none"/>`},
],
/* 女生：公主系列（都是原創，不畫成任何現有的公主） */
girl:[
 {n:'小公主洋裝',t:'dress',c:'#FF8FB1',d:()=>`<path d="M60 196 Q100 206 140 196" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/><path d="M100 176 L88 170 L88 182Z M100 176 L112 170 L112 182Z" fill="#fff"/><circle cx="100" cy="176" r="3" fill="#fff"/>`},
 {n:'玫瑰花園公主',t:'gown',c:'#F7A1C4',sl:'s',sc:'#FFD1E0',sh:'#F5C542',d:()=>`<path d="M80 146 L100 172 L120 146" fill="#FFD1E0"/>${heart(100,166,6,'#F5C542')}${flower(68,214,9,'#E63973')}${flower(100,226,9,'#E63973')}${flower(132,214,9,'#E63973')}${flower(84,196,7,'#FF6FA0')}${flower(116,196,7,'#FF6FA0')}`},
 {n:'星光公主',t:'gown',c:'#4A3F8C',sl:'s',sc:'#7E6FD6',sh:'#FFD166',d:()=>`<path d="M80 146 L100 168 L120 146" fill="#7E6FD6"/>${star(100,160,6,'#FFD166')}${star(70,214,6,'#FFD166')}${star(96,202,5,'#FFD166')}${star(124,220,6,'#FFD166')}${star(112,190,4,'#FFD166')}${star(82,230,4,'#FFD166')}<path d="M72 178 Q100 186 128 178" stroke="#FFD166" stroke-width="3" fill="none"/>`},
 {n:'雪花公主',t:'gown',c:'#9ED8F5',sl:'s',sc:'#D6F0FF',sh:'#E0F4FF',d:()=>`<path d="M80 146 L100 170 L120 146" fill="#D6F0FF"/>${sflake(100,160,5)}${sflake(72,214,7)}${sflake(100,200,6)}${sflake(126,222,7)}${sflake(86,230,4)}${band(222,232,'#D6F0FF')}`},
 {n:'珍珠海洋公主',t:'tail',c:'#FFFFFF',sl:'n',bc:'#FF8FA3',d:()=>`<path d="M76 144 Q100 136 124 144 L126 190 Q100 196 74 190Z" fill="#FFFFFF" stroke="#D8DEE8" stroke-width="2"/>${[80,88,96,104,112,120].map((x,i)=>`<circle cx="${x}" cy="${150+[2,5,7,7,5,2][i]}" r="3.2" fill="#FFF7FB" stroke="#E7C6D3"/>`).join('')}${[[88,204],[104,204],[96,216],[112,216],[100,228]].map(([x,y])=>`<path d="M${x-6} ${y} q6 6 12 0" stroke="#E0607A" stroke-width="2" fill="none"/>`).join('')}<circle cx="100" cy="176" r="5" fill="#8FD3F4"/>`},
 {n:'花仙子公主',t:'dress',c:'#7BD389',sl:'n',sh:'#4CAF50',bk:()=>`<path d="M74 158 Q24 116 20 162 Q28 194 72 184Z" fill="#CDEFFF" fill-opacity=".85" stroke="#8FD3F4" stroke-width="2.5"/><path d="M126 158 Q176 116 180 162 Q172 194 128 184Z" fill="#CDEFFF" fill-opacity=".85" stroke="#8FD3F4" stroke-width="2.5"/>`,d:()=>`<path d="M54 208 L62 220 L72 210 L82 222 L92 212 L100 224 L108 212 L118 222 L128 210 L138 220 L146 208 Q100 218 54 208Z" fill="#B8EBC0"/>${flower(100,158,7,'#FF8FB1')}`},
 {n:'芭蕾公主',t:'tutu',c:'#FFB6D3',sl:'n',lc:'#FFE4EC',sh:'#FF8FB1',d:()=>`<path d="M84 228 L80 236 M116 228 L120 236" stroke="#FF8FB1" stroke-width="2"/>${heart(100,160,5,'#fff')}${star(100,180,4,'#FFD166')}`},
 {n:'甜點公主',t:'gown',c:'#FFC2D4',sl:'s',sc:'#FFFFFF',sh:'#B5651D',d:()=>`${band(196,208,'#FFFFFF')}${band(220,232,'#9EE3D4')}${[64,80,96,112,128].map(x=>`<circle cx="${x+4}" cy="202" r="3" fill="#FF6FA0"/>`).join('')}<path d="M92 160 L108 160 L106 172 L94 172Z" fill="#E9A06B"/><path d="M90 160 Q92 150 100 152 Q108 150 110 160Z" fill="#FF8FB1"/><circle cx="100" cy="149" r="2.5" fill="#E63946"/>`},
 {n:'彩虹公主',t:'gown',c:'#F0506E',sl:'s',sc:'#FFFFFF',sh:'#8B5CF6',d:()=>`${band(186,196,'#FF9F1C')}${band(196,206,'#F5D300')}${band(206,216,'#22B573')}${band(216,226,'#3B82F6')}${band(226,236,'#8B5CF6')}<path d="M80 146 L100 168 L120 146" fill="#FFFFFF"/>${heart(100,162,5,'#F0506E')}`},
 {n:'月亮公主',t:'gown',c:'#B9A3F0',sl:'s',sc:'#E3D9FF',sh:'#E3D9FF',d:()=>`<path d="M80 146 L100 168 L120 146" fill="#E3D9FF"/><path d="M104 152 A9 9 0 1 0 104 170 A7 7 0 1 1 104 152Z" fill="#FFE08A"/>${star(72,214,4,'#fff')}${star(124,206,5,'#fff')}${star(98,224,4,'#fff')}${star(86,196,3,'#fff')}${band(224,234,'#8F78D9')}`},
 {n:'太陽公主',t:'gown',c:'#FFB347',sl:'s',sc:'#FFE29A',sh:'#E07A00',d:()=>`<path d="M80 146 L100 168 L120 146" fill="#FFE29A"/><circle cx="100" cy="160" r="6" fill="#FF7A00"/>${[0,45,90,135,180,225,270,315].map(a=>`<path d="M${(100+Math.cos(a*Math.PI/180)*8).toFixed(1)} ${(160+Math.sin(a*Math.PI/180)*8).toFixed(1)} L${(100+Math.cos(a*Math.PI/180)*12).toFixed(1)} ${(160+Math.sin(a*Math.PI/180)*12).toFixed(1)}" stroke="#FF7A00" stroke-width="2"/>`).join('')}${band(204,214,'#FFE29A')}${band(224,234,'#FF7A00')}`},
 {n:'櫻花公主',t:'gown',c:'#FFF0F5',ol:1,sl:'s',sc:'#FFD6E4',sh:'#FF8FB1',d:()=>`<path d="M76 144 Q100 136 124 144 L128 176 L154 228 Q100 242 46 228 L72 176Z" fill="none" stroke="#F3C6D6" stroke-width="2"/><path d="M80 146 L100 168 L120 146" fill="#FFD6E4"/>${flower(100,160,7,'#FF8FB1')}${flower(70,212,8,'#FFB7CF')}${flower(104,204,7,'#FF8FB1')}${flower(128,222,8,'#FFB7CF')}${flower(90,228,6,'#FF8FB1')}<path d="M72 178 Q100 186 128 178" stroke="#FF8FB1" stroke-width="3" fill="none"/>`},
]};
const fitList=kind=>FITS[kind==='girl'?'girl':'boy'];
const FIT_N=12,fitOpen=got=>Math.min(FIT_N,1+Math.floor((got||0)/4));   // 一開始 1 套，之後每拿到 4 個配件多 1 套
/* 角色本體 */
function body(kind,fi){
  const girl=kind==='girl',L=fitList(kind),F=L[fi>0&&fi<L.length?fi:0],hair=girl?'#5B3423':'#4A2E1F';
  const c=F.c,sc=F.sc||c,lc=F.lc||SKIN,sh=F.sh||'#3B3B4F',sl=F.sl||'l',ol=F.ol?` stroke="#D8DEE8" stroke-width="2"`:'';
  const legY=F.t==='tee'?200:204;let s='';
  if(F.bk)s+=F.bk();
  // 腳、鞋子
  if(F.t!=='tail'){
    s+=`<rect x="80" y="${legY}" width="16" height="${230-legY}" rx="7" fill="${lc}"/><rect x="104" y="${legY}" width="16" height="${230-legY}" rx="7" fill="${lc}"/>`;
    if(F.b==='pants')s+=`<rect x="70" y="186" width="60" height="22" rx="8" fill="${F.bc}"${ol}/><rect x="78" y="196" width="20" height="34" rx="7" fill="${F.bc}"${ol}/><rect x="102" y="196" width="20" height="34" rx="7" fill="${F.bc}"${ol}/>`;
    if(F.boot)s+=`<rect x="77" y="216" width="22" height="18" rx="6" fill="${sh}"/><rect x="101" y="216" width="22" height="18" rx="6" fill="${sh}"/>`;
    s+=`<ellipse cx="86" cy="236" rx="14" ry="7" fill="${sh}"${sh==='#FFFFFF'||sh==='#E0F4FF'?' stroke="#D8DEE8" stroke-width="2"':''}/><ellipse cx="114" cy="236" rx="14" ry="7" fill="${sh}"${sh==='#FFFFFF'||sh==='#E0F4FF'?' stroke="#D8DEE8" stroke-width="2"':''}/>`;
    if(F.b==='shorts')s+=`<rect x="70" y="190" width="60" height="22" rx="8" fill="${F.bc}"${F.bc==='#FFFFFF'?' stroke="#D8DEE8" stroke-width="2"':''}/>`;
    if(F.b==='skirt')s+=`<path d="M68 188 L132 188 L144 216 Q100 226 56 216Z" fill="${F.bc}"/>`;
  }
  // 身體
  if(F.t==='tee')s+=`<rect x="66" y="142" width="68" height="58" rx="20" fill="${c}"${ol}/>`;
  else if(F.t==='dress')s+=`<path d="M74 144 Q100 136 126 144 L148 212 Q100 224 52 212Z" fill="${c}"/>`;
  else if(F.t==='gown')s+=`<path d="M76 144 Q100 136 124 144 L128 176 L154 228 Q100 242 46 228 L72 176Z" fill="${c}"/>`;
  else if(F.t==='robe')s+=`<path d="M70 144 Q100 134 130 144 L146 230 Q100 240 54 230Z" fill="${c}"/>`;
  else if(F.t==='tutu')s+=`<path d="M76 144 Q100 136 124 144 L128 196 Q100 202 72 196Z" fill="${c}"/><ellipse cx="100" cy="200" rx="50" ry="12" fill="#FFD6E7"/><ellipse cx="100" cy="196" rx="44" ry="10" fill="${c}"/><path d="M58 204 Q100 214 142 204" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`;
  else if(F.t==='tail')s+=`<path d="M74 184 Q70 210 92 226 L86 240 Q100 232 114 240 L108 226 Q130 210 126 184Z" fill="${F.bc}"/><path d="M86 238 Q74 248 64 242 Q78 236 92 228Z M114 238 Q126 248 136 242 Q122 236 108 228Z" fill="${F.bc}"/><path d="M76 144 Q100 136 124 144 L126 190 Q100 196 74 190Z" fill="${c}"/>`;
  if(F.d)s+=F.d();
  // 手臂（長袖整條是衣服顏色；短袖、無袖露出手臂）
  const armL='M70 152 Q50 166 46 184',armR='M130 152 Q150 166 156 180';
  const light=/^#(F|E)/i.test(sc);   // 白色、很淺的袖子加邊線，才看得到手臂
  if(sl==='l'&&light)s+=`<path d="${armL}" stroke="#C9D1DC" stroke-width="19" stroke-linecap="round" fill="none"/><path d="${armR}" stroke="#C9D1DC" stroke-width="19" stroke-linecap="round" fill="none"/>`;
  s+=`<path d="${armL}" stroke="${sl==='l'?sc:SKIN}" stroke-width="15" stroke-linecap="round" fill="none"/><path d="${armR}" stroke="${sl==='l'?sc:SKIN}" stroke-width="15" stroke-linecap="round" fill="none"/>`;
  if(sl==='s'){const SL='M70 152 Q63 158 59 164',SR='M130 152 Q137 158 141 164';
    if(light)s+=`<path d="${SL}" stroke="#C9D1DC" stroke-width="21" stroke-linecap="round" fill="none"/><path d="${SR}" stroke="#C9D1DC" stroke-width="21" stroke-linecap="round" fill="none"/>`;
    s+=`<path d="${SL}" stroke="${sc}" stroke-width="17" stroke-linecap="round" fill="none"/><path d="${SR}" stroke="${sc}" stroke-width="17" stroke-linecap="round" fill="none"/>`}
  if(F.t==='gown'&&sl==='s')s+=`<circle cx="68" cy="152" r="10" fill="${sc}"/><circle cx="132" cy="152" r="10" fill="${sc}"/>`;
  s+=`<circle cx="45" cy="186" r="9" fill="${SKIN}"/>`;
  // 頭（皮克斯風格，和三上英語同一套畫法；原座標 ×2.24 對齊這裡的頭）
  const P=pxHead(girl,hair,{});
  const pigs=girl?`<circle cx="22.5" cy="47" r="8.4" fill="${hair}"/><circle cx="77.5" cy="47" r="8.4" fill="${hair}"/><path d="M18.5 43 Q21 40.5 24.5 41.5 M75.5 41.5 Q79 40.5 81.5 43" stroke="#fff" stroke-width="1.3" fill="none" opacity=".35" stroke-linecap="round"/><path d="M27 35 Q22 29.5 20.5 34 Q20 38.5 27 36.5Z M27 35 Q32 29.5 33.5 34 Q34 38.5 27 36.5Z M73 35 Q68 29.5 66.5 34 Q66 38.5 73 36.5Z M73 35 Q78 29.5 79.5 34 Q80 38.5 73 36.5Z" fill="#FF6B9A"/><circle cx="27" cy="35.6" r="1.6" fill="#FF6B9A"/><circle cx="73" cy="35.6" r="1.6" fill="#FF6B9A"/>`:'';
  s+=`<g transform="translate(-12 0.4) scale(2.24)">${pigs}${P.head}${P.face}${P.fringe}</g>`;
  return s;
}
/* wear = {head:i, face:i, neck:i, back:i, hand:i, fit:服裝編號}（i 為配件編號；fit 依男生／女生各自的服裝表） */
function svg(kind,wear,cls){
  wear=wear||{};const on=SLOTS.map(([k])=>wear[k]).filter(x=>x!=null).map(item);
  let s='';on.filter(o=>o.base.b).forEach(o=>s+=o.base.b(o.color));
  s+=body(kind||'boy',wear.fit|0);
  ['face','head','neck','back'].forEach(sl=>on.filter(o=>o.slot===sl&&o.base.f).forEach(o=>s+=o.base.f(o.color)));
  on.filter(o=>o.slot==='hand').forEach(o=>s+=o.base.f(o.color));
  s+=`<circle cx="158" cy="184" r="9" fill="${SKIN}"/>`;   // 右手蓋在拿著的東西上
  const sh=`<ellipse cx="100" cy="240" rx="52" ry="8" fill="#000" opacity=".14"/>`;   // 腳下的影子
  return `<svg class="${cls||'av'}" viewBox="0 -16 200 262" role="img" aria-label="我的角色">${sh}${clay(s)}</svg>`;
}
window.MQ_AV={svg,item,ITEMS,SLOTS,TOTAL,COLORS,clay,FITS,fitList,fitOpen,FIT_N};
})();
