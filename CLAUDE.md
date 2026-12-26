# 航向布里斯本 — 專案說明（給 Claude Code）

純靜態 PWA，無 build 步驟。瀏覽器開 index.html 即可執行；GitHub Pages 由 .github/workflows/pages.yml 自動部署。

## 檔案
- index.html：畫面骨架（地圖、課程、結果、安裝教學、船長日誌）
- css/app.css：樣式（CSS 變數定義深淺色；主題色 --ocean #1E6FD9）
- js/phonics.js：Phonics 資料與拼讀分段（ABC 字母表、word family、PH 聲音表＋OVERRIDE、segment()、PHONICS 四座島）；音標一律用美式 IPA
- js/grammar-data.js：文法章節資料 GRAMMAR（w2 基礎灣、w3 進階礁、w4 深海峽、w5 IELTS）＋ EXTRA 補章與排序
- js/grammar2.js：文法教學模式（N = 每章的公式/用法/常見錯誤；grammarUnit2 產生六段式卡片；排句、改錯題型的渲染）
- js/vocab.js：單字港 VOCAB[band]（Band 3–7 各兩組 8 字，含美式 IPA 與例句；例句必須含單字原形）＋ vocabWorld(band)
- js/speaking.js：口語練習。TRAVEL（觀光／飯店入住／點餐／搭機／購物）、IELTS[band]（Part 1/2/3）、speakWorlds(band)、renderSpeak（SpeechRecognition en-US 辨識 → 關鍵字群組＋字數判斷 → 參考答案；不支援辨識時改用 MediaRecorder 錄音自評）
- js/study.js：做題中心。文法逐點練習（GD[單元名] 有資料時，grammarUnit2 改成「重點說明 → 5 題」）、單字階梯 vx（5.5 必備字五階＋錯字複習 S.wrong）、西廚英文 ck、閱讀 rd（文章卡＋可展開原文的題目）、寫作 wa（句子→段落）/ wb（Task 1 圖表、Task 2 議論文：計時、字數、自動檢查 ERRS、範文、自評、草稿 S.drafts、複製）；打字題用 norm() 比對（忽略大小寫標點、展開縮寫），句子題可按「我的答案也對」
- js/data/*.js：純資料，格式必須是 `window.NAME = <嚴格 JSON>;`。gd-w2/w3/w4（文法逐點題）、vx-1/vx-2（5.5 單字）、vx-chef（西廚）、reading（閱讀）、writing（寫作）。改完一定跑 `python -I tools/validate.py js/data/<檔名>.js`
- js/sfx.js：Web Audio 合成音效（window.sfx）
- js/app.js：引擎：語音(speechSynthesis en-US，自動挑美式語音、可在船長日誌手動選)、程度 BANDS（IELTS 3–7，S.band 決定推薦島、單字、口說題目與語速）、buildWorlds()、狀態(localStorage key ielts-voyage-v2)、地圖（全部關卡開放，可跳關）、卡片流程、徽章、彩帶、安裝
- sw.js：離線快取；改任何檔案後把 CACHE 版本號 +1
- assets/monsters/：原創怪物 SVG（vox.svg 已定稿；cast-sheet.svg 為八傑總表）

## 卡片型別（u.cards）
info / letter / word（含聲音積木；字裡有「·」就是音節卡）/ sent / listen / mc / formula / usage / mistakes / order / vocab / speak
study.js 新增：lesson（文法重點）/ input（打字作答：填空、翻譯、拼字、閱讀摘要填空）/ passage（閱讀全文）/ rq（閱讀選擇題）/ wfree（擴寫句子）/ essay（段落、Task 1、Task 2）。卡片有 vw 欄位時答錯會收進錯字本

## 規則
- 所有可讀文字用繁體中文；英文一律用美式發音朗讀（en-US），音標用美式 IPA
- 關卡不上鎖，任何關卡都能直接進入；程度只影響「推薦」與內容難度
- 不放外部學習網站連結；教材內建
- 角色為原創 Phonimon，不得使用寶可夢等受版權保護的角色或圖片
- 新增文法章節：在 grammar-data.js 加 G(...)，並在 grammar2.js 的 N 補 f/u/m
- 文法題每個重點固定 5 題、至少 3 種題型（mc / fix / fill / order / tr）；閱讀文章與寫作範文必須是原創
- 新增口說題：在 speaking.js 的 TRAVEL 或 IELTS[band] 加 item，k 是關鍵字群組（每組任一字命中即算）
- 任何改動後：bump sw.js 的 CACHE（新增 js 檔也要加進 FILES），並在手機 Safari/Chrome 實測發音與麥克風

## 抓寶系統（2026-12 完成）
- js/catch.js（window.CATCH）＋ js/mons-art.js（原創怪物畫法，和 math/js/mons-art.js、sanshang/mons-art.js 同一份，改一邊要複製到其他兩份）
- 怪物：起始夥伴 STARTERS 3 隻（s1 浪浪 dolphin、s2 尤尤 koala、s3 跳跳 kangaroo，第一次打開三選一）＋ 野生 WILD 32 隻（w01–w32，海灘大海／澳洲叢林／珊瑚礁河流／布里斯本城市四區，依世界索引 wi%4 出現）＋ 傳說 L1 南十字星龍；每隻的英文名字 en 就是單字，抓到會唸；id 不能改
- 對戰：startLesson 時 CATCH.start()（L.total ≥ 3 才有）；L.correct 被改成 getter/setter，每次增加就是夥伴攻擊（hit），傷害讓約七成題目答對時血歸零；血 <30% 出現丟球（抓抓球 70%、血 0 時 90%、黃金球必中）；沒抓到的在結算畫面 #rbattle 還能丟
- 道館賽：有 BOSS 的世界最後一關，館主是 3D 八傑（mon3d.js），通關拿道館徽章 S.gym；8 枚集滿 → 圖鑑出現傳說南十字星龍
- 球：S.balls（一開始 5）、S.sballs；今日目標 50 XP 達成 +3（S.ballDay）、連續天數每 7 天 +1 黃金球（S.sDay）
- 夥伴 S.buddy 每答對 +1 經驗 S.mxp，40 進化 S.evo；圖鑑 #scr-dex（頂列 📕），沒遇過剪影、遇過灰色、抓到全彩；首頁 hero 下方 .buddyrow 顯示夥伴、圖鑑數、徽章數、球數

## 數學大冒險（math/，獨立 PWA）
- math/index.html、math/css/math.css、math/manifest.json、math/sw.js（CACHE 前綴 math-quest-，改檔要 +1）
- math/js/gen.js：題目產生器（全部原創、數字隨機）；答案型別 num / frac / multi / mc，每題附解說 e
- math/js/avatar.js：原創角色（男生／女生）與配件 MQ_AV；24 種配件 × 5 色 = 120 個（item(i) 依序發放），slot：head/face/neck/back/hand；svg(kind,wear)
- 服裝（2026-12）：avatar.js 的 FITS.boy／FITS.girl 男生、女生各 12 套原創服裝；使用者指定男生是英雄系列（不要動物裝）、女生是公主系列。男：見習英雄、閃電、火焰、冰霜、星際、綠葉、勇者盔甲、忍者、太空、救火、黃金、彩虹英雄；女：小公主洋裝、玫瑰花園、星光、雪花、珍珠海洋（人魚尾巴）、花仙子、芭蕾、甜點、彩虹、月亮、太陽、櫻花公主（都不能畫成現有的英雄或公主角色）；body(kind,fit) 依欄位 t/c/sl/b/bc/lc/sh/boot/d/bk 畫；穿的服裝存在 S.wear.fit（所以備份碼、雲端自動帶著）；fitOpen(got)=1+floor(got/4)（每 4 個配件多一套，最多 12）；換裝頁第一個分頁「👕 服裝」，沒解鎖顯示剪影「再過 N 關」；結算畫面「👕 得到新服裝！馬上換上」；「配件全部拿掉」不會脫掉服裝；白色／很淺的袖子會加灰邊才看得到手臂
- 裝扮存檔：S.kid、S.name（孩子的名字，最多 10 字，首頁／換裝頁可改，過關標題會叫名字）、S.wear{slot:i}、S.got（第一次過某關 +1；每次開啟都會補到至少等於已過關數，配件不會少）
- 保留進度：sw.js 網頁／js／css 走網路優先（有新版自動重新整理，不必刪掉圖示重裝）；save() 存不下時先丟最舊的錯題再存；首頁「💾 備份進度」產生備份碼 MQ1-…（星星、配件、角色、名字），貼回即可還原（星星取較多）；首頁第一次開啟選角色、「👕 換裝」頁、結算畫面「🎁 得到新配件」
- math/js/curriculum.js：MQ_WORLDS（二~六年級：新手村、冒險森林、巨人山谷、魔法學院、王者城堡），每世界 6 張地圖，依 108 課綱年級重點；gens 切成 3 小關，魔王關混合全部
- math/js/app.js：自選年級（全部開放、無分級測驗）、地圖依序解鎖（打敗上一張魔王）、小關 8 題（第一次答對數給星，錯題會在關末重出）、魔王 3 心 8 血、錯題本（自動插入之後的關卡；答對即移除）、存檔 localStorage key math-quest-v1
- 題目文字要寫成孩子讀得懂的：用 lead('做什麼')、story(情境短句用 <br> 分行, 問句)、calc/fill/conv/CQ 這幾個版型；一句只講一件事，二、三年級用生活用語；應用題答案用 N(v,'單位') 讓單位顯示在答案格旁
- 數值題用圖像：pvFig([千,百,十,一]) 會在積木 blocks、錢幣 money（1000／100 元紙鈔、10／1 元硬幣）、定位板 chart 之間隨機換；fig 用 class "fig wide"
- 兩個數的加減乘除計算題用直式：vcalc(a,'+|−|×',b) 靠右對齊（加減小數點對齊）、vdivq(被除數,除數) 用「厂」形；畫面 aria-hidden，另附 .sr 橫式給語音
- 約三成填答題會由 toMC(q) 改成四選一（app.js 的 MC_RATE）：錯誤選項取自常見錯誤（差 10／差 1／差 100、數字顛倒、小數點錯位只用在小數題、分子分母顛倒、時分商餘差一點）；check-gen 會驗證每題型的轉換
- 評量常見題型（題目原創，只借題型，不抄任何出版社內容）：NB.digits3/4/5 數字卡、NB.op2/3 填運算符號、NB.expr2/3/4 選出正確的算式、NB.shop2/2m/3 看價目表、g5.eqfrac 一樣大的分數、g6.samediv 和哪個算式一樣；toTF(q) 判斷對錯（TF_RATE 約一成）
- 四捨五入（概數）是四年級才教：四年級以前不要出需要四捨五入、估算的題目（估估看已移除）
- 生活應用題庫 LIFE（20 種情境，每種運算各 5 種）：NB.life*（算答案）、NB.sop*（看情境選 ＋－×÷）；二年級加減地圖只出 ＋－，學過乘法才出 ×，三年級起才有 ÷
- 二、三年級應用題 word() 各有 6～8 種生活情境，避免題目重複
- 九九乘法表教學：showTable(g,焦點,重點排,from)（app.js），首頁有「📖 九九乘法表」大按鈕（from='home'，返回回首頁）、新手村世界頁也有「📖 九九乘法表」、地圖有 lesson:[…] 時顯示「先學…的乘法」；選一排 → 每一句的圓點分組圖、口訣小提示、唸一句／唸整排（用口訣唸法 kj(a,b)：「二一二」「二五一十」，不唸乘、等於）、可點的 9×9 表
- 乘法題 mulGens(T)：arr 看圖（排列）、skip 跳著數、comm（乘積相同換一組九九 a×b=c×□、再多／少一個 a×b±a=a×□，不出 2×4=4×□ 這種）、table 看九九表找「?」，另有 rep／mul／miss／cmp／word
- 考卷題型：乘法（二上，2026-12，依孩子的評量卷題型出原創題）：gen.js 的 mxGens(T)（mx258／mx3697／mxAll）say 說法（a 的 b 倍、b 個 a、a 有 b 個，選一樣／不一樣）、pickx 情境選算式（含連加、算式＋答案）、pic 看分組圖選／寫算式、times 填「a 的 □ 倍是 □」與「□ × □ = □」、terms 被乘數／乘數／積、diff 比幾個 a 多／少（也就是多／少多少）、same 答案相同的算式、most 哪個最大／最小、row 完成 a 的乘法表；NB.weq 寫乘法算式的應用題、NB.recipe 材料表（粽子、花束…只看一種）、NB.oneMore 再多買／少買 1 瓶。順序規則：被乘數寫一份有多少、乘數寫有幾份（一盤 3 個，7 盤 → 3 × 7，寫成 7 × 3 算錯，解說會說明）；寫算式的多格題標 nomc，不轉成選擇題。放在新手村「乘法練習場（一）（二）」，recipe／oneMore 也在「村莊市集」
- 難度底線：價目表「貴多少」差距 ≥15 且要借位，並有兩步驟（付錢找回、買好幾個）；二年級生活題用三位數且要進位／借位；兩步驟應用題 NB.two2a／two2／two3；付錢用 payFor()
- 出題 pickGen()：同一種題型不連續出現，一關裡同一種最多出 cap 次
- 每題有「✏️ 計算紙」：幾乎全螢幕的格子紙 canvas，上方附縮小的題目（.sq），工具有筆、紅筆、擦、清除、收起；換題自動清空、作答時自動收起
- 每題有「🔊 唸題目」（speechSynthesis zh-TW），speechText() 會把分數、×÷、□○ 轉成口語
- 改題型後一定跑 `node math/tools/check-gen.js`（每題型生 400 題檢查答案與判題）
- 3D 黏土玩具版（2026-12）：主題色陽光金（首頁 --wc #E07A00）＋天空藍背景，各世界仍用自己的顏色；角色、配件、怪物的立體光影由 MQ_AV.clay(svg字串) 把純色 fill 換成同色放射漸層（漸層動態加到頁面上的 #clay-defs）；題目圖（積木、錢幣、圓點、價目牌）的漸層定義在 index.html 的 #fig-defs，用 CSS fill:url(#…)；math.css 最後一段是 3D 樣式（按鈕下方的厚度 --edge、按下回彈 --spring）
- 皮克斯風格的頭（2026-12）：avatar.js 的 pxHead(girl,髮色,{hair,long}) 畫頭、耳朵、大眼睛（有顏色的瞳孔 #pxIris＋兩個亮點、眼皮線，女生有睫毛）、眉毛、鼻子、張嘴笑、腮紅、有亮澤的瀏海；寫在三上英語的座標（頭中心 50,41），數學用 transform translate(-12 0.4) scale(2.24) 套用；兩個 App 的 avatar.js 各有一份相同的 pxHead，改一邊要同步另一邊。怪物眼睛也改成大眼睛（mqSclera）
- 抓怪物（2026-12）：math/js/mons-art.js（原創怪物畫法 MONART.draw(spec,stage)，和 sanshang/mons-art.js 是同一份，改一邊要複製到另一邊）、math/js/mons.js（MQ_MONS 40 隻，每世界 8 隻，id m01–m40 不能改，有 evo 的會進化）。玩法在 app.js「抓怪物」段：小關卡開始時 pickWild 出一隻野生怪物（WILD_HP 4），答對一題扣一格（onCorrect）；過關且牠累了，結算畫面 catchPanel 丟球（抓抓球 CATCH_RATE 75%、黃金球必中）；今日答對 DAY_GOAL 20 題送 3 顆球，連續 7 天送 1 顆黃金球；夥伴 S.buddy 每答對 +1 經驗，EVO_XP 30 進化；圖鑑 showDex（沒遇過剪影、遇過灰色、抓到全彩）；首頁小島上站著夥伴。存檔欄位 S.dex/mxp/evo/buddy/balls/sballs/day/streak，也放進備份碼。球是原創設計（薄荷綠＋星星），不要畫成寶可夢的紅白球
- 小遊戲、每日挑戰、星幣、許願池（2026-12）：math/js/games.js（window.MQG：hub() 遊戲大廳、wish() 許願池），透過 app.js 最後的 window.MQ 取用存檔與音效。4 個小遊戲各 6 回合（打地鼠 60 秒）：shop 怪物商店（點錢幣付剛好／找錢）、whack 九九打地鼠、pizza 分披薩（選片數、點配料，等值分數也算對）、clock 時鐘救援（拖分針，時針跟著走；二年級 5 分一格）。怪物商店有「✏️ 計算紙」（用 app.js 的 setupScratch／closeScratch，經 window.MQ 取用）。每日挑戰 startDaily(g)（P.daily，今天開放的地圖隨機 8 題，第一次完成送 30 星幣＋1 球，S.dailyC）。星幣 S.pts：第一次答對 +1、過關 星×5、魔王 20+星×5、小遊戲 星×5、抓到怪物 +10。許願池：S.wish（爸媽設定獎勵與星幣，孩子可寫「我想要…」等爸媽定價）、孩子按許願 → 狀態 ask → 爸媽輸入 4 位數密碼 S.pin 確認才扣星幣；爸媽也可送星幣。重新開始會保留獎勵清單與密碼
- 雲端帳號（2026-12）：math/js/cloud.js（和 sanshang/cloud.js 同一份，改一邊要複製到另一邊；window.CLOUD.make）。使用者名稱＋密碼註冊（不需要 email），後端是 Supabase 專案 eunice-daily-todo（hnqklyeicazxfmcdvqds，和其他 App 共用但表格分開）：表格 voyage_accounts / voyage_tokens / voyage_saves（RLS 開、沒有 policy，瀏覽器不能直接讀寫），只能透過 RPC voyage_register / voyage_login（錯 8 次鎖 10 分鐘）/ voyage_load / voyage_save / voyage_logout；前端放的是 publishable key。數學：帳號存在 localStorage math-quest-acct，save() 會 CL.schedule() 3 秒後上傳；開 App 時 CL.sync()（雲端比較新就 cloudPut 合併後重新整理）；登入時本機沒有主人又有進度會問要不要合併；登出先上傳再清空本機（換別人玩）。第一次打開會出現歡迎視窗（登入／註冊／先不要），選角色視窗也有「登入」

## 三上英語練習小幫手（sanshang/，獨立 PWA）
- 由 claude.ai artifact「三上英語練習小幫手」搬過來：sanshang/index.html（單檔）＋ sanshang/audio/*.mp3（74 個發音檔，檔名 = 文字轉小寫、非英數字換成 _）
- manifest.json、sw.js（CACHE 前綴 sanshang-en-，改檔要 +1；新增音檔要加進 FILES）、icon.svg / icon-180.png / icon-512.png
- 存檔 localStorage 前綴 ww1:
- 練習模式 M：cards / test / listen / spell / sent / abc ＋ qa 看圖問答（buildQA 依單元句型出題）/ tf 聽聽對不對 / miss 缺字母 / dict 聽寫 / memo 翻翻牌 / hear 聽音找字母 / speed 60 秒快問快答（最佳紀錄 ww1:best:單元）；星星存 key(m)，abc、hear 不分單元
- 字母發音：不用字母 mp3，speak() 對單一字母用語音念字母名稱 LN（A 用大寫 "A"，其餘如 "bee"）；使用者要求只念名稱，不要加例字
- KK 音標（使用者指定，三上英語用 KK，不用 IPA）：KK[單字]、KL[字母名稱]，主重音 ˋ、次重音 ˏ；kk 模式 = 單字 6 題（看音標選單字／聽發音選音標）＋字母 4 題（看音標選字母／聽字母選音標，干擾選項 lOpts 優先挑同韻母組 KG）；單字卡、字母配對、聽音找字母也顯示 KK；新增單字要補 KK
- 角色換裝 sanshang/avatar.js（window.AV）：原創 SVG 小孩 avatar(性別 b/g, 衣服 id)，OUT 12 套（日常裝、公主/王子、小紅帽、騎士、忍者、魔法師、海盜、太空人、恐龍裝、聖誕老人、超級英雄、人魚）；一輪練習 ≥ 2 星算過關，AV.gift(st) 依序送下一套並回傳結果畫面的獎勵區塊；右上角 #me 打開衣櫃 wardrobe()（選男生／女生、換衣服、未解鎖顯示剪影）；衣櫃可寫自己的名字 s.n（最多 12 字，顯示在右上角、結算畫面稱讚與過關獎勵；英文名字會在 Get Ready 看圖問答出一題「這是你自己！What's your name?」）；12 套收集完後再過關解鎖「神祕夥伴」噴火龍（原創 SVG dragon(L)，Lv.0 龍蛋，之後每過一關升一級到 Lv.12 黑焰龍王，名稱 DN；描邊＋漸層＋賽璐璐陰影的遊戲／動漫風：Lv.1–4 Q 版寶寶、Lv.5 起側身站立、Lv.6 翅膀、Lv.7 噴火，之後換顏色：Lv.8 翡翠、Lv.9 冰晶、Lv.10 黃金（鎧甲）、Lv.11 紫晶、Lv.12 黑身藍火＋皇冠（不要大翅膀、背刺、Lv.11 不要黑焰）。不可畫成寶可夢等現有角色；噴火龍是人物的夥伴／坐騎：s.m=true 時 me()／ride(g,o,L) 把人物（照樣穿衣服）和龍合成一張圖，Lv.0–4 人物旁邊帶龍蛋／小龍，Lv.5 起坐在龍背的鞍上（dragon(L,"back"|"front") 分兩層，人物夾在中間、在龍脖子後面；騎乘時人物加深色描邊 filter 跟龍的畫風一致）；衣櫃下方龍卡片點一下切換一起出門，旁邊有 12 格等級條）；第三階段：龍王（Lv.12）之後每過一關得到一把原創武器 WN（木劍、鐵劍、弓箭、長槍、戰斧、魔法杖、雷電鎚、冰霜劍、火焰劍、星星權杖、彩虹弓、傳說聖劍），weapon(i) 畫在右手取代衣服道具，騎龍時改拿在左手避免被龍脖子擋住；衣櫃有武器格子可換／卸下；存檔 ww1:av {g,o,got,pass,n,d,m,w,wo}（d=-1 未解鎖；m 是否帶龍出門；w 已得武器數；wo 裝備中的武器，-1 沒拿）；新增衣服加在 OUT 並在 avatar() 的 switch 畫出來
- 3D 糖果教室版（2026-12）：index.html 最後一段 <style>（珊瑚紅＋薄荷綠，按鈕有厚度、按下回彈）；avatar.js 的 clay() 把人物、龍、武器的純色 fill 換成同色放射漸層（#clay-defs）；練習模式是兩排可左右滑的糖果磚（nav() 會把選中的捲進畫面）；結算星星用 ST(st)、過關（≥ 2 星）celebrate(st) 撒彩帶
- 皮克斯風格（2026-12）：人物的頭和臉用 pxHead()（和數學共用同一套畫法）；公主（女生）重畫成長髮、泡泡袖、蓬蓬裙、小皇冠；人魚女生也是長髮（longH）
- 字母精靈圖鑑（2026-12）：sanshang/sprites.js（window.SP）＋ mons-art.js（和數學共用畫法）。26 隻字母精靈（Aa ant…Zz zebra，肚子上有字母，抓到會念「B. bear!」）＋ 6 隻單元精靈；有 evo 的會進化。start() 在有題目的模式呼叫 SP.start（單字卡、翻翻牌、快問快答沒有）；head() 最上面顯示野生精靈（HP 3）；第一次就答對呼叫 SP.hit()；結算 celebrate(st) 會先 SP.end(st)：⭐⭐ 以上且牠累了 → 丟抓抓球。標題下方 #spbar 是圖鑑按鈕、今日答對、球數；圖鑑是 #sdex 彈窗。存檔 ww1:dex
- 雲端帳號（2026-12）：cloud.js（和數學同一份）。把所有 ww1: 開頭的存檔（ww1:acct 除外）一起同步；wwPut 合併規則：數字取大、ww1:av 衣服聯集與等級取大、ww1:dex 圖鑑取大、球用雲端的。每 5 秒比對存檔有變就排程上傳。帳號 ww1:acct；標題下方 #acct 是登入按鈕
- 小遊戲、每日挑戰、星幣、許願池（2026-12）：sanshang/games.js（window.SG），畫在 #stage 裡；標題下方 #sghub 三顆按鈕（📅 每日挑戰、🎮 小遊戲、🌠 許願池）。小遊戲各 6 題、用目前單元的單字：bubble 單字泡泡（聽音戳泡泡，看圖／看字輪流）、train ABC 字母火車（補缺的車廂，大寫小寫輪流）、feed 精靈餵食（聽句子 SENT[u] 點對的東西餵夥伴精靈）、mood 心情小劇場（用 exQ 的 dlg 對話題）。第一次就答對呼叫 SP.hit() 並 +1 星幣。每日挑戰 = 目前單元的評量練習（window.DAILY），今天第一次完成送 30 星幣＋1 顆抓抓球。celebrate(st) 會呼叫 SG.onRoundEnd(st)：一般練習一輪 星×5；抓到精靈 +10。許願池同數學（爸媽 4 位數密碼確認才扣星幣）。存檔 ww1:shop {pts,wish,pin,best,daily}，雲端合併時用雲端的
- 考卷題型 exQ(kinds,n)（index.html）：依孩子學校考卷的題型出原創題，種類 look 看圖／看中文選字、dlg 看圖完成對話（含 No, I'm not. I'm ___、How old 配 I'm fine. 陷阱）、read 讀句子選圖、id 看學生證、sc 情境用語；依單元 u 取題庫 P[u]。混進既有模式：評量練習 8 題＋4 題考卷題、看圖問答 5＋2 題 dlg、聽音選圖 5＋2 題 read（改成聽句子選圖）；不另設考卷模式
