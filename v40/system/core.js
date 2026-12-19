/* Layout shared by the web editor, layered SVG writer and Figma plugin UI. */
;(()=>{
'use strict'
const tracks=window.PREVIS.path2d,assets=window.MTFAssets
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
const fonts='Arial,"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
const mono='Consolas,"Courier New",monospace'
const shots=[
 {label:'推近',intent:'看细节',title:'观察切面',en:'DOLLY IN',lamp:'靠近一点，观察灯罩边缘的金属倒角'},
 {label:'向左弧移',intent:'看结构',title:'看清开口如何交叠',en:'ARC LEFT',lamp:'让镜头绕到灯罩背后，看清两端的开口如何交叠'},
 {label:'升起',intent:'看全形',title:'观察空间关系',en:'CRANE UP',lamp:'从上方看，灯罩、光球和底座如何彼此呼应'}
]
const sizes={wide:[1920,1080,'16:9'],poster:[1440,1920,'3:4'],story:[1080,1920,'9:16']}
const themes={
 ink:{name:'墨黑',base:'#101112',text:'#f8f8f6',soft:'#c0c3c0',rule:'#565853',accent:'#d8ff31'},
 paper:{name:'纸白',base:'#f8f8f6',text:'#101112',soft:'#53564f',rule:'#b5b8b0',accent:'#101112'},
 lime:{name:'酸绿',base:'#d8ff31',text:'#101112',soft:'#393e23',rule:'#888f40',accent:'#101112'}
}
const escape=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[v]))
const num=v=>Math.round(v*100)/100
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const label=n=>String(n+1).padStart(2,'0')
const segment=window.Intl?.Segmenter?new Intl.Segmenter('zh-CN',{granularity:'grapheme'}):null
const parts=s=>segment?Array.from(segment.segment(s),o=>o.segment):Array.from(s)
function create(shot=1,material='silver'){
 return {shot,material,title:material==='lamp'?shots[shot].lamp:shots[shot].title,size:'wide',theme:material==='lamp'?'paper':'ink',zoom:1,focusX:material==='silver'&&shot===0?.59:.5,focusY:.5}
}
const json=s=>JSON.stringify({schema:'move-the-frame/artwork-1',data:s},null,2)
function parse(raw){
 const packet=JSON.parse(raw),s=packet?.data
 if(packet?.schema!=='move-the-frame/artwork-1'||!s||![0,1,2].includes(s.shot)||!['silver','lamp','local'].includes(s.material)||!Object.keys(sizes).includes(s.size)||!Object.keys(themes).includes(s.theme))throw Error('请选择本编辑器保存的方案 JSON。')
 if(typeof s.title!=='string'||s.title.length>512||/[\u0000-\u0008\u000b-\u001f]/.test(s.title))throw Error('标题含有不支持的字符。')
 const safe=create(s.shot,s.material)
 safe.title=s.title;safe.size=s.size;safe.theme=s.theme
 for(const field of ['zoom','focusX','focusY']){
   if(typeof s[field]!=='number'||!Number.isFinite(s[field]))throw Error('图片位置设置无效。')
   safe[field]=field==='zoom'?clamp(s[field],1,2.5):clamp(s[field],0,1)
 }
 if(s.material==='local'){
   const im=s.image
   if(typeof im?.src!=='string'||im.src.length>12000000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(im.src)||![im.w,im.h].every(v=>Number.isInteger(v)&&v>0&&v<=3200))throw Error('方案内缺少有效的本地图像。')
   safe.image={src:im.src,w:im.w,h:im.h}
 }
 return safe
}
function width(s,size,weight=800,font=fonts){
 ctx.font=weight+' '+size+'px '+font
 return ctx.measureText(s).width
}
function wrap(s,max,size,weight){
 const list=parts(s),res=[];let line=''
 const fits=t=>width(t,size,weight)<=max
 for(const next of list){
  if(next==='\n'){if(line.trim())res.push(line.trim());line='';continue}
  if(!line&&/^\s+$/.test(next))continue
  if(fits(line+next)){line+=next;continue}
  let rest=''
  const letters=line.match(/[A-Za-z0-9][A-Za-z0-9’'-]*$/)
  if(letters&&/[A-Za-z0-9]/.test(next)&&letters.index>0&&fits(letters[0]+next)){
   rest=letters[0];line=line.slice(0,letters.index)
  }else if(/^[，。、；：！？）》」）,.!?;:%]/.test(next)||/[（「《(]$/.test(line)){
   let seg=parts(line);if(seg.length>1){rest=seg.pop();line=seg.join('')}
  }
  if(line.trim())res.push(line.trim())
  line=rest+next
 }
 if(line.trim())res.push(line.trim())
 if(res.length>=2&&parts(res.at(-1)).length===1&&/[\u3400-\u9fff]/.test(res.at(-1))){
  const prev=parts(res[res.length-2])
  if(prev.length>=4&&!/[，。！？、：；]/.test(prev.at(-1))){
   res[res.length-1]=prev.pop()+res.at(-1);res[res.length-2]=prev.join('')
  }
 }
 return res
}
// Editorial breakpoints keep the Chinese action phrases intact for the six supplied headlines.
const copyBreaks=[
 ['看清开口如何交叠',['看清开口','如何交叠']],
 ['观察空间关系',['观察','空间关系']],
 ['让镜头绕到灯罩背后，看清两端的开口如何交叠',['让镜头绕到灯罩','背后，看清两端的','开口如何交叠'],['让镜头绕到灯罩背后，','看清两端的开口如何交叠']],
 ['靠近一点，观察灯罩边缘的金属倒角',['靠近一点，','观察灯罩边缘的','金属倒角'],['靠近一点，观察','灯罩边缘的金属倒角']],
 ['从上方看，灯罩、光球和底座如何彼此呼应',['从上方看，','灯罩、光球和底座','如何彼此呼应'],['从上方看，灯罩、光球','和底座如何彼此呼应']]
]
function fitTitle(input,box){
 const str=input.replace(/\r/g,'').trim().normalize('NFC')
 let max=box.max,minimum=box.min,found
 for(let px=max;px>=minimum;px-=2){
  const planned=copyBreaks.find(([s])=>s===str)?.[box.max===120?1:2],lines=planned||wrap(str,box.w-4,px,800),lh=Math.ceil(px*1.24),fit=lines.length*lh<=box.h&&lines.every(s=>width(s,px,800)<=box.w)
  found={px,lh,lines,fit:fit&&lines.length>0,cap:Math.floor(box.h/lh),long:parts(str).length}
  if(fit)break
 }
 return found
}
function pathShape(i){
 const data=tracks[i].map(([x,y])=>[num(x),num(y)])
 const marks=[24,48,72,96].map(k=>{
  const [x,y]=data[k],[a,b]=data[k-1],ang=Math.atan2(y-b,x-a)+Math.PI/2
  const u=3.6*Math.cos(ang),v=3.6*Math.sin(ang)
  return [[num(x-u),num(y-v)],[num(x+u),num(y+v)]]
 })
 return {data,marks}
}
function make(state){
 const {shot:i,size,material,theme}=state,[w,h,ratio]=sizes[size],color=themes[theme],wide=size==='wide',poster=size==='poster'
 const art=material==='local'?state.image:assets[material][i],shot=shots[i]
 const crop=wide?{x:850,y:0,w:1070,h:1080}:poster?{x:0,y:0,w:1440,h:1140}:{x:0,y:0,w:1080,h:1010}
 const board=wide?{x:0,y:0,w:850,h:1080}:{x:0,y:crop.h,w,h:h-crop.h}
 const padding=wide?64:poster?76:64,left=padding,right=board.w-padding,top=board.y+padding,span=board.w-2*padding
 const scale=Math.max(crop.w/art.w,crop.h/art.h)*state.zoom
 const image={...crop,src:art.src,drawW:num(art.w*scale),drawH:num(art.h*scale),dx:num((crop.w-art.w*scale)*state.focusX),dy:num((crop.h-art.h*scale)*state.focusY)}
 const text=[],lines=[]
 const type=(group,role,value,x,y,px,weight,fill,font=fonts,max=span)=>{
  const measured=width(value,px,weight,font)
  text.push({group,role,value,x:num(x),y:num(y),px,weight,fill,font:font===mono?'mono':'sans',max:num(max),measured:num(measured)})
 }
 const line=(x,y,x2,stroke=color.rule,thick=2)=>lines.push({x,y,x2,stroke,thick})
 const display=wide?124:poster?114:128
 type('identity','Brand','Higgsfield',left,top,43,800,color.text)
 type('identity','Product','DoP',left+width('Higgsfield',43,800)+18,top+13,27,700,color.soft)
 const ref=label(i)+' / 03'
 type('identity','Index',ref,right-width(ref,29,700,mono),top+6,29,700,color.text,mono)
 line(left,top+82,right)
 const enY=wide?211:top+118,headPx=Math.min(display,Math.floor((span-4)*100/width(shot.en,100,900)))
 type('identity','Preset',shot.en,left-3,enY,headPx,900,color.accent)
 const box={x:left,y:wide?381:poster?top+266:top+284,w:span,h:wide?376:poster?215:297,max:wide?120:poster?86:106,min:wide?48:poster?42:46}
 const fit=fitTitle(state.title,box)
 fit.lines.slice(0,fit.cap).forEach((s,j)=>type('headline','Headline '+(j+1),s,left,box.y+fit.lh*j,fit.px,800,color.text))
 const endY=wide?828:poster?h-187:h-226
 line(left,endY-34,right)
 const cn=shot.label+' · '+shot.intent
 type('caption','Camera and goal',cn,left,endY,wide?44:48,800,color.text)
 const note=material==='local'?'本地图片 · 概念设计':'本地三维预演 · 独立概念设计'
 type('caption','Attribution',note,left,endY+(poster?77:95),wide?25:27,500,color.soft)
 const direction={x:right-(poster?257:239),y:endY-3,scale:poster?2.25:2.1,color:color.accent,bg:color.base,...pathShape(i)}
 return {w,h,ratio,theme,color,board,image,text,lines,box,fit,direction,shot:i,size,material,padding}
}
function linePath(data){return data.map(([x,y],idx)=>(idx?'L':'M')+x+' '+y).join('')}
function trace(t){
 const ends=[t.data[0],t.data.at(-1)]
 return '<path d="'+linePath(t.data)+'" fill="none" stroke-width="2.5"/><path d="'+t.marks.map(linePath).join('')+'" fill="none" stroke-width="1.4"/>'+ends.map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="3.5" fill="'+(j?t.color:t.bg)+'" stroke-width="1.8"/>').join('')
}
function svg(scene,guides=false){
 const {w,h,color,board:b,image:img,text,lines,box,direction:f,fit,padding}=scene
 const rect=(p,extras='')=>'<rect x="'+p.x+'" y="'+p.y+'" width="'+p.w+'" height="'+p.h+'" '+extras+'/>'
 const labels=g=>text.filter(t=>t.group===g).map(t=>'<text id="'+t.role.replaceAll(' ','-')+'" x="'+t.x+'" y="'+num(t.y+t.px*.88)+'" fill="'+t.fill+'" font-family="'+escape(t.font==='mono'?mono:fonts)+'" font-size="'+t.px+'" font-weight="'+t.weight+'">'+escape(t.value)+'</text>').join('')
 const content=[
  '<g id="01-Paper">'+rect(b,'fill="'+color.base+'"')+'</g>',
  '<g id="02-Product" clip-path="url(#frame)"><image x="'+num(img.x+img.dx)+'" y="'+num(img.y+img.dy)+'" width="'+img.drawW+'" height="'+img.drawH+'" preserveAspectRatio="none" xlink:href="'+img.src+'"/></g>',
  '<g id="03-Identity">'+labels('identity')+'</g>',
  '<g id="04-Headline">'+labels('headline')+'</g>',
  '<g id="05-Labels">'+labels('caption')+'</g>',
  '<g id="06-Rules">'+lines.map(l=>'<path d="M'+l.x+' '+l.y+'H'+l.x2+'" stroke="'+l.stroke+'" stroke-width="'+l.thick+'"/>').join('')+'</g>',
  '<g id="07-Camera-Path" stroke="'+f.color+'" transform="translate('+f.x+' '+f.y+') scale('+f.scale+')">'+trace(f)+'</g>'
 ]
 if(guides){
  const safe={x:padding,y:padding,w:w-2*padding,h:h-2*padding}
  content.push('<g id="Guide" fill="none" stroke="#087cfe" stroke-width="3" stroke-dasharray="13 10">'+rect(safe)+rect(box,'stroke="'+(fit.fit?'#087cfe':'#f76532')+'"')+'</g>')
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><title>'+escape(shots[scene.shot].label+' · '+scene.ratio+' · 概念画面')+'</title><defs><clipPath id="frame">'+rect(img)+'</clipPath></defs>'+content.join('')+'</svg>'
}
window.Artboard={shots,sizes,themes,mono,fonts,create,json,parse,parts,make,svg,pathShape,trace,clamp,label,escape}
})()
