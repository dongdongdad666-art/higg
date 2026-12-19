// Move the Frame / 4.1. Camera glyphs use the same 120-frame source as the film study.
;(()=>{
 function staticMode(){
  if(window.mtEnabled===false||matchMedia('(prefers-reduced-motion:reduce)').matches)return true
  try{return sessionStorage.getItem('mt-static')==='1'}catch{return false}
 }
 function reflect(){document.documentElement.dataset.motion=staticMode()?'off':'on'}
 reflect();addEventListener('pageshow',reflect);matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',reflect)
 addEventListener('mt-motion',e=>{if(!e.detail.enabled)document.querySelectorAll('.hf-glyph').forEach(icon=>icon.stopRoute?.())})
 const home=new URL('.',document.currentScript.src)
 const paths=window.PREVIS?.path2d||[[[13,47],[13.7,46.7],[14.9,46.1],[16.5,45.4],[18.4,44.5],[20.7,43.4],[23.3,42.2],[26.2,40.9],[29.3,39.4],[32.7,37.9],[36.2,36.2],[39.9,34.5],[43.7,32.8],[47.6,30.9],[51.5,29.1],[55.5,27.3],[59.5,25.4],[63.4,23.6],[67.3,21.8],[71.1,20],[74.7,18.4],[78.2,16.7],[81.5,15.2],[84.5,13.8],[87.4,12.5],[89.9,11.3],[92.1,10.3],[93.9,9.4],[95.4,8.7],[96.5,8.2],[97,8]],[[102,46],[100.9,46],[99.1,46],[96.7,45.9],[93.8,45.8],[90.3,45.6],[86.4,45.3],[82.1,44.9],[77.5,44.3],[72.6,43.5],[67.6,42.6],[62.4,41.5],[57.2,40.1],[52.1,38.5],[47,36.8],[42.2,34.9],[37.5,32.8],[33.2,30.6],[29.2,28.3],[25.5,25.9],[22.2,23.5],[19.3,21.1],[16.8,18.8],[14.6,16.6],[12.8,14.5],[11.4,12.5],[10.2,10.8],[9.3,9.4],[8.6,8.2],[8.2,7.4],[8,7]],[[55,48],[55,47.6],[55,47.1],[55,46.3],[55,45.3],[55,44.2],[55,43],[55,41.6],[55,40],[55,38.4],[55,36.7],[55,34.9],[55,33],[55,31.1],[55,29.2],[55,27.3],[55,25.3],[55,23.4],[55,21.5],[55,19.7],[55,17.9],[55,16.2],[55,14.6],[55,13.1],[55,11.7],[55,10.5],[55,9.4],[55,8.5],[55,7.8],[55,7.2],[55,7]]]
 const arrow='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M21 12H3m8-8-8 8 8 8"/></svg>'
 const video='<svg viewBox="0 0 16 18" aria-hidden="true" fill="currentColor"><path d="M1 1 15 9 1 17Z" fill="currentColor" stroke="none"/></svg>'
 const groups={social:['campaign/xhs-04','campaign/xhs-06','campaign/xhs-01'],revision:['system/after','system/before'],archive:['artwork/06-Poster','artwork/05-Poster','artwork/04-Poster'],teasers:['campaign/crane-up','campaign/arc-left','campaign/dolly-in']}
 function elt(c){const s=document.createElement('span');s.className=c;s.setAttribute('aria-hidden','true');return s}
 function draw(icon,idx){
  let pts=paths[idx]||paths[1],n=pts.length-1
  let d='M'+pts.map(p=>p.join(' ')).join('L'),ticks=''
  for (let i=1;i<=4;i++){
   let p=Math.round(i*n/5),[x,y]=pts[p],dx=pts[p+1][0]-pts[p-1][0],dy=pts[p+1][1]-pts[p-1][1],k=4.7/Math.hypot(dx,dy)
   ticks+='M'+(x-dy*k).toFixed(1)+' '+(y+dx*k).toFixed(1)+'L'+(x+dy*k).toFixed(1)+' '+(y-dx*k).toFixed(1)
  }
  icon.innerHTML='<svg viewBox="0 0 110 55" fill="none" stroke="currentColor" stroke-width="2.25"><path d="'+d+'"/><path d="'+ticks+'" stroke-width="1.65"/><circle cx="'+pts[0][0]+'" cy="'+pts[0][1]+'" r="5.2" class="hf-start"/><circle class="hf-stop" r="6.7" stroke="none" cx="'+pts[n][0]+'" cy="'+pts[n][1]+'"/></svg>'
  const point=icon.querySelector('.hf-stop')
  let id=0
  const move=(i)=>{point.setAttribute('cx',pts[i][0]);point.setAttribute('cy',pts[i][1])}
  icon.animateRoute=()=>{
   cancelAnimationFrame(id)
   if(staticMode()){move(n);return}
   const start=performance.now()
   function next(t){const f=Math.min(1,Math.max(0,(t-start)/480)),a=f*f*(3-2*f)
    move(Math.round(n*a));if(f<1&&icon.isConnected)id=requestAnimationFrame(next)
   }
   id=requestAnimationFrame(next)
  }
  icon.stopRoute=()=>{cancelAnimationFrame(id);move(n)}
 }
 function enhance(btn){
  const kind=btn.dataset.hf
  if(btn.querySelector(':scope > .hf-glyph'))return
  const icon=elt('hf-glyph')
  if(kind==='frame'){icon.innerHTML='<i></i><i></i><i></i><i></i>'}
  else if(kind==='stack'){
   let names=groups[btn.dataset.samples]||groups.social
   for (const name of names){
    const img=new Image();img.alt='';img.loading='lazy';img.decoding='async';img.src=new URL(name+'.webp',home).href;icon.append(img)
   }
  }else if(kind==='path'){
   draw(icon,+btn.dataset.shotId)
   if(!btn.dataset.hfBound){
    const play=()=>btn.querySelector('.hf-glyph')?.animateRoute?.(),stop=()=>btn.querySelector('.hf-glyph')?.stopRoute?.()
    btn.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')play()})
    btn.addEventListener('pointerleave',stop)
    btn.addEventListener('focus',()=>{if(btn.matches(':focus-visible'))play()})
    btn.addEventListener('blur',stop)
    btn.dataset.hfBound='true'
   }
  }else if(kind==='back')icon.innerHTML=arrow
  else if(kind==='video')icon.innerHTML=video
  else return
  if(btn.dataset.note&&!btn.querySelector('.hf-label')){
   const label=document.createElement('span');label.className='hf-label'
   const name=document.createElement('strong'),sub=document.createElement('small')
   name.append(...btn.childNodes);sub.textContent=btn.dataset.note;label.append(name,sub);btn.append(label)
  }
  btn.prepend(icon)
 }
 function scan(el){
  if(el.nodeType!==1)return
  if(el.matches('[data-hf]'))enhance(el)
  el.querySelectorAll('[data-hf]').forEach(enhance)
 }
 scan(document.body)
 // Also covers the case reader and text replaced when the selected camera changes.
 new MutationObserver(events=>{
  for(const ev of events){
   const el=ev.target
   if(ev.type==='attributes'){
    const icon=el.querySelector(':scope > .hf-glyph')
    if(el.dataset.hf==='path'&&icon){icon.stopRoute?.();draw(icon,+el.dataset.shotId)}
    continue
   }
   if(el.matches?.('[data-hf]'))enhance(el)
   for(const a of ev.addedNodes)if(a.nodeType===1&&!a.classList?.contains('hf-glyph'))scan(a)
  }
 }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-shot-id']})
})()
