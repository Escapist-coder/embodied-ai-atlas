# 具身智能图谱（Embodied AI Atlas）— 3D + 2D 交互骨架版

在线体验地址：**https://escapist-coder.github.io/embodied-ai-atlas/**  
源代码仓库：**https://github.com/Escapist-coder/embodied-ai-atlas**

一个**零服务器、零外部依赖、可直接托管在 GitHub Pages** 的具身智能入门网站骨架。

## 页面结构

```text
具身智能图谱/
├── index.html          # 主页：介绍 + 双入口（前置知识 / 3D 演进路线）+ 上次进度续读
├── prerequisites.html  # 前置知识入口（已预留模块槽位与本地打卡接口）
├── roadmap.html        # 3D 第一视角演进道路 + 顶部 2D 曲线分枝导航地图
├── css/
│   ├── styles.css      # 公共设计系统、首页与前置页样式
│   └── roadmap.css     # 3D 全屏画布、顶部 2D 地图 HUD 与分叉选择器样式
└── js/
    ├── roadmap-data.js # 【唯一核心配置】曲线分支拓扑、里程碑节点与前置占位槽位
    ├── store.js        # 跨页面本地持久化（保存 3D 坐标、已经过、已学完、草稿与 JSON 导入导出）
    ├── map2d.js        # 顶部 SVG 曲线分枝图（实时同步光标、状态标识、点击跳转）
    ├── road3d.js       # 纯 Canvas 2D 透视投影 3D 第一视角道路引擎（零 CDN 依赖）
    ├── roadmap-page.js # 3D + 2D 联动控制、分叉选择与讲解抽屉
    ├── home.js         # 首页点云流形场、动词轮换与进度同步
    ├── prerequisites.js# 前置知识占位打卡接口
    ├── canvas.js       # 首页点云动画画布
    └── markdown.js     # 零依赖安全 Markdown 渲染器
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
