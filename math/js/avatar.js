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
/* 每個配件：slot、名稱、畫法（f = 前景；b = 身體後面） */
const ITEMS=[
 {id:'cap',slot:'head',n:'棒球帽',f:c=>`<path d="M46 74 Q48 26 100 26 Q152 26 154 74Z" fill="${c}"/><path d="M96 66 Q150 58 180 74 Q150 84 96 76Z" fill="${c}" opacity=".85"/><circle cx="100" cy="27" r="5" fill="#fff" opacity=".8"/>`},
 {id:'balloon',slot:'hand',n:'氣球',f:c=>`<path d="M162 182 Q170 140 176 104" stroke="#9AA3B2" stroke-width="2" fill="none"/><ellipse cx="178" cy="82" rx="20" ry="24" fill="${c}"/><ellipse cx="171" cy="73" rx="5" ry="8" fill="#fff" opacity=".45"/>`},
 {id:'rglass',slot:'face',n:'圓眼鏡',f:c=>`<circle cx="80" cy="97" r="15" fill="#fff" fill-opacity=".25" stroke="${c}" stroke-width="4"/><circle cx="120" cy="97" r="15" fill="#fff" fill-opacity=".25" stroke="${c}" stroke-width="4"/><path d="M95 96 Q100 92 105 96" stroke="${c}" stroke-width="4" fill="none"/>`},
 {id:'bowtie',slot:'neck',n:'領結',f:c=>`<path d="M100 154 L80 143 L80 165Z M100 154 L120 143 L120 165Z" fill="${c}"/><circle cx="100" cy="154" r="5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`},
 {id:'cape',slot:'back',n:'披風',b:c=>`<path d="M64 146 L38 232 Q100 246 162 232 L136 146Z" fill="${c}"/>`,f:c=>`<path d="M68 146 Q100 158 132 146" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`},
 {id:'bow',slot:'head',n:'蝴蝶結',f:c=>`<path d="M138 42 L164 26 L162 60Z M138 42 L112 26 L114 60Z" fill="${c}"/><circle cx="138" cy="43" r="7" fill="${c}" stroke="#fff" stroke-width="2"/>`},
 {id:'wand',slot:'hand',n:'魔法棒',f:c=>`<path d="M160 186 L182 140" stroke="#8B5A2B" stroke-width="5" stroke-linecap="round"/>${star(184,134,14,c)}<circle cx="178" cy="120" r="2" fill="#FFD166"/><circle cx="196" cy="130" r="2" fill="#FFD166"/>`},
 {id:'cheek',slot:'face',n:'星星貼紙',f:c=>`${star(64,113,9,c)}${star(136,113,9,c)}`},
 {id:'scarf',slot:'neck',n:'圍巾',f:c=>`<path d="M64 142 Q100 160 136 142 L136 156 Q100 172 64 156Z" fill="${c}"/><rect x="110" y="152" width="16" height="34" rx="4" fill="${c}"/><path d="M112 176 h12 M112 182 h12" stroke="#fff" stroke-width="2" opacity=".7"/>`},
 {id:'crown',slot:'head',n:'皇冠',f:c=>`<polygon points="58,64 66,26 84,50 100,18 116,50 134,26 142,64" fill="#F7C948" stroke="#B08A16" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="48" r="6" fill="${c}"/><circle cx="78" cy="54" r="4.5" fill="${c}"/><circle cx="122" cy="54" r="4.5" fill="${c}"/>`},
 {id:'wings',slot:'back',n:'小翅膀',b:c=>`<path d="M66 160 Q20 120 14 170 Q24 206 70 190Z" fill="#fff" stroke="${c}" stroke-width="4"/><path d="M134 160 Q180 120 186 170 Q176 206 130 190Z" fill="#fff" stroke="${c}" stroke-width="4"/><path d="M30 168 Q46 172 60 180 M170 168 Q154 172 140 180" stroke="${c}" stroke-width="3" fill="none"/>`},
 {id:'lolly',slot:'hand',n:'棒棒糖',f:c=>`<path d="M160 186 L172 142" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M160 186 L172 142" stroke="#D8DEE8" stroke-width="5" stroke-linecap="round" opacity=".5"/><circle cx="175" cy="128" r="17" fill="${c}"/><path d="M175 128 m-9 0 a9 9 0 1 1 9 9 a6 6 0 1 1 -6 -6 a3 3 0 1 1 3 3" stroke="#fff" stroke-width="2.5" fill="none"/>`},
 {id:'sung',slot:'face',n:'墨鏡',f:c=>`<rect x="62" y="86" width="34" height="22" rx="8" fill="#1B1B2F" stroke="${c}" stroke-width="3"/><rect x="104" y="86" width="34" height="22" rx="8" fill="#1B1B2F" stroke="${c}" stroke-width="3"/><path d="M96 94 h8" stroke="${c}" stroke-width="3"/><path d="M68 92 l8 0" stroke="#fff" stroke-width="2" opacity=".5"/>`},
 {id:'medal',slot:'neck',n:'獎牌',f:c=>`<path d="M84 146 L98 172 M116 146 L102 172" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="178" r="11" fill="#F7C948" stroke="#B08A16" stroke-width="2.5"/>${star(100,178,6,'#fff')}`},
 {id:'beanie',slot:'head',n:'毛線帽',f:c=>`<path d="M44 78 Q46 22 100 22 Q154 22 156 78Z" fill="${c}"/><rect x="42" y="66" width="116" height="16" rx="8" fill="${c}" stroke="#fff" stroke-width="2" stroke-opacity=".6"/><circle cx="100" cy="20" r="11" fill="#fff"/>`},
 {id:'flag',slot:'hand',n:'小旗子',f:c=>`<path d="M164 190 L164 106" stroke="#8B5A2B" stroke-width="4" stroke-linecap="round"/><path d="M164 108 L198 120 L164 134Z" fill="${c}"/>`},
 {id:'bag',slot:'back',n:'書包',b:c=>`<rect x="48" y="146" width="104" height="66" rx="18" fill="${c}"/>`,f:c=>`<path d="M74 146 L74 196 M126 146 L126 196" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`},
 {id:'hglass',slot:'face',n:'愛心眼鏡',f:c=>`${heart(80,98,11,c)}${heart(120,98,11,c)}<path d="M94 96 h12" stroke="${c}" stroke-width="3"/>`},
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
/* 角色本體 */
function body(kind){
  const girl=kind==='girl',shirt=girl?'#FF8FB1':'#5AA9F0',pants=girl?'#FF8FB1':'#3B5A8C',hair=girl?'#5B3423':'#4A2E1F';
  let s='';
  // 腳
  s+=`<rect x="80" y="${girl?204:200}" width="16" height="30" rx="7" fill="${SKIN}"/><rect x="104" y="${girl?204:200}" width="16" height="30" rx="7" fill="${SKIN}"/>`;
  s+=`<ellipse cx="86" cy="236" rx="14" ry="7" fill="#3B3B4F"/><ellipse cx="114" cy="236" rx="14" ry="7" fill="#3B3B4F"/>`;
  if(!girl)s+=`<rect x="70" y="190" width="60" height="22" rx="8" fill="${pants}"/>`;
  // 身體
  s+=girl?`<path d="M74 144 Q100 136 126 144 L148 212 Q100 224 52 212Z" fill="${shirt}"/><path d="M60 196 Q100 206 140 196" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>`
         :`<rect x="66" y="142" width="68" height="58" rx="20" fill="${shirt}"/><path d="M90 142 L100 156 L110 142" fill="#fff" opacity=".7"/>`;
  // 手臂
  s+=`<path d="M70 152 Q50 166 46 184" stroke="${shirt}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="45" cy="186" r="9" fill="${SKIN}"/>`;
  s+=`<path d="M130 152 Q150 166 156 180" stroke="${shirt}" stroke-width="15" stroke-linecap="round" fill="none"/>`;
  // 女生的辮子在頭後面
  if(girl)s+=`<circle cx="40" cy="98" r="19" fill="${hair}"/><circle cx="160" cy="98" r="19" fill="${hair}"/><circle cx="54" cy="84" r="6" fill="#FF6B9A"/><circle cx="146" cy="84" r="6" fill="#FF6B9A"/>`;
  // 頭
  s+=`<circle cx="100" cy="90" r="56" fill="${SKIN}"/><ellipse cx="44" cy="96" rx="8" ry="11" fill="${SKIN}"/><ellipse cx="156" cy="96" rx="8" ry="11" fill="${SKIN}"/>`;
  // 頭髮
  s+=girl?`<path d="M42 96 Q38 30 100 30 Q162 30 158 96 Q150 64 130 56 Q112 72 86 62 Q66 66 52 80 Q46 88 42 96Z" fill="${hair}"/>`
         :`<path d="M44 86 Q42 32 100 32 Q158 32 156 86 Q148 62 128 58 Q118 70 96 64 Q90 72 72 64 Q56 70 44 86Z" fill="${hair}"/>`;
  // 臉
  s+=`<ellipse cx="80" cy="97" rx="6.5" ry="8.5" fill="${INK}"/><ellipse cx="120" cy="97" rx="6.5" ry="8.5" fill="${INK}"/><circle cx="82.5" cy="93.5" r="2.4" fill="#fff"/><circle cx="122.5" cy="93.5" r="2.4" fill="#fff"/>`;
  s+=`<circle cx="66" cy="113" r="8" fill="#FF9FAE" opacity=".55"/><circle cx="134" cy="113" r="8" fill="#FF9FAE" opacity=".55"/>`;
  s+=`<path d="M88 116 Q100 128 112 116" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return s;
}
/* wear = {head:i, face:i, neck:i, back:i, hand:i}（i 為配件編號） */
function svg(kind,wear,cls){
  wear=wear||{};const on=SLOTS.map(([k])=>wear[k]).filter(x=>x!=null).map(item);
  let s='';on.filter(o=>o.base.b).forEach(o=>s+=o.base.b(o.color));
  s+=body(kind||'boy');
  ['face','head','neck','back'].forEach(sl=>on.filter(o=>o.slot===sl&&o.base.f).forEach(o=>s+=o.base.f(o.color)));
  on.filter(o=>o.slot==='hand').forEach(o=>s+=o.base.f(o.color));
  s+=`<circle cx="158" cy="184" r="9" fill="${SKIN}"/>`;   // 右手蓋在拿著的東西上
  const sh=`<ellipse cx="100" cy="240" rx="52" ry="8" fill="#000" opacity=".14"/>`;   // 腳下的影子
  return `<svg class="${cls||'av'}" viewBox="0 -16 200 262" role="img" aria-label="我的角色">${sh}${clay(s)}</svg>`;
}
window.MQ_AV={svg,item,ITEMS,SLOTS,TOTAL,COLORS,clay};
})();
