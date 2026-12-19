'use strict'
;(()=>{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const reduced=()=>window.mtEnabled===false||matchMedia('(prefers-reduced-motion:reduce)').matches
const press=(q,i)=>$$(q).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
const cover=$('#heroStudy'),reel=$('#heroStudy video')
$$('[data-cover]').forEach((b,i)=>b.onclick=async()=>{
 press('[data-cover]',i);cover.hidden=!i;$('.portrait').classList.toggle('isStudio',!!i);reel.pause()
 if(i&&!reduced()){
  let url=await clipURL('optics/02.mp4')
  if(cover.hidden)return
  if(reel.src!==url)reel.src=url
  reel.currentTime=0;reel.play().catch(()=>{})
 }
})
const rail=$('.adRail'),pages=[...rail.children],count=$('#railCount')
function pageNow(){return Math.max(0,Math.min(5,Math.round(rail.scrollLeft/(pages[1].offsetLeft-pages[0].offsetLeft))))}
function slideBy(i){
 const next=(pageNow()+i+6)%6
 rail.scrollTo({left:pages[next].offsetLeft-pages[0].offsetLeft,behavior:reduced()?'instant':'smooth'})
}
rail.onscroll=()=>count.textContent='0'+(1+pageNow())+' / 06'
rail.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();slideBy(e.key==='ArrowRight'?1:-1)}}
$$('[data-page]').forEach(b=>b.onclick=()=>slideBy(+b.dataset.page))
const test=$('#opticsTest'),take=$$('[data-pair]'),slider=$('#lookSlide'),step=$('#lookStep'),go=$('#lookPlay')
let ready,raf,busy=false,gen=0
function loadTest(){
 return ready??=Promise.all(take.map(async v=>{
 let url=await clipURL('films/'+v.dataset.pair+'.mp4')
 return new Promise((yes,no)=>{v.onloadeddata=()=>{v.currentTime=+slider.value/24;yes()};v.onerror=no;v.src=url;v.load()})
 })).catch(()=>{ready=null;go.textContent='重新加载';throw Error('影片未加载')})
}
function renderTest(v,seek=true){
 let n=Math.min(71,Math.max(0,Math.round(v)));step.textContent='F '+String(n+1).padStart(3,'0')
 slider.value=n;slider.style.setProperty('--pos',n/71*100+'%')
 if(seek)for(let u of take)if(u.readyState>=1)u.currentTime=n/24
}
function stop(){gen++;busy=false;take.forEach(u=>u.pause());go.textContent='播放对照';cancelAnimationFrame(raf)}
slider.oninput=()=>{stop();renderTest(+slider.value);loadTest().catch(()=>{})}
test.ontoggle=()=>{if(test.open)loadTest().catch(()=>{});else stop()}
if(location.hash==='#opticsTest')test.open=true
$('a[href="#opticsTest"]').onclick=()=>test.open=true
renderTest(71)
go.onclick=async()=>{
 if(busy){stop();return}
 const key=++gen;busy=true;go.textContent='暂停对照'
 try{
 await loadTest()
 if(gen!==key)return
 if(+slider.value>=71)renderTest(0)
 await Promise.all(take.map(u=>u.play()))
 const sync=()=>{
 if(gen!==key)return
 let t=take[0].currentTime
 if(take[0].ended||t>=2.995){stop();renderTest(71);return}
 if(Math.abs(take[1].currentTime-t)>.055)take[1].currentTime=t
 renderTest(t*24,false);raf=requestAnimationFrame(sync)
 }
 sync()
 }catch{stop();go.textContent='重新播放'}
}
// The two mixes use identical 48 kHz sample positions. The video is the transport master.
const viewer=$('#viewer'),film=$('#viewer video'),mixer=$('.mixer'),fx=new Audio(),cue=$('#cueNow')
const cuts={
 'film-24':[[0,'佩戴照 · 框住耳夹'],[3,'造型 · 网格过渡到银面'],[6,'工作台 · 三次点按'],[9,'推近 · 声场向中心收拢'],[12,'弧移 · 从右经过中央，落在左侧'],[15,'升起 · 近声退后，反射展开'],[18,'三镜并置 · 降低环境声'],[21,'字标 · 留出尾音']],
 'arc-15':[[0,'弧移 · 先听一次完整移动'],[3.5,'对照 · 留白给观察'],[6,'操作 · 首帧、分组、预设'],[10.5,'回看 · 再听弧移的方向'],[13.5,'落版 · 余音消退']]
}
let solo=false,progress=0,serial=0,live=false
function message(){const name=film.dataset.id;if(!cuts[name])return
 const time=film.currentTime||0
 const [t,txt]=cuts[name].filter(a=>a[0]<=time).at(-1)
 const msg=String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')+(t%1?'.5':'')+'　'+txt
 if(cue.textContent!==msg)cue.textContent=msg}
function mirror(hard=false){
 if(!solo)return
 const a=film.currentTime
 if(Math.abs(a-fx.currentTime)>(hard ? .018 : .052))fx.currentTime=a
 fx.playbackRate=film.playbackRate;fx.volume=film.volume
}
function full(){
 ++serial;solo=false;live=false;fx.pause();film.muted=false;press('[data-mix]',0)
}
function startFX(){
 if(!solo||film.paused||film.ended||!viewer.open)return
 mirror(true)
 fx.play().catch(e=>{if(e.name!=='AbortError'&&solo&&viewer.open&&!film.paused){full();cue.textContent='拟音加载失败，请重试'}})
}
function monitor(){
 if(!viewer.open||mixer.hidden)return
 message()
 if(solo&&live&&!film.paused&&!film.seeking&&!fx.paused)mirror()
 progress=requestAnimationFrame(monitor)
}
function reset(){
 cancelAnimationFrame(progress);full();fx.removeAttribute('src');fx.load()
 mixer.hidden=!viewer.open||!cuts[film.dataset.id]||film.hidden
 if(mixer.hidden)return
 message();monitor()
}
$$('[data-mix]').forEach((b,i)=>b.onclick=async()=>{
 if(!i){full();return}
 if(solo)return
 const tok=++serial,name=film.dataset.id
 const path=await clipURL('films/'+name+'-fx.m4a')
 if(serial!==tok||!viewer.open||name!==film.dataset.id)return
 if(fx.src!==path)fx.src=path
 solo=true;film.muted=true;press('[data-mix]',1)
 if(film.ended){film.currentTime=0;film.play().catch(()=>{})}
 else if(!film.paused)startFX()
})
fx.onplaying=()=>live=true
fx.onerror=()=>{if(solo)full()}
film.addEventListener('playing',startFX)
film.addEventListener('seeked',()=>{if(solo)startFX()})
for(const type of ['waiting','pause','seeking','ended'])film.addEventListener(type,()=>{live=false;fx.pause()})
film.addEventListener('volumechange',()=>{if(solo&&!film.muted)full();else fx.volume=film.volume})
viewer.addEventListener('close',reset)
document.addEventListener('click',e=>{
 if(e.target.closest('[data-movie],[data-zoom],[data-art],[data-board]')){
  stop();reel.pause();if(film.hidden)delete film.dataset.id;reset()
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();reel.pause();fx.pause()}})
addEventListener('pagehide',()=>{stop();full()})
})()

