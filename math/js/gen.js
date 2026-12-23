/* 數學大冒險：題目產生器（全部原創、數字隨機）
   每個產生器回傳 {q: 題目HTML, fig?: 圖SVG, a: 答案, e: 解說HTML}
   答案型別：
     {t:'num', v}                       整數或小數
     {t:'frac', n, d, mix, reduce, needMix}  分數（n/d 為值；mix 顯示整數格；reduce 需最簡；needMix 需帶分數）
     {t:'multi', parts:[{v, pre, suf}]} 多格整數（時分、商餘、比）
     {t:'mc', opts:[html], v, cmp}      選擇題（cmp = 比大小）
*/
(function(){
'use strict';
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
const lcm=(a,b)=>a/gcd(a,b)*b;
const dec=v=>String(parseFloat((+v).toFixed(6)));          // 去掉多餘的 0
const fmt=n=>Math.abs(n)>=10000?n.toLocaleString('en-US'):String(n);
const NAMES=['小明','小美','阿寶','小安','小傑','小芸','阿凱','小樂','小晴','阿哲','小宇','小恩'];
const nm=()=>pick(NAMES);
const two=()=>{const a=shuffle(NAMES);return [a[0],a[1]]};

/* ---------- 分數顯示 ---------- */
function fr(n,d,w){const f=`<span class="fr"><span>${n}</span><span>${d}</span></span>`;return w?`<span class="mx">${w}${f}</span>`:f}
function frv(n,d,opt){ // 依值顯示（約分、帶分數）
  opt=opt||{};let g=opt.reduce?gcd(n,d):1;n/=g;d/=g;
  if(d===1)return String(n);
  if(opt.mix&&n>d){const w=Math.floor(n/d),r=n%d;return r?fr(r,d,w):String(w)}
  return fr(n,d);
}
function simp(n,d){const g=gcd(n,d);return [n/g,d/g]}

/* ---------- 答案建構 ---------- */
const N=(v,u)=>({t:'num',v:parseFloat((+v).toFixed(6)),u:u||''});   // u：答案格後面的單位
/* 題目版面：lead 告訴孩子要做什麼；story 是題目情境（短句、分行）；ask 是真正要回答的問題 */
const lead=t=>`<div class="lead">${t}</div>`;
const calc=x=>lead('算算看')+`<div class="big">${x} = ?</div>`;
const story=(st,ask)=>`<div class="story">${st}</div><div class="ask">${ask}</div>`;
const CQ=x=>lead('比一比：○ 裡要填 ＞、＜ 還是 ＝？')+`<div class="big">${x}</div>`;
/* 直式：加減乘把數字靠右對齊（加減時小數點對齊），除法用「厂」形。
   畫面用 .vert／.vdiv（aria-hidden），另外放一段 .sr 橫式文字給「唸題目」用 */
const FSP=' ',PSP=' ';
function vnums(A,B,op){A=String(A);B=String(B);
  if(op==='×')return [A,B];
  const fa=(A.split('.')[1]||'').length,fb=(B.split('.')[1]||'').length,f=Math.max(fa,fb);
  const pad=(x,fx)=>x+(fx===0&&f>0?PSP:'')+FSP.repeat(f-fx);
  return [pad(A,fa),pad(B,fb)];
}
function vcalc(a,op,b,ld){const [A,B]=vnums(a,b,op);
  return lead(ld||'用直式算算看')+`<div class="vert" aria-hidden="true"><div><span></span>${A}</div><div><span class="op">${op}</span>${B}</div><div class="vline"></div></div><div class="sr">${a} ${op} ${b} = ?</div>`}
function vdivq(n,d,ld){
  return lead(ld||'用直式算算看')+`<div class="vdiv" aria-hidden="true"><span class="dvs">${d}</span><span class="dvd">${n}</span></div><div class="sr">${n} ÷ ${d} = ?</div>`}
const fill=(x,cls)=>lead('□ 裡是多少？')+`<div class="${cls||'big'}">${x}</div>`;
const conv=x=>lead('換換看：□ 裡是多少？')+`<div class="big2">${x}</div>`;
const F=(n,d,o)=>Object.assign({t:'frac',n,d,mix:false,reduce:false,needMix:false,u:''},o||{});
const M=parts=>({t:'multi',parts});
function MC(correct,wrongs){ // correct / wrongs 為 HTML 字串
  const uniq=[];wrongs.forEach(w=>{if(w!==correct&&uniq.indexOf(w)<0)uniq.push(w)});
  const opts=shuffle([correct].concat(uniq.slice(0,3)));
  return {t:'mc',opts,v:opts.indexOf(correct)};
}
function CMP(a,b){return {t:'mc',cmp:true,opts:['＞','＜','＝'],v:a>b?0:a<b?1:2}}
function near(v,spread,count,min){ // 產生接近的錯誤選項
  const s=new Set();let guard=0;min=min==null?0:min;
  while(s.size<count&&guard++<200){const x=v+R(-spread,spread);if(x!==v&&x>=min)s.add(x)}
  return [...s];
}

/* ---------- 圖形 SVG ---------- */
const svgOpen=(w,h)=>`<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true">`;
function clock(h,m){
  const ha=((h%12)+m/60)*30*Math.PI/180, ma=m*6*Math.PI/180;
  let s=svgOpen(160,160)+`<circle cx="80" cy="80" r="72" class="f-face"/>`;
  for(let i=1;i<=12;i++){const a=i*30*Math.PI/180;s+=`<text x="${80+57*Math.sin(a)}" y="${80-57*Math.cos(a)+6}" text-anchor="middle" class="f-num">${i}</text>`}
  for(let i=0;i<60;i++){const a=i*6*Math.PI/180,r1=i%5?68:64;s+=`<line x1="${80+r1*Math.sin(a)}" y1="${80-r1*Math.cos(a)}" x2="${80+71*Math.sin(a)}" y2="${80-71*Math.cos(a)}" class="f-tick"/>`}
  s+=`<line x1="80" y1="80" x2="${80+36*Math.sin(ha)}" y2="${80-36*Math.cos(ha)}" class="f-hand-h"/>`;
  s+=`<line x1="80" y1="80" x2="${80+54*Math.sin(ma)}" y2="${80-54*Math.cos(ma)}" class="f-hand-m"/>`;
  return s+`<circle cx="80" cy="80" r="5" class="f-dot"/></svg>`;
}
function bar(k,d){
  const W=260,w=W/d;let s=svgOpen(280,56);
  for(let i=0;i<d;i++)s+=`<rect x="${10+i*w}" y="8" width="${w}" height="40" class="${i<k?'f-on':'f-off'}"/>`;
  return s+'</svg>';
}
function pie(k,d){
  let s=svgOpen(140,140);
  if(d===1)return s+`<circle cx="70" cy="70" r="60" class="${k?'f-on':'f-off'}"/></svg>`;
  for(let i=0;i<d;i++){
    const a1=i/d*2*Math.PI,a2=(i+1)/d*2*Math.PI;
    const p=`M70 70 L${70+60*Math.sin(a1)} ${70-60*Math.cos(a1)} A60 60 0 ${a2-a1>Math.PI?1:0} 1 ${70+60*Math.sin(a2)} ${70-60*Math.cos(a2)} Z`;
    s+=`<path d="${p}" class="${i<k?'f-on':'f-off'}"/>`;
  }
  return s+'</svg>';
}
const lbl=(x,y,t,anchor)=>`<text x="${x}" y="${y}" text-anchor="${anchor||'middle'}" class="f-lbl">${t}</text>`;
function rect(wl,hl,ratio){
  const W=180,H=Math.max(50,Math.min(130,180*(ratio||0.6)));
  return svgOpen(260,H+50)+`<rect x="40" y="10" width="${W}" height="${H}" class="f-shape"/>`+lbl(130,H+36,wl)+lbl(32,10+H/2+5,hl,'end')+'</svg>';
}
function tri(bl,hl){
  return svgOpen(260,170)+`<polygon points="30,130 230,130 90,20" class="f-shape"/><line x1="90" y1="20" x2="90" y2="130" class="f-dash"/><rect x="90" y="120" width="10" height="10" class="f-sq"/>`+lbl(130,155,bl)+lbl(84,85,hl,'end')+'</svg>';
}
function para(bl,hl){
  return svgOpen(270,170)+`<polygon points="30,130 200,130 250,30 80,30" class="f-shape"/><line x1="110" y1="30" x2="110" y2="130" class="f-dash"/><rect x="110" y="120" width="10" height="10" class="f-sq"/>`+lbl(115,155,bl)+lbl(104,88,hl,'end')+'</svg>';
}
function trap(tl,bl,hl){
  return svgOpen(270,180)+`<polygon points="25,135 245,135 185,35 85,35" class="f-shape"/><line x1="135" y1="35" x2="135" y2="135" class="f-dash"/><rect x="135" y="125" width="10" height="10" class="f-sq"/>`+lbl(135,25,tl)+lbl(135,160,bl)+lbl(129,92,hl,'end')+'</svg>';
}
function cuboid(l,w,h){
  return svgOpen(270,190)+`<polygon points="40,70 170,70 170,160 40,160" class="f-shape"/><polygon points="40,70 90,30 220,30 170,70" class="f-shape2"/><polygon points="170,70 220,30 220,120 170,160" class="f-shape3"/>`+lbl(105,182,l)+lbl(212,152,w,'start')+lbl(34,120,h,'end')+'</svg>';
}
function circle(t){
  return svgOpen(200,170)+`<circle cx="100" cy="80" r="65" class="f-shape"/><line x1="100" y1="80" x2="165" y2="80" class="f-dash2"/><circle cx="100" cy="80" r="3" class="f-dot"/>`+lbl(133,72,t)+'</svg>';
}
function circleD(t){
  return svgOpen(200,170)+`<circle cx="100" cy="80" r="65" class="f-shape"/><line x1="35" y1="80" x2="165" y2="80" class="f-dash2"/><circle cx="100" cy="80" r="3" class="f-dot"/>`+lbl(100,72,t)+'</svg>';
}
function cyl(rl,hl){
  return svgOpen(220,200)+`<path d="M40 40 L40 160 A70 18 0 0 0 180 160 L180 40" class="f-shape"/><ellipse cx="110" cy="40" rx="70" ry="18" class="f-shape2"/><line x1="110" y1="40" x2="180" y2="40" class="f-dash2"/>`+lbl(145,34,rl)+lbl(188,105,hl,'start')+'</svg>';
}
/* 位值積木：百（百格板）、十（十條）、一（小方塊），下方附圖例 */
function blocks(h,t,o){
  const c=7,F=10*c,G=6,SEC=18;let x=4,s='',H=0;
  const grid=(x0,y0,w,hh,cls)=>{let g=`<rect x="${x0}" y="${y0}" width="${w*c}" height="${hh*c}" class="${cls}"/>`;
    for(let i=1;i<w;i++)g+=`<line x1="${x0+i*c}" y1="${y0}" x2="${x0+i*c}" y2="${y0+hh*c}" class="f-gl"/>`;
    for(let j=1;j<hh;j++)g+=`<line x1="${x0}" y1="${y0+j*c}" x2="${x0+w*c}" y2="${y0+j*c}" class="f-gl"/>`;return g};
  if(h){const cols=h<=3?h:(h===4?2:3);for(let i=0;i<h;i++){s+=grid(x+(i%cols)*(F+G),4+Math.floor(i/cols)*(F+G),10,10,'f-b100')}
    x+=cols*(F+G)-G+SEC;H=Math.max(H,Math.ceil(h/cols)*(F+G))}
  if(t){for(let i=0;i<t;i++)s+=grid(x+i*(c+4),4,1,10,'f-b10');x+=t*(c+4)-4+SEC;H=Math.max(H,F+G)}
  if(o){const cols=o<=3?o:3;for(let i=0;i<o;i++)s+=`<rect x="${x+(i%cols)*(c+5)}" y="${4+Math.floor(i/cols)*(c+5)}" width="${c}" height="${c}" class="f-b1"/>`;x+=cols*(c+5)-5+SEC;H=Math.max(H,Math.ceil(o/cols)*(c+5))}
  const W=Math.max(x-SEC+4,250),ly=H+16;
  let L=grid(4,ly,4,4,'f-b100')+`<text x="${4+4*c+6}" y="${ly+22}" class="f-lbl">＝100</text>`;
  L+=grid(104,ly,1,4,'f-b10')+`<text x="${104+c+6}" y="${ly+22}" class="f-lbl">＝10</text>`;
  L+=`<rect x="180" y="${ly+10}" width="${c}" height="${c}" class="f-b1"/><text x="${180+c+6}" y="${ly+22}" class="f-lbl">＝1</text>`;
  return `<svg class="fig wide" viewBox="0 0 ${W} ${ly+34}" role="img" aria-hidden="true">${s}${L}</svg>`;
}
/* 定位板：每一位用圓點表示個數 */
function chart(names,digits){
  const cw=70,W=names.length*cw;let s=`<rect x="1" y="1" width="${W}" height="104" rx="8" class="f-chart"/>`;
  names.forEach((n,i)=>{const x=1+i*cw;if(i)s+=`<line x1="${x}" y1="1" x2="${x}" y2="105" class="f-line2"/>`;
    s+=`<text x="${x+cw/2}" y="22" text-anchor="middle" class="f-lbl">${n}</text>`;
    for(let k=0;k<digits[i];k++)s+=`<circle cx="${x+17+(k%3)*18}" cy="${44+Math.floor(k/3)*20}" r="7" class="f-dotc"/>`});
  s+=`<line x1="1" y1="30" x2="${W+1}" y2="30" class="f-line2"/>`;
  return `<svg class="fig wide" viewBox="0 0 ${W+2} 107" role="img" aria-hidden="true">${s}</svg>`;
}
/* 錢：100 元紙鈔、50／10／1 元硬幣 */
/* 錢：1000／100 元紙鈔、50／10／1 元硬幣（太多就換行） */
function money(h,f,t,o,th){
  th=th||0;let s='',y=4,W=200;
  const bill=(n,val,cls)=>{for(let i=0;i<n;i++)s+=`<g transform="translate(${4+(i%5)*64},${y+Math.floor(i/5)*40})"><rect width="58" height="32" rx="5" class="${cls}"/><text x="29" y="22" text-anchor="middle" class="f-mtxt s2">${val}</text></g>`;if(n){W=Math.max(W,4+Math.min(n,5)*64);y+=40*Math.ceil(n/5)+8}};
  bill(th,1000,'f-b1000');bill(h,100,'f-bill');
  let x=4;
  if(f){s+=`<circle cx="${x+19}" cy="${y+19}" r="19" class="f-c50"/><text x="${x+19}" y="${y+25}" text-anchor="middle" class="f-mtxt">50</text>`;x+=46}
  for(let i=0;i<t;i++){if(x>4+6*36){y+=40;x=4}s+=`<circle cx="${x+16}" cy="${y+18}" r="16" class="f-c10"/><text x="${x+16}" y="${y+23}" text-anchor="middle" class="f-mtxt s">10</text>`;x+=36;W=Math.max(W,x)}
  if(f||t)y+=42;
  for(let i=0;i<o;i++){const cx=4+12+(i%9)*28,cy=y+12+Math.floor(i/9)*28;s+=`<circle cx="${cx}" cy="${cy}" r="12" class="f-c1"/><text x="${cx}" y="${cy+4}" text-anchor="middle" class="f-mtxt s">1</text>`;W=Math.max(W,cx+14)}
  if(o)y+=28*Math.ceil(o/9);
  return `<svg class="fig wide" viewBox="0 0 ${W} ${y+2}" role="img" aria-hidden="true">${s}</svg>`;
}
/* 位值題的圖：積木、錢、定位板 輪流出現。d = [千,百,十,一]（千可為 0） */
function pvFig(d,rep){
  const [th,h,t,o]=d;const v=th*1000+h*100+t*10+o;
  rep=rep||pick(th?['money','chart']:['blocks','money','chart']);
  const vals=[1000,100,10,1],names=['千','百','十','個'];const use=d.map((n,i)=>[n,i]).filter(([n,i])=>th||i>0);
  if(rep==='blocks')return {rep,fig:blocks(h,t,o),ask:'積木合起來是多少？',u:'',
    e:`百格板 ${h} 個是 ${h*100}，十條 ${t} 條是 ${t*10}，小方塊 ${o} 個是 ${o}。`,how:['','百格板','十條','小方塊']};
  if(rep==='money')return {rep,fig:money(h,0,t,o,th),ask:'一共是多少元？',u:'元',
    e:use.filter(([n])=>n).map(([n,i])=>`${n} ${i<2?'張':'個'} ${vals[i]} 元是 ${n*vals[i]}`).join('，')+'。',how:['1000 元','100 元','10 元','1 元']};
  return {rep,fig:chart(use.map(([n,i])=>names[i]),use.map(([n])=>n)),ask:'定位板上的數是多少？',u:'',
    e:use.map(([n,i])=>`${names[i]}位有 ${n} 個圓點`).join('，')+'。',how:null};
}
function angleLine(x){ // 平角上的一角
  return svgOpen(260,130)+`<line x1="20" y1="100" x2="240" y2="100" class="f-line"/><line x1="130" y1="100" x2="${130+90*Math.cos(x*Math.PI/180)}" y2="${100-90*Math.sin(x*Math.PI/180)}" class="f-line"/>`+lbl(185,92,x+'°')+lbl(80,92,'?')+'</svg>';
}

/* ======================================================
   二年級（短句、一句一件事、生活用語）
   ====================================================== */
const g2={
place(){const h=R(1,9),t=R(0,9),o=R(0,9);const v=h*100+t*10+o;const P=pvFig([0,h,t,o]);
  return {q:lead('數數看')+`<div class="ask">${P.ask}</div>`,fig:P.fig,a:N(v,P.u),e:`${P.e}<br>${h*100} + ${t*10} + ${o} = <b>${v}</b>${t===0||o===0?'<br>（沒有的那一位就寫 0）':''}`}},
digit(){let n,k,d;do{n=R(101,999);k=R(0,2);d=Math.floor(n/10**k)%10}while(d===0);const name=['個','十','百'][k];
  const P=pvFig([0,Math.floor(n/100),Math.floor(n/10)%10,n%10]);const thing=P.rep==='money'?`有 ${d} ${k===2?'張':'個'} ${P.how[3-k]}`:P.rep==='blocks'?`有 ${d} ${k===1?'條':'個'}${P.how[3-k]}`:`有 ${d} 個圓點`;
  if(Math.random()<.5)return {q:`<div class="big">${n}</div><div class="ask">${name}位上的數字是幾？</div>`,fig:P.fig,a:N(d),e:`看圖：${name}位${thing}。<br>百位是 ${Math.floor(n/100)}，十位是 ${Math.floor(n/10)%10}，個位是 ${n%10}，${name}位是 <b>${d}</b>`};
  return {q:`<div class="big">${n}</div><div class="ask">${name}位上的 ${d}，代表多少？</div>`,fig:P.fig,a:N(d*10**k),e:`看圖：${name}位${thing}，<br>就是 ${d} 個${name==='個'?'一':name}：<b>${d*10**k}</b>`}},
cmp(){const a=R(100,999);let b=Math.random()<.15?a:Math.random()<.6?Math.floor(a/100)*100+R(0,99):R(100,999);
  return {q:CQ(`${a} ○ ${b}`),a:CMP(a,b),e:`先比百位；百位一樣，再比十位；十位也一樣，再比個位。<br>${a} ${a>b?'＞':a<b?'＜':'＝'} ${b}`}},
count(){const step=pick([2,5,10,100]);const start=step===100?R(1,5)*100+R(0,9)*10:R(10,900-step*5);
  const seq=[0,1,2,3,4].map(i=>start+i*step);const k=R(1,3);const v=seq[k];
  return {q:lead('數數看：□ 裡是多少？')+`<div class="big2">${seq.map((x,i)=>i===k?'□':x).join('、')}</div>`,a:N(v),e:`每次多 ${step}。<br>${seq[k-1]} + ${step} = <b>${v}</b>`}},
money(){const h=R(1,7),f=R(0,1),t=R(0,4),o=R(0,9);const v=h*100+f*50+t*10+o;
  return {q:lead('數數看')+`<div class="ask">一共是多少元？</div>`,fig:money(h,f,t,o),a:N(v,'元'),e:`${h} 張 100 元是 ${h*100}${f?'，1 個 50 元':''}${t?`，${t} 個 10 元是 ${t*10}`:''}${o?`，${o} 個 1 元是 ${o}`:''}。<br>${h*100}${f?' + 50':''}${t?` + ${t*10}`:''}${o?` + ${o}`:''} = <b>${v}</b> 元`}},
most(){const base=R(1,8)*100;const ns=new Set();while(ns.size<4)ns.add(base+R(0,199));const arr=[...ns];const big=Math.random()<.5;
  const ans=big?Math.max(...arr):Math.min(...arr);
  return {q:`<div class="ask">哪一個數<b>${big?'最大':'最小'}</b>？</div>`,a:MC(String(ans),arr.filter(x=>x!==ans).map(String)),e:`先比百位，再比十位、個位。<br>${big?'最大':'最小'}的是 <b>${ans}</b>。`}},
add2(){let a,b;do{a=R(15,89);b=R(12,89)}while((a%10)+(b%10)<10);
  return {q:vcalc(a,'+',b),a:N(a+b),e:`個位：${a%10} + ${b%10} = ${a%10+b%10}，滿 10 要進 1 到十位。<br>答案是 <b>${a+b}</b>`}},
sub2(){let a,b;do{a=R(31,98);b=R(12,a-5)}while((a%10)>=(b%10));
  return {q:vcalc(a,'−',b),a:N(a-b),e:`個位 ${a%10} 不夠減 ${b%10}，跟十位借 1（就是 10）：<br>${a%10+10} − ${b%10} = ${a%10+10-b%10}。答案是 <b>${a-b}</b>`}},
add3(){const a=R(120,700),b=R(105,999-a);
  return {q:vcalc(a,'+',b),a:N(a+b),e:`個位加個位、十位加十位、百位加百位，滿 10 就進 1。<br>答案是 <b>${a+b}</b>`}},
sub3(){const a=R(300,999),b=R(101,a-50);
  return {q:vcalc(a,'−',b),a:N(a-b),e:`從個位開始減，不夠減就跟前一位借 1。<br>答案是 <b>${a-b}</b>`}},
miss(){const t=R(0,2);const a=R(20,500),b=R(10,400);
  if(t===0)return {q:fill(`□ + ${b} = ${a+b}`),a:N(a),e:`想一想：多少加 ${b} 會變成 ${a+b}？<br>${a+b} − ${b} = <b>${a}</b>`};
  if(t===1)return {q:fill(`${a+b} − □ = ${a}`),a:N(b),e:`想一想：${a+b} 拿走多少，會剩 ${a}？<br>${a+b} − ${a} = <b>${b}</b>`};
  return {q:fill(`□ − ${b} = ${a}`),a:N(a+b),e:`想一想：多少拿走 ${b}，會剩 ${a}？<br>${a} + ${b} = <b>${a+b}</b>`}},
word(){const [p,q2]=two();const t=R(0,7);
  if(t===0){const a=R(25,400),b=R(15,300);return {q:story(`${p}有 ${a} 張貼紙。<br>${q2}又送他 ${b} 張。`,`${p}現在有幾張？`),a:N(a+b,'張'),e:`原來的加上送的：<br>${a} + ${b} = <b>${a+b}</b> 張`}}
  if(t===1){const a=R(100,800),b=R(20,a-10);return {q:story(`果園採了 ${a} 顆橘子，<br>賣掉 ${b} 顆。`,'還剩幾顆？'),a:N(a-b,'顆'),e:`原來的減掉賣掉的：<br>${a} − ${b} = <b>${a-b}</b> 顆`}}
  if(t===2){const a=R(150,900),b=R(50,a-20);return {q:story(`${p}跳繩跳了 ${a} 下，<br>${q2}跳了 ${b} 下。`,`${p}比${q2}多跳幾下？`),a:N(a-b,'下'),e:`問「多幾下」，用大的減小的：<br>${a} − ${b} = <b>${a-b}</b> 下`}}
  if(t===3){const a=R(200,900),b=R(30,a-50);return {q:story(`圖書館有 ${a} 本故事書，<br>今天借出去 ${b} 本。`,'圖書館還有幾本？'),a:N(a-b,'本'),e:`借出去是變少：<br>${a} − ${b} = <b>${a-b}</b> 本`}}
  if(t===4){const a=R(12,45),b=R(5,30);return {q:story(`校車上有 ${a} 位小朋友，<br>到下一站又上來 ${b} 位。`,'現在車上有幾位？'),a:N(a+b,'位'),e:`又上來是變多：<br>${a} + ${b} = <b>${a+b}</b> 位`}}
  if(t===5){const a=R(150,900),b=R(25,a-20);return {q:story(`${p}的存錢筒有 ${a} 元，<br>買文具花了 ${b} 元。`,'還剩多少元？'),a:N(a-b,'元'),e:`花掉是變少：<br>${a} − ${b} = <b>${a-b}</b> 元`}}
  if(t===6){const a=R(40,500),b=R(10,300);return {q:story(`${p}收集了 ${a} 張卡片，<br>${q2}比${p}多 ${b} 張。`,`${q2}有幾張？`),a:N(a+b,'張'),e:`「比${p}多」，就是${p}的張數再加 ${b}：<br>${a} + ${b} = <b>${a+b}</b> 張`}}
  const a=R(60,600),b=R(10,a-20);return {q:story(`${p}拍了 ${a} 張照片，<br>${q2}比${p}少 ${b} 張。`,`${q2}拍了幾張？`),a:N(a-b,'張'),e:`「比${p}少」，就是${p}的張數再減 ${b}：<br>${a} − ${b} = <b>${a-b}</b> 張`}},
};
/* 乘法（依乘法表） */
function mulGens(T){return {
mul(){const a=pick(T),b=R(1,9);return {q:calc(`${a} × ${b}`),a:N(a*b),e:`${a} × ${b} 就是 ${b} 個 ${a}。<br>背九九：${a} × ${b} = <b>${a*b}</b>`}},
rep(){const a=pick(T.filter(x=>x>1)),k=R(2,6);if(Math.random()<.5)return {q:fill(`${Array(k).fill(a).join(' + ')} = ${a} × □`,'big2'),a:N(k),e:`數一數，有 ${k} 個 ${a} 加在一起。<br>所以是 ${a} × <b>${k}</b>`};
  return {q:`<div class="ask">${k} 個 ${a} 是多少？</div>`,a:N(a*k),e:`${k} 個 ${a}，就是 ${a} × ${k} = <b>${a*k}</b>`}},
miss(){const a=pick(T.filter(x=>x>1)),b=R(2,9);return Math.random()<.5?{q:fill(`${a} × □ = ${a*b}`),a:N(b),e:`背 ${a} 的九九：${a} × ${b} = ${a*b}。<br>□ 是 <b>${b}</b>`}:{q:fill(`□ × ${a} = ${a*b}`),a:N(b),e:`${b} × ${a} = ${a*b}。<br>□ 是 <b>${b}</b>`}},
word(){const a=pick(T.filter(x=>x>1)),b=R(2,9);const c=pick([
  [`一盒雞蛋有 ${a} 顆。`,`${b} 盒有幾顆？`,'顆'],[`一張桌子坐 ${a} 人。`,`${b} 張桌子可以坐幾人？`,'人'],
  [`一包餅乾有 ${a} 片，<br>買了 ${b} 包。`,'一共有幾片？','片'],[`${nm()}每天看 ${a} 頁故事書。`,`${b} 天看了幾頁？`,'頁'],[`一串葡萄有 ${a} 顆。`,`${b} 串有幾顆？`,'顆']]);
  return {q:story(c[0],c[1]),a:N(a*b,c[2]),e:`一份是 ${a}，有 ${b} 份：<br>${a} × ${b} = <b>${a*b}</b> ${c[2]}`}},
arr(){const a=pick(T.filter(x=>x>1)),b=R(2,6),em=pick(['🍎','⭐','🍓','🚗','🎈','🐟','🧁','🌼']);
  let svg='';for(let i=0;i<b;i++)for(let j=0;j<a;j++)svg+=`<text x="${j*30+15}" y="${i*30+24}" text-anchor="middle" font-size="22">${em}</text>`;
  const fig=`<svg class="fig wide" viewBox="0 0 ${a*30} ${b*30+4}" role="img" aria-hidden="true">${svg}</svg>`;
  if(Math.random()<.5)return {q:lead('看圖算算看')+`<div class="ask">一排有 ${a} 個，有 ${b} 排。<br>一共有幾個？</div>`,fig,a:N(a*b,'個'),e:`${b} 排，每排 ${a} 個，就是 ${b} 個 ${a}：<br>${a} × ${b} = <b>${a*b}</b> 個`};
  return {q:lead('看圖選算式')+`<div class="ask">一排有 ${a} 個，有 ${b} 排。<br>哪一個算式可以算出一共有幾個？</div>`,fig,a:MC(`${a} × ${b}`,[`${a} + ${b}`,`${a} × ${b+1}`,`${a+1} × ${b}`]),e:`每排 ${a} 個，有 ${b} 排，就是 ${b} 個 ${a}：<b>${a} × ${b}</b> = ${a*b}`}},
skip(){const a=pick(T.filter(x=>x>1)),s0=R(1,5),seq=[0,1,2,3,4].map(i=>a*(s0+i)),k=R(1,4);
  return {q:lead(`跳著數：${a} 的乘法`)+`<div class="big2">${seq.map((x,i)=>i===k?'□':x).join('、')}</div><div class="ask">□ 裡是多少？</div>`,a:N(seq[k]),e:`${a} 的乘法每次多 ${a}：<br>${a} × ${s0+k} = <b>${seq[k]}</b>`}},
comm(){const A=T.filter(x=>x>1);
  if(Math.random()<.55){ // a × b = c × □（乘積一樣，換成另一組九九）
    for(let k=0;k<40;k++){const a=pick(A),b=R(2,9),p=a*b;const cs=[2,3,4,5,6,7,8,9].filter(c=>c!==a&&c!==b&&p%c===0&&p/c>=2&&p/c<=9&&p/c!==a&&p/c!==b);
      if(cs.length){const c=pick(cs);return {q:fill(`${a} × ${b} = ${c} × □`),a:N(p/c),e:`先算左邊：${a} × ${b} = ${p}<br>再想 ${c} 的乘法：${c} × ${p/c} = ${p}，□ 是 <b>${p/c}</b>`}}}}
  const a=pick(A),b=R(2,7);
  if(Math.random()<.5)return {q:fill(`${a} × ${b} + ${a} = ${a} × □`),a:N(b+1),e:`${b} 個 ${a}，再多 1 個 ${a}，就是 ${b+1} 個 ${a}：<br>□ 是 <b>${b+1}</b>（${a} × ${b+1} = ${a*(b+1)}）`};
  const c=b+2;return {q:fill(`${a} × ${c} − ${a} = ${a} × □`),a:N(c-1),e:`${c} 個 ${a}，拿走 1 個 ${a}，剩 ${c-1} 個 ${a}：<br>□ 是 <b>${c-1}</b>（${a} × ${c-1} = ${a*(c-1)}）`}},
table(){const r=pick(T.filter(x=>x>0)),c=R(1,9);let t='';const W=10*28;
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){const x=j*28,y=i*28;const hd=i===0||j===0;const val=i===0&&j===0?'×':i===0?j:j===0?i:(i===r&&j===c?'?':i*j);
    const cls=i===r&&j===c?'f-tq':hd?'f-th':i===r?'f-tr':'f-td';t+=`<rect x="${x}" y="${y}" width="28" height="28" class="${cls}"/><text x="${x+14}" y="${y+19}" text-anchor="middle" class="f-tt${i===r&&j===c?' q':''}">${val}</text>`}
  const fig=`<svg class="fig wide" viewBox="-1 -1 ${W+2} ${W+2}" role="img" aria-hidden="true">${t}</svg>`;
  return {q:lead('看九九乘法表')+`<div class="ask">表中「?」是多少？</div>`,fig,a:N(r*c),e:`「?」在 ${r} 那一排、${c} 那一行：<br>${r} × ${c} = <b>${r*c}</b>`}},
cmp(){const a=pick(T),b=R(1,9),c=pick(T),d=R(1,9);return {q:CQ(`${a} × ${b} ○ ${c} × ${d}`),a:CMP(a*b,c*d),e:`先算出來：${a} × ${b} = ${a*b}，${c} × ${d} = ${c*d}。<br>所以填 ${a*b>c*d?'＞':a*b<c*d?'＜':'＝'}`}},
}}
const m258=mulGens([2,5,4,8]), m3697=mulGens([3,6,9,7,1,0]), mAll=mulGens([2,3,4,5,6,7,8,9]);
/* ======================================================
   考卷題型：乘法（二上）——題目原創，只借題型
   重點：被乘數寫「一份有多少」、乘數寫「有幾份」（一盤 3 個，7 盤 → 3 × 7）
   ====================================================== */
const SCN=[ // 情境：s 一份的句子（A 會換成數字）、n 份的量詞、u 東西的量詞、em 圖
  {s:'一盤蛋糕有 A 個',n:'盤',u:'個',em:'🧁'},{s:'一盒壽司有 A 個',n:'盒',u:'個',em:'🍣'},
  {s:'一盤餅乾有 A 塊',n:'盤',u:'塊',em:'🍪'},{s:'一盒水蜜桃有 A 顆',n:'盒',u:'顆',em:'🍑'},
  {s:'一根糖葫蘆有 A 顆草莓',n:'根',u:'顆',em:'🍓'},{s:'一桶炸雞有 A 塊',n:'桶',u:'塊',em:'🍗'},
  {s:'一袋糖果有 A 顆',n:'袋',u:'顆',em:'🍬'},{s:'一串葡萄有 A 顆',n:'串',u:'顆',em:'🍇'},
  {s:'一個花盆種了 A 朵花',n:'個花盆',u:'朵',em:'🌷'},{s:'一籃蘋果有 A 顆',n:'籃',u:'顆',em:'🍎'},
  {s:'一包貼紙有 A 張',n:'包',u:'張',em:'⭐'},{s:'一個魚缸有 A 條魚',n:'個魚缸',u:'條',em:'🐟'}];
const scn=(a,b)=>{const c=pick(SCN);return Object.assign({},c,{st:c.s.replace('A',a)+'，<br>有 '+b+' '+c.n+'。',ask:`一共有幾${c.u}？`})};
const plusN=(a,k)=>Array(k).fill(a).join(' + ');
const ORDER=(a,b,n,u)=>`一${n}有 ${a} ${u}，有 ${b} ${n}，就是 ${b} 個 ${a}。<br>先寫一份有多少（${a}），再寫有幾份（${b}）：<b>${a} × ${b}</b> = ${a*b}`;
function groupsFig(a,b,em){ // b 個框，每框 a 個
  const cols=a<=5?a:Math.ceil(a/2),rows=a<=5?1:2,C=24,bw=cols*C+12,bh=rows*C+12,per=b<=4?b:Math.ceil(b/2),G=10;let s='';
  for(let k=0;k<b;k++){const X=(k%per)*(bw+G),Y=Math.floor(k/per)*(bh+G);s+=`<rect x="${X}" y="${Y}" width="${bw}" height="${bh}" rx="12" fill="#FFF4DC" stroke="#E0A040" stroke-width="2"/>`;
    for(let i=0;i<a;i++)s+=`<text x="${X+6+(i%cols)*C+C/2}" y="${Y+6+Math.floor(i/cols)*C+19}" text-anchor="middle" font-size="19">${em}</text>`}
  const W=per*(bw+G)-G,H=Math.ceil(b/per)*(bh+G)-G;return `<svg class="fig wide" viewBox="-2 -2 ${W+4} ${H+4}" role="img" aria-hidden="true">${s}</svg>`}
function mxGens(T){const A=T.filter(x=>x>1),ab=()=>{let a,b;do{a=pick(A);b=R(2,9)}while(a===b);return [a,b]};return {
say(){const [a,b]=ab();const ok=[`${a} 的 ${b} 倍`,`${b} 個 ${a}`,`${a} 有 ${b} 個`],no=[`${b} 的 ${a} 倍`,`${a} 個 ${b}`,`${b} 有 ${a} 個`];
  const c=Math.random()<.5?scn(a,b):null,head=c?story(c.st,'下面哪一個說法是正確的？'):`<div class="big2">${plusN(a,b)}</div>`;
  if(c||Math.random()<.5)return {q:lead(c?'選出正確的說法':'和哪一個說法一樣？')+head,a:MC(pick(ok),no),e:`${b} 個 ${a} 加起來，可以說「${b} 個 ${a}」、「${a} 有 ${b} 個」，也就是「${a} 的 ${b} 倍」，寫成 ${a} × ${b}。<br>「${b} 的 ${a} 倍」是 ${a} 個 ${b}，不一樣喔！`};
  return {q:lead('哪一個說法<b>不一樣</b>？')+head,a:MC(pick(no),ok),e:`${plusN(a,b)} 是 ${b} 個 ${a}，也就是「${a} 的 ${b} 倍」、「${a} 有 ${b} 個」。<br>「${b} 的 ${a} 倍」、「${a} 個 ${b}」說的是另一種，所以不一樣。`}},
pickx(){const [a,b]=ab(),c=scn(a,b),t=R(0,2);
  if(t===0)return {q:lead('選出正確的算式')+story(c.st,c.ask),a:MC(`${a} × ${b}`,[`${b} × ${a}`,`${a} + ${b}`,b>2?plusN(a,b-1):`${a} × ${b+1}`]),e:ORDER(a,b,c.n,c.u)};
  if(t===1)return {q:lead('選出正確的加法算式')+story(c.st,c.ask),a:MC(plusN(a,b),[plusN(b,a),plusN(a,b-1),plusN(a,b+1)]),e:`有 ${b} ${c.n}，就是 ${b} 個 ${a} 加起來：<br><b>${plusN(a,b)}</b> = ${a*b}`};
  return {q:lead('選出正確的算式和答案')+story(c.st,c.ask),a:MC(`${a} × ${b} = ${a*b}`,[`${b} × ${a} = ${a*b}`,`${a} + ${b} = ${a+b}`,`${a} × ${b} = ${a*(b+1)}`]),e:ORDER(a,b,c.n,c.u)}},
pic(){const [a,b]=ab(),c=pick(SCN);const fig=groupsFig(a,b,c.em);
  if(Math.random()<.6)return {q:lead('看圖選乘法算式')+`<div class="ask">一${c.n}有 ${a} ${c.u}，有 ${b} ${c.n}。<br>哪一個算式是對的？</div>`,fig,a:MC(`${a} × ${b}`,[`${b} × ${a}`,`${a} + ${b}`,`${a+1} × ${b}`]),e:ORDER(a,b,c.n,c.u)};
  return {q:lead('看圖寫出乘法算式')+`<div class="ask">每一${c.n}一樣多。<br>一共有幾${c.u}？</div>`,fig,a:M([{v:a},{v:b,pre:'×'},{v:a*b,pre:'=',suf:c.u}]),e:`數一數：一${c.n}有 ${a} ${c.u}，有 ${b} ${c.n}。<br>${ORDER(a,b,c.n,c.u).split('<br>')[1]}`}},
times(){const [a,b]=ab(),c=scn(a,b),t=R(0,2);
  if(t===0)return {q:lead('填填看')+story(c.st,c.ask),a:M([{v:b,pre:`${a} 的`,suf:'倍'},{v:a*b,pre:'是',suf:c.u}]),e:`${b} 個 ${a} 就是 ${a} 的 <b>${b}</b> 倍，${a} × ${b} = <b>${a*b}</b>`};
  if(t===1)return {q:lead('寫出乘法算式')+story(c.st,c.ask),a:M([{v:a},{v:b,pre:'×'},{v:a*b,pre:'=',suf:c.u}]),e:ORDER(a,b,c.n,c.u)};
  return {q:lead('填填看')+story(c.st,c.ask),a:M([{v:b,pre:`${a} ×`},{v:a*b,pre:'=',suf:c.u}]),e:ORDER(a,b,c.n,c.u)}},
terms(){const [a,b]=ab();
  if(Math.random()<.65)return {q:lead('填填看')+`<div class="big">${a} × ${b} = ${a*b}</div><div class="ask">被乘數、乘數、積各是多少？</div>`,a:M([{v:a,pre:'被乘數'},{v:b,pre:'乘數'},{v:a*b,pre:'積'}]),e:`寫在 × 前面的是<b>被乘數</b> ${a}，後面的是<b>乘數</b> ${b}，算出來的答案叫做<b>積</b> ${a*b}。`};
  return {q:`<div class="ask">被乘數是 ${a}，乘數是 ${b}，<br>積是多少？</div>`,a:N(a*b),e:`被乘數 × 乘數 = 積：<br>${a} × ${b} = <b>${a*b}</b>`}},
diff(){const a=pick(A);let b,c;do{b=R(1,9);c=R(1,9)}while(Math.abs(b-c)<1||b===c);const more=b>c,d=Math.abs(b-c),w=more?'多':'少';
  if(Math.random()<.5)return {q:lead('想一想')+`<div class="ask">「${a} × ${b}」比「${a} × ${c}」<br>${w}幾個 ${a}？</div>`,a:N(d,'個'),e:`${a} × ${b} 是 ${b} 個 ${a}，${a} × ${c} 是 ${c} 個 ${a}。<br>${Math.max(b,c)} − ${Math.min(b,c)} = <b>${d}</b>，${w} ${d} 個 ${a}`};
  return {q:lead('填填看')+`<div class="ask">${a} × ${b} 比 ${a} × ${c} ${w}幾個 ${a}？<br>也就是${w}多少？</div>`,a:M([{v:d,pre:w,suf:`個 ${a}`},{v:d*a,pre:`也就是${w}`}]),e:`${w} ${d} 個 ${a}，也就是 ${a} × ${d} = <b>${a*d}</b>。<br>（${a*b} 和 ${a*c} 差 ${a*d}）`}},
same(){const facs=p=>{const r=[];for(let x=2;x<=9;x++)if(p%x===0&&p/x>=2&&p/x<=9)r.push(`${x} × ${p/x}`);return r};
  for(let k=0;k<40;k++){const a=pick(A),b=R(2,9),p=a*b,ok=facs(p);if(ok.length<2)continue;
    const no=[];[[a,b+1],[a+1,b],[a,b-1],[a-1,b],[b,a+1],[b+1,a]].forEach(([x,y])=>{const h=`${x} × ${y}`;if(x>=2&&x<=9&&y>=2&&y<=9&&x*y!==p&&!no.includes(h))no.push(h)});if(no.length<3)continue;
    const s=shuffle(ok),n=shuffle(no),J=(x,y)=>`${x} 和 ${y}`;
    if(Math.random()<.5)return {q:lead('找答案相同的算式')+`<div class="big">${p}</div><div class="ask">哪兩個算式的答案都是 ${p}？</div>`,a:MC(J(s[0],s[1]),[J(s[0],n[0]),J(n[1],s[1]),J(n[0],n[2])]),e:`算算看：${ok.join('、')} 都是 ${p}。<br>答案是 <b>${J(s[0],s[1])}</b>`};
    return {q:lead('找答案相同的算式')+`<div class="big">${a} × ${b}</div><div class="ask">哪一個算式的答案一樣？</div>`,a:MC(ok.find(x=>x!==`${a} × ${b}`),n.slice(0,3)),e:`${a} × ${b} = ${p}，${ok.filter(x=>x!==`${a} × ${b}`).join('、')} 也是 ${p}。`}}
  return {q:calc(`${A[0]} × 6`),a:N(A[0]*6),e:`${A[0]} × 6 = <b>${A[0]*6}</b>`}},
most(){const big=Math.random()<.5,L=[],ps=new Set();let k=0;while(L.length<4&&k++<200){const a=pick(T.filter(x=>x>1)),b=R(3,9),p=a*b;if(!ps.has(p)&&a!==b){ps.add(p);L.push([a,b,p])}}
  const t=L.slice().sort((x,y)=>big?y[2]-x[2]:x[2]-y[2])[0],S=x=>`${x[0]} × ${x[1]}`;
  return {q:lead('想一想')+`<div class="ask">哪一個算式的答案最${big?'大':'小'}？</div>`,a:MC(S(t),L.filter(x=>x!==t).map(S)),e:`先算出來：${L.map(x=>`${S(x)} = ${x[2]}`).join('，')}。<br>最${big?'大':'小'}的是 <b>${S(t)}</b>`}},
row(){const a=pick(A),ks=shuffle([1,2,3,4,5,6,7,8,9]).slice(0,6).sort((x,y)=>x-y),q=R(0,5);const C=54,W0=58,H=30;let s='';
  ['算式','答案'].forEach((h,i)=>{s+=`<rect x="0" y="${i*H}" width="${W0}" height="${H}" class="f-th"/><text x="${W0/2}" y="${i*H+20}" text-anchor="middle" class="f-tt">${h}</text>`;
    ks.forEach((k,j)=>{const x=W0+j*C,isQ=i===1&&j===q,v=i===0?`${a}×${k}`:isQ?'?':a*k;s+=`<rect x="${x}" y="${i*H}" width="${C}" height="${H}" class="${isQ?'f-tq':i===0?'f-th':'f-td'}"/><text x="${x+C/2}" y="${i*H+20}" text-anchor="middle" class="f-tt${isQ?' q':''}">${v}</text>`})});
  const fig=`<svg class="fig wide" viewBox="-1 -1 ${W0+6*C+2} ${2*H+2}" role="img" aria-hidden="true">${s}</svg>`;
  return {q:lead(`完成 ${a} 的乘法表`)+`<div class="ask">表中「?」是多少？</div>`,fig,a:N(a*ks[q]),e:`${a} × ${ks[q]} = <b>${a*ks[q]}</b>`}},
}}
/* 寫算式的多格題要孩子自己寫，不轉成選擇題（nomc） */
const noMC=o=>{Object.keys(o).forEach(k=>{const f=o[k];o[k]={[k](){const q=f();if(q.a.t==='multi')q.nomc=true;return q}}[k]});return o};
const mx258=noMC(mxGens([2,5,4,8])),mx3697=noMC(mxGens([3,6,9,7])),mxAll=noMC(mxGens([2,3,4,5,6,7,8,9]));
/* 考卷應用題：寫出乘法算式（一份的量 × 份數）、材料表、再多買一份（之後併進 NB） */
const RECIPE=[
  {t:'包 1 顆粽子要用：',it:[['葉子','片'],['花生','顆'],['肉','塊'],['香菇','朵']],ask:(n,x)=>`包 ${n} 顆粽子，一共要用幾${x[1]}${x[0]}？`},
  {t:'1 束花裡有：',it:[['玫瑰','朵'],['百合','朵'],['小雛菊','朵'],['葉子','片']],ask:(n,x)=>`${n} 束花，一共有幾${x[1]}${x[0]}？`},
  {t:'做 1 個三明治要用：',it:[['吐司','片'],['火腿','片'],['起司','片'],['番茄','片']],ask:(n,x)=>`做 ${n} 個三明治，一共要用幾${x[1]}${x[0]}？`},
  {t:'1 串水果串有：',it:[['草莓','顆'],['香蕉','片'],['葡萄','顆'],['奇異果','片']],ask:(n,x)=>`${n} 串水果串，一共有幾${x[1]}${x[0]}？`}];
const WEQ=[ // 寫出乘法算式的應用題
  (a,b)=>[`一個橡皮擦長 ${a} 公分，<br>${b} 個橡皮擦接起來一樣長。`,'一共長幾公分？','公分','個橡皮擦',`${a} 公分`],
  (a,b)=>[`一罐柳橙汁可以倒 ${a} 杯，<br>買了 ${b} 罐。`,'一共可以倒幾杯？','杯','罐',`${a} 杯`],
  (a,b)=>[`戶外教學分組，<br>一組有 ${a} 個人，有 ${b} 組。`,'一共有幾個人？','個人','組',`${a} 個人`],
  (a,b)=>[`一瓶牛奶可以倒滿 ${a} 個杯子，<br>媽媽買了 ${b} 瓶。`,'一共可以倒滿幾個杯子？','個','瓶',`${a} 個`],
  (a,b)=>[`一張桌子坐 ${a} 個小朋友，<br>坐滿了 ${b} 張桌子。`,'一共坐了幾個小朋友？','個','張桌子',`${a} 個`],
  (a,b)=>[`一隻手有 5 根手指，<br>${b} 隻手。`,'一共有幾根手指？','根','隻手','5 根',5],
  (a,b)=>[`一臺腳踏車有 2 個輪子，<br>停了 ${b} 臺腳踏車。`,'一共有幾個輪子？','個','臺','2 個',2]];
const NBX={
  weq(){let [a,b]=[R(2,9),R(2,9)];const f=pick(WEQ);let w=f(a,b);if(w[5]){a=w[5];w=f(a,b)}if(a===b)return NB.weq();
    return {q:lead('寫出乘法算式，再算算看')+story(w[0],w[1]),a:M([{v:a},{v:b,pre:'×'},{v:a*b,pre:'=',suf:w[2]}]),e:`一${w[3].replace(/^個/,'')}是 ${w[4]}，有 ${b} ${w[3]}：<br>先寫一份的 ${a}，再寫幾份 ${b}：<b>${a} × ${b} = ${a*b}</b> ${w[2]}`}},
  recipe(){const r=pick(RECIPE),v=r.it.map(()=>R(2,9)),i=R(0,3),n=R(2,9),x=r.it[i];if(v[i]===n)return NB.recipe();
    const st=r.t+'<br>'+r.it.map((y,j)=>`${y[0]} ${v[j]} ${y[1]}`).join('、<br>');
    const e=`1 份要 ${v[i]} ${x[1]}${x[0]}，${n} 份就是 ${n} 個 ${v[i]}：<br><b>${v[i]} × ${n} = ${v[i]*n}</b> ${x[1]}`;
    if(Math.random()<.5)return {q:lead('寫出乘法算式，再算算看')+story(st,r.ask(n,x)),a:M([{v:v[i]},{v:n,pre:'×'},{v:v[i]*n,pre:'=',suf:x[1]}]),e};
    return {q:story(st,r.ask(n,x)),a:N(v[i]*n,x[1]),e:`只要看${x[0]}，其他的不用算。<br>`+e}},
  oneMore(){const a=R(3,9),b=R(3,8),more=Math.random()<.6,c=more?b+1:b-1;
    return {q:story(`一瓶牛奶可以倒滿 ${a} 個杯子。<br>媽媽本來要買 ${b} 瓶，<br>後來${more?'再多買':'少買了'} 1 瓶。`,'一共可以倒滿幾個杯子？'),a:N(a*c,'個'),e:`先算買了幾瓶：${b} ${more?'+':'−'} 1 = ${c} 瓶<br>再算杯子：${a} × ${c} = <b>${a*c}</b> 個`}},
};
Object.assign(g2,{
cmm(){const t=R(0,2);if(t===0){const m=R(1,9);return {q:conv(`${m} 公尺 = □ 公分`),a:N(m*100,'公分'),e:`1 公尺 = 100 公分。<br>${m} 公尺 = <b>${m*100}</b> 公分`}}
  const m=R(1,8),c=R(1,99);if(t===1)return {q:conv(`${m} 公尺 ${c} 公分 = □ 公分`),a:N(m*100+c,'公分'),e:`${m} 公尺是 ${m*100} 公分，再加 ${c} 公分。<br>${m*100} + ${c} = <b>${m*100+c}</b> 公分`};
  return {q:conv(`${m*100+c} 公分 = □ 公尺 □ 公分`),a:M([{v:m,suf:'公尺'},{v:c,suf:'公分'}]),e:`每 100 公分是 1 公尺。<br>${m*100+c} 公分 = <b>${m} 公尺 ${c} 公分</b>`}},
len(){const a=R(12,85),b=R(8,60);if(Math.random()<.5)return {q:story(`紅緞帶長 ${a} 公分，<br>藍緞帶長 ${b} 公分。<br>把兩條接起來。`,'一共長幾公分？'),a:N(a+b,'公分'),e:`接起來，用加法：<br>${a} + ${b} = <b>${a+b}</b> 公分`};
  const c=a+b;return {q:story(`一條繩子長 ${c} 公分，<br>剪掉 ${b} 公分。`,'還剩幾公分？'),a:N(a,'公分'),e:`剪掉，用減法：<br>${c} − ${b} = <b>${a}</b> 公分`}},
clock(){const h=R(1,12),m=5*R(0,11);return {q:`<div class="ask">時鐘上是幾時幾分？</div>`,fig:clock(h,m),a:M([{v:h,suf:'時'},{v:m,suf:'分'}]),e:`短針看「幾時」：是 ${h} 時。<br>長針看「幾分」：長針指著 ${m/5||12}，是 ${m} 分。<br>答案：<b>${h} 時 ${m} 分</b>`}},
dur(){if(Math.random()<.4){const hh=R(1,2),mm=5*R(1,11);return {q:conv(`${hh} 小時 ${mm} 分 = □ 分`),a:N(hh*60+mm,'分'),e:`1 小時是 60 分。<br>${hh} 小時是 ${hh*60} 分，再加 ${mm} 分 = <b>${hh*60+mm}</b> 分`}}
  const h=R(7,11),m1=5*R(0,6),m2=m1+5*R(2,(55-m1)/5);return {q:story(`${nm()} ${h} 時 ${m1} 分開始寫功課，<br>${h} 時 ${m2} 分寫完。`,'寫了幾分鐘？'),a:N(m2-m1,'分鐘'),e:`都是 ${h} 時，只要看分：<br>${m2} − ${m1} = <b>${m2-m1}</b> 分鐘`}},
days(){const t=R(0,2);if(t===0){const w=R(2,5),d=R(1,6);return {q:`<div class="ask">${w} 星期又 ${d} 天，<br>一共是幾天？</div>`,a:N(w*7+d,'天'),e:`1 星期有 7 天。<br>7 × ${w} = ${7*w}，${7*w} + ${d} = <b>${w*7+d}</b> 天`}}
  if(t===1){const d=R(2,3);return {q:`<div class="ask">${d} 天一共有幾小時？</div>`,a:N(d*24,'小時'),e:`1 天有 24 小時。<br>24 × ${d} = <b>${d*24}</b> 小時`}}
  const y=R(1,2),mo=R(1,11);return {q:`<div class="ask">${y} 年 ${mo} 個月，<br>一共是幾個月？</div>`,a:N(y*12+mo,'個月'),e:`1 年有 12 個月。<br>12 × ${y} = ${12*y}，${12*y} + ${mo} = <b>${y*12+mo}</b> 個月`}},
change(){const pay=pick([100,100,500,1000]);const p=R(Math.floor(pay*.2),pay-5);const it=pick(['鉛筆盒','故事書','玩具車','水壺','拼圖']);
  return {q:story(`${nm()}帶了 ${pay} 元，<br>買一個 ${p} 元的${it}。`,'要找回多少元？'),a:N(pay-p,'元'),e:`付的錢減掉東西的價錢：<br>${pay} − ${p} = <b>${pay-p}</b> 元`}},
two(){const a=R(20,45),b=R(3,15),c=R(2,18);return {q:story(`公車上有 ${a} 人。<br>到站後，下車 ${b} 人，<br>又上車 ${c} 人。`,'現在車上有幾人？'),a:N(a-b+c,'人'),e:`先減掉下車的，再加上上車的：<br>${a} − ${b} + ${c} = <b>${a-b+c}</b> 人`}},
mulplus(){const a=R(3,9),b=R(3,9),c=R(1,a-1);return {q:story(`每排放 ${a} 張椅子，<br>放了 ${b} 排，<br>還多出 ${c} 張。`,'一共有幾張椅子？'),a:N(a*b+c,'張'),e:`先算排好的：${a} × ${b} = ${a*b}。<br>再加多出的：${a*b} + ${c} = <b>${a*b+c}</b> 張`}},
share(){const k=R(2,5),e=R(2,9);return {q:story(`有 ${k*e} 顆糖果，<br>分給 ${k} 個人，每人一樣多。`,'每人分到幾顆？'),a:N(e,'顆'),e:`想一想：${k} × 多少 = ${k*e}？<br>${k} × ${e} = ${k*e}，每人 <b>${e}</b> 顆`}},
unitfrac(){const d=pick([2,3,4,6,8]);return {q:story(`一個蛋糕切成 ${d} 塊一樣大的，<br>吃掉 1 塊（塗顏色的那塊）。`,'吃掉的是蛋糕的幾分之幾？'),fig:pie(1,d),a:F(1,d),e:`一樣大的 ${d} 塊裡的 1 塊，<br>就是 ${d} 分之 1：${fr(1,d)}`}},
});

/* ======================================================
   三年級（短句、課本用語）
   ====================================================== */
const g3={
place(){if(Math.random()<.5){const a=R(1,9),b=R(0,9),c=R(0,9),d=R(0,9);const v=a*1000+b*100+c*10+d;const P=pvFig([a,b,c,d]);return {q:lead('數數看')+`<div class="ask">${P.ask}</div>`,fig:P.fig,a:N(v,P.u),e:`${P.e}<br>${a*1000} + ${b*100} + ${c*10} + ${d} = <b>${v}</b>`}}
  let n,k,dg;do{n=R(1001,9999);k=R(0,3);dg=Math.floor(n/10**k)%10}while(dg===0);const nm2=['個','十','百','千'][k];
  return {q:`<div class="big">${n}</div><div class="ask">${nm2}位上的 ${dg}，代表多少？</div>`,a:N(dg*10**k),e:`${nm2}位上的 ${dg} 是 ${dg} 個${nm2==='個'?'一':nm2}，代表 <b>${dg*10**k}</b>`}},
add(){const a=R(1200,6000),b=R(800,9999-a);return {q:vcalc(a,'+',b),a:N(a+b),e:`位數對齊，從個位加起，滿 10 進 1。<br>答案是 <b>${a+b}</b>`}},
sub(){const a=R(2000,9999),b=R(500,a-100);return {q:vcalc(a,'−',b),a:N(a-b),e:`位數對齊，從個位減起，不夠減就跟前一位借 1。<br>答案是 <b>${a-b}</b>`}},
cmp(){const a=R(1000,9999),b=Math.random()<.5?Math.floor(a/1000)*1000+R(0,999):R(1000,9999);return {q:CQ(`${a} ○ ${b}`),a:CMP(a,b),e:`先比千位，一樣再比百位、十位、個位。`}},
word(){const t=R(0,5);const [p,q2]=two();
  if(t===0){const a=R(1500,5000),b=R(300,2500);return {q:story(`圖書館本來有 ${a} 本書，<br>今年又買了 ${b} 本。`,'現在一共有幾本？'),a:N(a+b,'本'),e:`本來的加上新買的：<br>${a} + ${b} = <b>${a+b}</b> 本`}}
  if(t===1){const a=R(3000,9000),b=R(800,2800);return {q:story(`一台腳踏車賣 ${a} 元，<br>${p}存了 ${b} 元。`,'還差多少元？'),a:N(a-b,'元'),e:`「還差多少」用減法：<br>${a} − ${b} = <b>${a-b}</b> 元`}}
  if(t===2){const a=R(1200,4000),b=R(800,3500);return {q:story(`運動會上午賣出 ${a} 瓶水，<br>下午又賣出 ${b} 瓶。`,'這一天一共賣出幾瓶？'),a:N(a+b,'瓶'),e:`上午加下午：<br>${a} + ${b} = <b>${a+b}</b> 瓶`}}
  if(t===3){const a=R(1500,6000),b=R(200,1400);return {q:story(`農場有 ${a} 隻雞，<br>鴨比雞少 ${b} 隻。`,'鴨有幾隻？'),a:N(a-b,'隻'),e:`「比雞少」，用雞的數量減 ${b}：<br>${a} − ${b} = <b>${a-b}</b> 隻`}}
  if(t===4){const a=R(1000,5000),b=R(300,3000);return {q:story(`${p}的存錢筒有 ${a} 元，<br>${q2}比${p}多 ${b} 元。`,`${q2}有多少元？`),a:N(a+b,'元'),e:`「比${p}多」，用${p}的錢加 ${b}：<br>${a} + ${b} = <b>${a+b}</b> 元`}}
  const a=R(1200,3000),b=R(300,a-200);return {q:story(`一本書有 ${a} 頁，<br>${p}已經看了 ${b} 頁。`,'還有幾頁沒看？'),a:N(a-b,'頁'),e:`全部減掉看過的：<br>${a} − ${b} = <b>${a-b}</b> 頁`}},
miss(){const a=R(1000,5000),b=R(500,4000);return Math.random()<.5?{q:fill(`□ + ${b} = ${a+b}`),a:N(a),e:`□ = ${a+b} − ${b} = <b>${a}</b>`}:{q:fill(`${a+b} − □ = ${a}`),a:N(b),e:`□ = ${a+b} − ${a} = <b>${b}</b>`}},
m21(){const a=R(12,99),b=R(2,9);return {q:vcalc(a,'×',b),a:N(a*b),e:`拆開來算：${Math.floor(a/10)*10} × ${b} = ${Math.floor(a/10)*10*b}，${a%10} × ${b} = ${a%10*b}。<br>合起來：<b>${a*b}</b>`}},
m31(){const a=R(102,999),b=R(2,9);return {q:vcalc(a,'×',b),a:N(a*b),e:`從個位乘起，有進位要記得加上去。<br>答案是 <b>${a*b}</b>`}},
m10(){const t=R(0,2);if(t===0){const a=R(2,99);return {q:vcalc(a,'×',10),a:N(a*10),e:`乘 10，就在後面加一個 0：<b>${a*10}</b>`}}
  if(t===1){const a=R(2,60);return {q:vcalc(a,'×',100),a:N(a*100),e:`乘 100，就在後面加兩個 0：<b>${a*100}</b>`}}
  const a=R(2,9)*10,b=R(2,9);return {q:vcalc(a,'×',b),a:N(a*b),e:`先算 ${a/10} × ${b} = ${a/10*b}，再加一個 0：<b>${a*b}</b>`}},
mword(){const a=R(15,250),b=R(3,9);const c=pick([[`一張門票 ${a} 元。`,`買 ${b} 張要多少元？`,'元'],[`一箱有 ${a} 瓶水。`,`${b} 箱一共有幾瓶？`,'瓶'],[`${nm()}每天走 ${a} 步。`,`${b} 天一共走幾步？`,'步']]);
  return {q:story(c[0],c[1]),a:N(a*b,c[2]),e:`${a} × ${b} = <b>${a*b}</b> ${c[2]}`}},
mstep(){const a=R(12,60),b=R(3,8),pay=Math.ceil((a*b+1)/100)*100+pick([0,100,500]);return {q:story(`一盒鉛筆 ${a} 元，<br>買了 ${b} 盒，<br>付給老闆 ${pay} 元。`,'老闆要找回多少元？'),a:N(pay-a*b,'元'),e:`先算要付多少：${a} × ${b} = ${a*b} 元。<br>再算找回：${pay} − ${a*b} = <b>${pay-a*b}</b> 元`}},
d1(){const d=R(2,9),q=R(2,Math.random()<.5?9:30);return {q:vdivq(d*q,d),a:N(q),e:`想一想：${d} × 多少 = ${d*q}？<br>${d} × ${q} = ${d*q}，答案是 <b>${q}</b>`}},
drem(){const d=R(2,9),q=R(2,15),r=R(1,d-1);const n=d*q+r;return {q:vdivq(n,d,'用直式算算看：商和餘數各是多少？'),a:M([{v:q,pre:'商'},{v:r,pre:'餘'}]),e:`${d} × ${q} = ${d*q}（最接近 ${n}，又不超過）。<br>${n} − ${d*q} = ${r}，所以商 <b>${q}</b>、餘 <b>${r}</b>。<br>（餘數一定比 ${d} 小）`}},
d3(){const d=R(2,9),q=R(25,Math.floor(999/d));return {q:vdivq(d*q,d),a:N(q),e:`從最高位開始除。<br>驗算：${d} × ${q} = ${d*q}，答案是 <b>${q}</b>`}},
dword(){const d=R(3,9),q=R(3,12),r=R(1,d-1);const n=d*q+r;return {q:story(`有 ${n} 顆彈珠，<br>每 ${d} 顆裝成一袋。`,'可以裝滿幾袋？還剩幾顆？'),a:M([{v:q,pre:'裝滿',suf:'袋'},{v:r,pre:'剩',suf:'顆'}]),e:`${n} ÷ ${d} = ${q} … ${r}<br>裝滿 <b>${q}</b> 袋，剩 <b>${r}</b> 顆`}},
dceil(){const d=R(4,9),q=R(3,9),r=R(1,d-1);const n=d*q+r;return {q:story(`${n} 位同學要坐車去遠足，<br>每輛車最多坐 ${d} 人。`,'最少要幾輛車？'),a:N(q+1,'輛'),e:`${n} ÷ ${d} = ${q} … ${r}<br>坐滿 ${q} 輛，剩下的 ${r} 人也要坐車，<br>所以要 ${q} + 1 = <b>${q+1}</b> 輛`}},
dcheck(){const d=R(3,9),q=R(4,20),r=R(1,d-1);return {q:fill(`□ ÷ ${d} = ${q} … ${r}`),a:N(d*q+r),e:`被除數 = 除數 × 商 + 餘數<br>${d} × ${q} + ${r} = <b>${d*q+r}</b>`}},
fpic(){const d=R(3,10),k=R(1,d-1);const f=Math.random()<.5?bar(k,d):pie(k,d);return {q:`<div class="ask">塗顏色的部分，<br>是全部的幾分之幾？</div>`,fig:f,a:F(k,d),e:`分成一樣大的 ${d} 份，塗了 ${k} 份，<br>就是 ${d} 分之 ${k}：${fr(k,d)}`}},
fcmp(){if(Math.random()<.5){const d=R(4,12);let a=R(1,d-1),b=R(1,d-1);return {q:CQ(`${fr(a,d)} ○ ${fr(b,d)}`),a:CMP(a,b),e:`分母一樣（每份一樣大），分子大的比較大。`}}
  const a=R(2,10);let b;do{b=R(2,10)}while(b===a);return {q:CQ(`${fr(1,a)} ○ ${fr(1,b)}`),a:CMP(b,a),e:`分子都是 1。分母越大，分得越多份，每一份就越小。`}},
fadd(){const d=R(4,12),a=R(1,d-2),b=R(1,d-1-a);return {q:calc(`${fr(a,d)} + ${fr(b,d)}`),a:F(a+b,d),e:`分母一樣，分母不變，分子相加：<br>${a} + ${b} = ${a+b}，答案是 ${fr(a+b,d)}`}},
fsub(){const d=R(4,12),a=R(2,d-1),b=R(1,a-1);return {q:calc(`${fr(a,d)} − ${fr(b,d)}`),a:F(a-b,d),e:`分母一樣，分母不變，分子相減：<br>${a} − ${b} = ${a-b}，答案是 ${fr(a-b,d)}`}},
fone(){const d=R(2,12);if(Math.random()<.5)return {q:fill(`1 = ${fr('□',d)}`),a:N(d),e:`把 1 分成 ${d} 份，${d} 份合起來就是 1：<br>1 = ${fr(d,d)}，□ 是 <b>${d}</b>`};
  const k=R(1,d-1);return {q:`<div class="ask">${k} 個 ${fr(1,d)} 合起來是多少？</div>`,a:F(k,d),e:`${k} 個 ${fr(1,d)} 就是 ${fr(k,d)}`}},
fof(){const d=R(2,8),k=R(1,d-1),u=R(2,9);const n=d*u;return {q:story(`有 ${n} 顆草莓。`,`它的 ${fr(k,d)} 是幾顆？`),a:N(k*u,'顆'),e:`把 ${n} 顆分成一樣多的 ${d} 份，每份 ${n} ÷ ${d} = ${u} 顆。<br>拿 ${k} 份：${u} × ${k} = <b>${k*u}</b> 顆`}},
dcount(){const k=R(3,49);if(Math.random()<.5)return {q:`<div class="ask">${k} 個 0.1 是多少？</div>`,a:N(k/10),e:`10 個 0.1 是 1。<br>${k} 個 0.1 是 <b>${dec(k/10)}</b>`};
  return {q:`<div class="ask">${dec(k/10)} 是幾個 0.1？</div>`,a:N(k,'個'),e:`${dec(k/10)} 裡面有 <b>${k}</b> 個 0.1`}},
dfrac(){const k=R(1,9);if(Math.random()<.5)return {q:lead('寫成小數是多少？')+`<div class="big">${fr(k,10)}</div>`,a:N(k/10),e:`${fr(k,10)} 就是 ${k} 個 0.1，<br>寫成小數是 <b>0.${k}</b>`};
  return {q:fill(`0.${k} = ${fr('□',10)}`),a:N(k),e:`0.${k} 是 ${k} 個 0.1，就是 ${fr(k,10)}。<br>□ 是 <b>${k}</b>`}},
dcmp(){const a=R(1,99),b=Math.random()<.2?a:R(1,99);return {q:CQ(`${dec(a/10)} ○ ${dec(b/10)}`),a:CMP(a,b),e:`先比小數點左邊的整數，一樣再比小數點右邊的數。`}},
dadd(){const a=R(11,79),b=R(11,99-a);return {q:vcalc(dec(a/10),'+',dec(b/10)),a:N((a+b)/10),e:`小數點對齊再相加。<br>答案是 <b>${dec((a+b)/10)}</b>`}},
dsub(){const a=R(30,99),b=R(5,a-1);return {q:vcalc(dec(a/10),'−',dec(b/10)),a:N((a-b)/10),e:`小數點對齊再相減。<br>答案是 <b>${dec((a-b)/10)}</b>`}},
dlen(){const c=R(1,20),m=R(1,9);return {q:conv(`${c} 公分 ${m} 毫米 = □ 公分`),a:N(c+m/10,'公分'),e:`1 毫米 = 0.1 公分，${m} 毫米 = 0.${m} 公分。<br>合起來 <b>${dec(c+m/10)}</b> 公分`}},
mm(){const c=R(2,30),m=R(1,9);if(Math.random()<.5)return {q:conv(`${c} 公分 = □ 毫米`),a:N(c*10,'毫米'),e:`1 公分 = 10 毫米。<br>${c} 公分 = <b>${c*10}</b> 毫米`};
  return {q:conv(`${c*10+m} 毫米 = □ 公分 □ 毫米`),a:M([{v:c,suf:'公分'},{v:m,suf:'毫米'}]),e:`每 10 毫米是 1 公分。<br>${c*10+m} 毫米 = <b>${c} 公分 ${m} 毫米</b>`}},
kg(){const k=R(1,9),g=R(1,999);if(Math.random()<.5)return {q:conv(`${k} 公斤 ${g} 公克 = □ 公克`),a:N(k*1000+g,'公克'),e:`1 公斤 = 1000 公克。<br>${k*1000} + ${g} = <b>${k*1000+g}</b> 公克`};
  return {q:conv(`${k*1000+g} 公克 = □ 公斤 □ 公克`),a:M([{v:k,suf:'公斤'},{v:g,suf:'公克'}]),e:`每 1000 公克是 1 公斤。<br>答案是 <b>${k} 公斤 ${g} 公克</b>`}},
L(){const l=R(1,9),ml=R(1,999);if(Math.random()<.5)return {q:conv(`${l} 公升 ${ml} 毫公升 = □ 毫公升`),a:N(l*1000+ml,'毫公升'),e:`1 公升 = 1000 毫公升。<br>${l*1000} + ${ml} = <b>${l*1000+ml}</b> 毫公升`};
  const a=R(300,900),b=R(200,1500);return {q:story(`水壺裡有 ${a} 毫公升的水，<br>再倒進 ${b} 毫公升。`,'一共有幾毫公升？'),a:N(a+b,'毫公升'),e:`${a} + ${b} = <b>${a+b}</b> 毫公升`}},
sec(){const m=R(1,9),s=R(1,59);if(Math.random()<.5)return {q:conv(`${m} 分 ${s} 秒 = □ 秒`),a:N(m*60+s,'秒'),e:`1 分 = 60 秒。<br>60 × ${m} + ${s} = <b>${m*60+s}</b> 秒`};
  return {q:conv(`${m*60+s} 秒 = □ 分 □ 秒`),a:M([{v:m,suf:'分'},{v:s,suf:'秒'}]),e:`每 60 秒是 1 分。<br>${m*60+s} ÷ 60 = ${m} … ${s}，是 <b>${m} 分 ${s} 秒</b>`}},
tadd(){const h=R(6,10),m=5*R(2,11),add=5*R(3,10);const t=h*60+m+add;return {q:story(`現在是 ${h} 時 ${m} 分。`,`再過 ${add} 分鐘，是幾時幾分？`),a:M([{v:Math.floor(t/60),suf:'時'},{v:t%60,suf:'分'}]),e:`${m} + ${add} = ${m+add} 分${m+add>=60?`，滿 60 分就變成 1 小時`:''}。<br>答案是 <b>${Math.floor(t/60)} 時 ${t%60} 分</b>`}},
};

/* ======================================================
   四年級
   ====================================================== */
const PL=['個','十','百','千','萬','十萬','百萬','千萬','億'];
const g4={
bplace(){const n=R(100000000,999999999);const k=R(4,8);const d=Math.floor(n/10**k)%10;return {q:`<div class="big2">${fmt(n)}</div><div class="ask"><b>${PL[k]}位</b>上的數字是幾？</div>`,a:N(d),e:`從右邊往左數：個、十、百、千、萬、十萬、百萬、千萬、億。<br>${PL[k]}位是 <b>${d}</b>`}},
bwrite(){const y=R(1,9),w=R(1,9999),r=Math.random()<.4?0:R(1,9999);const v=y*1e8+w*1e4+r;return {q:lead('寫成數字是多少？')+`<div class="big2">${y}億${w}萬${r||''}</div>`,a:N(v),e:`億、萬，每 4 位一節：${y} | ${String(w).padStart(4,'0')} | ${String(r).padStart(4,'0')}<br>寫成 <b>${v}</b>`}},
round(){const p=pick([1000,10000]);const n=R(p*3,p*900+R(0,p));const v=Math.round(n/p)*p;const nm3=p===1000?'千':'萬';const nx=Math.floor(n/(p/10))%10;return {q:lead(`四捨五入到<b>${nm3}位</b>，是多少？`)+`<div class="big2">${fmt(n)}</div>`,a:N(v),e:`看${nm3}位的下一位（${p===1000?'百':'千'}位）：是 ${nx}，${nx>=5?'5 以上就進 1（五入）':'4 以下就捨去（四捨）'}。<br>答案是 <b>${fmt(v)}</b>`}},
bcmp(){const a=R(10000000,999999999);const b=Math.random()<.5?a+pick([-1,1])*R(1,9)*10**R(3,6):R(10000000,999999999);return {q:lead('比一比：○ 裡要填 ＞、＜ 還是 ＝？')+`<div class="big2">${fmt(a)} ○ ${fmt(b)}</div>`,a:CMP(a,b),e:`先比位數，位數一樣就從最高位開始比。`}},
bunit(){const t=R(0,3);if(t===0){const x=R(1,9)*10;return {q:`<div class="ask">${x} 個一千萬是幾億？</div>`,a:N(x/10,'億'),e:`10 個一千萬是 1 億。<br>${x} 個一千萬是 <b>${x/10}</b> 億`}}
  if(t===1){const y=R(2,9);return {q:fill(`${y} 億 = □ 個一千萬`,'big2'),a:N(y*10,'個'),e:`1 億 = 10 個一千萬。<br>${y} 億 = <b>${y*10}</b> 個一千萬`}}
  if(t===2)return {q:fill(`1 億 = □ 個一萬`,'big2'),a:N(10000,'個'),e:`1 億 = 10000 萬，<br>也就是 <b>10000</b> 個一萬`};
  const z=R(2,99);return {q:fill(`${z} 萬 = □ 個一千`,'big2'),a:N(z*10,'個'),e:`1 萬 = 10 個一千。<br>${z} 萬 = <b>${z*10}</b> 個一千`}},
m32(){const a=R(102,999),b=R(11,99);return {q:vcalc(a,'×',b),a:N(a*b),e:`${a} × ${b%10} = ${a*(b%10)}<br>${a} × ${Math.floor(b/10)*10} = ${a*Math.floor(b/10)*10}<br>加起來：<b>${a*b}</b>`}},
d2(){const b=R(12,49),q=R(3,Math.floor(999/b));return {q:vdivq(b*q,b),a:N(q),e:`先估商，再驗算：${b} × ${q} = ${b*q}。<br>答案是 <b>${q}</b>`}},
drem2(){const b=R(12,45),q=R(3,Math.floor(900/b)),r=R(1,b-1);const n=b*q+r;return {q:vdivq(n,b,'用直式算算看：商和餘數各是多少？'),a:M([{v:q,pre:'商'},{v:r,pre:'餘'}]),e:`${b} × ${q} = ${b*q}，${n} − ${b*q} = ${r}。<br>商 <b>${q}</b>，餘 <b>${r}</b>`}},
mzero(){if(Math.random()<.5){const a=R(12,99)*10,b=R(2,9)*100;return {q:vcalc(a,'×',b),a:N(a*b),e:`先算 ${a/10} × ${b/100} = ${a/10*b/100}，<br>再在後面補 3 個 0：<b>${a*b}</b>`}}
  const b=R(2,9)*10,q=R(2,90);return {q:vdivq(b*q,b),a:N(q),e:`兩個數都去掉一個 0：${b*q/10} ÷ ${b/10} = <b>${q}</b>`}},
mdword(){if(Math.random()<.5){const a=R(105,480),b=R(12,40);return {q:story(`學校買了 ${b} 個書包，<br>每個 ${a} 元。`,'一共要付多少元？'),a:N(a*b,'元'),e:`${a} × ${b} = <b>${a*b}</b> 元`}}
  const b=R(12,36),q=R(5,30);return {q:story(`${b*q} 本作業簿，<br>平分給 ${b} 個班。`,'每班分到幾本？'),a:N(q,'本'),e:`${b*q} ÷ ${b} = <b>${q}</b> 本`}},
ord(){const t=R(0,5);let q,v,e;
  if(t===0){const a=R(10,99),b=R(2,12),c=R(2,9);q=`${a} + ${b} × ${c}`;v=a+b*c;e=`先乘後加：${b} × ${c} = ${b*c}，${a} + ${b*c} =`}
  else if(t===1){const b=R(2,12),c=R(2,9),a=b*c+R(5,80);q=`${a} − ${b} × ${c}`;v=a-b*c;e=`先乘後減：${b} × ${c} = ${b*c}，${a} − ${b*c} =`}
  else if(t===2){const a=R(5,40),b=R(5,40),c=R(2,9);q=`(${a} + ${b}) × ${c}`;v=(a+b)*c;e=`先算括號：${a} + ${b} = ${a+b}，${a+b} × ${c} =`}
  else if(t===3){const b=R(2,9),qq=R(2,12),c=R(5,60);q=`${b*qq} ÷ ${b} + ${c}`;v=qq+c;e=`先除後加：${b*qq} ÷ ${b} = ${qq}，${qq} + ${c} =`}
  else if(t===4){const c=R(2,9),qq=R(2,12),a=qq+R(5,60);q=`${a} − ${c*qq} ÷ ${c}`;v=a-qq;e=`先除後減：${c*qq} ÷ ${c} = ${qq}，${a} − ${qq} =`}
  else {const a=R(3,12),b=R(3,12),c=R(2,9),d=R(2,9);if(a*b<c*d)return g4.ord();q=`${a} × ${b} − ${c} × ${d}`;v=a*b-c*d;e=`兩邊先乘：${a*b} − ${c*d} =`}
  return {q:calc(q),a:N(v),e:e+` <b>${v}</b><br>（先算括號，再算乘除，最後算加減）`}},
par(){const c=R(2,9),qq=R(3,15),b=R(5,50),a=c*qq+b;return {q:calc(`(${a} − ${b}) ÷ ${c}`),a:N(qq),e:`先算括號：${a} − ${b} = ${a-b}<br>再算 ${a-b} ÷ ${c} = <b>${qq}</b>`}},
w4(){const t=R(0,1);if(t===0){const a=R(12,45),b=R(3,9),pay=Math.ceil((a*b+1)/100)*100+pick([0,100]);return {q:story(`一枝色筆 ${a} 元，<br>買 ${b} 枝，付了 ${pay} 元。`,'要找回多少元？')+`<div class="tip">試著列成一個算式</div>`,a:N(pay-a*b,'元'),e:`${pay} − ${a} × ${b}<br>= ${pay} − ${a*b} = <b>${pay-a*b}</b> 元`}}
  let a,b,c;do{a=R(3,9);b=R(4,9);c=R(2,6)}while((a*b)%c);return {q:story(`一盒有 ${a} 個杯子蛋糕，<br>${nm()}買了 ${b} 盒，<br>平分給 ${c} 個小組。`,'每組分到幾個？')+`<div class="tip">試著列成一個算式</div>`,a:N(a*b/c,'個'),e:`${a} × ${b} ÷ ${c}<br>= ${a*b} ÷ ${c} = <b>${a*b/c}</b> 個`}},
easy(){const t=R(0,3),k=R(3,19);
  if(t===0)return {q:calc(`25 × ${k} × 4`)+`<div class="tip">找一找，哪兩個數先乘比較好算？</div>`,a:N(100*k),e:`先算 25 × 4 = 100，<br>再算 100 × ${k} = <b>${100*k}</b>`};
  if(t===1)return {q:calc(`125 × ${k} × 8`)+`<div class="tip">找一找，哪兩個數先乘比較好算？</div>`,a:N(1000*k),e:`先算 125 × 8 = 1000，<br>再算 1000 × ${k} = <b>${1000*k}</b>`};
  if(t===2){const a=R(11,89),b=R(11,89),c=100-b;return {q:calc(`${a} + ${b} + ${c}`)+`<div class="tip">找一找，哪兩個數先加比較好算？</div>`,a:N(a+100),e:`先算 ${b} + ${c} = 100，<br>再加 ${a}：<b>${a+100}</b>`}}
  return {q:calc(`50 × ${k} × 2`)+`<div class="tip">找一找，哪兩個數先乘比較好算？</div>`,a:N(100*k),e:`先算 50 × 2 = 100，<br>再算 100 × ${k} = <b>${100*k}</b>`}},
dist(){const t=R(0,2),a=R(12,89);
  if(t===0){const b=R(11,89),c=100-b;return {q:calc(`${b} × ${a} + ${c} × ${a}`),a:N(100*a),e:`都有 × ${a}，可以合起來：<br>(${b} + ${c}) × ${a} = 100 × ${a} = <b>${100*a}</b>`}}
  if(t===1)return {q:calc(`${a} × 99 + ${a}`),a:N(100*a),e:`${a} × 99 + ${a} × 1<br>= ${a} × 100 = <b>${100*a}</b>`};
  return {q:calc(`${a} × 101 − ${a}`),a:N(100*a),e:`${a} × 101 − ${a} × 1<br>= ${a} × 100 = <b>${100*a}</b>`}},
toMix(){const d=R(2,9),w=R(1,5),r=R(1,d-1);const n=d*w+r;return {q:lead('化成帶分數')+`<div class="big">${fr(n,d)}</div>`,a:F(n,d,{mix:true,needMix:true}),e:`${n} ÷ ${d} = ${w} … ${r}<br>所以 ${fr(n,d)} = ${fr(r,d,w)}`}},
toImp(){const d=R(2,9),w=R(1,5),r=R(1,d-1);return {q:lead('化成假分數')+`<div class="big">${fr(r,d,w)}</div>`,a:F(w*d+r,d),e:`${w} = ${fr(w*d,d)}<br>${fr(w*d,d)} + ${fr(r,d)} = ${fr(w*d+r,d)}`}},
fadd(){const d=R(3,9);const w1=R(0,3),w2=R(1,3),r1=R(1,d-1),r2=R(1,d-1);const n=w1*d+r1+w2*d+r2;return {q:calc(`${frv(w1*d+r1,d,{mix:true})} + ${frv(w2*d+r2,d,{mix:true})}`),a:F(n,d,{mix:true}),e:`整數加整數，分數加分數。<br>答案是 ${frv(n,d,{mix:true})}（也可以寫成 ${fr(n,d)}）`}},
fsub(){const d=R(3,9);const r1=R(1,d-2),r2=R(r1+1,d-1),w2=R(0,2),w1=w2+R(1,3);const n=w1*d+r1-(w2*d+r2);return {q:calc(`${fr(r1,d,w1)} − ${frv(w2*d+r2,d,{mix:true})}`),a:F(n,d,{mix:true}),e:`${fr(r1,d)} 不夠減，跟整數借 1（1 = ${fr(d,d)}）。<br>答案是 ${frv(n,d,{mix:true})}`}},
feq(){const d=R(2,6),n=R(1,d-1),k=R(2,5);return Math.random()<.5?{q:fill(`${fr(n,d)} = ${fr('□',d*k)}`),a:N(n*k),e:`分母乘 ${k}，分子也要乘 ${k}。<br>□ 是 <b>${n*k}</b>`}:{q:fill(`${fr(n*k,d*k)} = ${fr('□',d)}`),a:N(n),e:`分母除以 ${k}，分子也要除以 ${k}。<br>□ 是 <b>${n}</b>`}},
fint(){const d=R(3,9),n=R(1,d-1),k=R(2,6);return {q:calc(`${k} × ${fr(n,d)}`),a:F(k*n,d,{mix:true}),e:`${k} 個 ${fr(n,d)} 是 ${fr(k*n,d)}${k*n>=d?` = ${frv(k*n,d,{mix:true})}`:''}`}},
d2place(){const n=R(101,999);if(Math.random()<.5)return {q:`<div class="ask">${dec(n/100)} 是幾個 0.01？</div>`,a:N(n,'個'),e:`1 = 100 個 0.01。<br>${dec(n/100)} 是 <b>${n}</b> 個 0.01`};
  const k=pick([0,1]);const dg=k?Math.floor(n/10)%10:n%10;return {q:`<div class="big">${(n/100).toFixed(2)}</div><div class="ask"><b>${k?'十分位':'百分位'}</b>上的數字是幾？</div>`,a:N(dg),e:`小數點右邊第一位是十分位，第二位是百分位。<br>答案是 <b>${dg}</b>`}},
dadd2(){const a=R(101,899),b=R(15,999-a);return {q:vcalc((a/100).toFixed(2),'+',dec(b/100)),a:N((a+b)/100),e:`小數點對齊再相加。<br>答案是 <b>${dec((a+b)/100)}</b>`}},
dsub2(){const a=R(300,999),b=R(15,a-10);return {q:vcalc(dec(a/100),'−',dec(b/100)),a:N((a-b)/100),e:`小數點對齊，位數不夠就補 0。<br>答案是 <b>${dec((a-b)/100)}</b>`}},
dmul(){const a=Math.random()<.5?R(11,99)/10:R(101,499)/100,b=R(2,9);const sc=Number.isInteger(a*10+1e-9)?10:100;const v=Math.round(a*sc)*b/sc;return {q:vcalc(dec(a),'×',b),a:N(v),e:`先當成整數算：${Math.round(a*sc)} × ${b} = ${Math.round(a*sc)*b}<br>再點回 ${sc===10?1:2} 位小數：<b>${dec(v)}</b>`}},
dunit(){const t=R(0,2);if(t===0){const n=R(101,999);return {q:conv(`${dec(n/100)} 公尺 = □ 公分`),a:N(n,'公分'),e:`1 公尺 = 100 公分。<br>${dec(n/100)} × 100 = <b>${n}</b> 公分`}}
  if(t===1){const n=R(11,99);return {q:conv(`${dec(n/10)} 公斤 = □ 公克`),a:N(n*100,'公克'),e:`1 公斤 = 1000 公克。<br>${dec(n/10)} × 1000 = <b>${n*100}</b> 公克`}}
  const n=R(105,995);return {q:conv(`${n} 公分 = □ 公尺`),a:N(n/100,'公尺'),e:`100 公分 = 1 公尺。<br>${n} 公分 = <b>${dec(n/100)}</b> 公尺`}},
dcmp2(){const a=R(100,999);const b=Math.random()<.5?Math.floor(a/10)*10+R(0,9):R(100,999);const sa=(a/100).toFixed(2),sb=Math.random()<.3&&b%10===0?dec(b/100):(b/100).toFixed(2);return {q:CQ(`${sa} ○ ${sb}`),a:CMP(a,b),e:`先比整數，再比十分位，最後比百分位。`}},
tri(){const a=R(25,95),b=R(20,150-a);return {q:story(`一個三角形，<br>有兩個角是 ${a}° 和 ${b}°。`,'第三個角是幾度？'),a:N(180-a-b,'度'),e:`三角形的三個角加起來是 180°。<br>180 − ${a} − ${b} = <b>${180-a-b}</b>°`}},
line(){if(Math.random()<.6){const x=R(20,160);return {q:story('兩個角拼成一條直線。','圖中「?」的角是幾度？'),fig:angleLine(x),a:N(180-x,'度'),e:`一條直線是 180°（平角）。<br>180 − ${x} = <b>${180-x}</b>°`}}
  const a=R(60,150),b=R(50,150);return {q:story(`三個角拼成一整圈，<br>其中兩個是 ${a}° 和 ${b}°。`,'第三個角是幾度？'),a:N(360-a-b,'度'),e:`一整圈是 360°（周角）。<br>360 − ${a} − ${b} = <b>${360-a-b}</b>°`}},
rper(){const w=R(6,30),h=R(3,w-1);return {q:`<div class="ask">長方形的<b>周長</b>是幾公分？</div>`,fig:rect(w+' 公分',h+' 公分',h/w),a:N(2*(w+h),'公分'),e:`周長是四個邊加起來：(長 + 寬) × 2<br>(${w} + ${h}) × 2 = <b>${2*(w+h)}</b> 公分`}},
rarea(){const w=R(5,25),h=R(3,w);return {q:`<div class="ask">長方形的<b>面積</b>是幾平方公分？</div>`,fig:rect(w+' 公分',h+' 公分',h/w),a:N(w*h,'平方公分'),e:`面積 = 長 × 寬<br>${w} × ${h} = <b>${w*h}</b> 平方公分`}},
sq(){const s=R(3,15);if(Math.random()<.5)return {q:story(`正方形的周長是 ${4*s} 公分。`,'面積是幾平方公分？'),a:N(s*s,'平方公分'),e:`四個邊一樣長：邊長 = ${4*s} ÷ 4 = ${s} 公分。<br>面積 = ${s} × ${s} = <b>${s*s}</b> 平方公分`};
  return {q:story(`正方形的面積是 ${s*s} 平方公分。`,'邊長是幾公分？'),a:N(s,'公分'),e:`想一想：多少 × 自己 = ${s*s}？<br>${s} × ${s} = ${s*s}，邊長 <b>${s}</b> 公分`}},
aunit(){const t=R(0,1);if(t===0){const k=R(1,9);return {q:conv(`${k} 平方公尺 = □ 平方公分`),a:N(k*10000,'平方公分'),e:`1 平方公尺 = 100 × 100 = 10000 平方公分。<br>${k} 平方公尺 = <b>${k*10000}</b> 平方公分`}}
  const w=R(3,9),h=R(2,6);return {q:story(`長方形花圃長 ${w} 公尺，<br>寬 ${h} 公尺。`,'面積是幾平方公尺？'),a:N(w*h,'平方公尺'),e:`長 × 寬：${w} × ${h} = <b>${w*h}</b> 平方公尺`}},
};

/* ======================================================
   五年級
   ====================================================== */
const FACN=[12,16,18,20,24,28,30,32,36,40,42,45,48,50,54,56,60,64,72];
const facs=n=>{const r=[];for(let i=1;i<=n;i++)if(n%i===0)r.push(i);return r};
function coprimePair(lo,hi){let x,y;do{x=R(lo,hi);y=R(lo,hi)}while(x===y||gcd(x,y)!==1);return [x,y]}
const SIMP='<div class="tip">答案要約成最簡分數</div>';
const g5={
nfac(){const n=pick(FACN);const f=facs(n);return {q:`<div class="ask">${n} 有幾個因數？</div>`,a:N(f.length,'個'),e:`能把 ${n} 整除的數：${f.join('、')}<br>一共 <b>${f.length}</b> 個`}},
isfac(){const n=pick(FACN);const f=facs(n).filter(x=>x>1&&x<n);const c=pick(f);const w=[];let g=0;while(w.length<3&&g++<100){const x=R(2,n-1);if(n%x&&w.indexOf(String(x))<0)w.push(String(x))}
  return {q:`<div class="ask">哪一個是 ${n} 的<b>因數</b>？</div>`,a:MC(String(c),w),e:`${n} ÷ ${c} = ${n/c}，可以整除，<br>所以 <b>${c}</b> 是 ${n} 的因數`}},
ismul(){const k=R(3,9),c=k*R(3,12);const w=[];let g=0;while(w.length<3&&g++<100){const x=c+R(-9,9);if(x>0&&x%k&&w.indexOf(String(x))<0)w.push(String(x))}
  return {q:`<div class="ask">哪一個是 ${k} 的<b>倍數</b>？</div>`,a:MC(String(c),w),e:`${c} = ${k} × ${c/k}，<br>所以 <b>${c}</b> 是 ${k} 的倍數`}},
gcd(){const g=R(2,12);const [x,y]=coprimePair(1,6);const a=g*x,b=g*y;return {q:`<div class="ask">${a} 和 ${b} 的<b>最大公因數</b>是多少？</div>`,a:N(g),e:`${a} 的因數：${facs(a).join('、')}<br>${b} 的因數：${facs(b).join('、')}<br>兩個都有、又最大的是 <b>${g}</b>`}},
lcm(){let a,b;do{a=R(2,15);b=R(2,15)}while(a===b||lcm(a,b)>120);const v=lcm(a,b);return {q:`<div class="ask">${a} 和 ${b} 的<b>最小公倍數</b>是多少？</div>`,a:N(v),e:`${a} 的倍數：${[1,2,3,4,5,6].map(i=>a*i).join('、')}…<br>${b} 的倍數：${[1,2,3,4,5,6].map(i=>b*i).join('、')}…<br>兩個都有、又最小的是 <b>${v}</b>`}},
mult(){const k=R(3,12),L=pick([30,50,100]);const v=Math.floor(L/k);return {q:`<div class="ask">從 1 到 ${L}，<br>${k} 的倍數有幾個？</div>`,a:N(v,'個'),e:`${L} ÷ ${k} = ${v} … ${L%k}<br>有 <b>${v}</b> 個（${k}、${2*k}、…、${k*v}）`}},
simp(){const d=R(3,12);let n;do{n=R(1,d-1)}while(gcd(n,d)!==1);const k=R(2,6);return {q:lead('約成最簡分數')+`<div class="big">${fr(n*k,d*k)}</div>`,a:F(n,d,{reduce:true}),e:`分子、分母都除以 ${k}：${fr(n,d)}<br>（分子、分母除了 1 以外沒有公因數，就是最簡分數）`}},
expand(){const d=R(2,9);let n;do{n=R(1,d-1)}while(gcd(n,d)!==1);const k=R(2,6);return Math.random()<.5?{q:fill(`${fr(n,d)} = ${fr('□',d*k)}`),a:N(n*k),e:`分母乘 ${k}，分子也乘 ${k}。<br>□ 是 <b>${n*k}</b>`}:{q:fill(`${fr(n,d)} = ${fr(n*k,'□')}`),a:N(d*k),e:`分子乘 ${k}，分母也乘 ${k}。<br>□ 是 <b>${d*k}</b>`}},
fcmp(){let a,b,c,d;do{b=R(2,12);d=R(2,12);a=R(1,b-1);c=R(1,d-1)}while(b===d||a*d===b*c);const L=lcm(b,d);return {q:CQ(`${fr(a,b)} ○ ${fr(c,d)}`),a:CMP(a*d,c*b),e:`先通分，分母都變成 ${L}：<br>${fr(a*L/b,L)} 和 ${fr(c*L/d,L)}，再比分子。`}},
fadd(){let a,b,c,d;do{b=R(2,10);d=R(2,10);a=R(1,b-1);c=R(1,d-1)}while(b===d||lcm(b,d)>40);const L=lcm(b,d);const n=a*L/b+c*L/d;return {q:calc(`${fr(a,b)} + ${fr(c,d)}`)+SIMP,a:F(n,L,{reduce:true,mix:true}),e:`先通分：${fr(a*L/b,L)} + ${fr(c*L/d,L)} = ${fr(n,L)}<br>約分後：${frv(n,L,{reduce:true,mix:true})}`}},
fsub(){let a,b,c,d;do{b=R(2,10);d=R(2,10);a=R(1,b-1);c=R(1,d-1)}while(b===d||lcm(b,d)>40||a*d<=c*b);const L=lcm(b,d);const n=a*L/b-c*L/d;return {q:calc(`${fr(a,b)} − ${fr(c,d)}`)+SIMP,a:F(n,L,{reduce:true,mix:true}),e:`先通分：${fr(a*L/b,L)} − ${fr(c*L/d,L)} = ${fr(n,L)}<br>約分後：${frv(n,L,{reduce:true,mix:true})}`}},
mixadd(){let a,b,c,d;do{b=R(2,8);d=R(2,8);a=R(1,b-1);c=R(1,d-1)}while(b===d||lcm(b,d)>24);const w1=R(1,4),w2=R(1,4),L=lcm(b,d);const n=(w1+w2)*L+a*L/b+c*L/d;return {q:calc(`${fr(a,b,w1)} + ${fr(c,d,w2)}`)+SIMP,a:F(n,L,{reduce:true,mix:true}),e:`整數相加：${w1} + ${w2} = ${w1+w2}<br>分數通分再加：${fr(a*L/b,L)} + ${fr(c*L/d,L)}<br>合起來：${frv(n,L,{reduce:true,mix:true})}`}},
fxi(){const d=R(3,12),n=R(1,d-1),k=R(2,12);return {q:calc(`${fr(n,d)} × ${k}`)+SIMP,a:F(n*k,d,{reduce:true,mix:true}),e:`分子乘 ${k}，分母不變：${fr(n*k,d)}<br>約分後：${frv(n*k,d,{reduce:true,mix:true})}`}},
fxf(){let a,b,c,d;do{b=R(2,9);d=R(2,9);a=R(1,b-1);c=R(1,d-1)}while(gcd(a,b)>1||gcd(c,d)>1);return {q:calc(`${fr(a,b)} × ${fr(c,d)}`)+SIMP,a:F(a*c,b*d,{reduce:true}),e:`分子乘分子，分母乘分母：${fr(a*c,b*d)}<br>約分後：${frv(a*c,b*d,{reduce:true})}`}},
mxi(){const d=R(2,8),n=R(1,d-1),w=R(1,3),k=R(2,6);const N0=w*d+n;return {q:calc(`${fr(n,d,w)} × ${k}`)+SIMP,a:F(N0*k,d,{reduce:true,mix:true}),e:`先化成假分數 ${fr(N0,d)}，再乘 ${k}：${fr(N0*k,d)}<br>約分後：${frv(N0*k,d,{reduce:true,mix:true})}`}},
idiv(){let a,b;do{a=R(1,15);b=R(2,12)}while(a%b===0);return {q:calc(`${a} ÷ ${b}`)+`<div class="tip">用最簡分數表示</div>`,a:F(a,b,{reduce:true,mix:true}),e:`${a} ÷ ${b} 可以寫成 ${fr(a,b)}${gcd(a,b)>1||a>b?`<br>化簡後：${frv(a,b,{reduce:true,mix:true})}`:''}`}},
fword(){let a,b,c,d;do{b=R(2,9);d=R(2,6);a=R(1,b-1);c=R(1,d-1)}while(gcd(a,b)>1||gcd(c,d)>1);return {q:story(`一條緞帶長 ${fr(a,b)} 公尺，<br>用掉它的 ${fr(c,d)}。`,'用掉幾公尺？')+SIMP,a:F(a*c,b*d,{reduce:true,u:'公尺'}),e:`「${fr(a,b)} 的 ${fr(c,d)}」用乘法：<br>${fr(a,b)} × ${fr(c,d)} = ${frv(a*c,b*d,{reduce:true})} 公尺`}},
fof(){const d=R(2,9),n=R(1,d-1),u=R(2,15);return {q:`<div class="ask">${d*u} 的 ${fr(n,d)} 是多少？</div>`,a:N(n*u),e:`${d*u} ÷ ${d} = ${u}（1 份）<br>${u} × ${n} = <b>${n*u}</b>（${n} 份）`}},
dxd(){const a=R(11,99),b=R(11,99);return {q:vcalc(dec(a/10),'×',dec(b/10)),a:N(a*b/100),e:`先當整數算：${a} × ${b} = ${a*b}<br>兩個數一共有 2 位小數，點回 2 位：<b>${dec(a*b/100)}</b>`}},
dxd2(){const a=R(101,999),b=R(2,9);return {q:vcalc((a/100).toFixed(2),'×',dec(b/10)),a:N(a*b/1000),e:`先當整數算：${a} × ${b} = ${a*b}<br>一共有 3 位小數：<b>${dec(a*b/1000)}</b>`}},
shift(){const m=R(11,999),s=R(1,2),k=pick([10,100,1000]);const x=m/10**s;const mul=Math.random()<.6;const v=mul?x*k:x/k;return {q:calc(`${dec(x)} ${mul?'×':'÷'} ${k}`),a:N(v),e:`${mul?'乘':'除以'} ${k}，小數點往${mul?'右':'左'}移 ${String(k).length-1} 位。<br>答案是 <b>${dec(v)}</b>`}},
dword(){const p=R(15,95),k=R(12,48);return {q:story(`香蕉一公斤 ${p} 元。`,`買 ${dec(k/10)} 公斤要多少元？`),a:N(p*k/10,'元'),e:`${p} × ${dec(k/10)} = <b>${dec(p*k/10)}</b> 元`}},
pct(){const t=R(0,2);if(t===0){const p=R(1,99);return {q:lead('寫成百分率')+`<div class="big">${dec(p/100)} = □ %</div>`,a:N(p,'%'),e:`小數乘 100，就是百分率。<br>${dec(p/100)} = <b>${p}</b>%`}}
  if(t===1){const p=R(1,99);return {q:lead('寫成小數')+`<div class="big">${p}% = ?</div>`,a:N(p/100),e:`${p}% 就是 ${fr(p,100)}，<br>寫成小數是 <b>${dec(p/100)}</b>`}}
  const [n,d]=pick([[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,10],[3,10],[7,10],[1,20],[1,25]]);return {q:lead('寫成百分率')+`<div class="big">${fr(n,d)} = □ %</div>`,a:N(n*100/d,'%'),e:`把分母變成 100：${fr(n,d)} = ${fr(n*100/d,100)}<br>就是 <b>${n*100/d}</b>%`}},
disc(){const pr=100*R(2,20);const [z,r,s]=pick([[9,90,'九折'],[8,80,'八折'],[7,70,'七折'],[75,75,'七五折'],[85,85,'八五折'],[6,60,'六折']]);return {q:story(`一件外套原價 ${pr} 元，<br>現在打${s}。`,'現在賣多少元？'),a:N(pr*r/100,'元'),e:`打${s}，就是原價的 ${r}%。<br>${pr} × ${dec(r/100)} = <b>${pr*r/100}</b> 元`}},
pof(){const N0=20*R(2,25),p=5*R(1,19);return {q:story(`全校有 ${N0} 人，<br>其中 ${p}% 參加運動會。`,'參加的有幾人？'),a:N(N0*p/100,'人'),e:`${N0} × ${p}% = ${N0} × ${dec(p/100)} = <b>${N0*p/100}</b> 人`}},
para(){const b=R(5,25),h=R(3,18);return {q:`<div class="ask">平行四邊形的面積是幾平方公分？</div>`,fig:para(b+' 公分',h+' 公分'),a:N(b*h,'平方公分'),e:`面積 = 底 × 高<br>${b} × ${h} = <b>${b*h}</b> 平方公分`}},
tri(){const b=R(4,24),h=2*R(2,9);const [bb,hh]=Math.random()<.5?[b,h]:[h,b];return {q:`<div class="ask">三角形的面積是幾平方公分？</div>`,fig:tri(bb+' 公分',hh+' 公分'),a:N(b*h/2,'平方公分'),e:`面積 = 底 × 高 ÷ 2<br>${bb} × ${hh} ÷ 2 = <b>${b*h/2}</b> 平方公分`}},
trap(){let t,b,h;do{t=R(3,14);b=R(t+2,24);h=R(3,14)}while(((t+b)*h)%2);return {q:`<div class="ask">梯形的面積是幾平方公分？</div>`,fig:trap('上底 '+t+' 公分','下底 '+b+' 公分',h+' 公分'),a:N((t+b)*h/2,'平方公分'),e:`面積 = (上底 + 下底) × 高 ÷ 2<br>(${t} + ${b}) × ${h} ÷ 2 = <b>${(t+b)*h/2}</b> 平方公分`}},
hgt(){const b=R(4,20),h=R(3,15);if(Math.random()<.5)return {q:story(`平行四邊形的面積是 ${b*h} 平方公分，<br>底是 ${b} 公分。`,'高是幾公分？'),a:N(h,'公分'),e:`面積 = 底 × 高，所以 高 = 面積 ÷ 底<br>${b*h} ÷ ${b} = <b>${h}</b> 公分`};
  const bb=2*R(2,10);return {q:story(`三角形的面積是 ${bb*h/2} 平方公分，<br>底是 ${bb} 公分。`,'高是幾公分？'),a:N(h,'公分'),e:`面積 = 底 × 高 ÷ 2，所以 高 = 面積 × 2 ÷ 底<br>${bb*h/2} × 2 ÷ ${bb} = <b>${h}</b> 公分`}},
hunit(){const t=R(0,2);if(t===0){const k=R(1,9);return {q:conv(`${k} 公頃 = □ 平方公尺`),a:N(k*10000,'平方公尺'),e:`1 公頃 = 10000 平方公尺。<br>${k} 公頃 = <b>${k*10000}</b> 平方公尺`}}
  if(t===1){const k=R(1,9);return {q:conv(`${k} 平方公里 = □ 公頃`),a:N(k*100,'公頃'),e:`1 平方公里 = 100 公頃。<br>${k} 平方公里 = <b>${k*100}</b> 公頃`}}
  const k=R(2,9);return {q:conv(`${k*10000} 平方公尺 = □ 公頃`),a:N(k,'公頃'),e:`10000 平方公尺 = 1 公頃。<br>答案是 <b>${k}</b> 公頃`}},
cub(){const l=R(3,15),w=R(2,10),h=R(2,10);return {q:`<div class="ask">長方體的體積是幾立方公分？</div>`,fig:cuboid(l+' 公分',w+' 公分',h+' 公分'),a:N(l*w*h,'立方公分'),e:`體積 = 長 × 寬 × 高<br>${l} × ${w} × ${h} = <b>${l*w*h}</b> 立方公分`}},
cube(){const a=R(2,12);return {q:story(`正方體的邊長是 ${a} 公分。`,'體積是幾立方公分？'),a:N(a*a*a,'立方公分'),e:`體積 = 邊長 × 邊長 × 邊長<br>${a} × ${a} × ${a} = <b>${a*a*a}</b> 立方公分`}},
vunit(){const t=R(0,2);if(t===0){const k=R(1,9);return {q:conv(`${k} 公升 = □ 立方公分`),a:N(k*1000,'立方公分'),e:`1 公升 = 1000 立方公分。<br>答案是 <b>${k*1000}</b>`}}
  if(t===1){const k=R(11,95);return {q:conv(`${k*100} 立方公分 = □ 公升`),a:N(k/10,'公升'),e:`1000 立方公分 = 1 公升。<br>${k*100} ÷ 1000 = <b>${dec(k/10)}</b> 公升`}}
  return {q:conv(`1 立方公尺 = □ 立方公分`),a:N(1000000,'立方公分'),e:`1 立方公尺 = 100 × 100 × 100<br>= <b>1000000</b> 立方公分`}},
edge(){const l=R(3,12),w=R(2,10),h=R(2,10);return {q:story(`長方體的體積是 ${l*w*h} 立方公分，<br>長 ${l} 公分，寬 ${w} 公分。`,'高是幾公分？'),a:N(h,'公分'),e:`高 = 體積 ÷ (長 × 寬)<br>${l*w*h} ÷ ${l*w} = <b>${h}</b> 公分`}},
water(){const l=R(10,30),w=R(8,20),h=R(1,6);return {q:story(`長方體水箱的底面，<br>長 ${l} 公分、寬 ${w} 公分。<br>放進一顆石頭，整顆沉到水裡，<br>水面上升了 ${h} 公分。`,'石頭的體積是幾立方公分？'),a:N(l*w*h,'立方公分'),e:`水面上升的那一塊，就是石頭的體積：<br>${l} × ${w} × ${h} = <b>${l*w*h}</b> 立方公分`}},
};

/* ======================================================
   六年級
   ====================================================== */
const PRIMES=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97];
const FAKEP=[21,27,33,39,49,51,57,63,69,77,81,87,91,93,95,99,15,25,35,45,55,65,85];
const pfac=n=>{const r=[];let d=2;while(n>1){while(n%d===0){r.push(d);n/=d}d++}return r};
const PI='<div class="tip">圓周率用 3.14</div>';
const g6={
pf(){const n=pick([12,18,20,24,28,30,36,40,42,44,45,48,50,52,54,56,60,63,66,70,72,75,78,80,84,90,96,98,100,108,120]);const f=pfac(n);const ok=f.join(' × ');
  const w=new Set();
  if(f.length>=3){const m=f.slice();const x=m.shift()*m.shift();m.unshift(x);w.add(m.sort((a,b)=>a-b).join(' × '))} // 有合數，不是質因數分解
  {const m=f.slice();m[m.length-1]=PRIMES[(PRIMES.indexOf(m[m.length-1])+1)%10];w.add(m.sort((a,b)=>a-b).join(' × '))}
  {const m=f.slice();m.pop();if(m.length)w.add(m.join(' × '))}
  {const m=f.slice();m.push(2);w.add(m.sort((a,b)=>a-b).join(' × '))}
  return {q:`<div class="ask">${n} 的<b>質因數分解</b>是哪一個？</div>`,a:MC(ok,[...w]),e:`用短除法，一直除以質數：${n} = <b>${ok}</b><br>每個數都要是質數，乘起來要剛好是 ${n}。`}},
prime(){const p=pick(PRIMES.slice(4));const w=shuffle(FAKEP).slice(0,3).map(String);return {q:`<div class="ask">哪一個是<b>質數</b>？</div>`,a:MC(String(p),w),e:`質數只有 1 和它自己兩個因數。<br><b>${p}</b> 是質數；${w.map(x=>`${x} = ${pfac(+x).join(' × ')}`).join('，')}`}},
gcd(){const g=R(3,18);const [x,y]=coprimePair(2,9);const a=g*x,b=g*y;return {q:`<div class="ask">${a} 和 ${b} 的<b>最大公因數</b>是多少？</div>`,a:N(g),e:`${a} = ${pfac(a).join(' × ')}<br>${b} = ${pfac(b).join(' × ')}<br>兩邊都有的質因數乘起來 = <b>${g}</b>`}},
lcm(){let a,b;do{a=R(4,24);b=R(4,24)}while(a===b||lcm(a,b)>240||a%b===0||b%a===0);const v=lcm(a,b);return {q:`<div class="ask">${a} 和 ${b} 的<b>最小公倍數</b>是多少？</div>`,a:N(v),e:`最大公因數是 ${gcd(a,b)}。<br>最小公倍數 = ${a} × ${b} ÷ ${gcd(a,b)} = <b>${v}</b>`}},
gword(){const g=R(3,15);const [x,y]=coprimePair(2,8);return {q:story(`有兩條繩子，長 ${g*x} 公分和 ${g*y} 公分。<br>要剪成一樣長的小段，不能有剩。`,'每段最長是幾公分？'),a:N(g,'公分'),e:`每段的長度要能整除兩條繩子，又要最長：<br>找 ${g*x} 和 ${g*y} 的最大公因數 = <b>${g}</b> 公分`}},
lword(){let a,b;do{a=R(4,20);b=R(4,20)}while(a===b||lcm(a,b)>180||a%b===0||b%a===0);return {q:story(`紅線公車每 ${a} 分鐘一班，<br>藍線公車每 ${b} 分鐘一班。<br>早上兩班車一起出發。`,'最少再過幾分鐘，又會一起出發？'),a:N(lcm(a,b),'分鐘'),e:`要同時是 ${a} 和 ${b} 的倍數，又要最小：<br>找最小公倍數 = <b>${lcm(a,b)}</b> 分鐘`}},
fdi(){const d=R(2,9),n=R(1,d-1),k=R(2,6);return {q:calc(`${fr(n,d)} ÷ ${k}`)+SIMP,a:F(n,d*k,{reduce:true}),e:`除以 ${k}，就是乘 ${fr(1,k)}：<br>${fr(n,d)} × ${fr(1,k)} = ${frv(n,d*k,{reduce:true})}`}},
idf(){const d=R(2,9),n=R(1,d-1),k=R(1,8);return {q:calc(`${k} ÷ ${fr(n,d)}`)+SIMP,a:F(k*d,n,{reduce:true,mix:true}),e:`除以一個分數，就是乘它的倒數：<br>${k} × ${fr(d,n)} = ${frv(k*d,n,{reduce:true,mix:true})}`}},
fdf(){let a,b,c,d;do{b=R(2,9);d=R(2,9);a=R(1,b-1);c=R(1,d-1)}while(gcd(a,b)>1||gcd(c,d)>1);return {q:calc(`${fr(a,b)} ÷ ${fr(c,d)}`)+SIMP,a:F(a*d,b*c,{reduce:true,mix:true}),e:`乘倒數：${fr(a,b)} × ${fr(d,c)} = ${fr(a*d,b*c)}<br>化簡後：${frv(a*d,b*c,{reduce:true,mix:true})}`}},
mdf(){const b=R(2,6),a=R(1,b-1),w=R(1,3),d=R(2,8),c=R(1,d-1);const N0=w*b+a;return {q:calc(`${fr(a,b,w)} ÷ ${fr(c,d)}`)+SIMP,a:F(N0*d,b*c,{reduce:true,mix:true}),e:`先化成假分數 ${fr(N0,b)}，再乘倒數 ${fr(d,c)}：<br>${frv(N0*d,b*c,{reduce:true,mix:true})}`}},
fdword(){if(Math.random()<.5){const d=R(2,9),n=R(1,d-1),k=R(2,5);return {q:story(`${fr(n,d)} 公升的果汁，<br>平分裝成 ${k} 杯。`,'每杯有幾公升？')+SIMP,a:F(n,d*k,{reduce:true,u:'公升'}),e:`平分用除法：<br>${fr(n,d)} ÷ ${k} = ${frv(n,d*k,{reduce:true})} 公升`}}
  const d=R(2,6),n=R(1,d-1),q=R(3,12);const L=n*q;return {q:story(`一條彩帶長 ${frv(L,d,{mix:true,reduce:true})} 公尺，<br>每 ${fr(n,d)} 公尺剪一段。`,'可以剪成幾段？'),a:N(q,'段'),e:`看裡面有幾個 ${fr(n,d)}，用除法：<br>${fr(L,d)} ÷ ${fr(n,d)} = ${L} ÷ ${n} = <b>${q}</b> 段`}},
ddi(){const q=R(11,999),k=R(2,9);return {q:vdivq(dec(q*k/100),k),a:N(q/100),e:`商的小數點，要對齊被除數的小數點。<br>答案是 <b>${dec(q/100)}</b>（驗算：${dec(q/100)} × ${k} = ${dec(q*k/100)}）`}},
idd(){let dv,q,n;do{dv=pick([0.2,0.4,0.5,0.25,0.8,1.5,2.5,0.6,1.2,0.75]);q=R(2,40);n=Math.round(dv*q*100)/100}while(!Number.isInteger(n));const k=dv*100%10?100:10;return {q:vdivq(n,dv),a:N(q),e:`兩個數都乘 ${k}，變成整數再除：<br>${n*k} ÷ ${Math.round(dv*k)} = <b>${q}</b>`}},
ddd(){const d=R(2,25),q=R(2,60);const D=d/10,Q=q/10;const n=d*q/100;return {q:vdivq(dec(n),dec(D)),a:N(Q),e:`兩個數都乘 10，除數變成整數：<br>${dec(n*10)} ÷ ${d} = <b>${dec(Q)}</b>`}},
dround(){let a,b;do{a=R(10,99);b=pick([3,6,7,9])}while(a%b===0);const v=Math.round(a/b*10)/10;return {q:lead('算出商，再四捨五入到<b>小數第一位</b>')+`<div class="big">${a} ÷ ${b}</div>`,a:N(v),e:`${a} ÷ ${b} = ${(a/b).toFixed(3)}…<br>看小數第二位來四捨五入：<b>${dec(v)}</b>`}},
ddword(){const k=R(3,9),q=R(12,95);return {q:story(`${dec(k*q/10)} 公斤的米，<br>平分裝成 ${k} 袋。`,'每袋幾公斤？'),a:N(q/10,'公斤'),e:`${dec(k*q/10)} ÷ ${k} = <b>${dec(q/10)}</b> 公斤`}},
rval(){let a,b;do{a=R(1,20);b=R(1,20)}while(a===b);return {q:lead('求<b>比值</b>')+`<div class="big">${a} : ${b}</div><div class="tip">用最簡分數或整數表示</div>`,a:F(a,b,{reduce:true,mix:true}),e:`比值 = 前項 ÷ 後項<br>${a} ÷ ${b} = ${frv(a,b,{reduce:true,mix:true})}`}},
req(){const [a,b]=coprimePair(1,9);const k=R(2,9);return Math.random()<.5?{q:fill(`${a} : ${b} = ${a*k} : □`),a:N(b*k),e:`前項乘 ${k}，後項也要乘 ${k}。<br>□ 是 <b>${b*k}</b>`}:{q:fill(`${a*k} : ${b*k} = □ : ${b}`),a:N(a),e:`後項除以 ${k}，前項也要除以 ${k}。<br>□ 是 <b>${a}</b>`}},
rsimp(){const [x,y]=coprimePair(1,9);if(Math.random()<.65){const g=R(2,12);return {q:lead('化成<b>最簡整數比</b>')+`<div class="big">${x*g} : ${y*g}</div>`,a:M([{v:x},{v:y,pre:':'}]),e:`前項、後項都除以 ${g}：<b>${x} : ${y}</b>`}}
  return {q:lead('化成<b>最簡整數比</b>')+`<div class="big">${dec(x/10)} : ${dec(y/10)}</div>`,a:M([{v:x},{v:y,pre:':'}]),e:`前項、後項都乘 10：<b>${x} : ${y}</b>`}},
rsplit(){const [a,b]=coprimePair(1,7);const u=R(3,30);const T=(a+b)*u;const big=Math.random()<.5;const [p,q2]=two();const who=big?p:q2,part=big?a:b;return {q:story(`${p}和${q2}分 ${T} 張卡片，<br>${p}和${q2}的張數比是 ${a} : ${b}。`,`${who}分到幾張？`),a:N(part*u,'張'),e:`把卡片分成 ${a} + ${b} = ${a+b} 份，每份 ${T} ÷ ${a+b} = ${u} 張。<br>${who}拿 ${part} 份：${u} × ${part} = <b>${part*u}</b> 張`}},
pct(){const N0=pick([20,25,40,50]);let k;do{k=R(1,N0-1)}while((k*100)%N0);const p=k*100/N0;return {q:story(`班上有 ${N0} 人，<br>其中 ${k} 人戴眼鏡。`,'戴眼鏡的人占全班的百分之幾？'),a:N(p,'%'),e:`${k} ÷ ${N0} = ${dec(k/N0)} = <b>${p}%</b>`}},
v(){if(Math.random()<.5){const v=R(30,90),t=R(2,5);return {q:story(`一輛車 ${t} 小時開了 ${v*t} 公里。`,'平均時速是多少公里？'),a:N(v,'公里'),e:`速率 = 距離 ÷ 時間<br>${v*t} ÷ ${t} = <b>${v}</b>（時速 ${v} 公里）`}}
  const v=R(50,90),t=R(4,20);return {q:story(`${nm()}走了 ${t} 分鐘，<br>一共走了 ${v*t} 公尺。`,'平均分速是多少公尺？'),a:N(v,'公尺'),e:`${v*t} ÷ ${t} = <b>${v}</b>（分速 ${v} 公尺）`}},
dist(){const v=R(40,95),t=R(2,6);if(Math.random()<.5)return {q:story(`火車的時速是 ${v} 公里。`,`${t} 小時可以走幾公里？`),a:N(v*t,'公里'),e:`距離 = 速率 × 時間<br>${v} × ${t} = <b>${v*t}</b> 公里`};
  const s=R(3,9),m=R(10,40);return {q:story(`騎腳踏車的分速是 ${s*50} 公尺，<br>騎了 ${m} 分鐘。`,'騎了幾公里？'),a:N(s*50*m/1000,'公里'),e:`${s*50} × ${m} = ${s*50*m} 公尺<br>= <b>${dec(s*50*m/1000)}</b> 公里`}},
time(){const v=R(30,90),t=R(2,8);return {q:story(`船的時速是 ${v} 公里，<br>要開 ${v*t} 公里。`,'需要幾小時？'),a:N(t,'小時'),e:`時間 = 距離 ÷ 速率<br>${v*t} ÷ ${v} = <b>${t}</b> 小時`}},
vconv(){if(Math.random()<.5){const v=3*R(10,30);return {q:conv(`時速 ${v} 公里 = 分速 □ 公尺`),a:N(v*1000/60,'公尺'),e:`${v} 公里 = ${v*1000} 公尺，1 小時 = 60 分。<br>${v*1000} ÷ 60 = <b>${v*1000/60}</b>`}}
  const s=5*R(1,6);return {q:conv(`秒速 ${s} 公尺 = 時速 □ 公里`),a:N(s*3.6,'公里'),e:`1 小時 = 3600 秒：${s} × 3600 = ${s*3600} 公尺<br>= <b>${dec(s*3.6)}</b> 公里`}},
circ(){if(Math.random()<.5){const d=R(2,20);return {q:`<div class="ask">圓的<b>周長</b>是幾公分？</div>`+PI,fig:circleD('直徑 '+d+' 公分'),a:N(314*d/100,'公分'),e:`圓周長 = 直徑 × 3.14<br>${d} × 3.14 = <b>${dec(314*d/100)}</b> 公分`}}
  const r=R(2,12);return {q:`<div class="ask">圓的<b>周長</b>是幾公分？</div>`+PI,fig:circle('半徑 '+r+' 公分'),a:N(628*r/100,'公分'),e:`圓周長 = 半徑 × 2 × 3.14<br>${r} × 2 × 3.14 = <b>${dec(628*r/100)}</b> 公分`}},
carea(){const r=R(2,12);return {q:`<div class="ask">圓的<b>面積</b>是幾平方公分？</div>`+PI,fig:circle('半徑 '+r+' 公分'),a:N(314*r*r/100,'平方公分'),e:`圓面積 = 半徑 × 半徑 × 3.14<br>${r} × ${r} × 3.14 = <b>${dec(314*r*r/100)}</b> 平方公分`}},
semi(){const r=R(2,10);return {q:story(`一個半圓，半徑 ${r} 公分。`,'它的周長是幾公分？')+`<div class="tip">周長要算彎的那一段，再加上直徑；圓周率用 3.14</div>`,a:N((314*r+200*r)/100,'公分'),e:`彎的那一段：${r} × 2 × 3.14 ÷ 2 = ${dec(314*r/100)}<br>再加直徑 ${2*r}：<b>${dec((314*r+200*r)/100)}</b> 公分`}},
cyl(){const r=R(1,8),h=R(2,15);return {q:`<div class="ask">圓柱的體積是幾立方公分？</div>`+PI,fig:cyl('半徑 '+r+' 公分','高 '+h+' 公分'),a:N(314*r*r*h/100,'立方公分'),e:`體積 = 底面積 × 高<br>${r} × ${r} × 3.14 × ${h} = <b>${dec(314*r*r*h/100)}</b> 立方公分`}},
prism(){const b=R(3,12),h=2*R(1,6),H=R(3,15);if(Math.random()<.5)return {q:story(`三角柱的底面是三角形，<br>底 ${b} 公分、高 ${h} 公分；<br>柱子高 ${H} 公分。`,'體積是幾立方公分？'),a:N(b*h/2*H,'立方公分'),e:`底面積：${b} × ${h} ÷ 2 = ${b*h/2}<br>體積：${b*h/2} × ${H} = <b>${b*h/2*H}</b> 立方公分`};
  const A=R(12,80);return {q:story(`一個柱體的底面積是 ${A} 平方公分，<br>高 ${H} 公分。`,'體積是幾立方公分？'),a:N(A*H,'立方公分'),e:`柱體體積 = 底面積 × 高<br>${A} × ${H} = <b>${A*H}</b> 立方公分`}},
};

/* ======================================================
   評量常見題型（題目原創，只借用題型）：
   數字卡、填運算符號、選出正確的算式、價目表、
   找一樣大的分數、和哪個算式一樣；另有 toTF() 把題目改成判斷對錯
   ====================================================== */
const SHOP=[['🍎','蘋果'],['🧃','果汁'],['✏️','鉛筆'],['📒','筆記本'],['🍙','飯糰'],['🍪','餅乾'],['🧸','小熊'],['⚽','足球'],['🖍️','蠟筆'],['🥛','牛奶'],['🎈','氣球'],['🧩','拼圖'],['🍦','冰淇淋'],['🎒','書包']];
function priceFig(items){ // [[emoji,name,price],...]
  let s='';items.forEach(([em,nm0,pr],i)=>{const x=4+i*84;
    s+=`<g transform="translate(${x},4)"><rect width="78" height="96" rx="12" class="f-card"/><text x="39" y="40" text-anchor="middle" font-size="30">${em}</text><text x="39" y="64" text-anchor="middle" class="f-lbl s">${nm0}</text><rect x="9" y="70" width="60" height="22" rx="11" class="f-tag"/><text x="39" y="86" text-anchor="middle" class="f-mtxt s">${pr} 元</text></g>`});
  return `<svg class="fig wide" viewBox="0 0 ${4+items.length*84} 104" role="img" aria-hidden="true">${s}</svg>`;
}
/* 付錢：比總價大的 100／500／1000 元，超過 1000 就付整千 */
const payFor=x=>x<100?100:x<500?500:x<1000?1000:Math.ceil((x+1)/1000)*1000;
function shopGen(lo,hi,mult){return function shop(){
  const its=shuffle(SHOP).slice(0,4).map(([e,n])=>[e,n,R(lo,hi)]);
  const [A,B,C]=shuffle(its);const fig=priceFig(its);const who=nm();const L=lead('看價目表');
  const ts=mult===2?[3,3,4,6]:mult?[2,3,4,5,6]:[0,2,5,5,6];const t=pick(ts);
  if(t===0)return {q:L+`<div class="ask">買 1 個${A[1]}和 1 個${B[1]}，<br>一共要多少元？</div>`,fig,a:N(A[2]+B[2],'元'),e:`${A[1]} ${A[2]} 元，${B[1]} ${B[2]} 元。<br>${A[2]} + ${B[2]} = <b>${A[2]+B[2]}</b> 元`};
  if(t===2){ // 貴多少：差距至少 15，個位要借位
    let H,Lo,k=0;do{const x=shuffle(its);[H,Lo]=x[0][2]>x[1][2]?[x[0],x[1]]:[x[1],x[0]]}while(++k<60&&!(H[2]-Lo[2]>=15&&H[2]%10<Lo[2]%10));
    if(!(H[2]-Lo[2]>=15&&H[2]%10<Lo[2]%10))return shop();
    return {q:L+`<div class="ask">${H[1]}比${Lo[1]}貴多少元？</div>`,fig,a:N(H[2]-Lo[2],'元'),e:`比貴多少，用貴的減便宜的：<br>${H[2]} − ${Lo[2]} = <b>${H[2]-Lo[2]}</b> 元`}}
  const k=R(mult?3:2,mult===2?9:6);
  if(t===3)return {q:L+`<div class="ask">買 ${k} 個${A[1]}，要多少元？</div>`,fig,a:N(A[2]*k,'元'),e:`${A[2]} × ${k} = <b>${A[2]*k}</b> 元`};
  if(t===4)return {q:L+`<div class="ask">買 ${k} 個${A[1]}和 1 個${B[1]}，<br>一共要多少元？</div>`,fig,a:N(A[2]*k+B[2],'元'),e:`先算 ${k} 個${A[1]}：${A[2]} × ${k} = ${A[2]*k}<br>再加${B[1]}：${A[2]*k} + ${B[2]} = <b>${A[2]*k+B[2]}</b> 元`};
  if(t===5){ // 兩樣一起買，付錢找回
    const sum=A[2]+B[2],pay=payFor(sum);return {q:L+`<div class="ask">${who}買 1 個${A[1]}和 1 個${B[1]}，<br>付了 ${pay} 元，要找回多少元？</div>`,fig,a:N(pay-sum,'元'),e:`先算一共要付：${A[2]} + ${B[2]} = ${sum} 元<br>再算找回：${pay} − ${sum} = <b>${pay-sum}</b> 元`}}
  // t===6：買好幾個再付錢
  if(mult){const m=R(2,mult===2?9:4),sum=A[2]*m,pay=payFor(sum+1);return {q:L+`<div class="ask">${who}買 ${m} 個${A[1]}，<br>付了 ${pay} 元，要找回多少元？</div>`,fig,a:N(pay-sum,'元'),e:`先算要付：${A[2]} × ${m} = ${sum} 元<br>再算找回：${pay} − ${sum} = <b>${pay-sum}</b> 元`}}
  const sum=A[2]+B[2]+C[2];return {q:L+`<div class="ask">${A[1]}、${B[1]}、${C[1]}各買 1 個，<br>一共要多少元？</div>`,fig,a:N(sum,'元'),e:`${A[2]} + ${B[2]} + ${C[2]} = <b>${sum}</b> 元`};
}}
function digitsGen(n){return function digits(){
  let ds;do{ds=shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,n)}while(ds.every(d=>d===0));
  const big=Math.random()<.5;const sorted=ds.slice().sort((a,b)=>big?b-a:a-b);
  if(!big&&sorted[0]===0){const i=sorted.findIndex(d=>d>0);[sorted[0],sorted[i]]=[sorted[i],sorted[0]]}
  const v=+sorted.join('');const nm0=['','','','三','四','五'][n];
  return {q:lead('數字卡')+`<div class="cards">${ds.map(d=>`<span class="dcard">${d}</span>`).join('')}</div><div class="ask">每張卡用一次，<br>排出<b>${big?'最大':'最小'}</b>的${nm0}位數是多少？</div>`,a:N(v),
    e:big?`最大：大的數字放前面。<br>答案是 <b>${v}</b>`:`最小：小的數字放前面${ds.includes(0)?'，但 0 不能放在最前面':''}。<br>答案是 <b>${v}</b>`};
}}
function opGen(ops,lvl){return function op(){
  let a,b,o,c,k=0;
  for(;;){o=pick(ops);
    if(o==='+'){a=R(lvl?100:10,lvl?900:89);b=R(lvl?10:3,lvl?99:9)}
    else if(o==='−'){a=R(lvl?100:20,lvl?900:99);b=R(2,lvl?99:19);if(b>=a)continue}
    else if(o==='×'){a=R(2,9);b=R(2,9)}
    else{b=R(2,9);a=b*R(2,9)}
    c=o==='+'?a+b:o==='−'?a-b:o==='×'?a*b:a/b;
    const hits=['+','−','×','÷'].filter(x=>ops.includes(x)&&(x==='+'?a+b:x==='−'?a-b:x==='×'?a*b:a/b)===c);
    if(hits.length===1||++k>50)break}
  const opts=ops.slice();return {q:lead('○ 裡要填哪一個符號？')+`<div class="big">${a} ○ ${b} = ${c}</div>`,a:{t:'mc',cmp:true,opts,v:opts.indexOf(o)},e:`試試看：${a} ${o} ${b} = ${c}，所以填 <b>${o}</b>`};
}}
function exprGen(g){return function expr(){
  const p=nm();let st,ask,ok,w,e;const t=R(0,g===2?3:g===3?3:2);
  if(g===2){
    if(t===0){const a=R(20,80),b=R(5,40);st=`${p}有 ${a} 張貼紙，<br>媽媽又給他 ${b} 張。`;ask='一共有幾張？';ok=`${a} + ${b}`;w=[`${a} − ${b}`,`${a} × ${b}`,`${b} − ${a}`];e='「又給他」是變多，用加法。'}
    else if(t===1){const a=R(30,90),b=R(5,25);st=`盤子裡有 ${a} 顆草莓，<br>吃掉了 ${b} 顆。`;ask='還剩幾顆？';ok=`${a} − ${b}`;w=[`${a} + ${b}`,`${b} − ${a}`,`${a} × ${b}`];e='「吃掉」是變少，用減法。'}
    else if(t===2){let k,m;do{k=R(2,9);m=R(2,9)}while(k===m);st=`一盒有 ${k} 個布丁，<br>買了 ${m} 盒。`;ask='一共有幾個布丁？';ok=`${k} × ${m}`;w=[`${k} + ${m}`,`${k} × ${k}`,`${m} − ${k}`].filter(x=>x!==ok);e=`${m} 盒，每盒 ${k} 個，就是 ${m} 個 ${k}：${k} × ${m}。`}
    else{const a=R(40,95),b=R(10,a-5);const q2=nm();st=`${p}跳了 ${a} 下，<br>${q2}跳了 ${b} 下。`;ask=`${p}比${q2}多跳幾下？`;ok=`${a} − ${b}`;w=[`${a} + ${b}`,`${b} − ${a}`,`${a} − ${b} + ${b}`];e='問「多幾下」，用大的減小的。'}
  }else if(g===3){
    if(t===0){const y=R(3,9),x=y*R(3,9);st=`${x} 顆糖果，<br>平分給 ${y} 個小朋友。`;ask='每人分到幾顆？';ok=`${x} ÷ ${y}`;w=[`${x} × ${y}`,`${x} − ${y}`,`${y} ÷ ${x}`];e='「平分」用除法：全部 ÷ 人數。'}
    else if(t===1){const y=R(3,9),x=y*R(3,12);st=`有 ${x} 個蘋果，<br>每 ${y} 個裝成一盒。`;ask='可以裝成幾盒？';ok=`${x} ÷ ${y}`;w=[`${x} × ${y}`,`${x} − ${y}`,`${x} + ${y}`];e='「每幾個裝一盒」看有幾個一份，用除法。'}
    else if(t===2){const a=R(12,45),b=R(3,8),c=Math.ceil((a*b+1)/100)*100;st=`一枝筆 ${a} 元，買了 ${b} 枝，<br>付了 ${c} 元。`;ask='要找回多少元？';ok=`${c} − ${a} × ${b}`;w=[`${a} × ${b} − ${c}`,`${c} − ${a} + ${b}`,`(${c} − ${a}) × ${b}`];e=`先算要付的錢 ${a} × ${b}，再從 ${c} 元裡減掉。`}
    else{const a=R(4,9),b=R(3,9),c=R(1,a-1);st=`一盒有 ${a} 顆蛋，買了 ${b} 盒，<br>又多買 ${c} 顆。`;ask='一共有幾顆蛋？';ok=`${a} × ${b} + ${c}`;w=[`${a} × (${b} + ${c})`,`${a} + ${b} + ${c}`,`${a} × ${b} − ${c}`];e=`先算 ${b} 盒：${a} × ${b}，再加多買的 ${c} 顆。`}
  }else{
    if(t===0){const a=R(5,20)*10,b=R(2,5),c=R(2,6);st=`一張門票 ${a} 元，<br>大人 ${b} 人、小孩 ${c} 人都買一張。`;ask='一共要多少元？';ok=`${a} × (${b} + ${c})`;w=[`${a} × ${b} + ${c}`,`${a} + ${b} + ${c}`,`(${a} + ${b}) × ${c}`];e=`先算一共幾人 ${b} + ${c}，再乘一張的價錢。`}
    else if(t===1){const d=R(2,5),b=R(2,6),c=R(10,40);const a=b*c+d*R(5,30);st=`${p}有 ${a} 元，買了 ${b} 本 ${c} 元的書，<br>剩下的錢平分給 ${d} 個弟妹。`;ask='每人分到多少元？';ok=`(${a} − ${b} × ${c}) ÷ ${d}`;w=[`${a} − ${b} × ${c} ÷ ${d}`,`(${a} − ${b}) × ${c} ÷ ${d}`,`${a} − (${b} + ${c}) ÷ ${d}`];e=`先算剩下的錢 ${a} − ${b} × ${c}（要加括號），再平分 ÷ ${d}。`}
    else{const c=R(2,5),b=R(3,8),a=b*c*R(2,9);st=`${a} 顆糖，每 ${b} 顆裝一袋，<br>裝好的袋子平分給 ${c} 個人。`;ask='每人分到幾袋？';ok=`${a} ÷ ${b} ÷ ${c}`;w=[`${a} ÷ (${b} ÷ ${c})`,`${a} × ${b} ÷ ${c}`,`${a} − ${b} ÷ ${c}`];e=`先算裝成幾袋 ${a} ÷ ${b}，再平分給 ${c} 人。`}
  }
  if(new Set([ok].concat(w)).size<4)return expr();
  return {q:lead('選出正確的算式')+story(st,ask),a:MC(ok,w),e:`${e}<br>正確的算式：<b>${ok}</b>`};
}}
Object.assign(g5,{
eqfrac(){const d=R(3,9);let n;do{n=R(1,d-1)}while(gcd(n,d)!==1);const k=R(2,5);
  const ok=fr(n*k,d*k);const cand=[[n+k,d+k],[n*k,d+k],[n+1,d*k],[n*k,d*k+1],[d*k,n*k]].filter(([a,b])=>a*d!==b*n&&a<b);
  const w=[];cand.forEach(([a,b])=>{const h=fr(a,b);if(h!==ok&&w.indexOf(h)<0)w.push(h)});if(w.length<3)return g5.eqfrac();
  return {q:lead('找一樣大的分數')+`<div class="ask">哪一個分數和 ${fr(n,d)} 一樣大？</div>`,a:MC(ok,w),e:`${fr(n,d)} 的分子、分母都乘 ${k}，得到 <b>${ok}</b>，大小不變。<br>分子、分母只加同一個數，大小會改變。`}},
});
Object.assign(g6,{
samediv(){let a,b,c,d;do{b=R(2,9);d=R(2,9);a=R(1,b-1);c=R(1,d-1)}while(gcd(a,b)>1||gcd(c,d)>1||a*d===b*c);
  const ok=`${fr(a,b)} × ${fr(d,c)}`;
  return {q:lead('想一想')+`<div class="big">${fr(a,b)} ÷ ${fr(c,d)}</div><div class="ask">和哪一個算式的答案一樣？</div>`,a:MC(ok,[`${fr(b,a)} × ${fr(d,c)}`,`${fr(a,b)} × ${fr(c,d)}`,`${fr(b,a)} × ${fr(c,d)}`]),e:`除以一個分數，等於乘它的倒數：<br>÷ ${fr(c,d)} 變成 × ${fr(d,c)}，前面的 ${fr(a,b)} 不變。`}},
});
const NB={shop2:shopGen(12,88,0),shop2m:shopGen(2,9,2),shop3:shopGen(25,480,1),digits3:digitsGen(3),digits4:digitsGen(4),digits5:digitsGen(5),
op2:opGen(['+','−','×'],0),op3:opGen(['+','−','×','÷'],1),expr2:exprGen(2),expr3:exprGen(3),expr4:exprGen(4)};
Object.assign(NB,noMC(NBX));
/* ======================================================
   生活應用題庫：同一批情境可出成
   lifeGen  → 算出答案（填數字）
   sopGen   → 判斷要用哪一個運算符號（a ○ b）
   L = 年級難度：2 二年級、3 三年級、4 四年級
   ====================================================== */
const borrowPair=(lo,hi,blo)=>{let a,b,k=0;do{a=R(lo,hi);b=R(blo,a-Math.floor(lo/4))}while(++k<80&&!((a%10)<(b%10)||(Math.floor(a/10)%10)<(Math.floor(b/10)%10)));return [a,b]};
const carryPair=(lo,hi,blo,bhi,cap)=>{let a,b,k=0;do{a=R(lo,hi);b=R(blo,bhi)}while(++k<80&&!(((a%10)+(b%10)>=10||(Math.floor(a/10)%10)+(Math.floor(b/10)%10)>=10)&&a+b<=cap));return [a,b]};
const NUMS={ // 依年級給數字（二年級三位數、要進位／借位）
  add:L=>L===2?carryPair(125,560,108,399,999):L===3?carryPair(1250,5800,860,3900,9999):[R(1200,8000),R(1050,9000)],
  sub:L=>L===2?borrowPair(300,960,108):L===3?borrowPair(2000,9500,560):[R(3000,9999),R(1050,2800)],
  mul:L=>L===2?[R(3,9),R(3,9)]:L===3?[R(25,350),R(3,9)]:[R(105,480),R(12,35)],
  div:L=>{const b=L===4?R(12,35):R(3,9),q=L===2?R(3,9):L===3?R(12,85):R(5,28);return [b*q,b]},
};
const LIFE=[
 {op:'+',f:(L,p)=>{const [a,b]=NUMS.add(L);return {st:`停車場有 ${a} 輛車，<br>又開進來 ${b} 輛。`,ask:'現在停車場有幾輛車？',a,b,u:'輛'}}},
 {op:'+',f:(L,p)=>{const [a,b]=NUMS.add(L);return {st:`${p}早上走了 ${a} 步，<br>下午走了 ${b} 步。`,ask:'這一天一共走了幾步？',a,b,u:'步'}}},
 {op:'+',f:(L,p)=>{const [a,b]=NUMS.add(L);return {st:`一件上衣 ${a} 元，<br>一條褲子 ${b} 元。`,ask:'兩件一起買，要多少元？',a,b,u:'元'}}},
 {op:'+',f:(L,p)=>{const [a,b]=NUMS.add(L);return {st:`魚缸裡有 ${a} 條小魚，<br>爸爸又放進 ${b} 條。`,ask:'現在魚缸裡有幾條小魚？',a,b,u:'條'}}},
 {op:'+',f:(L,p)=>{const [a,b]=NUMS.add(L);return {st:`園遊會第一天來了 ${a} 人，<br>第二天來了 ${b} 人。`,ask:'兩天一共來了幾人？',a,b,u:'人'}}},
 {op:'−',f:(L,p)=>{const [a,b]=NUMS.sub(L);return {st:`${p}有 ${a} 元，<br>買玩具花了 ${b} 元。`,ask:'還剩多少元？',a,b,u:'元'}}},
 {op:'−',f:(L,p)=>{const [a,b]=NUMS.sub(L);return {st:`書架上有 ${a} 本書，<br>被借走了 ${b} 本。`,ask:'書架上還剩幾本書？',a,b,u:'本'}}},
 {op:'−',f:(L,p)=>{const a=L===2?R(120,160):R(140,175),b=a-R(5,30);return {st:`哥哥身高 ${a} 公分，<br>弟弟身高 ${b} 公分。`,ask:'哥哥比弟弟高幾公分？',a,b,u:'公分'}}},
 {op:'−',f:(L,p)=>{const [a,b]=NUMS.sub(L);return {st:`電影院有 ${a} 個座位，<br>已經坐了 ${b} 人。`,ask:'還有幾個空位？',a,b,u:'個'}}},
 {op:'−',f:(L,p)=>{const [a,b]=NUMS.sub(L);return {st:`一捲毛線長 ${a} 公分，<br>織圍巾用掉 ${b} 公分。`,ask:'還剩幾公分？',a,b,u:'公分'}}},
 {op:'×',f:(L,p)=>{const [a,b]=NUMS.mul(L);return {st:`一包糖果有 ${a} 顆，<br>買了 ${b} 包。`,ask:'一共有幾顆糖果？',a,b,u:'顆'}}},
 {op:'×',f:(L,p)=>{const b=L===2?R(2,9):L===3?R(12,25):R(105,250);return {st:`一輛汽車有 4 個輪子，<br>停車場有 ${b} 輛汽車。`,ask:'一共有幾個輪子？',a:4,b,u:'個'}}},
 {op:'×',f:(L,p)=>{const [a,b]=NUMS.mul(L);return {st:`公園每排種 ${a} 棵樹，<br>種了 ${b} 排。`,ask:'一共種了幾棵樹？',a,b,u:'棵'}}},
 {op:'×',f:(L,p)=>{const [a,b]=NUMS.mul(L);return {st:`一盒蛋糕 ${a} 元，<br>${p}買了 ${b} 盒。`,ask:'一共要付多少元？',a,b,u:'元'}}},
 {op:'×',f:(L,p)=>{const b=L===2?R(2,9):L===3?R(10,30):R(52,99);return {st:`1 個星期有 7 天。`,ask:`${b} 個星期一共有幾天？`,a:7,b,u:'天'}}},
 {op:'÷',f:(L,p)=>{const [a,b]=NUMS.div(L);return {st:`${a} 顆蘋果，<br>平分給 ${b} 個人。`,ask:'每人分到幾顆？',a,b,u:'顆'}}},
 {op:'÷',f:(L,p)=>{const [a,b]=NUMS.div(L);return {st:`班上有 ${a} 位同學，<br>每 ${b} 人分成一組。`,ask:'可以分成幾組？',a,b,u:'組'}}},
 {op:'÷',f:(L,p)=>{const [a,b]=NUMS.div(L);return {st:`一枝筆 ${b} 元，<br>${p}有 ${a} 元。`,ask:'剛好可以買幾枝筆？',a,b,u:'枝'}}},
 {op:'÷',f:(L,p)=>{const [a,b]=NUMS.div(L);return {st:`一條緞帶長 ${a} 公分，<br>每 ${b} 公分剪成一段。`,ask:'可以剪成幾段？',a,b,u:'段'}}},
 {op:'÷',f:(L,p)=>{const [a,b]=NUMS.div(L);return {st:`${a} 張貼紙，<br>平分給 ${b} 個小朋友。`,ask:'每人分到幾張？',a,b,u:'張'}}},
];
const OPWHY={'+':'把兩個數量合起來（又、一共、兩樣一起），用加法。','−':'拿走一些、還剩多少、比多少，用減法。','×':'每一份一樣多，有好幾份，用乘法。','÷':'平分、每幾個分成一份，用除法。'};
const calcOp=(a,o,b)=>o==='+'?a+b:o==='−'?a-b:o==='×'?a*b:a/b;
function pickLife(ops,L){const t=pick(LIFE.filter(x=>ops.includes(x.op)));const d=t.f(L,nm());return Object.assign(d,{op:t.op,v:calcOp(d.a,t.op,d.b)})}
function lifeGen(ops,L){return function life(){
  const d=pickLife(ops,L);
  return {q:story(d.st,d.ask),a:N(d.v,d.u),e:`${OPWHY[d.op]}<br>${d.a} ${d.op} ${d.b} = <b>${d.v}</b> ${d.u}`};
}}
function sopGen(ops,L){return function sop(){
  const d=pickLife(ops,L);const opts=ops.slice();
  return {q:lead('要用哪一個符號來算？')+story(d.st,d.ask)+`<div class="big">${d.a} ○ ${d.b} = ?</div>`,a:{t:'mc',cmp:true,opts,v:opts.indexOf(d.op)},
    e:`${OPWHY[d.op]}<br>所以填 <b>${d.op}</b>：${d.a} ${d.op} ${d.b} = ${d.v} ${d.u}`};
}}
Object.assign(NB,{
  life2a:lifeGen(['+','−'],2),life2:lifeGen(['+','−','×'],2),life3a:lifeGen(['+','−'],3),life3m:lifeGen(['+','−','×'],3),life3:lifeGen(['+','−','×','÷'],3),life4:lifeGen(['+','−','×','÷'],4),
  sop2a:sopGen(['+','−'],2),sop2:sopGen(['+','−','×'],2),sop3:sopGen(['+','−','×','÷'],3),sop4:sopGen(['+','−','×','÷'],4),
});

/* 兩步驟應用題（先算一步，再算第二步） */
function twoGen(L,mul){return function two(){
  const p=nm(),q2=nm();const ts=mul?[0,1,2,3,4,5]:[0,1];const t=pick(ts);
  if(t===0){const x=L===2?R(500,980):R(4000,9800),a=Math.floor(x*R(20,40)/100),b=Math.floor(x*R(15,35)/100);return {q:story(`${p}有 ${x} 元，<br>買故事書花了 ${a} 元，<br>又買文具花了 ${b} 元。`,'還剩多少元？'),a:N(x-a-b,'元'),e:`先減書：${x} − ${a} = ${x-a}<br>再減文具：${x-a} − ${b} = <b>${x-a-b}</b> 元`}}
  if(t===1){const x=L===2?R(180,480):R(1800,4800),a=L===2?R(25,90):R(250,900);return {q:story(`哥哥有 ${x} 張卡片，<br>弟弟比哥哥少 ${a} 張。`,'兩個人一共有幾張？'),a:N(x+x-a,'張'),e:`先算弟弟：${x} − ${a} = ${x-a} 張<br>再合起來：${x} + ${x-a} = <b>${x+x-a}</b> 張`}}
  if(t===2){const a=L===2?R(4,9):R(12,48),b=R(3,9),c=R(5,a*b-5);return {q:story(`一盒有 ${a} 顆巧克力，<br>買了 ${b} 盒，<br>分給同學 ${c} 顆。`,'還剩幾顆？'),a:N(a*b-c,'顆'),e:`先算一共：${a} × ${b} = ${a*b} 顆<br>再減分掉的：${a*b} − ${c} = <b>${a*b-c}</b> 顆`}}
  if(t===3){const a=L===2?R(6,12):R(35,180),b=R(3,9),pay=payFor(a*b);return {q:story(`一枝自動筆 ${a} 元，<br>${p}買了 ${b} 枝，付了 ${pay} 元。`,'要找回多少元？'),a:N(pay-a*b,'元'),e:`先算要付：${a} × ${b} = ${a*b} 元<br>再算找回：${pay} − ${a*b} = <b>${pay-a*b}</b> 元`}}
  if(t===4){const a=R(3,9),b=R(3,9),c=L===2?R(3,9):R(12,40),d=R(2,6);return {q:story(`操場上有 ${b} 排同學，每排 ${a} 人，<br>旁邊還有 ${d} 組，每組 ${c} 人。`,'一共有幾人？'),a:N(a*b+c*d,'人'),e:`排好的：${a} × ${b} = ${a*b}<br>分組的：${c} × ${d} = ${c*d}<br>合起來：${a*b} + ${c*d} = <b>${a*b+c*d}</b> 人`}}
  const a=L===2?R(4,9):R(15,60),b=R(3,9),x=a*b+R(L===2?20:200,L===2?300:2000);return {q:story(`一本書有 ${x} 頁，<br>${q2}每天看 ${a} 頁，看了 ${b} 天。`,'還剩幾頁沒看？'),a:N(x-a*b,'頁'),e:`先算看了幾頁：${a} × ${b} = ${a*b}<br>再算剩下：${x} − ${a*b} = <b>${x-a*b}</b> 頁`};
}}
Object.assign(NB,{two2a:twoGen(2,false),two2:twoGen(2,true),two3:twoGen(3,true)});
/* 判斷對錯：把填數字的題目改成「某某說答案是…，說得對嗎？」 */
function toTF(q){
  if(q.a.t!=='num')return q;const m=toMC(q);if(m===q)return q;
  const right=Math.random()<.5,okTxt=m.a.opts[m.a.v],shown=right?okTxt:m.a.opts.find((o,i)=>i!==m.a.v),who=nm();
  return Object.assign({},q,{q:q.q+`<div class="claim">${who}說：「答案是 <b>${shown}</b>。」</div><div class="ask">${who}說得對嗎？</div>`,
    a:{t:'mc',cmp:true,tf:true,opts:['○ 對','✕ 不對'],v:right?0:1},e:(right?`${who}說得對！`:`${who}說錯了，正確答案是 <b>${okTxt}</b>。`)+'<br>'+q.e,mcFrom:'tf'});
}

/* ======================================================
   把填答題改成四選一：錯誤選項取自常見錯誤
   （忘記進位／借位差 10、差 1、小數點錯位、分子分母顛倒…）
   ====================================================== */
function toMC(q){
  if(q.nomc)return q;
  const a=q.a;let ok,cands=[];
  const unit=u=>u?(u==='%'?'%':' '+u):'';
  if(a.t==='num'){
    const v=a.v,dp=(String(v).split('.')[1]||'').length,u=Math.pow(10,-dp);
    const f=x=>parseFloat((+x).toFixed(dp+3));
    const likely=[v+10*u,v-10*u,v+u,v-u];
    if(v>=100*u)likely.push(v+100*u,v-100*u);
    if(dp===0&&v>=12&&v%10){const r=+String(v).split('').reverse().join('');if(r!==v)likely.push(r)}
    if(dp>0)likely.push(v*10,v/10);   // 小數題才放「小數點錯位」的選項
    const more=[v+2*u,v-2*u,v+3*u,v+5*u];
    cands=shuffle(likely).concat(shuffle(more)).map(f).filter(x=>x>=0&&Math.abs(x-v)>1e-9);
    ok=dec(v)+unit(a.u);cands=cands.map(x=>dec(x)+unit(a.u));
  }else if(a.t==='frac'){
    const show=(n,d)=>(a.needMix?frv(n,d,{mix:true}):a.reduce?frv(n,d,{reduce:true,mix:a.mix}):(a.mix&&n>d?frv(n,d,{mix:true}):fr(n,d)))+unit(a.u);
    const N=a.n,D=a.d,same=(n,d)=>n*D===N*d;
    const list=shuffle([[N+1,D],[N-1,D],[N,D+1],[N,D-1],[D,N]]).concat(shuffle([[N+2,D],[N+D,D],[N,D+2]]));
    ok=show(N,D);cands=list.filter(([n,d])=>n>0&&d>1&&!same(n,d)&&!(a.needMix&&(n<=d||n%d===0))).map(([n,d])=>show(n,d));
  }else if(a.t==='multi'){
    const txt=ps=>ps.map(p=>(p.pre?p.pre+' ':'')+p.v+(p.suf?' '+p.suf:'')).join(' ');
    const tweak=(i,dv)=>a.parts.map((p,j)=>j===i?Object.assign({},p,{v:p.v+dv}):p);
    const valid=ps=>ps.every(p=>p.v>=0&&!((p.suf==='分'||p.suf==='秒')&&p.v>=60)&&!(p.suf==='時'&&(p.v<1||p.v>23)));
    const list=[];
    a.parts.forEach((p,i)=>{const st=(p.suf==='分'||p.suf==='秒')&&p.v%5===0?5:1;list.push(tweak(i,st),tweak(i,-st),tweak(i,2*st))});
    if(a.parts.length===2&&a.parts[0].v!==a.parts[1].v)list.push(a.parts.map((p,j)=>Object.assign({},p,{v:a.parts[1-j].v})));
    ok=txt(a.parts);cands=shuffle(list).filter(valid).map(txt);
  }else return q;
  const w=[];cands.forEach(c=>{if(c!==ok&&w.indexOf(c)<0)w.push(c)});
  if(w.length<3)return q;
  return Object.assign({},q,{a:MC(ok,w.slice(0,3)),mcFrom:a.t});
}

window.MQ_GEN={g2,g3,g4,g5,g6,m258,m3697,mAll,mx258,mx3697,mxAll,util:{fr,frv,gcd,dec,simp,R,pick,shuffle,toMC,toTF},NB};
})();
