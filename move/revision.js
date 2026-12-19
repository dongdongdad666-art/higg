/* One change at a time. This layer is a demonstration; it never writes into the editor's live canvas. */
;(()=>{
'use strict'
const home=document.querySelector('#system .handoff'),modal=document.querySelector('#demo')
if(!home&&!modal)return
const base=new URL('../system/',document.currentScript.src),gs=window.gsap,ST=window.ScrollTrigger
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const stop=()=>{try{return sessionStorage['mt-static']==='1'}catch{return false}}
let toggled=true
const motion=()=>!!gs&&toggled&&window.mtEnabled!==false&&!reduced.matches&&!stop()
const spec={
 story:{ratio:'9:16',w:1080,h:1920,cut:1010,old:106,px:86,lines:'一行变两行',text:['让镜头绕到灯罩背后，','看清两端的开口如何交叠'],at:[64,1433.68,107],box:[44,1348,995,295],path:[777,1691,2.1]},
 poster:{ratio:'3:4',w:1440,h:1920,cut:1140,old:86,px:86,lines:'一行变两行',text:['让镜头绕到灯罩背后，','看清两端的开口如何交叠'],at:[76,1557.68,107],box:[48,1471,1346,217],path:[1107,1730,2.25]},
 wide:{ratio:'16:9',w:1920,h:1080,cut:850,old:120,px:90,lines:'两行变三行',text:['让镜头绕到灯罩','背后，看清两端的','开口如何交叠'],at:[64,460.2,112],box:[41,365,765,410],path:[547,825,2.1]}
}
const file=(type,size)=>new URL(type+(size==='story'?'':'-'+size)+'.webp',base).href
const controls='<div class="rv-controls" role="group" aria-label="改稿过程">'+
 '<div class="rv-steps" role="group" aria-label="分步查看改稿">'+
 ['换主体','排标题','换底色'].map((s,i)=>'<button type="button" data-rv-step="'+(i+1)+'" aria-pressed="false"><i aria-hidden="true">0'+(i+1)+'</i>'+s+'</button>').join('')+
 '<button type="button" class="rv-toggle" data-rv-toggle aria-label="播放改稿过程"></button></div>'+
 '<div class="rv-row"><span class="rv-copy" role="status" aria-live="off"></span>'+
 '<div class="rv-sizes" role="group" aria-label="对照画幅">'+Object.entries(spec).map(([id,t])=>'<button type="button" data-rv-size="'+id+'" aria-pressed="false">'+t.ratio+'</button>').join('')+'</div></div></div>'
const icon={
 play:'<path d="M7 4v16l13-8Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',
 redo:'<path d="M4 4v6h6M5 9a8 8 0 1 1 .8 7"/>'
}
const visible=elem=>{const b=elem.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight}
const duration=4.72
function controller(host,editor){
 const one=selector=>host.querySelector(selector),many=selector=>[...host.querySelectorAll(selector)]
 const initial=editor?'wide':'story'
 const headline=editor?one('.inner > p'):one('.handoffText > p')
 const slot=editor?one('#changes'):one('.handoffText > a')
 if(!headline||!slot||!editor&&many('.beforeAfter').length!==2)return
 if(!editor){
  host.classList.add('rv-home')
  one('.handoffText > h3').innerHTML='长标题，<br>也要留出开口。'
  one('.handoffText > em').textContent='ARC LEFT　 /　同一条轨迹'
 }else host.classList.add('rv-modal')
 slot.insertAdjacentHTML('beforebegin',controls)
 const deck=one('.rv-controls'),toggle=one('[data-rv-toggle]'),buttons=many('[data-rv-step]'),ratios=many('[data-rv-size]')
 const left=editor?one('#old'):one('.beforeAfter'),right=editor?one('#new'):many('.beforeAfter')[1]
 const layer=document.createElement('span')
 layer.className='rv-sheet';layer.setAttribute('aria-hidden','true')
 let size=initial,plan=spec[size],phase=-1,tl=null,shifter=null,trigger=null,manual=false,entered=false,running=false,waiting=false,open=!editor,sources=0,lastButton='',pulse=null
 const proof=(subject)=>{
  const a=window.Artboard,model=a.make({...a.create(1,subject),size})
  // SVG fragments resolve IDs across the whole document. Never borrow the live canvas crop.
  const prefix='rv-'+subject+'-'
  return a.svg(model).replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix)
 }
 const profile=s=>{const before=s.getAttribute('href');s.setAttribute('href',before.replace(/([?&]size=)[^&#]+/,'$1'+size))}
 function stage(n){
  if(phase===n)return
  phase=n;host.dataset.revisionStep=String(n)
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',n===i+1?'true':'false'))
  const sizeInfo=plan.old===plan.px?plan.px+' px · 两行':plan.px+' px · '+(plan.text.length===2?'两行':'三行')
  const detail=['银耳夹 · 8 字','弧形灯 · 8 字',sizeInfo,'纸白 · 黑字'][n]
  one('.rv-copy').textContent=detail
  if(!editor){
   right.querySelector(':scope > div > span').textContent=['原稿 · 银耳夹','换图 · 弧形灯','排字 · 21 字','弧形灯 · 长标题'][n]
  }
 }
 function button(){
  const done=phase===3&&(!tl||tl.time()>=duration-.01)
  const key=running?'pause':done?'redo':'play'
  if(lastButton===key)return
  lastButton=key
  const name=running?'暂停改稿演示':done?'重新播放改稿过程':'播放改稿过程'
  toggle.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+icon[key]+'</svg>'
  toggle.title=name;toggle.setAttribute('aria-label',name)
  host.dataset.revisionPlaying=String(running)
 }
 function rows(){
  const fit=plan.old===plan.px?'字号保留 '+plan.px+' px':('字号从 '+plan.old+' px 调到 '+plan.px+' px')
  if(editor){
   headline.textContent='从银耳夹改为橙色弧形灯，弧移轨迹和刻度保持不动。标题加长后，'+fit+'，'+plan.lines+'。'
   const info=one('#changes')
   info.innerHTML='<span>标题长度<b>8 → 21 字</b></span><span>字号<b>'+(plan.old===plan.px?plan.px+' px':plan.old+' → '+plan.px+' px')+'</b></span><span>保留的组件<b>弧移轨迹与信息位置</b></span>'
   left.innerHTML=proof('silver');right.innerHTML=proof('lamp')
   for(const el of [left,right])el.style.aspectRatio=plan.w+'/'+plan.h
  }else{
   headline.textContent='标题从 8 字加到 21 字，'+fit+'，'+plan.lines+'。换成纸白底，让灯罩的橙色更突出。'
   for(const [a,kind] of [[left,'before'],[right,'after']]){
    const main=a.querySelector('img')
    main.setAttribute('src','system/'+kind+(size==='story'?'':'-'+size)+'.webp');main.width=plan.w;main.height=plan.h;main.style.aspectRatio=plan.w+'/'+plan.h
    profile(a)
   }
   const target=document.querySelector('#system .copy a')
   if(target)profile(target)
   const classic=one('.handoffText > a');if(classic)profile(classic)
  }
  ratios.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rvSize===size)))
 }
 function layout(){
  const {w,h,cut,at,box,px,text,path}=plan,wide=size==='wide'
  host.dataset.revisionSize=size
  layer.style.aspectRatio=w+'/'+h
  const picture=wide?'right:0;top:0;width:'+100*(1-cut/w)+'%;height:100%':'top:0;left:0;width:100%;height:'+100*cut/h+'%'
  const card=wide?'left:0;top:0;width:'+100*cut/w+'%;height:100%':'bottom:0;left:0;width:100%;height:'+100*(1-cut/h)+'%'
  const photoArea=wide?(w/(w-cut)*100+'% 100%;background-position:right center'):'100% '+h/cut*100+'%;background-position:center top'
  const cardArea=wide?(w/cut*100+'% 100%;background-position:left center'):'100% '+h/(h-cut)*100+'%;background-position:center bottom'
  const vp=wide?'0 0 '+cut+' '+h:'0 '+cut+' '+w+' '+(h-cut)
  const body=text.map((s,i)=>'<text x="'+at[0]+'" y="'+(at[1]+at[2]*i)+'" font-size="'+px+'" font-weight="800" fill="#f8f8f6">'+s+'</text>').join('')
  layer.innerHTML='<span class="rv-part rv-photo" style="'+picture+'"><span class="rv-inside" style="background-size:'+photoArea+'"></span></span>'+
    '<span class="rv-part rv-paper" style="'+card+'"><span class="rv-inside" style="background-size:'+cardArea+'">'+
    '<svg aria-hidden="true" class="rv-type" viewBox="'+vp+'" preserveAspectRatio="none"><rect x="'+box[0]+'" y="'+box[1]+'" width="'+box[2]+'" height="'+box[3]+'" fill="#101112"/>'+body+'</svg></span></span>'+
    '<svg aria-hidden="true" class="rv-point" viewBox="0 0 '+w+' '+h+'"><g transform="translate('+path[0]+' '+path[1]+') scale('+path[2]+')"><circle r="7" fill="#d8ff31" stroke="#101112" stroke-width="1.6"/></g></svg>'
  layer.querySelectorAll('.rv-inside').forEach(n=>n.style.backgroundImage='url("'+file('before',size)+'")')
  right.appendChild(layer)
 }
 function still(n){
  running=false;waiting=false
  if(tl)tl.pause()
  if(shifter){shifter.kill();shifter=null}
  layer.hidden=n===3
  if(n!==3){
   layer.querySelector('.rv-photo').style.visibility=n===0?'visible':'hidden'
   layer.querySelector('.rv-paper').style.visibility='visible'
   layer.querySelector('.rv-type').style.visibility=n>=2?'visible':'hidden'
   layer.querySelector('.rv-point').style.visibility='hidden'
  }
  stage(n);button()
 }
 function dispose(){
  if(tl){tl.kill();tl=null}
  if(shifter){shifter.kill();shifter=null}
  if(pulse){pulse.revert();pulse=null}
  running=false;waiting=false
 }
 function build(){
  if(!motion()||!open)return
  const photo=layer.querySelector('.rv-photo'),paper=layer.querySelector('.rv-paper'),type=layer.querySelector('.rv-type'),point=layer.querySelector('.rv-point')
  const ball=point.querySelector('circle'),curve=window.PREVIS?.path2d?.[1],clock={pct:0}
  const axis=size==='wide'?'yPercent':'xPercent'
  function tick(){
   const t=tl.time()
   stage(t<.33?0:t<1.58?1:t<2.9?2:3)
  }
  tl=gs.timeline({paused:true,defaults:{ease:'power2.inOut',duration:.72},onUpdate:tick,onComplete:()=>{
   running=false;waiting=false;layer.hidden=true;stage(3);button()
  }})
  tl.addLabel('original',0).addLabel('subject',.33).addLabel('headline',1.58).addLabel('palette',2.9).addLabel('finish',duration)
  const wipe=(element,label)=>{
   tl.fromTo(element,{[axis]:0},{[axis]:101,immediateRender:false},label)
   tl.fromTo(element.firstElementChild,{[axis]:0},{[axis]:-101,immediateRender:false},label)
  }
  gs.set([photo,paper],{visibility:'visible'})
  gs.set([type,point],{autoAlpha:0})
  gs.set(type.querySelectorAll('text'),{y:16,autoAlpha:0})
  wipe(photo,'subject')
  tl.to(type,{autoAlpha:1,duration:.2,ease:'power1.out'},'headline')
    .to(type.querySelectorAll('text'),{y:0,autoAlpha:1,stagger:.065,duration:.34,ease:'power2.out'},'headline+=.20')
  wipe(paper,'palette')
  if(curve){
   tl.to(point,{autoAlpha:1,duration:.1},'palette+=.64')
     .to(clock,{pct:1,duration:.84,ease:'power1.inOut',onUpdate:()=>{
       const p=curve[Math.round(clock.pct*(curve.length-1))]
       ball.setAttribute('cx',p[0]);ball.setAttribute('cy',p[1])
     }},'palette+=.63')
     .to(point,{autoAlpha:0,duration:.23},'finish-=.23')
  }
  tl.to({},{duration:.01},'finish-=.01')
  tl.pause(duration,true);layer.hidden=true;stage(3);button()
 }
 function play(rewind=false){
  if(!motion()||!tl||!open||document.hidden)return
  if(shifter){shifter.kill();shifter=null}
  layer.hidden=false;waiting=false;running=true
  if(rewind||tl.time()>=duration-.01){tl.pause(0);stage(0)}
  button();tl.play()
 }
 function pause(resume=false){
  if(!tl)return
  if(shifter){shifter.kill();shifter=null}
  waiting=resume&&running;running=false;tl.pause();button()
 }
 function choose(n){
  manual=true
  if(!motion()||!tl){still(n);return}
  pause()
  const pos=[0,1.23,2.54,duration][n]
  layer.hidden=false
  const end=()=>{stage(n);layer.hidden=n===3;shifter=null;button()}
  if(Math.abs(tl.time()-pos)<.02){end();return}
  shifter=tl.tweenTo(pos,{duration:.44,ease:'power2.inOut',onComplete:end})
 }
 function mount(next,animate=false){
  dispose();size=next;plan=spec[size];phase=-1;lastButton=''
  rows();layout();still(3);build()
  const active=motion()
  host.dataset.revisionMotion=String(active);toggle.hidden=!active
  if(animate&&active){
   const nodes=editor?[left,right]:[left.querySelector('img'),right.querySelector('img')]
   pulse=gs.fromTo(nodes,{y:6,opacity:.55},{y:0,opacity:1,duration:.34,stagger:.035,ease:'power2.out',clearProps:'transform,opacity',overwrite:'auto'})
  }
 }
 function ready(restart){
  const token=++sources
  const old=new Image(),newer=new Image()
  old.src=file('before',size);newer.src=file('after',size)
  Promise.all([old.decode(),newer.decode()]).then(()=>{
   if(token!==sources||manual||!open||!motion())return
   if(editor||visible(host)){entered=true;play(restart)}
  }).catch(()=>{})
 }
 function enter(){
  if(!open||!motion()||document.hidden)return
  if(waiting)play()
  else if(!manual&&!entered)ready(true)
 }
 function outside(){
  ++sources
  if(running)pause(true)
 }
 function configure(){
  if(!open)return
  if(trigger){if(trigger.disconnect)trigger.disconnect();else trigger.kill();trigger=null}
  const previous=host.dataset.revisionSize||initial
  mount(previous)
  if(!motion())return
  if(editor)enter()
  else if('IntersectionObserver' in window){
   // Use a small entrance margin, not a proportion of this variable-height section.
   // Pin recalculation and an existing #system hash must not seek this autonomous demo.
   const edge=Math.round(Math.min(210,innerHeight*.27))
   trigger=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting)enter()
    else outside()
   },{rootMargin:'-52px 0px -'+edge+'px 0px',threshold:0})
   trigger.observe(host)
  }else if(ST){
   gs.registerPlugin(ST)
   trigger=ST.create({id:'mt-revision',trigger:host,start:'top 62%',end:'bottom 18%',onEnter:enter,onEnterBack:enter,onLeave:outside,onLeaveBack:outside})
   if(trigger.isActive)enter()
  }
 }
 for(const b of buttons)b.addEventListener('click',()=>choose(+b.dataset.rvStep))
 toggle.addEventListener('click',()=>{manual=true;if(running)pause();else play()})
 for(const b of ratios)b.addEventListener('click',()=>{
  if(size===b.dataset.rvSize)return
  manual=true
  const y=deck.getBoundingClientRect().top
  mount(b.dataset.rvSize,true)
  if(!editor&&innerWidth<=740){
   const top=host.getBoundingClientRect().top,dy=deck.getBoundingClientRect().top-y
   const adjustment=dy>0&&top>58?Math.min(dy,top-58):dy
   if(Math.abs(adjustment)>1)scrollBy({top:adjustment,behavior:'instant'})
  }
  if(!editor&&ST&&motion()&&!('IntersectionObserver' in window))ST.refresh(true)
 })
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)outside()
  else if(visible(host)&&open&&waiting&&motion())play()
 })
 if(editor){
  new MutationObserver(()=>{
   if(host.open===open)return
   open=host.open;entered=false;manual=false
   if(open){host.scrollTop=0;host.dataset.revisionSize=initial;configure()}
   else{++sources;dispose();layer.remove()}
  }).observe(host,{attributes:true,attributeFilter:['open']})
 }else configure()
 return ()=>{++sources;entered=false;manual=false;configure()}
}
const update=home?controller(home,false):controller(modal,true)
window.addEventListener('mt-motion',event=>{toggled=!!event.detail?.enabled;update?.()})
reduced.addEventListener('change',()=>update?.())
})()
