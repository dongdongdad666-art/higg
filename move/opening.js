// The first take · a fixed portrait with two lines opening out from their shared axis.
// Runs before chapter scripts, regardless of image decoding or the rest of the document.
;(()=>{
 const gs=window.gsap
 if(!gs||!window.mtTakeTitle?.())return
 const opener=document.querySelector('.photoText'),one=s=>opener.querySelector(s),all=s=>[...opener.querySelectorAll(s)]
 const phone=matchMedia('(max-width:740px)'),compact=phone.matches
 const stop=new AbortController(),opts={passive:true,capture:true,signal:stop.signal}
 let done=false,tl,ctx,limit
 const finish=()=>{
  if(done)return
  done=true;clearTimeout(limit);stop.abort()
  // Restore every inline attribute including SVG transforms before yielding to interaction.
  ctx?.revert()
  window.mtTraceLogo?.(1)
  opener.removeAttribute('data-opening')
 }
 function interrupt(e){if(e.type!=='scroll'||scrollY>42)finish()}
 for(const type of ['scroll','wheel','touchstart','pointerdown','keydown','focusin','hashchange','pagehide','mt-before'])
  window.addEventListener(type,interrupt,opts)
 phone.addEventListener('change',finish,opts)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()},opts)
 opener.dataset.opening=compact?'phone':'wide'
 limit=setTimeout(finish,2700)
 const track={position:0}
 ctx=gs.context(()=>{},opener)
 try{
  ctx.add(()=>{
   tl=gs.timeline({paused:true,defaults:{ease:'power3.out'},onComplete:finish})
   tl.addLabel('register',0)
     .fromTo(one('.project span'),{opacity:0,x:-9},{opacity:1,x:0,duration:.48},'register')
     .addLabel('axis',.045)
   if(compact){
    const [move,the,frame]=all('.wordPhone>span>*')
    tl.fromTo([move,frame],{yPercent:111},{yPercent:0,stagger:.12,duration:.69},'axis')
      .fromTo(the,{yPercent:58,opacity:0},{yPercent:0,opacity:1,duration:.49},'axis+=.09')
   }else{
    const [move,mid,frame]=all('.lock .word42')
    const rule=one('.titleRule'),italic=mid.querySelector('text'),paths=one('#heroPaths')
    tl.fromTo(rule,{strokeDasharray:'1 1',strokeDashoffset:1},
       {strokeDashoffset:0,ease:'power2.inOut',duration:.48},'register')
      .fromTo(move,{y:148},{y:0,duration:.86,ease:'power2.inOut'},'axis')
      .fromTo(frame,{y:-145},{y:0,duration:.86,ease:'power2.inOut'},'axis+=.115')
      .fromTo(italic,{x:-24,opacity:0},{x:0,opacity:1,duration:.52},'axis+=.20')
      .fromTo(paths,{opacity:0},{opacity:1,duration:.24},'axis+=.4')
      .to(track,{position:1,duration:.97,ease:'power2.inOut',onUpdate:()=>window.mtTraceLogo?.(track.position)},'axis+=.4')
   }
   tl.addLabel('copy',compact ? .36 : .575)
     .fromTo(all('.brief h2>span>span'),{yPercent:115},{yPercent:0,duration:.59,stagger:.115},'copy')
     .fromTo(one('.brief p'),{y:9,opacity:0},{y:0,opacity:1,duration:.49},'copy+=.22')
     .fromTo(all('.leadBtns>*'),{opacity:0},{opacity:1,duration:.43,stagger:.085},'copy+=.34')
   tl.play(0)
  })
 }catch(error){finish();console.error(error)}
})()
