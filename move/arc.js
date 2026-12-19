/* The studio is a second use of the V4 three-dimensional camera take.
   Mesh and metal have a common optical centre. Only the layer above the
   original four stills is scroll-linked. Manual selection has priority. */
;(()=>{
 const $=s=>document.querySelector(s),rail=$('.castRail'),block=$('#sculpture'),stage=$('.shape')
 const button=$('#modelView'),tabs=$('.casting .stageTabs'),follow=$('#scrollStudy')
 const choices=[...tabs.querySelectorAll('[data-study]')]
 const layer=$('.exposure'),canvas=layer.querySelector('canvas'),ctx=canvas.getContext('2d')
 const cut=$('.castCut'),metal=$('.castMetal'),seam=$('.seam')
 const meter=$('.castMeter'),tracks=window.PREVIS?.path2d[1],bead=$('.arcReadout .head')
 const tags=[...meter.querySelectorAll('.states span')],bar=meter.querySelector('i'),angle=$('#azimuth')
 const proximity=window.IntersectionObserver, original='optics/hero.webp',control=['造型初稿','截面网格','展厅布光','柔光棚']
 const arcRoot=new URL('.',document.currentScript.src),compact=()=>innerWidth<850||navigator.deviceMemory<=3
 let pending,sequence,broken=false,manual=false
 tabs.addEventListener('click',e=>{if(!block.classList.contains('live')&&e.target.closest('[data-study]'))manual=true})
 const clamp=x=>Math.max(0,Math.min(1,x)),inter=(x,a,b)=>clamp((x-a)/(b-a)),ease=t=>t*t*(3-2*t)
 const onMotion=()=>window.mtEnabled!==false&&!matchMedia('(prefers-reduced-motion:reduce)').matches
 if(!tracks||!ctx||!window.ScrollTrigger||!window.gsap)return
 $('.arcReadout .way').setAttribute('d','M'+tracks.map(p=>p.join(' ')).join('L'))
 $('.arcReadout .marks').setAttribute('d',[24,48,72,96].map(k=>{
  const [x,y]=tracks[k],dx=tracks[k+1][0]-tracks[k-1][0],dy=tracks[k+1][1]-tracks[k-1][1],s=4.4/Math.hypot(dx,dy)
  return 'M'+(x-dy*s)+' '+(y+dx*s)+'L'+(x+dy*s)+' '+(y-dx*s)
 }).join(' '))
 function getTake(){
  if(pending)return pending
  pending=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src=new URL(compact()?'arc-compact.js':'arc-large.js',arcRoot).href
   script.async=true;script.fetchPriority='low'
   script.onload=()=>{
    const data=window.mtArcFrames
    delete window.mtArcFrames
    if(!data||data.frames?.length!==72){reject();return}
    sequence=data
    canvas.width=data.width;canvas.height=data.height
    resolve(data)
   }
   script.onerror=()=>reject()
   document.head.append(script)
  })
  return pending
 }
 function preload(url){
  const img=new Image();img.decoding='async';img.src=url
  return img.decode?img.decode():new Promise((ok,no)=>{img.onload=ok;img.onerror=no})
 }
 function mounted(){
  if(!onMotion()||broken||navigator.connection?.saveData)return
  const cache=new Map(),loading=new Set(),fails=new Set()
  const max=compact()?8:14
  let enabled=true,active=false,visible=false,near=false,started=false,painted=-1,wanted=0,direction=1
  let pct=0,wipe=-1,step=-1,zoomKey='',cleanup=0
  function finalSource(){
   button.dataset.zoom=original
   button.dataset.alt='柔光棚 · 银雕定稿'
   angle.textContent='0°';bead.setAttribute('cx',tracks[0][0]);bead.setAttribute('cy',tracks[0][1])
   zoomKey=''
  }
  function zoom(){
   if(!enabled||manual||!active)return
   const key=wipe<.5?'mesh':painted>0?String(painted):'front'
   if(key===zoomKey)return
   zoomKey=key
   button.dataset.zoom=key==='mesh'?'optics/mesh.webp':key==='front'?original:'data:image/webp;base64,'+sequence.frames[painted]
   button.dataset.alt=key==='mesh'?'银雕网格 · 扭转截面':'向左弧移 · '+angle.textContent+'　/　本地三维预演'
  }
  function display(n){
   if(!active||manual||!enabled||!cache.has(n)||n===painted)return
   ctx.drawImage(cache.get(n),0,0)
   painted=n
   const t=n/71,u=.18*t+.82*ease(t)
   const [x,y]=tracks[Math.round(119*t)]
   bead.setAttribute('cx',x);bead.setAttribute('cy',y)
   angle.textContent=Math.round(u*75)+'°'
   canvas.dataset.frame=String(n)
   zoom()
  }
  function pump(){
   if(!enabled||!active||manual||!sequence||!near||document.hidden)return
   const offsets=visible?[0,1,-1,2,3,4]:[0]
   for(const offset of offsets){
    if(loading.size>=3)break
    let n=wanted+offset*direction
    if(n<0||n>71||cache.has(n)||loading.has(n)||fails.has(n))continue
    loading.add(n)
    const img=new Image()
    img.decoding='async';img.src='data:image/webp;base64,'+sequence.frames[n]
    img.decode().then(()=>{
     if(!enabled||!near||manual)return
     cache.set(n,img)
     if(cache.size>max){
      let far=0,key
      for(const k of cache.keys())if(![0,1,-1,2,3,4].includes((k-wanted)*direction)&&Math.abs(k-wanted)>far){key=k;far=Math.abs(k-wanted)}
      cache.delete(key)
     }
     if(wanted===n||painted<0||Math.abs(n-wanted)<Math.abs(painted-wanted))display(n)
    }).catch(()=>{fails.add(n);if(fails.size>3)fallback()}).finally(()=>{loading.delete(n);pump()})
   }
  }
  function render(){
   if(!enabled||manual||!active)return
   const w=ease(inter(pct,.045,.325))
   if(wipe!==w){
    wipe=w
    const x=(w-1)*100
    cut.style.transform='translate3d('+x+'%,0,0)'
    metal.style.transform='translate3d('+(-x)+'%,0,0)'
    seam.style.transform='translate3d('+x+'%,0,0)'
    seam.style.opacity=w>0&&w<1?'1':'0'
   }
   const state=pct<.2?0:pct<.397?1:2
   if(step!==state){
    step=state
    tags.forEach((t,i)=>t.classList.toggle('on',state===i))
    layer.dataset.phase=['mesh','silver','arc'][state]
   }
   bar.style.transform='scaleX('+pct+')'
   const n=Math.round(inter(pct,.385,.956)*71)
   if(n!==wanted){direction=n>wanted?1:-1;wanted=n}
   if(cache.has(n))display(n)
   zoom();pump()
  }
  // Keep the selected tab under the pointer when dropping the sticky travel.
  let pinnedDistance=0
  function handoff(index){
   const wasPinned=!manual&&getComputedStyle(stage).position==='sticky'
   const at=wasPinned?tabs.getBoundingClientRect().top:0
   if(wasPinned)pinnedDistance=Math.max(0,stage.getBoundingClientRect().top-rail.getBoundingClientRect().top)
   manual=true;layer.hidden=true;block.classList.add('manual')
   follow.setAttribute('aria-pressed','false');meter.dataset.state=control[index]
   button.setAttribute('aria-label','放大查看'+control[index])
   cache.clear();painted=-1;zoomKey=''
   if(wasPinned)scrollBy({top:tabs.getBoundingClientRect().top-at,behavior:'instant'})
  }
  function resume(){
   const wasManual=manual
   manual=false;block.classList.remove('manual')
   choices.forEach(c=>c.setAttribute('aria-pressed','false'))
   follow.setAttribute('aria-pressed','true')
   button.setAttribute('aria-label','放大查看银雕当前角度')
   const base=button.firstElementChild
   if(base.getAttribute('src')!==original)base.src=original
   base.alt='银雕从网格到银面，摄影机向左弧移'
   layer.hidden=!active
   if(wasManual){
    if(pinnedDistance&&getComputedStyle(stage).position==='sticky'){
     const top=parseFloat(getComputedStyle(stage).top)
     if(Math.abs(rail.getBoundingClientRect().top-top)<3)
      scrollBy({top:Math.min(pinnedDistance,rail.offsetHeight-stage.offsetHeight),behavior:'instant'})
    }
    pinnedDistance=0;ScrollTrigger.refresh()
   }
   if(active){render();if(painted<0&&cache.has(wanted))display(wanted)}
   else if(near)load()
  }
  function choose(ev){
   const chip=ev.target.closest('[data-study]')
   if(chip)handoff(+chip.dataset.study)
  }
  function fallback(){
   broken=true
   if(enabled){teardown();ScrollTrigger.refresh(true)}
  }
  function load(){
   if(!enabled||started||manual||!near)return
   started=true
   Promise.all([getTake(),preload('optics/mesh.webp'),preload(original)]).then(()=>{
    if(!enabled)return
    layer.querySelector('.castWire').style.backgroundImage='url("optics/mesh.webp")'
    metal.style.backgroundImage='url("optics/hero.webp")'
    active=true
    if(manual)return
    layer.hidden=false
    render()
   }).catch(fallback)
  }
  function updateNear(inside){
   near=inside
   if(inside){clearTimeout(cleanup);load();pump()}
   else{
    clearTimeout(cleanup)
    cleanup=setTimeout(()=>{if(!near){cache.clear();wanted=painted>=0?painted:wanted}},1100)
   }
  }
  function visibleAgain(){
   if(!document.hidden&&near){render();pump()}
  }
  block.classList.add('live')
  follow.hidden=false;meter.hidden=false
  follow.addEventListener('click',resume)
  tabs.addEventListener('click',choose,true)
  if(manual)handoff(Math.max(0,choices.findIndex(c=>c.getAttribute('aria-pressed')==='true')))
  else resume()
  // For short screens we keep the original document flow; no pinning.
  function fit(){
   const tooTall=stage.offsetHeight+parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'))>innerHeight*.95
   block.classList.toggle('short',tooTall)
  }
  fit()
  const pad=()=>Math.max(0,parseFloat(getComputedStyle(stage).top)||0)
  function begin(){
   const r=stage.getBoundingClientRect(),v=rail.getBoundingClientRect()
   const mid=button.getBoundingClientRect().top-r.top+button.offsetHeight*.5
   return Math.max(0,v.top+scrollY+mid-innerHeight*.92)
  }
  function end(){
   const r=rail.getBoundingClientRect(),p=r.top+scrollY,travel=r.height-stage.offsetHeight
   const leave=travel>2?p-pad()+travel+Math.min(65,innerHeight*.078):p+button.getBoundingClientRect().top-stage.getBoundingClientRect().top+button.offsetHeight*.5-innerHeight*.20
   return Math.max(begin()+180,leave)
  }
  const watch=ScrollTrigger.create({id:'silver-study',trigger:rail,start:begin,end:end,refreshPriority:4,
   onUpdate:self=>{pct=self.progress;render()},onRefresh:self=>{pct=self.progress;render()}})
  pct=watch.progress
  const onRefresh=()=>fit()
  ScrollTrigger.addEventListener('refreshInit',onRefresh)
  const entry=proximity&&new IntersectionObserver(([e])=>{
   if(!enabled)return
   visible=e.isIntersecting
   if(visible){updateNear(true);render()}
  },{threshold:0})
  const approach=proximity&&new IntersectionObserver(([e])=>{
   if(!enabled)return
   if(!e.isIntersecting)updateNear(false)
   else if(e.boundingClientRect.bottom>0)updateNear(true)
  },{rootMargin:'0px 0px 520px 0px'})
  if(entry){entry.observe(rail);approach.observe(rail)}else{visible=true;updateNear(true)}
  document.addEventListener('visibilitychange',visibleAgain)
  function teardown(){
   if(!enabled)return
   enabled=false;near=false;active=false
   if(entry){entry.disconnect();approach.disconnect()}
   watch.kill();ScrollTrigger.removeEventListener('refreshInit',onRefresh)
   document.removeEventListener('visibilitychange',visibleAgain)
   follow.removeEventListener('click',resume);tabs.removeEventListener('click',choose,true)
   clearTimeout(cleanup);cache.clear()
   block.classList.remove('live','manual','short')
   follow.hidden=true;layer.hidden=true;meter.hidden=true;button.removeAttribute('aria-label')
   if(!manual){
    choices.forEach((c,i)=>c.setAttribute('aria-pressed',String(i===3)))
    finalSource();button.firstElementChild.alt='柔光棚里的银雕定稿'
   }
  }
  return teardown
 }
 window.mtSilver={mount:mounted}
})()
