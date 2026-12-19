;(function(){
 'use strict'
 const host=document.getElementById('acoustic'),data=window.fieldData
 if(!host||!data||host.dataset.ready)return
 host.dataset.ready='true'
 host.setAttribute('data-hf-dark','')
 const icon='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15v-3a9 9 0 0 1 18 0v3M3 14a2 2 0 0 1 2-2h2v8H5a2 2 0 0 1-2-2zm18 0a2 2 0 0 0-2-2h-2v8h2a2 2 0 0 0 2-2z"/></svg>'
 const play='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 4v16l14-8Z" fill="currentColor"/></svg>'
 const rows=[
  {name:'推近',en:'DOLLY IN',aspect:'听距离',pic:'01-print',text:'镜筒摩擦声由远及近，合焦时收在中央。',title:'合焦时，两侧的声音收住了。',why:'把重心放在正中，保留切面靠近时的细微摩擦。',key:0,frames:51},
  {name:'弧移',en:'ARC LEFT',aspect:'听方向',pic:'02-mid',text:'衣料声从右侧掠过，余声停在左侧。',title:'从右侧进入，在左侧消退。',why:'随着相机转动，声音越过中线。左侧的尾音比右侧保留得更久。',key:2,frames:63},
  {name:'升起',en:'CRANE UP',aspect:'听空间',pic:'03-end',text:'近处的摩擦渐弱，反射声向两侧散开。',title:'相机升高，空间随之展开。',why:'先把底座附近的声音集中到中央，升起后增加两侧反射声。',key:4,frames:68}
 ]
 const pad=n=>String(n).padStart(2,'0')
 const sec=t=>t.toFixed(2).replace(/^([0-9])\./,'0$1.')
 const range=key=>data.windows[key].map(sec).join('–')+' s'
 const value=(x,i,unit=true)=>(i===1&&x>0?'+':'')+x.toFixed(2).replace('-','−')+(unit?(i===1?' dB':'%'):'')
 const metric=(i,k,ver)=>value(data.stats[ver][k][i===1?1:2],i)
 host.innerHTML='<div class="ac-heading"><div><div class="ac-kicker">SOUND DESIGN <span>展厅版 · 30 秒</span></div><h2 id="acousticTitle">声音也有机位。</h2></div>'+
 '<div class="ac-intro"><p>弧移和升起原本都有衣料掠过声。我保留画面和配乐，分别调整拟音的远近、方向与反射。</p><p>戴上耳机，选一镜试听。播放中切换 A / B，听声音怎样跟着相机走。</p></div></div>'+
 '<div class="ac-shots" role="group" aria-label="分别试听三种运镜，每段循环四秒">'+rows.map((d,i)=>
 '<button type="button" class="ac-shot" data-listen="'+i+'" aria-label="试听'+d.name+'拟音对照，'+d.aspect+'，四秒循环" aria-haspopup="dialog" aria-describedby="acNote'+i+'">'+
 '<span class="ac-photo"><img loading="lazy" decoding="async" alt="" src="gallery/'+d.pic+'.webp"><span class="ac-code">'+pad(i+1)+'　/　'+d.en+'</span><span class="ac-watch">'+pad(8+i*4)+'–'+pad(12+i*4)+' s</span></span>'+
 '<span class="ac-row"><strong>'+d.name+'</strong><span>'+d.aspect+'</span><span class="ac-speaker">'+icon+'<span>试听</span></span></span>'+
 '<span class="ac-note" id="acNote'+i+'">'+d.text+'</span></button>').join('')+'</div>'+
 '<div class="ac-tools"><div class="ac-guide"><span>A　原版</span><span>B　空间拟音</span><i>只听拟音时，两版均提高 7 dB。</i></div>'+
 '<div class="ac-cta"><button type="button" data-listen="3" aria-haspopup="dialog">'+icon+'连听三镜 <small>12 s</small></button><button type="button" data-movie="sound-cut-24" aria-haspopup="dialog">'+play+'纯拟音对照 <small>24 s</small></button></div></div>'+
 '<div class="ac-data"><div class="ac-headline"><h3>声场变化</h3><div class="ac-switch" role="group" aria-label="选择要查看的拟音测量结果">'+rows.map((r,i)=>'<button type="button" data-plot="'+i+'" data-hf="path" data-hf-small data-shot-id="'+i+'" aria-controls="acMeasurement" aria-pressed="false">'+r.name+'</button>').join('')+'</div></div>'+
 '<div id="acMeasurement"><div class="ac-proof" aria-live="polite" aria-atomic="true"></div>'+
 '<div class="ac-figure"><div class="ac-figtop"><span class="ac-unit"></span><span class="ac-legend"><span>A</span><span>B</span></span></div>'+
 '<div class="ac-drawing"><div class="ac-y" aria-hidden="true"></div>'+
 '<div class="ac-window"><div class="ac-lines" aria-hidden="true"></div><div class="ac-mark"></div><input type="range" min="0" max="95" step="1" value="63" aria-label="拖动读取两版逐帧数据" aria-describedby="acRead"></div>'+
 '</div><div class="ac-axis" aria-hidden="true"></div>'+
 '<div class="ac-read" id="acRead"><button class="ac-cue" type="button" data-relisten="1" aria-haspopup="dialog">'+play+'回听此处</button><span></span><b></b><b></b></div><p class="ac-hint">拖动曲线读数，回听从选点前半秒开始。</p></div></div>'+
 '<details class="ac-info"><summary>测量方法与听感说明</summary><div><p>两条数据都取自未加试听增益的 48 kHz 双声道拟音，不含配乐。A 是 V2.5，B 是 V2.6。每帧取 2,000 个采样点，每个四秒镜头共 96 帧。阴影标出统计时段，时段值直接由整段采样计算。</p>'+
 '<p>弧移用右声道减左声道的电平差表示。正值右侧更响，负值左侧更响。推近与升起比较侧向能量占比，用左右声道差信号的能量，除以差信号与和信号的能量之和。这个比例反映声道差异，不直接表示真实距离。尚未进行真人辨识测试。</p></div></details></div>'
 const q=s=>host.querySelector(s),all=s=>Array.from(host.querySelectorAll(s))
 const tabs=all('[data-plot]'),slider=q('.ac-window input')
 const listen=q('.ac-cue')
 let current=-1,pinned=false
 function read(frame){
  const i=current,f=Number(frame),time=8+4*i+f/24
  const a=[0,1].map(j=>value(data.chart[j][i][f][i===1?1:2],i))
  q('.ac-mark').style.left=((f+.5)/96*100)+'%'
  q('.ac-read span').textContent=sec(time)+' s'
  listen.dataset.relisten=i
  listen.dataset.listenAt=Math.max(8+i*4,time-.5)
  listen.setAttribute('aria-label','回听'+rows[i].name+'在'+sec(time)+'秒左右的声音')
  all('.ac-read b').forEach((el,k)=>el.textContent=['A  ','B  '][k]+a[k])
  slider.setAttribute('aria-valuetext',sec(time)+' 秒，A '+a[0]+'，B '+a[1])
 }
 function render(i){
  if(current===i)return
  current=i;pinned=false
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  const d=rows[i],k=d.key,s=8+4*i,isLR=i===1
  const title=isLR?'电平差 · 右减左 / dB':'侧向能量占比 · %',context=['合焦时段','左侧余声','高处余声'][i]
  const extra=i===0?'侧向能量占比降低，合焦细节更集中。':i===1?'13.00–13.65 秒，B 版右侧高 '+data.stats[1][1][1].toFixed(2)+' dB。进入余声段，左侧高 '+Math.abs(data.stats[1][2][1]).toFixed(2)+' dB。':'新版从底座释放时的 '+metric(2,3,1)+'，逐渐扩展到高处余声的 '+metric(2,4,1)+'。'
  q('.ac-proof').innerHTML='<h4>'+d.title+'</h4><div class="ac-period">'+context+'　/　'+range(k)+'</div>'+
    '<div class="ac-numbers"><span><small>A</small>'+value(data.stats[0][k][isLR?1:2],i,false)+'</span><i>→</i><span><small>B</small>'+value(data.stats[1][k][isLR?1:2],i,false)+'</span><em>'+(isLR?'dB':'%')+'</em></div>'+
    '<p>'+extra+'</p>'
  q('.ac-unit').textContent=title
  const limits=isLR?[12,0,-12]:[60,30,0]
  const y=x=>((limits[0]-x)/(limits[0]-limits[2]))*144
  const [start,end]=data.windows[k]
  const xpos=t=>(t-s)*144
  q('.ac-y').innerHTML=limits.map((n,k)=>'<span style="top:'+k*50+'%">'+(isLR?(n>0?'+':''):'')+n+'</span>').join('')
  const lines=[0,1].map(j=>{
   const pts=data.chart[j][i].map((v,f)=>(f*6+3)+','+y(v[isLR?1:2]).toFixed(2))
   return '<polyline class="ac-line'+j+'" vector-effect="non-scaling-stroke" points="'+pts.join(' ')+'"/>'
  }).join('')
  q('.ac-lines').innerHTML='<svg viewBox="0 0 576 144" preserveAspectRatio="none" fill="none"><rect width="'+(xpos(end)-xpos(start))+'" height="144" x="'+xpos(start)+'" fill="#d8ff31" fill-opacity=".085"/><path d="M0 0H576 M0 72H576 M0 144H576 M144 0V144 M288 0V144 M432 0V144" stroke="#525451" stroke-width=".7" vector-effect="non-scaling-stroke"/>'+lines+'</svg>'
  q('.ac-axis').innerHTML=[0,1,2,3,4].map(a=>'<span>'+pad(s+a)+'s</span>').join('')
  slider.value=d.frames;slider.setAttribute('aria-label',d.name+'逐帧数据，'+title)
  read(d.frames)
 }
 for(const [i,b] of tabs.entries())b.addEventListener('click',()=>render(i))
 q('.ac-switch').addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  const i=tabs.indexOf(e.target.closest('button'))
  if(i<0)return
  const j={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key]
  if(j===undefined)return
  e.preventDefault();e.stopPropagation()
  tabs[j].focus({preventScroll:true});render(j)
 })
 slider.addEventListener('input',()=>{pinned=true;read(slider.value)})
 slider.addEventListener('pointerdown',()=>{pinned=true})
 slider.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();listen.click()}})
 slider.addEventListener('pointermove',e=>{
  if(pinned||e.pointerType!=='mouse'||e.buttons!==0)return
  const r=slider.getBoundingClientRect()
  slider.value=Math.min(95,Math.max(0,Math.floor(96*(e.clientX-r.left)/r.width)))
  read(slider.value)
 })
 document.addEventListener('mtf-listen',e=>{if(e.detail>=0&&e.detail<3)render(e.detail)})
 host.closest('section')?.setAttribute('aria-labelledby','acousticTitle')
 render(1)
})()
