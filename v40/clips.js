// These short MP4s need seekable byte ranges. Hosts may only return status 200.
// Retain one Blob per requested short in this document. File previews use native URLs.
;(()=>{
 const cache=new Map(),requests=new WeakMap()
 window.clipURL=function(url){
  if(location.protocol==='file:'||url.startsWith('blob:'))return Promise.resolve(url)
  const key=new URL(url,document.baseURI).href
  if(!cache.has(key))cache.set(key,fetch(key).then(r=>{
    if(!r.ok)throw Error('Video unavailable')
    return r.blob()
  }).then(b=>URL.createObjectURL(b)).catch(()=>{cache.delete(key);return url}))
  return cache.get(key)
 }
 window.playClip=async function(player,url,start=0){
  const stamp=Symbol()
  requests.set(player,stamp)
  const box=player.closest('dialog')
  player.pause();player.removeAttribute('src');player.load()
  const old=box.querySelector('[data-progress]')
  if(old)old.remove()
  const hint=document.createElement('div')
  hint.dataset.progress='';hint.setAttribute('role','status')
  hint.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#fff;font:16px Arial,sans-serif;background:#111e;padding:12px 18px;z-index:1;pointer-events:none;white-space:nowrap'
  const timer=setTimeout(()=>{if(box.open){hint.textContent='正在加载影片…';box.appendChild(hint)}},400)
  const source=await clipURL(url)
  clearTimeout(timer);hint.remove()
  if(!box.open||requests.get(player)!==stamp)return
  player.src=source
  if(start>0)player.currentTime=start
  try{await player.play()}catch(e){/* Native controls stay available for devices requiring a second tap. */}
 }
})()
