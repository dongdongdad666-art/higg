# Move the Frame · Higgsfield DoP

IJane 的独立概念设计作品集。以一件银饰为主体，用同一张首帧对照推近、向左弧移和升起三种运镜。项目收录品牌短片、交互专题、社媒物料、可编辑版式和声音设计过程。

[正式版 V4.2.2](https://move-the-frame.dongdongdad666.chatgpt.site/) · [V4.2.1 存档](https://move-the-frame.dongdongdad666.chatgpt.site/v421.html) · [首屏动效同步对比](https://move-the-frame.dongdongdad666.chatgpt.site/timing/) · [IJane 作品集](https://portfolio.szydym.com/)

## 在本机查看

这是静态网页，HTML、CSS、JavaScript、图像与影音素材，以及 GSAP 和 ScrollTrigger 均随项目提供，无需构建或生成服务账号。在仓库根目录启动本地静态服务，例如运行以下命令。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

打开 [本机首页](http://127.0.0.1:8000/)。也可以直接打开 `index.html`。发布到静态主机时请保留相对目录结构。

## 页面与源码

| 路径 | 内容 |
| --- | --- |
| [index.html](index.html) | 正式首页，使用 V4.2.2 的 B 版首屏 |
| [move/opening-b.js](move/opening-b.js) | 首屏文字时间轴，桌面约 2.44 秒，手机约 1.96 秒 |
| [move/arc.js](move/arc.js) | 从网格到银面、向左弧移 75° 的滚动演示 |
| [site/](site/) | 交互专题与运镜步骤 |
| [campaign/](campaign/) | 社媒系列与发布文案 |
| [system/](system/) | 可编辑版式与导出 |
| [gallery/](gallery/) | 三维预演 |
| [case/](case/) | 设计过程档案 |
| [v421.html](v421.html) | V4.2.1 原版首页，与正式版共用未变更的素材 |
| [timing/](timing/) | 两版首屏的同步回放、半速和逐帧查看 |

历史版本另存于 [v41/](v41/)、[v40/](v40/)、[v30/](v30/) 和 [v27/](v27/)。原 B 版预览地址 [opening-b.html](opening-b.html) 仍可打开。

页面在用户交互时结束首屏入场。直达章节、返回历史页面或开启系统的减少动态效果时，页面优先显示可阅读的内容。

本仓库收录已发布的网页源码及其运行资源。银雕画面来自本地三维预演，产品工作台用于流程示意。项目与 Higgsfield 官方无隶属关系。
