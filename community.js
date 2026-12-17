(()=>{
const api=D.api.replace(/\/$/,'');
const ready=!!(api&&D.turnstile&&location.protocol==='https:');
$('privacyButton').onclick=()=>showModal('Privacy & email',el('p','','Approved messages show your display name, text and date publicly. Your email stays in a private subscriber database and is used for artist news through Resend after confirmation. Every newsletter includes an unsubscribe link. Cloudflare Turnstile checks public submissions for spam'));
async function request(path,body){
 const r=await fetch(api+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 if(!r.ok)throw Error(r.status===429?'Please wait before trying again':'Request failed — please retry');
 return r.json()
}
async function load(){
 if(!ready)return;
 try{displayComments(await request('/comments'))}catch(e){$('comments').textContent=e.message}
}
$('refreshComments').onclick=load;
$('refreshComments').disabled=!ready;
$('forumMode').textContent=ready?'Only approved posts appear here':'Community submissions are offline';
$('subscribeStatus').textContent=ready?'Confirm your email to join':'Email signup is offline';
for(const form of document.forms)form.addEventListener('submit',e=>e.preventDefault());
if(!ready)return;
load();
let initialized=false;
function init(){
 if(initialized||location.hash!=='#forum')return;
 initialized=true;
 const s=document.createElement('script');
 s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
 s.onerror=()=>$('forumMode').textContent='Verification unavailable — reload to retry';
 s.onload=()=>{
 if(!window.turnstile){
  $('forumMode').textContent='Verification unavailable — reload to retry';
  return;
 }

 for(const [id,path,out,success] of [['commentForm','/comments','commentStatus','Submitted for review'],['subscribeForm','/subscribe','subscribeStatus','If confirmation is needed, check your inbox']]){
 const f=$(id),button=f.querySelector('[type=submit]');
 let token='';
 const widget=window.turnstile.render(f.querySelector('.challenge'),{sitekey:D.turnstile,theme:'dark',size:'flexible',action:id,callback:t=>{token=t;button.disabled=false},'expired-callback':()=>{button.disabled=true;token=''}});
 f.onsubmit=async e=>{
 e.preventDefault();if(!token||button.disabled)return;
 button.disabled=true;
 try{await request(path,{...Object.fromEntries(new FormData(f)),token});status(out,success);f.reset()}
 catch(err){status(out,err.message,true)}
 finally{token='';window.turnstile.reset(widget)}
 }
 }
 };document.head.append(s)
}
addEventListener('hashchange',init);addEventListener('ek:chapterchange',init);init()
})();

