'use strict';
window.mediaAssets={'media/film-30.mp4':'media/film-30.mp4'};
(()=>{
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const bar=$('#bar'),toggle=$('#toggle')
function nav(on){bar.classList.toggle('open',on);toggle.setAttribute('aria-expanded',on);toggle.textContent=on?'收起':'目录'}
toggle.onclick=()=>nav(!bar.classList.contains('open'))
document.addEventListener('click',e=>{if(!toggle.contains(e.target))nav(false)})
const links=$$('#menu a')
function mark(){let selected=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.34).pop()
 links.forEach(a=>a.setAttribute('aria-current',String(a===selected)))}
addEventListener('scroll',mark,{passive:true});mark()
const wipe=$('.wipe input');wipe.oninput=()=>{$('.wipe').style.setProperty('--at',wipe.value+'%');wipe.setAttribute('aria-valuetext','初稿占 '+wipe.value+'%')}
const clips=$$('.lens video'),seek=$('#seek'),drive=$('#drive'),info=$('#info'),clock=$('output')
let session=0,frame=119,playing=false,ready
function stop(){
 ++session;playing=false;clips.forEach(v=>v.pause())
 drive.innerHTML='<svg><use href="#play"/></svg><span>同步播放</span>'
}
function loadCameras(){
 if(ready)return ready
 ready=Promise.all(clips.map(v=>new Promise((ok,bad)=>{
 v.onloadedmetadata=()=>{v.currentTime=frame/24;ok()}
 v.onerror=bad;v.preload='auto';clipURL(v.dataset.file).then(url=>{v.src=url;v.load()})
 }))).catch(()=>{info.textContent='预演未能加载，可在下方的交互专题查看各机位。';stop();ready=null;return false})
 return ready
}
function head(f,moving=false){
 frame=Math.min(119,Math.max(0,f));seek.value=frame
 seek.style.setProperty('--pos',(100*frame/119)+'%')
 clock.value=String(frame+1).padStart(3,'0')+' / 120'
 if(!moving)clips.forEach(v=>{if(v.readyState>=1)v.currentTime=frame/24})
}
seek.oninput=()=>{const f=+seek.value;stop();head(f);loadCameras()}
drive.onclick=async()=>{
 if(playing){stop();return}
 playing=true;let task=++session
 drive.innerHTML='<svg viewBox="0 0 16 18"><path fill="currentColor" d="M2 1H6V17H2ZM10 1H14V17H10Z"/></svg><span>暂停</span>'
 if(frame===119)head(0)
 if(!await loadCameras()||task!==session)return
 head(frame)
 try{await Promise.all(clips.map(v=>v.play()))}catch(e){if(task===session){stop();info.textContent='请拖动进度条浏览三个机位。'}return}
 function tick(){
 if(task!==session)return
 let t=clips[0].currentTime
 for(const v of clips.slice(1))if(!v.seeking&&Math.abs(v.currentTime-t)>.085)v.currentTime=t
 head(Math.floor(t*24),true)
 if(clips[0].ended||t>=4.99){stop();head(119);return}
 requestAnimationFrame(tick)
 }
 tick()
}
if('IntersectionObserver'in window)new IntersectionObserver(es=>{if(!es[0].isIntersecting&&playing)stop()}).observe($('#sync'))
const viewer=$('#viewer'),player=$('#viewer video'),title=$('#viewerTitle'),light=$('.light'),photo=$('.light img'),pager=$('.pager'),foot=$('#credit')
const films={'film-30':'Move the Frame · 30 秒主片','social-12':'社媒竖版 · 12 秒','motion-type-09':'动态字标 · 9 秒','sound-cut-24':'三镜拟音 A / B · 24 秒','01-guide':'推近 · Dolly In','02-guide':'向左弧移 · Arc Left','03-guide':'升起 · Crane Up'}
const arts=['01-Move','02-Compare','03-Arc','04-Poster','05-Poster','06-Poster','07-Banner','08-Cover','09-Notes']
const names=['主视觉 · 侧脸','主视觉 · 三镜对照','主视觉 · 弧移','推近海报','弧移海报','升起海报','专题横幅','视频封面','运镜速查图']
let art=-1
function show(movie=false,page=false){
 stop();player.hidden=!movie;light.hidden=movie;pager.hidden=!page
 foot.textContent='点按画面放大或还原'
 light.classList.remove('zoom')
 if(!viewer.open)viewer.showModal()
}
function film(id){
 title.textContent=films[id];show(true)
 foot.textContent=id==='sound-cut-24'?'每镜先听 V2.5，再听 V2.6。两版拟音均提高 7 dB，无配乐。':/guide|motion-type/.test(id)?'静音演示 · 本地三维预演':'独立概念短片 · 公开界面与本地三维预演'
 playClip(player,'media/'+id+'.mp4')
}
function showArt(i){art=(i+9)%9;show(false,true);title.textContent=photo.alt=names[art];photo.src='artwork/'+arts[art]+'.webp';$('.pager span').textContent='0'+(art+1)+' / 09'}
function board(which){show();title.textContent=photo.alt=which==='ae'?'剪辑与动效时间线':'Figma 组件与版式';photo.src=which==='ae'?'ae/timeline.webp':'figma/board.webp'}
photo.onclick=()=>{if(light.classList.toggle('zoom')){light.scrollLeft=(light.scrollWidth-light.clientWidth)/2;light.scrollTop=0}}
$('#prevArt').onclick=()=>showArt(art-1);$('#nextArt').onclick=()=>showArt(art+1)
$('#closeViewer').onclick=()=>viewer.close()
viewer.onclose=()=>{player.pause();player.removeAttribute('src');player.load();photo.removeAttribute('src')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-listen'))stop()
 if(b.dataset.movie)film(b.dataset.movie)
 if(b.dataset.art)showArt(+b.dataset.art)
 if(b.dataset.board)board(b.dataset.board)
},true)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&bar.classList.contains('open')){nav(false);toggle.focus()}
 if(!viewer.open||pager.hidden)return
 if(e.key==='ArrowLeft')showArt(art-1)
 if(e.key==='ArrowRight')showArt(art+1)
})
function freeze(){stop();player.pause()}
addEventListener('pagehide',freeze)
document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()})
const shots=[
 [243,10.125,'中央合焦','推近时银面切口逐渐放大'],
 [336,14.020,'经过正面','弧移经过银雕正面'],
 [436,18.167,'空间展开','升起后地面环线显露']
]
function cue(i){
 const [f,t,caption,alt]=shots[i],start=8+i*4
 $$('.soundList button').forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
 $('.cueScreen').dataset.listen=i;$('.cueScreen img').src='review/listening/frames/film-30-'+f+'.webp';$('.cueScreen img').alt=alt
 $('#inT').textContent=start+' s';$('#outT').textContent=start+4+' s'
 $('.cueTime strong').textContent=t.toFixed(3)+' s · '+caption
 const peaks=fieldData.chart[1][i].map(([db],n)=>{
 const h=Math.min(45,Math.max(2,42*Math.pow(10,(db+24)/37)))
 return '<path d="M'+(n*10+5)+' '+(50-h)+'v'+2*h+'"/>'
 }).join('')
 $('.wave').innerHTML='<svg viewBox="0 0 960 100" preserveAspectRatio="none"><g stroke="#c1c2c0" stroke-width="5">'+peaks+'</g><path d="M'+(t-start)*240+' 0V100" stroke="#d8ff31" stroke-width="5"/></svg>'
}
$$('.soundList button').forEach((b,i)=>b.onclick=()=>cue(i));cue(1)
function reference(label,url){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
for(const [,who,name,url,,desc] of window.cases){
 const item=document.createElement('div'),p=document.createElement('p');p.textContent=desc;item.append(reference(who+' · '+name,url),p);$('#research').append(item)
}
for(const [name,url] of window.recordings)$('#recordings').append(reference(name,url))
})();
