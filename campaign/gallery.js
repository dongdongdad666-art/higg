'use strict'
;(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const pad=n=>String(n).padStart(2,'0')
const rail=$('.rail'),pages=all('.page'),next=$('.navrow .next'),prev=$('.navrow .prev')
const prints=window.campaignMotion
const reduced=()=>prints?.static()??matchMedia('(prefers-reduced-motion: reduce)').matches
const narrow=matchMedia('(max-width:370px)')
function compactActions(){all('.links [data-hf]').forEach(b=>b.toggleAttribute('data-hf-small',narrow.matches))}
narrow.addEventListener('change',compactActions)
compactActions()
let current=0, raf=0, goal=null, timer
const ids=pages.map(b=>b.dataset.id),names=['封面','添加首帧','找预设','动作描述','定格观察','三镜速查']
const groups=[ids,['dolly-in','arc-left','crane-up'],['bilibili','banner'],['arc-cover']]
function scrollToPage(i,motion=true){
 i=(i+pages.length)%pages.length
 const smooth=motion&&!reduced()&&Math.abs(i-current)===1
 goal=smooth?i:null
 clearTimeout(timer)
 if(smooth)timer=setTimeout(()=>goal=null,700)
 rail.scrollTo({left:pages[i].offsetLeft-pages[0].offsetLeft,behavior:smooth?'smooth':'instant'})
 if(!smooth)indicate(i)
}
function indicate(i){
 if(!pages[i])return
 current=i;$('#count').textContent=pad(i+1)+' / 06'
 $('#pageTitle').textContent=names[i]
 if(goal===i)goal=null
 pages.forEach((p,j)=>{
  p.tabIndex=j===i?0:-1
  $$('.ticks',j).classList.toggle('active',j===i)
  for(const kind of ['.thumbs','.ticks']){
   const b=$$(kind,j)
   if(j===i)b.setAttribute('aria-current','page')
   else b.removeAttribute('aria-current')
  }
 })
}
function $$(selector,i){return $(selector).children[i]}
for(const kind of ['.thumbs','.ticks']){
 pages.forEach((p,i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label','第 '+(i+1)+' 页，'+names[i])
  b.setAttribute('aria-controls','pages')
  if(kind==='.thumbs'){const pic=p.querySelector('img').cloneNode();pic.alt='';b.append(pic)}
  b.onclick=()=>scrollToPage(i)
  $(kind).append(b)
 })
}
next.onclick=()=>scrollToPage((goal??current)+1)
prev.onclick=()=>scrollToPage((goal??current)-1)
rail.addEventListener('scroll',()=>{
 cancelAnimationFrame(raf)
 raf=requestAnimationFrame(()=>{const i=Math.round(rail.scrollLeft/rail.clientWidth);if(i!==current)indicate(i)})
},{passive:true})
// Native scroll snapping handles touch. A mouse drag should turn a page,
// while a stationary click opens the current print at full size.
let press=null,ignoreTap=false
rail.addEventListener('pointerdown',e=>{
 goal=null
 if(e.pointerType!=='mouse'||e.button!==0)return
 press={id:e.pointerId,x:e.clientX,left:rail.scrollLeft,index:current,active:false}
})
rail.addEventListener('pointermove',e=>{
 if(!press||press.id!==e.pointerId)return
 const delta=press.x-e.clientX
 if(!press.active&&Math.abs(delta)>7){
  press.active=true
  rail.setPointerCapture(e.pointerId)
  rail.classList.add('dragging')
 }
 if(press.active)rail.scrollLeft=press.left+delta
})
function finishDrag(e){
 if(!press||press.id!==e.pointerId)return
 const held=press
 press=null
 if(!held.active)return
 ignoreTap=true;setTimeout(()=>ignoreTap=false,0)
 const gap=held.x-e.clientX
 let target=Math.abs(gap)>rail.clientWidth*.12?held.index+Math.sign(gap):held.index
 if(e.type==='pointercancel')target=held.index
 rail.classList.remove('dragging')
 scrollToPage(Math.max(0,Math.min(pages.length-1,target)))
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])rail.addEventListener(type,finishDrag)
rail.addEventListener('dragstart',e=>e.preventDefault())
rail.addEventListener('click',e=>{if(ignoreTap){e.preventDefault();e.stopImmediatePropagation()}},true)
const viewer=$('#viewer'),big=$('#big'),pic=$('.picture'),caption=$('#caption'),video=$('#video'),player=$('#player')
let gallery=ids,slide=0
function display(){
 prints?.finish()
 const id=gallery[slide]
 const original=document.querySelector('[data-id="'+id+'"] img')
 big.alt=original?original.alt:'Arc Left 短片封面'
 big.src=id+'.webp'
 pic.classList.remove('large');pic.scrollTo(0,0)
 $('#scale').setAttribute('aria-pressed','false')
 $('#scale').setAttribute('aria-label','原始尺寸');$('#scale').textContent='1:1'
 $('#slideCount').textContent=pad(slide+1)+' / '+pad(gallery.length)
 viewer.querySelectorAll('.prev,.next').forEach(b=>b.hidden=gallery.length<2)
 if(gallery===ids)scrollToPage(slide,false)
}
function turn(delta){
 slide=(slide+gallery.length+delta)%gallery.length
 display()
}
function openImage(id){
 if(viewer.open)return
 gallery=groups.find(group=>group.includes(id))
 slide=gallery.indexOf(id)
 display()
 const source=prints?.snapshot(id)
 viewer.showModal()
 prints?.open(id,source)
}
for(const b of all('[data-id]')){
 b.setAttribute('aria-haspopup','dialog')
 if(!b.getAttribute('aria-label'))b.setAttribute('aria-label','放大查看，'+b.querySelector('img').alt)
 b.onclick=()=>openImage(b.dataset.id)
}
$('.navrow .zoom').onclick=()=>openImage(ids[current])
$('#viewer .prev').onclick=()=>turn(-1)
$('#viewer .next').onclick=()=>turn(1)
function resize(event){
 prints?.finish()
 if(!big.naturalWidth)return
 const r=pic.getBoundingClientRect()
 const fit=Math.min(pic.clientWidth/big.naturalWidth,pic.clientHeight/big.naturalHeight)
 const fx=event?.currentTarget===big?(event.clientX-r.left-r.width/2)/(big.naturalWidth*fit)+.5:.5
 const fy=event?.currentTarget===big?(event.clientY-r.top-r.height/2)/(big.naturalHeight*fit)+.5:.5
 const expanded=pic.classList.toggle('large')
 $('#scale').setAttribute('aria-pressed',expanded+'')
 $('#scale').setAttribute('aria-label',expanded?'适合屏幕':'原始尺寸')
 $('#scale').textContent=expanded?'适屏':'1:1'
 pic.scrollTo(expanded?fx*pic.scrollWidth-pic.clientWidth/2:0,expanded?fy*pic.scrollHeight-pic.clientHeight/2:0)
}
$('#scale').onclick=big.onclick=resize
let drag=null,blockTap=false
pic.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||(pic.classList.contains('large')&&e.pointerType!=='mouse'))return
 drag=[e.clientX,e.clientY,pic.scrollLeft,pic.scrollTop]
 if(e.pointerType==='mouse')big.setPointerCapture(e.pointerId)
})
pic.addEventListener('pointermove',e=>{
 if(!drag||!pic.classList.contains('large'))return
 if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>5)pic.classList.add('panning')
 if(pic.classList.contains('panning'))pic.scrollTo(drag[2]+drag[0]-e.clientX,drag[3]+drag[1]-e.clientY)
})
big.draggable=false
pic.addEventListener('pointerup',e=>{
 if(!drag)return
 const x=e.clientX-drag[0],y=e.clientY-drag[1];drag=null
 const swipe=!pic.classList.contains('large')&&Math.abs(x)>42&&Math.abs(x)>1.4*Math.abs(y)&&gallery.length>1
 if(swipe||pic.classList.contains('panning')){blockTap=true;setTimeout(()=>blockTap=false,180)}
 pic.classList.remove('panning')
 if(swipe)turn(x>0?-1:1)
})
pic.addEventListener('pointercancel',()=>{drag=null;pic.classList.remove('panning')})
big.addEventListener('click',e=>{if(blockTap){e.stopImmediatePropagation();e.preventDefault();blockTap=false}},true)
function touchMode(){pic.style.touchAction=pic.classList.contains('large')?'auto':'pan-y pinch-zoom'}
new MutationObserver(touchMode).observe(pic,{attributeFilter:['class']})
touchMode()
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||caption.open||video.open)return
 const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(viewer.open){
  if(['+','=','-'].includes(e.key)){e.preventDefault();if((e.key==='-')===pic.classList.contains('large'))resize()}
  if(pic.classList.contains('large')&&e.key.startsWith('Arrow')){
   e.preventDefault();pic.scrollBy(105*delta,e.key==='ArrowUp'?-105:e.key==='ArrowDown'?105:0)
  }else if(delta){e.preventDefault();turn(delta)}
  return
 }
 const series=document.activeElement.closest('.series')
 if(series&&delta){
  const items=all('.series .art'),active=items.indexOf(document.activeElement.closest('figure').querySelector('.art'))
  e.preventDefault()
  items[(active+items.length+delta)%items.length].focus()
  return
 }
 if(delta&&(document.activeElement.closest('#tutorial')||rail.getBoundingClientRect().bottom>innerHeight*.55)){
  e.preventDefault();scrollToPage((goal??current)+delta)
  if(pages.includes(document.activeElement))rail.focus({preventScroll:true})
 }
 if(rail.contains(e.target)&&['Home','End'].includes(e.key)){e.preventDefault();scrollToPage(e.key==='End'?5:0)}
})
function closeDialog(dlg){
 if(dlg===viewer&&prints)prints.close(gallery[slide])
 else dlg.close()
}
viewer.addEventListener('cancel',event=>{
 event.preventDefault()
 closeDialog(viewer)
})
for(const dlg of all('dialog')){
 dlg.querySelector('.close').onclick=()=>closeDialog(dlg)
 dlg.addEventListener('click',e=>{
  const r=dlg.getBoundingClientRect()
  if(e.target===dlg&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))closeDialog(dlg)
 })
}
const credit='Higgsfield DoP 非官方独立概念。画面为本地三维预演，未调用平台生成。'
const copy={
 xhs:['小红书 · 图文', '银饰的开口怎么拍清楚？试试向左弧移\n\n拍银饰时，镜头一推，纹理出来了，两端谁在前、谁在后反而看不清。我把镜头移到左边，发现最值得停下来看的其实是中段。\n\n选一张两端分开的首帧。在「视频」中选择 Higgsfield Standard，打开「预设」，从「史诗镜头控制」里找 Arc Left。\n\n动作描述可以这样写——银饰保持静止。镜头向左平稳绕行，始终对准开口，带出两端的前后关系。\n\n第 5 张是我在三维预演里选的角度。第 6 张整理了三种镜头的分组，方便下次查。\n\n'+credit+' 截图中的绿框为后期标注。\n\n#产品摄影 #运镜 #图生视频 #银饰'],
 film:['竖版短片','Arc Left｜怎么拍清开口？\n\n银饰没有转，摄影机在绕。盯住开口的两个切面，看它们怎样一步步靠近。你会把镜头停在哪里？\n\n'+credit+'\n\n#向左弧移 #产品短片 #镜头语言'],
 series:['系列预告','一件银饰，三种运镜。你先看哪一面？\n\n推近 Dolly In，沿着切面看细节。\n向左弧移 Arc Left，从开口看结构。\n升起 Crane Up，把银环和投影放在一起看全形。\n\n三张图上的空心圆是起点，实心圆是终点。顺着线，用眼睛走一遍镜头。\n\n'+credit+'\n\n#产品视觉 #运镜设计 #图生视频'],
 bili:['B 站 · 标题与简介','Arc Left 怎么用？15 秒看清银饰的开口\n\n从正面看，银饰的两个切口各露出一面。镜头向左绕，前后的银面逐渐交叠。换个角度，就能看清厚度。\n\n在 Higgsfield Standard 的「预设」中进入「史诗镜头控制」，找到 Arc Left。若想观察拉丝纹理，可以换成「推近」。\n\n'+credit],
 web:['官网 · 横幅','MOVE THE FRAME\n一件银饰，三种运镜。\n\n推近看细节，向左弧移看结构，升起看全形。\n同步对照三镜\n\n'+credit]
}
all('[data-copy]').forEach(b=>{b.onclick=()=>{
 const [title,text]=copy[b.dataset.copy]
 $('#copyTitle').textContent=title
 $('#text').textContent=text
 $('#copyState').textContent='';acknowledge(false)
 caption.showModal()
}})
function acknowledge(ok){
 $('#copyNow').classList.toggle('copied',ok)
 $('#copyNow span').textContent=ok?'已复制':'复制文案'
 $('#copyNow use').setAttribute('href',ok?'#check':'#copy')
}
$('#copyNow').onclick=async()=>{
 const el=$('#text')
 try{await navigator.clipboard.writeText(el.innerText);acknowledge(true);$('#copyState').textContent='已复制'}
 catch{
  const s=window.getSelection(),r=document.createRange()
  r.selectNodeContents(el);s.removeAllRanges();s.addRange(r)
  const ok=document.execCommand('copy')
  $('#copyState').textContent=ok?'已复制':'已选中，可手动复制'
  if(ok){acknowledge(true);s.removeAllRanges()}
 }
}
for(const link of all('.filmLink')){
 link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!window.playClip)return
  e.preventDefault()
  $('#direct').hidden=true;player.setAttribute('poster','arc-cover.webp')
  video.showModal()
  playClip(player,link.href)
 }
}
player.onerror=()=>{if(video.open&&player.hasAttribute('src'))$('#direct').hidden=false}
video.onclose=()=>{player.pause();player.removeAttribute('src');player.load()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause()})
function anchor(){
 const match=location.hash.match(/^#xhs-([1-6])$/)
 if(match){scrollToPage(+match[1]-1,false);$('#tutorial').scrollIntoView({block:'start'})}
}
function mark(){
 const i=all('main section').filter(sec=>sec.getBoundingClientRect().top<=innerHeight*.45).at(-1)
 for(const a of all('nav a')){
 if(i&&a.hash==='#'+i.id)a.setAttribute('aria-current','location')
 else a.removeAttribute('aria-current')
 }
}
indicate(0);anchor();mark()
window.addEventListener('hashchange',anchor)
window.addEventListener('resize',()=>{scrollToPage(current,false);mark()})
window.addEventListener('scroll',mark,{passive:true})
})()
