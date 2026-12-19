// Motion for the publication gallery. Reading order and touch scrolling stay native.
'use strict'
;(()=>{
 const $=s=>document.querySelector(s)
 const root=document.documentElement, viewer=$('#viewer'), picture=$('.picture')
 const series=$('.series'), controls=viewer.querySelector('.vbar')
 const prefersStatic=matchMedia('(prefers-reduced-motion:reduce)')
 const compact=matchMedia('(max-width:740px), (pointer:coarse)')
 const engine=window.gsap, trigger=window.ScrollTrigger
 const choice=()=>{try{return sessionStorage.getItem('mt-static')==='1'}catch{return false}}
 let paused=choice()||prefersStatic.matches
 let environment=null,flight=null,observer=null
 const staticMode=()=>paused||!engine
 if(engine&&trigger)engine.registerPlugin(trigger)

 // Use the original grid as the measurement surface; only print buttons move.
 // Finish the spread before an anchor landing, including on a short display.
 function mount(){
  if(staticMode()||!trigger||environment)return
  environment=engine.matchMedia()
  environment.add('(min-width: 741px) and (min-height: 540px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)',()=>{
   const cards=Array.from(series.querySelectorAll('.art'))
   const section=$('#teasers'), bar=$('header')
   const edge=()=>Math.max(innerHeight*.39,Math.ceil(series.getBoundingClientRect().top-section.getBoundingClientRect().top+bar.offsetHeight+12))
   series.classList.add('fanning')
   const tl=engine.timeline({defaults:{duration:1,ease:'sine.inOut'},scrollTrigger:{
    id:'campaign-prints',trigger:series,
    start:()=> 'clamp(top '+Math.max(innerHeight*.81,edge()+175)+'px)',
    end:()=> 'clamp(top '+edge()+'px)',
    scrub:true,invalidateOnRefresh:true
   }})
   tl.addLabel('gather',0)
   tl.fromTo(cards[0],{xPercent:78,yPercent:4,scale:.88,rotation:-6},{xPercent:0,yPercent:0,rotation:0,scale:1},'gather')
     .fromTo(cards[2],{xPercent:-78,yPercent:4.8,scale:.88,rotation:6},{xPercent:0,yPercent:0,rotation:0,scale:1},'gather+=0.038')
     .fromTo(cards[1],{yPercent:.6,scale:.937},{yPercent:0,scale:1,duration:.96},'gather+=0.078')
   // Recompute only after layout changes. Static media dimensions avoid
   // refreshes as lazy images are decoded.
   const measured=$('#teasers .sectionStart')
   if(window.ResizeObserver){
    let prev=measured.offsetHeight
    observer=new ResizeObserver(()=>{
     const n=measured.offsetHeight
     if(n!==prev){prev=n;tl.scrollTrigger?.refresh()}
    })
    observer.observe(measured)
   }
   return ()=>{observer?.disconnect();observer=null;series.classList.remove('fanning')}
  })
 }

 // Obtain the visible source in client coordinates. GSAP moves each poster as
 // a rigid print, so the centre and scale remain exact even halfway through a fan.
 function sourceFor(id){
  return id==='arc-cover'?$('.poster img'):$('[data-id="'+id+'"] img')
 }
 function visiblePose(el){
  const r=el.getBoundingClientRect()
  const carrier=el.closest('.art')||el, t=getComputedStyle(carrier).transform
  const m=t==='none'?null:new DOMMatrixReadOnly(t)
  return {x:r.left+r.width/2,y:r.top+r.height/2,w:m?carrier.offsetWidth*Math.hypot(m.a,m.b):r.width,angle:m?Math.atan2(m.b,m.a)*180/Math.PI:0}
 }
 function fitted(img){
  const box=picture.getBoundingClientRect()
  const ratio=img.naturalWidth/img.naturalHeight||img.width/img.height
  const w=Math.min(box.width,box.height*ratio),h=w/ratio
  return {x:box.left+box.width/2,y:box.top+box.height/2,w,h,angle:0}
 }
 function snapshot(id){
  const img=sourceFor(id)
  return !staticMode()&&img?.naturalWidth?visiblePose(img):null
 }
 // A 1:1 print may be panned far off-centre. Keep its actual crop on the
 // first return frame, rather than jumping to a fitted image first.
 function panned(){
  const img=$('#big'),r=img.getBoundingClientRect(),v=picture.getBoundingClientRect()
  if(!r.width||!r.height)return null
  const crop=[(v.top-r.top)/r.height,(r.right-v.right)/r.width,(r.bottom-v.bottom)/r.height,(v.left-r.left)/r.width]
  return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,angle:0,clip:'inset('+crop.map(n=>Math.max(0,100*n).toFixed(3)+'%').join(' ')+')'}
 }
 function settleFlight(f){
  if(f!==flight)return
  flight=null
  f.timeline?.kill()
  f.layer.remove()
  f.button.classList.remove('print-source')
  viewer.removeAttribute('data-flight')
  controls.style.removeProperty('opacity')
 }
 function finish(){if(flight)settleFlight(flight)}
 function travel(img,box,small,enter,from,opacity){
  const duration=compact.matches?(enter ? .255 : .205):(enter ? .39 : .305)
  const layer=document.createElement('div'),shade=document.createElement('div'),clone=new Image()
  layer.className='print-flight'
  layer.setAttribute('aria-hidden','true')
  shade.className='print-shade'
  clone.alt='';clone.className='print-image';clone.src=img.currentSrc||img.src
  Object.assign(clone.style,{width:box.w+'px',height:box.h+'px',left:(box.x-box.w/2)+'px',top:(box.y-box.h/2)+'px'})
  const button=img.closest('button,a')
  layer.append(shade,clone)
  const halfHeight=small.w*box.h/(2*box.w)
  const isVisible=small.w>10&&small.y+halfHeight>64&&small.y-halfHeight<innerHeight&&small.x>0&&small.x<innerWidth
  if(isVisible)button.classList.add('print-source')
  if(enter)viewer.setAttribute('data-flight','')
  ;(enter?viewer:document.body).append(layer)
  const f=flight={layer,shade,clone,button,enter,scroll:scrollY}
  const pose=r=>({x:r.x-box.x,y:r.y-box.y,scale:r.w/box.w,rotation:r.angle,opacity:1})
  const origin=isVisible?pose(small):{x:0,y:0,rotation:0,scale:.985,opacity:0}
  const target=pose(box)
  const tl=f.timeline=engine.timeline({defaults:{overwrite:'auto',duration,ease:enter?'power2.inOut':'power1.inOut'},onComplete:()=>settleFlight(f)})
  const initial=enter?origin:(from?pose(from):target)
  if(from?.clip){
   initial.clipPath=from.clip
   origin.clipPath='inset(0% 0% 0% 0%)'
  }
  tl.fromTo(clone,initial,enter?target:origin,0)
    .fromTo(shade,{opacity:enter?0:opacity},{opacity:enter?1:0,ease:'sine.inOut'},0)
  if(enter)tl.fromTo(controls,{opacity:0},{opacity:1,duration:duration*.46,ease:'power1.out'},duration*.54)
 }
 function open(id,source){
  finish()
  if(staticMode()||document.hidden||!viewer.open)return
  const img=sourceFor(id)
  if(!img?.naturalWidth)return
  travel(img,fitted(img),source||visiblePose(img),true)
 }
 function close(id){
  if(!viewer.open)return
  const img=sourceFor(id)
  const canReturn=!staticMode()&&!document.hidden&&img?.naturalWidth
  const box=canReturn?fitted(img):null
  const mid=flight?.enter?visiblePose(flight.clone):canReturn&&picture.classList.contains('large')?panned():null
  const opacity=flight?.enter?Number(flight.shade.style.opacity):1
  finish()
  // Release browser focus, inert state and scroll lock synchronously. The print
  // itself can finish returning even if another control is used immediately.
  viewer.close()
  if(!canReturn)return
  if(series.contains(img)&&series.scrollWidth>series.clientWidth+1){
   const first=series.querySelector('figure')
   series.scrollTo({left:img.closest('figure').offsetLeft-first.offsetLeft,behavior:'instant'})
  }
  travel(img,box,visiblePose(img),false,mid,opacity)
 }
 function restore(){
  finish()
  paused=choice()||prefersStatic.matches
  root.toggleAttribute('data-mt-static',paused)
  if(paused){environment?.revert();environment=null}
  else mount()
 }
 function enterPage(e){
  restore()
  if(e.persisted){
   if(!paused)requestAnimationFrame(()=>trigger?.refresh())
   return
  }
  // The browser may position a deep link before ScrollTrigger finishes its
  // first measurement. Restore only the initial direct navigation, never Back.
  const target=location.hash
  if(/^#(film|teasers|wide|tutorial)$/.test(target)&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
   requestAnimationFrame(()=>{
    if(location.hash===target&&scrollY===0){
     $(target)?.scrollIntoView({block:'start',behavior:'instant'})
     trigger?.update()
    }
   })
  }
 }
 // Never trap input behind a visual transition. Native mobile swipe, dialog
 // controls and the desktop full-image pan take precedence over motion.
 window.addEventListener('pointerdown',e=>{
  if(flight&&(!flight.enter||picture.contains(e.target)))finish()
 },{capture:true,passive:true})
 window.addEventListener('resize',finish,{passive:true})
 window.addEventListener('scroll',()=>{if(flight&&!flight.enter&&Math.abs(scrollY-flight.scroll)>2)finish()},{passive:true})
 window.addEventListener('pagehide',finish)
 window.addEventListener('pageshow',enterPage)
 window.addEventListener('storage',e=>{if(e.key==='mt-static'||e.key===null)restore()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();else restore()})
 viewer.addEventListener('close',()=>{if(flight?.enter&&!viewer.open)finish()})
 prefersStatic.addEventListener('change',restore)
 window.campaignMotion={open,close,snapshot,finish,static:staticMode}
 restore()
})()
