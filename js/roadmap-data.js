/**
 * =========================================================================
 * 具身智能图谱 — 唯一核心配置（方案 A：公共主干 → 三条学习曲线分枝）
 * =========================================================================
 * 按合理学习顺序组织，同代同类工作合并为「聚合站」，方便入门建立全局地图。
 *
 * 发布到 GitHub 后，只需填写下方 SITE_CONFIG.githubRepo 即可激活全站
 * 「GitHub ★ Star」按钮并实时显示 Star 数（零服务器，直连 GitHub 公开 API）。
 */

export const SITE_CONFIG = {
  // 已绑定至公开仓库，首页右上角自动跳转并实时拉取 Star 数
  githubRepo: "https://github.com/Escapist-coder/embodied-ai-atlas",
};

export const HERO_VERBS = [
  { en: "perceive", zh: "感知世界", anim: "perceive" },
  { en: "reason", zh: "推演规划", anim: "reason" },
  { en: "embody", zh: "具身探索", anim: "embody" },
  { en: "act", zh: "执行动作", anim: "act" },
  { en: "adapt", zh: "持续演化", anim: "adapt" },
];

/**
 * 拓扑分支（共用一套 3D 样条与 2D 贝塞尔曲线）
 * 2D viewBox: "0 0 1240 200"
 * 3D fork junction: (x: 0, z: 316)
 */
export const FORK_NODE_ID = "m7";
export const FORK_Z = 316;

export const BRANCHES = [
  {
    id: "main",
    label: "公共主干 · 必学基石",
    shortLabel: "公共主干",
    accent: "#242525",
    parentBranchId: null,
    parentNodeId: null,
    defaultChildBranchId: "branch-a",
    pts3d: [
      { x: 0, y: 0, z: -16 },
      { x: 0, y: 0, z: 0 },
      { x: -3.5, y: 1.5, z: 54 },
      { x: 4.5, y: -1.5, z: 108 },
      { x: -4, y: 2.0, z: 162 },
      { x: 3.5, y: -1.0, z: 214 },
      { x: -2.0, y: 1.0, z: 266 },
      { x: 0, y: 0, z: 316 },
    ],
    path2d: "M 48,108 C 122,68 186,144 268,98 C 350,52 418,142 496,104 C 528,88 556,100 578,100",
    labelPos2d: { x: 312, y: 172 },
  },
  {
    id: "branch-a",
    label: "分支 A · VLA 进阶与全模态",
    shortLabel: "VLA 进阶",
    accent: "#C84B24",
    parentBranchId: "main",
    parentNodeId: "m7",
    directionHint: "左转 · ←",
    pts3d: [
      { x: 0, y: 0, z: 316 },
      { x: -18, y: 8, z: 360 },
      { x: -40, y: 16, z: 416 },
      { x: -52, y: 22, z: 476 },
      { x: -54, y: 26, z: 534 },
      { x: -50, y: 28, z: 584 },
    ],
    path2d: "M 578,100 C 638,98 660,38 728,34 C 846,28 960,44 1112,34",
    labelPos2d: { x: 1126, y: 38 },
  },
  {
    id: "branch-b",
    label: "分支 B · 世界模型 → WAM",
    shortLabel: "世界模型/WAM",
    accent: "#3E5C54",
    parentBranchId: "main",
    parentNodeId: "m7",
    directionHint: "直行 · ↑",
    pts3d: [
      { x: 0, y: 0, z: 316 },
      { x: 4, y: 3, z: 362 },
      { x: -6, y: -3, z: 420 },
      { x: 6, y: 2, z: 478 },
      { x: -2, y: 0, z: 536 },
      { x: 0, y: 1, z: 584 },
    ],
    path2d: "M 578,100 C 668,102 748,116 844,98 C 942,80 1028,108 1112,100",
    labelPos2d: { x: 1126, y: 104 },
  },
  {
    id: "branch-c",
    label: "分支 C · 经验数据与新范式",
    shortLabel: "经验/新范式",
    accent: "#4A5A78",
    parentBranchId: "main",
    parentNodeId: "m7",
    directionHint: "右转 · →",
    pts3d: [
      { x: 0, y: 0, z: 316 },
      { x: 18, y: -7, z: 360 },
      { x: 40, y: -15, z: 416 },
      { x: 52, y: -21, z: 476 },
      { x: 54, y: -25, z: 534 },
      { x: 50, y: -27, z: 584 },
    ],
    path2d: "M 578,100 C 638,102 660,162 728,166 C 846,172 960,154 1112,164",
    labelPos2d: { x: 1126, y: 168 },
  },
];

/**
 * 18 个聚合里程碑站点（主干 7 站 + VLA 4 站 + 世界模型 4 站 + 经验/新范式 3 站）
 * `note` 均为结构占位模板，后续可按讨论逐步补充深度原创讲解与图示。
 */
export const NODES = [
  // ---- 主干：公共知识基石（M1–M7） ----
  {
    id: "m1",
    code: "M1",
    branchId: "main",
    t: 0.05,
    side: 1,
    yearSlot: "2022.04 — 2023.03",
    title: "语言破冰：SayCan & PaLM-E",
    subtitle: "大模型第一次接入物理可行性与视觉状态",
    summary: "在动作模型大一统之前，先看懂 LLM 是如何通过 Affordance（SayCan）和多模态嵌入（PaLM-E）落到机器人场景里的。",
    note: `> **聚合站占位（SayCan / PaLM-E）**：讲解待你后续填充。\n\n### 包含工作\n- **SayCan**（2022.04，\`arXiv:2204.01691\`）：LLM 语义得分 × 物理可供性 Affordance\n- **PaLM-E**（2023.03，\`arXiv:2303.03378\`）：视觉与状态直接嵌入大模型词空间，呈现正向迁移\n\n### 学习锚点（待补充）\n- *用一句话对比外挂打分 vs 端到端多模态输入*`,
  },
  {
    id: "m2",
    code: "M2",
    branchId: "main",
    t: 0.19,
    side: -1,
    yearSlot: "2022.12",
    title: "RT-1：规模化策略起点",
    subtitle: "Robotics Transformer · 动作离散化 token",
    summary: "注意：RT-1 尚未使用互联网预训练 VLM，而是用真机规模化数据 + 单一 Transformer + 离散动作 token 验证扩展路线。",
    note: `> **站点占位（RT-1）**：讲解待补充。\n\n### 关键信息\n- **RT-1**（2022.12，\`arXiv:2212.06817\`）：EfficientNet + FiLM + TokenLearner\n- 澄清误区：它开启的是「多任务机器人 Transformer + 动作 token 化」，为半年后的 RT-2 铺路`,
  },
  {
    id: "m3",
    code: "M3",
    branchId: "main",
    t: 0.35,
    side: 1,
    yearSlot: "2023.04 — 2024.01",
    title: "遥操与硬件：ALOHA / ACT",
    subtitle: "公共底座 · 低成本采集平台与 Action Chunking",
    summary: "无论后面走哪条路线，都离不开数据采集与动作块概念：ALOHA 降低了双臂遥操门槛，ACT 用动作块缓解误差累积。",
    note: `> **聚合站占位（ALOHA / ACT / Mobile ALOHA）**：讲解待补充。\n\n### 包含工作\n- **ALOHA / ACT**（2023.04，\`arXiv:2304.13705\`）：开源低成本双臂遥操 + Action Chunking\n- **Mobile ALOHA**（2024.01，\`arXiv:2401.02117\`）：扩展至移动全身双臂遥操采集\n- *后续也可在此顺带提及 UMI 等无本体手持采集工具*`,
  },
  {
    id: "m4",
    code: "M4",
    branchId: "main",
    t: 0.51,
    side: -1,
    yearSlot: "2023.03",
    title: "Diffusion Policy",
    subtitle: "生成式动作 · 解决多模态轨迹平均问题",
    summary: "把动作序列预测改写为去噪生成过程，成为后续几乎所有灵巧操作策略与动作头的核心灵感来源。",
    note: `> **站点占位（Diffusion Policy）**：讲解待补充。\n\n### 关键信息\n- **Diffusion Policy**（2023.03，\`arXiv:2303.04137\`）\n- 核心直觉：遇到障碍「绕左 / 绕右」都合理，扩散策略能表达多峰分布而不输出撞上去的均值`,
  },
  {
    id: "m5",
    code: "M5",
    branchId: "main",
    t: 0.67,
    side: 1,
    yearSlot: "2023.07 — 2023.10",
    title: "VLA 诞生与跨本体数据",
    subtitle: "RT-2（首个 VLA）+ Open X-Embodiment",
    summary: "RT-2 首次让互联网 VLM 直接输出动作 token；紧接着 OXE 联合数十家实验室统一跨本体数据集，迎来具身版 ImageNet 时刻。",
    note: `> **聚合站占位（RT-2 / OXE）**：讲解待补充。\n\n### 包含工作\n- **RT-2**（2023.07，\`arXiv:2307.15818\`）：真正意义上的第一个 VLA，迁移互联网常识\n- **Open X-Embodiment**（2023.10，\`arXiv:2310.08864\`）：多源跨本体轨迹统一与 RT-X 验证`,
  },
  {
    id: "m6",
    code: "M6",
    branchId: "main",
    t: 0.83,
    side: -1,
    yearSlot: "2024.06 — 2024.10",
    title: "开源 VLA 与流匹配",
    subtitle: "OpenVLA + π0（Flow Matching 动作专家）",
    summary: "OpenVLA 结合 OXE 与 RT-2 思路并完全开源；π0 则引入连续 Flow Matching 动作专家，解锁 50Hz 高频灵巧操作。",
    note: `> **聚合站占位（OpenVLA / π0）**：讲解待补充。\n\n### 包含工作\n- **OpenVLA**（2024.06，\`arXiv:2406.09246\`）：7B 开源基座，支持消费级 GPU LoRA 微调\n- **π0**（2024.10，\`arXiv:2410.24164\`）：PaliGemma VLM + Flow Matching 连续动作专家（澄清：流匹配是从 π0 开始的！）`,
  },
  {
    id: "m7",
    code: "M7",
    branchId: "main",
    t: 0.99,
    side: 1,
    isFork: true,
    yearSlot: "2025.02 — 03 · 分叉",
    title: "快慢双系统：分叉路口",
    subtitle: "Hi Robot · Figure Helix · GR00T N1",
    summary: "System 2（慢思考 VLM）+ System 1（快反射动作）成为公共常识。跨过这个路口后，学习路线正式分为三条专题分支。",
    note: `> **分叉口聚合站（双系统范式）**：讲解待补充。\n\n### 包含工作\n- **Figure Helix**（2025.02）：显式打出 System 2 VLM + 200Hz System 1 双系统人形控制\n- **Hi Robot**（2025.02，\`arXiv:2502.19417\`）：PI 层次化双系统，支持开放指令与实时人类纠错\n- **GR00T N1**（2025.03，NVIDIA）：开源通用人形双系统基础模型\n\n### 前方三条曲线分支\n- **← 分支 A**：VLA 进阶与原生全模态（π0.5 → RTC → π*0.6 → FAR-1 / Ora）\n- **↑ 分支 B**：世界模型 → WAM（Dreamer → JEPA → Cosmos → LingBot-VA / DreamZero）\n- **→ 分支 C**：经验数据与新范式（Natura-1 → CO01 → 未来预留）`,
  },

  // ---- 分支 A：VLA 进阶与全模态（A1–A4） ----
  {
    id: "a1",
    code: "A1",
    branchId: "branch-a",
    t: 0.22,
    side: -1,
    yearSlot: "2025.04",
    title: "π0.5：开放世界泛化",
    subtitle: "异构数据联合训练 + Knowledge Insulation",
    summary: "通过知识隔离阻断动作微调梯度破坏 VLM 语义推理，实现陌生家庭环境下的长程泛化操作。",
    note: `> **站点占位（π0.5）**：讲解待补充。\n\n- **π0.5**（2025.04，\`arXiv:2504.16054\`）：异构数据联合训练 + 知识隔离（stop-gradient）\n- 澄清：流匹配已在 π0 提出，π0.5 核心突破在于开放世界泛化与语义保护`,
  },
  {
    id: "a2",
    code: "A2",
    branchId: "branch-a",
    t: 0.46,
    side: 1,
    yearSlot: "2025.01 — 06",
    title: "高效压缩与实时执行",
    subtitle: "π0-FAST + RTC（Real-Time Chunking）",
    summary: "一边解决动作 token 的高效压缩表达（FAST），一边解决动作块推理延迟导致的卡顿衔接（RTC）。",
    note: `> **聚合站占位（FAST / RTC）**：讲解待补充。\n\n- **π0-FAST**（2025.01，\`arXiv:2501.09747\`）：频域动作序列压缩 tokenization\n- **RTC**（2025.06，\`arXiv:2506.07339\`）：异步推理下的平滑无缝衔接`,
  },
  {
    id: "a3",
    code: "A3",
    branchId: "branch-a",
    t: 0.70,
    side: -1,
    yearSlot: "2025.11",
    title: "π*0.6：从经验自进化",
    subtitle: "RECAP · 真机 RL 与人类纠错闭环",
    summary: "不再只靠离线模仿学习，而是结合真机强化学习与现场人工干预，让 VLA 在真实任务中持续变强。",
    note: `> **站点占位（π*0.6）**：讲解待补充。\n\n- **π*0.6**（2025.11，\`arXiv:2511.14759\`）：引入 RECAP 框架，融合 RL 经验与人类纠错`,
  },
  {
    id: "a4",
    code: "A4",
    branchId: "branch-a",
    t: 0.92,
    side: 1,
    yearSlot: "2026.12",
    title: "FAR-1 与 Ora (ROMA)",
    subtitle: "全模态重型模型 vs 开源 30Hz 实时 VLA",
    summary: "Amazon FAR 展示两条并行路线：闭源 62B MoE 原生全模态进仓部署，与开源 9.4B 端侧高频双臂统一 token 流。",
    note: `> **聚合站占位（FAR-1 / Ora）**：讲解待补充。\n\n- **FAR-1**（2026.12）：62B MoE 闭源全模态（图像/深度/位姿/分割/动作）\n- **Ora / ROMA**（2026.12）：9.4B 开源（Qwen3.5-9B，Apache 2.0），语言推理与 30Hz 双臂控制合一`,
  },

  // ---- 分支 B：世界模型 → WAM（B1–B4） ----
  {
    id: "b1",
    code: "B1",
    branchId: "branch-b",
    t: 0.22,
    side: 1,
    yearSlot: "2018 — 2023.01",
    title: "World Models & Dreamer",
    subtitle: "在潜空间「想象」里训练控制策略",
    summary: "回溯世界模型经典源头：从 Ha & Schmidhuber 的梦境模型到 Dreamer V1/V2/V3，掌握基于模型的强化学习直觉。",
    note: `> **聚合站占位（World Models / Dreamer 系列）**：讲解待补充。\n\n- **World Models**（2018.03，\`arXiv:1803.10122\`）\n- **DreamerV1 → V2 → V3**（\`1912.01603\` / \`2010.02193\` / \`2301.04104\`）：一套固定超参横扫 150+ 控制任务`,
  },
  {
    id: "b2",
    code: "B2",
    branchId: "branch-b",
    t: 0.46,
    side: -1,
    yearSlot: "2023.01 — 2025.06",
    title: "JEPA 系列",
    subtitle: "I-JEPA → V-JEPA → V-JEPA 2-AC",
    summary: "不预测冗余像素，而是在抽象表征空间预测未来；V-JEPA 2 借助百万小时视频预训练迈向零样本机器人规划。",
    note: `> **聚合站占位（JEPA 系列）**：讲解待补充。\n\n- **I-JEPA**（2023.01，\`arXiv:2301.08243\`）\n- **V-JEPA**（2024.02，\`arXiv:2404.08471\`）\n- **V-JEPA 2**（2025.06，\`arXiv:2506.09985\`）：动作条件变体 V-JEPA 2-AC 支持少量交互规划`,
  },
  {
    id: "b3",
    code: "B3",
    branchId: "branch-b",
    t: 0.70,
    side: 1,
    yearSlot: "2025.01 — 2026.06",
    title: "NVIDIA Cosmos 平台",
    subtitle: "物理 AI 开源世界基础模型（1.0 → 3）",
    summary: "把世界模型平台化：用于物理仿真增强、合成轨迹生成、视频预测与策略闭环评估。",
    note: `> **聚合站占位（Cosmos 1.0 → 3）**：讲解待补充。\n\n- **Cosmos 1.0**（2025.01，\`arXiv:2501.03575\`）\n- **Cosmos 3**（2026.06，\`arXiv:2606.02800\`）：全模态物理世界模型升级`,
  },
  {
    id: "b4",
    code: "B4",
    branchId: "branch-b",
    t: 0.92,
    side: -1,
    yearSlot: "2026.01 — 2026.07",
    title: "WAM：LingBot-VA & DreamZero",
    subtitle: "世界动作模型 · 视频推演与动作生成合一",
    summary: "世界模型与策略正式合体为 World Action Model（WAM）：一边预测未来物理画面，一边联合输出零样本控制动作。",
    note: `> **聚合站占位（WAM 双代表）**：讲解待补充。\n\n- **LingBot-VA**（2026.01，\`arXiv:2601.21998\`；2.0 于 2026.07 \`2607.08639\`）：MoT 异步自回归视频—动作协同\n- **DreamZero**（2026.02，\`arXiv:2602.15922\`）：14B 自回归视频扩散 WAM，联合预测未来帧与动作`,
  },

  // ---- 分支 C：经验数据与新范式（C1–C3） ----
  {
    id: "c1",
    code: "C1",
    branchId: "branch-c",
    t: 0.28,
    side: 1,
    yearSlot: "2026.10",
    title: "Natura-1：人类经验视频",
    subtitle: "Nature Will · 50B MoE 物理世界基础模型",
    summary: "试图突破昂贵机器人遥操作数据瓶颈，转向超百万小时人类第一人称经验视频预训练。",
    note: `> **站点占位（Natura-1）**：讲解待补充。\n\n- **Natura-1**（2026.10，Nature Will）：50B MoE + 海量第一人称人类经验视频`,
  },
  {
    id: "c2",
    code: "C2",
    branchId: "branch-c",
    t: 0.60,
    side: -1,
    yearSlot: "2026.10",
    title: "CO01：机器人上下文学习",
    subtitle: "COCO Matrix · Experience is the prompt",
    summary: "不重训模型权重，直接把现场示范、自身尝试和人类纠错当作上下文提示，实现边做边学。",
    note: `> **站点占位（CO01）**：讲解待补充。\n\n- **CO01**（2026.10，COCO Matrix）：Robot In-Context Learning（ICL）代表工作`,
  },
  {
    id: "c3",
    code: "C3",
    branchId: "branch-c",
    t: 0.90,
    side: 1,
    yearSlot: "2026+ · 预留",
    title: "未来新范式预留站",
    subtitle: "持续生长的图谱延伸口",
    summary: "为接下来涌现的新路线留出空间，后续只需在 js/roadmap-data.js 追加节点即可延长曲线道路。",
    note: `> **未来扩展槽位**：可随时追加 2027+ 的具身智能新里程碑。`,
  },
];

/**
 * 前置知识模块占位（仅保留进入与打卡接口，内容后续讨论填充）
 */
export const PREREQ_SLOTS = [
  {
    id: "pre-01",
    code: "PRE · 01",
    title: "前置模块 01（内容待定）",
    desc: "预留模块卡片与本地打卡接口，后续定好学习清单后再填入。",
    checkpoints: [
      { id: "p1-1", label: "前置要点占位 1.1" },
      { id: "p1-2", label: "前置要点占位 1.2" },
    ],
  },
  {
    id: "pre-02",
    code: "PRE · 02",
    title: "前置模块 02（内容待定）",
    desc: "预留模块卡片与本地打卡接口，状态自动同步至首页。",
    checkpoints: [
      { id: "p2-1", label: "前置要点占位 2.1" },
      { id: "p2-2", label: "前置要点占位 2.2" },
    ],
  },
  {
    id: "pre-03",
    code: "PRE · 03",
    title: "前置模块 03（内容待定）",
    desc: "预留模块卡片，可放视频、图文或自测题入口。",
    checkpoints: [
      { id: "p3-1", label: "前置要点占位 3.1" },
      { id: "p3-2", label: "前置要点占位 3.2" },
    ],
  },
  {
    id: "pre-04",
    code: "PRE · 04",
    title: "前置模块 04（内容待定）",
    desc: "完成后可直接进入 3D 演进路线（M1 → M7 → 三条分枝）。",
    checkpoints: [
      { id: "p4-1", label: "前置要点占位 4.1" },
      { id: "p4-2", label: "前置要点占位 4.2" },
    ],
  },
];

/* ============================================================
   Catmull-Rom 3D 样条采样工具（供 road3d.js 与 map2d.js 共享）
   ============================================================ */

function catmullRom(p0, p1, p2, p3, u) {
  const u2 = u * u;
  const u3 = u2 * u;
  return 0.5 * (
    2 * p1 +
    (-p0 + p2) * u +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * u3
  );
}

export function buildSpline3D(points, samples = 240) {
  const n = points.length;
  const sampled = [];
  let totalLen = 0;

  for (let i = 0; i <= samples; i++) {
    const g = (i / samples) * (n - 1);
    const seg = Math.min(n - 2, Math.floor(g));
    const u = g - seg;
    const p0 = points[Math.max(0, seg - 1)];
    const p1 = points[seg];
    const p2 = points[seg + 1];
    const p3 = points[Math.min(n - 1, seg + 2)];
    const x = catmullRom(p0.x, p1.x, p2.x, p3.x, u);
    const y = catmullRom(p0.y || 0, p1.y || 0, p2.y || 0, p3.y || 0, u);
    const z = catmullRom(p0.z, p1.z, p2.z, p3.z, u);
    if (i > 0) {
      totalLen += Math.hypot(
        x - sampled[i - 1].x,
        y - sampled[i - 1].y,
        z - sampled[i - 1].z
      );
    }
    sampled.push({ x, y, z, s: totalLen, t: i / samples });
  }

  for (let i = 0; i < sampled.length; i++) {
    const prev = sampled[Math.max(0, i - 1)];
    const next = sampled[Math.min(sampled.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const tz = next.z - prev.z;
    const len = Math.hypot(tx, ty, tz) || 1;
    sampled[i].tx = tx / len;
    sampled[i].ty = ty / len;
    sampled[i].tz = tz / len;
    const rlen = Math.hypot(tz, -tx) || 1;
    sampled[i].rx = tz / rlen;
    sampled[i].rz = -tx / rlen;
  }

  return { samples: sampled, length: totalLen };
}

export function sampleSplineByS(spline, s) {
  const clamped = Math.max(0, Math.min(spline.length, s));
  const arr = spline.samples;
  let lo = 0;
  let hi = arr.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (arr[mid].s <= clamped) lo = mid;
    else hi = mid;
  }
  const a = arr[lo];
  const b = arr[hi];
  const f = (clamped - a.s) / (b.s - a.s || 1);
  const tx = a.tx + (b.tx - a.tx) * f;
  const ty = a.ty + (b.ty - a.ty) * f;
  const tz = a.tz + (b.tz - a.tz) * f;
  const tlen = Math.hypot(tx, ty, tz) || 1;
  const utx = tx / tlen;
  const uty = ty / tlen;
  const utz = tz / tlen;
  const rlen = Math.hypot(utz, -utx) || 1;
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    z: a.z + (b.z - a.z) * f,
    s: clamped,
    t: a.t + (b.t - a.t) * f,
    tx: utx,
    ty: uty,
    tz: utz,
    rx: utz / rlen,
    rz: -utx / rlen,
  };
}

export function buildBranchSplines() {
  const map = {};
  for (const br of BRANCHES) {
    map[br.id] = buildSpline3D(br.pts3d, 240);
  }
  return map;
}

export function getBranchById(id) {
  return BRANCHES.find((b) => b.id === id) || BRANCHES[0];
}

export function getNodeById(id) {
  return NODES.find((n) => n.id === id) || NODES[0];
}
