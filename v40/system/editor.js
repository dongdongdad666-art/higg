;(()=>{
'use strict'
const A=window.Artboard,$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const board=$('#board'),field=$('#headline'),holder=$('.holder'),demo=$('#demo'),png=$('#png'),svg=$('#svg'),toast=$('#toast')
const query=new URLSearchParams(location.search)
const initial=['0','1','2'].includes(query.get('shot'))?+query.get('shot'):1
const fromLink=()=>{
 const s=A.create(initial,query.get('subject')==='lamp'?'lamp':'silver')
 const fmt=query.get('size');if(['wide','poster','story'].includes(fmt))s.size=fmt
 return s
}
let state=fromLink(),scene,safety=false,timer,drag=null,loading=false,delay,renderedTitle=''
const history=[]
function info(s){
 toast.hidden=false;toast.textContent=s;clearTimeout(timer)
 timer=setTimeout(()=>toast.hidden=true,3200)
}
function selectButtons(key,value){
 for(const b of all('[data-'+key+']'))b.setAttribute('aria-pressed',b.dataset[key]===String(value))
}
function setup(){
 $('#shotButtons').innerHTML=A.shots.map((s,i)=>'<button type="button" aria-label="'+s.label+'，'+s.intent+'" data-shot="'+i+'"><svg viewBox="0 0 110 55" aria-hidden="true">'+A.trace({...A.pathShape(i),color:'currentColor',bg:'var(--button-bg,#f8f8f6)'})+'</svg>'+s.label+'</button>').join('')
 for(const k of ['silver','lamp'])$('[data-subject="'+k+'"] span').style.backgroundImage='url("'+window.MTFAssets[k][1].src+'")'
}
function remember(){
 const old=history[history.length-1]
 if(old&&Object.keys({...old,...state}).every(f=>old[f]===state[f]))return
 history.push({...state})
 if(history.length>18)history.shift()
 if(history.filter(s=>s.material==='local').length>6)history.splice(history.findIndex(s=>s.material==='local'),1)
}
function resize(){
 if(!scene)return
 const r=holder.getBoundingClientRect(),s=Math.min(r.width/scene.w,r.height/scene.h)
 board.style.width=scene.w*s+'px';board.style.height=scene.h*s+'px'
}
const sensor=document.createElement('div')
sensor.className='cropSensor'
sensor.setAttribute('aria-hidden','true')
function showBoard(){
 board.innerHTML=A.svg(scene,safety)
 board.appendChild(sensor)
 const f=scene.image
 sensor.style.cssText='left:'+f.x*100/scene.w+'%;top:'+f.y*100/scene.h+'%;width:'+f.w*100/scene.w+'%;height:'+f.h*100/scene.h+'%'
}
function cropMove(){
 const f=scene.image
 f.dx=Math.round((f.w-f.drawW)*state.focusX*100)/100;f.dy=Math.round((f.h-f.drawH)*state.focusY*100)/100
 const item=board.querySelector('image');item.setAttribute('x',f.x+f.dx);item.setAttribute('y',f.y+f.dy)
 setRanges()
}
function setRanges(){
 for(const [field,out] of [['zoom','zoomOut'],['focusX','xOut'],['focusY','yOut']]){
  const n=Math.round(state[field]*100)
  $('#'+field).value=n;$('#'+out).value=n+'%'
 }
 $('#focusX').disabled=scene.image.drawW-scene.image.w<.5
 $('#focusY').disabled=scene.image.drawH-scene.image.h<.5
}
function render(){
 scene=A.make(state)
 $('.work').classList.toggle('tall',state.size!=='wide')
 const s=A.shots[state.shot],v=scene.fit
 $('#previewName').textContent=s.label+' · '+s.intent
 $('#geometry').textContent=scene.w+' × '+scene.h
 board.setAttribute('aria-label',state.title+'，'+s.en+'，'+scene.ratio)
 if(field.value!==state.title)field.value=state.title
 field.setAttribute('aria-invalid',!v.fit)
 selectButtons('shot',state.shot);selectButtons('subject',state.material);selectButtons('size',state.size);selectButtons('theme',state.theme)
 $('#guides').setAttribute('aria-pressed',safety)
 $('#undoBtn').disabled=!history.length
 $('#savedState').textContent=safety?'安全线仅供预览':'本地编辑'
 $('#saveNote').textContent=state.material==='local'?'方案会内嵌本地图片，分享前请检查内容。':'方案保存到本机，重新打开可继续编辑。'
 const msg=!v.long?'先填写标题，再导出画面。':!v.fit?'标题需要 '+v.lines.length+' 行，当前最多 '+v.cap+' 行。请缩短标题后导出。':null
 const fit=v.px<scene.box.max?'已自动缩小字号':'标题在安全区内'
 $('#feedback').textContent=msg||(safety?'蓝线标出四边留白和标题区，导出不带辅助线。':'画面为本地概念预览。导出保留原始画幅尺寸。')
 $('#feedback').classList.toggle('bad',!v.fit);$('#metrics').classList.toggle('bad',!v.fit)
 $('#metrics').innerHTML=msg||'<span>'+fit+'</span><b>'+v.px+' px　/　'+v.lines.length+' 行</b>'
 png.disabled=svg.disabled=!v.fit||loading
 if(!v.fit&&document.activeElement!==field&&innerWidth<=880)info(msg)
 renderedTitle=state.title
 showBoard();setRanges();resize()
}
function change(fn){remember();fn();render()}
function resetCrop(){
 state.zoom=1;state.focusX=state.material==='silver'&&state.shot===0?.59:.5;state.focusY=.5
}
function defaultTitle(s=state){return A.shots[s.shot][s.material==='lamp'?'lamp':'title']}
function resetTitle(next){
 const preset=state.title===defaultTitle()
 next();if(preset)state.title=defaultTitle()
}
setup()
all('[data-shot]').forEach(b=>b.onclick=()=>change(()=>{
 resetTitle(()=>state.shot=+b.dataset.shot)
 if(state.material!=='local')resetCrop()
}))
all('[data-size]').forEach(b=>b.onclick=()=>change(()=>state.size=b.dataset.size))
all('[data-theme]').forEach(b=>b.onclick=()=>change(()=>state.theme=b.dataset.theme))
all('[data-subject]').forEach(b=>b.onclick=()=>{
 if(b.dataset.subject==='local'){$('#picFile').click();return}
 change(()=>{resetTitle(()=>state.material=b.dataset.subject);delete state.image;resetCrop()})
})
$('#defaultCopy').onclick=()=>change(()=>state.title=defaultTitle())
$('#guides').onclick=()=>{safety=!safety;render()}
$('#reset').onclick=()=>change(()=>{state=fromLink();safety=false})
$('#undoBtn').onclick=()=>{if(history.length){state=history.pop();render()}}
field.addEventListener('focus',()=>{delay=null})
field.addEventListener('input',()=>{
 const t=Date.now()
 if(!delay||t-delay>740)remember()
 delay=t;state.title=field.value;render()
})
for(const key of ['zoom','focusX','focusY']){
 const slider=$('#'+key)
 slider.onpointerdown=remember
 slider.onkeydown=()=>remember()
 slider.oninput=()=>{state[key]=Number(slider.value)/100;render()}
}
sensor.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag)return
 remember();sensor.setPointerCapture(e.pointerId);board.classList.add('dragging')
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,fx:state.focusX,fy:state.focusY}
})
sensor.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const f=scene.image,k=scene.w/board.getBoundingClientRect().width
 if(f.drawW-f.w>.5)state.focusX=A.clamp(drag.fx-(e.clientX-drag.x)*k/(f.drawW-f.w),0,1)
 if(f.drawH-f.h>.5)state.focusY=A.clamp(drag.fy-(e.clientY-drag.y)*k/(f.drawH-f.h),0,1)
 cropMove();$('#undoBtn').disabled=!history.length
})
sensor.onlostpointercapture=()=>{drag=null;board.classList.remove('dragging')}
const imageLoad=src=>new Promise((resolve,reject)=>{
 const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('无法解码图片，请改用其他图片。'));i.src=src
})
$('#picFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value=''
 if(!f)return
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>24*1024*1024){info('请选择小于 24 MB 的 JPG、PNG 或 WebP 图片。');return}
 const url=URL.createObjectURL(f)
 try{
  const i=await imageLoad(url)
  const canvas=document.createElement('canvas'),k=Math.min(1,2400/Math.max(i.naturalWidth,i.naturalHeight))
  canvas.width=Math.max(1,Math.round(i.naturalWidth*k));canvas.height=Math.max(1,Math.round(i.naturalHeight*k))
  const ctx=canvas.getContext('2d');ctx.fillStyle='#f8f8f6';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(i,0,0,canvas.width,canvas.height)
  const src=canvas.toDataURL('image/jpeg',.93)
  if(src.length>12000000)throw Error('图片过大，请使用较小的照片。')
  change(()=>{state.material='local';state.image={src,w:canvas.width,h:canvas.height};resetCrop()})
  info('已替换图片。可拖动取景，标题保持不变。')
 }catch(err){info(err.message)}finally{URL.revokeObjectURL(url)}
}
const basename=s=>'Move-'+A.label(s.shot)+'-'+s.material+'-'+s.size
function download(blob,name){
 const u=URL.createObjectURL(blob),a=document.createElement('a')
 a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),45000)
}
$('#save').onclick=()=>{download(new Blob([A.json(state)],{type:'application/json'}),basename(state)+'.json');info('已请求下载方案 JSON。')}
$('#load').onclick=()=>$('#jsonFile').click()
$('#jsonFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value=''
 if(!f)return
 try{
  if(f.size>13000000)throw Error('JSON 过大，请使用此编辑器保存的方案。')
  const obj=A.parse(await f.text())
  if(obj.material==='local'){
   const i=await imageLoad(obj.image.src)
   if(i.naturalWidth!==obj.image.w||i.naturalHeight!==obj.image.h)throw Error('方案图片尺寸异常。')
  }
  change(()=>state=obj);info('方案已载入。')
 }catch(err){info(err instanceof SyntaxError?'无效 JSON，原方案已保留。':err.message)}
}
svg.onclick=()=>{
 if(!scene.fit.fit)return
 download(new Blob([A.svg(scene)],{type:'image/svg+xml;charset=utf-8'}),basename(scene)+'.svg')
 info('已请求下载分层 SVG。')
}
png.onclick=async()=>{
 if(!scene.fit.fit)return
 const shot=scene,source=URL.createObjectURL(new Blob([A.svg(shot)],{type:'image/svg+xml'}))
 try{
  loading=true;png.disabled=svg.disabled=true
  const img=await imageLoad(source),c=document.createElement('canvas');c.width=shot.w;c.height=shot.h
  c.getContext('2d').drawImage(img,0,0)
  const blob=await new Promise(r=>c.toBlob(r,'image/png'))
  if(!blob)throw Error('无法导出 PNG。')
  download(blob,basename(shot)+'.png');info('已请求下载 '+shot.w+' × '+shot.h+' PNG。')
 }catch(err){info(err.message)}finally{loading=false;png.disabled=svg.disabled=!scene.fit.fit;URL.revokeObjectURL(source)}
}
$('#enlarge').onclick=()=>{
 $('#largeTitle').textContent=scene.w+' × '+scene.h+'　/　'+A.shots[state.shot].label
 $('#stage').innerHTML=A.svg(scene,safety);$('#large').showModal()
}
const old=A.create(1),revision=A.create(1,'lamp')
$('#example').onclick=()=>{
 const a=A.make(old),b=A.make(revision)
 $('#old').innerHTML=A.svg(a);$('#new').innerHTML=A.svg(b)
 $('#changes').innerHTML=[['标题长度',a.fit.long+' → '+b.fit.long+' 字'],['字号',a.fit.px+' → '+b.fit.px+' px'],['保留的组件','弧移轨迹与信息位置']].map(([key,v])=>'<span>'+key+'<b>'+v+'</b></span>').join('')
 demo.showModal()
}
$('#applyDemo').onclick=()=>{
 demo.close();change(()=>{state={...revision};safety=true});scrollTo({top:0,behavior:'instant'})
 info('已载入横版改稿。可以再切换至 9:16。')
}
for(const btn of all('[data-close]'))btn.onclick=()=>btn.closest('dialog').close()
for(const d of all('dialog'))d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left)d.close()}
window.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&document.activeElement!==field&&!$('dialog[open]')){e.preventDefault();$('#undoBtn').click()}
})
render()
new ResizeObserver(resize).observe(holder)
document.fonts.ready.then(()=>render())
})()
