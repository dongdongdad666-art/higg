// A tab-local motion choice. The operating system's accessibility preference always wins.
;(()=>{
 const media=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement
 let optOut=false
 const read=()=>{try{optOut=sessionStorage.getItem('mt-static')==='1'}catch{}}
 const sync=(notify=false)=>{
  const enabled=!media.matches&&!optOut
  if(notify&&enabled!==window.mtEnabled)dispatchEvent(new CustomEvent('mt-before',{detail:{enabled}}))
  window.mtEnabled=enabled
  root.dataset.motion=enabled?'on':'off'
  const b=document.getElementById('mtMotion')
  if(b){
   b.setAttribute('aria-pressed',String(enabled))
   b.setAttribute('aria-label',media.matches?'页面动效已按系统设置关闭':'页面动效')
   b.title=media.matches?'已跟随系统减少动态效果设置':enabled?'关闭页面动效':'开启页面动效'
   b.querySelector('span').textContent=enabled?'动效':'静态'
   b.disabled=media.matches
  }
  if(notify)window.dispatchEvent(new CustomEvent('mt-motion',{detail:{enabled}}))
 }
 read();sync()
 // #top is the opening. Chapter links, session opt-out and history restoration bypass it.
 if(window.mtEnabled&&(!location.hash||location.hash==='#top')&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
  root.classList.add('prepareTitle')
  // A small CSS entrance takes over if the library is slow or fails. Never hide a finished cover.
  const guard=new AbortController()
  const finish=()=>{
   root.classList.remove('prepareTitle','nativeTitle')
   guard.abort()
  }
  const skip=()=>{ if(scrollY>42)finish() }
  for(const name of ['pointerdown','keydown','focusin','mt-before','pagehide','hashchange','wheel','touchstart'])
   addEventListener(name,finish,{capture:true,passive:true,signal:guard.signal})
  addEventListener('scroll',skip,{passive:true,signal:guard.signal})
  window.mtTakeTitle=()=>{
   if(!root.classList.contains('prepareTitle')||!window.mtEnabled||scrollY>42)return false
   finish();return true
  }
  setTimeout(()=>{
   if(guard.signal.aborted)return
   root.classList.replace('prepareTitle','nativeTitle')
   setTimeout(finish,2750)
  },420)
 }
 document.addEventListener('DOMContentLoaded',()=>{
  sync()
  document.getElementById('mtMotion')?.addEventListener('click',()=>{
   if(media.matches)return
   optOut=!optOut
   try{sessionStorage.setItem('mt-static',optOut?'1':'0')}catch{}
   sync(true)
  })
 },{once:true})
 media.addEventListener('change',()=>sync(true))
 addEventListener('pageshow',e=>{if(e.persisted){const last=window.mtEnabled;read();sync(last!==(!optOut&&!media.matches))}})
})()
