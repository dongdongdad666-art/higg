/* The journal owns all media sources and the native dialog. This layer deals
 * only with still images. No global timeline, scroll pin or player rewrite. */
;(()=>{
 'use strict'
 const gs=window.gsap,system=matchMedia('(prefers-reduced-motion: reduce)')
 const narrow=()=>matchMedia('(max-width:750px),(pointer:coarse)').matches
 let staticMode=false
 try{staticMode=sessionStorage.getItem('mt-static')==='1'}catch{}
 const motion=()=>!!gs&&!system.matches&&!staticMode&&!document.hidden
 const q=(s,root=document)=>root.querySelector(s)
 const dom=(tag,cls='')=>{const el=document.createElement(tag);el.className=cls;return el}
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
 const fit=(a,b)=>({left:Math.max(a.left,b.left),top:Math.max(a.top,b.top),right:Math.min(a.right,b.right),bottom:Math.min(a.bottom,b.bottom)})
 const frame=()=>({left:0,top:0,right:innerWidth,bottom:innerHeight})
 const changed=new Set()
 const settle=()=>changed.forEach(fn=>fn())
 window.addEventListener('mt-motion',e=>{staticMode=!e.detail?.enabled;if(!motion())settle()})
 system.addEventListener?.('change',()=>{if(!motion())settle()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)settle()})
 window.addEventListener('pagehide',settle)
 function keyIcon(d){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'}
 // Record the visible extent before showModal makes the page inert. Never
 // launch a flight from a fully obscured button or text-only command.
 function snapshot(button,recheck=false){
  if(!button?.isConnected)return null
  const img=button.id==='modelView'?button:q('img:not(.hf-glyph img)',button)
  if(!img)return null
  const b=button.getBoundingClientRect(),r=img.getBoundingClientRect()
  if(r.width<20||r.height<20)return null
  const bar=q('#bar')||q('body>nav'),screen=frame()
  if(bar){const br=bar.getBoundingClientRect();if(br.top<=2)screen.top=Math.max(0,br.bottom)}
  let rect=fit(screen,fit(r,b))
  for(let el=button.parentElement;el&&el!==document.body;el=el.parentElement){
   const st=getComputedStyle(el)
   if(st.visibility==='hidden'||+st.opacity<.2)return null
   if(/clip|scroll|hidden|auto/.test(st.overflow+st.overflowX))rect=fit(rect,el.getBoundingClientRect())
  }
  const w=rect.right-rect.left,h=rect.bottom-rect.top
  if(w<32||h<32||w*h<.12*b.width*b.height)return null
  if(!recheck&&!button.contains(document.elementFromPoint(rect.left+w/2,rect.top+h/2)))return null
  const st=getComputedStyle(img),parts=st.objectPosition.split(' ')
  const fraction=v=>v?.endsWith('%')?parseFloat(v)/100:.5
  return {r,rect,contain:st.objectFit==='contain',x:fraction(parts[0]),y:fraction(parts[1]),url:img.currentSrc||img.src}
 }
 const clipping=(r)=>[r.top,innerWidth-r.right,innerHeight-r.bottom,r.left].map(v=>Math.max(0,v))
 // Only the temporary, aria-hidden bitmap moves between coordinate spaces.
 // The real image remains in its final layout; native focus never leaves the dialog.
 function portal(dialog,bounds,toolbar){
  let job=null
  function finish(callback=true){
   if(!job)return
   const f=job;job=null
   f.tl.kill()
   for(const node of f.nodes)node.remove()
   for(const [el,o] of f.styles)el.style.opacity=o
   dialog.classList.remove('mt-flight')
   if(callback)f.done?.()
  }
  function fly(pic,source,out,done){
   finish(false)
   if(!motion()||!dialog.open||!pic?.naturalWidth){done?.();return}
   const target=pic.getBoundingClientRect()
   if(!target.width||!target.height){done?.();return}
   const crop=fit(bounds.getBoundingClientRect(),frame())
   const same=!source?.url||source.url===pic.currentSrc||source.url===pic.src
   const anchored=source&&(same||out)
   const z=anchored?(source.contain?Math.min:Math.max)(source.r.width/target.width,source.r.height/target.height):.977
   const thumb=anchored?{x:source.r.left+(source.r.width-target.width*z)*source.x,y:source.r.top+(source.r.height-target.height*z)*source.y,scale:z}:{x:target.x+target.width*(1-z)*.5,y:target.y+target.height*(1-z)*.5+9,scale:z}
   const full={x:target.x,y:target.y,scale:1}
   const d=(anchored?(out ? .26 : .39):(out ? .155 : .205))*(narrow() ? .85 : 1)
   const veil=dom('div','mt-veil'),mask=dom('div','mt-portal'),copy=new Image()
   veil.setAttribute('aria-hidden','true');mask.setAttribute('aria-hidden','true')
   copy.alt='';copy.src=pic.currentSrc||pic.src
   copy.style.width=target.width+'px';copy.style.height=target.height+'px'
   mask.append(copy)
   const bars=toolbar().filter(el=>el&&!el.hidden)
   const tl=gs.timeline({paused:true,defaults:{duration:d,ease:out?'power2.inOut':'power3.out'},onComplete:()=>finish(),onReverseComplete:()=>finish()})
   job={tl,done,out,nodes:[veil,mask],styles:[pic,...bars].map(el=>[el,el.style.opacity])}
   dialog.classList.add('mt-flight')
   dialog.append(veil,mask)
   pic.style.opacity=0
   const a=clipping(anchored?source.rect:crop),b=clipping(crop)
   tl.addLabel('transfer',0)
   tl.fromTo(veil,{opacity:out?1:0},{opacity:out?0:1,ease:out?'power1.in':'power1.out'},'transfer')
   if(bars.length)tl.fromTo(bars,{opacity:out?1:0},{opacity:out?0:1,duration:d*.46,ease:'power1.out'},out?0:d*.51)
   tl.fromTo(copy,out?full:thumb,out?thumb:full,'transfer')
   // Explicit numeric interpolation avoids CSS serialisation shortening inset()
   // from four edges to two, which would hold the crop until the final frame.
   const progress={t:out?1:0}
   const updateMask=()=>{mask.style.clipPath='inset('+a.map((v,i)=>(v+(b[i]-v)*progress.t).toFixed(2)+'px').join(' ')+')'}
   updateMask()
   tl.to(progress,{t:out?0:1,onUpdate:updateMask},'transfer')
   if(!anchored)tl.fromTo(mask,{opacity:out?1:0},{opacity:out?0:1},'transfer')
   else if(!same&&out)tl.to(mask,{opacity:0,duration:d*.41,ease:'power1.in'},d*.59)
   tl.play(0)
  }
  function dismiss(pic,source,done){
   if(job?.out||!motion()){finish(false);done();return}
   if(job&&!job.out){
    if(job.tl.progress()<.04){finish(false);done();return}
    job.done=done;job.out=true;job.tl.timeScale(1.45).reverse();return
   }
   fly(pic,source,true,done)
  }
  return {fly,dismiss,finish,get active(){return !!job}}
 }
 const viewer=q('#viewer')
 if(viewer)home(viewer)
 const archive=q('#zoomPanel')
 if(archive)reader(archive)
 function home(box){
  const light=q('.light',box),photo=q('.light img',box),pager=q('.pager',box),title=q('#viewerTitle'),credit=q('#credit')
  const prev=q('#prevArt'),next=q('#nextArt'),exit=q('#closeViewer')
  if(!light||!photo||!pager||!prev||!next||box.dataset.mtLightbox)return
  box.dataset.mtLightbox='true'
  const tools=dom('div','mt-scale'),message=dom('div','mt-load')
  tools.setAttribute('role','group');tools.setAttribute('aria-label','图片缩放')
  tools.innerHTML='<button type="button" data-less aria-label="缩小">'+keyIcon('M5 12h14')+'</button><button type="button" data-fit aria-label="还原整图">100%</button><button type="button" data-more aria-label="放大">'+keyIcon('M5 12h14M12 5v14')+'</button>'
  const less=q('[data-less]',tools),more=q('[data-more]',tools),reset=q('[data-fit]',tools)
  message.hidden=true;message.setAttribute('role','status')
  const text=dom('span'),retry=dom('button')
  retry.type='button';retry.textContent='重试';message.append(text,retry);box.append(tools,message)
  prev.setAttribute('aria-label','上一张');next.setAttribute('aria-label','下一张')
  prev.insertAdjacentHTML('afterbegin',keyIcon('m15 5-7 7 7 7'))
  next.insertAdjacentHTML('beforeend',keyIcon('m9 5 7 7-7 7'))
  title.setAttribute('aria-live','polite')
  photo.draggable=false;light.tabIndex=0;light.setAttribute('role','group')
  light.setAttribute('aria-label','点按缩放，拖动查看。方向键切图，放大后可平移，按 0 还原。')
  const flight=portal(box,light,()=>[q('.topline',box),tools,pager,credit])
  let session=null,pending=null,ready=false,closing=false,old=null,timer=0,loadId=0
  let W=0,H=0,w=0,h=0,scale=1,x=0,y=0,change=null,tween=null,fitToken=0
  const points=new Map()
  let press=null,pinch=null,moved=false
  const active=()=>session&&box.open&&!light.hidden
  const pad=n=>String(n).padStart(2,'0')
  const clearGhost=()=>{if(old){old.remove();old=null}}
  function stopChange(){
   if(change){change.kill();change=null}
   clearGhost()
   photo.style.removeProperty('opacity')
  }
  function stopView(){
   if(tween){tween.kill();tween=null}
  }
  function halt(){
   stopView()
   if(!closing){flight.finish(false);stopChange()}
  }
  function settleNow(){
   if(!session)return
   box.classList.remove('mt-loading')
   if(closing){flight.finish(false);closeNow();return}
   halt()
   if(ready)draw()
  }
  changed.add(settleNow)
  function pose(){
   x=clamp(x,-Math.max(0,(w*scale-W)*.5),Math.max(0,(w*scale-W)*.5))
   y=clamp(y,-Math.max(0,(h*scale-H)*.5),Math.max(0,(h*scale-H)*.5))
   return {x:(W-w*scale)/2+x,y:(H-h*scale)/2+y,scale}
  }
  function draw(animate=false){
   const a=pose()
   light.classList.toggle('zoom',scale>1.001)
   reset.textContent=Math.round(scale*100)+'%'
   reset.setAttribute('aria-label','当前缩放 '+reset.textContent+'，还原整图')
   less.disabled=scale<=1.001;more.disabled=scale>=5.999
   stopView()
   if(animate&&motion()){
    tween=gs.to(photo,{...a,duration:.265,ease:'power3.out',overwrite:'auto',onComplete:()=>{tween=null}})
   }else if(gs)gs.set(photo,a)
   else photo.style.transform='translate('+a.x+'px,'+a.y+'px) scale('+a.scale+')'
  }
  function zoom(z,u=0,v=0,animate=true){
   if(!active()||!ready||closing)return
   halt()
   z=clamp(z,1,6)
   x=u+(x-u)*z/scale;y=v+(y-v)*z/scale;scale=z
   draw(animate)
  }
  function fit(first=false){
   if(!active()||!ready)return
   const r=light.getBoundingClientRect()
   W=r.width;H=r.height
   const k=Math.min(W/photo.naturalWidth,H/photo.naturalHeight)
   w=k*photo.naturalWidth;h=k*photo.naturalHeight
   photo.style.width=w+'px';photo.style.height=h+'px'
   if(first){
    const btn=session.button
    x=0;y=0;scale=1
    if(btn.id==='uiPreview'||btn.classList.contains('hotspot')){
     const target=q('.target',btn)?.getBoundingClientRect(),base=btn.getBoundingClientRect()
     const u=target?(target.left+target.width/2-base.left)/base.width:.838
     const v=target?(target.top+target.height/2-base.top)/base.height:.36
     scale=clamp(Math.max(1250,innerWidth*1.5)/w,1.45,6)
     x=(.5-u)*w*scale;y=(.5-v)*h*scale
    }
   }
   light.scrollTop=light.scrollLeft=0
   draw()
  }
  function waitForImage(first,direction=1){
   const turn=++loadId,src=photo.src
   const began=performance.now()
   let done=false
   ready=false;clearTimeout(timer)
   message.hidden=true;tools.setAttribute('aria-busy','true')
   reset.textContent='100%';more.disabled=less.disabled=reset.disabled=true
   credit.textContent='点按缩放，拖动查看'
   light.classList.add('mt-waiting')
   light.setAttribute('aria-busy','true')
   const alive=()=>turn===loadId&&active()&&!closing&&src===photo.src
   function state(failed){
    if(!alive())return
    text.textContent=failed?'图片暂时无法显示':'正在载入图片…'
    retry.hidden=!failed;message.hidden=false
   }
   timer=setTimeout(()=>{box.classList.remove('mt-loading');state(false)},330)
   const commit=()=>{
    if(!alive()||done||!photo.complete)return
    done=true;clearTimeout(timer)
    photo.removeEventListener('load',commit);photo.removeEventListener('error',commit)
    light.removeAttribute('aria-busy');tools.removeAttribute('aria-busy')
    if(!photo.naturalWidth){
     clearGhost();box.classList.remove('mt-loading');state(true);return
    }
    message.hidden=true;ready=true;reset.disabled=false
    fit(true)
    light.classList.remove('mt-waiting')
    box.classList.remove('mt-loading')
    if(!motion()){stopChange();return}
    if(first){
     flight.fly(photo,performance.now()-began<170?session.source:null,false)
    }else{
     const offset=direction*Math.min(36,W*.055)
     change=gs.timeline({defaults:{duration:.24,ease:'power2.out'},onComplete:()=>{
      change=null;clearGhost();photo.style.removeProperty('opacity')
     }})
     if(old)change.to(old,{opacity:0,x:-offset*.45,duration:.18},0)
     const end=pose()
     change.fromTo(photo,{opacity:0,x:end.x+offset},{opacity:1,x:end.x},0)
    }
   }
   photo.addEventListener('load',commit);photo.addEventListener('error',commit)
   session.cancel=()=>{photo.removeEventListener('load',commit);photo.removeEventListener('error',commit);clearTimeout(timer)}
   if(photo.complete)queueMicrotask(commit)
  }
  retry.onclick=()=>{
   if(!active()||closing)return
   exit.focus({preventScroll:true})
   photo.src=photo.src
   waitForImage(false)
  }
  // Preserve the original journal's artwork IDs, order and wrapping. Social
  // spreads use the same buttons but draw their sources from the real rail.
  function nextPage(direction){
   if(!active()||closing||pager.hidden)return
   points.clear();pinch=press=null
   const s=session
   s.cancel?.()
   if(ready){
    halt();old=dom('div','mt-shadow')
    old.setAttribute('aria-hidden','true')
    const clone=dom('span')
    clone.style.cssText=photo.style.cssText
    clone.style.backgroundImage='url('+JSON.stringify(photo.currentSrc||photo.src)+')'
    old.append(clone);light.append(old)
   }
   if(s.art){
    if(direction<0)prev.onclick();else next.onclick()
   }else{
    s.i=(s.i+direction+s.pages.length)%s.pages.length
    const b=s.pages[s.i]
    title.textContent=photo.alt=b.dataset.alt
    photo.src=b.dataset.zoom
    q('span',pager).textContent=pad(s.i+1)+' / '+pad(s.pages.length)
   }
   light.classList.remove('zoom')
   waitForImage(false,direction)
  }
  function start(b,source){
   if(!box.open||light.hidden||!photo.getAttribute('src'))return
   if(session)cleanup(false)
   const rail=b.closest('.adRail,.prints42')
   const pages=rail?[...rail.querySelectorAll('button[data-zoom]')]:[]
   session={button:b,source,pages,i:pages.indexOf(b),art:b.hasAttribute('data-art')}
   closing=false
   box.classList.add('mt-photo')
   if(source&&motion())box.classList.add('mt-loading')
   if(pages.length>1){
    pager.hidden=false
    q('span',pager).textContent=pad(session.i+1)+' / '+pad(pages.length)
   }
   if(!box.contains(document.activeElement))exit.focus({preventScroll:true})
   waitForImage(true)
  }
  function cleanup(restore){
   const trigger=session?.button
   session?.cancel?.();session=null
   ++loadId;clearTimeout(timer);cancelAnimationFrame(fitToken)
   stopView();flight.finish(false);stopChange()
   ready=closing=false;press=pinch=pending=null;points.clear()
   box.classList.remove('mt-photo','mt-loading');light.classList.remove('mt-waiting','zoom')
   light.removeAttribute('aria-busy');tools.removeAttribute('aria-busy');message.hidden=true
   if(gs)gs.set(photo,{clearProps:'transform,opacity,width,height'})
   else photo.style.cssText=''
   if(restore&&trigger?.isConnected)trigger.focus({preventScroll:true})
  }
  function closeNow(){
   if(!session)return
   if(box.open)box.close()
   cleanup(true)
  }
  function leave(){
   if(!active())return
   if(closing){closeNow();return}
   closing=true;session.cancel?.()
   stopView()
   if(!ready||!motion()){closeNow();return}
   if(change)stopChange()
   const src=session.source&&snapshot(session.button,true)
   flight.dismiss(photo,src,closeNow)
  }
  // Capture the actual source rectangle before journal.js opens a native dialog.
  window.addEventListener('click',e=>{
   const b=e.target.closest?.('button[data-zoom],button[data-art],button[data-board],#uiPreview')
   if(!b||b.disabled||box.open)return
   pending={button:b,source:snapshot(b)}
  },true)
  window.addEventListener('click',e=>{
   if(!pending)return
   const {button,source}=pending;pending=null
   if(button.contains(e.target))start(button,source)
  })
  box.addEventListener('close',()=>{if(!box.open&&session)cleanup(true)})
  box.addEventListener('cancel',e=>{if(active()){e.preventDefault();leave()}})
  box.addEventListener('click',e=>{
   if(!active())return
   const b=e.target.closest('button')
   if(b===exit||b===prev||b===next){
    e.stopImmediatePropagation();e.preventDefault()
    if(b===exit)leave();else nextPage(b===prev?-1:1)
   }else if(e.target===photo||e.target===light){
    e.preventDefault();e.stopImmediatePropagation()
    if(moved){moved=false;return}
    if(e.target===light&&scale===1){leave();return}
    const [a,b]=coord(e)
    zoom(scale>1?1:2.35,a,b)
   }
  },true)
  more.onclick=()=>zoom(scale*1.6);less.onclick=()=>zoom(scale/1.6);reset.onclick=()=>zoom(1)
  window.addEventListener('keydown',e=>{
   if(!active()||e.ctrlKey||e.altKey||e.metaKey)return
   const k=e.key
   if(k==='Escape'){
    e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)leave();return
   }
   if(closing)return
   if(['+','='].includes(k))zoom(scale*1.6)
   else if(k==='-')zoom(scale/1.6)
   else if(k==='0')zoom(1)
   else if(k==='Enter'&&e.target===light)zoom(scale>1?1:2.35)
   else if(k.startsWith('Arrow')&&scale>1&&ready&&!e.shiftKey){
    halt()
    if(k==='ArrowLeft')x+=76
    if(k==='ArrowRight')x-=76
    if(k==='ArrowUp')y+=76
    if(k==='ArrowDown')y-=76
    draw()
   }else if(!pager.hidden&&(k==='ArrowLeft'||k==='ArrowRight'))nextPage(k==='ArrowLeft'?-1:1)
   else return
   e.stopImmediatePropagation();e.preventDefault()
  },true)
  function coord(e){
   const r=light.getBoundingClientRect()
   return [e.clientX-r.left-r.width*.5,e.clientY-r.top-r.height*.5]
  }
  function middle(){
   const [a,b]=points.values()
   return [(a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.max(3,Math.hypot(a[0]-b[0],a[1]-b[1]))]
  }
  light.addEventListener('wheel',e=>{
   if(!active()||!ready||closing||e.ctrlKey)return
   e.preventDefault()
   zoom(scale*Math.exp(-e.deltaY*(e.deltaMode===1 ? .04 : .002)),...coord(e),false)
  },{passive:false})
  light.addEventListener('pointerdown',e=>{
   if(!active()||!ready||closing||points.size>=2||e.button!==0)return
   halt()
   if(!points.size){press=coord(e);moved=false}
   e.target.setPointerCapture(e.pointerId);points.set(e.pointerId,coord(e))
   if(points.size===2){pinch=[...middle(),x,y,scale];moved=true}
  })
  light.addEventListener('pointermove',e=>{
   if(!points.has(e.pointerId)||!active()||!ready||closing)return
   const pos=coord(e),last=points.get(e.pointerId)
   if(Math.hypot(pos[0]-press[0],pos[1]-press[1])>5)moved=true
   points.set(e.pointerId,pos)
   if(pinch&&points.size===2){
    const [mx,my,d]=middle(),[u,v,b,a,c,z]=pinch
    scale=clamp(z*d/b,1,6);x=mx+(a-u)*scale/z;y=my+(c-v)*scale/z
    draw()
   }else if(scale>1&&moved){x+=pos[0]-last[0];y+=pos[1]-last[1];draw()}
  })
  function released(e){
   if(!points.has(e.pointerId))return
   const p=coord(e),du=p[0]-press[0],dv=p[1]-press[1]
   points.delete(e.pointerId)
   if(e.type==='pointerup'&&!points.size&&!pinch&&scale===1&&Math.abs(du)>48&&Math.abs(du)>Math.abs(dv)*1.4){
    moved=true;nextPage(du<0?1:-1)
   }
   if(!points.size)pinch=press=null
  }
  light.addEventListener('pointerup',released);light.addEventListener('pointercancel',released)
  function resize(){
   if(!active())return
   cancelAnimationFrame(fitToken)
   fitToken=requestAnimationFrame(()=>{if(!active())return;settleNow();fit()})
  }
  window.addEventListener('resize',resize)
  window.addEventListener('pagehide',()=>{if(active())closeNow()})
 }
 function reader(box){
  // Keep the archive's chapter focus, SVG charts, pinch and drag implementation.
  const stage=q('.stage',box),plane=q('.plane',box),close=q('#closeZoom')
  if(!stage||!plane||!close)return
  const journey=portal(box,stage,()=>[q('.tools',box),q('#zoomNote',box),q('.zoomTools',box)])
  let origin=null,source=null,pic=null,closing=false,serial=0,tween=null
  const stop=()=>{
   journey.finish(false)
   if(tween){tween.kill();tween=null;if(pic)pic.style.removeProperty('opacity')}
  }
  function finish(){
   stop();++serial;closing=false
   if(box.open)box.close()
  }
  function leave(){
   if(closing||!motion()||!pic?.naturalWidth){finish();return}
   closing=true
   if(tween)stop()
   const from=source&&snapshot(origin,true)
   journey.dismiss(pic,from,finish)
  }
  window.addEventListener('click',e=>{
   const b=e.target.closest?.('button.enlarge')
   if(!box.open&&b){origin=b;source=snapshot(b)}
  },true)
  box.addEventListener('mt-archive-zoom',e=>{
   stop()
   const {trigger,view}=e.detail,id=++serial
   const initial=!pic
   pic=view
   if(initial&&origin!==trigger){origin=trigger;source=null}
   if(!motion()||closing)return
   const ready=()=>{
    if(id!==serial||!box.open||!motion()||closing)return
    if(initial&&view.naturalWidth)journey.fly(view,source,false)
    else tween=gs.fromTo(view,{opacity:.38},{opacity:1,duration:.16,ease:'power1.out',onComplete:()=>{
     view.style.removeProperty('opacity');tween=null
    }})
   }
   if(view.tagName==='IMG'&&!view.complete)view.addEventListener('load',ready,{once:true})
   else ready()
  })
  window.addEventListener('keydown',e=>{
   if(!box.open)return
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)leave()}
   else if(closing){e.preventDefault();e.stopImmediatePropagation()}
   else stop()
  },true)
  box.addEventListener('click',e=>{
   if(e.target.closest('button')===close||closing){
    e.stopImmediatePropagation();e.preventDefault()
    if(!closing||e.target.closest('button')===close)leave()
   }else stop()
  },true)
  for(const type of ['pointerdown','wheel'])stage.addEventListener(type,()=>{if(!closing)stop()},{passive:true})
  box.addEventListener('cancel',e=>{e.preventDefault();leave()})
  box.addEventListener('close',()=>{
   if(box.open)return
   stop();origin=source=pic=null;closing=false;++serial
  })
  const settleReader=()=>{if(!box.open)return;if(closing)finish();else stop()}
  changed.add(settleReader);window.addEventListener('resize',settleReader)
 }
})()
