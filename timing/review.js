// A single stream per viewport keeps the two takes frame-accurate while seeking.
;(()=>{
 const $=sel=>document.querySelector(sel),v=$('video'),seek=$('#seek'),play=$('#play'),speed=$('#speed'),stamp=$('#stamp')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'),compact=matchMedia('(max-width:930px) and (orientation:portrait)')
 const buttons=[...document.querySelectorAll('[data-size]')]
 let generation=0,rate=1,raf,loading=false,custom=false,waiting=false
 const end=3.6
 const clock=t=>{
  const pct=Math.min(t/end,1)
  stamp.textContent=t.toFixed(2)+' s'
  seek.value=Math.round(t*30)
  seek.style.setProperty('--fill',pct*100+'%')
  seek.setAttribute('aria-valuetext',t.toFixed(2)+' 秒，共 3.60 秒')
 }
 function paint(){
  cancelAnimationFrame(raf)
  clock(v.currentTime)
  if(!v.paused&&!v.ended)raf=requestAnimationFrame(paint)
 }
 function sync(){
  if(v.ended)play.dataset.state='ended'
  else if(v.paused)delete play.dataset.state
  else play.dataset.state='playing'
  play.title=v.ended?'重播':v.paused?'播放':'暂停'
  play.setAttribute('aria-label',play.title)
  paint()
 }
 function start(){
  if(loading||!v.getAttribute('src'))return
  v.playbackRate=rate
  v.play().catch(()=>sync())
 }
 function toggle(){v.paused?start():v.pause()}
 function replay(){
  if(loading)return
  v.currentTime=0;start()
 }
 async function load(layout){
  const ticket=++generation
  waiting=false;loading=true;v.pause();v.removeAttribute('src');v.load()
  document.body.dataset.layout=layout
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===layout)))
  $('#error').hidden=true
  play.disabled=seek.disabled=$('#replay').disabled=true
  v.poster=layout+'.jpg'
  clock(0)
  const src=await clipURL(layout+'.mp4')
  if(ticket!==generation)return
  v.muted=true;v.src=src;v.playbackRate=rate
  v.onloadedmetadata=()=>{
   if(ticket!==generation)return
   loading=false;play.disabled=seek.disabled=$('#replay').disabled=false
   if(!reduce.matches&&!document.hidden)start()
   else if(reduce.matches){v.currentTime=3.56;sync()}
   else waiting=true
  }
  v.onerror=()=>{if(ticket===generation)$('#error').hidden=false}
 }
 for(const name of ['play','playing','pause','ended','seeked'])v.addEventListener(name,sync)
 for(const b of buttons)b.onclick=()=>{custom=true;if(b.dataset.size!==document.body.dataset.layout)load(b.dataset.size);else replay()}
 play.onclick=v.onclick=toggle
 $('#replay').onclick=replay
 $('#retry').onclick=()=>load(document.body.dataset.layout)
 speed.onclick=()=>{
  rate=rate===1 ? .5 : 1
  speed.textContent=rate+'×'
  speed.setAttribute('aria-label',rate===1?'切换到半速':'恢复原速')
  v.playbackRate=rate
 }
 seek.addEventListener('pointerdown',()=>v.pause())
 seek.oninput=()=>{
  v.pause();const t=+seek.value/30
  v.currentTime=t;clock(t)
 }
 document.addEventListener('keydown',e=>{
  if(e.target.closest('button,a,input')||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Space'){e.preventDefault();toggle()}
  if(e.key==='r'||e.key==='R')replay()
 })
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)v.pause()
  else if(waiting&&!reduce.matches){waiting=false;start()}
 })
 reduce.addEventListener('change',()=>{if(reduce.matches)v.pause()})
 compact.addEventListener('change',()=>{if(!custom)load(compact.matches?'mobile':'desktop')})
 load(compact.matches?'mobile':'desktop')
})()
