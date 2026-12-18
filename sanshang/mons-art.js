/* 原創怪物畫法（數學大冒險、三上英語共用同一份；改一邊要複製到另一邊）
   MONART.draw(spec, stage) → SVG 字串。spec 決定身體形狀、耳朵／角、尾巴、翅膀、花紋、眼睛、嘴巴、配件；
   stage 2 = 進化後（變大、加配件、顏色更亮）。皮克斯風格：黏土光影＋大眼睛（有顏色的瞳孔與亮點）。
   全部是自己設計的角色，不可畫成寶可夢等現有角色。 */
(function(){
'use strict';
const NS='http://www.w3.org/2000/svg';let defs=null;const G={};
const hx=c=>{c=c.slice(1).toLowerCase();return c.length===3?c.split('').map(x=>x+x).join(''):c};
const mix=(h,t,k)=>'#'+[0,2,4].map(i=>{const a=parseInt(h.substr(i,2),16),b=parseInt(t.substr(i,2),16);return Math.round(a+(b-a)*k).toString(16).padStart(2,'0')}).join('');
function ensure(){if(defs||typeof document==='undefined'||!(document.body||document.documentElement))return;const sv=document.createElementNS(NS,'svg');sv.setAttribute('id','mon-defs');sv.setAttribute('aria-hidden','true');sv.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden');defs=document.createElementNS(NS,'defs');sv.appendChild(defs);(document.body||document.documentElement).appendChild(sv);
  defs.insertAdjacentHTML('beforeend','<linearGradient id="mkSclera" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4E8F2"/><stop offset=".35" stop-color="#fff"/></linearGradient><radialGradient id="mkBlush"><stop offset="0" stop-color="#FF7F9A" stop-opacity=".7"/><stop offset="1" stop-color="#FF7F9A" stop-opacity="0"/></radialGradient><radialGradient id="mkShine" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>')}
function grad(c){const h=hx(c),id='mk'+h;ensure();if(!G[id]&&defs){const w=h==='ffffff';defs.insertAdjacentHTML('beforeend',`<radialGradient id="${id}" cx=".4" cy=".34" r=".78" fx=".32" fy=".24"><stop offset="0" stop-color="${w?'#ffffff':mix(h,'ffffff',.5)}"/><stop offset=".5" stop-color="#${h}"/><stop offset="1" stop-color="${w?'#d6dfec':mix(h,'000000',.32)}"/></radialGradient>`);G[id]=1}return `url(#${id})`}
const clay=s=>s.replace(/fill="(#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})"/g,(m,c)=>`fill="${grad(c)}"`);
const star=(cx,cy,r,f)=>{let p='';for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;p+=(i?'L':'M')+(cx+rr*Math.cos(a)).toFixed(1)+' '+(cy+rr*Math.sin(a)).toFixed(1)}return `<path d="${p}Z" fill="${f}"/>`};
const dk=(c,k)=>mix(hx(c),'000000',k||.25),lt=(c,k)=>mix(hx(c),'ffffff',k||.45);

/* 身體：回傳 {d 路徑, top 頭頂 y, w 半寬, eyeY, cx} ；中心 x=60，地面 y=104 */
function bodyOf(t){
  switch(t){
  case 'blob':return {d:'M60 20 C70 34 94 52 94 76 C94 94 80 104 60 104 C40 104 26 94 26 76 C26 52 50 34 60 20Z',top:26,w:34,eyeY:66};
  case 'bean':return {d:'M60 22 C80 22 88 40 88 62 C88 88 78 104 60 104 C42 104 32 88 32 62 C32 40 40 22 60 22Z',top:22,w:28,eyeY:52};
  case 'pear':return {d:'M60 26 C74 26 80 38 82 52 C96 62 98 80 92 92 C86 102 74 104 60 104 C46 104 34 102 28 92 C22 80 24 62 38 52 C40 38 46 26 60 26Z',top:26,w:30,eyeY:50};
  case 'wide':return {d:'M60 36 C86 36 100 52 100 74 C100 94 84 104 60 104 C36 104 20 94 20 74 C20 52 34 36 60 36Z',top:36,w:40,eyeY:66};
  default:return {d:'M60 28 C82 28 96 44 96 66 C96 88 82 104 60 104 C38 104 24 88 24 66 C24 44 38 28 60 28Z',top:28,w:36,eyeY:60};
  }
}
function eyesOf(n,y,ir,big,lash){
  const xs=n===1?[60]:n===3?[44,60,76]:[47,73],r=n===1?13:n===3?7.5:big?10.5:9.5;let s='';
  xs.forEach((x,i)=>{const yy=n===3&&i===1?y-6:y,ix=x+(n===2?(x<60?1:-1):0);
    s+=`<ellipse cx="${x}" cy="${yy}" rx="${r}" ry="${r*1.12}" fill="url(#mkSclera)"/><circle cx="${ix}" cy="${yy+r*.18}" r="${r*.66}" fill="${ir}"/><circle cx="${ix}" cy="${yy+r*.18}" r="${r*.34}" fill="#150c10"/><circle cx="${x+r*.32}" cy="${yy-r*.2}" r="${r*.26}" fill="#ffffff"/><circle cx="${x-r*.25}" cy="${yy+r*.48}" r="${r*.12}" fill="#ffffff" opacity=".85"/><path d="M${x-r*.92} ${yy-r*.42} Q${x} ${yy-r*1.3} ${x+r*.92} ${yy-r*.42}" stroke="#24161a" stroke-width="${n===1?1.8:1.3}" fill="none" stroke-linecap="round"/>`;
    if(lash)s+=`<path d="M${x+(x<60?-r:r)} ${yy-r*.3} l${x<60?-3.4:3.4} -2.6" stroke="#24161a" stroke-width="1.5" stroke-linecap="round"/>`});
  return s;
}
function mouthOf(m,y,c){
  switch(m){
  case 'open':return `<path d="M52 ${y} Q60 ${y+1.5} 68 ${y} Q67 ${y+9} 60 ${y+9.5} Q53 ${y+9} 52 ${y}Z" fill="#7d2030"/><path d="M54.5 ${y+6.5} Q60 ${y+3.6} 65.5 ${y+6.5} Q63.5 ${y+9.2} 60 ${y+9.4} Q56.5 ${y+9.2} 54.5 ${y+6.5}Z" fill="#ff7f92"/>`;
  case 'fang':return `<path d="M50 ${y} Q60 ${y+8} 70 ${y}" stroke="#24161a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M54 ${y+2.4} L55.6 ${y+6.4} L57.6 ${y+3.4}Z M66 ${y+2.4} L64.4 ${y+6.4} L62.4 ${y+3.4}Z" fill="#ffffff"/>`;
  case 'w':return `<path d="M51 ${y} Q55.5 ${y+5} 60 ${y} Q64.5 ${y+5} 69 ${y}" stroke="#24161a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  case 'beak':return `<path d="M53 ${y-2} Q60 ${y-5} 67 ${y-2} L60 ${y+7}Z" fill="#ffb02e"/><path d="M53.5 ${y-1.5} Q60 ${y+1.5} 66.5 ${y-1.5}" stroke="#c97a00" stroke-width="1" fill="none"/>`;
  case 'o':return `<ellipse cx="60" cy="${y+3}" rx="4" ry="4.6" fill="#7d2030"/><ellipse cx="60" cy="${y+5}" rx="2.6" ry="2" fill="#ff7f92"/>`;
  default:return `<path d="M51 ${y} Q60 ${y+8} 69 ${y}" stroke="#24161a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  }
}
/* 頭上的東西（耳朵、角、觸角…）：back=true 時畫在身體後面 */
function topOf(t,T,c0,c2,back,ec){
  const L=c2||lt(c0,.3),c=back&&ec?ec:c0;
  if(back)switch(t){
  case 'cat':return `<path d="M34 ${T+18} L36 ${T-12} L56 ${T+6}Z M86 ${T+18} L84 ${T-12} L64 ${T+6}Z" fill="${c}"/><path d="M39 ${T+10} L40 ${T-4} L50 ${T+6}Z M81 ${T+10} L80 ${T-4} L70 ${T+6}Z" fill="#ffb3c4"/>`;
  case 'fox':return `<path d="M30 ${T+22} L28 ${T-16} L56 ${T+6}Z M90 ${T+22} L92 ${T-16} L64 ${T+6}Z" fill="${c}"/><path d="M33 ${T+12} L32 ${T-6} L46 ${T+6}Z M87 ${T+12} L88 ${T-6} L74 ${T+6}Z" fill="${L}"/>`;
  case 'bunny':return `<ellipse cx="46" cy="${T-14}" rx="8" ry="22" fill="${c}" transform="rotate(-10 46 ${T-14})"/><ellipse cx="74" cy="${T-14}" rx="8" ry="22" fill="${c}" transform="rotate(10 74 ${T-14})"/><ellipse cx="46" cy="${T-12}" rx="4" ry="15" fill="#ffb3c4" transform="rotate(-10 46 ${T-12})"/><ellipse cx="74" cy="${T-12}" rx="4" ry="15" fill="#ffb3c4" transform="rotate(10 74 ${T-12})"/>`;
  case 'bear':return `<circle cx="36" cy="${T+6}" r="11" fill="${c}"/><circle cx="84" cy="${T+6}" r="11" fill="${c}"/><circle cx="36" cy="${T+6}" r="5.5" fill="${L}"/><circle cx="84" cy="${T+6}" r="5.5" fill="${L}"/>`;
  case 'fin':return `<path d="M26 ${T+26} Q8 ${T+14} 16 ${T} Q28 ${T+10} 36 ${T+14}Z M94 ${T+26} Q112 ${T+14} 104 ${T} Q92 ${T+10} 84 ${T+14}Z" fill="${L}"/>`;
  case 'mane':return `<circle cx="60" cy="${T+34}" r="44" fill="${c2||'#ff9f1c'}"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i*Math.PI/6;return `<circle cx="${(60+44*Math.cos(a)).toFixed(1)}" cy="${(T+34+44*Math.sin(a)).toFixed(1)}" r="9" fill="${c2||'#ff9f1c'}"/>`}).join('')}`;
  case 'trunk':return `<ellipse cx="24" cy="${T+28}" rx="16" ry="20" fill="${c}"/><ellipse cx="96" cy="${T+28}" rx="16" ry="20" fill="${c}"/><ellipse cx="24" cy="${T+28}" rx="9" ry="13" fill="#ffb3c4"/><ellipse cx="96" cy="${T+28}" rx="9" ry="13" fill="#ffb3c4"/>`;
  default:return '';
  }
  switch(t){
  case 'horn1':return `<path d="M54 ${T+3} Q60 ${T-24} 66 ${T+3}Z" fill="${c2||'#ffe08a'}"/>`;
  case 'horn2':return `<path d="M38 ${T+10} Q30 ${T-14} 44 ${T-16} Q42 ${T-4} 48 ${T+5}Z M82 ${T+10} Q90 ${T-14} 76 ${T-16} Q78 ${T-4} 72 ${T+5}Z" fill="${c2||'#ffe08a'}"/>`;
  case 'curl':return `<path d="M40 ${T+8} C24 ${T+4} 24 ${T-16} 38 ${T-14} C46 ${T-12} 44 ${T-2} 38 ${T-4}" stroke="${c2||'#e8d2a8'}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M80 ${T+8} C96 ${T+4} 96 ${T-16} 82 ${T-14} C74 ${T-12} 76 ${T-2} 82 ${T-4}" stroke="${c2||'#e8d2a8'}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  case 'antenna':return `<path d="M50 ${T+4} Q44 ${T-12} 38 ${T-18} M70 ${T+4} Q76 ${T-12} 82 ${T-18}" stroke="${dk(c,.35)}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="38" cy="${T-19}" r="5.5" fill="${c2||'#fff176'}"/><circle cx="82" cy="${T-19}" r="5.5" fill="${c2||'#fff176'}"/>`;
  case 'sprout':return `<path d="M60 ${T+4} Q60 ${T-6} 60 ${T-10}" stroke="#3f9b4b" stroke-width="3" stroke-linecap="round"/><path d="M60 ${T-8} Q46 ${T-24} 40 ${T-10} Q50 ${T-4} 60 ${T-8}Z M60 ${T-8} Q74 ${T-26} 82 ${T-12} Q70 ${T-4} 60 ${T-8}Z" fill="${c2||'#6bd46b'}"/>`;
  case 'flame':return `<path d="M60 ${T+6} C46 ${T+2} 48 ${T-14} 56 ${T-22} C56 ${T-14} 62 ${T-12} 62 ${T-18} C72 ${T-10} 74 ${T+4} 60 ${T+6}Z" fill="${c2||'#ff7a1a'}"/><path d="M60 ${T+4} C53 ${T+2} 54 ${T-6} 58 ${T-10} C60 ${T-4} 66 ${T-4} 64 ${T-2} C66 ${T+2} 64 ${T+4} 60 ${T+4}Z" fill="#ffe066"/>`;
  case 'star':return star(60,T-8,13,c2||'#ffd23f')+`<path d="M60 ${T+4} L60 ${T}" stroke="${c2||'#ffd23f'}" stroke-width="3"/>`;
  case 'crystal':return `<path d="M48 ${T+6} L44 ${T-10} L52 ${T-20} L56 ${T+2}Z M56 ${T+4} L58 ${T-26} L66 ${T-14} L64 ${T+4}Z M64 ${T+6} L72 ${T-12} L78 ${T-4} L70 ${T+8}Z" fill="${c2||'#8be9ff'}"/>`;
  case 'mush':return `<path d="M26 ${T+12} Q26 ${T-20} 60 ${T-22} Q94 ${T-20} 94 ${T+12} Q60 ${T+2} 26 ${T+12}Z" fill="${c2||'#ef4b5c'}"/><circle cx="44" cy="${T-6}" r="5" fill="#ffffff"/><circle cx="62" cy="${T-14}" r="6" fill="#ffffff"/><circle cx="78" cy="${T-4}" r="4.5" fill="#ffffff"/>`;
  case 'petal':return [0,1,2,3,4,5].map(i=>{const a=-Math.PI/2+(i-2.5)*.42,x=60+30*Math.cos(a),y=T+22+30*Math.sin(a);return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="13" fill="${c2||'#ffd0e5'}" transform="rotate(${((a+Math.PI/2)*180/Math.PI).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`}).join('');
  case 'leaf':return `<path d="M60 ${T+4} Q40 ${T-6} 42 ${T-22} Q58 ${T-16} 60 ${T+4}Z" fill="${c2||'#6bd46b'}"/><path d="M60 ${T+4} Q48 ${T-8} 44 ${T-18}" stroke="#2f8a3d" stroke-width="1.2" fill="none"/>`;
  case 'tuft':return `<path d="M50 ${T+4} Q48 ${T-10} 56 ${T-14} Q56 ${T-6} 60 ${T-2} Q62 ${T-14} 70 ${T-12} Q66 ${T-4} 70 ${T+4}Z" fill="${c2||dk(c,.15)}"/>`;
  case 'shell':return `<path d="M30 ${T+18} Q60 ${T-16} 90 ${T+18} Q60 ${T+8} 30 ${T+18}Z" fill="${c2||'#ffd8a8'}"/>`;
  case 'cloud':return `<circle cx="42" cy="${T+4}" r="12" fill="#ffffff"/><circle cx="60" cy="${T-4}" r="15" fill="#ffffff"/><circle cx="78" cy="${T+4}" r="12" fill="#ffffff"/>`;
  case 'halo':return `<ellipse cx="60" cy="${T-12}" rx="18" ry="5.5" fill="none" stroke="${c2||'#ffe066'}" stroke-width="4"/>`;
  case 'moon':return `<path d="M68 ${T-24} A16 16 0 1 0 72 ${T+6} A12 12 0 1 1 68 ${T-24}Z" fill="${c2||'#ffe066'}"/>`;
  default:return '';
  }
}
function tailOf(t,c,c2){
  switch(t){
  case 'curl':return `<path d="M88 88 C110 88 112 64 98 62 C90 62 90 72 98 72" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  case 'flame':return `<path d="M88 92 Q104 92 106 78" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M106 86 C96 84 98 72 104 64 C104 72 110 72 110 66 C118 74 116 86 106 86Z" fill="${c2||'#ff7a1a'}"/><path d="M106 84 C101 82 102 76 105 72 C106 76 110 76 110 74 C112 78 111 84 106 84Z" fill="#ffe066"/>`;
  case 'leaf':return `<path d="M88 94 Q108 96 112 74 Q96 76 88 94Z" fill="${c2||'#6bd46b'}"/>`;
  case 'fish':return `<path d="M90 80 L112 66 Q108 82 112 98Z" fill="${c2||c}"/>`;
  case 'fluffy':return `<ellipse cx="100" cy="82" rx="14" ry="20" fill="${c2||c}" transform="rotate(30 100 82)"/><ellipse cx="104" cy="74" rx="6" ry="9" fill="#ffffff" transform="rotate(30 104 74)"/>`;
  case 'zig':return `<path d="M88 92 L100 86 L94 78 L108 72 L102 64 L116 58" stroke="${c2||'#ffd23f'}" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  case 'stripe':return `<path d="M88 90 Q112 92 112 66" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M98 91 L100 84 M106 86 L110 81 M110 76 L116 74" stroke="${c2||'#2b2a33'}" stroke-width="3" stroke-linecap="round"/>`;
  case 'snake':return `<path d="M84 96 C104 104 116 92 110 80 C106 72 96 76 100 82" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  default:return '';
  }
}
function wingsOf(t,c,c2){
  const W=c2||'#ffffff';
  switch(t){
  case 'bug':return `<ellipse cx="28" cy="52" rx="14" ry="20" fill="${W}" opacity=".75" transform="rotate(-30 28 52)"/><ellipse cx="92" cy="52" rx="14" ry="20" fill="${W}" opacity=".75" transform="rotate(30 92 52)"/>`;
  case 'bird':return `<path d="M28 66 Q4 52 8 76 Q16 88 32 82Z M92 66 Q116 52 112 76 Q104 88 88 82Z" fill="${c2||lt(c,.25)}"/>`;
  case 'bat':return `<path d="M30 60 L4 46 L10 62 L2 70 L14 74 L10 84 L30 78Z M90 60 L116 46 L110 62 L118 70 L106 74 L110 84 L90 78Z" fill="${c2||dk(c,.2)}"/>`;
  case 'fairy':return `<path d="M32 62 Q2 30 14 64 Q-2 80 32 76Z M88 62 Q118 30 106 64 Q122 80 88 76Z" fill="${W}" opacity=".8"/>`;
  case 'dragon':return `<path d="M34 58 Q10 26 2 50 Q14 50 12 60 Q22 58 22 68 Q30 64 34 70Z M86 58 Q110 26 118 50 Q106 50 108 60 Q98 58 98 68 Q90 64 86 70Z" fill="${c2||lt(c,.2)}"/>`;
  default:return '';
  }
}
function patOf(t,B,c,c2){
  const P=c2||dk(c,.18);
  switch(t){
  case 'spots':return `<circle cx="40" cy="${B.eyeY+26}" r="5" fill="${P}" opacity=".55"/><circle cx="82" cy="${B.eyeY+20}" r="6" fill="${P}" opacity=".55"/><circle cx="74" cy="${B.eyeY+36}" r="3.5" fill="${P}" opacity=".55"/><circle cx="44" cy="${B.eyeY-18}" r="4" fill="${P}" opacity=".5"/>`;
  case 'stripes':return `<path d="M${60-B.w+6} ${B.eyeY-12} q8 4 12 0 M${60+B.w-6} ${B.eyeY-12} q-8 4 -12 0 M${60-B.w+2} ${B.eyeY+16} q8 4 12 0 M${60+B.w-2} ${B.eyeY+16} q-8 4 -12 0" stroke="${P}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`;
  case 'stars':return star(38,B.eyeY+24,4.5,P)+star(84,B.eyeY+14,5,P)+star(76,B.eyeY+34,3.5,P);
  case 'scales':return [0,1,2].map(i=>`<path d="M${46+i*10} ${B.eyeY+28} q5 6 10 0" stroke="${P}" stroke-width="2" fill="none" opacity=".6"/>`).join('');
  default:return '';
  }
}
function extraOf(t,B,c2){
  const T=B.top;
  switch(t){
  case 'crown':return `<path d="M44 ${T+2} L42 ${T-16} L51 ${T-8} L60 ${T-20} L69 ${T-8} L78 ${T-16} L76 ${T+2} Q60 ${T-3} 44 ${T+2}Z" fill="#ffd23f" stroke="#c99400" stroke-width="1"/><circle cx="60" cy="${T-8}" r="3" fill="#ff4f7b"/>`;
  case 'scarf':return `<path d="M${60-B.w+4} ${B.eyeY+18} Q60 ${B.eyeY+28} ${60+B.w-4} ${B.eyeY+18} L${60+B.w-6} ${B.eyeY+26} Q60 ${B.eyeY+36} ${60-B.w+6} ${B.eyeY+26}Z" fill="${c2||'#ff5d73'}"/><rect x="66" y="${B.eyeY+26}" width="9" height="16" rx="3" fill="${c2||'#ff5d73'}"/>`;
  case 'glasses':return `<circle cx="47" cy="${B.eyeY}" r="12.5" fill="none" stroke="#3a2a22" stroke-width="2.4"/><circle cx="73" cy="${B.eyeY}" r="12.5" fill="none" stroke="#3a2a22" stroke-width="2.4"/><path d="M59.5 ${B.eyeY-1} h1" stroke="#3a2a22" stroke-width="2.4"/>`;
  case 'hat':return `<path d="M40 ${T+6} L60 ${T-34} L80 ${T+6}Z" fill="${c2||'#6a4bd8'}"/><ellipse cx="60" cy="${T+6}" rx="26" ry="6" fill="${c2||'#6a4bd8'}"/>`+star(62,T-12,5,'#ffe066');
  case 'helmet':return `<path d="M${60-B.w+2} ${T+18} Q60 ${T-22} ${60+B.w-2} ${T+18} Q60 ${T+8} ${60-B.w+2} ${T+18}Z" fill="#cfd8dc"/><path d="M60 ${T-2} Q66 ${T-20} 78 ${T-18}" stroke="${c2||'#e8383b'}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  case 'shield':return `<path d="M14 70 L34 70 L34 86 Q24 98 14 86Z" fill="${c2||'#3b82f6'}" stroke="#ffd23f" stroke-width="2.4"/>`+star(24,80,4.5,'#ffd23f');
  case 'bell':return `<path d="M54 ${B.eyeY+22} Q60 ${B.eyeY+14} 66 ${B.eyeY+22} L67 ${B.eyeY+28} L53 ${B.eyeY+28}Z" fill="#ffd23f"/><circle cx="60" cy="${B.eyeY+29}" r="2" fill="#c99400"/>`;
  case 'gem':return `<path d="M60 ${B.eyeY+20} L67 ${B.eyeY+26} L60 ${B.eyeY+34} L53 ${B.eyeY+26}Z" fill="${c2||'#5ad8ff'}" stroke="#ffffff" stroke-width="1"/>`;
  case 'coin':return `<circle cx="96" cy="88" r="9" fill="#ffd23f" stroke="#c99400" stroke-width="1.6"/><text x="96" y="92" font-size="10" text-anchor="middle" font-weight="900" fill="#a07000">$</text>`;
  case 'book':return `<path d="M90 80 L108 76 L108 96 L90 100Z" fill="${c2||'#8b5cf6'}"/><path d="M90 80 L90 100" stroke="#ffffff" stroke-width="1.5"/>`;
  case 'flag':return `<path d="M98 100 L98 58" stroke="#8d6e63" stroke-width="3" stroke-linecap="round"/><path d="M98 60 L116 66 L98 72Z" fill="${c2||'#e8383b'}"/>`;
  default:return '';
  }
}
/* spec：{body,c,c2,belly,top,tail,wings,pat,eyes,ir,mouth,extra,arms,feet,lash,letter} */
function draw(sp,stage,opt){
  opt=opt||{};const s=Object.assign({},sp,stage===2&&sp.evo?sp.evo:{});
  const c=s.c,B=bodyOf(s.body),ir=s.ir||'#3fa9f5';let back='',front='',g='';
  back+=`<ellipse cx="60" cy="106" rx="${B.w+4}" ry="5" fill="#000000" opacity=".14"/>`;
  back+=wingsOf(s.wings,c,s.wc)+tailOf(s.tail,c,s.tc)+topOf(s.top,B.top,c,s.c2,true,s.ec);
  g+=`<path d="${B.d}" fill="${c}"/>`;
  if(s.belly)g+=`<ellipse cx="60" cy="${B.eyeY+28}" rx="${B.w*.55}" ry="${(104-B.eyeY)*.42}" fill="${s.belly}"/>`;
  g+=patOf(s.pat,B,c,s.pc);
  if(s.feet!==false)g+=`<ellipse cx="45" cy="101" rx="9" ry="6" fill="${dk(c,.12)}"/><ellipse cx="75" cy="101" rx="9" ry="6" fill="${dk(c,.12)}"/>`;
  if(s.arms!==false)g+=`<ellipse cx="${60-B.w+1}" cy="${B.eyeY+22}" rx="6" ry="8.5" fill="${c}" transform="rotate(25 ${60-B.w+1} ${B.eyeY+22})"/><ellipse cx="${60+B.w-1}" cy="${B.eyeY+22}" rx="6" ry="8.5" fill="${c}" transform="rotate(-25 ${60+B.w-1} ${B.eyeY+22})"/>`;
  front+=topOf(s.top,B.top,c,s.c2,false);
  let face=`<ellipse cx="${60-B.w*.62}" cy="${B.eyeY+11}" rx="7" ry="4.5" fill="url(#mkBlush)"/><ellipse cx="${60+B.w*.62}" cy="${B.eyeY+11}" rx="7" ry="4.5" fill="url(#mkBlush)"/>`;
  face+=`<ellipse cx="${60-B.w*.45}" cy="${B.top+12}" rx="${B.w*.32}" ry="7" fill="url(#mkShine)"/>`;
  if(s.letter)face+=`<text x="60" y="${B.eyeY+33}" text-anchor="middle" font-size="17" font-weight="900" font-family="ui-rounded,Arial Rounded MT Bold,Arial,sans-serif" fill="#ffffff" stroke="${dk(c,.35)}" stroke-width="3" paint-order="stroke">${s.letter}</text>`;
  const eyes=eyesOf(s.eyes||2,B.eyeY,ir,stage!==2,s.lash),mouth=mouthOf(s.mouth,B.eyeY+(s.eyes===1?18:14),c);
  front+=extraOf(s.extra,B,s.xc)+(stage===2&&s.evoExtra?extraOf(s.evoExtra,B,s.xc2):'');
  ensure();
  const inner=clay(back+g)+face+clay(eyes)+clay(mouth)+clay(front);
  const sh=opt.sil?' class="sil"':'';
  return `<svg viewBox="-6 -30 132 142" xmlns="${NS}" aria-hidden="true"${sh}>${inner}</svg>`;
}
window.MONART={draw,star};
})();
