/* 雲端帳號（數學大冒險、三上英語共用同一份；改一邊要複製到另一邊）
   使用者名稱＋密碼註冊（不需要 email），進度存在 Supabase 的 voyage_saves（只能透過 voyage_* 函式讀寫）。
   CLOUD.make({app, key, get, put, has}) → 帳號物件：
     get()          回傳要上傳的進度
     put(d, mode)   mode = 'replace' 換成雲端進度 | 'merge' 合併 | 'clear' 登出後清空（之後會重新整理頁面）
     has()          這支手機上是否已經有進度
   規則：登出前先上傳再清空，讓下一個人登入時不會混到別人的進度；換手機登入會合併。 */
(function(){
'use strict';
const URL='https://hnqklyeicazxfmcdvqds.supabase.co',KEY='sb_publishable_0Af1rS_PX0ogGzfEOt0mcA_W_RvQ217';
const MSG={NO_USER:'找不到這個名字，要先註冊喔',BAD_LOGIN:'密碼不對，再試一次',LOCKED:'錯太多次了，10 分鐘後再試',NAME_TAKEN:'這個名字已經有人用了，換一個吧',
  BAD_NAME:'名字要 2～16 個字（中文、英文、數字都可以）',BAD_PW:'密碼至少要 4 個字',BAD_TOKEN:'登入過期了，請重新登入',NET:'連不上網路，進度會先存在這支手機裡'};
async function rpc(fn,args){
  let r;try{r=await fetch(URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(args),keepalive:fn==='voyage_save'})}catch(e){throw new Error('NET')}
  let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok){const m=(j&&j.message)||'';throw new Error(/BAD_TOKEN/.test(m)?'BAD_TOKEN':'NET')}
  if(j&&j.error)throw new Error(j.error);return j;
}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let css=false;
function addCss(){if(css)return;css=true;const s=document.createElement('style');s.textContent=`
.cl-ov{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:16px;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
.cl-box{width:100%;max-width:380px;background:var(--card,#fff);color:var(--ink,#222);border-radius:28px;padding:20px 18px;box-shadow:0 8px 0 rgba(0,0,0,.12),0 24px 40px -10px rgba(0,0,0,.45);text-align:center;animation:clpop .35s cubic-bezier(.34,1.7,.6,1)}
@keyframes clpop{from{transform:scale(.88);opacity:0}}
.cl-box h3{margin:4px 0 6px;font-size:22px}.cl-box p{margin:6px 0;font-size:14px;opacity:.8}
.cl-tabs{display:flex;gap:6px;margin:10px 0}.cl-tabs button{flex:1;padding:9px;border-radius:999px;font-weight:800;background:rgba(127,127,127,.14)}
.cl-tabs button.on{background:linear-gradient(180deg,#7FE8DA,#2EC4B6);color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.2)}
.cl-box input{width:100%;box-sizing:border-box;font:inherit;font-size:19px;font-weight:800;text-align:center;padding:11px;margin:6px 0;border:0;border-radius:16px;background:var(--bg,#f4f4f4);color:var(--ink,#222);box-shadow:inset 0 3px 6px rgba(0,0,0,.12),0 0 0 3px rgba(127,127,127,.25)}
.cl-err{min-height:20px;color:#E0475E;font-weight:800;font-size:14px;margin:4px 0}
.cl-btn{display:block;width:100%;margin:8px 0 0;padding:13px;border-radius:18px;font:inherit;font-size:18px;font-weight:900;color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.25);border:0;cursor:pointer;
  background:linear-gradient(180deg,#7FE8DA,#2EC4B6 55%,#139488);box-shadow:0 5px 0 #0B5F58,inset 0 2px 0 rgba(255,255,255,.45);transition:transform .2s cubic-bezier(.34,1.7,.6,1)}
.cl-btn:active{transform:translateY(5px);box-shadow:0 0 0 #0B5F58}
.cl-btn.ghost{color:var(--ink,#222);text-shadow:none;background:rgba(127,127,127,.12);box-shadow:0 4px 0 rgba(127,127,127,.3)}
.cl-me{font-size:44px}.cl-small{font-size:12.5px!important}
.cl-chip{display:inline-flex;align-items:center;gap:4px;padding:5px 12px;border-radius:999px;font:inherit;font-weight:800;font-size:14px;border:0;cursor:pointer;color:inherit;background:rgba(255,255,255,.55);box-shadow:0 3px 0 rgba(0,0,0,.12),inset 0 2px 0 rgba(255,255,255,.6)}
@media (prefers-color-scheme:dark){.cl-chip{background:rgba(255,255,255,.12)}}`;document.head.appendChild(s)}
function make(o){
  const ld=()=>{try{return JSON.parse(localStorage.getItem(o.key))||{}}catch(e){return {}}};
  const sv=a=>{try{localStorage.setItem(o.key,JSON.stringify(a))}catch(e){}};
  let timer=null,busy=false,last='';
  const A={
    user:()=>ld().user||null,
    async push(){const a=ld();if(!a.token||busy)return;const d=o.get(),s=JSON.stringify(d);if(s===last)return;busy=true;
      try{const t=await rpc('voyage_save',{p_token:a.token,p_app:o.app,p_data:d});last=s;const b=ld();b.synced=t;sv(b)}
      catch(e){if(e.message==='BAD_TOKEN'){const b=ld();delete b.token;sv(b)}}finally{busy=false}},
    schedule(){if(!ld().token)return;clearTimeout(timer);timer=setTimeout(()=>A.push(),3000)},
    /* 開 App 時：雲端比較新（別台手機存過）就合併，否則把這台的進度傳上去 */
    async sync(){const a=ld();if(!a.token)return false;
      try{const r=await rpc('voyage_load',{p_token:a.token,p_app:o.app});
        if(r&&r.data&&(!a.synced||new Date(r.updated_at)>new Date(a.synced))){const b=ld();b.synced=r.updated_at;sv(b);o.put(r.data,'merge');last='';await A.push();return true}
        await A.push();}catch(e){if(e.message==='BAD_TOKEN'){const b=ld();delete b.token;sv(b)}}
      return false},
    async enter(kind,name,pw){
      const r=await rpc(kind==='reg'?'voyage_register':'voyage_login',{p_user:name,p_pw:pw});
      const a=ld(),same=a.owner&&a.owner.toLowerCase()===r.user.toLowerCase();
      let mode=null,cloud=null;
      if(kind==='login'){const c=await rpc('voyage_load',{p_token:r.token,p_app:o.app});cloud=c&&c.data}
      if(cloud){
        if(same)mode='merge';
        else if(a.owner)mode='replace';
        else if(o.has())mode=confirm(`這支手機上已經有進度。\n要把它合併到「${r.user}」的帳號嗎？\n\n按「確定」合併；按「取消」換成帳號裡的進度。`)?'merge':'replace';
        else mode='replace';
      }
      sv({user:r.user,token:r.token,owner:r.user,synced:null});
      if(mode){o.put(cloud,mode);last=''}
      await A.push();
      return mode;
    },
    async logout(){const a=ld();if(a.token){last='';await A.push().catch(()=>{});rpc('voyage_logout',{p_token:a.token}).catch(()=>{})}
      sv({});o.put(null,'clear')},
    chip(){const u=A.user();return `<button class="cl-chip" data-cloud="1">${u?'☁️ '+esc(u):'☁️ 登入／註冊'}</button>`},
    bind(root){(root||document).querySelectorAll('[data-cloud]').forEach(b=>b.onclick=()=>A.ui())},
    /* 第一次打開：問要不要登入 */
    first(then){const a=ld();if(a.user||a.skip)return then&&then();A.ui('welcome',then)},
    ui(view,then){addCss();document.querySelectorAll('.cl-ov').forEach(x=>x.remove());
      const ov=document.createElement('div');ov.className='cl-ov';document.body.appendChild(ov);
      const close=()=>{ov.remove();then&&then()};
      const u=A.user();
      if(u&&view!=='login'){ov.innerHTML=`<div class="cl-box"><div class="cl-me">☁️</div><h3>${esc(u)}</h3><p>已經登入，進度會自動存到雲端。<br>換手機也能用同一個名字登入。</p>
        <p class="cl-err" id="clMsg"></p><button class="cl-btn" id="clSync">🔄 馬上同步</button><button class="cl-btn ghost" id="clOut">👋 登出（換別人玩）</button><button class="cl-btn ghost" id="clX">關閉</button></div>`;
        ov.querySelector('#clX').onclick=close;
        ov.querySelector('#clSync').onclick=async()=>{const m=ov.querySelector('#clMsg');m.textContent='同步中…';try{const ch=await A.sync();m.textContent=navigator.onLine===false?MSG.NET:'✅ 同步好了';if(ch)setTimeout(()=>location.reload(),600)}catch(e){m.textContent=MSG.NET}};
        ov.querySelector('#clOut').onclick=async()=>{if(!confirm('要登出嗎？這支手機上的進度會先存到雲端，然後清空，讓別人可以登入。'))return;ov.querySelector('#clMsg').textContent='存檔中…';await A.logout()};
        return}
      let tab=view==='reg'?'reg':'login';
      const draw=()=>{ov.innerHTML=`<div class="cl-box">${view==='welcome'?'<div class="cl-me">👋</div><h3>歡迎！</h3><p>登入之後，換手機、換平板也能接著玩。<br>每個人用自己的名字，進度不會混在一起。</p>':'<div class="cl-me">☁️</div><h3>雲端帳號</h3>'}
        <div class="cl-tabs"><button data-t="login" class="${tab==='login'?'on':''}">登入</button><button data-t="reg" class="${tab==='reg'?'on':''}">註冊新帳號</button></div>
        <input id="clName" maxlength="16" autocomplete="username" placeholder="名字（例如：小明）"><input id="clPw" type="password" maxlength="64" autocomplete="${tab==='reg'?'new-password':'current-password'}" placeholder="密碼（至少 4 個字）">
        ${tab==='reg'?'<input id="clPw2" type="password" maxlength="64" autocomplete="new-password" placeholder="再輸入一次密碼">':''}
        <p class="cl-err" id="clMsg"></p><button class="cl-btn" id="clGo">${tab==='reg'?'註冊':'登入'}</button>
        <button class="cl-btn ghost" id="clX">${view==='welcome'?'先不要，只存在這支手機':'取消'}</button>
        <p class="cl-small">${tab==='reg'?'請爸爸媽媽幫忙記住名字和密碼。不需要 email，也不會收集其他個人資料。':'忘記密碼請爸爸媽媽幫忙找回備份，或重新註冊。'}</p></div>`;
        ov.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});
        ov.querySelector('#clX').onclick=()=>{if(view==='welcome'){const a=ld();a.skip=1;sv(a)}close()};
        const go=async()=>{const n=ov.querySelector('#clName').value.trim(),p=ov.querySelector('#clPw').value,m=ov.querySelector('#clMsg');
          if(tab==='reg'&&p!==ov.querySelector('#clPw2').value){m.textContent='兩次密碼不一樣';return}
          m.textContent=tab==='reg'?'註冊中…':'登入中…';
          try{const mode=await A.enter(tab,n,p);m.textContent='✅ '+(tab==='reg'?'註冊成功！':'登入成功！');setTimeout(()=>{if(mode)location.reload();else close()},700)}
          catch(e){m.textContent=MSG[e.message]||MSG.NET}};
        ov.querySelector('#clGo').onclick=go;ov.querySelectorAll('input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')go()});
        setTimeout(()=>{const i=ov.querySelector('#clName');if(i)i.focus()},60)};
      draw();
    }
  };
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')A.push()});
  return A;
}
window.CLOUD={make};
})();
