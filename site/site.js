'use strict';
(() => {
 const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
 const src=f=>window.embedded?.[f]||'../'+f.replace(/\.(png|jpg)$/,'.webp');
 for(const elt of $$('[data-file]'))elt.src=src(elt.dataset.file);
 const moves=[
  ['DOLLY IN','推近','看细节','基础运镜控制','推近','06-dolly',[592,337,225,146],
   '靠近银面，观察切口边缘的光。','中文列表中选择「推近」，左侧预设栏显示 Dolly In。','银饰静止。镜头向前推近，逐渐聚焦银饰开口处的切面。'],
  ['ARC LEFT','向左弧移','看结构','史诗镜头控制','Arc Left','03-arc',[369,343,224,173],
   '绕到左侧，看银环的两端交错。','在这一组里向下找 Arc Left。观察左侧预设栏的名称是否切换。','银饰静止。镜头向左沿弧线绕行，展示银环弯折的结构。'],
  ['CRANE UP','升起','看全形','基础运镜控制','Crane Up','04-crane',[371,336,218,136],
   '从上方看银环与地面的轮廓。','在这一组里向下找 Crane Up。左侧预设栏可核对选中的名称。','银饰静止。镜头平稳升高，俯看银环全貌与地面刻度。']
 ];
 const reduced=()=>document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches;
 const no=i=>'0'+(i+1),videoFile=i=>'optics/'+no(i)+'.mp4',stillFile=(i,f)=>'optics/'+no(i)+'-'+(f<30?'start':f<90?'mid':'end')+'.webp';
 const readShot=()=>{
  const shot=new URLSearchParams(location.search).get('shot');
  return /^[012]$/.test(shot)?Number(shot):null
 };
 const initialShot=readShot();
 function rememberShot(i){
  if(location.protocol==='file:'||readShot()===i)return;
  const url=new URL(location.href);
  url.searchParams.set('shot',String(i));
  try{history.replaceState(history.state,'',url.href)}catch{/* The view also works inside a local sandbox. */}
 }
 const plot=window.PREVIS.path2d;
 const glyph=(i,active)=>{
  const p=plot[i],q=p[119],o=p[0];
  const path='M'+p.map(v=>v.join(' ')).join('L');
  const ticks=[24,48,72,96].map(n=>{
   const [x,y]=p[n],dx=p[n+1][0]-p[n-1][0],dy=p[n+1][1]-p[n-1][1],m=4.6/Math.hypot(dx,dy);
   return '<path d="M'+(x-dy*m)+' '+(y+dx*m)+'L'+(x+dy*m)+' '+(y-dx*m)+'"/>'
  }).join('');
  return '<svg viewBox="0 0 110 55" class="glyph" aria-hidden="true"><g opacity="'+(active ? .56 : 1)+'"><path d="'+path+'"/>'+ticks+'<circle cx="'+o[0]+'" cy="'+o[1]+'" r="4.1" fill="var(--base)"/><circle cx="'+q[0]+'" cy="'+q[1]+'" r="4.1" fill="currentColor"/></g>'+(active?'<path data-flow="'+i+'" d="'+path+'" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" stroke-width="2.8"/><circle class="point" data-point="'+i+'" cx="'+q[0]+'" cy="'+q[1]+'" r="5.4" stroke="var(--ink)" fill="var(--lime)"/>':'<circle class="heroPoint" data-hero-point="'+i+'" opacity="0" r="6.5"/>')+'</svg>';
 };
 const item=(i,number)=>{let [name,zh,purpose]=moves[i];return (number?'<em>'+no(i)+'</em>':'')+'<span><b>'+name+'</b><small>'+zh+' / '+purpose+'</small></span>'};
 $('#choices').innerHTML=moves.map(([name,zh,purpose],i)=>'<a class="choice" href="#compare" data-hero="'+i+'">'+glyph(i,false)+'<strong>'+item(i,false)+'</strong></a>').join('');
 $('.filmstrips').innerHTML=moves.map(([name,zh],i)=>'<figure class="filmstrip"><div class="preview"><video muted playsinline preload="metadata" aria-label="'+zh+'三维预演"></video><img hidden alt="'+zh+'静帧"></div><figcaption><button data-syncshot="'+i+'" aria-label="选中'+zh+'，同步工作台指南">'+item(i,true)+glyph(i,true)+'</button><p>'+moves[i][7]+'</p></figcaption></figure>').join('');
 $('.list').innerHTML=moves.map((m,i)=>'<button data-one="'+i+'">'+item(i,true)+glyph(i,true)+'</button>').join('')+'<p></p>';
 $('.tabs').innerHTML=moves.map((m,i)=>'<button data-proof="'+i+'" aria-controls="guideSteps zoom"><b>'+m[1]+'</b><small>'+m[0]+'</small></button>').join('');
 $('.marks').innerHTML='<span></span>'.repeat(31);
 const figs=$$('.filmstrip'),videos=figs.map(f=>f.querySelector('video')),clip=$('.inset video'),cover=$('.inset img');
 const points=$$('[data-point]'),flows=$$('[data-flow]'),arcLength=plot.map(p=>{
  let run=[0];for(let n=1;n<120;n++)run.push(run[n-1]+Math.hypot(p[n][0]-p[n-1][0],p[n][1]-p[n-1][1]));return run.map(k=>k/run[119])
 });
 const stage=$('.stagebody'),go=$('#toggle'),range=$('#scrub'),score=$('#position');
 let active=initialShot??1,multi=true,frame=119,running=false,updateToken=0,raf=0,drag=false,fallback=false,origin=0,heroIndex=active;
 const indices=()=>multi?[0,1,2]:[active];
 function draw(n){
  frame=Math.min(119,Math.max(0,Math.round(n)));
  if(+range.value!==frame)range.value=frame;
  range.style.setProperty('--progress',frame/119*100+'%');
  range.setAttribute('aria-valuetext','第 '+(frame+1)+' 帧，共 120 帧');
  score.textContent=String(frame+1).padStart(3,'0')+' / 120';
  for(const el of points){const [x,y]=plot[+el.dataset.point][frame];el.setAttribute('cx',x);el.setAttribute('cy',y)}
  for(const el of flows)el.setAttribute('stroke-dashoffset',1-arcLength[+el.dataset.flow][frame])
 }
 function seek(n){
  draw(n);
  indices().forEach(i=>{
   if(fallback){const img=figs[i].querySelector('img'),file=src(stillFile(i,frame));if(img.getAttribute('src')!==file)img.src=file}
   else if(videos[i].readyState>=1)videos[i].currentTime=frame/24;
  })
 }
 function label(){
  go.setAttribute('aria-label',running?'暂停三维预演':'播放三维预演');
  go.querySelector('use').setAttribute('href',running?'#pause':'#play');
  go.querySelector('span').textContent=running?'暂停':'播放';
 }
 function stop(){
  running=false;updateToken++;cancelAnimationFrame(raf);
  for(const v of videos){v.pause();if(v.playbackRate!==1)v.playbackRate=1}label()
 }
 function flatten(){
  if(fallback)return;
  stop();fallback=true;
  figs.forEach(f=>{f.querySelector('video').hidden=true;f.querySelector('img').hidden=false});
  $('#help').textContent='此浏览器无法播放预演，当前仅显示起点、中段和末帧。';seek(frame)
 }
 function tick(){
  if(!running)return;
  const ref=videos[indices()[0]],sec=fallback?(performance.now()-origin)/1000:ref.currentTime;
  if(sec>=5||!fallback&&ref.ended){stop();seek(119);return}
  if(fallback)seek(Math.floor(sec*24));
  else{
   draw(Math.floor(sec*24));
   if(multi)for(const v of videos.slice(1)){
    if(v.seeking||v.readyState<2)continue;
    const delta=ref.currentTime-v.currentTime;
    if(Math.abs(delta)>2/24){v.currentTime=ref.currentTime;continue}
    const rate=Math.abs(delta)<.012?1:1+Math.sign(delta)*.04;
    if(v.playbackRate!==rate)v.playbackRate=rate;
   }
  }
  raf=requestAnimationFrame(tick)
 }
 async function run(){
  if(running)return;
  const token=++updateToken;
  clip.pause();
  if(frame===119)seek(0);
  running=true;label();
  if(fallback){origin=performance.now()-frame/24*1000;tick();return}
  await loaded;if(!running||token!==updateToken)return;
  const tracks=indices().map(i=>videos[i]);
  try{
   tracks.forEach(v=>{if(Math.abs(v.currentTime-frame/24)>.022)v.currentTime=frame/24;v.muted=true});
   await Promise.all(tracks.map(v=>v.play()));
   if(running&&token===updateToken)tick()
  }catch(err){
   if(token!==updateToken)return;
   stop();if(err.name==='NotSupportedError')flatten()
  }
 }
 function flip(){if(running){stop();seek(frame)}else run()}
 let heroDraw=0;
 const cursors=$$('[data-hero-point]');
 function heroTick(){
  if(clip.paused||clip.ended)return;
  const [x,y]=plot[heroIndex][Math.min(119,Math.floor(clip.currentTime*24))];
  const dot=cursors[heroIndex];dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('opacity','1');
  heroDraw=requestAnimationFrame(heroTick)
 }
 const clearCursor=()=>{cancelAnimationFrame(heroDraw);cursors.forEach(d=>d.setAttribute('opacity','0'))};
 clip.onended=clip.onpause=clearCursor;
 let teaser=0;async function preview(i,animate=true){const key=++teaser;
  clearCursor();heroIndex=i;
  const file=src(stillFile(i,i===1?60:119));
  cover.alt='柔光棚三维预演 · '+moves[i][1]+'，'+moves[i][2];
  if(cover.getAttribute('src')!==file)cover.src=file;
  $$('.choice').forEach((a,k)=>a.setAttribute('aria-current',String(i===k)));
  clip.pause();$('.inset').classList.remove('live');
  if(reduced()||!animate)return;
  const path=await clipURL(src(videoFile(i)));if(key!==teaser||film.open)return;if(clip.getAttribute('src')!==path)clip.src=path;
  if(clip.readyState>=1)clip.currentTime=0;
  clip.muted=true;clip.play().then(()=>{
   if(heroIndex===i&&!clip.paused){$('.inset').classList.add('live');clearCursor();heroTick()}
  }).catch(()=>{});
 }
 function select(i,record=true){
  active=i;
  if(record)rememberShot(i);
  $('.list p').textContent=moves[i][7];
  $('#locate').dataset.shotId=String(i);$('#locate .presetLabel').textContent='查看「'+moves[i][1]+'」预设';
  $('#replay .replayLabel').textContent='回看'+moves[i][1]+'预演';
  $$('.list button,.filmstrip button,.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(+(b.dataset.one??b.dataset.syncshot??b.dataset.proof)===active)));
  preview(i,false);showStep(2)
 }
 function mode(sync,play=false){
  const resume=running;
  stop();multi=sync;stage.classList.toggle('sync',sync);
  $('#all').setAttribute('aria-pressed',String(sync));$('#solo').setAttribute('aria-pressed',String(!sync));
  figs.forEach((f,i)=>f.hidden=!multi&&i!==active);
  const auto=play&&!reduced();
  seek(auto?0:frame);
  if(auto||resume)run()
 }
 $$('.choice').forEach((a,i)=>{
  a.onpointerenter=e=>{if(e.pointerType==='mouse')preview(i)};
  a.onfocus=()=>{if(a.matches(':focus-visible'))preview(i)};
  a.onclick=()=>{select(i);mode(false,true)}
 });
 $('#choices').addEventListener('pointerleave',()=>{if(active!==heroIndex)preview(active,false)});
 $('.inset').onclick=()=>{select(heroIndex);mode(true,true)};
 $$('.list button').forEach((b,i)=>b.onclick=()=>{select(i);mode(false,true)});
 $$('.filmstrip button').forEach((b,i)=>b.onclick=()=>select(i));
 $$('.tabs button').forEach((b,i)=>b.onclick=()=>{stop();select(i);mode(multi,false)});
 $$('a[href="#guide"]').forEach(a=>a.addEventListener('click',()=>{
  stop();clip.pause();rememberShot(active);showStep(2)
 }));
 $('#replay').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  stop();rememberShot(active);
  mode(false);
  seek(reduced()?(active===1?60:119):0);
  if(location.hash!=='#compare')history.pushState(history.state,'','#compare');
  $('#compare').focus({preventScroll:true});
  $('#compare').scrollIntoView({block:'start',behavior:'instant'});
  if(!reduced())run();
 };
 $('#solo').onclick=()=>{if(multi)mode(false)};
 $('#all').onclick=()=>{if(!multi)mode(true)};
 $$('.preview').forEach(f=>f.onclick=flip);
 go.onclick=flip;$('#reset').onclick=()=>{stop();seek(0)};
 range.onpointerdown=()=>{drag=running;stop()};
 range.oninput=()=>{if(running)stop();seek(+range.value)};
 range.onchange=()=>{if(drag)run();drag=false};
 range.onpointercancel=()=>{drag=false};
 videos.forEach((v,i)=>{
  v.addEventListener('error',flatten);
  v.addEventListener('loadedmetadata',()=>{if(!fallback&&!running&&indices().includes(i))v.currentTime=frame/24});
  v.poster=src(stillFile(i,119));v.muted=true;
 });
 const loaded=Promise.all(videos.map(async(v,i)=>{v.src=await clipURL(src(videoFile(i)));v.load()}));
 const workspace=$('#proof'),layer=$('#detail'),enlarged=$('#enlarged');
 let where,step=2;
 // Keep the marker in screenshot coordinates. On phones only the surrounding
 // area is visible, but opening the dialog always shows the full source.
 function focusProof([x,y,w,h],n){
  const [cw,ch]=[[392,214],[404,200],[370,218],[390,202]][n];
  const left=Math.min(1280-cw,Math.max(0,x+(w-cw)/2));
  const top=Math.min(720-ch,Math.max(0,y+(h-ch)/2));
  const css=$('#zoom').style;
  css.setProperty('--view-ratio',cw+'/'+ch);
  css.setProperty('--full-width',1280/cw*100+'%');
  css.setProperty('--shift-x',-left/cw*100+'%');
  css.setProperty('--shift-y',-top/ch*100+'%')
 }
 function showStep(n){
  step=n;
  const [en,zh,purpose,group,title,file,box,desc,instruction,prompt]=moves[active];
  const options=[
   ['01-workspace',[18,315,311,153],'同一张银雕图','选择「首帧」，添加清晰的起始图片。三次使用同一张图，便于比较。此处仅示意位置，未上传。打开「预设」查看分组。'],
   ['01-workspace',active===1?[724,205,105,42]:[595,206,124,40],group,'在右侧预设列表上方选择「'+group+'」，再向下浏览。'],
   [file,box,group+' → '+title,instruction],
   [file,active===1?[17,516,314,98]:[17,472,314,98],'动作描述示例','「'+prompt+'」提交前核对所选预设与费用。']
  ];
  const [id,coords]=options[step];where=coords;
  focusProof(coords,step);
  workspace.src=src('proof/'+id+'.jpg');workspace.alt='Higgsfield 工作台 · '+options[step][2];
  $$('.outline').forEach(s=>coords.forEach((v,j)=>s.style.setProperty('--'+'xywh'[j],v/(j%2?720:1280)*100+'%')));
  $$('.detail').forEach((d,k)=>{
   d.hidden=k!==step;
   d.id='stepDetail'+k;
   d.querySelector('h3').textContent=options[k][2];
   d.querySelector('p').textContent=options[k][3];
   d.previousElementSibling.setAttribute('aria-pressed',String(k===step))
   d.previousElementSibling.setAttribute('aria-expanded',String(k===step));
   d.previousElementSibling.setAttribute('aria-controls',d.id)
  })
 }
 $$('[data-step]').forEach((b,k)=>b.onclick=()=>showStep(k));
 $('#zoom').onclick=()=>{
  stop();clip.pause();enlarged.src=workspace.src;enlarged.alt=workspace.alt;
  $('#caption').textContent=moves[active][1]+' / '+$('.detail:not([hidden]) h3').textContent;
  layer.showModal();const view=$('#scroller');
  const adjust=()=>{
   view.scrollLeft=(where[0]+where[2]/2)/1280*view.scrollWidth-view.clientWidth/2;
   view.scrollTop=(where[1]+where[3]/2)/720*view.scrollHeight-view.clientHeight/2
  };
  if(enlarged.complete)adjust();else enlarged.onload=adjust
 };
 const player=$('#player'),film=$('#film');
 $$('[data-film]').forEach(b=>b.onclick=()=>{
  stop();clip.pause();
  const i=+b.dataset.film;
  if(!film.open)film.showModal();
  film.classList.toggle('tall',i===1);$('#warning').hidden=true;
  $$('#film [data-film]').forEach(v=>v.setAttribute('aria-pressed',String(+v.dataset.film===i)));
  playClip(player,src(i?'films/arc-15.mp4':'films/film-24.mp4'));
  player.setAttribute('aria-label',i?'竖版概念短片':'横版概念主片');
  
 });
 player.onerror=()=>{if(film.open&&player.hasAttribute('src'))$('#warning').hidden=false};
 film.onclose=()=>{player.pause();player.removeAttribute('src');player.load()};
 $$('dialog').forEach(d=>{
  d.querySelector('.dismiss').onclick=()=>d.close();
  d.onclick=e=>{
   const b=d.getBoundingClientRect();
   if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close()
  }
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clip.pause();if(running){stop();seek(frame)}player.pause()}});
 function land(id){
  if(!['#guide','#compare'].includes(id))return;
  const el=$(id);
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'start',behavior:'instant'});
 }
 window.addEventListener('popstate',()=>{
  // Local files cannot rewrite the query on a hash jump. Keep the current
  // selection when a user follows an in-page link in an offline copy.
  const shot=location.protocol==='file:'?null:readShot();
  if(shot!==null&&shot!==active){stop();select(shot,false);mode(false)}
  if(location.hash==='#guide'){stop();clip.pause();showStep(2)}
 });
 select(active,false);
 mode(initialShot===null);
 if(location.hash==='#guide'||location.hash==='#compare'){
  if(active===1&&initialShot!==null)seek(60);
  requestAnimationFrame(()=>land(location.hash))
 }else if(!reduced())preview(active,true);
})();
