// Responsive case chapters. Diagram coordinates come from camera and Foley data.
;(()=>{
const fx=window.fieldData, key='#d4ff38', numbers=n=>String(n).padStart(2,'0')
const moves=['推近','向左弧移','升起'],en=['DOLLY IN','ARC LEFT','CRANE UP'],uses=['看细节','看结构','看全形']
const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16l13-8z" fill="currentColor"/></svg>'
const play=(id,title,style='')=>`<button class="action ${style}" type="button" aria-haspopup="dialog" data-play="${id}">${icon}${title}</button>`
const hear=(id,title)=>`<button class="action listenAction" type="button" aria-haspopup="dialog" data-listen="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4" fill="none" stroke="currentColor" stroke-width="2"/></svg>${title}</button>`
const link=(url,txt)=>`<a class="lineLink" href="${url}" target="_blank" rel="noopener noreferrer"><span>${txt}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4H4v12h12v-3M10 4h6v6m0-6-8 8"/></svg><span class="sr">新窗口打开</span></a>`
const reference=i=>link(window.cases[i][3],window.cases[i][1]+' · '+window.cases[i][2])
const expand=(content,alt,style='')=>`<button type="button" class="enlarge ${style}" aria-haspopup="dialog" aria-label="放大查看，${alt}" data-label="${alt}">${content}<span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.7"/><path d="m16 16 4.5 4.5M8 10.5h5M10.5 8v5"/></svg></span></button>`
const pic=(f,alt,aspect='wide',extra='')=>expand(`<img src="../${f}.webp" ${num===0?'fetchpriority="high"':'loading="lazy" decoding="async"'} alt="${alt}">`,alt,aspect+' '+extra)
const idx=(i,text)=>`<div class="label">${numbers(i+1)}　/　${text}</div>`
const grid=(items,fn,style='tri')=>`<div class="grid ${style}">${items.map(fn).join('')}</div>`
const triple=(fn,cls='tri')=>grid([0,1,2],fn,cls)
const meta=txt=>`<p class="note">${txt}</p>`
const actions=html=>`<div class="actions">${html}</div>`
const shot=i=>'gallery/0'+(i+1)
const gallery=i=>pic(shot(i)+'-end',moves[i]+'末帧，'+uses[i])
let num=0,content=''
function pg(name,english,title,html,style=''){
 const n=++num
 const header=`<header><b>${numbers(n)}<span> / 21</span></b><span>${english}</span><span class="tag">${n===1?'HIGGSFIELD DoP　·　展厅版':name}</span></header>`
 content+=`<section id="p${n}" class="chapter ${style}" data-title="${name}" tabindex="-1"${style.includes('dark')?' data-hf-dark':''} aria-label="第 ${n} 章，${name}"><div class="inner">${header}${title?'<h2>'+title+'</h2>':''}${html}</div></section>`
}
pg('封面','MOVE THE FRAME','',`
 <h1 class="sr">Higgsfield DoP · Move the Frame</h1>
 ${pic('artwork/01-Move','Move the Frame 主视觉，人物侧脸与银耳饰','wide','hero')}
 <div class="intro"><div><h2>一件银饰，三种运镜。</h2><p>展厅版设计档案，收录早期视觉与剪辑决策。新版影片、社媒系列和可编辑模板见项目首页。</p></div><div class="indexLinks">${[[9,'工作台路径'],[13,'声音设计'],[16,'传播延展']].map(([n,label])=>`<a href="#p${n}"><b>${numbers(n)}</b>${label}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></a>`).join('')}</div></div>
 <div class="footline"><span>品牌视觉　/　产品演示　/　动态与声音</span><span>轻触图片查看整图</span></div>`,'cover')
pg('三镜对照','CAMPAIGN FILM','先选想看的，再选怎么拍。',triple(i=>`<article>${gallery(i)}${idx(i,en[i])}<h3>${moves[i]}，${uses[i]}</h3><button type="button" class="preset" data-hf="path" data-hf-small data-shot-id="${i}" data-play="0${i+1}-guide" aria-haspopup="dialog" aria-label="看${moves[i]}预设的六秒静音演示">看${moves[i]}演示</button></article>`)+
 actions(play('film-30','展厅版 30 秒')+play('social-12','12 秒竖版','ghost')+hear(3,'听运镜音效'))+
 meta('工作台取自公开界面。镜头来自本地三维预演，未在 Higgsfield 中生成。'),'dark')
pg('创意简报','BRIEF','',`<div class="grid split"><div class="brief"><h2>照片选好了。<br>镜头怎么选？</h2><p class="lead">第一次做图生视频的人，往往知道想让观众看到什么，却未必熟悉运镜术语。</p><p>用一个中文问题连接工作台里的英文预设。想看银饰的切面、弯折，还是完整轮廓？</p><div class="rule"><h3>固定银雕，只改变机位。</h3>${meta('设计假设　/　首次制作产品短片的品牌内容创作者')}</div></div>${pic('gallery/02-print','弧移中的银雕，开口两端逐渐交错','portrait')}</div>`)
pg('参考与选择','FIELD NOTES','三个参考，三个设计决定。',grid([
 [3,'让开口承担叙事','银环两端从侧面看会交叠。让镜头向左绕行，银面的厚度就露出来了。','gallery/02-mid'],
 [6,'把机位数据画出来','根据相机坐标标记位置。拖动时间轴时，亮点随镜头移动，方便定位变化。','site/checks/compare'],
 [2,'让菜单和结果同框','把每个预设和一段示意放在一起。保留真实分组和名称，便于看完影片后回到工作台查找。','review/guide-0760']
],([r,b,d,img],i)=>`<article>${pic(img,b,i===1?'desktop':'wide')}<h3>${b}</h3><p>${d}</p>${reference(r)}</article>`)+meta('图片展示本项目的设计应用。以上链接指向参考原作，项目主页收录 14 个参考。'))
pg('人物与选片','CASTING','哪种侧脸能让人先看到耳饰？',`<div class="grid duo"><article>${pic('assets/cast','三张时装人像备选','cast')}${idx(0,'IMAGEGEN　·　备选')}<h3>保留三种气质。</h3><p>正面眼神强，耳饰却贴着边缘。深色背景衬出金属，逆光背影留下轮廓。三张留作片尾组照。</p></article><article>${pic('assets/finish','浅灰背景与银耳夹侧脸定稿','cast')}${idx(1,'SELECTED　·　定稿')}<h3>让视线落向标题。</h3><p>浅灰侧脸承接原有服装与背景。耳夹完整露出，左侧能容纳标题，竖版也能留住银面的高光。</p></article></div>`,'dark')
pg('精修与建模','FORM STUDY','让镜头绕过去，开口才看得清。',grid([
 [['assets/muse','原始侧脸'],['assets/finish','二次生成'],'在银面上留一道深色反光。','加厚上端切面，拉开下沿与皮肤的明暗差。二次生成也改变了发丝和肤质，可打开整图对照。'],
 [['gallery/review/form-A/01-start','下方开口'],['gallery/01-start','上方开口'],'把耳饰重新建成空间雕塑。','第一版像规则圆环。第二版加大扭转，把开口移到上方，让推近的落点和弧移中的遮挡更清楚。']
],([a,b,title,txt],i)=>`<article><div class="pair">${[a,b].map(([src,alt],j)=>`<figure>${pic(src,alt,'square',i?'sculpt':'ear')}<figcaption>${j?'B':'A'}　${alt}</figcaption></figure>`).join('')}</div><h3>${title}</h3><p>${txt}</p></article>`,'duo'))
pg('角度海报','KEY VISUAL','',pic('artwork/03-Arc','向左弧移 75° 的角度海报')+`<div class="folio"><h3>把 75° 变成主标题。</h3><p>镜头绕到左侧，银雕的开口与厚度进入视野。角度取自本地相机轨迹，不能直接当作平台参数。</p></div>`,'dark')
function trajectory(i){
 const pts=window.pathdata.points[i].map(([x,y])=>[40+x*278,24+y*96])
 let drawing=`<polyline points="${pts.join(' ')}"/>`
 for(let k of [24,48,72,96]){
  const [a,b]=pts[k],[u,v]=pts[k-1],angle=Math.atan2(b-v,a-u)+Math.PI/2,dx=8*Math.cos(angle),dy=8*Math.sin(angle)
  drawing+=`<path d="M${a-dx} ${b-dy}L${a+dx} ${b+dy}" stroke-width="1.5"/>`
 }
 drawing+=[0,119].map(n=>`<circle cx="${pts[n][0]}" cy="${pts[n][1]}" r="6.5" fill="${n?key:'#101113'}"/>`).join('')
 return `<svg viewBox="0 0 358 144" fill="none" stroke="${key}" stroke-width="3" role="img" aria-label="${moves[i]}机位轨迹">${drawing}</svg>`
}
pg('轨迹系统','CAMERA LANGUAGE','把五秒钟，画成一条线。',triple(i=>`<article class="track">${expand(trajectory(i),moves[i]+'轨迹','path')}<h3>${['位移 7.83 m','水平转角 75°','升高 11.43 m'][i]}</h3>${pic('review/type-'+['0148','0452','0755'][i],moves[i]+'动态字标')}<p>${['字随推近放大','字随弧线横移','字随镜头上升'][i]}</p></article>`)+
 actions(play('motion-type-09','9 秒动态字标'))+meta('每条原始轨迹长 5 秒，共 120 帧。空心点是起点，实心点是终点，短线每秒一格。各轴分别归一化，字标将每条轨迹压缩到 3 秒。'),'dark')
pg('工作台路径','PRODUCT PATH','同一首帧，三种预设。',`
 <div class="grid pathLayout"><div>${pic('proof/01-workspace','Higgsfield 公开中文工作台中的运镜菜单','wide','workspace')}${meta('公开中文工作台截图　/　Higgsfield Standard')}</div>
 <ol class="steps"><li><h3>添加首帧</h3><div class="seed">${pic('gallery/01-start','三种机位共用的银雕首帧')}<p>放入同一张银雕图，让镜头成为主要变量。</p></div></li><li><h3>选择预设</h3><p>基础运镜控制 → 推近、Crane Up<br>史诗镜头控制 → Arc Left</p></li><li><h3>描述动作</h3><p>例如「银雕静止，镜头向切面推近」。每个预设单独描述。</p></li></ol></div>
 <div class="footline"><span>已核对公开菜单，上传与生成步骤为示意。</span>${link(window.cases[1][3],'官方使用指南')}</div>`)
pg('三组功能演示','THREE PRESETS','左边找入口，右边看变化。',triple(i=>`<article>${pic('review/guide-'+['0580','1180','1780'][i],moves[i]+'的操作与结果对照')}${idx(i,en[i])}<h3>${moves[i]} · ${uses[i]}</h3><p>${['金属切面逐渐充满画面，银面纹理和窗光变得清晰。','开口的两端从分离到交叠，藏在正面之后的厚度露出来。','机位上升，银环与地面刻度一起展开，空间关系变得清楚。'][i]}</p>${meta(['基础运镜控制 → 推近','史诗镜头控制 → Arc Left','基础运镜控制 → Crane Up'][i])}${play('0'+(i+1)+'-guide','静音演示 · 6 秒')}</article>`),'dark')
const cuts=[['0036','00.4','单镜弧移'],['0530','05.3','确认银雕首帧'],['0741','07.4','定位弧移分组'],['0937','09.4','推近入口'],['1571','15.7','观察弧移'],['1975','19.8','俯看全形'],['2546','25.5','同步对照'],['2731','27.3','AI 造型组照']]
pg('主片分镜','EDITING','先看完一次弧移，再拆开动作。',grid(cuts,([n,t,alt])=>`<figure>${pic('review/main-'+n,t+' 秒 · '+alt)}<figcaption><b>${t} s</b>${alt}</figcaption></figure>`,'story')+actions(play('film-30','播放完整主片'))+meta('30 秒　/　24 fps　/　05–08 秒操作段保留首帧与两组菜单，仅移动高亮框。配乐改编自乔普林《枫叶拉格》1899 年印本。'))
pg('动态拆解','MOTION LAYERS','四秒弧移，何时把画面交给银雕？',pic('ae/timeline','向左弧移，界面与运镜在四秒内的图层切换')+`<div class="folio"><h3>入口与结果先同屏。</h3><p>第 12–16 秒，先让观众定位 Arc Left，再把三维预演展开至全屏。以片段起点为第 0 帧，第 35 至 53 帧完成展开，起止各留缓冲。轻触整图可查看分层与缓动曲线。</p></div>`,'dark')
pg('声音设计','SOUND DIRECTION','不看字幕，<em>能听出运镜吗？</em>',`<p class="introText">原版的弧移与升起都用了布料掠过的声音，配乐一响，两个动作容易听混。这次保留画面和配乐，把机位变化分别转成距离、方向与空间感。</p>`+
 triple(i=>`<article>${pic(shot(i)+'-print',moves[i]+'机位的银雕','portrait','soundFrame')}${idx(i,en[i])}<h3>${['推近，听距离','弧移，听方向','升起，听空间'][i]}</h3><p>${['靠近切面时，滑轨声由远及近，合焦声收在正中央。','开口两端逐渐交叠。衣料声从右向左掠过，余声留在左侧。','完整轮廓显现时，底座声退去，两侧的空气声渐渐展开。'][i]}</p>${hear(i,'试听'+moves[i]+' · 4 秒')}</article>`)+
 actions(hear(3,'连听三镜 · 12 秒')+play('sound-cut-24','24 秒纯拟音对照','ghost'))+meta('建议戴耳机。连听三镜对应主片 08–20 秒。24 秒对照片中，每个镜头先放原版 A，再放调整后 B，只保留拟音，两版统一提高 7 dB。'),'dark')
function levels(i){
 const cue=[51,48,52][i],bars=fx.chart[1][i].map(([db],j)=>{
  const h=1+54*Math.max(0,Math.min(1,(db+60)/40))
  return `<rect x="${j*4+1}" y="${32-h/2}" width="2.5" height="${h}" fill="${j===cue?key:'#e4e7e7'}"/>`
 })
 const grid=[1,2,3].map(k=>`<path d="M${96*k} 0v64" stroke="#4d5054"/>`).join('')
 return `<svg class="wave" viewBox="0 0 384 64" role="img" aria-label="${moves[i]}调整版拟音电平与剪辑提示点"><rect width="384" height="64" fill="#101113"/>${grid}${bars.join('')}<path d="M${cue*4+2} 0v64" stroke="${key}" stroke-width="3"/></svg>`
}
const still=(f,alt)=>pic('review/listening/frames/film-30-'+f,alt)
pg('声画配合','PICTURE & SOUND','让声音跟上画面的变化。',`<p class="introText">选中预设时，用轻触声确认操作。窗口展开后，让声音把注意力从菜单引向银饰。</p>`+
 triple(i=>`<article>${idx(i,['08–12 s　推近','12–16 s　向左弧移','16–20 s　升起'][i])}<div class="pair">${still([206,302,398][i],moves[i]+'的预设入口')}${still([243,336,436][i],moves[i]+'的声音落点')}</div>${expand(levels(i),moves[i]+'的拟音电平与提示点','levelGraph')}
 <h3><mark>${['10.125 s','14.020 s','18.167 s'][i]}</mark>${['中央合焦','经过正面','空间展开'][i]}</h3>
 <p>${['9.83 秒，视窗加速展开，镜筒开始摩擦。机位速度达到峰值时，合焦声与低音重合。','衣料声从右侧进入。镜头绕过开口时，声音穿过正面，随后向左侧消散。','离开底座后，近处的摩擦声减弱。银雕全形显露时，和声和两侧反射一起展开。'][i]}</p>
 ${hear(i,['听推近','听弧移','听升起'][i])}</article>`)+meta('B 版拟音每格对应一帧，柱高表示该帧平均电平，显示范围 −60 至 −20 dBFS。绿色标记为剪辑提示点所在帧，亮色时间标签给出准确落点。'))
const signed=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(2)
function arcPlot(){
 // Each group accumulates channel ENERGY, not decibel values. R minus L throughout.
 const x=41,r=353,cy=111,map=t=>x+(r-x)*(t-12)/4,y=d=>cy-d*6.6
 let s=`<svg class="plot" viewBox="0 0 384 245" role="img" aria-label="向左弧移两版拟音曲线，正值右侧更响，负值左侧更响"><rect width="384" height="245" fill="#16181a"/>`
 const [a,b]=fx.windows[2]
 s+=`<rect x="${map(a)}" y="15" width="${map(b)-map(a)}" height="194" fill="${key}" fill-opacity=".10"/>`
 for(let t=12;t<=16;t++)s+=`<path d="M${map(t)} 15V209" stroke="#3a3d40"/><text x="${map(t)}" y="233" text-anchor="middle">${t}s</text>`
 for(let k of [10,0,-10])s+=`<path d="M${x} ${y(k)}H${r}" stroke="${k?'#626568':'#ddd'}" stroke-dasharray="${k?'3 4':'0'}"/><text x="33" y="${y(k)+4.5}" text-anchor="end">${k===0?'0':k>0?'+10':'−10'}</text>`
 for(const j of [0,1]){
  const points=[]
  for(let k=0;k<24;k++){
   let L=0,R=0
   for(const [db,d] of fx.chart[j][1].slice(k*4,k*4+4)){
    const sum=10**(db/10),ratio=10**(d/10)
    L+=sum/(1+ratio);R+=sum*ratio/(1+ratio)
   }
   points.push(map(12+(k+.5)/6).toFixed(2)+','+y(10*Math.log10(R/L)).toFixed(2))
  }
  s+=`<polyline points="${points.join(' ')}" fill="none" stroke="${j?key:'#bcbfc6'}" stroke-width="${j?2.7:2}" stroke-dasharray="${j?'0':'5 5'}" stroke-linejoin="round" stroke-linecap="round"/>`
 }
 return s+'</svg>'
}
const leftWindow=fx.windows[2].map(t=>t.toFixed(2)).join('–')
pg('迭代与验证','SPATIAL FOLEY','让弧移的方向更清楚。',`
 <div class="grid stats">
  <div><p class="lead">原版能听见移动，方向却不够清楚。调整后，用相机转角控制声道音量和到达时间，延长经过正面后的左侧余声。</p>
   <div class="measure"><div class="label">左侧余声　/　${leftWindow} 秒</div>
   <div class="delta"><span><small>A　原版</small>${signed(fx.stats[0][2][1])}</span><b>→</b><span><small>B　调整后</small>${signed(fx.stats[1][2][1])}</span></div>
   <p>右声道减左声道，单位 dB。<br>数值越低，声音越偏左。</p></div>
   ${actions(hear(1,'同画面切换 A / B'))}
  </div>
  <figure><figcaption>弧移 · 右声道减左声道（dB）</figcaption>
    <div class="legend"><span>A 原版</span><span>B 调整后</span></div>
    ${expand(arcPlot(),'弧移 · 右减左（dB）','chart')}
    ${meta('正值表示右侧更响，负值表示左侧更响。阴影标出取样区间。曲线每点合并连续 4 帧，两项数字按整段取样独立计算。')}
  </figure>
 </div>
 <div class="grid reads">
  <article><h3>推近，留在中央。</h3><p>09.25–11.25 秒，调整版的右减左电平差为 ${signed(fx.stats[1][0][1])} dB。</p></article>
  <article><h3>弧移，从右到左。</h3><p>13.00–13.65 秒为 ${signed(fx.stats[1][1][1])} dB，至 ${leftWindow} 秒变为 ${signed(fx.stats[1][2][1])} dB。</p></article>
  <article><h3>升起，向两侧展开。</h3><p>17.15–17.65 秒与 18.45–19.10 秒，侧声道能量占比从 ${fx.stats[1][3][2]}% 增至 ${fx.stats[1][4][2]}%。</p></article>
 </div>
 ${meta('以上数据来自 48 kHz 双声道拟音分轨。侧声道能量反映左右差异，无法换算成实际高度。未开展真人辨识测试。')}`,'dark')
pg('系列海报','CAMPAIGN','同一银雕，三种取景。',triple(i=>`<figure>${pic('artwork/0'+(i+4)+'-Poster',moves[i]+'海报','portrait')}<figcaption>${numbers(i+1)}　/　${['切面','开口','全形'][i]}</figcaption></figure>`)+meta('竖版按对应机位重新取景，分别保留切面、交叠和完整外形。三张共用时间刻度，用摄影机的运动方向区分。'),'dark slate')
pg('互动专题','INTERACTIVE WEB','选中机位，找到预设入口。',`<div class="grid experience"><article>${pic('site/checks/desktop','专题桌面版，选择机位查看预设','desktop')}<h3>桌面悬停，手机点选。</h3><p>在标题内预览，选中后定位到对应的预设截图。</p></article><article>${pic('site/checks/mobile-compare','手机上的三屏同步对照','mobile')}<h3>拖一次，对照三镜。</h3><p>位置、轨迹与三种画面同时更新。</p></article></div>${actions('<a data-hf="frame" href="../site/index.html">打开交互专题</a>')}${meta('图片为桌面与手机浏览器模拟，交互请以当前专题为准。')}`)
pg('渠道延展','CHANNEL EDITS','先看效果，还是找入口？',`<div class="grid formats"><article>${pic('review/social-0030','竖版影片的银饰开场','vertical')}<h3>9∶16　竖版短片</h3><p>开头留出 3.5 秒给弧移，再将三个预设放在同一屏。</p>${play('social-12','播放竖版 · 12 秒')}</article><article>${pic('artwork/09-Notes','三组预设的运镜速查图','portrait')}<h3>3∶4　运镜速查图</h3><p>保留中文分组与英文名，便于在工作台中找到同一项。</p></article><article>${pic('artwork/07-Banner','专题横幅','banner')}<h3>3∶1　专题横幅</h3><p>只保留比较三种机位的邀请，入口指向专题。</p></article></div>`+actions('<a href="../campaign/index.html" data-hf="stack" data-samples="archive">查看新版社媒系列</a>'))
pg('组件复用','COMPONENT STUDY','同一个入口，如何换一个镜头？',pic('figma/board','推近组件与拉远复用实验')+`<div class="folio"><h3>用 120 帧验证复用。</h3><p>同一组件保留默认、悬停和选中三种状态。把推近镜头倒放，同步反转轨迹、替换文案，就能预演拉远。这里展示的是模板实验，Figma 插件与 AE 脚本仅做过模拟检查。</p></div>`+actions('<a href="../system/index.html" data-hf="frame">试用新版版式工具</a>'),'dark')
pg('反馈迭代','DESIGN REVIEW','让人看清银雕从哪里来。',grid([
 ['review/before/main-0328','初剪　03.28 s','从人像直接切入银雕。','AI 审阅指出，这样容易让人误以为上传一张照片，就能自动得到三维模型。'],
 ['review/main-0530','定稿　05.30 s','先看弧移，再读建模说明。','保留五秒完整弧移。第 5 至 8 秒标明银雕单独建模，两组菜单持续同屏，只移动高亮框。']
],([img,time,title,body],i)=>`<article>${pic(img,time+' 的操作界面')}${idx(i,time)}<h3>${title}</h3><p>${body}</p></article>`,'duo')+meta('对比来自项目迭代和 AI 审阅，尚无真人测试或商业投放数据。'))
pg('制作与署名','CREDITS','',`<div class="grid signoff">${pic('assets/finish','侧脸与银耳夹定稿','portrait','final')}
 <div><div class="signature" lang="en">MOVE<br><i>the</i><br>FRAME</div><h2>一件银饰，三种运镜。</h2>
 <p>我选定产品与时装科技方向，提出放慢开场、对齐声画、区分三种运镜音效的反馈。</p>
 <p>Codex 协助研究、设计、代码和音视频制作。人物由 ImageGen 创作，银雕与机位由 Three.js 预演。</p>${meta('非官方概念项目。未登录或消耗积分，未调用平台生成视频。')}</div></div>`,'dark')
document.querySelector('main').innerHTML=content
const dir=document.querySelector('#p13 .tri')
dir.before(dir.parentElement.querySelector('.actions'),dir.parentElement.querySelector(':scope > .note'))
const hero=document.querySelector('#p1 .hero')
const wrap=document.createElement('div');wrap.className='keyArt';hero.replaceWith(wrap);wrap.append(hero)
const paths=document.createElement('a');paths.className='heroAction';paths.setAttribute('aria-label','选择镜头，预览三条路径');paths.href='../site/index.html'
wrap.append(paths)
})()
