'use strict';
;(()=>{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const bar=$('#bar'),toggle=$('#menuOpen'),reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
function nav(on){bar.classList.toggle('open',on);toggle.setAttribute('aria-expanded',on);toggle.textContent=on?'收起':'目录'}
toggle.onclick=()=>nav(!bar.classList.contains('open'))
document.addEventListener('click',e=>{if(!toggle.contains(e.target))nav(false)})
document.addEventListener('focusin',e=>{if(!bar.contains(e.target))nav(false)})
const links=$$('#menu a'),progress=$('.reading')
function mark(){
 const opt=links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.39).pop()
 links.forEach(a=>a.setAttribute('aria-current',String(a===opt)))
 progress.style.transform='scaleX('+Math.min(1,scrollY/(document.documentElement.scrollHeight-innerHeight))+')'
}
addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark)
const clamp=x=>Math.max(0,Math.min(119,Math.round(x))),digits=f=>String(f+1).padStart(3,'0')
function paths(i){
 const pts=PREVIS.path2d[i],line=pts.map(([x,y])=>x+','+y).join(' '),ticks=[24,48,72,96].map(k=>{
  let [x,y]=pts[k],dx=pts[k+1][0]-pts[k-1][0],dy=pts[k+1][1]-pts[k-1][1],u=3.9/Math.hypot(dx,dy)
  return 'M'+(x+dy*u)+','+(y-dx*u)+'L'+(x-dy*u)+','+(y+dx*u)
 }).join('')
 return '<svg viewBox="0 0 110 55" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><polyline opacity=".46" points="'+line+'"/><polyline class="trail" points="'+line+'" pathLength="1" stroke-dasharray="1"/><path d="'+ticks+'"/><circle cx="'+pts[0][0]+'" cy="'+pts[0][1]+'" r="4"/><circle class="bead" r="4.5" fill="currentColor" stroke="none"/></svg>'
}
function point(box,f){
 const n=+box.dataset.path,pts=PREVIS.path2d[n],dot=box.querySelector('.bead')
 const k=clamp(f);dot.setAttribute('cx',pts[k][0]);dot.setAttribute('cy',pts[k][1])
 box.querySelector('.trail').setAttribute('stroke-dashoffset',1-k/119)
}
const entries=$$('[data-path]')
for(const el of entries){el.innerHTML=paths(+el.dataset.path);point(el,119)}
const origin=$('#heroPaths')
origin.innerHTML=[0,1,2].map((n)=>'<g data-path="'+n+'" transform="translate('+(360+n*79)+',158) scale(.675 .86)">'+paths(n).replace('<svg ','<svg width="110" height="55" ').replace('stroke-width="1.8"','stroke-width="3.9"')+'</g>').join('')
const hero=$$('#heroPaths g')
function tween(nodes,ms=1750){
 let start=performance.now()
 const tick=t=>{let k=reduce()?119:clamp((t-start)*119/ms);for(const el of nodes)point(el,k);if(k<119)requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
}
tween(hero)
$$('.quick a').forEach((link,i)=>{
 const path=link.querySelector('[data-path]'),mini=link.querySelector('.miniPic'),v=document.createElement('video')
 v.muted=true;v.playsInline=true;v.preload='none';v.setAttribute('aria-hidden','true');mini.append(v)
 let token=0,raf
 function reset(){token++;cancelAnimationFrame(raf);v.pause();v.classList.remove('go');point(path,119)}
 async function preview(){
  if(reduce()||navigator.connection?.saveData)return
  const id=++token
  try{
   await ready(v,'optics/0'+(i+1)+'.mp4')
   if(id!==token)return
   v.currentTime=0;v.playbackRate=1.5;await v.play()
   if(id!==token)return
   v.classList.add('go')
   const step=()=>{if(id!==token)return;point(path,v.currentTime*24);if(!v.paused)raf=requestAnimationFrame(step)}
   step()
  }catch{reset()}
 }
 link.onpointerenter=e=>{if(e.pointerType==='mouse')preview()}
 link.onpointerleave=link.onblur=link.onpointerdown=reset
 link.onfocus=()=>{if(link.matches(':focus-visible'))preview()}
})
function range(r,f){r.value=f;r.style.setProperty('--pos',100*f/119+'%');r.setAttribute('aria-valuetext','第 '+(f+1)+' 帧，共 120 帧')}
function labelBtn(b,playing,label){b.querySelector('span').textContent=playing?'暂停':label;b.querySelector('svg').innerHTML=playing?'<path fill="currentColor" d="M1 1H6V17H1ZM10 1H15V17H10Z"/>':'<use href="#play"/>';b.setAttribute('aria-label',playing?'暂停'+label:label)}
const lab=$('#lab'),stage=$('.stage'),work=$('#workbench'),image=$('#uiPreview img'),target=$('.target'),note=$('#labNote')
const stillNote=note.textContent,clips=$$('.lens video'),seek=$('#seek'),drive=$('#drive')
const moves=[
 ['推近','基础运镜控制','推近','06-dolly',[592,337,225,146],'观察切口的纹理和两侧光带。','银雕静止，镜头推向开口的切面。'],
 ['向左弧移','史诗镜头控制','Arc Left','03-arc',[369,343,224,173],'镜头向左绕行 75°，两端交错时，银环的厚度显现。','银雕静止，镜头绕向左侧，露出银环背面的厚度。'],
 ['升起','基础运镜控制','Crane Up','04-crane',[371,336,218,136],'抬高视点，观察银雕和地面刻度之间的距离。','镜头平稳上升，俯看整件银雕及地面的刻度。']
]
let focus=1,sync=true,step=2,frame=0,swapFrame=56,reverse=false
const markGroup=(key,value)=>$$('['+key+']').forEach(el=>el.setAttribute('aria-pressed',String(el.getAttribute(key)===String(value))))
function draw(f){
 frame=clamp(f);range(seek,frame);$('#time').value=digits(frame)+' / 120'
 for(const v of clips){if(!natural&&v.readyState>=1&&Math.abs(v.currentTime-frame/24)>.009)v.currentTime=frame/24}
 for(const el of $$('#lenses [data-path]'))point(el,frame)
 markGroup('data-frame',frame)
}
function menu(){
 const [cn,group,name,file,region,why,prompt]=moves[focus]
 const lines=[
 ['01-workspace',[18,315,311,153],'在首帧位置放入同一张银雕图，比较时只改变镜头。'],
 ['01-workspace',focus===1?[724,205,105,42]:[595,206,124,40],'在预设列表上方选择「'+group+'」。'],
 [file,region,'找到「'+name+'」，核对左侧预设栏。高亮框为后期标注。'],
 [file,focus===1?[15,351,320,289]:[15,302,320,294],'示例描述　'+prompt]]
 const [pic,rect,desc]=lines[step]
 image.src='proof/'+pic+'.webp';image.alt='公开工作台 · '+cn+' / '+desc
 Object.assign(target.style,{left:rect[0]/12.8+'%',top:rect[1]/7.2+'%',width:rect[2]/12.8+'%',height:rect[3]/7.2+'%'})
 $('#stepText').textContent=desc;markGroup('data-step',step)
 $('#menuName').textContent=group+'　/　'+name;$('#purpose').textContent=why
 $('#fullGuide').dataset.shotId=String(focus)
 $('#fullGuide').href='site/index.html?shot='+focus+'#guide'
 $('#micro').dataset.movie='0'+(focus+1)+'-guide'
}
function mode(isMulti){
 sync=isMulti;stage.classList.toggle('triple',sync);work.hidden=sync
 $('.howto').hidden=sync;$('#revealMenu').textContent=sync?'看预设位置':'三屏对照'
 $$('.lens').forEach((el,i)=>el.hidden=!sync&&i!==focus)
 markGroup('data-mode',+sync);markGroup('data-pick',focus)
 labelBtn(drive,playing==='camera',sync?'同步播放':'播放预演')
 menu()
}
let playing='',job=0,life=0,natural=null
const snapshots=$$('.swap video')
const variants=[document.createElement('video'),document.createElement('video')]
let sampleVideo=variants[0]
variants.forEach((video,n)=>{video.muted=true;video.playsInline=true;video.preload='none';video.poster='optics/01-'+(n?'start':'end')+'.webp'})
const sample=$('#sample'),sampleBtn=$('#samplePlay'),swapBtn=$('#swapPlay'),swapRange=$('#swapSeek'),traceBtn=$('#tracePlay')
const pathsBlock=$$('.motions [data-path]')
function freeze(){
 if(natural)natural.forEach(v=>v.pause());natural=null;playing='';life++;cancelAnimationFrame(job)
 labelBtn(drive,false,sync?'同步播放':'播放预演');labelBtn(swapBtn,false,'同步看初剪与定稿');labelBtn(sampleBtn,false,'播放示例')
 labelBtn(traceBtn,false,'播放轨迹');note.textContent=stillNote
}
const reads=new WeakMap()
function ready(v,file){
 if(reads.has(v))return reads.get(v)
 let ask=clipURL(file).then(url=>new Promise((resolve,reject)=>{
 v.muted=true;v.playsInline=true;v.preload='auto'
 v.onloadeddata=()=>resolve(v);v.onerror=()=>{reads.delete(v);reject(Error('片段加载失败，请重试'))}
 v.src=url;v.load()
 }))
 reads.set(v,ask);return ask
}
const initLab=async()=>{await Promise.all(clips.map((v,i)=>ready(v,'optics/0'+(i+1)+'.mp4')));draw(frame)}
const initSwap=async()=>{await Promise.all(snapshots.map(v=>ready(v,'optics/open-'+v.dataset.cut+'.mp4')));compare(swapFrame)}
async function initSample(){
 const selected=variants[+reverse]
 await ready(selected,reverse?'optics/out.mp4':'optics/01.mp4')
 if(variants[+reverse]!==selected)return
 sampleVideo=selected
 if(!sampleVideo.isConnected)$('#layout :is(img,video)').replaceWith(sampleVideo)
 demo(+sample.value)
}
function compare(f){
 swapFrame=clamp(f);range(swapRange,swapFrame)
 $('#swapTime').textContent=(swapFrame/24).toFixed(2)+' s'
 for(const v of snapshots)if(!natural&&v.readyState>=1&&Math.abs(v.currentTime-swapFrame/24)>.009)v.currentTime=swapFrame/24
}
function demo(f){
 range(sample,f);const k=reverse?119-f:f;point($('#layout [data-path]'),k)
 $('#layout em').textContent=(5*f/119).toFixed(2)+' s'
 if(!natural&&sampleVideo.readyState>=1&&Math.abs(sampleVideo.currentTime-f/24)>.009)sampleVideo.currentTime=f/24
}
const mesh=$$('.meshStage video'),meshRange=$('#traceSeek')
let route=1,meshF=60
function plot(f){
 meshF=clamp(f);range(meshRange,meshF)
 for(const [i,node] of pathsBlock.entries())point(node,i===route?meshF:119)
 const v=mesh[route]
 if(!natural&&v.readyState>=1&&Math.abs(v.currentTime-meshF/24)>.009)v.currentTime=meshF/24
 $('#coords').textContent='XYZ   '+mtfCam[route][meshF].map(q=>q.toFixed(2)).join('   /   ')+'  m'
 $('#traceFrame').textContent='F '+digits(f)
}
async function initPlot(){await ready(mesh[route],'optics/line0'+(route+1)+'.mp4');plot(meshF)}
function changePlot(i){route=i;mesh.forEach((v,n)=>v.hidden=n!==i);markGroup('data-trajectory',i)}
meshRange.oninput=()=>{freeze();plot(+meshRange.value);initPlot().catch(()=>{})}
changePlot(1);plot(60)
const panels={
 camera:[initLab,draw,()=>frame,drive],open:[initSwap,compare,()=>swapFrame,swapBtn],
 demo:[initSample,demo,()=>+sample.value,sampleBtn],trace:[initPlot,plot,()=>meshF,traceBtn]
}
async function play(type,restart=false){
 if(playing===type&&!restart){freeze();return}
 freeze();const token=life
 playing=type
 const [setup,render,at,button]=panels[type]
 const first=restart||at()>=119?0:at()
 if(type==='trace')labelBtn(traceBtn,true,'播放轨迹')
 else{labelBtn(button,true,type==='camera'?'预演':type==='demo'?'示例':'对照');button.querySelector('span').textContent='加载中'}
 try{await setup()}catch(err){if(token===life){freeze();if(type==='camera')note.textContent=err.message;else button.querySelector('span').textContent='重试'}return}
 if(token!==life)return
 if(type!=='trace')button.querySelector('span').textContent='暂停'
 render(first)
 natural=type==="trace"?[mesh[route]]:type==='camera'?clips:type==='open'?snapshots:type==='demo'?[sampleVideo]:null
 if(natural){
 const vessels=natural
 try{await Promise.all(vessels.map(v=>v.play()))}catch(error){if(token!==life)return;vessels.forEach(v=>v.pause());natural=null}
 if(token!==life)return
 }
 const st=performance.now()
 function tick(now){
  if(token!==life)return
  const f=natural?clamp(Math.floor(natural[0].currentTime*24)):clamp(first+Math.floor((now-st)*.024))
  if(natural)for(let i=1;i<natural.length;i++){const v=natural[i];if(!v.seeking&&Math.abs(v.currentTime-natural[0].currentTime)>.075)v.currentTime=natural[0].currentTime}
  render(f);if(f===119){freeze();return}
  job=requestAnimationFrame(tick)
 }
 tick(st)
}
function still(f){freeze();draw(f);initLab().catch(e=>note.textContent=e.message)}
drive.onclick=()=>play('camera');seek.oninput=()=>still(+seek.value)
$('.leadBtns a[href="#camera"]').onclick=()=>{step=2;mode(true);still(0);if(!reduce())play('camera',true)}
$('#reset').onclick=()=>still(0)
$$('[data-frame]').forEach(el=>el.onclick=()=>still(+el.dataset.frame))
$$('[data-mode]').forEach(el=>el.onclick=()=>mode(!!+el.dataset.mode))
$('#revealMenu').onclick=()=>{mode(!sync);stage.scrollIntoView({block:'center'})}
$$('[data-step]').forEach(el=>el.onclick=()=>{step=+el.dataset.step;menu();if(innerWidth<730)work.scrollIntoView({block:'center'})})
$$('[data-pick],[data-lens]').forEach(el=>el.onclick=()=>{
 focus=+(el.dataset.pick??el.dataset.lens);step=2
 mode(false);if(!reduce())play('camera',true);else still(60)
})
let zoomUI=false
$('#uiPreview').onclick=()=>{zoomUI=true;expand(image.src,image.alt);light.classList.add('zoom');centerOnTarget()}
function centerOnTarget(){
 if(!zoomUI||!light.classList.contains('zoom'))return
 const ix=target.offsetLeft+target.offsetWidth/2,iy=target.offsetTop+target.offsetHeight/2
 light.scrollLeft=ix/image.clientWidth*light.scrollWidth-light.clientWidth/2
 light.scrollTop=iy/image.clientHeight*light.scrollHeight-light.clientHeight/2
}
swapBtn.onclick=()=>play('open',swapFrame===56)
swapRange.oninput=()=>{freeze();compare(+swapRange.value);initSwap().catch(()=>{})}
sampleBtn.onclick=()=>play('demo');sample.oninput=()=>{freeze();demo(+sample.value);initSample().catch(()=>{})}
$$('[data-dir]').forEach(el=>el.onclick=()=>{
 reverse=!!+el.dataset.dir;markGroup('data-dir',+reverse)
 $('#layout b').textContent=reverse?'DOLLY OUT':'DOLLY IN'
 $('#layout .example div span').textContent=reverse?'拉远，看环境':'推近，看切面'
 if(!reduce())play('demo',true);else{freeze();demo(119);initSample().catch(()=>{})}
})
$$('[data-ratio]').forEach(el=>el.onclick=()=>{markGroup('data-ratio',el.dataset.ratio);$('.built').dataset.size=el.dataset.ratio})
traceBtn.onclick=()=>play('trace',!playing&&meshF===60)
$$('[data-trajectory]').forEach(b=>b.onclick=()=>{freeze();changePlot(+b.dataset.trajectory);if(reduce()){plot(60);initPlot().catch(()=>{})}else play('trace',true)})
$$('.wipe input').forEach(r=>{r.oninput=()=>{r.parentElement.style.setProperty('--at',r.value+'%');r.setAttribute('aria-valuetext','原始图像占 '+r.value+'%')}})
const studies=[['gallery/review/form-A/01-start','初稿 · 开口朝下'],['optics/mesh','网格 · 扭转截面'],['gallery/01-start','展厅 · 从耳夹到银雕'],['optics/hero','柔光棚 · 银雕定稿']]
$$('[data-study]').forEach(b=>b.onclick=()=>{
 const [src,label]=studies[+b.dataset.study];markGroup('data-study',b.dataset.study)
 const v=$('#modelView');v.dataset.zoom=src+'.webp';v.dataset.alt=label;v.firstElementChild.src=v.dataset.zoom;v.firstElementChild.alt=label
})
if('IntersectionObserver'in window){
 for(const [type,el] of Object.entries({camera:lab,open:$('.swap'),demo:$('.worktable'),trace:$('.motions')})){
 const observer=new IntersectionObserver(records=>{if(!records[0].isIntersecting&&playing===type)freeze()})
 observer.observe(el)
 }
 let once=true
 const start=new IntersectionObserver(ev=>{if(ev[0].isIntersecting&&once&&!reduce()&&!playing&&!frame){once=false;play('camera',true)}},{threshold:.75})
 start.observe(stage)
 if(!reduce()){
  const intro=new IntersectionObserver(events=>{for(const event of events)if(event.isIntersecting){event.target.classList.add('activeIntro');intro.unobserve(event.target)}})
  $$('.pair .kicker,.motionTitle .kicker,.channelTitle h3').forEach(h=>intro.observe(h))
 }
}
mode(true);draw(0);compare(56);demo(119);mark()
const viewer=$('#viewer'),player=$('#viewer video'),title=$('#viewerTitle'),light=$('.light'),photo=$('.light img'),pager=$('.pager'),foot=$('#credit')
const films={'film-24':'Move the Frame · 24 秒','arc-15':'怎么拍清开口 · 15 秒','film-30':'展厅版 · 30 秒','social-12':'展厅版 · 12 秒','motion-type-09':'动态字标 · 9 秒','sound-cut-24':'三镜拟音 A / B · 24 秒','01-guide':'推近 · Dolly In','02-guide':'向左弧移 · Arc Left','03-guide':'升起 · Crane Up'}
const arts=['01-Move','02-Compare','03-Arc','04-Poster','05-Poster','06-Poster','07-Banner','08-Cover','09-Notes']
const names=['主视觉 · 侧脸','主视觉 · 三镜对照','主视觉 · 弧移','推近海报','弧移海报','升起海报','专题横幅','视频封面','运镜速查图']
let art=-1
function show(movie=false,page=false){
 freeze();player.hidden=!movie;light.hidden=movie;pager.hidden=!page
 foot.textContent='点按画面放大或还原'
 light.classList.remove('zoom')
 if(!viewer.open)viewer.showModal()
}
function film(id,start=0){
 title.textContent=films[id];show(true)
 foot.textContent=id==='sound-cut-24'?'每镜先听 V2.5，再听 V2.6。两版拟音均提高 7 dB，无配乐。':/guide|motion-type/.test(id)?'静音演示 · 本地三维预演':'独立概念短片 · 公开界面与本地三维预演'
 player.dataset.id=id
 playClip(player,(/^(film-24|arc-15)$/.test(id)?'films/':'media/')+id+'.mp4',start)
}
function showArt(i){art=(i+9)%9;show(false,true);title.textContent=photo.alt=names[art];photo.src='artwork/'+arts[art]+'.webp';$('.pager span').textContent='0'+(art+1)+' / 09'}
function board(which){show();title.textContent=photo.alt=which==='ae'?'剪辑与动效时间线':'Figma 组件与版式';photo.src=which==='ae'?'ae/timeline.webp':'figma/board.webp'}
photo.onload=centerOnTarget
photo.onclick=()=>{if(light.classList.toggle('zoom')){light.scrollLeft=(light.scrollWidth-light.clientWidth)/2;light.scrollTop=0;centerOnTarget()}}
$('#prevArt').onclick=()=>showArt(art-1);$('#nextArt').onclick=()=>showArt(art+1)
$('#closeViewer').onclick=()=>viewer.close()
viewer.onclose=()=>{photo.onload=centerOnTarget;zoomUI=false;player.pause();player.removeAttribute('src');player.load();photo.removeAttribute('src')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-listen'))freeze()
 if(b.dataset.movie)film(b.dataset.movie,+b.dataset.start||0)
 if(b.dataset.zoom) {expand(b.dataset.zoom,b.dataset.alt);if(b.classList.contains('hotspot')){light.classList.add('zoom');photo.onload=()=>{light.scrollLeft=light.scrollWidth*.838-light.clientWidth/2;light.scrollTop=light.scrollHeight*.36-light.clientHeight/2;photo.onload=centerOnTarget}}}
 if(b.dataset.art)showArt(+b.dataset.art)
 if(b.dataset.board)board(b.dataset.board)
},true)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&bar.classList.contains('open')){nav(false);toggle.focus()}
 if(!viewer.open||pager.hidden)return
 if(e.key==='ArrowLeft')showArt(art-1)
 if(e.key==='ArrowRight')showArt(art+1)
})
function stopPage(){freeze();player.pause()}
addEventListener('pagehide',stopPage)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPage()})
function expand(url,titleText){show();title.textContent=photo.alt=titleText;photo.src=url}

document.querySelectorAll('a[href="#credits"]').forEach(a=>a.addEventListener('click',()=>{$('#credits').open=true}))
if(location.hash==='#credits')$('#credits').open=true
if(reduce())still(60)
function reference(label,url){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
for(const [,who,name,url,,desc] of window.cases){
 const item=document.createElement('div'),p=document.createElement('p');p.textContent=desc;item.append(reference(who+' · '+name,url),p);$('#research').append(item)
}
for(const [name,url] of window.recordings)$('#recordings').append(reference(name,url))
})();
