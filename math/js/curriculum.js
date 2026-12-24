/* 數學大冒險：世界與地圖（依 108 課綱各年級數學學習重點編排）
   每張地圖 gens 依序切成 3 個小關（每關 2 種題型），魔王關混合全部題型 */
(function(){
const {g2,g3,g4,g5,g6,m258,m3697,mAll,mx258,mx3697,mxAll,NB}=window.MQ_GEN;
window.MQ_WORLDS=[
{g:2,name:'新手村',sub:'二年級',color:'#2EB872',dark:'#1E8F56',icon:'🏡',maps:[
  {t:'1000 以內的數',d:'百、十、一的位值，數數與比大小',icon:'🔢',boss:'數字史萊姆',gens:[g2.place,g2.digit,NB.digits3,g2.count,g2.money,g2.cmp,g2.most]},
  {t:'加加減減',d:'二、三位數加減（進位、退位）',icon:'➕',boss:'加減蘑菇王',gens:[g2.add2,g2.sub2,NB.sop2a,g2.add3,g2.sub3,NB.life2a,NB.op2,g2.miss,g2.word,NB.two2a,NB.expr2]},
  {t:'乘法練習場（一）',d:'2、5、4、8 的乘法',icon:'✖️',boss:'跳跳兔隊長',lesson:[2,5,4,8],gens:[m258.arr,m258.rep,m258.skip,m258.mul,m258.miss,m258.comm,m258.cmp,m258.table,m258.word,NB.shop2m,mx258.say,mx258.pickx,mx258.pic,mx258.times,mx258.terms,mx258.diff,mx258.same,mx258.most,mx258.row,NB.weq]},
  {t:'乘法練習場（二）',d:'3、6、9、7、1、0 的乘法',icon:'🧮',boss:'九九蛇',lesson:[3,6,9,7,1,0],gens:[m3697.arr,m3697.rep,m3697.skip,m3697.mul,m3697.miss,m3697.comm,m3697.cmp,m3697.table,mAll.word,NB.two2,NB.sop2,NB.op2,mx3697.say,mx3697.pickx,mx3697.pic,mx3697.times,mx3697.terms,mx3697.diff,mx3697.same,mx3697.most,mx3697.row,NB.weq,NB.recipe,NB.oneMore]},
  {t:'長度與時間',d:'公尺與公分、認識時鐘、時間量',icon:'⏰',boss:'滴答鐘怪',gens:[g2.cmm,g2.len,g2.clock,g2.dur,g2.days,g2.clock]},
  {t:'村莊市集',d:'錢幣、兩步驟問題、平分與分數初步',icon:'🛒',boss:'糖果大盜',gens:[g2.change,NB.shop2,NB.life2,g2.two,g2.mulplus,NB.recipe,NB.oneMore,NB.sop2,NB.expr2,g2.share,NB.two2,g2.unitfrac,NB.life2]},
]},
{g:3,name:'冒險森林',sub:'三年級',color:'#0FA3A3',dark:'#0A7878',icon:'🌲',maps:[
  {t:'一萬以內的數',d:'四位數位值、加減與比大小',icon:'🍄',boss:'千年樹精',gens:[g3.place,NB.digits4,g3.cmp,g3.add,g3.sub,g3.word,NB.life3a,g3.miss]},
  {t:'乘法小徑',d:'二、三位數乘以一位數',icon:'🌿',boss:'倍增藤蔓',gens:[g3.m10,g3.m21,g3.m31,NB.shop3,g3.mword,NB.life3m,g3.mstep,NB.two3,NB.expr3]},
  {t:'除法溪谷',d:'除法與餘數、驗算、應用',icon:'💧',boss:'分分河狸',gens:[g3.d1,g3.drem,NB.op3,g3.d3,NB.sop3,g3.dcheck,g3.dword,NB.life3,NB.two3,NB.expr3,g3.dceil]},
  {t:'分數花園',d:'認識分數、同分母比較與加減',icon:'🌼',boss:'花瓣精靈',gens:[g3.fpic,g3.fone,g3.fcmp,g3.fof,g3.fadd,g3.fsub]},
  {t:'小數螢火蟲',d:'一位小數、小數與分數、加減',icon:'✨',boss:'螢光蟲王',gens:[g3.dcount,g3.dfrac,g3.dcmp,g3.dlen,g3.dadd,g3.dsub]},
  {t:'森林量量看',d:'毫米、公斤公克、公升毫公升、時分秒',icon:'⚖️',boss:'秤砣熊',gens:[g3.mm,g3.kg,g3.L,g3.sec,g3.tadd,g3.kg]},
]},
{g:4,name:'巨人山谷',sub:'四年級',color:'#E8803A',dark:'#B85F22',icon:'⛰️',maps:[
  {t:'大數山壁',d:'億、萬的位值，大數比較與概數',icon:'🪨',boss:'億萬岩巨人',gens:[g4.bplace,g4.bwrite,g4.bunit,NB.digits5,g4.bcmp,g4.round]},
  {t:'乘除峽谷',d:'多位數乘法、除以二位數',icon:'🌋',boss:'雙頭峽谷龍',gens:[g4.m32,g4.mzero,g4.d2,g4.drem2,NB.sop4,g4.mdword,NB.life4]},
  {t:'四則運算橋',d:'先乘除後加減、括號、併式與簡便算法',icon:'🌉',boss:'順序守橋人',gens:[g4.ord,g4.par,g4.easy,g4.dist,NB.expr4,g4.w4,NB.life4]},
  {t:'分數溫泉',d:'假分數、帶分數、等值分數、同分母加減',icon:'♨️',boss:'溫泉河童',gens:[g4.toMix,g4.toImp,g4.feq,g4.fint,g4.fadd,g4.fsub]},
  {t:'小數礦坑',d:'二位小數、加減、整數倍、單位換算',icon:'⛏️',boss:'寶石礦工王',gens:[g4.d2place,g4.dcmp2,g4.dadd2,g4.dsub2,g4.dmul,g4.dunit]},
  {t:'巨石陣',d:'角度、長方形與正方形的周長和面積',icon:'📐',boss:'方塊石像',gens:[g4.tri,g4.line,g4.rper,g4.rarea,g4.sq,g4.aunit]},
]},
{g:5,name:'魔法學院',sub:'五年級',color:'#8B5CF6',dark:'#6A3FD1',icon:'🔮',maps:[
  {t:'因數倍數教室',d:'因數、倍數、公因數、公倍數',icon:'📚',boss:'倍數貓頭鷹',gens:[g5.nfac,g5.isfac,g5.ismul,g5.mult,g5.gcd,g5.lcm]},
  {t:'通分煉金室',d:'擴分、約分、異分母比較與加減',icon:'⚗️',boss:'通分煉金師',gens:[g5.expand,g5.simp,g5.eqfrac,g5.fcmp,g5.fadd,g5.fsub,g5.mixadd]},
  {t:'分數咒語課',d:'分數乘法、整數相除用分數表示',icon:'🪄',boss:'乘法咒語書',gens:[g5.fxi,g5.fof,g5.fxf,g5.mxi,g5.idiv,g5.fword]},
  {t:'小數與百分率',d:'小數乘法、乘除 10/100/1000、百分率與折扣',icon:'💯',boss:'折扣魔像',gens:[g5.shift,g5.dxd,g5.dxd2,g5.dword,g5.pct,g5.disc,g5.pof]},
  {t:'面積魔法陣',d:'平行四邊形、三角形、梯形面積、公頃',icon:'🔺',boss:'三角幽靈',gens:[g5.para,g5.tri,g5.trap,g5.hgt,g5.hunit,g5.trap]},
  {t:'體積寶物庫',d:'長方體、正方體體積與容積',icon:'📦',boss:'寶箱怪',gens:[g5.cube,g5.cub,g5.vunit,g5.edge,g5.water,g5.cub]},
]},
{g:6,name:'王者城堡',sub:'六年級',color:'#E0475E',dark:'#B32C43',icon:'🏰',maps:[
  {t:'質數城門',d:'質數、質因數分解、最大公因數與最小公倍數',icon:'🚪',boss:'質數守門將',gens:[g6.prime,g6.pf,g6.gcd,g6.lcm,g6.gword,g6.lword]},
  {t:'分數除法塔',d:'分數除以整數、分數除以分數',icon:'🗼',boss:'倒數巫師',gens:[g6.fdi,g6.idf,g6.samediv,g6.fdf,g6.mdf,g6.fdword]},
  {t:'小數除法廳',d:'小數除法、取概數',icon:'🕯️',boss:'小數點騎士',gens:[g6.ddi,g6.ddword,g6.idd,g6.ddd,g6.dround,g6.ddd]},
  {t:'比例議事廳',d:'比、比值、最簡整數比、按比分配',icon:'⚖️',boss:'天秤大臣',gens:[g6.rval,g6.req,g6.rsimp,g6.pct,g6.rsplit,g6.req]},
  {t:'速率競技場',d:'速率、距離、時間與單位換算',icon:'🏇',boss:'疾風飛馬',gens:[g6.v,g6.dist,g6.time,g6.vconv,g6.dist,g6.v]},
  {t:'圓頂王座',d:'圓周長、圓面積、柱體體積',icon:'👑',boss:'圓環魔王',gens:[g6.circ,g6.carea,g6.semi,g6.prism,g6.cyl,g6.carea]},
]},
];
})();
