'use strict';
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(...nodes){this.textContent="";this.append(...nodes)};
const D=window.EMJEEKO,$=id=>document.getElementById(id);
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function safeUrl(value){try{const u=new URL(value,location.href);return ['http:','https:','file:'].includes(u.protocol)?u.href:''}catch{return ''}}
function link(text,url,cls=''){const a=el('a',cls,text);a.href=safeUrl(url)||'#';a.target='_blank';a.rel='noopener noreferrer';return a;}
function btn(text,handler,cls=''){const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;}
function cover(item){const box=el('div','cover');box.append(el('span','cover-fallback',item.title||item.name||'EK'));if(item.cover){const img=el('img');img.alt=`${item.title||item.name} artwork`;img.loading='lazy';let tried=false;img.addEventListener('error',()=>{if(!tried&&item.fallbackCover){tried=true;img.src=safeUrl(item.fallbackCover)}else img.hidden=true});img.src=safeUrl(item.cover);box.append(img)}return box;}
function empty(title,detail){const box=el('div','empty'),copy=el('div');box.append(el('span','symbol','✳'));copy.append(el('h3','',title),el('p','',detail));box.append(copy);return box;}
function musicLinks(r){const box=el('div','links');if(r.spotifyEmbed)box.append(btn('▶ Listen',()=>openPlayer(r)));for(const [key,label] of [['spotify','Spotify ↗'],['apple','Apple Music ↗'],['amazon','Amazon Music ↗'],['youtube','Video ↗']])if(r[key])box.append(link(label,r[key]));return box;}
function musicCard(r){const a=el('article','work-card'),copy=el('div','card-copy');copy.append(el('div','meta',`${r.year} / ${r.type}`),el('h3','',r.title),el('p','',r.credits||''),musicLinks(r));a.append(cover(r),copy);return a;}
function genericCard(r){const a=el('article','work-card'),c=el('div','card-copy');c.append(el('div','meta',[r.year,r.type].filter(Boolean).join(' / ')),el('h3','',r.title),el('p','',r.description||''));if(r.url)c.append(link('Explore ↗',r.url,'text-link'));a.append(cover(r),c);return a;}
function grid(id,items,renderer,title,detail){const target=$(id);target.replaceChildren();if(items.length)items.forEach(x=>target.append(renderer(x)));else target.append(empty(title,detail));}
const years=[...new Set([...D.years,...D.releases.map(r=>r.year)])].sort((a,b)=>a-b);let selected=D.releases.length?Math.max(...D.releases.map(r=>r.year)):years[years.length-1];
function renderYears(center=false){const roller=$('yearRoller');if(!roller.children.length)years.forEach(y=>{const b=btn(String(y),()=>selectYear(y,true),'year');b.dataset.year=y;roller.append(b)});Array.from(roller.children).forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.year)===selected)));$('yearPrev').disabled=selected===years[0];$('yearNext').disabled=selected===years[years.length-1];if(center){const b=roller.querySelector('[aria-pressed=true]');if(b)roller.scrollTo({left:b.offsetLeft-roller.offsetLeft-(roller.clientWidth-b.clientWidth)/2,behavior:'auto'})}const out=$('compositionResults');out.replaceChildren();const results=D.releases.filter(r=>r.year===selected);if(!results.length){out.append(empty(`No releases listed for ${selected}`, 'New compositions will appear here when confirmed and published'));return;}results.forEach(r=>{const row=el('article','composition-item'),c=el('div');c.append(el('p','meta',`${r.year} / ${r.type} / ${r.genre}`),el('h3','',r.title),el('p','muted',r.credits),el('p','muted',r.description),musicLinks(r));row.append(cover(r),c);out.append(row)})}
function selectYear(y,center){if(years.includes(y)){selected=y;renderYears(center)}}
function moveYear(dir){const i=years.indexOf(selected);selectYear(years[Math.max(0,Math.min(years.length-1,i+dir))],true)}
$('yearPrev').onclick=()=>moveYear(-1);$('yearNext').onclick=()=>moveYear(1);$('yearRoller').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveYear(e.key==='ArrowRight'?1:-1);$('yearRoller').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}});renderYears();
grid('gigGrid',D.gigs,genericCard,'The stage awaits','Live dates and performance highlights will appear here');grid('filmGrid',D.films,genericCard,'Short film collection','Short film credits will be added as they are available');grid('productionGrid',D.production,genericCard,'Next chapter','Check back here for the next release');
grid('teamGrid',D.team,r=>{const a=el('article','work-card'),c=el('div','card-copy');c.append(el('div','meta',r.role),el('h3','',r.name),el('p','',r.description));a.append(r.cover?cover(r):el('div','team-avatar',r.initials||'EK'),c);return a},'Team details coming','Confirmed team profiles will appear here');
function filters(id,options,onChange){const target=$(id);let current='All';options.forEach(opt=>{const b=btn(opt,()=>{current=opt;target.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.textContent===opt)));onChange(current)},'filter');b.setAttribute('aria-pressed',String(opt==='All'));target.append(b)})}
let artType='All';function renderArt(){grid('artGrid',D.art.filter(r=>artType==='All'||r.type===artType),genericCard,'Nothing in this collection yet','More verified creative work will be added to the gallery')}filters('artFilters',[...new Set(['All','Music','Animation','Visual art','Other',...D.art.map(r=>r.type)])],t=>{artType=t;renderArt()});renderArt();
let archiveType='All';function renderArchive(){const q=$('archiveSearch').value.trim().toLowerCase();grid('archiveGrid',D.releases.filter(r=>(archiveType==='All'||r.type===archiveType)&&[r.title,r.credits,r.year,r.genre].join(' ').toLowerCase().includes(q)),musicCard,'No matching recordings','Try another search or filter')}filters('archiveFilters',[...new Set(['All','Single','Album','EP','Soundtrack',...D.releases.map(r=>r.type)])],t=>{archiveType=t;renderArchive()});$('archiveSearch').addEventListener('input',renderArchive);renderArchive();
function openPlayer(r){$('playerArea').hidden=false;$('playerTitle').textContent=r.title;const frame=el('iframe');frame.title=`Spotify player — ${r.title}`;frame.src=safeUrl(r.spotifyEmbed);frame.height='152';frame.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';frame.loading='lazy';$('playerFrame').replaceChildren(frame)}$('closePlayer').onclick=()=>{$('playerFrame').replaceChildren();$('playerArea').hidden=true};
function showModal(title,body){$('modalTitle').textContent=title;$('modalBody').replaceChildren(body);$('modal').showModal()}
$('videoPlay').onclick=()=>{const frame=el('iframe');frame.src='https://www.youtube-nocookie.com/embed/Lw5JV8tpBaE?autoplay=1';frame.title='Adi Poduren — official music video';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;showModal('Adi Poduren — official video',frame)};$('closeModal').onclick=()=>$('modal').close();$('modal').addEventListener('close',()=>$('modalBody').replaceChildren());
const menu=$('menuToggle'),nav=$('nav');menu.onclick=()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))};nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));
function status(id,message,error=false){const n=$(id);n.textContent=message;n.classList.toggle('error',error)}
function displayComments(items){const wall=$('comments');wall.replaceChildren();if(!items.length){wall.append(el('p','muted','No messages yet. Start the conversation'));return}items.forEach(item=>{const c=el('article','comment');c.append(el('strong','',item.display_name),el('time','',new Date(item.created_at).toLocaleDateString()),el('p','',item.message));wall.append(c)})}
// A five-line staff in two waves, with custom vector notes.
(()=>{
const score=document.querySelector('.score'), root=document.documentElement;
let paths='',notes='';
for(let i=0;i<5;i++)paths+='<path transform="translate(0 '+(i*13)+')" d="M-60 540 C260 940 420 700 690 450 S1120 -30 1510 232" fill="none" stroke="url(#ink)" stroke-width="1.4"/>';
[[66,668],[204,752],[389,729],[536,625],[670,506],[755,350],[879,248],[1039,138],[1210,136],[1350,168],[1410,250],[440,139],[121,215],[1320,662],[868,760]].forEach(([x,y],i)=>{
notes+='<g style="animation-delay:-'+i*1.33+'s"><g style="animation:none"><use href="#n'+i%2+'" transform="translate('+x+' '+y+') rotate('+(i%3*14-13)+') scale('+(i%4*.22+.65)+')" fill="'+(i%4?'#ffd695':'#ff7857')+'" opacity="'+(i>10?.29:.72)+'"/></g></g>'
});
score.innerHTML='<svg viewBox="0 0 1440 900" preserveAspectRatio="none"><defs><linearGradient id="ink"><stop stop-color="#ffbe62" stop-opacity=".48"/><stop offset=".5" stop-color="#ff865a" stop-opacity=".3"/><stop offset="1" stop-color="#ffeaff" stop-opacity=".7"/></linearGradient><path id="n0" d="M0 0v-29l23-5v30a8 5 -20 1 1 -3-4v-18l-17 4v23a8 5 -20 1 1 -3-1"/><path id="n1" d="M0 0v-32c4 11 19 11 9 25 3-9-1-10-6-13V1a8 5 -20 1 1-3-1"/></defs>'+paths+notes+'</svg>';
const pages=[...document.querySelectorAll('main section')],links=[...nav.querySelectorAll('a')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const colors=['#ff754e','#ffc564','#f87a9e','#88d6ff','#cf99ff','#ffab66','#a8dcbe','#fe9274','#ffcd84'];
document.body.append($('playerArea'));
const header=document.querySelector('.header'),cut=document.querySelector('.record-cut'),sound=$('sound');
let index=-1,ctx,master,noise,k=0,on=true,lastScratch=-1000,pending=null,raf=0,lastY=scrollY,lastTime=performance.now(),scrollSpeed=0;
try{on=localStorage.getItem('ek-chime')!=='off'}catch{}
function label(){
 const enabled=on&&ctx&&ctx.state==='running';
 sound.textContent=on?(enabled?'♫ On':'♫ Enable'):'♫ Off';
 sound.setAttribute('aria-pressed',String(!!enabled));
 sound.title=enabled?'Click to mute musical and scratch sounds':'Click to enable musical and scratch sounds';
 if(master&&ctx)master.gain.setTargetAtTime(on?1:0,ctx.currentTime,.008);
}
function unlock(){
 if(!on)return;
 try{
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 if(!ctx){ctx=new Audio();master=ctx.createGain();master.gain.value=1;master.connect(ctx.destination);ctx.addEventListener('statechange',label)}
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }catch{}
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sound'))unlock()},{passive:true});
document.addEventListener('keydown',unlock,{passive:true});
sound.onclick=()=>{if(on&&(!ctx||ctx.state!=='running')){unlock();return;}on=!on;label();try{localStorage.setItem('ek-chime',on?'on':'off')}catch{};if(on)unlock()};
label();
function tone(){
 if(!on)return;
 unlock();
 if(!ctx||ctx.state!=='running')return;
 try{
 const f=[523.25,659.25,783.99,880,783.99,659.25,587.33,523.25][k++%8],t=ctx.currentTime;
 for(const multiple of [1,2]){
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.frequency.value=f*multiple;gain.gain.setValueAtTime(.0001,t);
 gain.gain.exponentialRampToValueAtTime(multiple===1?.043:.009,t+.012);
 gain.gain.exponentialRampToValueAtTime(.0001,t+.285);
 osc.connect(gain).connect(master);osc.start(t);osc.stop(t+.30)
 }
 }catch{}
}
function scratch(speed=0,dir=1){
 const now=performance.now();
 if(!on||!ctx||ctx.state!=='running'||now-lastScratch<290)return;
 lastScratch=now;
 try{
 const fast=speed>2.0,t=ctx.currentTime,d=fast?.23:.34;
 if(!noise){
 noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.5),ctx.sampleRate);
 const data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++){
 const phase=i/ctx.sampleRate*2*Math.PI*173;
 data[i]=(Math.random()*2-1)*.42+.19*Math.sin(phase)+.11*Math.sin(phase*2)+.06*Math.sin(phase*5)+(Math.random()<.001?(Math.random()-.5)*.4:0);
 }
 }
 const src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),g=ctx.createGain();
 src.buffer=noise;src.loop=true;
 band.type='bandpass';band.Q.value=1.05;
 const a=dir>0?450:2100,b=dir>0?2200:390;
 band.frequency.setValueAtTime(a,t);band.frequency.exponentialRampToValueAtTime(b,t+d*.48);band.frequency.exponentialRampToValueAtTime(a,t+d);
 src.playbackRate.setValueAtTime(dir>0?.65:1.6,t);src.playbackRate.linearRampToValueAtTime(dir>0?1.8:.56,t+d*.55);src.playbackRate.linearRampToValueAtTime(1,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(fast?.108:.085,t+.024);g.gain.linearRampToValueAtTime(.012,t+d*.48);g.gain.linearRampToValueAtTime(.068,t+d*.62);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 src.connect(band).connect(g).connect(master);src.start(t);src.stop(t+d+.008);
 const groove=ctx.createOscillator(),grooveGain=ctx.createGain();
 groove.type='triangle';
 groove.frequency.setValueAtTime(dir>0?135:490,t);groove.frequency.exponentialRampToValueAtTime(dir>0?490:135,t+d*.45);groove.frequency.exponentialRampToValueAtTime(185,t+d);
 grooveGain.gain.setValueAtTime(.0001,t);grooveGain.gain.linearRampToValueAtTime(.027,t+.018);grooveGain.gain.linearRampToValueAtTime(.006,t+d*.48);grooveGain.gain.linearRampToValueAtTime(.019,t+d*.62);grooveGain.gain.exponentialRampToValueAtTime(.0001,t+d);
 groove.connect(grooveGain).connect(master);groove.start(t);groove.stop(t+d+.008);
 }catch{}
}
function visualCut(dir,speed){
 if(reduced.matches)return;
 cut.style.setProperty('--cut-time',speed>2?'340ms':'520ms');
 cut.style.setProperty('--cut-from',dir>0?'15%':'-15%');
 cut.classList.remove('is-cut');void cut.offsetWidth;cut.classList.add('is-cut');
}
function chapter(i,{write=true,fx=true,speed=scrollSpeed}={}){
 if(i===index||i<0||i>=pages.length)return;
 const previous=index,dir=i>previous?1:-1;
 index=i;
 pages.forEach((p,j)=>{p.classList.toggle('is-current',j===i);p.classList.remove('chapter-arrival');links[j].classList.toggle('active',j===i);if(j===i)links[j].setAttribute('aria-current','page');else links[j].removeAttribute('aria-current')});
 if(fx&&previous!==-1){visualCut(dir,speed);scratch(speed,dir);pages[i].classList.add('chapter-arrival')}
 document.title='EMJEEகோ — '+links[i].textContent;
 root.style.setProperty('--accent',colors[i]);root.style.setProperty('--angle',(i*41)+'deg');
 for(const [id,n,arrow] of [['previous',(i+8)%9,'← '],['next',(i+1)%9,'']]){
 $(id).href=links[n].hash;$(id).textContent=arrow+links[n].textContent+(arrow?'':' →')
 }
 $('counter').textContent='0'+(i+1)+' / 09';
 if(write&&location.hash!==links[i].hash)history.replaceState(null,'',links[i].hash);
 window.dispatchEvent(new CustomEvent('ek:chapterchange',{detail:{id:pages[i].id,index:i}}));
}
function sizeHeader(){root.style.setProperty('--header-height',header.offsetHeight+'px')}
function topOf(i){return Math.max(0,pages[i].getBoundingClientRect().top+scrollY-header.offsetHeight)}
function activeAt(){
 const marker=header.offsetHeight+(innerHeight-header.offsetHeight)*.42;
 let candidate=0;
 for(let i=0;i<pages.length;i++)if(pages[i].getBoundingClientRect().top<=marker)candidate=i;
 return candidate;
}
function progress(){
 root.style.setProperty('--progress',Math.min(1,Math.max(0,scrollY/Math.max(1,root.scrollHeight-innerHeight))));
}
function update(){
 raf=0;const now=performance.now();
 scrollSpeed=Math.abs(scrollY-lastY)/Math.max(12,now-lastTime);
 lastTime=now;lastY=scrollY;
 progress();
 if(pending){
 if(Math.abs(scrollY-topOf(pending.i))<5||now>pending.until){pending=null;}
 else return;
 }
 chapter(activeAt());
}
function schedule(){if(!raf)raf=setTimeout(update,16)}
function go(i,{push=false,fx=true,speed=0}={}){
 if(i<0||i>=pages.length)return;
 if(push&&location.hash!==links[i].hash)history.pushState(null,'',links[i].hash);
 chapter(i,{write:!push,fx,speed});
 const target=topOf(i);
 pending={i,until:performance.now()+1200};
 scrollTo({top:target,behavior:reduced.matches?'auto':'smooth'});
 schedule();
 setTimeout(schedule,1250);
}
function hashIndex(){const i=pages.findIndex(p=>'#'+p.id===location.hash);return i<0?0:i}
sizeHeader();pages.forEach(p=>p.hidden=false);
const initial=hashIndex();chapter(initial,{write:false,fx:false});
if(initial!==0){scrollTo(0,topOf(initial));pending={i:initial,until:performance.now()+1100};}
progress();
addEventListener('scroll',schedule,{passive:true});
// Reconcile scroll position when a browser coalesces scroll events.
setInterval(()=>{if(Math.abs(scrollY-lastY)>1||(pending&&performance.now()>pending.until))schedule()},100);
addEventListener('resize',()=>{sizeHeader();schedule()},{passive:true});
if(document.fonts)document.fonts.ready.then(()=>{sizeHeader();if(initial!==0&&index===initial&&pending)scrollTo(0,topOf(initial));schedule()});
addEventListener('popstate',()=>go(hashIndex()));
addEventListener('hashchange',()=>{if(hashIndex()!==index)go(hashIndex())});
$('lead').onclick=e=>{e.preventDefault();openPlayer(D.releases[0])};
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||a.id==='lead'||a.classList.contains('skip')||e.metaKey||e.ctrlKey)return;
 const i=pages.findIndex(p=>'#'+p.id===a.hash);
 if(i<0)return;
 e.preventDefault();go(i,{push:true});
});
// Wheel/trackpad at a chapter boundary moves straight into the next chapter.
// Longer chapters retain native scrolling so every card and form remains reachable.
let gesture=0,gestureTime=0,lockUntil=0;
addEventListener('wheel',e=>{
 if(e.ctrlKey||e.shiftKey||e.target.closest('textarea,input,select,dialog,.year-roller,iframe')||$('modal').open||nav.classList.contains('open'))return;
 if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
 const now=performance.now(),delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1),dir=Math.sign(delta);
 if(now<lockUntil){if(e.cancelable)e.preventDefault();return;}
 const i=activeAt(),p=pages[i],r=p.getBoundingClientRect(),hh=header.offsetHeight;
 const boundary=dir>0?r.bottom<=innerHeight+12:r.top>=hh-12;
 if(!boundary||i+dir<0||i+dir>=pages.length){gesture=0;pending=null;return;}
 if(now-gestureTime>180||Math.sign(gesture)!==dir)gesture=0;
 gesture+=delta;gestureTime=now;
 if(e.cancelable)e.preventDefault();
 if(Math.abs(gesture)>=36){
 gesture=0;lockUntil=now+650;
 go(i+dir,{speed:Math.min(5,Math.abs(delta)/32)});
 }
},{passive:false});
let touch;
addEventListener('touchstart',e=>{touch=e.touches[0];pending=null},{passive:true});
addEventListener('touchend',e=>{
 if(!touch||e.target.closest('form,.year-roller,dialog,nav'))return;
 const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY;
 if(Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*2&&pages[index+Math.sign(dx)])go(index+Math.sign(dx),{speed:Math.abs(dx)/100});
 touch=null;
},{passive:true});
addEventListener('keydown',e=>{
 if(e.key==='Escape'){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
 if(e.target.closest('input,textarea,button,dialog,iframe')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1),{push:true})}
});
document.addEventListener('click',e=>{
 if(!e.isTrusted||!e.target.closest('a,button,summary'))return;
 if(!e.target.closest('a[href^="#"]:not(#lead)')&&!e.target.closest('#sound'))tone();
 if(reduced.matches)return;
 const box=e.target.getBoundingClientRect();
 for(let j=0;j<10;j++){
 const n=el('span','', ['♪','✦','♫','✧'][j%4]),a=j*Math.PI/5,d=42+j*6;
 n.style.left=(e.detail?e.clientX:box.left+box.width/2)+'px';
 n.style.top=(e.detail?e.clientY:box.top+10)+'px';
 $('spark').append(n);
 n.animate([{opacity:1,transform:'scale(.4)'},{opacity:0,transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d-24)+'px) rotate('+(j*12-48)+'deg) scale(1.35)'}],{duration:560+j*23,easing:'ease-out',fill:'forwards'});
 setTimeout(()=>n.remove(),850)
 }
});
addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType!=='mouse')return;
 score.style.setProperty('--px',(e.clientX/innerWidth-.5)*25+'px');
 score.style.setProperty('--py',(e.clientY/innerHeight-.5)*20+'px')
});
})();

