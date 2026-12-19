// MOVE THE FRAME   /   editorial choreography. No wheel handlers, snap or virtual scroller.
;(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const root=document.documentElement,gs=window.gsap,ST=window.ScrollTrigger
 if(!gs||!ST){root.dataset.motion='off';$('#mtMotion').hidden=true;return}
 gs.registerPlugin(ST)
 ST.config({ignoreMobileResize:true})
 const mm=gs.matchMedia(),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const visited=new Set()
 let refreshId=0,anchor
 function schedule(){
  clearTimeout(refreshId)
  refreshId=setTimeout(()=>{if(!document.hidden)ST.refresh(true)},95)
 }
 function lines(){
  const titles=all('#film .pair h2,#vision .pair h2,#rollout .pair h2,#system .pair h2,#motion .motionTitle h2,#edit .pair h2')
  let disposer=[]
  for(const title of titles){
   const section=title.closest('section')
   if(visited.has(title)||location.hash==='#'+section.id||title.getBoundingClientRect().top<innerHeight*.75)continue
   const parts=title.innerHTML.split(/<br\s*\/?>/i)
   if(parts.some(p=>p.includes('<')))continue
   const show=self=>{
    if(visited.has(title))return
    visited.add(title)
    const r=title.getBoundingClientRect()
    if(Math.abs(self.getVelocity())>3000||r.top<0||location.hash==='#'+section.id||window.mtEnabled===false)return
    const saved=title.innerHTML
    const rows=parts.map(txt=>{
     const row=document.createElement('span'),line=document.createElement('span')
     row.className='line42 running';line.innerHTML=txt;row.append(line);return row
    })
    const before=title.offsetHeight
    title.replaceChildren(...rows)
    if(Math.abs(title.offsetHeight-before)>3){title.innerHTML=saved;return}
    const restore=()=>{title.innerHTML=saved}
    const tl=gs.timeline({defaults:{ease:'power3.out'},onComplete:restore})
    tl.fromTo(rows.map(n=>n.firstChild),{autoAlpha:.21,yPercent:61},{duration:.52,autoAlpha:1,yPercent:0,stagger:.082})
    const kicker=title.previousElementSibling
    if(kicker?.classList.contains('kicker'))tl.fromTo(kicker,{autoAlpha:.48},{duration:.32,autoAlpha:1,clearProps:'opacity,visibility'},0)
    disposer.push(()=>{if(tl.progress()<1){tl.progress(1);tl.kill()}restore()})
   }
   const trigger=ST.create({id:'heading-'+section.id,trigger:title,start:'top 89%',end:'bottom top',once:true,onEnter:show})
   disposer.push(()=>trigger.kill())
  }
  return ()=>{for(const off of disposer)off()}
 }
 function focusEar(){
  const button=$('#vision .editorial'),box=$('.findEar')
  if(visited.has(button)||button.getBoundingClientRect().bottom<0)return
  let tl
  function fit(){
   const {width:w,height:h}=button.getBoundingClientRect()
   const iw=Math.max(w,1.5*h),ih=iw/1.5
   Object.assign(box.style,{left:(.835*iw+(w-iw)*.85)+'px',top:(ih*.368+(h-ih)*.5)+'px',width:(.15*iw)+'px',height:(.26*ih)+'px'})
  }
  const enter=()=>{
   if(visited.has(button))return
   visited.add(button);fit()
   tl=gs.timeline({defaults:{ease:'power3.out'}})
     .fromTo(box,{autoAlpha:0,scale:1.24},{autoAlpha:1,scale:1,duration:.36})
     .to(box,{autoAlpha:0,duration:.36},'+=.85')
  }
  const settle=()=>{if(tl)tl.progress(1)}
  const st=ST.create({id:'ear-focus',trigger:button,start:'top 66%',end:'bottom top',once:true,onEnter:enter,onLeave:settle})
  button.addEventListener('pointerdown',settle)
  return ()=>{button.removeEventListener('pointerdown',settle);st.kill();tl?.kill();box.removeAttribute('style')}
 }
 function posters(desktop){
  const deck=$('.prints42'),cards=all('.prints42 button')
  const positions=desktop?[-72,0,72]:[-12,0,12]
  const tl=gs.timeline({paused:true,defaults:{duration:1,ease:'power1.inOut'}})
  cards.forEach((card,i)=>{
   tl.fromTo(card,{xPercent:-positions[i],rotation:(i-1)*(desktop?7:2.5),yPercent:i===1?-1.5:4.5,scale:desktop?.88:.96},
       {xPercent:0,yPercent:0,rotation:0,scale:1},0)
  })
  let held=false
  function show(progress){
   if(held||location.hash==='#teasers')progress=1
   tl.progress(progress)
  }
  let st=ST.create({id:'campaign-triptych',trigger:deck,start:'clamp(top 93%)',end:desktop?'clamp(top 48%)':'clamp(top 63%)',
   onUpdate:o=>show(o.progress),onRefresh:o=>show(o.progress),onLeaveBack:()=>{held=false;show(0)}})
  show(st.progress)
  // Before any activation, the button hit area and artwork must coincide.
  const settle=()=>{held=true;show(1)}
  const clear=()=>{if(st.progress===0)held=false;show(st.progress)}

  const keyboard=ev=>{if(ev.target.matches(':focus-visible'))settle()}
  deck.addEventListener('focusin',keyboard)
  // The visible artwork is the hit area, even before it settles.
  window.addEventListener('hashchange',clear)
  return ()=>{
   st.kill();tl.kill()
   gs.set(cards,{clearProps:'transform,opacity,visibility,willChange'})
   deck.removeEventListener('focusin',keyboard)


   window.removeEventListener('hashchange',clear)
  }
 }
 function install(desktop){
  if(!window.mtEnabled||reduce.matches){return ()=>{}}
  const detach=window.mtSilver?.mount(),dropTitles=lines(),dropEar=focusEar(),dropPrints=posters(desktop)
  return ()=>{
   dropTitles();dropEar?.();dropPrints();detach?.()
  }
 }
 // Keep each mode independent, including a live OS preference change or bfcache restore.
 function mount(){
  mm.revert()
  if(!window.mtEnabled||reduce.matches){
   return
  }
  mm.add({desktop:'(min-width:941px)',compact:'(max-width:940px)'},context=>install(context.conditions.desktop))
 }
 function remember(){
  const list=all('main>section,#sculpture,#teasers,.castRail .shape,.specimenMore')
  const pos=$('#bar').offsetHeight+innerHeight*.24
  const chosen=list.filter(el=>el.getBoundingClientRect().top<pos).sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top)[0]
  if(chosen)anchor={node:chosen,y:chosen.getBoundingClientRect().top}
 }
 function preserve(){
  if(!anchor)return
  const a=anchor
  anchor=null
  if(a.node.id==='sculpture'||a.node.classList.contains('shape')){
   const top=$('#sculpture .shape').getBoundingClientRect().top
   const desired=Math.max($('#bar').offsetHeight+12,Math.min(a.y,innerHeight*.35))
   scrollBy({top:top-desired,behavior:'instant'})
  }else scrollBy({top:a.node.getBoundingClientRect().top-a.y,behavior:'instant'})
 }
 addEventListener('mt-before',remember)
 addEventListener('mt-motion',()=>{mount();requestAnimationFrame(()=>{preserve();schedule()})})
 mount()
 document.fonts?.ready.then(schedule)
 document.addEventListener('toggle',e=>{if(e.target.matches('details'))schedule()},true)
 addEventListener('pageshow',e=>{if(e.persisted)schedule()})
 addEventListener('load',schedule,{once:true})
 // Only changes to section sizes should invalidate scroll positions.
 if(window.ResizeObserver){
  const sizes=new WeakMap()
  const observer=new ResizeObserver(entries=>{
   let changed=false
   for(const el of entries){
    const h=Math.round(el.contentRect.height),before=sizes.get(el.target)
    if(before!=null&&Math.abs(before-h)>2)changed=true
    sizes.set(el.target,h)
   }
   if(changed)schedule()
  })
  all('main>section').forEach(n=>observer.observe(n))
 }
})()
