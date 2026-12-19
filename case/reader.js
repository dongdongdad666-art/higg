// Anchor navigation stays at the same chapter across a change of orientation.
;(()=>{
 const $=q=>document.querySelector(q), chapters=[...document.querySelectorAll('main > section')], jump=$('nav select')
 const prev=$('#prev'),next=$('#next'),marker=$('.progress i'),bar=$('nav')
 const film=$('#filmPanel'),player=$('#filmPanel video'),zoom=$('#zoomPanel'),stage=$('.stage'),plane=$('.plane')
 const clamp=(t,lo,hi)=>Math.min(hi,Math.max(lo,t))
 let selected=0,queued=false
 const fmt=n=>String(n).padStart(2,'0')
 const badge=$('.chapterNo'),status=$('#chapterStatus')
 const announce=()=>status.textContent=`第 ${selected+1} 章，${chapters[selected].dataset.title}`
 chapters.forEach((s,i)=>jump.add(new Option(String(i+1).padStart(2,'0')+' '+s.dataset.title,i)))
 function update(){
  queued=false
  const top=bar.offsetHeight+Math.min(85,innerHeight*.12)
  selected=0
  chapters.forEach((section,i)=>{if(section.getBoundingClientRect().top<=top)selected=i})
  if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2)selected=chapters.length-1
  if(Number(jump.value)!==selected)jump.value=selected
  badge.textContent=fmt(selected+1)+' / '+fmt(chapters.length)
  const focus=document.activeElement
  prev.disabled=selected===0;next.disabled=selected===chapters.length-1
  if((focus===prev&&prev.disabled)||(focus===next&&next.disabled))jump.focus({preventScroll:true})
  marker.style.transform='scaleX('+((selected+1)/chapters.length)+')'
 }
 function watch(){if(!queued)requestAnimationFrame(update);queued=true}
 function show(i,push=true,focus=false){
  const s=chapters[clamp(i,0,chapters.length-1)];if(!s)return
  if(push&&location.hash!=='#'+s.id)history.pushState(null,'','#'+s.id)
  s.scrollIntoView({block:'start',behavior:'instant'})
  update()
  if(focus)s.focus({preventScroll:true})
  if(push)announce()
 }
 function jumpHash(){
  if(/^#p([1-9]|1\d|2[01])$/.test(location.hash))show(Number(location.hash.slice(2))-1,false)
  else update()
 }
 document.querySelectorAll('a[href^="#p"]').forEach(a=>a.addEventListener('click',e=>{
  if(e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  e.preventDefault();show(Number(a.hash.slice(2))-1,true,true)
 }))
 prev.onclick=()=>show(selected-1)
 next.onclick=()=>show(selected+1)
 jump.onchange=()=>show(Number(jump.value))
 addEventListener('keydown',e=>{
  if($('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('select,input,textarea,video'))return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(selected+(e.key==='ArrowLeft'?-1:1),true,!bar.contains(e.target))}
 })
 addEventListener('scroll',watch,{passive:true});addEventListener('resize',watch)
 addEventListener('hashchange',jumpHash)
 if('onorientationchange' in window)addEventListener('orientationchange',()=>{let restore=selected;setTimeout(()=>{if(!$('dialog[open]'))show(restore,false)},250)})
 jumpHash()
 const names={'film-30':'展厅版 · 30 秒','social-12':'竖版 · 12 秒','01-guide':'推近 · 6 秒静音演示','02-guide':'向左弧移 · 6 秒静音演示','03-guide':'升起 · 6 秒静音演示','motion-type-09':'动态字标 · 9 秒','sound-cut-24':'拟音对照 · 24 秒'}
 let filmButton,zoomButton
 const error=$('#filmError')
 function loadFilm(){
  error.hidden=true
  playClip(player,'../media/'+filmButton.dataset.play+'.mp4')
 }
 player.addEventListener('error',()=>{if(film.open&&player.hasAttribute('src'))error.hidden=false})
 $('#retryFilm').onclick=loadFilm
 document.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{
  filmButton=b
  const id=b.dataset.play
  $('#filmName').textContent=names[id];film.showModal();loadFilm()
 })
 $('#close').onclick=()=>film.close()
 film.onclose=()=>{
  if(film.open)return
  player.pause();player.removeAttribute('src');player.load()
  filmButton?.focus({preventScroll:true});filmButton=null
 }
 film.onclick=e=>{
  if(e.target!==film)return
  const r=film.getBoundingClientRect()
  if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)film.close()
 }
 const minus=$('#out'),plus=$('#in'),fit=$('#fit'),level=$('#level')
 const pts=new Map(),imageNav=$('.zoomNav'),priorImage=$('#prevImage'),laterImage=$('#nextImage')
 let group=[],index=0
 $('#zoomPanel .tools').insertBefore(imageNav,$('#closeZoom'))
 const moveImage=by=>{if(group.length>1)mount(group[(index+by+group.length)%group.length])}
 priorImage.onclick=()=>moveImage(-1);laterImage.onclick=()=>moveImage(1)
 let scale=1,x=0,y=0,fw=0,fh=0,ratio=1,lastTap=0,drag=false,start=null,tapY=0,tapX=0
 function draw(){
  const ex=Math.max(0,(fw*scale-stage.clientWidth)/2),ey=Math.max(0,(fh*scale-stage.clientHeight)/2)
  x=clamp(x,-ex,ex);y=clamp(y,-ey,ey)
  plane.style.transform='translate('+((stage.clientWidth-fw*scale)/2+x)+'px,'+((stage.clientHeight-fh*scale)/2+y)+'px) scale('+scale+')'
  level.textContent=Math.round(scale*100)+'%'
  plus.disabled=scale>=6;minus.disabled=scale<=1
  stage.classList.toggle('panned',scale>1)
 }
 function resize(){
  if(!zoom.open)return
  fw=Math.min(stage.clientWidth,stage.clientHeight*ratio);fh=fw/ratio
  plane.style.width=fw+'px';plane.style.height=fh+'px';draw()
 }
 const coords=e=>{const r=stage.getBoundingClientRect();return[e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]}
 function zoomAt(value,a=0,b=0){
  value=clamp(value,1,6)
  x=a+(x-a)*value/scale;y=b+(y-b)*value/scale;scale=value;draw()
 }
 function reset(){scale=1;x=y=0;draw()}
 function toggle(e){if(scale>1)reset();else zoomAt(2.7,...coords(e))}
 function mount(trigger){
  if(!zoom.open){
   zoomButton=trigger
   group=[...trigger.closest('.chapter').querySelectorAll('.enlarge')].filter(b=>b.getClientRects().length)
  }
  index=group.indexOf(trigger)
  imageNav.hidden=group.length<2
  $('#imageCount').textContent=fmt(index+1)+' / '+fmt(group.length)
  const pic=trigger.querySelector('img,svg'),view=pic.cloneNode(true)
  if(pic.tagName==='IMG'){view.loading='eager';view.decoding='auto'}
  plane.replaceChildren(view)
  $('#caption').textContent=trigger.dataset.label
  const hint=$('#zoomNote')
  hint.textContent=(group.length>1?'左右切图 · ':'')+'双击放大 · 拖动查看'
  stage.setAttribute('aria-label',hint.textContent+'，可用加减号缩放，方向键平移')
  if(trigger.classList.contains('chart'))hint.replaceChildren(document.querySelector('#p15 .legend').cloneNode(true))
  else if(trigger.classList.contains('levelGraph'))hint.textContent='亮线为剪辑落点 · 每格一帧 · −60 至 −20 dBFS'
  scale=1;x=y=0;drag=false;start=null;lastTap=0;pts.clear()
  if(pic.tagName==='IMG'){
   const measure=()=>{if(!plane.contains(view))return;ratio=view.naturalWidth/(view.naturalHeight||1)||1;resize()}
   view.onload=measure
   ratio=pic.naturalWidth/(pic.naturalHeight||1)||1
  }else ratio=pic.viewBox.baseVal.width/pic.viewBox.baseVal.height
  if(!zoom.open)zoom.showModal()
  resize()
  zoom.dispatchEvent(new CustomEvent('mt-archive-zoom',{detail:{trigger,view}}))
 }
 document.querySelectorAll('.enlarge').forEach(t=>t.addEventListener('click',()=>mount(t)))
 $('#closeZoom').onclick=()=>zoom.close()
 zoom.onclose=()=>{
  if(zoom.open)return
  pts.clear();plane.replaceChildren()
  zoomButton?.focus({preventScroll:true});zoomButton=null
 }
 plus.onclick=()=>zoomAt(scale*1.6);minus.onclick=()=>zoomAt(scale/1.6);fit.onclick=reset
 addEventListener('resize',resize)
 stage.addEventListener('wheel',e=>{e.preventDefault();zoomAt(scale*Math.exp(-e.deltaY*.002),...coords(e))},{passive:false})
 const middle=()=>{let [a,b]=pts.values();return[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(2,Math.hypot(a[0]-b[0],a[1]-b[1]))]}
 stage.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  if(pts.size>=2)return
  stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,coords(e))
  drag=pts.size>1;start=coords(e)
  if(pts.size===2)start=[...middle(),x,y,scale]
 })
 stage.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return
  const [a,b]=coords(e),[u,v]=pts.get(e.pointerId);pts.set(e.pointerId,[a,b])
  if(pts.size>=2&&start?.length===6){
   const [mx,my,d]=middle(),[ox,oy,old,px,py,initial]=start
   scale=clamp(initial*d/old,1,6);x=mx+(px-ox)*scale/initial;y=my+(py-oy)*scale/initial;drag=true
  }else{
   if(start&&Math.hypot(start[0]-a,start[1]-b)>5)drag=true
   if(scale>1){x+=a-u;y+=b-v}
  }
  draw()
 })
 function release(e){
  if(!pts.has(e.pointerId))return
  const dx=start?coords(e)[0]-start[0]:0,dy=start?coords(e)[1]-start[1]:0
  pts.delete(e.pointerId)
  if(e.type==='pointerup'&&e.pointerType==='touch'&&scale===1&&group.length>1&&
     !pts.size&&start?.length===2&&Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6){
   moveImage(dx<0?1:-1);return
  }
  if(!drag&&e.type==='pointerup'&&!pts.size){
   const time=performance.now()
   if(lastTap&&time-lastTap<360&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<36){toggle(e);lastTap=0}
   else{lastTap=time;tapX=e.clientX;tapY=e.clientY}
  }
  if(pts.size===1){start=pts.values().next().value;drag=true}
 }
 stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release)
 zoom.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(scale===1&&group.length>1&&['ArrowLeft','ArrowRight'].includes(e.key))moveImage(e.key==='ArrowRight'?1:-1)
  else if(e.key==='+'||e.key==='=')zoomAt(scale*1.6)
  else if(e.key==='-')zoomAt(scale/1.6)
  else if(e.key==='0')reset()
  else if(e.key.startsWith('Arrow')){
   if(e.key==='ArrowLeft')x+=60
   if(e.key==='ArrowRight')x-=60
   if(e.key==='ArrowUp')y+=60
   if(e.key==='ArrowDown')y-=60
   draw()
  }else return
  e.preventDefault()
 })
 addEventListener('pagehide',()=>{if(film.open)film.close();if(zoom.open)zoom.close()})
})()
