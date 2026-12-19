;(function(){
'use strict'
if(document.getElementById('listenPanel'))return
const box=document.createElement('dialog')
box.id='listenPanel';box.setAttribute('aria-labelledby','lxTitle')
const cuts=[['推近',8,12],['弧移',12,16],['升起',16,20],['连听三镜',8,20]]
const pad=v=>String(v).padStart(2,'0')
const paths=['media/listen-a.flac','media/listen-b.flac','media/listen-score.flac']
const playIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M6 4v16l14-8Z"/></svg>播放'
const pauseIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path stroke-width="4" d="M8 5v14m8-14v14"/></svg>暂停'
box.innerHTML='<div class="lx-head"><h2 id="lxTitle">运镜拟音对比</h2><span class="lx-note">MOVE THE FRAME　/　SOUND</span><button type="button" data-lx-close aria-label="关闭试听">关闭 <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>'+
 '<div class="lx-body"><div class="lx-picture"><div class="lx-frame"><video muted playsinline disablepictureinpicture preload="none" aria-label="同一画面，点击播放或暂停"></video><div class="lx-wait" role="status" hidden></div></div>'+
 '<div class="lx-seek"><button type="button" data-lx-toggle></button><span class="lx-now">00:08.0</span><input type="range" min="8" max="12" step="0.001" value="8" aria-label="片段播放位置"><span class="lx-note" data-lx-end>00:12</span></div></div>'+
 '<div class="lx-panel"><div><div class="lx-opts">切换版本<span class="lx-note">A / B</span></div><div class="lx-pair lx-ab" role="group" aria-label="拟音版本"><button type="button" data-lx-ab="0">A<span>V2.5</span></button><button type="button" data-lx-ab="1">B<span>V2.6</span></button></div></div>'+
 '<div><div class="lx-opts">试听内容<span class="lx-note" data-lx-gain></span></div><div class="lx-pair lx-mode" role="group" aria-label="切换成片和拟音"><button type="button" data-lx-solo="0">成片</button><button type="button" data-lx-solo="1">只听拟音</button></div></div>'+
 '<div><div class="lx-opts">循环片段<span class="lx-note">24 FPS</span></div><div class="lx-pair lx-cuts" role="group" aria-label="选择镜头循环">'+
 cuts.map(([name,a,b],i)=>'<button type="button" data-lx-cut="'+i+'">'+name+'<small>'+pad(a)+'–'+pad(b)+' s</small></button>').join('')+
 '</div></div><div class="lx-field" aria-hidden="true"><div class="lx-opts">拟音电平 · 原轨<span class="lx-note">−60 … −20 dBFS</span></div><div class="lx-level"><span>L</span><i><b></b></i></div><div class="lx-level"><span>R</span><i><b></b></i></div></div><p class="lx-tip">同一画面，同一配乐。<br>戴耳机切换 A / B，听声音的移动。</p></div></div>'
const live=document.createElement('span')
live.className='lx-live';live.setAttribute('role','status');live.setAttribute('aria-atomic','true')
box.appendChild(live)
document.body.appendChild(box)
const one=q=>box.querySelector(q),all=q=>[...box.querySelectorAll(q)]
const meter=all('.lx-level b')
function levels(t){
 const series=window.fieldData?.chart
 if(!series){one('.lx-field').hidden=true;return}
 const frame=Math.max(0,Math.min(287,Math.floor((t-8)*24+.00001)))
 const [db,d]=series[ab][Math.floor(frame/96)][frame%96]
 // L and R from E=(L+R)/2 and d=10*log10(R/L), before any solo monitor gain.
 const l=db+10*Math.log10(2/(1+10**(d/10)))
 meter.forEach((el,i)=>{const e=Math.min(1,Math.max(0,(l+d*i+60)/40));el.style.transform='scaleX('+e+')'})
}
const v=one('video'),range=one('input'),toggle=one('[data-lx-toggle]'),wait=one('.lx-wait')
const packed=window.mediaAssets||null
const auxURL=document.currentScript?.src?new URL('listen-audio.js',document.currentScript.src).href:'listen-audio.js'
let loadScript,decoded,ctx,gains,run,launch,token=0,job=0,choice=0,ab=1,solo=false,running=false,drag=false,resumeOnLift=false
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const state=()=>cuts[choice]
const sleep=t=>new Promise(r=>setTimeout(r,t))
// Resolve relative to this script, so both web/index.html and web/case/index.html
// share the exact same 288-frame muted excerpt even on a nested static host.
const mediaURL=document.currentScript?.src?new URL('../media/listen-12.mp4',document.currentScript.src).href:'media/listen-12.mp4'
const src=()=>packed?.['media/listen-12.mp4']||mediaURL
const time=()=>v.currentTime+8
function getArray(value){
 if(Array.isArray(value)){
  const raw=atob(value[1]),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  return bytes.buffer
 }
 if(typeof value==='string'&&value.startsWith('blob:'))return fetch(value).then(q=>q.arrayBuffer())
 throw Error('音轨缺失')
}
async function media(){
 if(packed?.[paths[0]])return packed
 if(!window.__listenAud){
  if(!loadScript)loadScript=new Promise((yes,no)=>{
    const tag=document.createElement('script')
    tag.onload=()=>{tag.remove();yes()};tag.onerror=()=>{tag.remove();loadScript=null;no(Error('缺少 listen-audio.js'))}
    tag.src=auxURL;document.head.appendChild(tag)
  })
  await loadScript
 }
 return window.__listenAud
}
function mix(){
 const scale=solo?10**(.35):1
 return [ab?0:scale,ab?scale:0,solo?0:1]
}
function ramp(p,value,dt=.015){
 const at=ctx.currentTime
 if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(at)
 else{const n=p.value;p.cancelScheduledValues(at);p.setValueAtTime(n,at)}
 p.linearRampToValueAtTime(value,at+dt)
}
function paint(){
 for(const [key,n] of [['ab',ab],['solo',Number(solo)],['cut',choice]])all('[data-lx-'+key+']').forEach(b=>b.setAttribute('aria-pressed',+b.getAttribute('data-lx-'+key)===n))
 one('[data-lx-gain]').textContent=solo?'两版均 +7 dB':'原混音 0 dB'
 live.textContent=state()[0]+' · '+(ab?'B 版空间拟音':'A 版原始拟音')+' · '+(solo?'仅拟音，两版均提高 7 分贝':'成片原混音')
 const target=mix()
 gains?.forEach((g,i)=>{if(!run){g.gain.cancelScheduledValues(0);g.gain.value=target[i]}else ramp(g.gain,target[i])})
 levels(time())
}
function position(t){
 levels(t)
 if(!drag)range.value=t
 range.style.setProperty('--lx-p',100*clamp((t-state()[1])/(state()[2]-state()[1]),0,1)+'%')
 range.setAttribute('aria-valuetext',t.toFixed(2)+' 秒')
 one('.lx-now').textContent='00:'+pad(Math.floor(t))+'.'+Math.floor((t+.000001)*10)%10
}
function playstate(value){running=value;toggle.innerHTML=running?pauseIcon:playIcon}
async function audio(){
 if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive',sampleRate:48000})
   gains=mix().map(level=>{const g=ctx.createGain();g.gain.value=level;g.connect(ctx.destination);return g})
 }
 const wake=ctx.resume()
 if(!decoded)decoded=media().then(bank=>Promise.all(paths.map(async name=>{
  const a=await ctx.decodeAudioData(await getArray(bank[name]))
  if(Math.abs(a.duration-12)>.00005||a.numberOfChannels!==2)throw Error('片段长度有误')
  return a
 }))).catch(e=>{decoded=null;throw e})
 const start=ctx.currentTime
 if(start<.1){
  const silent=ctx.createConstantSource();silent.offset.value=0;silent.connect(ctx.destination)
  silent.onended=()=>silent.disconnect();silent.start();silent.stop(start+.11)
 }
 const [buf]=await Promise.all([decoded,wake])
 const deadline=performance.now()+500
 while(ctx.currentTime<.09&&performance.now()<deadline)await sleep(7)
 return buf
}
function latency(){
 const mark=ctx.getOutputTimestamp?.()
 if(mark?.contextTime>0){
  const age=(performance.now()-mark.performanceTime)/1000
  const gap=ctx.currentTime-mark.contextTime-age
  if(age>=-.01&&age<.12&&gap>.001&&gap<.24)return gap
 }
 return clamp((ctx.baseLatency||0)+(ctx.outputLatency||0),0,.19)
}
function silence(){
 if(!run)return
 const old=run;run=null
 old.sources.forEach(([node,gate])=>{
  ramp(gate.gain,0,.005)
  node.stop(ctx.currentTime+.008)
 })
}
function cue(buffers,primed){
 silence()
 const delay=latency(),when=ctx.currentTime+.005
 const ref=clamp(time()+(primed?0:delay+.005),state()[1],state()[2]-.015)
 const end=when+state()[2]-ref
 const sources=buffers.map((buf,i)=>{
  const node=ctx.createBufferSource(),gate=ctx.createGain()
  node.buffer=buf;node.connect(gate);gate.connect(gains[i])
  gate.gain.setValueAtTime(0,when)
  gate.gain.linearRampToValueAtTime(1,when+(primed?.00085:.004))
  gate.gain.setValueAtTime(1,end-.004)
  gate.gain.linearRampToValueAtTime(0,end)
  node.start(when,ref-8,end-when)
  node.onended=()=>{node.disconnect();gate.disconnect()}
  return [node,gate]
 })
 run={sources,ref,when,buffers,bias:0}
 return delay+.005
}
function pause(){
 token++;cancelAnimationFrame(job);job=0
 v.pause();silence();playstate(false);wait.hidden=true
}
async function play(t){
 pause()
 if(!box.open)return
 const id=token
 const [_,from,end]=state()
 const at=t>=end-.018||t<from?from:t
 playstate(true)
 let slow
 try{
  
  position(at)
  slow=setTimeout(()=>{if(id===token){wait.textContent='正在准备试听…';wait.hidden=false}},340)
  const [buffers,clip]=await Promise.all([audio(),typeof window.clipURL==='function'?window.clipURL(src()):src()])
  if(id!==token)return
  if(!v.src){v.preload='auto';v.src=clip;v.muted=true;v.defaultMuted=true;v.volume=0;v.load()}
  const start=performance.now()
  if(Math.abs(time()-at)>.0002)v.currentTime=at-8
  while(id===token&&(v.seeking||v.readyState<3)){
    if(v.error||performance.now()-start>30000)throw Error('视频暂时无法读取')
    await sleep(7)
  }
  clearTimeout(slow)
  if(id!==token)return
  wait.hidden=true
  if(Math.abs(v.duration-12)>.009)throw Error('视频时长与拟音不同')
  const lead=cue(buffers,true)
  // A pure video track has no AAC clock. Let the Web Audio device prime first.
  await sleep(Math.max(0,lead*1000-4))
  if(id!==token)return
  await v.play()
  if(id!==token)return
  const tick=()=>{
    if(id!==token||!box.open)return
    const t=time()
    if(t>=end-.007){play(from);return}
    position(t)
    if(run&&ctx.currentTime-run.when>.16&&t<end-.23&&v.readyState>=3){
     const delta=run.ref+ctx.currentTime-run.when-latency()-t
     run.bias=run.bias*.85+delta*.15
     if(Math.abs(run.bias)>.035&&Math.abs(delta)>.034)cue(run.buffers,false)
    }
    job=requestAnimationFrame(tick)
  }
  tick()
 }catch(err){
  clearTimeout(slow)
  if(id!==token)return
  pause();wait.textContent='无法开始试听，请重试，或使用下方纯拟音对照短片。'+(err.message||'');wait.hidden=false
 }
}
function pick(i,at){
 drag=false;resumeOnLift=false
 choice=i;document.dispatchEvent(new CustomEvent('mtf-listen',{detail:i}));range.min=state()[1];range.max=state()[2];one('[data-lx-end]').textContent='00:'+pad(state()[2])
 paint();play(Number.isFinite(at)?clamp(at,state()[1],state()[2]-.04167):state()[1])
}
function togglePlay(){if(running)pause();else play(v.src?time():+range.value)}
function close(){
 pause();drag=false;resumeOnLift=false
 v.removeAttribute('src');v.load()
 if(ctx?.state==='running')ctx.suspend().catch(()=>{})
 if(box.open)box.close()
 launch?.focus({preventScroll:true});launch=null
}
function open(b){
 launch=b;ab=1;solo=false
 if(!box.open)box.showModal()
 pick(clamp(Number(b.dataset.listen??b.dataset.relisten)||0,0,3),Number(b.dataset.listenAt))
 one('[data-lx-toggle]').focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-listen],[data-relisten]')
 if(!b||b.disabled)return
 e.preventDefault();e.stopPropagation();open(b)
},true)
box.addEventListener('click',e=>{
 e.stopPropagation()
 if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();return}
 const b=e.target.closest('button')
 if(!b){if(e.target===v)togglePlay();return}
 if(b.hasAttribute('data-lx-close'))close()
 else if(b.hasAttribute('data-lx-toggle'))togglePlay()
 else if(b.hasAttribute('data-lx-cut'))pick(+b.dataset.lxCut)
 else if(b.hasAttribute('data-lx-ab')){ab=+b.dataset.lxAb;paint()}
 else if(b.hasAttribute('data-lx-solo')){solo=!!+b.dataset.lxSolo;paint()}
})
range.onpointerdown=()=>{drag=true;resumeOnLift=running;pause()}
range.oninput=()=>{
 const t=+range.value
 if(!drag&&running)play(t)
 else{v.currentTime=t-8;position(t)}
}
function lift(){
 if(!drag)return
 drag=false;if(resumeOnLift)play(+range.value);resumeOnLift=false
}
range.onchange=lift
window.addEventListener('pointerup',lift);window.addEventListener('pointercancel',lift)
window.addEventListener('keydown',e=>{
 if(!box.open)return
 e.stopImmediatePropagation()
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(['Space','Escape','KeyA','KeyB','Digit0','Digit1','Numpad0','Numpad1'].includes(e.code))e.preventDefault();else return
 if(e.repeat)return
 if(e.code==='Escape')close()
 else if(e.code==='Space')togglePlay()
 else if(e.code==='KeyA'||e.code==='KeyB'){ab=e.code==='KeyA'?0:1;paint()}
 else{solo=e.code.endsWith('1');paint()}
},true)
box.addEventListener('cancel',e=>{e.preventDefault();close()})
box.addEventListener('close',()=>{if(!box.open&&launch)close()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&box.open)pause()})
window.addEventListener('pagehide',()=>{if(box.open)close()})
})()
