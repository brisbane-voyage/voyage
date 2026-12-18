/* 數學大冒險：原創怪物圖鑑（40 隻，每個世界 8 隻；有 evo 的會進化）
   畫法在 mons-art.js；id 不能改（存檔用）。 */
(function(){
'use strict';
const M=(id,g,n,d,spec,evo)=>Object.assign({id,g,n,d},{spec,evo:evo||null});
window.MQ_MONS=[
/* 新手村（二年級）：草地小怪 */
M('m01',2,'草草團','頭上長小芽的圓圓團子，最愛曬太陽。',{body:'round',c:'#7ed957',top:'sprout',c2:'#4cc35a',belly:'#e9ffd6',mouth:'smile',ir:'#3d8b3d'},{n:'森林團長',spec:{c:'#58c447',top:'leaf',extra:'crown',belly:'#dfffc8'}}),
M('m02',2,'露珠史萊姆','清晨的一滴露水變成的，走路會啵啵響。',{body:'blob',c:'#6ec8ff',belly:null,mouth:'open',ir:'#1f6fd1',arms:false},{n:'彩虹史萊姆',spec:{c:'#9a8cff',top:'star',c2:'#ffd23f',pat:'stars',pc:'#ffffff'}}),
M('m03',2,'蘑菇寶','戴著紅點點帽子，下雨天最開心。',{body:'bean',c:'#ffe3c2',top:'mush',c2:'#ef4b5c',mouth:'smile',ir:'#8a5226'}),
M('m04',2,'花瓣兔','耳朵像花瓣，會跳很高。',{body:'round',c:'#ffd6e8',top:'bunny',mouth:'w',ir:'#e0508a',lash:true,belly:'#ffffff'},{n:'花冠兔',spec:{c:'#ffb8d9',extra:'crown',pat:'stars',pc:'#ffffff'}}),
M('m05',2,'葉子貓','尾巴是一片大葉子，喜歡在樹下睡午覺。',{body:'round',c:'#b6e66a',top:'cat',tail:'leaf',mouth:'w',ir:'#2f9e44'}),
M('m06',2,'圓石龜','背著一顆圓石頭，慢慢走但很穩。',{body:'wide',c:'#a3d977',top:'shell',c2:'#b9a07a',mouth:'smile',ir:'#5a4a2a',pat:'spots',pc:'#7aa84a'},{n:'山岩大龜',spec:{c:'#86c35a',c2:'#8f7a5a',extra:'helmet',xc:'#2eb872'}}),
M('m07',2,'蜜蜂球','肚子有條紋，嗡嗡嗡地數花朵。',{body:'round',c:'#ffd23f',top:'antenna',c2:'#2b2a33',wings:'bug',pat:'stripes',pc:'#3a2e1e',mouth:'open',ir:'#8a5226'}),
M('m08',2,'蒲公英','一吹就飄呀飄，會帶著好運氣。',{body:'round',c:'#fff3b0',top:'cloud',mouth:'o',ir:'#d99a00',belly:null},{n:'星光蒲公英',spec:{c:'#fff7d6',top:'halo',extra:'gem',xc:'#ffd23f'}}),
/* 冒險森林（三年級） */
M('m09',3,'苔苔熊','身上長著軟軟的青苔，抱起來很舒服。',{body:'round',c:'#5cc9a7',top:'bear',c2:'#c9f5e6',belly:'#c9f5e6',mouth:'smile',ir:'#1f6f5a'},{n:'森林熊王',spec:{c:'#2fae8a',extra:'crown',pat:'spots',pc:'#1f8a6a'}}),
M('m10',3,'松果鼠','臉頰塞滿松果，數到 100 才吃。',{body:'pear',c:'#d9935a',top:'bear',c2:'#ffd1a8',tail:'fluffy',tc:'#b5733e',belly:'#ffe6cc',mouth:'w',ir:'#5a3216'}),
M('m11',3,'螢火精','晚上屁股會發光，幫迷路的人照路。',{body:'bean',c:'#8be0d0',top:'antenna',c2:'#fff176',wings:'bug',mouth:'smile',ir:'#0f8a7a',belly:'#fff9b0'},{n:'星河螢火精',spec:{c:'#6c8cff',wings:'fairy',pat:'stars',pc:'#fff176'}}),
M('m12',3,'樹枝龍','小小的角像樹枝，打噴嚏會飄出葉子。',{body:'round',c:'#4fbf7a',top:'horn2',c2:'#a77b4a',tail:'curl',mouth:'fang',ir:'#ffb020',belly:'#dff7c4'},{n:'古樹龍',spec:{c:'#2f9e5a',wings:'dragon',wc:'#8fe08a',top:'crystal',c2:'#a6f0a0'}}),
M('m13',3,'泡泡蛙','說話會吐出泡泡，最會算倍數跳。',{body:'wide',c:'#3fd18a',top:'bear',c2:'#3fd18a',mouth:'open',ir:'#ffb020',belly:'#e8ffd0',pat:'spots',pc:'#24a866'}),
M('m14',3,'小鹿寶','頭上的小角會開花，走路沒有聲音。',{body:'bean',c:'#e0a46c',top:'antenna',c2:'#ffb3d1',pat:'spots',pc:'#fff4e0',mouth:'smile',ir:'#5a3216',lash:true},{n:'花角鹿',spec:{c:'#d48a4c',top:'petal',c2:'#ffc6dd',extra:'gem',xc:'#ff8fc0'}}),
M('m15',3,'藤蔓蛇','身體像長長的藤蔓，會繞成數字 8。',{body:'bean',c:'#7cd36b',tail:'snake',mouth:'w',ir:'#c79410',pat:'scales',pc:'#3f9b4b',arms:false,feet:false}),
M('m16',3,'夜梟寶','眼睛大大的，晚上最清醒。',{body:'pear',c:'#8a7ad8',top:'tuft',c2:'#6a5ac0',wings:'bird',mouth:'beak',ir:'#ffb020',belly:'#e9e3ff'},{n:'智慧夜梟',spec:{c:'#6a5ac0',extra:'glasses'}}),
/* 巨人山谷（四年級） */
M('m17',4,'火花蜥','尾巴有一團小火花，冬天抱著很溫暖。',{body:'round',c:'#ff9a4a',tail:'flame',top:'tuft',c2:'#ff7a1a',belly:'#ffe2b8',mouth:'fang',ir:'#c0392b'},{n:'烈焰蜥',spec:{c:'#ff6a2a',top:'flame',wings:'dragon',wc:'#ffb36b'}}),
M('m18',4,'岩石寶','看起來硬硬的，其實怕癢。',{body:'wide',c:'#b0a090',top:'crystal',c2:'#ffd08a',pat:'spots',pc:'#8a7a6a',mouth:'smile',ir:'#5a4a3a'}),
M('m19',4,'熔岩豆','身體暖暖的，會把冷冰冰的數字烤熱。',{body:'bean',c:'#ff6b4a',top:'flame',c2:'#ffb020',pat:'spots',pc:'#ffcf6b',mouth:'open',ir:'#7a1010'},{n:'火山巨豆',spec:{c:'#e8452a',extra:'crown',evoExtra:'gem',xc2:'#ffd23f'}}),
M('m20',4,'沙漠狐','大耳朵可以聽到很遠的聲音。',{body:'round',c:'#f2b562',top:'fox',c2:'#fff1d6',tail:'fluffy',tc:'#f2b562',belly:'#fff1d6',mouth:'w',ir:'#8a5226',lash:true}),
M('m21',4,'風箏鷹','飛得很高，從天空數山谷裡的羊。',{body:'pear',c:'#e8803a',top:'tuft',c2:'#c96a24',wings:'bird',wc:'#ffc48a',mouth:'beak',ir:'#5a3216',belly:'#fff1e0'},{n:'雲頂大鷹',spec:{c:'#d0662a',wings:'dragon',wc:'#ffd1a0',extra:'scarf',xc:'#3b82f6'}}),
M('m22',4,'礦晶蟲','背上長著亮晶晶的礦石，最會測量。',{body:'wide',c:'#9b8cff',top:'crystal',c2:'#7fe3ff',top2:null,mouth:'smile',ir:'#3b2ea0',pat:'scales',pc:'#7a6ae0'}),
M('m23',4,'山羊角','角捲捲的，爬山從來不喘。',{body:'round',c:'#f3ecdf',top:'curl',c2:'#b89a6a',mouth:'w',ir:'#8a6a3a',belly:null},{n:'山王羊',spec:{c:'#ffffff',extra:'crown',evoExtra:'scarf',xc2:'#e8803a'}}),
M('m24',4,'太陽獅','鬃毛像太陽，笑起來整座山都亮了。',{body:'round',c:'#ffc04d',top:'mane',c2:'#ff8a1f',mouth:'open',ir:'#8a4b10',belly:'#fff1c6'}),
/* 魔法學院（五年級） */
M('m25',5,'星星精','頭上頂著一顆星，會許願算分數。',{body:'blob',c:'#b39cff',top:'star',c2:'#ffd23f',pat:'stars',pc:'#ffffff',mouth:'smile',ir:'#5a3ec8',lash:true},{n:'流星精靈',spec:{c:'#7c5cff',wings:'fairy',extra:'gem',xc:'#ffd23f'}}),
M('m26',5,'月亮貓','只在晚上出現，尾巴尖尖會發光。',{body:'round',c:'#5a5a9a',top:'cat',tail:'curl',mouth:'w',ir:'#ffd23f',belly:'#c9c6ff',extra:'none'},{n:'滿月貓',spec:{c:'#3e3e80',top:'moon',c2:'#ffe066',wings:'bat',wc:'#2a2a5a'}}),
M('m27',5,'魔法書怪','翻開肚子就有一題題目。',{body:'wide',c:'#8b5cf6',top:'horn2',c2:'#ffd23f',extra:'book',xc:'#ff8fc0',mouth:'fang',ir:'#ffb020'}),
M('m28',5,'水晶兔','耳朵是透明的水晶，叮叮作響。',{body:'round',c:'#c9e8ff',top:'bunny',mouth:'w',ir:'#3b82f6',lash:true,belly:'#ffffff',pat:'stars',pc:'#8fd0ff'},{n:'冰晶兔后',spec:{c:'#a8d8ff',extra:'crown',evoExtra:'gem',xc2:'#5ad8ff'}}),
M('m29',5,'雲朵羊','毛像棉花糖雲，下雨時會縮小。',{body:'round',c:'#ffffff',top:'cloud',mouth:'smile',ir:'#7c5cff',pat:'none'}),
M('m30',5,'彩虹魚','鱗片有七種顏色，在空中游泳。',{body:'round',c:'#5ad8ff',top:'fin',tail:'fish',tc:'#ff8fc0',pat:'scales',pc:'#ffffff',mouth:'o',ir:'#1f6fd1',arms:false,feet:false},{n:'天空鯨',spec:{c:'#3b9cff',body:'wide',extra:'gem',xc:'#ff8fc0',wings:'fairy'}}),
M('m31',5,'幽靈泡','軟軟飄飄，怕黑但不怕題目。',{body:'blob',c:'#eef0ff',mouth:'open',ir:'#8b5cf6',arms:true,feet:false,top:'halo',c2:'#b39cff'}),
M('m32',5,'咒語蝶','翅膀上寫著神奇的數字。',{body:'bean',c:'#ff8fd0',wings:'fairy',wc:'#ffd6f5',top:'antenna',c2:'#ffd23f',mouth:'smile',ir:'#c0267a',lash:true},{n:'極光蝶',spec:{c:'#c86bff',wc:'#b8f0ff',extra:'crown'}}),
/* 王者城堡（六年級） */
M('m33',6,'盾牌龜','手上的盾牌可以擋住任何難題。',{body:'wide',c:'#7fc8a9',top:'shell',c2:'#c9a46a',extra:'shield',xc:'#3b82f6',mouth:'smile',ir:'#2a5a4a'},{n:'城牆巨龜',spec:{c:'#5aa88a',evoExtra:'helmet',xc2:'#e8383b'}}),
M('m34',6,'皇冠鳥','一出生就戴著小皇冠。',{body:'pear',c:'#ff6b8a',wings:'bird',wc:'#ffb3c4',extra:'crown',mouth:'beak',ir:'#8a1030',belly:'#ffe0e8',top:'tuft',c2:'#ff4f7b'}),
M('m35',6,'騎士狗','忠心的小騎士，守護城門。',{body:'round',c:'#d9a066',top:'bear',c2:'#b5733e',extra:'helmet',xc:'#e8383b',mouth:'open',ir:'#5a3216',belly:'#fff1e0'},{n:'聖騎犬',spec:{c:'#c88a4a',evoExtra:'shield',xc2:'#3b82f6',wings:'bird',wc:'#ffffff'}}),
M('m36',6,'寶石龍','身上鑲著寶石，比例算得最準。',{body:'round',c:'#e0475e',top:'horn2',c2:'#ffd23f',wings:'dragon',wc:'#ff9aa8',tail:'curl',extra:'gem',xc:'#5ad8ff',mouth:'fang',ir:'#ffb020',belly:'#ffe0e4'},{n:'寶石龍王',spec:{c:'#b32c43',top:'crystal',c2:'#5ad8ff',evoExtra:'crown'}}),
M('m37',6,'鐘聲熊','肚子上掛著金鈴鐺，報時最準。',{body:'round',c:'#b07a5a',top:'bear',c2:'#e8c4a0',extra:'bell',mouth:'smile',ir:'#3a2216',belly:'#f5dcc4'}),
M('m38',6,'旗幟狐','舉著城堡的旗子帶大家前進。',{body:'round',c:'#ff8a4a',top:'fox',c2:'#fff1e0',tail:'fluffy',tc:'#ff8a4a',extra:'flag',xc:'#3b82f6',mouth:'w',ir:'#5a2a10',belly:'#fff1e0'},{n:'將軍狐',spec:{c:'#e8662a',evoExtra:'crown'}}),
M('m39',6,'金幣鼠','口袋裡都是金幣，算錢從來不會錯。',{body:'pear',c:'#c9c9d6',top:'bear',c2:'#ffb3c4',extra:'coin',tail:'curl',mouth:'w',ir:'#3a3a5a',belly:'#ffffff'}),
M('m40',6,'火龍王子','城堡裡最勇敢的小龍，夢想是當國王。',{body:'round',c:'#ff5a3a',top:'horn2',c2:'#ffe08a',wings:'dragon',wc:'#ffb36b',tail:'flame',extra:'crown',mouth:'open',ir:'#ffd23f',belly:'#ffe6b8'},{n:'火龍國王',spec:{c:'#d8342a',top:'flame',c2:'#ffb020',evoExtra:'scarf',xc2:'#7c5cff'}}),
];
window.MQ_MONS.forEach(m=>{if(m.evo)m.spec.evo=m.evo.spec});
})();
