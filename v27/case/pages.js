(()=>{
const t=(x,y,w,body,style='',cls='body')=>'<div class="'+cls+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;'+style+'">'+body+'</div>'
const photo=(f,x=0,y=0,w=1920,h=1080,s='')=>'<img src="../'+f.replace(/\.(png|jpg)$/,'.webp')+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;'+s+'" alt="">'
const cut=(f,x,y,w,h,nw,nh,xx,yy)=>t(x,y,w,photo(f,-xx,-yy,nw,nh),'height:'+h+'px','cut')
const h=(x,y,w,html,size=88,style='')=>t(x,y,w,html,'font-size:'+size+'px;'+style,'head')
const cap=(x,y,w,html,size=40)=>t(x,y,w,html,'font-size:'+size+'px','cap')
const meta=(x,y,w,html,style='')=>t(x,y,w,html,style,'meta')
const data=(x,y,w,html,style='')=>t(x,y,w,html,style,'tag')
const eng=(x,y,w,html,size=102,style='')=>t(x,y,w,html,'font-size:'+size+'px;'+style,'eng')
const call=(url,txt)=>'<a class="link" href="'+url+'" target="_blank" rel="noopener">'+txt+' ↗</a>'
const ref=i=>call(cases[i][3],cases[i][1]+'  /  '+cases[i][2])
const row=(x,y,w)=>t(x,y,w,'','','stroke')
const play=(n,txt,black=false)=>'<button class="action '+(black?'black':'')+'" data-play="'+n+'">▶　'+txt+'</button>'
const listen=(n,txt)=>'<button class="action listenAction" type="button" data-listen="'+n+'">▶　'+txt+'</button>'
const mark=a=>'<span class="mark">'+a+'</span>'
const ink='#101113',lime='#d4ff38',pale='#f5f5f3'
const proof=n=>'review/main-'+n+'.jpg'
const mv=['DOLLY IN','ARC LEFT','CRANE UP'],cns=['推近','向左弧移','升起'],see=['看细节','看结构','看全形']
const track=(i,x,y,w,h,col=ink)=>{
 const pts=pathdata.points[i].map(([a,b])=>[w*a,h*b]),pair=k=>pts[k].join(',')
 let s='<svg style="left:'+x+'px;top:'+y+'px" width="'+w+'" height="'+h+'" fill="none" stroke="'+col+'" stroke-width="5"><polyline points="'+pts.join(' ')+'"/>'
 for(let k of [24,48,72,96]){const [a,b]=pts[k],[u,v]=pts[k-1],an=Math.atan2(b-v,a-u)+Math.PI/2,dx=15*Math.cos(an),dy=15*Math.sin(an);s+='<line x1="'+(a-dx)+'" y1="'+(b-dy)+'" x2="'+(a+dx)+'" y2="'+(b+dy)+'" stroke-width="3"/>'}
 for(let k of [0,119])s+='<circle cx="'+pts[k][0]+'" cy="'+pts[k][1]+'" r="12" fill="'+(k?col:ink)+'"/>'
 return s+'</svg>'}
let body='',num=0
function pg(name,en,html,style=''){
 const id=++num,idx=('0'+id).slice(-2)
 body+='<section data-title="'+name+'" class="'+style+'" id="p'+id+'">'+(en?'<header><span>'+en+'</span><span>HIGGSFIELD　　 '+idx+' / 21</span></header>':'')+html+'</section>'
}
pg('封面','',photo('artwork/01-Move.png'))
pg('三镜对照','CAMPAIGN FILM',h(72,140,1750,'先选想看的，再选怎么拍。',90)+
[0,1,2].map(i=>{
 let x=76+i*595
 return photo('gallery/0'+(i+1)+'-end.jpg',x,288,578,396,'object-position:'+(i?'50%':'65%')+' 50%')+
 data(x,713,530,'0'+(i+1)+'　/　'+mv[i],'color:'+lime)+h(x-2,772,575,cns[i]+'，'+see[i],55)
}).join('')+row(76,879,1768)+t(76,930,1050,play('film-30','30 秒主片')+play('social-12','12 秒竖版',true)+listen(3,'听运镜音效'),'','online')+
 t(77,932,980,'<a href="#p11" class="link">看分镜 → 11</a>　　 <a href="#p13" class="link">声音设计 → 13</a>　　 网页版可看成片、试听','','show tag')+meta(960,923,884,'独立概念设计　/　产品选择、视觉方向与迭代反馈<br>公开界面截图 · 本地三维预演 · 非 Higgsfield 生成结果','text-align:right'),'dark')
pg('创意简报','',photo('gallery/02-print.jpg',1066,0,854,1080)+data(77,76,915,'03　/　BRIEF　　　　　HIGGSFIELD DoP')+
 h(66,229,990,'照片选好了。<br>镜头怎么选？',126)+
 t(79,589,862,'想让人看清银饰的切面，还是理解它的弯折？给第一次做产品短片的创作者一个中文问题，把答案对应到工作台里的英文预设。','font-size:36px;line-height:1.5')+
 row(77,842,892)+cap(78,881,940,'保留同一件展品，只改变观看位置。',40)+meta(78,960,884,'设计假设　/　首次接触图生视频的品牌内容创作者'))
pg('参考与选择','FIELD NOTES',h(70,146,1790,'三个参考，三个设计决定。')+
 [[3,'让开口承担叙事','开口两端从侧面看会交叠。让镜头向左绕行，银面的厚度就露出来了。','gallery/02-mid.jpg'],[6,'把机位数据画出来','从相机坐标计算标记位置。拖动进度时，亮点与镜头一起移动，便于定位变化。','site/checks/compare.png'],[2,'让菜单和结果同框','每个预设对应一条独立示意。保留真实分组和名称，让看完影片的人可以回到工作台找到它。','review/guide-0760.jpg']].map(([r,b,d,img],i)=>{
 let x=76+595*i
 return photo(img,x,310,575,325)+cap(x,691,563,b,42)+t(x,763,542,d,'font-size:29px;line-height:1.52')+meta(x,953,568,ref(r),'font-size:22px')}).join('')+meta(76,1020,1790,'图为本项目的设计应用。点击来源查看原作。完整研究含 12 个参考。','font-size:23px'))
pg('人物与选片','',photo('assets/cast.png',0,0,1008,701)+photo('assets/finish.png',1018,0,902,701,'object-position:100% center')+
 data(61,752,891,'05　/　CASTING　　 IMAGEGEN　·　备选')+
 cap(61,825,875,'哪张脸能让人看到耳饰？',53)+
 t(61,915,906,'正面眼神强，耳饰却贴着边缘。深色背景衬出金属，逆光背影则留下轮廓。三张留作片尾组照。','font-size:29px')+
 data(1070,752,762,'04　　 /　　 SELECTED','color:'+lime)+cap(1069,825,796,'让视线落向标题。',53)+
 t(1070,915,775,'浅灰侧脸承接原有服装和背景。耳夹完整露出，左侧可以容纳标题，竖版仍能保留银面。','font-size:29px'),'dark')
pg('精修与建模','FORM STUDY',h(73,140,1790,'让镜头绕过去，开口才看得清。',82)+
 cut('assets/muse.png',77,289,423,432,2630,1753,1980,422)+cut('assets/finish.png',511,289,423,432,2630,1753,1980,422)+
 photo('gallery/review/form-A/01-start.jpg',957,289,431,432)+photo('gallery/01-start.jpg',1399,289,442,432)+
 ['A   /   原始侧脸','B   /   二次生成','A   /   下方开口','B   /   上方开口'].map((a,i)=>data([78,512,958,1400][i],744,416,a)).join('')+
 cap(77,835,825,'在银面上留一道深色反光。',42)+cap(958,835,895,'把平面耳饰重新建成空间雕塑。',42)+
 t(77,911,815,'加厚上端切面，拉开下沿和皮肤的明暗差。二次生成也改变了发丝和肤质，保留原图供比对。','font-size:29px')+
 t(958,911,872,'第一版像规则圆环。第二版加大扭转，把开口移到上方，让推近的落点与弧移中的遮挡更清楚。','font-size:29px'))
pg('角度海报','',photo('artwork/03-Arc.png'))
pg('轨迹系统','CAMERA LANGUAGE',h(68,143,1510,'把五秒钟，画成一条线。',88)+
 t(1430,150,435,play('motion-type-09','动效字标  09″'),'text-align:right','online')+t(1380,190,455,'5 SEC　 /　120 FRAMES','text-align:right;color:'+lime,'show tag')+
 [0,1,2].map(i=>{
 const x=77+i*597
 return row(x,297,564)+track(i,x+122,338,313,119,lime)+photo('review/type-'+['0148','0452','0755'][i]+'.jpg',x,581,564,317,'outline:1px solid #44484c')+
 data(x,508,580,['位移  7.83 m','水平转角  75°','升高  11.43 m'][i],'color:'+lime)+
 meta(x,914,558,['一起靠近　/　字随推近放大','向左绕行　/　字随弧线横移','抬高视点　/　字随镜头上升'][i])
 }).join('')+row(77,978,1762)+meta(77,995,1790,'空心点是起点，实心点是当前机位，短线每秒一格。各轴分别归一化，数值来自本地相机，未对应产品参数。'),'dark')
pg('工作台路径','PRODUCT PATH',h(70,144,1800,'同一首帧，分三个预设演示。',80)+
 photo('proof/01-workspace.jpg',77,294,1110,624)+
 t(593,476,113,'','height:40px;border:4px solid #D4FF38')+t(706,476,112,'','height:40px;border:4px solid #F5F5F3')+
 data(1251,295,560,mark('01')+'　添加首帧')+photo('gallery/01-start.jpg',1252,366,218,125)+t(1501,373,326,'放入同一张银雕图。<br>镜头是主要变量。','font-size:28px')+
 row(1251,538,580)+data(1251,573,580,mark('02')+'　选择预设')+t(1251,632,588,'基础运镜控制　→　推近、Crane Up<br>史诗镜头控制　→　Arc Left','font-size:29px')+
 row(1251,757,580)+data(1251,789,580,mark('03')+'　描述动作')+
 t(1251,852,570,'例如「银雕静止，镜头向切面推近」。每个预设单独描述。','font-size:29px')+
 meta(76,978,1780,'公开中文工作台截图　/　Higgsfield Standard　　·　　只核对公开菜单，上传与生成步骤为示意。　　　'+call(cases[1][3],'官方使用指南')))
pg('三组功能演示','THREE PRESETS',h(68,136,1595,'左边找入口，右边看变化。',78)+
 [0,1,2].map(i=>{let x=77+i*591
 return photo('review/guide-'+['0580','1180','1780'][i]+'.jpg',x,286,575,323,'outline:2px solid #434649')+
 data(x,664,570,mark('0'+(i+1))+'　'+mv[i])+
 cap(x,733,568,['推近 · 看细节','向左弧移 · 看结构','升起 · 看全形'][i],46)+
 t(x,817,520,['银面切口逐渐充满画面，金属纹理和窗光变得清晰。','开口的两端从分离到交叠，原来藏在正面之后的厚度露出来。','机位上升，银环和地面的刻度一同展开，空间关系更清楚。'][i],'font-size:28px')+
 t(x,957,560,play('0'+(i+1)+'-guide','静音演示　6 秒'), '','online')+t(x,955,562,['基础运镜控制　→　推近','史诗镜头控制　→　Arc Left','基础运镜控制　→　Crane Up'][i],'','show meta')}).join(''),'dark')
pg('主片分镜','EDITING',h(68,141,1754,'先看完一次弧移，再拆开动作。',80)+
 [['0036','00.4　/　单镜弧移'],['0530','05.3　/　确认银雕首帧'],['0741','07.4　/　定位弧移分组'],['0937','09.4　/　推近入口'],['1571','15.7　/　观察弧移'],['1975','19.8　/　俯看全形'],['2546','25.5　/　同步对照'],['2731','27.3　/　AI 造型组照']].map(([n,cap0],i)=>{
 let x=77+i%4*445,y=279+331*Math.floor(i/4);return photo(proof(n),x,y,427,240)+meta(x,y+260,433,cap0,'font-size:24px;color:#151617')
 }).join('')+
 row(77,944,1764)+meta(77,978,1780,'30 秒　/　24 fps　/　推近听镜筒，弧移听方向，升起听空间展开。配乐改编自乔普林《枫叶拉格》1899 年印本。'))
pg('动态拆解','',photo('ae/timeline.png'))

// Three pages of sound direction in the same narrative as the product demo.
// The time marks are edit decisions. Measured curves come from the actual WAVs.
const still=f=>'review/listening/frames/film-30-'+f+'.jpg'
const fx=window.fieldData

function waveStrip(i,x,y,w,height){
 const bins=fx.chart[1][i],step=w/bins.length,base=height/2
 let svg='<svg aria-label="逐帧拟音电平" style="left:'+x+'px;top:'+y+'px" width="'+w+'" height="'+height+'"><rect width="'+w+'" height="'+height+'" fill="#101113"/>'
 for(let n=1;n<4;n++)svg+='<path d="M'+(step*n*24)+' 0v'+height+'" stroke="#42454a" stroke-width="2"/>'
 const cue=[51,48,52][i]
 bins.forEach(([db],j)=>{
  let size=4+(height-20)*Math.pow(Math.max(.01,Math.min(1,(db+56)/31)),1.53)
  let color=Math.abs(j-cue)<=2?lime:'#ebece6'
  svg+='<rect x="'+(j*step+1.4).toFixed(1)+'" y="'+(base-size/2).toFixed(1)+'" width="'+(step-2.7).toFixed(1)+'" height="'+size.toFixed(1)+'" fill="'+color+'"/>'
 })
 let a=(cue+.5)*step
 svg+='<path d="M'+a+' 0v'+height+'" stroke="'+lime+'" stroke-width="2.4"/><path d="M'+(a-7)+' 0h14l-7 9z" fill="'+lime+'"/>'
 return svg+'</svg>'
}
pg('声音设计','SOUND DIRECTION',
 h(69,166,790,'不看字幕，<br><span style="color:'+lime+'">能听出运镜吗？</span>',101,'line-height:1.2')+
 t(77,474,697,'上一版的弧移和升起都用了布料掠过的声音。配乐一响，两种运动就容易听混。','font-size:35px;line-height:1.52')+
 t(77,649,680,'保留画面和配乐。把机位的远近、转角和升高，分别转换成听得见的变化。','font-size:32px;color:#c7c9cc;line-height:1.56')+
 row(77,845,661)+t(77,897,750,listen(3,'连听三镜　12 秒'),'','online')+
 t(77,895,752,'<a class="link" href="#p14">看声音落点 → 14</a>　　<a class="link" href="#p15">看版本对比 → 15</a>','font-size:28px;color:'+lime,'show tag')+
 meta(77,996,750,'主片 08–20 秒　/　建议使用双耳耳机','font-size:24px')+
 [0,1,2].map(i=>{
 const y=138+300*i
 return photo('gallery/0'+(i+1)+'-print.jpg',858,y,307,265,'object-position:50% '+[36,50,45][i]+'%')+
 data(1209,y+9,615,'0'+(i+1)+'　/　'+mv[i],'font-size:25px;color:'+lime)+
 cap(1206,y+68,637,['推近，听距离','弧移，听方向','升起，听空间'][i],51)+
 t(1209,y+156,598,[
 '观察切面时，滑轨声由远及近。合焦声收在正中央。',
 '开口两端逐渐交叠。衣料声从右向左掠过，余声留在左侧。',
 '完整轮廓显现时，底座声退去。两侧的空气声渐渐展开。'][i],'font-size:30px;line-height:1.5')+
 (i===2?'':row(1208,y+280,631))
 }).join(''),'dark')
pg('声画配合','PICTURE & SOUND',
 h(69,134,1745,'让声音跟上画面的变化。',79)+
 t(78,249,1755,'选中预设时，轻触声确认操作。窗口展开后，让声音把注意力从菜单引向银饰。','font-size:32px')+
 [0,1,2].map(i=>{
 let x=77+i*598,w=567,start=8+4*i
 return row(x,342,w)+
 data(x,362,w,['08–12 s　/　推近','12–16 s　/　向左弧移','16–20 s　/　升起'][i],'font-size:31px')+
 photo(still([206,302,398][i]),x,427,278,156)+photo(still([243,336,436][i]),x+286,427,281,156)+
 waveStrip(i,x,591,w,94)+
 data(x,719,w,mark(['10.125 s','14.020 s','18.167 s'][i])+'　'+['中央合焦','经过正面','空间展开'][i],'font-size:29px')+
 t(x,788,w-5,[
 '9.83 秒，视窗加速展开，镜筒开始摩擦。机位速度达到峰值时，合焦声与低音重合。',
 '衣料声从右侧进入。镜头绕过开口时，声音穿过正面，随后向左侧消散。',
 '镜头离开底座，近处的摩擦声减弱。银雕全形显露时，和声和两侧反射一起展开。'
 ][i],'font-size:28px;line-height:1.45')+
 t(x,954,w,listen(i,['听推近','听弧移','听升起'][i]),'','online')+
 t(x,965,w,['第 243 帧　/　切面靠近','第 336 帧附近　/　视角转过','第 436 帧　/　地面环线显露'][i],'font-size:25px;','show meta')
 }).join('')+
 meta(77,1033,1780,'拟音轨每格一帧，柱高表示电平，绿色标记为剪辑提示点。24 fps，帧号从零开始。','font-size:22px'))
function azPlot(){
 const w=1044,h=442,x=72,end=1000,cy=221
 let el='<svg aria-label="弧移片段左右电平差" width="'+w+'" height="'+h+'" style="left:800px;top:342px">'
 for(let sec=0;sec<5;sec++){let a=x+(end-x)*sec/4
 el+='<path d="M'+a+' 36V394" stroke="#484a4e" stroke-width="1.7"/>'
 el+='<text x="'+a+'" y="430" text-anchor="middle" font-family="Consolas" font-size="24" fill="#d4d5d5">'+(12+sec)+'s</text>'}
 for(let l of [-10,0,10]){
 const y=cy-14.5*l
 el+='<path d="M'+x+' '+y+'H'+end+'" stroke="'+(l===0?'#dedfdd':'#56595d')+'" stroke-width="'+(l===0?2:1.4)+'" stroke-dasharray="'+(l===0?'0':'6 6')+'"/>'
 el+='<text x="'+(x-14)+'" y="'+(y+8)+'" text-anchor="end" font-family="Consolas" font-weight="700" font-size="24" fill="#dcdddc">'+(l>0?'+':'')+l+'</text>'
 }
 for(const j of [0,1]){
 const bins=fx.chart[j][1],pts=[]
 for(let i=0;i<24;i++){
  const group=bins.slice(i*4,i*4+4);let L=0,R=0
  group.forEach(([db,d])=>{let e=10**(db/10),r=10**(d/10);L+=e/(1+r);R+=e*r/(1+r)})
  const delta=10*Math.log10(R/L)
  const a=x+(i+.5)*(end-x)/24,y=cy-14.5*delta
  pts.push(a.toFixed(2)+','+y.toFixed(2))
 }
 el+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+(j?lime:'#bcbec2')+'" stroke-width="'+(j?6:3.8)+'" stroke-linecap="round" stroke-linejoin="round" '+(j?'':'stroke-dasharray="11 10"')+'/>'
 }
 return el+'</svg>'
}
pg('迭代与验证','A / B　　SPATIAL FOLEY',
 h(70,138,1780,'让弧移的方向更清楚。',81)+
 t(78,292,617,'旧版能听见移动，方向却不清楚。','font-size:35px;line-height:1.45')+
 t(78,432,626,'用相机转角控制左右声道的音量和到达时间。声音穿过画面后，延长左侧的衣料余声。','font-size:31px;line-height:1.55;color:#d1d2d3')+
 row(78,636,605)+
 data(78,665,645,'左侧余声　/　14.45–15.10 秒','font-size:25px;color:#c8c9c9')+
 eng(70,719,654,'0.76 → <span style="color:'+lime+'">10.26</span>',92)+
 meta(80,833,661,'左声道相对右声道的电平差　/　dB','font-size:24px')+
 data(868,294,972,'弧移　/　右声道减左声道 · dB','font-size:26px')+
 data(1430,294,415,'<span style="color:#c6c7cb">┄ A  原版</span>　　 <span style="color:'+lime+'">━ B  新版</span>','font-size:26px;text-align:right')+
 azPlot()+meta(871,810,971,'曲线高于中线时右侧更响，低于中线时左侧更响。每点取连续四帧。','font-size:25px')+
 row(77,908,1762)+t(77,945,635,listen(1,'同画面对比　A / B'),'','online')+
 t(78,941,670,'24 秒纯拟音对比<br>每个镜头先听 A，再听 B。','font-size:27px;color:'+lime,'show tag')+
 meta(812,943,1024,'固定画面和配乐，比较修改前后的拟音。三屏同时播放时，共用一层环境声。<br>测量值描述双声道电平差。未开展真人辨识测试。','font-size:25px'),'dark')

pg('系列海报','',t(0,0,1920,'','height:1080px;background:#232425')+
 [0,1,2].map(i=>photo('artwork/0'+(4+i)+'-Poster.png',50+i*612,132,596,795)).join('')+
 data(50,53,1200,'16　/　CAMPAIGN　　　　　同一银雕，看切面、看开口、看全形。')+
 meta(53,974,1791,'竖版画面按对应机位重新取景，分别保留切面、交叠和完整外形。三张共用时间刻度，用摄影机的运动方向区分。'),'dark')
pg('互动专题','INTERACTIVE WEB',h(68,142,1815,'选中机位，找到预设入口。',78)+
 photo('site/checks/desktop.png',77,293,1090,621,'object-position:top;object-fit:contain;background:#f5f5f3')+
 photo('site/checks/mobile-compare.png',1195,293,322,661,'object-position:top;object-fit:cover')+
 h(1553,304,296,'01',56)+cap(1555,383,298,'悬停预演',35)+t(1554,444,287,'在标题内预览，点选后定位对应的预设截图。','font-size:27px')+
 h(1553,649,296,'02',56)+cap(1555,730,297,'同步对照',35)+t(1554,789,287,'拖一次进度条，三种画面和轨迹同时定位。','font-size:27px')+
 meta(77,965,1060,'桌面与手机浏览器模拟　/　25 种宽度　/　点击顶部「交互专题」')+
 t(1556,955,285,call('../site/index.html','打开专题'),'','online tag'))
pg('渠道延展','CHANNEL EDITS',photo('review/social-0030.jpg',79,174,449,799)+photo('artwork/09-Notes.png',550,174,598,799)+
 cap(1210,172,620,'先看效果，还是找入口？',50)+
 t(1211,285,592,'竖版让弧移走满 3.5 秒，再把三个预设排在同一屏。镜头慢下来，选择更好找。','font-size:31px')+
 t(1211,472,592,'收藏图先给路径。保留中文分组与英文名，回到工作台仍能找到同一项。横幅只邀请用户比较。','font-size:31px')+
 photo('artwork/07-Banner.png',1210,671,614,205)+
 meta(81,999,435,'9∶16　/　12 秒竖版')+meta(550,999,582,'3∶4　/　运镜速查图')+
 t(1212,914,570,play('social-12','播放 12 秒'),'','online')+
 meta(1211,927,594,'3∶1　/　专题横幅','text-align:right'))
pg('组件复用','',photo('figma/board.png'))
pg('反馈迭代','DESIGN REVIEW',h(69,142,1830,'别让人以为软件会自动建模。',77)+
 photo('review/before/main-0328.jpg',78,291,864,486)+photo('review/main-0530.jpg',973,291,864,486)+
 data(77,816,860,'01　/　初剪　03.28 s')+data(972,816,868,mark('02')+'　/　定稿　05.30 s')+
 t(77,882,843,'初剪从耳饰直接切到银雕。AI 审阅指出，这样容易让人误以为上传照片就能得到模型。','font-size:29px')+
 t(973,882,851,'开场保留一次完整弧移。第 5 秒明确说明银雕单独建模，两个预设分组同屏，只移动高亮框。尚未进行真人测试。','font-size:29px'))
pg('制作与署名','',photo('assets/finish.png',0,0,961,1080,'object-position:96% 50%')+
 data(1030,72,800,'HIGGSFIELD DoP　　 /　　 独立概念项目','color:'+lime)+
 eng(1025,225,847,'MOVE',149)+
 t(1031,343,690,'the','font-size:136px;color:'+lime,'serif')+
 eng(1021,474,851,'FRAME',150)+
 cap(1034,719,815,'一件银饰，三种运镜。',51)+
 row(1036,822,797)+
 t(1038,844,790,'我选定产品与时装科技方向，提出放慢开场、对齐声画和区分三种运镜音效的反馈。Codex 协助研究、设计、代码与音视频制作。人物由 ImageGen 创作，机位由 Three.js 预演。','font-size:25px;color:#ededed;line-height:1.45')+
 meta(1039,1011,802,'未登录或消耗积分　/　无真人测试与投放数据','font-size:23px'),'dark')
document.querySelector('main').innerHTML=body
})()
