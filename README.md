# 具身智能图谱（Embodied AI Atlas）— 3D 宇宙星际演进图谱

在线体验地址：**https://escapist-coder.github.io/embodied-ai-atlas/**  
源代码仓库：**https://github.com/Escapist-coder/embodied-ai-atlas**  
内容与项目记忆指南：[CONTENT_GUIDE.md](./CONTENT_GUIDE.md)

一个**零服务器、零外部依赖、可直接托管在 GitHub Pages** 的可交互具身智能入门网站：
- **真空纯黑 3D 宇宙穿梭**：物理激光与景深粒子流、星云点阵流形轨迹、无边框整体缩放浮现文字、双主题（`深空星轨` / `星昼银白`）
- **顶部 2D 曲线分枝导航**：公共主干 `M1–M7` → `VLA 进阶 (A1–A4)` / `世界模型→WAM (B1–B4)` / `经验/新范式 (C1–C3)`，点击直达跃迁并本地自动保存进度
- **原创深空互动声景**：72 BPM Web Audio API 实时合成（零版权风险，默认开启，可手动静音）

## 页面结构

```text
具身智能图谱/
├── index.html          # 首页（白纸 5 层框架）：序章 + 2D 全景地图 + 入门主线 + 4 卫星板块 + 精选动态与误区澄清
├── prerequisites.html  # 前置知识入口（已预留 4 模块槽位与本地打卡接口）
├── roadmap.html        # 3D 第一视角演进道路 + 顶部 2D 曲线分枝导航地图（支持 ?node=<id> 直达）
├── papers.html         # 学术热点与论文跟进（分类筛选、节点映射、本地已读追踪）
├── career.html         # 进阶与求职三合一（#interview 面经考点 / #projects 分级项目 / #autumn 秋招清单）
├── css/
│   ├── styles.css      # 公共设计系统、首页框架与子页面样式
│   └── roadmap.css     # 3D 全屏画布、顶部 2D 地图 HUD 与分叉选择器样式
└── js/
    ├── roadmap-data.js      # 【路线核心配置】曲线分支拓扑、18 站里程碑与前置占位槽位
    ├── site-modules-data.js # 【扩展板块配置】背景路径、常见误区、学术热点、面经、项目与秋招清单
    ├── store.js             # 跨页面本地持久化（保存 3D 坐标、已经过、已学完、打卡/已读/收藏与 JSON 导入导出）
    ├── ui-shell.js          # 公共顶栏/移动导航、GitHub Star 与节点跳转标签组件
    ├── map2d.js             # 2D SVG 曲线分枝图（首页预览与 3D 顶栏复用）
    ├── road3d.js            # 纯 Canvas 2D 透视投影 3D 第一视角道路引擎（零 CDN 依赖）
    ├── roadmap-page.js      # 3D + 2D 联动控制、分叉选择与讲解抽屉
    ├── home.js              # 首页点云流形场、2D 地图预览、路径切换与进度同步
    ├── prerequisites.js     # 前置知识占位打卡接口
    ├── papers.js            # 学术热点筛选与已读追踪
    ├── career.js            # 面经考点 / 项目推荐 / 秋招清单标签切换与本地状态
    ├── canvas.js            # 首页点云动画画布
    └── markdown.js          # 零依赖安全 Markdown 渲染器
```

## 核心交互亮点

- **主页双入口**：简洁介绍 + 「前置知识与打卡」与「3D 演进路线」两大入口；若已开始走动，首页会自动显示上次停靠节点并一键继续。
- **第一视角 3D 道路（无需 WebGL / CDN）**：
  - `W` / `S`、`↑` / `↓` 或鼠标滚轮沿曲线行走；也可用底部「自动前进 / 按住前进」按钮。
  - 鼠标拖拽可左右环顾相邻分支。
  - 走到 **分叉口 05** 时，前方 3D 道路物理上分出 **分支 A / 分支 B / 分支 C** 三条曲线，支持键盘或按钮切换分支；往回走也能无缝退回主干。
  - 经过里程碑碑会自动记录 **「已经过」**，保存你走到哪条分支的哪个位置；刷新或从主页再进来都在原地。
  - 点击 3D 石碑或按 `E` 弹出右侧讲解抽屉（内置 Markdown 草稿编辑与一键复制片段，可标记 **「已学完」**）。
  - 支持右上角 **纸质白 / 暗室黑** 主题切换。
- **顶部 2D 曲线分枝导航图**：
  - 实时脉冲光标跟随你的 3D 位置在贝塞尔曲线上滑动。
  - 三种状态一眼区分：空心（未经过）、实心深墨（已经过）、光学橙（已学完）。
  - 点击 2D 地图上**任意节点**即可平滑瞬移至对应分支的 3D 路口。
  - 支持「展开地图」视图。

## 本地预览与免费部署

本地预览：
```bash
cd /Users/yongdachen/具身智能图谱
python3 -m http.server 8123
```
打开 `http://127.0.0.1:8123`。

免费部署到 **GitHub Pages**：推送到 GitHub 公开仓库后，进入 **Settings → Pages → Deploy from a branch → main / (root)**，保存即可获得免费 HTTPS 域名。

## 后续怎么填内容？

所有待填充内容都集中在 [js/roadmap-data.js](js/roadmap-data.js)：
- 改 `BRANCHES`：重命名分支或调整 2D/3D 曲线形状、增删更多分枝。
- 改 `NODES`：修改标题、年份、说明、Markdown 讲解 `note` 或增加新节点。
- 改 `PREREQ_SLOTS`：填入正式前置知识模块与打卡清单。
