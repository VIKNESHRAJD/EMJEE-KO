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
let index=0,locked=false;
function route(initial=false){
 const i=Math.max(0,pages.findIndex(p=>p.id===location.hash.slice(1)));
 index=i;
 function render(){
 pages.forEach((p,j)=>{p.hidden=j!==i;links[j].classList.toggle('active',j===i);
 if(i===j)links[j].setAttribute('aria-current','page');else links[j].removeAttribute('aria-current')});
 document.title='EMJEEகோ — '+links[i].textContent;
 document.querySelector('.ticker').hidden=i!==0;
 root.style.setProperty('--accent',colors[i]);
 root.style.setProperty('--angle',(i*41)+'deg');
 root.style.setProperty('--progress',(i+1)/9);
 for(const [id,n,arrow] of [['previous',(i+8)%9,'← '],['next',(i+1)%9,'']]){
 $(id).href=links[n].hash;$(id).textContent=arrow+links[n].textContent+(arrow?'':' →')
 }
 $('counter').textContent='0'+(i+1)+' / 09';
 window.scrollTo(0,0);
 if(!initial){pages[i].tabIndex=-1;pages[i].focus({preventScroll:true})}
 }
 if(!initial&&!reduced.matches&&document.startViewTransition)document.startViewTransition(render);
 else render();
}
history.scrollRestoration='manual';
function go(hash){
 if(hash===location.hash){window.scrollTo(0,0);return}
 location.hash=hash
}
addEventListener('hashchange',()=>route());
route(true);
$('lead').onclick=e=>{e.preventDefault();openPlayer(D.releases[0])};
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||a.id==='lead'||a.classList.contains('skip')||e.metaKey||e.ctrlKey)return;
 e.preventDefault();go(a.hash)
});
function step(dir){
 if(locked||$('modal').open||nav.classList.contains('open'))return;
 if(dir>0&&index<8&&scrollY+innerHeight>=root.scrollHeight-3||dir<0&&index>0&&scrollY<=1){
 locked=true;go(links[index+dir].hash);setTimeout(()=>locked=false,1050)
 }
}
let last=0;
addEventListener('wheel',e=>{
 const now=performance.now(),gap=now-last;last=now;
 if(gap>150&&Math.abs(e.deltaY)>8&&!e.ctrlKey&&!e.target.closest('textarea,input,dialog,.year-roller'))step(Math.sign(e.deltaY))
},{passive:true});
let touch;
addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
addEventListener('touchend',e=>{
 if(!touch||e.target.closest('form,.year-roller,dialog,nav'))return;
 const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY;
 if(Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*2&&links[index+Math.sign(dx)])go(links[index+Math.sign(dx)].hash)
},{passive:true});
addEventListener('keydown',e=>{
 if(e.key==='Escape'){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
 if(e.target.closest('input,textarea,button,dialog,iframe')||e.altKey||e.metaKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go($(e.key==='ArrowRight'?'next':'previous').hash)}
});
const sound=$('sound');
let on=true,ctx,k=0;
try{on=localStorage.getItem('ek-chime')!=='off'}catch{}
function label(){sound.textContent=on?'♫ On':'♫ Off';sound.setAttribute('aria-pressed',String(on))}
label();
sound.onclick=()=>{on=!on;label();try{localStorage.setItem('ek-chime',on?'on':'off')}catch{}};
function tone(){
 if(!on)return;
 try{
 if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 const f=[523.25,659.25,783.99,880,783.99,659.25,587.33,523.25][k++%8],t=ctx.currentTime;
 for(const multiple of [1,2]){
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.frequency.value=f*multiple;gain.gain.setValueAtTime(.0001,t);
 gain.gain.exponentialRampToValueAtTime(multiple===1?.043:.009,t+.012);
 gain.gain.exponentialRampToValueAtTime(.0001,t+.285);
 osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+.30)
 }
 }catch{}
}
document.addEventListener('click',e=>{
 if(!e.isTrusted||!e.target.closest('a,button,summary'))return;
 tone();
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
