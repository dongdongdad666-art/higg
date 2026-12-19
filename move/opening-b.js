// The second take · a fixed portrait with two lines opening out from their shared axis.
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
 limit=setTimeout(finish,3550)
 const track={position:0}
 ctx=gs.context(()=>{},opener)
 try{
  ctx.add(()=>{
   tl=gs.timeline({paused:true,defaults:{ease:'power3.out'},onComplete:finish})
   // A quicker attack on MOVE, then a longer tail. FRAME has a later centre of gravity.
   const settle=t=>1-(1+4*t)*Math.pow(1-t,4)
   tl.addLabel('first',.025)
   if(compact){
    const [move,the,frame]=all('.wordPhone>span>*')
    tl.fromTo(move,{yPercent:106},{yPercent:0,duration:.92,ease:settle},'first')
      .fromTo(frame,{yPercent:106},{yPercent:0,duration:.71,ease:'sine.inOut'},.225)
      .fromTo(the,{opacity:0,x:-4},{opacity:1,x:0,duration:.53,ease:'power1.out'},.45)
   }else{
    const [move,mid,frame]=all('.lock .word42')
    const rule=one('.titleRule'),italic=mid.querySelector('text'),paths=one('#heroPaths')
    tl.fromTo(move,{y:148},{y:0,duration:1.12,ease:settle},'first')
      .fromTo(rule,{strokeDasharray:'1 1',strokeDashoffset:1},
       {strokeDashoffset:0,ease:'sine.inOut',duration:.68},.105)
      .fromTo(frame,{y:-145},{y:0,duration:.86,ease:'sine.inOut'},.37)
      .fromTo(italic,{x:-8,opacity:0},{x:0,opacity:1,duration:.6,ease:'power1.out'},.645)
      .fromTo(paths,{opacity:0},{opacity:1,duration:.39,ease:'sine.out'},.91)
      .to(track,{position:1,duration:.94,ease:'power1.inOut',onUpdate:()=>window.mtTraceLogo?.(track.position)},.945)
   }
   // Give the finished wordmark space. Read the two parts on either side of the comma separately.
   const [object,movements]=all('.brief h2>span>span')
   tl.addLabel('phrase',compact ? 1.09 : 1.47)
     .fromTo(object,{yPercent:37,opacity:0},{yPercent:0,opacity:1,duration:compact ? .46 : .57,ease:'power2.out'},'phrase')
     .fromTo(movements,{yPercent:14,opacity:0},{yPercent:0,opacity:1,duration:compact ? .43 : .56,ease:'sine.out'},compact ? 1.30 : 1.74)
     .fromTo(one('.brief p'),{y:4,opacity:0},{y:0,opacity:1,duration:compact ? .46 : .54,ease:'power1.out'},compact ? 1.50 : 1.90)
     .fromTo(one('.leadBtns'),{opacity:0},{opacity:1,duration:compact ? .36 : .43,ease:'sine.out'},compact ? 1.58 : 1.99)
   tl.play(0)
  })
 }catch(error){finish();console.error(error)}
})()
