/**
 * =========================================================================
 * 具身智能图谱 — 核心配置（公共主干 → 5 大正交范式 → 二级细分星轨 → 汇合点）
 * =========================================================================
 * 选站原则：严格精选「启蒙式 / 范式定义级 / 引发领域转向」的轰动工作，
 *           不堆砌增量提点论文；同代紧耦合对照置于站内抽屉扩展阅读。
 *
 * 拓扑结构（33 站，共用 3D 样条与 2D 贝塞尔曲线）：
 * - main（公共主干）：M1 → M9（快慢双系统 · 总分叉奇点）
 * - A · VLA（先过 A1 知识隔离，再细分为 流式/连续 vs 离散/文本）
 * - B · WAM（先过 B1→B2 潜空间与表征，再细分为 级联式 vs 联合式）
 * - C · RUA（先过 C1 CUA×机器人汇合，再细分为 Harness自改进 vs 开源后训练实时）
 * - D · RL & 全身（细分为 操作 RL 闭环 vs 人形全身运动 RL）
 * - E · 数据飞轮（E1→E2：脱离遥操、合成与无标签隐动作）
 * - AW-0（虚线汇合点：Code + Video + Action 三流合一）
 */

export const SITE_CONFIG = {
  githubRepo: "https://github.com/Escapist-coder/embodied-ai-atlas",
};

export const HERO_VERBS = [
  { en: "perceive", zh: "感知世界", anim: "perceive" },
  { en: "reason", zh: "推演规划", anim: "reason" },
  { en: "embody", zh: "具身探索", anim: "embody" },
  { en: "act", zh: "执行动作", anim: "act" },
  { en: "adapt", zh: "持续演化", anim: "adapt" },
];

export const FORK_NODE_ID = "m9";
export const FORK_Z = 390;

/**
 * 分支色彩家族（统一驱动 3D 星云粒子、2D 顶图曲线与分叉选择器）
 */
export const BRANCH_PALETTE = {
  dark: {
    main: { core: "#F5FAFF", rgb: "220, 236, 255", hex: "#DCEEFF" },
    vla: { core: "#FFF0E6", rgb: "255, 130, 72", hex: "#FF8248" },
    "vla-flow": { core: "#FFF0E6", rgb: "255, 130, 72", hex: "#FF8248" },
    "vla-disc": { core: "#FFF6E6", rgb: "255, 192, 122", hex: "#FFC07A" },
    wam: { core: "#EBFCFF", rgb: "110, 224, 245", hex: "#6EE0F5" },
    "wam-cas": { core: "#ECFFF9", rgb: "136, 238, 210", hex: "#88EED2" },
    "wam-joint": { core: "#EBFCFF", rgb: "100, 216, 248", hex: "#64D8F8" },
    rua: { core: "#EEF1FF", rgb: "168, 182, 255", hex: "#A8B6FF" },
    "rua-harness": { core: "#EEF1FF", rgb: "168, 182, 255", hex: "#A8B6FF" },
    "rua-train": { core: "#F5EEFF", rgb: "200, 158, 255", hex: "#C89EFF" },
    "rl-manip": { core: "#EEFFF5", rgb: "126, 221, 176", hex: "#7EDDB0" },
    "rl-loco": { core: "#E8FFF6", rgb: "82, 196, 154", hex: "#52C49A" },
    data: { core: "#FFF0F4", rgb: "232, 184, 200", hex: "#E8B8C8" },
    converge: { core: "#FFFDF5", rgb: "255, 240, 200", hex: "#FFF0C8" },
  },
  light: {
    main: { core: "#15171A", rgb: "30, 34, 40", hex: "#1E2228" },
    vla: { core: "#B84722", rgb: "184, 71, 34", hex: "#B84722" },
    "vla-flow": { core: "#B84722", rgb: "184, 71, 34", hex: "#B84722" },
    "vla-disc": { core: "#A86614", rgb: "168, 102, 20", hex: "#A86614" },
    wam: { core: "#1B6E7A", rgb: "27, 110, 122", hex: "#1B6E7A" },
    "wam-cas": { core: "#1F7560", rgb: "31, 117, 96", hex: "#1F7560" },
    "wam-joint": { core: "#14628A", rgb: "20, 98, 138", hex: "#14628A" },
    rua: { core: "#445494", rgb: "68, 84, 148", hex: "#445494" },
    "rua-harness": { core: "#445494", rgb: "68, 84, 148", hex: "#445494" },
    "rua-train": { core: "#6A3FA0", rgb: "106, 63, 160", hex: "#6A3FA0" },
    "rl-manip": { core: "#1E784F", rgb: "30, 120, 79", hex: "#1E784F" },
    "rl-loco": { core: "#1B6448", rgb: "27, 100, 72", hex: "#1B6448" },
    data: { core: "#8F4A62", rgb: "143, 74, 98", hex: "#8F4A62" },
    converge: { core: "#8A6512", rgb: "138, 101, 18", hex: "#8A6512" },
  },
};

/**
 * 拓扑分支（支持多级父子分叉 + 虚线汇合线）
 * 2D viewBox: "0 0 1340 280"
 */
export const BRANCHES = [
  {
    id: "main",
    family: "main",
    label: "公共主干 · 必学基石",
    shortLabel: "公共主干",
    parentBranchId: null,
    parentNodeId: null,
    defaultChildBranchId: "vla",
    pts3d: [
      { x: 0, y: 0, z: -18 },
      { x: 0, y: 0, z: 0 },
      { x: -3.5, y: 1.5, z: 65 },
      { x: 4.5, y: -1.5, z: 130 },
      { x: -4, y: 1.8, z: 195 },
      { x: 3.5, y: -1.0, z: 260 },
      { x: -2.0, y: 0.8, z: 325 },
      { x: 0, y: 0, z: 390 },
    ],
    path2d: "M 32,144 C 102,108 164,178 232,138 C 300,98 362,172 430,140",
    labelPos2d: { x: 224, y: 206 },
  },

  // ---- A · VLA 视觉-语言-动作（共享主干 → 流式 / 离散） ----
  {
    id: "vla",
    family: "vla",
    label: "分支 A · VLA 视觉-语言-动作",
    shortLabel: "A · VLA",
    parentBranchId: "main",
    parentNodeId: "m9",
    defaultChildBranchId: "vla-flow",
    pts3d: [
      { x: 0, y: 0, z: 390 },
      { x: -24, y: 14, z: 432 },
      { x: -50, y: 26, z: 482 },
    ],
    path2d: "M 430,144 C 468,140 488,42 548,40 C 574,39 596,40 618,40",
    labelPos2d: { x: 540, y: 24 },
  },
  {
    id: "vla-flow",
    family: "vla",
    label: "A1 · 流式 / 连续动作（Flow & Diffusion）",
    shortLabel: "流式连续",
    parentBranchId: "vla",
    parentNodeId: "a1",
    pts3d: [
      { x: -50, y: 26, z: 482 },
      { x: -72, y: 38, z: 534 },
      { x: -90, y: 46, z: 598 },
      { x: -96, y: 50, z: 656 },
    ],
    path2d: "M 618,40 C 676,38 712,22 778,22 C 882,22 968,22 1044,22",
    labelPos2d: { x: 1056, y: 26 },
  },
  {
    id: "vla-disc",
    family: "vla",
    label: "A2 · 离散 Token / 原生统一流",
    shortLabel: "离散统一",
    parentBranchId: "vla",
    parentNodeId: "a1",
    pts3d: [
      { x: -50, y: 26, z: 482 },
      { x: -56, y: 20, z: 536 },
      { x: -56, y: 16, z: 600 },
      { x: -50, y: 14, z: 656 },
    ],
    path2d: "M 618,40 C 676,42 712,58 778,58 C 882,58 968,58 1044,58",
    labelPos2d: { x: 1056, y: 62 },
  },

  // ---- B · WAM 世界动作模型（潜空间/表征 → 级联式 / 联合式） ----
  {
    id: "wam",
    family: "wam",
    label: "分支 B · 世界模型 → WAM",
    shortLabel: "B · WAM",
    parentBranchId: "main",
    parentNodeId: "m9",
    defaultChildBranchId: "wam-joint",
    pts3d: [
      { x: 0, y: 0, z: 390 },
      { x: -8, y: 10, z: 434 },
      { x: -16, y: 18, z: 486 },
      { x: -16, y: 20, z: 538 },
    ],
    path2d: "M 430,144 C 474,142 504,114 558,114 C 618,114 664,114 704,114",
    labelPos2d: { x: 540, y: 98 },
  },
  {
    id: "wam-cas",
    family: "wam",
    label: "B1 · 级联式 WAM（先视频、再解动作）",
    shortLabel: "级联 WAM",
    parentBranchId: "wam",
    parentNodeId: "b2",
    pts3d: [
      { x: -16, y: 20, z: 538 },
      { x: -28, y: 28, z: 590 },
      { x: -34, y: 32, z: 650 },
      { x: -30, y: 32, z: 706 },
    ],
    path2d: "M 704,114 C 748,112 776,98 830,98 C 906,98 982,98 1044,98",
    labelPos2d: { x: 1056, y: 102 },
  },
  {
    id: "wam-joint",
    family: "wam",
    label: "B2 · 联合式 WAM（视频与动作一体生成）",
    shortLabel: "联合 WAM",
    parentBranchId: "wam",
    parentNodeId: "b2",
    pts3d: [
      { x: -16, y: 20, z: 538 },
      { x: -4, y: 10, z: 590 },
      { x: 4, y: 4, z: 650 },
      { x: 6, y: 2, z: 706 },
    ],
    path2d: "M 704,114 C 748,116 776,132 830,132 C 906,132 982,132 1044,132",
    labelPos2d: { x: 1056, y: 136 },
  },

  // ---- C · RUA 机器人智能体（双线汇合 → Harness自改进 / 开源后训练实时） ----
  {
    id: "rua",
    family: "rua",
    label: "分支 C · Robot-Use Agents（RUA）",
    shortLabel: "C · RUA",
    parentBranchId: "main",
    parentNodeId: "m9",
    defaultChildBranchId: "rua-harness",
    pts3d: [
      { x: 0, y: 0, z: 390 },
      { x: 16, y: -6, z: 432 },
      { x: 34, y: -12, z: 484 },
    ],
    path2d: "M 430,144 C 470,146 496,184 548,184 C 574,184 596,184 618,184",
    labelPos2d: { x: 540, y: 170 },
  },
  {
    id: "rua-harness",
    family: "rua",
    label: "C1 · 零样本 Harness 与自我改进（RSI）",
    shortLabel: "Harness/RSI",
    parentBranchId: "rua",
    parentNodeId: "c1",
    pts3d: [
      { x: 34, y: -12, z: 484 },
      { x: 40, y: -2, z: 536 },
      { x: 44, y: 6, z: 600 },
      { x: 44, y: 10, z: 660 },
    ],
    path2d: "M 618,184 C 676,182 712,168 778,168 C 882,168 968,168 1044,168",
    labelPos2d: { x: 1056, y: 172 },
  },
  {
    id: "rua-train",
    family: "rua",
    label: "C2 · 开源后训练与实时控制",
    shortLabel: "后训练实时",
    parentBranchId: "rua",
    parentNodeId: "c1",
    pts3d: [
      { x: 34, y: -12, z: 484 },
      { x: 54, y: -20, z: 536 },
      { x: 74, y: -26, z: 602 },
      { x: 84, y: -28, z: 678 },
    ],
    path2d: "M 618,184 C 676,186 712,202 778,202 C 882,202 968,202 1044,202",
    labelPos2d: { x: 1056, y: 206 },
  },

  // ---- D · 强化学习与人形全身（直分两条子轨：操作 RL / 人形全身 RL） ----
  {
    id: "rl-manip",
    family: "rl",
    label: "分支 D1 · 操作 RL 闭环",
    shortLabel: "操作 RL",
    parentBranchId: "main",
    parentNodeId: "m9",
    pts3d: [
      { x: 0, y: 0, z: 390 },
      { x: 34, y: -20, z: 438 },
      { x: 68, y: -36, z: 498 },
      { x: 88, y: -42, z: 562 },
      { x: 96, y: -44, z: 626 },
    ],
    path2d: "M 430,144 C 472,152 504,234 572,234 C 718,234 896,234 1044,234",
    labelPos2d: { x: 1056, y: 238 },
  },
  {
    id: "rl-loco",
    family: "rl",
    label: "分支 D2 · 人形全身运动 RL",
    shortLabel: "人形全身",
    parentBranchId: "main",
    parentNodeId: "m9",
    pts3d: [
      { x: 0, y: 0, z: 390 },
      { x: 42, y: -28, z: 440 },
      { x: 86, y: -48, z: 500 },
      { x: 112, y: -58, z: 566 },
      { x: 124, y: -62, z: 632 },
    ],
    path2d: "M 430,144 C 468,158 504,262 576,262 C 722,262 898,262 1044,262",
    labelPos2d: { x: 1056, y: 266 },
  },

  // ---- E · 数据飞轮与隐式动作 ----
  {
    id: "data",
    family: "data",
    label: "分支 E · 数据飞轮与 Latent Action",
    shortLabel: "数据/隐动作",
    parentBranchId: "main",
    parentNodeId: "m9",
    pts3d: [
      { x: 0, y: 0, z: 390 },
      { x: -34, y: -24, z: 438 },
      { x: -72, y: -44, z: 498 },
      { x: -94, y: -54, z: 564 },
      { x: -102, y: -58, z: 626 },
    ],
    path2d: "M 430,144 C 464,166 500,288 576,288 C 720,288 896,288 1044,288",
    labelPos2d: { x: 1056, y: 292 },
  },

  // ---- 未来汇合口：AW-0（Code + Video + Action 三流合一） ----
  {
    id: "converge",
    family: "converge",
    label: "未来汇合 · Agentic WAM",
    shortLabel: "三流汇合",
    parentBranchId: "wam-joint",
    parentNodeId: "bj2",
    isDashed: true,
    pts3d: [
      { x: 6, y: 2, z: 706 },
      { x: 4, y: 4, z: 752 },
      { x: 0, y: 6, z: 800 },
    ],
    path2d: "M 1168,132 C 1200,132 1218,132 1252,132",
    labelPos2d: { x: 1252, y: 156 },
  },
];

/**
 * 2D 顶图极淡的跨分支虚线汇合弧（VLA 动作 + WAM 视频 + RUA 代码 → AW-0）
 */
export const CONVERGE_ARCS_2D = [
  "M 1168,58 C 1210,58 1218,132 1252,132",
  "M 1168,202 C 1210,202 1218,132 1252,132",
];

/**
 * 分叉节点选项（驱动 3D 中上方无框分叉选择器与指示牌，完全数据驱动）
 */
export const FORK_MENUS = {
  m9: {
    title: "已抵达快慢双系统奇点 M9 · 选择星轨方向（五大范式）",
    choices: [
      { branchId: "vla", label: "VLA 进阶", hint: "流式 / 离散" },
      { branchId: "wam", label: "世界模型 / WAM", hint: "级联 / 联合" },
      { branchId: "rua", label: "RUA 智能体", hint: "Harness / 训练" },
      { branchId: "rl-manip", label: "操作 RL", hint: "闭环自进化" },
      { branchId: "rl-loco", label: "人形全身", hint: "运动 RL" },
      { branchId: "data", label: "数据飞轮", hint: "隐动作 / 合成" },
    ],
  },
  a1: {
    title: "VLA 内部分化 · 选择动作解码范式",
    choices: [
      { branchId: "vla-flow", label: "← 流式 / 连续动作", hint: "Flow / Diffusion" },
      { branchId: "vla-disc", label: "离散 Token / 统一流 →", hint: "FAST / VLA-0 / Ora" },
    ],
  },
  b2: {
    title: "WAM 内部分化 · 选择世界与动作耦合方式",
    choices: [
      { branchId: "wam-cas", label: "← 级联式 WAM", hint: "UniPi / VPP / OpenWAM" },
      { branchId: "wam-joint", label: "联合式 WAM →", hint: "DreamZero / Phoenix" },
    ],
  },
  c1: {
    title: "RUA 内部分化 · 选择演进路径",
    choices: [
      { branchId: "rua-harness", label: "← 零样本 Harness & RSI", hint: "OpenRUA / AMP1 / Kinex" },
      { branchId: "rua-train", label: "开源后训练 & 实时化 →", hint: "PyRUA / PEAR / Lento" },
    ],
  },
};

/**
 * 33 个精选启蒙级里程碑节点
 */
export const NODES = [
  // ---- 公共主干 M1–M9 ----
  {
    id: "m1",
    code: "M1",
    branchId: "main",
    t: 0.05,
    side: 1,
    yearSlot: "2022.04 — 2023.03",
    title: "语言破冰：SayCan & PaLM-E",
    subtitle: "外挂可供性打分 → 多模态嵌入词空间",
    summary: "大模型第一次接入物理可行性（Affordance）与视觉状态，为端到端具身大模型拉开序幕。",
    note: `> **聚合站占位（SayCan / PaLM-E）**：讲解待补。\n\n### 核心工作\n- **SayCan**（2022.04，\`arXiv:2204.01691\`）：LLM 语义得分 × 物理可供性 Affordance\n- **PaLM-E**（2023.03，\`arXiv:2303.03378\`）：视觉与本体状态直接嵌入大模型词空间并产生正向迁移\n\n### 延伸\n- 与「LLM 写代码」起点 **Code as Policies**（2022.09，\`2209.07753\`）的呼应详见 \`C1\`。`,
  },
  {
    id: "m2",
    code: "M2",
    branchId: "main",
    t: 0.16,
    side: -1,
    yearSlot: "2022.12",
    title: "RT-1：规模化策略起点",
    subtitle: "Robotics Transformer · 离散动作 token",
    summary: "纠偏：RT-1 未接入互联网预训练 VLM，而是用规模化真机轨迹 + 单一 Transformer + 离散动作 token 验证扩展律。",
    note: `> **站点占位（RT-1）**：讲解待补。\n\n- **RT-1**（2022.12，\`arXiv:2212.06817\`）：EfficientNet + FiLM + TokenLearner\n- 关键澄清：真正的首个 VLA 是半年后的 **RT-2（M5）**。`,
  },
  {
    id: "m3",
    code: "M3",
    branchId: "main",
    t: 0.28,
    side: 1,
    yearSlot: "2023.04 — 2024.01",
    title: "遥操与动作块：ALOHA / ACT",
    subtitle: "开源低成本双臂平台与 Action Chunking",
    summary: "无论后面走哪条星轨，都离不开采集平台与动作块：ALOHA 降低双臂遥操门槛，ACT 一次预测 K 步缓解误差累积。",
    note: `> **聚合站占位（ALOHA / ACT / Mobile ALOHA）**：讲解待补。\n\n- **ALOHA / ACT**（2023.04，\`arXiv:2304.13705\`）：开源低成本双臂遥操 + Action Chunking\n- **Mobile ALOHA**（2024.01，\`arXiv:2401.02117\`）：扩展至移动全身双臂遥操`,
  },
  {
    id: "m4",
    code: "M4",
    branchId: "main",
    t: 0.40,
    side: -1,
    yearSlot: "2023.03",
    title: "Diffusion Policy",
    subtitle: "去噪生成动作 · 终结多峰轨迹均值撞障",
    summary: "把动作序列预测改写为去噪扩散过程，从数学上解决「绕左 / 绕右」多模态动作被平均成撞障碍的根本痛点。",
    note: `> **站点占位（Diffusion Policy）**：讲解待补。\n\n- **Diffusion Policy**（2023.03，\`arXiv:2303.04137\`）：后续几乎所有连续动作专家的共同灵感源头。`,
  },
  {
    id: "m5",
    code: "M5",
    branchId: "main",
    t: 0.52,
    side: 1,
    yearSlot: "2023.07",
    title: "RT-2：首个真正的 VLA",
    subtitle: "互联网 VLM 首次直接输出动作 token",
    summary: "单独成站：把互联网预训练 VLM 微调成动作生成器，首次证明网络常识能零样本迁移到未见物理概念。",
    note: `> **站点占位（RT-2）**：讲解待补。\n\n- **RT-2**（2023.07，\`arXiv:2307.15818\`）：真正意义上的第一个 Vision-Language-Action（VLA）模型。`,
  },
  {
    id: "m6",
    code: "M6",
    branchId: "main",
    t: 0.64,
    side: -1,
    yearSlot: "2023.10",
    title: "Open X-Embodiment",
    subtitle: "具身版 ImageNet · 跨本体多源数据正迁移",
    summary: "单独成站：联合数十家实验室统一跨构型真机数据集并验证 RT-X 互借价值（附注：DROID 与先行开源策略 Octo）。",
    note: `> **站点占位（OXE）**：讲解待补。\n\n- **Open X-Embodiment**（2023.10，\`arXiv:2310.08864\`）：多源跨本体轨迹统一\n- 延伸阅读：**DROID**（2024.03，\`2403.12945\`，野外多视角数据集）、**Octo**（2024.05，\`2405.12213\`，首个开源 Diffusion 动作头通用策略）`,
  },
  {
    id: "m7",
    code: "M7",
    branchId: "main",
    t: 0.76,
    side: 1,
    yearSlot: "2024.06",
    title: "OpenVLA：开源 VLA 生态起点",
    subtitle: "7B 开源基座 · 单卡 LoRA 微调普及",
    summary: "与 π0 正式拆开：延续 RT-2 的离散动作 token 范式并结合 OXE，第一次让全球实验室用消费级显卡玩转 VLA。",
    note: `> **站点占位（OpenVLA）**：讲解待补。\n\n- **OpenVLA**（2024.06，\`arXiv:2406.09246\`）：把 RT-2 思路与 OXE 彻底民主化，开启开源 VLA 社区生态。`,
  },
  {
    id: "m8",
    code: "M8",
    branchId: "main",
    t: 0.88,
    side: -1,
    yearSlot: "2024.10",
    title: "π0：Flow Matching 连续动作专家",
    subtitle: "PaliGemma VLM + 50Hz 流匹配连续控制",
    summary: "与 OpenVLA 正式拆开：首次规模化验证 VLM + Flow Matching 连续动作专家，甩开离散 token 精度瓶颈。",
    note: `> **站点占位（π0）**：讲解待补。\n\n- **π0**（2024.10，\`arXiv:2410.24164\`，Physical Intelligence）：流匹配是从 **π0** 开始引入的（切勿与 π0.5 混淆）。`,
  },
  {
    id: "m9",
    code: "M9",
    branchId: "main",
    t: 0.99,
    side: 1,
    isFork: true,
    yearSlot: "2025.02 — 03 · 总分叉",
    title: "快慢双系统：范式总分叉口",
    subtitle: "Helix · Hi Robot · GR00T N1",
    summary: "System 2（慢思考）+ System 1（快反射）成为公共语言。跨过这里后，具身智能分裂出五大正交星轨。",
    note: `> **总分叉奇点**：讲解待补。\n\n### 包含工作\n- **Figure Helix**（2025.02）：System 2 VLM + 200Hz System 1 双系统人形控制\n- **Hi Robot**（2025.02，\`arXiv:2502.19417\`）：层次化双系统与实时人类纠错\n- **GR00T N1**（2025.03，\`arXiv:2503.14734\`，NVIDIA）：开源通用人形双系统基座\n\n### 前方五大正交星轨\n- **A · VLA**：先过知识隔离 \`A1\`，再分「流式连续」vs「离散统一」\n- **B · WAM**：先过潜空间与表征 \`B1→B2\`，再分「级联式」vs「联合式」\n- **C · RUA**：先过 \`C1 VIA\`，再分「Harness/RSI」vs「后训练实时」\n- **D · RL**：直分「操作 RL 闭环」与「人形全身运动 RL」\n- **E · 数据飞轮**：脱离遥操、合成扩增与无标签隐动作`,
  },

  // ---- A · VLA 共享主干（A1）→ 流式连续（AF1–AF2） / 离散统一（AD1–AD2） ----
  {
    id: "a1",
    code: "A1",
    branchId: "vla",
    t: 0.96,
    side: -1,
    isFork: true,
    yearSlot: "2025.04 — 05 · 子分叉",
    title: "π0.5 与知识隔离",
    subtitle: "异构联训 + stop-gradient 保护 VLM 语义",
    summary: "VLA 内部的重要分水岭：解决动作微调反噬 VLM 推理，解锁陌生家庭长程泛化；由此分出「流式」与「离散」两条动作表达。",
    note: `> **VLA 子分叉站**：讲解待补。\n\n- **π0.5**（2025.04，\`arXiv:2504.16054\`）：异构多源联合训练与开放世界泛化\n- **Knowledge Insulation**（2025.05，\`arXiv:2505.23705\`）：用 \`stop-gradient\` 隔离连续动作头对 VLM 语义的破坏（训练快、推理快、泛化强）\n- 附注：同期 Google DeepMind **Gemini Robotics**（2025.03，\`2503.20020\`）也将强推理与 VLA 控制拆层推进。`,
  },
  {
    id: "af1",
    code: "AF1",
    branchId: "vla-flow",
    t: 0.40,
    side: -1,
    yearSlot: "2025.06 — 2026.03",
    title: "流式实时：RTC & FASTER",
    subtitle: "异步块无缝衔接 + 单步即时反应调度",
    summary: "专攻流匹配/扩散动作头的反应延迟：RTC 消除动作块切换卡顿，FASTER 将近期第 1 步压到单步去噪。",
    note: `> **流式 VLA 聚合站**：讲解待补。\n\n- **RTC**（2025.06，\`arXiv:2506.07339\`）：Real-Time Chunking 异步平滑衔接\n- **FASTER**（2026.03，\`arXiv:2603.19199\`）：Horizon-Aware 采样调度，专治高速动态反应（如打乒乓）\n- 附注：架构耦合反思可延伸看 **JADE**（2026.11，\`2611.01215\`）。`,
  },
  {
    id: "af2",
    code: "AF2",
    branchId: "vla-flow",
    t: 0.86,
    side: 1,
    yearSlot: "2026.03 — 04",
    title: "记忆与可驾驭：MEM & π0.7",
    subtitle: "跨尺度具身记忆 + 组合泛化涌现",
    summary: "治好 VLA「金鱼记忆」，把任务时长推向 10–15 分钟级，并让流式通用底座具备语言可驾驭性与组合涌现能力。",
    note: `> **流式 VLA 里程碑**：讲解待补。\n\n- **MEM**（2026.03，\`arXiv:2603.03596\`）：短期高频视觉记忆 + 长期语义语言记忆\n- **π0.7**（2026.04，\`arXiv:2604.15483\`）：结合 MEM 与多样上下文条件，开箱即逼近重微调专精模型`,
  },
  {
    id: "ad1",
    code: "AD1",
    branchId: "vla-disc",
    t: 0.40,
    side: 1,
    yearSlot: "2025.01 — 10",
    title: "离散反击：π0-FAST & VLA-0",
    subtitle: "频域压缩 token vs 零魔改纯文本数字",
    summary: "扭转「离散自回归一定又慢又笨」的偏见：FAST 压缩动作序列，VLA-0 甚至不改任何架构直接吐数字字符串。",
    note: `> **离散 VLA 聚合站**：讲解待补。\n\n- **π0-FAST**（2025.01，\`arXiv:2501.09747\`）：频域 DCT 压缩动作 tokenization\n- **VLA-0**（2025.10，\`arXiv:2510.13054\`，NVIDIA）：零架构改造、纯文本数字字符串直出动作，正面拷问复杂动作头是否必要\n- 延伸对比：视觉/空间推理 token 派 **CoT-VLA**（\`2503.22020\`）与 **MolmoAct**（\`2508.07917\`）。`,
  },
  {
    id: "ad2",
    code: "AD2",
    branchId: "vla-disc",
    t: 0.86,
    side: -1,
    yearSlot: "2026.12",
    title: "统一原生流：Amazon Ora (ROMA)",
    subtitle: "9B 开源无动作头 · 推理与 30Hz 动作一体",
    summary: "注意区分于 UCSD ORA Harness！Amazon FAR 开源 9B 统一 token 流 VLA，彻底去除外挂扩散/流动作专家。",
    note: `> **离散 VLA 前沿站**：讲解待补。\n\n- **Amazon Ora / ROMA**（2026.12，Amazon FAR × UCB/CMU，基于 \`Qwen3.5-9B\`，Apache-2.0）：整段任务是一条多轮对话 token 流（最长 1M），文本推理与 30Hz 双臂动作交替输出\n- **闭源对照**：Amazon **FAR-1**（2026.12，62B MoE 全模态进仓部署约 500 台）\n- **重名消歧**：此模型不是 UC San Diego 的开源 RUA Harness **ORA**（见 \`C1/CH1\`）。`,
  },

  // ---- B · WAM 共享主干（B1→B2）→ 级联式（BC1–BC2） / 联合式（BJ1–BJ2） ----
  {
    id: "b1",
    code: "B1",
    branchId: "wam",
    t: 0.44,
    side: 1,
    yearSlot: "2018 — 2023.01",
    title: "World Models & Dreamer",
    subtitle: "在潜空间「想象」里训练控制策略",
    summary: "世界模型的历史源头与基于模型 RL 标杆：DreamerV3 一套固定超参横扫 150+ 控制任务。",
    note: `> **世界模型源头**：讲解待补。\n\n- **World Models**（2018.03，\`arXiv:1803.10122\`）\n- **Dreamer V1→V3**（\`1912.01603\` / \`2010.02193\` / \`2301.04104\`）`,
  },
  {
    id: "b2",
    code: "B2",
    branchId: "wam",
    t: 0.96,
    side: -1,
    isFork: true,
    yearSlot: "2023 — 2025.06 · 子分叉",
    title: "JEPA & 物理世界模拟器",
    subtitle: "抽象表征预测 → Cosmos / Genie 基建",
    summary: "确立「不浪费算力预测冗余像素」的抽象表征路线与开源视频模拟器基建；随后 WAM 分化为级联式与联合式两大流派。",
    note: `> **WAM 子分叉站**：讲解待补。\n\n- **I-JEPA → V-JEPA → V-JEPA 2-AC**（\`2301.08243\` / \`2404.08471\` / \`2506.09985\`）：抽象潜空间预测与零样本动作规划\n- **模拟器基建**：**UniSim**（\`2310.06114\`）→ **Genie 1–3**（\`2402.15391\`）→ **NVIDIA Cosmos 1.0→3**（\`2501.03575\` / \`2606.02800\`）`,
  },
  {
    id: "bc1",
    code: "BC1",
    branchId: "wam-cas",
    t: 0.40,
    side: -1,
    yearSlot: "2023.02 — 2026.10",
    title: "级联源头：UniPi → VPP / VPP2",
    subtitle: "先视频预测未来、再逆动力学/动作解码",
    summary: "「视频即策略」经典两阶段路线：复用强视频生成基座做视觉预演，再把预测出的未来转译成机器人控制。",
    note: `> **级联式 WAM**：讲解待补。\n\n- **UniPi**（2023.02，\`arXiv:2302.00111\`）：文本生视频 + 逆动力学模型（IDM）\n- **VPP / VPP2**（2024.12 \`2412.14803\` / 2026.10 \`2610.10270\`）：用视频扩散预测表征驱动通用操纵`,
  },
  {
    id: "bc2",
    code: "BC2",
    branchId: "wam-cas",
    t: 0.72,
    side: 1,
    yearSlot: "2026.09 — 10",
    title: "OpenWAM：模块化可组合框架",
    subtitle: "Stanford · 系统拆解 VTA / ATV / Joint",
    summary: "打破单体黑盒 WAM：以因果视频基座 Wan2.2-5B 搭建开源实验台，首次清晰对比视频→动作、动作→视频与联合生成。",
    note: `> **WAM 框架里程碑**：讲解待补。\n\n- **OpenWAM**（2026.09 \`arXiv:2609.07398\` / 2026.10 \`arXiv:2610.07922\`，Stanford）：模块化 Mixture-of-Transformers，统一支持级联 VTA（视频→动作）、ATV（动作→视频）、联合与解耦执行。`,
  },
  {
    id: "bj1",
    code: "BJ1",
    branchId: "wam-joint",
    t: 0.40,
    side: 1,
    yearSlot: "2025.04 — 2026.02",
    title: "联合式突破：UWM & DreamZero",
    subtitle: "统一视频-动作扩散 · 零样本物理泛化",
    summary: "把未来画面与动作放进同一扩散骨干联合生成：UWM 用独立时间步打通多任务，DreamZero 推到 14B 零样本视频扩散 WAM。",
    note: `> **联合式 WAM**：讲解待补。\n\n- **UWM**（2025.04，\`arXiv:2504.02792\`，RSS 2025）：独立模态时间步统一策略、世界模型与视频生成\n- **DreamZero**（2026.02，\`arXiv:2602.15922\`）：14B 自回归视频扩散 WAM\n- 同代代表：**UVA**（\`2503.00200\`）、**WorldVLA**（\`2506.21539\`）、**Cosmos Policy**（\`2601.16163\`）、**LingBot-VA**（\`2601.21998\` / 2.0 \`2607.08639\`）。`,
  },
  {
    id: "bj2",
    code: "BJ2",
    branchId: "wam-joint",
    t: 0.72,
    side: -1,
    isFork: true,
    yearSlot: "2026.11",
    title: "Phoenix：场景结构表征 WAM",
    subtitle: "CS-VAE 守住空间布局 · 3.9 万小时预训练",
    summary: "直击像素重建忽视物理结构的痛点：用几何/时空双教师蒸馏与 CS-VAE 联合预测结构潜变量与 32 步动作块。",
    note: `> **联合式 WAM 前沿**：讲解待补。\n\n- **Phoenix**（2026.11，\`arXiv:2611.24938\`，中科院自动化所 / 清华 / NUS / 复旦等）：DINOv3 双教师蒸馏（Phoenix Encoder）+ **CS-VAE** 保留空间结构，约 39,000 小时第一人称与机器人数据预训练\n- 综述参考：*World Action Models: The Next Frontier in Embodied AI*（\`2605.12090\`）。`,
  },

  // ---- C · RUA 机器人智能体（C1 双线汇合 → Harness自改进 / 后训练实时） ----
  {
    id: "c1",
    code: "C1",
    branchId: "rua",
    t: 0.96,
    side: 1,
    isFork: true,
    yearSlot: "2022 — 2026.09 · 子分叉",
    title: "VIA：CUA × 机器人双线汇合",
    subtitle: "从 Code as Policies 与 OSWorld 到 RUA 诞生",
    summary: "两条十年暗线在斯坦福 VIA 汇合，经 Isola 命名「Robot-Use Agents」：把通用大模型当操纵机器人的远程大脑。",
    note: `> **RUA 起源子分叉**：讲解待补。\n\n- **机器人 LLM 线**：**Code as Policies**（2022.09，\`2209.07753\`）→ **VoxPoser**（2023.07，\`2307.05973\`）→ **ReKep**（2024.09，\`2409.01652\`）\n- **Computer-Use 线**：\`World of Bits\` → \`OSWorld\` → \`Set-of-Mark / SeeAct\` → \`Claude computer use\` / \`OpenAI CUA\` → \`UI-TARS\`\n- **双线汇合**：斯坦福 **VIA**（2026.07，虚拟半透明夹爪双层循环预览）+ MIT **Phillip Isola** 随笔命名 *Robot-Use Agents*（2026.09.07）\n- 参考综述：\`tingdeliu.github.io/RUA-Survey/\`（*PAPAV 框架揭示物理世界多出的 5 大约束*）。`,
  },
  {
    id: "ch1",
    code: "CH1",
    branchId: "rua-harness",
    t: 0.40,
    side: -1,
    yearSlot: "2026.10 — 11",
    title: "Harness 光谱：OpenRUA & AMP1",
    subtitle: "零抽象 ROS 2 终端 · 辅助强弱反转定律",
    summary: "用极简实验看透 Harness 本质：OpenRUA 仅给终端即涌现闭环代码，AMP1 证明辅助工具对弱模型是拐杖、对强模型反而是束缚。",
    note: `> **Harness 谱系站**：讲解待补。\n\n- **薄派**：**OpenRUA**（\`2610.02459\`，零抽象 ROS 2 工作区）、**HexaShell**（\`2610.23479\`，14 个通用工具）、**AMP1**（\`2611.09892\`，Apple：强模型加辅助反而掉最多 7.5 分）\n- **厚派对照**：**Robo-Harness K1**（\`2609.29389\`，感知工具）、**Auriga**（\`2611.01112\`，预览/准入网关/偏差即停）、**UCSD ORA**（开源 Harness 公共底座，区分于 Amazon Ora VLA！）\n- 附注：**JustRUA**（\`2611.16009\`）、**uni-robot-agent**（\`2611.01560\`）。`,
  },
  {
    id: "ch2",
    code: "CH2",
    branchId: "rua-harness",
    t: 0.86,
    side: 1,
    yearSlot: "2026.11 — 12",
    title: "自改进生态：Kinex & Harness2",
    subtitle: "设备抽象 · 三阶段 RSI · 编码智能体造工具",
    summary: "不改主模型权重也能越用越强：从统一异步设备、预训练 Harness，一直走到让编码智能体在仿真里自动训练 VLA 与定位器。",
    note: `> **RUA 自我改进站**：讲解待补。\n\n- **Kinex**（\`2612.12448\`）：11 类统一设备 + 单 \`exec\` 异步编排，蒸馏出零 LLM 调用程序\n- **Robota-RSI**（\`2612.13193\`，NVIDIA）：预训练/巩固/后训练三阶段改 Harness，可跨模型迁移\n- **Harness2**（\`2611.41846\`，清华/北大/银河通用，*区分于 Google \`2610.14224\`*）：接管探针决定训练 VLA 技能还是关键点定位器\n- 延伸：**SnowBall**（\`2612.05284\`，三层条件经验库）、**RAX**（\`2610.22496\`，零示范探索）、**COHERE**（\`2612.27471\`）。`,
  },
  {
    id: "ct1",
    code: "CT1",
    branchId: "rua-train",
    t: 0.24,
    side: 1,
    yearSlot: "2026.10 — 12",
    title: "PyRUA-Lean → PyRUA-Coder 1.0",
    subtitle: "Python 交互单元省 65% token · 代码内联 RCR",
    summary: "用代码单元替代繁琐逐步工具调用，再把冗长 CoT 压成代码行级语义注释（RCR），跑通开源 27B 实时开放世界 RUA。",
    note: `> **PyRUA 系列里程碑**：讲解待补。\n\n- **PyRUA-Lean**（2026.10，\`arXiv:2610.01939\`，PKU）：Python 交互单元本地检查与重试，成功率 +14%、输入 token -65%；开源 \`PyRUA-Lean-Coder-v0.1-4B\`（GRPO）\n- **PyRUA-Coder 1.0**（2026.12，\`arXiv:2612.17172\`，PKU）：提出 **Residual Contextual Reasoning（RCR）**——用行级语义注释取代独立长思考，27B 开源模型真机双臂实时运行。`,
  },
  {
    id: "ct2",
    code: "CT2",
    branchId: "rua-train",
    t: 0.56,
    side: -1,
    yearSlot: "2026.11 — 12",
    title: "冷启动三角：PEAR · Fast-RUA · Datum",
    subtitle: "纯仿真 RL vs 工具快推 vs 脚本 SFT 边界",
    summary: "回答「怎样用开源权重学会原生用机器人」：三种截然不同的冷启动路线，顺便划清 RL 的真实能力边界。",
    note: `> **开源后训练关键对照**：讲解待补。\n\n- **PEAR**（2026.11，\`arXiv:2611.18562\`，MIT Han Lab）：27B 无 Harness 纯仿真 RL，LIBERO-Pro 换任务 \`57.4%\` vs π0.5 \`0.75%\`，九项通用基准仅 \`-0.15\`（代价：~3 万 H100h、~4.3s/轮）\n- **Fast-RUA**（2026.12，\`arXiv:2612.06021\`，清华）：3D 工具 + 非思考 SFT + 30 步 RL，压至 \`<1s\`/轮\n- **Datum**（2026.12，\`arXiv:2612.35146\`）：4B 仿真脚本写 CoT+动作仅 37.5 H100h SFT 追平 PEAR-27B，同时揭露 **RL 练熟旧技能但教不会缺失技能（\`0/20→0/20\`）** 及格式死记风险\n- 附注：**CaPtain**（\`2610.40799\`）、**PEAR-Go**（\`2612.29072\`）、**SPAR**（\`2612.22941\`）。`,
  },
  {
    id: "ct3",
    code: "CT3",
    branchId: "rua-train",
    t: 0.88,
    side: 1,
    yearSlot: "2026.12",
    title: "Lento 1.0 & RoboLive",
    subtitle: "最小完备接口 0.89s · 注意力探针 20Hz",
    summary: "直击 RUA 落地最后一道墙：接口做减法（Min ARI），并把定位从慢速 token 解码里剥离出来，揭穿「仿真暂停」幻觉。",
    note: `> **RUA 实时化与评测真相**：讲解待补。\n\n- **Lento 1.0**（2026.12，\`arXiv:2612.18627\`）：提出 **Agent-Robot Interface (ARI)** 最小完备集，纯仿真 SFT 真机单轮 0.89s（排除网络）\n- **RoboLive**（2026.12，\`arXiv:2612.15093\`）：0.22M 注意力探针 0.19s 读 3D 目标 + 20Hz 异步跟踪，揭露「仿真暂停」掩盖的 47–345s 空闲延迟\n- **评测红线**：对照 **StreamRUA**（\`2612.26902\`）、**RUABench**（\`2612.25287\`）及 RoboDojo 合规榜 vs 带星号榜（\`45.93\` vs \`89.80*\`）。`,
  },

  // ---- D · 强化学习与人形全身控制（D1 操作 RL / D2 人形全身 RL） ----
  {
    id: "rm1",
    code: "RM1",
    branchId: "rl-manip",
    t: 0.38,
    side: 1,
    yearSlot: "2023.10 — 2024.10",
    title: "Eureka & HIL-SERL",
    subtitle: "LLM 写奖励函数 + 真机人类在线纠偏 RL",
    summary: "打通 RL 两大死穴：Eureka 让大模型自动演化灵巧手奖励，HIL-SERL 让真机高精密接触任务 1–2 小时练到近 100%。",
    note: `> **操作 RL 奠基站**：讲解待补。\n\n- **Eureka**（2023.10，\`arXiv:2310.12931\`）：LLM 迭代编写并演化 RL 奖励函数代码\n- **HIL-SERL**（2024.10，\`arXiv:2410.21845\`，UC Berkeley）：真机人类在线纠偏 RL，高精度接触任务标杆`,
  },
  {
    id: "rm2",
    code: "RM2",
    branchId: "rl-manip",
    t: 0.82,
    side: -1,
    yearSlot: "2025.09 — 11",
    title: "SimpleVLA-RL & π*0.6 (RECAP)",
    subtitle: "突破模仿天花板 · 涌现新行为与真机纠错",
    summary: "把在线 RL 接进 VLA：SimpleVLA-RL 涌现出示范里从未见过的 pushcut，π*0.6 让通用 VLA 在真实复杂任务中越干越强。",
    note: `> **VLA × RL 闭环**：讲解待补。\n\n- **SimpleVLA-RL**（2025.09，\`arXiv:2509.09674\`）：在线规则奖励 RL 突破模仿上限\n- **π*0.6 / RECAP**（2025.11，\`arXiv:2511.14759\`，PI）：离线示范 + 在线采集 + 现场人类纠错的优势条件 RL\n- 附注：通用过程奖励 **VLAC**（\`2509.15937\`）。`,
  },
  {
    id: "rl1",
    code: "RL1",
    branchId: "rl-loco",
    t: 0.38,
    side: -1,
    yearSlot: "2024.06 — 2025.02",
    title: "HumanPlus & ASAP",
    subtitle: "全身影子模仿 + 残差动力学 sim-to-real",
    summary: "奠定人形全身 RL 基础：HumanPlus 让人体实时驱动人形采技能，ASAP 用残差模型对齐真实物理误差。",
    note: `> **人形全身 RL 奠基**：讲解待补。\n\n- **HumanPlus**（2024.06，\`arXiv:2406.10454\`，Stanford）：全身跟踪 shadowing 模仿人类动作数据\n- **ASAP**（2025.02，\`arXiv:2502.01143\`）：真机残差动作模型对齐仿真与现实动力学差异`,
  },
  {
    id: "rl2",
    code: "RL2",
    branchId: "rl-loco",
    t: 0.82,
    side: 1,
    yearSlot: "2025.08 — 2026.12",
    title: "BeyondMimic & URA",
    subtitle: "敏捷技能扩散引导 + 分钟级跨本体适配",
    summary: "从「能走稳」跨入「高敏捷可组合」与跨本体通用真机适配：URA 借助预训练 WAV Transformer 在分钟级抹平 sim-to-real。",
    note: `> **人形全身 RL 前沿**：讲解待补。\n\n- **BeyondMimic**（2025.08，\`arXiv:2508.08241\`，UCB/Stanford）：运动跟踪 + 潜扩散引导零样本组合高动态技能\n- **URA**（2026.12，\`arXiv:2612.29055\`）：分钟级人形运动跟踪跨本体真机适配`,
  },

  // ---- E · 数据飞轮与 Latent Action ----
  {
    id: "e1",
    code: "E1",
    branchId: "data",
    t: 0.36,
    side: -1,
    yearSlot: "2023.10 — 2024.02",
    title: "UMI & MimicGen",
    subtitle: "脱离真机手持野外采集 + 少量示范合成扩增",
    summary: "两把撬开数据墙的杠杆：UMI 用低成本手持夹爪摆脱真机部署，MimicGen 用算法把少量示范放大成数万条轨迹。",
    note: `> **数据飞轮奠基**：讲解待补。\n\n- **UMI**（2024.02，\`arXiv:2402.10329\`）：无本体手持夹爪野外示教与零样本跨臂迁移\n- **MimicGen**（2023.10，\`arXiv:2310.17596\`）：少量种子示范按物体中心变换合成数万条轨迹\n- 延伸：**EgoMimic**（\`2410.24221\`）、**DemoGen**（\`2502.16932\`，单示范 3D 点云合成）。`,
  },
  {
    id: "e2",
    code: "E2",
    branchId: "data",
    t: 0.80,
    side: 1,
    yearSlot: "2024.10",
    title: "LAPA：无动作标签隐动作预训练",
    subtitle: "从互联网人类视频抽出 Latent Action",
    summary: "真正绕开昂贵遥操标注：用 VQ-VAE 从海量纯视频中学习离散隐式动作，预训练 VLA 后仅靠少量真机数据微调。",
    note: `> **隐动作范式里程碑**：讲解待补。\n\n- **LAPA**（2024.10，\`arXiv:2410.11758\`）：Latent Action Pretraining from Videos\n- 延伸：异构本体对齐架构 **HPT**（\`2409.20537\`）。`,
  },

  // ---- 未来汇合口：AW-0 ----
  {
    id: "aw0",
    code: "AW-0",
    branchId: "converge",
    t: 0.90,
    side: 1,
    yearSlot: "2026.10 · 三流汇合",
    title: "AW-0：Agentic World Action Model",
    subtitle: "Code + Future Video + Action 三流合一",
    summary: "前面分裂出的多条星轨正在更高维重新汇流：用统一 MoT 联合生成代码规划、未来视频预演与低层动作。",
    note: `> **终章汇合站（AW-0）**：讲解待补。\n\n- **AW-0**（2026.10，\`arXiv:2610.30136\`，UC Berkeley / NVIDIA / UPenn）：桥接 **RUA 的代码规划（分支 C）**、**WAM 的视觉预演（分支 B）** 与 **VLA 的动作生成（分支 A）**。`,
  },
];

/**
 * 前置知识模块占位（保留打卡接口；后续可挂接 human five 的《Humanoid Hardware 101》与《Diffusion Model 入门》）
 */
export const PREREQ_SLOTS = [
  {
    id: "pre-01",
    code: "PRE · 01",
    title: "数学与控制直觉（内容待定）",
    desc: "坐标变换、位姿表达、PID 与 IK 最小概念清单（预留本地打卡接口）。",
    checkpoints: [
      { id: "p1-1", label: "前置要点占位 1.1" },
      { id: "p1-2", label: "前置要点占位 1.2" },
    ],
  },
  {
    id: "pre-02",
    code: "PRE · 02",
    title: "生成式模型基础（Diffusion / Flow）",
    desc: "可挂接如《Diffusion Model 入门》等原理拆解，为 M4/M8 铺路。",
    checkpoints: [
      { id: "p2-1", label: "前置要点占位 2.1" },
      { id: "p2-2", label: "前置要点占位 2.2" },
    ],
  },
  {
    id: "pre-03",
    code: "PRE · 03",
    title: "人形与机器人硬件 101",
    desc: "可挂接如《Humanoid Hardware 入门 101》等执行器/QDD/传感拆解。",
    checkpoints: [
      { id: "p3-1", label: "前置要点占位 3.1" },
      { id: "p3-2", label: "前置要点占位 3.2" },
    ],
  },
  {
    id: "pre-04",
    code: "PRE · 04",
    title: "仿真环境与 RL / Agent 直觉",
    desc: "理解 MuJoCo / Isaac、ROS 2、CUA → RUA 映射，即可跃迁进 M1。",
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

export function buildSpline3D(points, samples = 220) {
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
    map[br.id] = buildSpline3D(br.pts3d, 220);
  }
  return map;
}

export function getBranchById(id) {
  return BRANCHES.find((b) => b.id === id) || BRANCHES[0];
}

export function getNodeById(id) {
  return NODES.find((n) => n.id === id) || NODES[0];
}

export function getAncestorBranchIds(branchId) {
  const ancestors = new Set();
  let cur = getBranchById(branchId);
  let guard = 0;
  while (cur && cur.parentBranchId && guard++ < 8) {
    ancestors.add(cur.parentBranchId);
    cur = getBranchById(cur.parentBranchId);
  }
  return ancestors;
}
