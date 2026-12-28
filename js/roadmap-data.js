/**
 * =========================================================================
 * 具身智能图谱 — 唯一核心配置（27 站 · 纯粹「具身大脑模型」三大正交支柱）
 * =========================================================================
 * 范围原则：
 * - 主星图聚焦「具身大脑模型」（不含底层运控 System 0）；
 * - RL、HG-DAgger 等后训练与交互优化进阶单独归入 `papers.html` 专题，不打扰主线学习模型；
 * - 数据金字塔（OXE / DROID / UMI / MimicGen / LAPA）收归主干 M6，不单开大脑分支；
 * - 经典家族续作全部补齐：π0 → π0.5 → π0.7 → π1，VPP → VPP2，MotuBrain 1.0 → 2.0，
 *   Dreamer V3 → 4，PyRUA-Lean → PyRUA-Coder 1.0。
 *
 * 拓扑结构：
 * - main（公共主干 M1–M9）：含 SayCan / PaLM-E 与独立的 Code as Policies (M2)
 * - A · VLA（先过 A1 π0.5 与知识隔离 → 流式连续 / 离散统一）
 * - B · WAM（先过 B1 纯世界模型模拟器 → 渲染后解码 / 仅隐空间 / 无视频生成）
 * - C · RUA（先过 C1 CUA×机器人汇合 → 调工具 / API&Harness / 原生后训练实时）
 * - AW-0（虚线汇合口：Code + Video + Action 三流合一）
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

export const BRANCH_PALETTE = {
  dark: {
    main: { core: "#F5FAFF", rgb: "220, 236, 255", hex: "#DCEEFF" },
    vla: { core: "#FFF0E6", rgb: "255, 130, 72", hex: "#FF8248" },
    "vla-flow": { core: "#FFF0E6", rgb: "255, 130, 72", hex: "#FF8248" },
    "vla-disc": { core: "#FFF6E6", rgb: "255, 192, 122", hex: "#FFC07A" },
    wam: { core: "#EBFCFF", rgb: "110, 224, 245", hex: "#6EE0F5" },
    "wam-render": { core: "#ECFBFF", rgb: "96, 196, 245", hex: "#60C4F5" },
    "wam-latent": { core: "#ECFFF9", rgb: "110, 232, 208", hex: "#6EE8D0" },
    "wam-novid": { core: "#F0FFF6", rgb: "148, 232, 186", hex: "#94E8BA" },
    rua: { core: "#EEF1FF", rgb: "168, 182, 255", hex: "#A8B6FF" },
    "rua-tool": { core: "#EEF4FF", rgb: "152, 190, 255", hex: "#98BEFF" },
    "rua-amp": { core: "#F0EEFF", rgb: "178, 166, 255", hex: "#B2A6FF" },
    "rua-native": { core: "#F8EEFF", rgb: "212, 152, 255", hex: "#D498FF" },
    converge: { core: "#FFFDF5", rgb: "255, 240, 200", hex: "#FFF0C8" },
  },
  light: {
    main: { core: "#15171A", rgb: "30, 34, 40", hex: "#1E2228" },
    vla: { core: "#B84722", rgb: "184, 71, 34", hex: "#B84722" },
    "vla-flow": { core: "#B84722", rgb: "184, 71, 34", hex: "#B84722" },
    "vla-disc": { core: "#A86614", rgb: "168, 102, 20", hex: "#A86614" },
    wam: { core: "#1B6E7A", rgb: "27, 110, 122", hex: "#1B6E7A" },
    "wam-render": { core: "#185E8A", rgb: "24, 94, 138", hex: "#185E8A" },
    "wam-latent": { core: "#1B7564", rgb: "27, 117, 100", hex: "#1B7564" },
    "wam-novid": { core: "#2A7A52", rgb: "42, 122, 82", hex: "#2A7A52" },
    rua: { core: "#445494", rgb: "68, 84, 148", hex: "#445494" },
    "rua-tool": { core: "#345C9E", rgb: "52, 92, 158", hex: "#345C9E" },
    "rua-amp": { core: "#5448A2", rgb: "84, 72, 162", hex: "#5448A2" },
    "rua-native": { core: "#7A3AA8", rgb: "122, 58, 168", hex: "#7A3AA8" },
    converge: { core: "#8A6512", rgb: "138, 101, 18", hex: "#8A6512" },
  },
};

/**
 * 拓扑分支（3 大正交具身大脑范式 + 二级细分 + 三流汇合）
 * 2D viewBox: "0 0 1340 280"
 */
export const BRANCHES = [
  {
    id: "main",
    family: "main",
    label: "公共主干 · 具身大脑奠基",
    shortLabel: "公共主干",
    parentBranchId: null,
    parentNodeId: null,
    defaultChildBranchId: "vla",
    pts3d: [
      { x: 0, y: 0, z: -18 },
      { x: 0, y: 0, z: 0 },
      { x: -3.5, y: 1.4, z: 65 },
      { x: 4.5, y: -1.4, z: 130 },
      { x: -4, y: 1.6, z: 195 },
      { x: 3.5, y: -1.0, z: 260 },
      { x: -2.0, y: 0.8, z: 325 },
      { x: 0, y: 0, z: 390 },
    ],
    path2d: "M 32,140 C 100,104 162,174 232,136 C 302,98 366,170 434,140",
    labelPos2d: { x: 226, y: 204 },
  },

  // ---- A · VLA 反应式大脑（A1 → 流式连续 / 离散统一） ----
  {
    id: "vla",
    family: "vla",
    label: "支柱 A · VLA 反应式大脑",
    shortLabel: "A · VLA",
    parentBranchId: "main",
    parentNodeId: "m9",
    defaultChildBranchId: "vla-flow",
    pts3d: [
      { x: 0, y: 0, z: 390 },
      { x: -24, y: 14, z: 432 },
      { x: -50, y: 26, z: 484 },
    ],
    path2d: "M 434,140 C 474,134 494,46 552,44 C 580,43 602,44 624,44",
    labelPos2d: { x: 544, y: 26 },
  },
  {
    id: "vla-flow",
    family: "vla",
    label: "A1 · 流式 / 连续动作（Flow & Diffusion）",
    shortLabel: "流式连续",
    parentBranchId: "vla",
    parentNodeId: "a1",
    pts3d: [
      { x: -50, y: 26, z: 484 },
      { x: -74, y: 38, z: 538 },
      { x: -94, y: 48, z: 602 },
      { x: -100, y: 52, z: 662 },
    ],
    path2d: "M 624,44 C 682,42 716,24 782,24 C 884,24 968,24 1044,24",
    labelPos2d: { x: 1056, y: 28 },
  },
  {
    id: "vla-disc",
    family: "vla",
    label: "A2 · 离散 Token / 原生统一流",
    shortLabel: "离散统一",
    parentBranchId: "vla",
    parentNodeId: "a1",
    pts3d: [
      { x: -50, y: 26, z: 484 },
      { x: -56, y: 18, z: 538 },
      { x: -56, y: 12, z: 602 },
      { x: -50, y: 10, z: 662 },
    ],
    path2d: "M 624,44 C 682,46 716,64 782,64 C 884,64 968,64 1044,64",
    labelPos2d: { x: 1056, y: 68 },
  },

  // ---- B · WAM 世界动作模型（B1 纯世界模型模拟器 → 渲染 / 隐空间 / 无视频） ----
  {
    id: "wam",
    family: "wam",
    label: "支柱 B · 世界模型 → WAM",
    shortLabel: "B · WAM",
    parentBranchId: "main",
    parentNodeId: "m9",
    defaultChildBranchId: "wam-latent",
    pts3d: [
      { x: 0, y: 0, z: 390 },
      { x: 2, y: 4, z: 438 },
      { x: -2, y: 6, z: 492 },
    ],
    path2d: "M 434,140 C 488,140 532,140 624,140",
    labelPos2d: { x: 526, y: 122 },
  },
  {
    id: "wam-render",
    family: "wam",
    label: "B1 · 渲染后解码（Render-and-Decode）",
    shortLabel: "渲染解码",
    parentBranchId: "wam",
    parentNodeId: "b1",
    pts3d: [
      { x: -2, y: 6, z: 492 },
      { x: -16, y: 18, z: 546 },
      { x: -22, y: 24, z: 610 },
      { x: -20, y: 26, z: 670 },
    ],
    path2d: "M 624,140 C 682,138 716,104 782,104 C 884,104 968,104 1044,104",
    labelPos2d: { x: 1056, y: 108 },
  },
  {
    id: "wam-latent",
    family: "wam",
    label: "B2 · 仅隐空间（Latent-Only · 跳过渲染）",
    shortLabel: "仅隐空间",
    parentBranchId: "wam",
    parentNodeId: "b1",
    pts3d: [
      { x: -2, y: 6, z: 492 },
      { x: 4, y: 4, z: 546 },
      { x: -2, y: 0, z: 612 },
      { x: 0, y: 2, z: 672 },
    ],
    path2d: "M 624,140 C 688,140 732,140 782,140 C 884,140 968,140 1044,140",
    labelPos2d: { x: 1056, y: 144 },
  },
  {
    id: "wam-novid",
    family: "wam",
    label: "B3 · 无视频生成（Video-Gen-Free）",
    shortLabel: "无视频生成",
    parentBranchId: "wam",
    parentNodeId: "b1",
    pts3d: [
      { x: -2, y: 6, z: 492 },
      { x: 14, y: -12, z: 546 },
      { x: 20, y: -18, z: 608 },
      { x: 18, y: -20, z: 662 },
    ],
    path2d: "M 624,140 C 682,142 716,174 782,174 C 884,174 968,174 1044,174",
    labelPos2d: { x: 1056, y: 178 },
  },

  // ---- C · RUA 机器人智能体（C1 双线汇合 → 调工具 / API&AMP / 原生后训练实时） ----
  {
    id: "rua",
    family: "rua",
    label: "支柱 C · RUA / Coding Agents",
    shortLabel: "C · RUA",
    parentBranchId: "main",
    parentNodeId: "m9",
    defaultChildBranchId: "rua-native",
    pts3d: [
      { x: 0, y: 0, z: 390 },
      { x: 26, y: -14, z: 432 },
      { x: 54, y: -26, z: 486 },
    ],
    path2d: "M 434,140 C 474,148 494,230 552,232 C 580,233 602,232 624,232",
    labelPos2d: { x: 544, y: 214 },
  },
  {
    id: "rua-tool",
    family: "rua",
    label: "C1 · 调工具派（S2 调用 VLA / WAM）",
    shortLabel: "调工具混合",
    parentBranchId: "rua",
    parentNodeId: "c1",
    pts3d: [
      { x: 54, y: -26, z: 486 },
      { x: 64, y: -12, z: 540 },
      { x: 68, y: -4, z: 604 },
      { x: 68, y: 0, z: 662 },
    ],
    path2d: "M 624,232 C 682,230 716,208 782,208 C 884,208 968,208 1044,208",
    labelPos2d: { x: 1056, y: 212 },
  },
  {
    id: "rua-amp",
    family: "rua",
    label: "C2 · API / Harness 智能体（AMP）",
    shortLabel: "AMP/Harness",
    parentBranchId: "rua",
    parentNodeId: "c1",
    pts3d: [
      { x: 54, y: -26, z: 486 },
      { x: 78, y: -28, z: 542 },
      { x: 96, y: -32, z: 608 },
      { x: 104, y: -34, z: 668 },
    ],
    path2d: "M 624,232 C 682,232 722,236 782,236 C 884,236 968,236 1044,236",
    labelPos2d: { x: 1056, y: 240 },
  },
  {
    id: "rua-native",
    family: "rua",
    label: "C3 · 直接位姿 / 开源后训练与实时",
    shortLabel: "原生后训练",
    parentBranchId: "rua",
    parentNodeId: "c1",
    pts3d: [
      { x: 54, y: -26, z: 486 },
      { x: 86, y: -44, z: 542 },
      { x: 112, y: -56, z: 608 },
      { x: 122, y: -60, z: 672 },
    ],
    path2d: "M 624,232 C 682,236 716,264 782,264 C 884,264 968,264 1044,264",
    labelPos2d: { x: 1056, y: 268 },
  },

  // ---- 未来汇合口：AW-0（Code + Video + Action 三流合一） ----
  {
    id: "converge",
    family: "converge",
    label: "终章汇合 · Agentic WAM",
    shortLabel: "三流汇合",
    parentBranchId: "wam-latent",
    parentNodeId: "bl2",
    isDashed: true,
    pts3d: [
      { x: 0, y: 2, z: 672 },
      { x: 0, y: 4, z: 724 },
      { x: 0, y: 6, z: 774 },
    ],
    path2d: "M 1168,140 C 1200,140 1218,140 1254,140",
    labelPos2d: { x: 1254, y: 164 },
  },
];

export const CONVERGE_ARCS_2D = [
  "M 1168,64 C 1210,64 1220,140 1254,140",
  "M 1168,264 C 1210,264 1220,140 1254,140",
];

/**
 * 数据驱动的多级分叉选择器（M9 三大支柱 · A1 / B1 / C1 子分叉）
 */
export const FORK_MENUS = {
  m9: {
    title: "已抵达快慢双系统奇点 M9 · 选择三大具身大脑范式",
    choices: [
      { branchId: "vla", label: "← A · VLA 反应式大脑", hint: "流式 / 离散" },
      { branchId: "wam", label: "↑ B · WAM 预测式大脑", hint: "渲染 / 隐空间 / 无视频" },
      { branchId: "rua", label: "C · RUA 智能体 →", hint: "调工具 / AMP / 原生" },
    ],
  },
  a1: {
    title: "VLA 内部分化 · 选择动作解码范式",
    choices: [
      { branchId: "vla-flow", label: "← 流式 / 连续动作", hint: "RTC / π0.7 / π1" },
      { branchId: "vla-disc", label: "离散 Token / 统一流 →", hint: "FAST / VLA-0 / Ora" },
    ],
  },
  b1: {
    title: "WAM 内部分化 · 推理时还要不要渲染未来画面？",
    choices: [
      { branchId: "wam-render", label: "← 渲染后解码", hint: "UniPi / GR-2 / DreamZero" },
      { branchId: "wam-latent", label: "↑ 仅隐空间", hint: "VPP2 / Fast-WAM / Phoenix" },
      { branchId: "wam-novid", label: "无视频生成 →", hint: "V-JEPA 2 / CoT-VLA / MolmoAct" },
    ],
  },
  c1: {
    title: "RUA 内部分化 · Coding Agent 介入机器人的深度",
    choices: [
      { branchId: "rua-tool", label: "← 调工具混合", hint: "Gemini 2.x / Harness2" },
      { branchId: "rua-amp", label: "↑ API & Harness", hint: "OpenRUA / AMP1 / Kinex" },
      { branchId: "rua-native", label: "直接位姿 & 实时 →", hint: "PyRUA / PEAR / Lento" },
    ],
  },
};

/**
 * 27 个精选「具身大脑模型」里程碑节点（经典 + 续作齐全，零运控/RL 杂音）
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
    subtitle: "外挂可供性打分 → 视觉状态嵌入词空间",
    summary: "两条奠基尝试：SayCan 用「LLM 语义 × 技能可行性」做高层规划，PaLM-E 把图像与本体状态直接嵌进大模型词空间并验证正向迁移。",
    note: `### 相关论文

1. **Do As I Can, Not As I Say: Grounding Language in Robotic Affordances (SayCan)** · \`2022.04\`
   将 LLM 的语义规划得分与技能的物理可行性（Affordance）相乘，首次让大模型安全落到长程机器人任务规划。
   [原文 · arXiv:2204.01691](https://arxiv.org/abs/2204.01691)

2. **PaLM-E: An Embodied Multimodal Language Model** · \`2023.03\`
   不再外挂打分模块，直接把视觉与连续本体状态嵌入大模型词空间做端到端多模态推理，验证具身与通用视觉语言的正向迁移。
   [原文 · arXiv:2303.03378](https://arxiv.org/abs/2303.03378)`,
  },
  {
    id: "m2",
    code: "M2",
    branchId: "main",
    t: 0.16,
    side: -1,
    yearSlot: "2022.09",
    title: "Code as Policies",
    subtitle: "LLM 直接写可执行 Python 调用控制 API",
    summary: "独立成站！语言模型第一次不挑固定技能，而是现场写出带逻辑和空间推理的控制代码——是后来 VoxPoser、ReKep 乃至整个 RUA 范式的共同祖师爷。",
    note: `### 相关论文

1. **Code as Policies: Language Model Programs for Embodied Control** · \`2022.09\`
   让 LLM 直接编写可执行 Python 代码调用感知与控制 API，突破固定技能库上限，是后续 VoxPoser、ReKep 与整个 RUA 范式的共同起点。
   [原文 · arXiv:2209.07753](https://arxiv.org/abs/2209.07753)`,
  },
  {
    id: "m3",
    code: "M3",
    branchId: "main",
    t: 0.28,
    side: 1,
    yearSlot: "2022.12",
    title: "RT-1：规模化策略起点",
    subtitle: "单一 Robotics Transformer · 离散动作 token",
    summary: "纠偏：RT-1 尚未使用互联网预训练 VLM，而是用 13 台机器人 17 个月采的 13 万条轨迹验证「动作 token 化 + 扩展律」。",
    note: `### 相关论文

1. **RT-1: Robotics Transformer for Real-World Control at Scale** · \`2022.12\`
   用 13 台机器人历时 17 个月采集 13 万条轨迹，验证「单一 Robotics Transformer + 动作离散化 token」的规模化路线。注：未接入互联网预训练 VLM，不是首个 VLA。
   [原文 · arXiv:2212.06817](https://arxiv.org/abs/2212.06817)`,
  },
  {
    id: "m4",
    code: "M4",
    branchId: "main",
    t: 0.40,
    side: -1,
    yearSlot: "2023.03 — 04",
    title: "两大控制根痛点：ACT & Diffusion Policy",
    subtitle: "Action Chunking 抗误差累积 · 扩散表达多峰分布",
    summary: "理解所有后续大脑必过的两关：ACT 用动作块把误差累积从 O(T²) 压下来；Diffusion Policy 解决「绕左/绕右」被 MSE 平均成撞障碍。",
    note: `### 相关论文

1. **Diffusion Policy: Visuomotor Policy Learning via Action Diffusion** · \`2023.03\`
   将动作序列预测改写为去噪扩散过程，从数学上解决「绕左 / 绕右」多峰动作被回归平均成撞障的根本痛点。
   [原文 · arXiv:2303.04137](https://arxiv.org/abs/2303.04137)

2. **Learning Fine-Grained Bimanual Manipulation with Low-Cost Hardware (ALOHA / ACT)** · \`2023.04\`
   开源低成本双臂遥操平台并提出 Action Chunking（一次预测 K 步动作），将闭环决策次数缩为 1/K 以缓解误差累积。
   [原文 · arXiv:2304.13705](https://arxiv.org/abs/2304.13705)

3. **Mobile ALOHA** · \`2024.01\`
   将双臂遥操与动作块框架扩展至移动全身操作场景。
   [原文 · arXiv:2401.02117](https://arxiv.org/abs/2401.02117)`,
  },
  {
    id: "m5",
    code: "M5",
    branchId: "main",
    t: 0.52,
    side: 1,
    yearSlot: "2023.07",
    title: "RT-2：首个真正的 VLA",
    subtitle: "互联网 VLM 首次直接吐动作 · 语义 vs 运动",
    summary: "单独成站：证明预训练 VLM 初始化（9% → 42%）带来强语义与概念泛化，但也首次点破真相——VLM 带来语义，不带来新运动技能。",
    note: `### 相关论文

1. **RT-2: Vision-Language-Action Models Transfer Web Knowledge to Robotic Control** · \`2023.07\`
   真正意义上的首个 VLA：将互联网预训练 VLM 与机器人轨迹联合微调直接吐出动作 token，验证预训练带来强语义泛化，同时指明其不直接赋予新运动技能。
   [原文 · arXiv:2307.15818](https://arxiv.org/abs/2307.15818)`,
  },
  {
    id: "m6",
    code: "M6",
    branchId: "main",
    t: 0.64,
    side: -1,
    yearSlot: "2023.10 — 2024",
    title: "Open X-Embodiment & 数据金字塔",
    subtitle: "跨本体补技能 · 燃料归位主干",
    summary: "具身版 ImageNet：跨 22 种本体汇集 100 万条轨迹，证明「他机数据增加新技能，不增加新视觉泛化」。DROID / UMI / MimicGen / LAPA 等燃料层均收归本站。",
    note: `### 相关论文

1. **Open X-Embodiment: Robotic Learning Datasets and RT-X Models** · \`2023.10\`
   跨 21 家机构、22 种本体汇集超 100 万条真机轨迹，确立「具身版 ImageNet」并证实跨本体数据增加运动技能而非视觉泛化。
   [原文 · arXiv:2310.08864](https://arxiv.org/abs/2310.08864)

2. **DROID: A Large-Scale In-The-Wild Robot Manipulation Dataset** · \`2024.03\`
   350 小时、564 个真实野外场景的标准化双视角遥操数据集。
   [原文 · arXiv:2403.12945](https://arxiv.org/abs/2403.12945)

3. **MimicGen** · \`2023.10\` / **UMI** · \`2024.02\` / **HPT** · \`2024.09\` / **LAPA** · \`2024.10\` / **EgoMimic** · \`2024.10\`
   分别探索种子示范合成扩增、无本体手持野外采集、异构本体共享主干、无动作标签隐动作预训练与第一人称人类视频联合训练。
   [MimicGen](https://arxiv.org/abs/2310.17596) · [UMI](https://arxiv.org/abs/2402.10329) · [HPT](https://arxiv.org/abs/2409.20537) · [LAPA](https://arxiv.org/abs/2410.11758) · [EgoMimic](https://arxiv.org/abs/2410.24221)`,
  },
  {
    id: "m7",
    code: "M7",
    branchId: "main",
    t: 0.76,
    side: 1,
    yearSlot: "2024.06",
    title: "OpenVLA：开源 VLA 生态起点",
    subtitle: "7B 开源基座 · 反直觉配方与单卡 LoRA",
    summary: "与 π0 正式拆开：延续 RT-2 离散 token 范式并民主化开源，还发现「解冻视觉编码器 + 训 27 epochs」等与 VLM 常规相反的控制配方。",
    note: `### 相关论文

1. **OpenVLA: An Open-Source Vision-Language-Action Model** · \`2024.06\`
   将 RT-2 离散动作范式与 OXE 数据彻底开源（7B，SigLIP + DINOv2 + Llama 2），发现解冻视觉编码器与多轮训练等反直觉控制配方，引爆社区微调生态。
   [原文 · arXiv:2406.09246](https://arxiv.org/abs/2406.09246)

2. **Octo: An Open-Source Generalist Robot Policy** · \`2024.05\`
   早于 OpenVLA 的开源轻量通用策略（27M/93M，OXE 预训练 + Diffusion 动作头）。
   [原文 · arXiv:2405.12213](https://arxiv.org/abs/2405.12213)

3. **OpenVLA-OFT** · \`2025.02\` / **SmolVLA** · \`2025.06\`
   前者验证单任务微调时并行解码 + 连续 L1 回归的高吞吐高成功率；后者将 Flow VLA 压缩至 0.45B 便于消费级显卡部署。
   [OpenVLA-OFT](https://arxiv.org/abs/2502.19645) · [SmolVLA](https://arxiv.org/abs/2506.01844)`,
  },
  {
    id: "m8",
    code: "M8",
    branchId: "main",
    t: 0.88,
    side: -1,
    yearSlot: "2024.10",
    title: "π0：Flow Matching 连续动作专家",
    subtitle: "PaliGemma 3B + 300M 连续专家 · 50Hz",
    summary: "与 OpenVLA 正式拆开：开创「VLM + 独立连续动作专家共享 Attention + Block-Wise 因果掩码缓存」，10 步欧拉积分跑通 50Hz 灵巧双臂操作。",
    note: `### 相关论文

1. **π0: A Vision-Language-Action Flow Model for General Robot Control** · \`2024.10\`
   在预训练 VLM（PaliGemma 3B）旁接上共享 Attention 的 300M Flow Matching 连续动作专家，配合块因果掩码缓存，以 10 步积分跑通 50Hz 高频灵巧双臂控制。
   [原文 · arXiv:2410.24164](https://arxiv.org/abs/2410.24164)`,
  },
  {
    id: "m9",
    code: "M9",
    branchId: "main",
    t: 0.99,
    side: 1,
    isFork: true,
    yearSlot: "2025.02 — 03 · 总分叉",
    title: "快慢双系统：三大具身大脑总分叉",
    subtitle: "Helix · GR00T N1 · Hi Robot",
    summary: "System 2（慢思考）+ System 1（快反射）确立为公共范式；脚下的 System 0 运控不展开，跨过此站直通 VLA / WAM / RUA 三大具身大脑范式。",
    note: `### 相关论文

1. **Hi Robot: Open-Ended Instruction Following with Hierarchical VLAs** · \`2025.02\`
   在低层 π0 上方叠置高层 VLM，以自然语言为层间接口，支持开放指令与人类实时口头纠错。
   [原文 · arXiv:2502.19417](https://arxiv.org/abs/2502.19417)

2. **GR00T N1: An Open Foundation Model for Generalist Humanoid Robots** · \`2025.03\`
   开源人形快慢双系统基座，并发现读取 VLM 中间层（第 12 层）特征既提速又提升成功率。
   [原文 · arXiv:2503.14734](https://arxiv.org/abs/2503.14734)

3. **Figure Helix** · \`2025.02\`
   将 System 2（7B VLM，7–9Hz）与 System 1（80M 快策略，200Hz）端到端联合训练，正式立起快慢双系统范式（公司技术发布）。`,
  },

  // ---- A · VLA 反应式大脑 ----
  {
    id: "a1",
    code: "A1",
    branchId: "vla",
    t: 0.96,
    side: -1,
    isFork: true,
    yearSlot: "2025.04 — 05 · 子分叉",
    title: "π0.5 与 Knowledge Insulation",
    subtitle: "地点多样性 > 数量 · 梯度隔离保护 VLM",
    summary: "揭示「随机初始化动作专家的噪声梯度会冲垮 VLM 语言能力」，用 stop-gradient 隔离；并证明 104 个家庭场景的多样性胜过堆重复示范。",
    note: `### 相关论文

1. **π0.5: A Vision-Language-Action Model with Open-World Generalization** · \`2025.04\`
   通过异构多源数据联合训练（Web + 高层子任务 + 跨本体轨迹）打通陌生家庭长程泛化，并证实场景地点多样性比单一场景重复示范更关键。
   [原文 · arXiv:2504.16054](https://arxiv.org/abs/2504.16054)

2. **Knowledge Insulating Vision-Language-Action Models** · \`2025.05\`
   诊断出连续动作专家的大梯度会破坏 VLM 预训练语义，提出 stop-gradient 隔离保护骨干，实现训得快、跑得快、泛化更稳。
   [原文 · arXiv:2505.23705](https://arxiv.org/abs/2505.23705)

3. **Gemini Robotics: Bringing AI into the Physical World** · \`2025.03\`
   将具身空间推理（Gemini Robotics-ER）与高频控制解耦协同。
   [原文 · arXiv:2503.20020](https://arxiv.org/abs/2503.20020)`,
  },
  {
    id: "af1",
    code: "AF1",
    branchId: "vla-flow",
    t: 0.40,
    side: -1,
    yearSlot: "2025.06 — 2026.03",
    title: "流式实时：RTC & FASTER",
    subtitle: "异步块平滑衔接 + 单步即时反应流调度",
    summary: "把动作块「开环僵直」与「边界抖动」压到最小：RTC 边执行边补全下一块，FASTER 将近期反应压至单步去噪。",
    note: `### 相关论文

1. **Real-Time Execution of Action Chunking Flow Policies (RTC)** · \`2025.06\`
   在当前动作块执行期间异步生成下一块，冻结即将执行的重叠段并通过 inpainting 平滑补全剩余轨迹，消除推理延迟造成的顿挫。
   [原文 · arXiv:2506.07339](https://arxiv.org/abs/2506.07339)

2. **FASTER: Rethinking Real-Time Flow VLAs** · \`2026.03\`
   提出 Horizon-Aware 采样调度，将近期第一步反应压缩至单步去噪，兼顾高速动态响应与远期轨迹质量。
   [原文 · arXiv:2603.19199](https://arxiv.org/abs/2603.19199)

3. **JADE: VLMs Are Joint Denoisers in Robotic Action Generation** · \`2026.11\`
   打破「VLM 只作静态前缀条件」惯例，让 VLM 在每一步迭代去噪中动态读取带噪动作并引导动作专家。
   [原文 · arXiv:2611.01215](https://arxiv.org/abs/2611.01215)`,
  },
  {
    id: "af2",
    code: "AF2",
    branchId: "vla-flow",
    t: 0.86,
    side: 1,
    yearSlot: "2026.03 — 12",
    title: "MEM → π0.7 → π1",
    subtitle: "从跨尺度记忆跃迁至 Action-Native 多模态预训练",
    summary: "π 系列终极进化：MEM 补上记忆，π0.7 实现元数据可驾驭（任务时长 ~39s），π1 直接联合预训练视觉+语言+动作+视频，任务时长跃升至 6 分 53 秒！",
    note: `### 相关论文

1. **MEM: Multi-Scale Embodied Memory for VLAs** · \`2026.03\`
   引入短期高频视觉记忆（抗遮挡、保几何）与长期语义语言记忆（记步骤进度），治好 VLA 的「金鱼记忆」，支持 10–15 分钟长程操作。
   [原文 · arXiv:2603.03596](https://arxiv.org/abs/2603.03596)

2. **π0.7: A Steerable Generalist Robotic Foundation Model** · \`2026.04\`
   融合 MEM、世界模型子目标图与质量评分元数据条件化，让不完美数据也可参与训练并涌现语言可驾驭性与组合泛化。
   [原文 · arXiv:2604.15483](https://arxiv.org/abs/2604.15483)

3. **π1** · \`2026.12\`
   转向 Action-Native 多模态联合预训练（视觉、语言、连续动作、视频生成与价值专家），据 Physical Intelligence 发布，Physical Task Horizon 由约 39 秒跃升至 6 分 53 秒（公司技术报告，暂未公开正式论文链接）。`,
  },
  {
    id: "ad1",
    code: "AD1",
    branchId: "vla-disc",
    t: 0.40,
    side: 1,
    yearSlot: "2025.01 — 10",
    title: "离散反击：π0-FAST & VLA-0",
    subtitle: "频域压缩解决高频退化 · 零魔改纯文本直出",
    summary: "证明高频失败源于「每步 bin 信息量归零」而非离散本身：FAST 用 DCT+BPE 压缩（训练快 5×），VLA-0 甚至不改架构直接吐纯文本数字。",
    note: `### 相关论文

1. **FAST: Efficient Action Tokenization for VLAs (π0-FAST)** · \`2025.01\`
   指明高频控制下逐帧 bin 的信息量趋近于零，用 DCT 频域变换 + BPE 将动作块压缩为紧凑 token，训练速度最高快 5 倍。
   [原文 · arXiv:2501.09747](https://arxiv.org/abs/2501.09747)

2. **VLA-0: Building State-of-the-Art VLAs with Zero Modification** · \`2025.10\`
   不对 VLM 做任何架构修改或新增动作头，直接以纯文本数字字符串吐出动作，正面拷问复杂动作专家是否必要。
   [原文 · arXiv:2510.13054](https://arxiv.org/abs/2510.13054)

3. **Robotic Control via Embodied Chain-of-Thought Reasoning (ECoT)** · \`2024.07\`
   训练 VLA 在输出动作前先生成规划、子任务、边框与夹爪位置的接地思维链。
   [原文 · arXiv:2407.08693](https://arxiv.org/abs/2407.08693)`,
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
    summary: "彻底抛弃外挂扩散/流动作专家：整段机器人任务是一条最长 1M 的多轮对话 token 流。（注意区分于 UCSD ORA Harness！）",
    note: `### 相关论文

1. **Amazon Ora / ROMA** · \`2026.12\`
   Amazon FAR 联合 UCB/CMU 发布的 9B 开源统一 token 流 VLA（基于 Qwen3.5-9B，Apache-2.0），移除外挂扩散/流动作专家，在同一多轮序列中交替输出推理与 30Hz 双臂动作（注意区分于 UC San Diego 开源 Harness「ORA」；厂商发布，暂未公开论文链接）。

2. **Amazon FAR-1** · \`2026.12\`
   闭源 62B MoE 机器人原生全模态重型模型，吞吐图像、深度、分割与位姿，已在仓驱动约 500 台真实机器人（厂商发布）。`,
  },

  // ---- B · WAM 世界动作模型（B1 纯世界模型模拟器 → 渲染 / 隐空间 / 无视频） ----
  {
    id: "b1",
    code: "B1",
    branchId: "wam",
    t: 0.96,
    side: -1,
    isFork: true,
    yearSlot: "2018 — 2026.06 · 子分叉",
    title: "纯世界模型与神经模拟器",
    subtitle: "Dreamer V3→4 · UniSim · Genie · Cosmos 1→3",
    summary: "先划清概念铁律：它们只预测「做动作后世界会怎么变」，是模拟器而不是 WAM。接下来按「推理时还要不要渲染未来画面」分出三条 WAM 主线。",
    note: `### 相关论文

1. **World Models** · \`2018.03\`
   奠定「将画面压缩至潜空间并在自身梦境中训练控制策略」的经典源头。
   [原文 · arXiv:1803.10122](https://arxiv.org/abs/1803.10122)

2. **Dreamer V3** · \`2023.01\` / **Dreamer 4** · \`2025.09\`
   Dreamer V3 以固定超参横扫 150+ 任务；Dreamer 4 引入块因果 Transformer 实现实时交互，仅用离线数据在 Minecraft 挖出钻石。
   [Dreamer V3](https://arxiv.org/abs/2301.04104) · [Dreamer 4](https://arxiv.org/abs/2509.24527)

3. **UniSim** · \`2023.10\` / **Genie** · \`2024.02\` / **NVIDIA Cosmos 1.0 → 3** · \`2025.01 — 2026.06\`
   将世界模型升级为可交互的物理神经模拟器基础设施。注意：仅预测未来而未直接参与动作决策的模型属于世界模型，尚不算 WAM。
   [UniSim](https://arxiv.org/abs/2310.06114) · [Genie](https://arxiv.org/abs/2402.15391) · [Cosmos 1.0](https://arxiv.org/abs/2501.03575) · [Cosmos 3](https://arxiv.org/abs/2606.02800)`,
  },
  {
    id: "br1",
    code: "BR1",
    branchId: "wam-render",
    t: 0.36,
    side: -1,
    yearSlot: "2023.02 — 2024.10",
    title: "渲染开山：UniPi → GR-1 / GR-2",
    subtitle: "视频即策略 · 大规模视频联合生成动作",
    summary: "最直观的第一代 WAM：先完整渲染像素未来再反推/联合生成动作，证明互联网视频预训练能显著提升跨场景运动泛化。",
    note: `### 相关论文

1. **Learning Universal Policies via Text-Guided Video Generation (UniPi)** · \`2023.02\`
   「视频即策略」开山之作：先按指令生成未来任务视频，再由逆动力学模型（IDM）提取可执行动作。
   [原文 · arXiv:2302.00111](https://arxiv.org/abs/2302.00111)

2. **GR-2: A Generative Video-Language-Action Model** · \`2024.10\`
   在 3800 万视频片段上预训练后微调为自回归视频—动作联合生成模型，验证互联网视频先验大幅增强跨场景泛化。
   [原文 · arXiv:2410.06158](https://arxiv.org/abs/2410.06158)`,
  },
  {
    id: "br2",
    code: "BR2",
    branchId: "wam-render",
    t: 0.80,
    side: 1,
    yearSlot: "2026.02",
    title: "DreamZero：14B 视频扩散 WAM",
    subtitle: "联合去噪视频与动作 · 补足运动泛化",
    summary: "正面证明 VLA 与 WAM 的互补：VLM 给语义泛化，14B 视频扩散 WAM 给未见物理运动的零样本泛化（优化后 7Hz 闭环）。",
    note: `### 相关论文

1. **World Action Models are Zero-shot Policies (DreamZero)** · \`2026.02\`
   基于 14B 预训练视频扩散模型联合去噪未来画面与动作（优化后 7Hz 闭环），正面补足 VLA 缺失的「未见物理运动泛化」。
   [原文 · arXiv:2602.15922](https://arxiv.org/abs/2602.15922)`,
  },
  {
    id: "bl1",
    code: "BL1",
    branchId: "wam-latent",
    t: 0.36,
    side: 1,
    yearSlot: "2024.12 — 2026.10",
    title: "VPP → VPP2 · UWM · Fast-WAM",
    subtitle: "跳过像素渲染 · 隐空间前瞻与单步规划",
    summary: "把冗余像素解码扔出推理循环：VPP2 将视频规划蒸馏成单步隐表征，UWM 统一多模式扩散，Fast-WAM 直接验证推理期可跳过未来想象！",
    note: `### 相关论文

1. **Video Prediction Policy (VPP → VPP2)** · \`2024.12 — 2026.10\`
   截取扩散视频模型中间预测表征驱动动作；VPP2 进一步加入事件级视频预训练、单步视觉规划蒸馏与 MoT 隐式逆动力学。
   [VPP](https://arxiv.org/abs/2412.14803) · [VPP2](https://arxiv.org/abs/2610.10270)

2. **Unified World Models (UWM)** · \`2025.04\`
   为视频与动作扩散分配独立时间步，同一 Transformer 可灵活切换策略、前向世界模型、逆动力学与纯视频生成。
   [原文 · arXiv:2504.02792](https://arxiv.org/abs/2504.02792)

3. **Fast-WAM** · \`2026.03\`
   直击核心疑问「推理时必须渲染未来画面吗？」——训练保留视频联合监督，推理跳过像素想象，显著压低闭环延迟。
   [原文 · arXiv:2603.16666](https://arxiv.org/abs/2603.16666)

4. 同代代表：**UVA**（\`2503.00200\`）· **Cosmos Policy**（\`2601.16163\`）· **LingBot-VA 1.0/2.0**（\`2601.21998\` / \`2607.08639\`）。
   [UVA](https://arxiv.org/abs/2503.00200) · [Cosmos Policy](https://arxiv.org/abs/2601.16163) · [LingBot-VA](https://arxiv.org/abs/2601.21998) · [LingBot-VA 2.0](https://arxiv.org/abs/2607.08639)`,
  },
  {
    id: "bl2",
    code: "BL2",
    branchId: "wam-latent",
    t: 0.80,
    side: -1,
    isFork: true,
    yearSlot: "2026.04 — 11",
    title: "MotuBrain 1→2 · OpenWAM · Phoenix",
    subtitle: "结构化 3D/CS-VAE · 模块化开源 WAM",
    summary: "隐空间 WAM 爆发期三大坐标：20B 四流实时 MotuBrain 2.0、开源对比实验台 OpenWAM，以及守住空间结构的 Phoenix。",
    note: `### 相关论文

1. **MotuBrain 1.0 → 2.0** · \`2026.04 — 2026 晚\`
   1.0 为三流 MoT 统一模型（约 11Hz）；2.0 扩展为 20B 四流 Transformer（加入 Depth Anything 3 几何流，约 250 万小时预训练）并配备可编辑 Harness。
   [MotuBrain 1.0 · arXiv:2604.27792](https://arxiv.org/abs/2604.27792)（2.0 为团队发布报告）

2. **OpenWAM: An Open Framework for Composable WAMs** · \`2026.09 — 10\`
   斯坦福开源模块化 WAM 实验台，基于因果视频基座 Wan2.2-5B 统一对比 VTA、ATV 与 Joint 等交互程序。
   [初版 · arXiv:2609.07398](https://arxiv.org/abs/2609.07398) · [框架版 · arXiv:2610.07922](https://arxiv.org/abs/2610.07922)

3. **Phoenix: Learning Scene Structure Representations for Generalizable WAMs** · \`2026.11\`
   以几何/时空双教师蒸馏强化 DINOv3 并提出 CS-VAE 守住空间结构布局（约 3.9 万小时预训练），突破纯像素重构忽视物理结构的局限。
   [原文 · arXiv:2611.24938](https://arxiv.org/abs/2611.24938)`,
  },
  {
    id: "bn1",
    code: "BN1",
    branchId: "wam-novid",
    t: 0.62,
    side: 1,
    yearSlot: "2023.01 — 2026.05",
    title: "无视频生成：JEPA 2-AC · CoT-VLA · MolmoAct",
    subtitle: "彻底去除视频扩散 · 在特征/几何/子目标预测",
    summary: "省去全部视频生成开销：V-JEPA 2-AC 在抽象嵌入空间规划，CoT-VLA 预测子目标，MolmoAct 输出可编辑的深度与 2D 轨迹草图。",
    note: `### 相关论文

1. **I-JEPA / V-JEPA / V-JEPA 2-AC** · \`2023.01 — 2025.06\`
   拒绝逐像素重建，在抽象表征空间预测未来；V-JEPA 2-AC 仅用少量交互视频即可零样本规划机器人抓取。
   [I-JEPA](https://arxiv.org/abs/2301.08243) · [V-JEPA](https://arxiv.org/abs/2404.08471) · [V-JEPA 2](https://arxiv.org/abs/2506.09985)

2. **CoT-VLA: Visual Chain-of-Thought Reasoning** · \`2025.03\`
   动作前先自回归预测未来子目标帧，再生成短动作序列。
   [原文 · arXiv:2503.22020](https://arxiv.org/abs/2503.22020)

3. **MolmoAct → MolmoAct2** · \`2025.08 — 2026.05\`
   提出 Action Reasoning Models：动作前显式预测可编辑的深度 token 与 2D 空间轨迹草图 token。
   [MolmoAct](https://arxiv.org/abs/2508.07917) · [MolmoAct2](https://arxiv.org/abs/2605.02881)`,
  },

  // ---- C · RUA / Coding Agents（C1 双线汇合 → 调工具 / AMP / 原生后训练实时） ----
  {
    id: "c1",
    code: "C1",
    branchId: "rua",
    t: 0.96,
    side: 1,
    isFork: true,
    yearSlot: "2023 — 2026.09 · 子分叉",
    title: "VIA：CUA × 机器人双线汇合",
    subtitle: "承接 M2 CaP 与 OSWorld → Isola 命名 RUA",
    summary: "Computer Use 十年练出的看图、定位、写代码与纠错能力，在斯坦福 VIA 虚拟夹爪双层循环处与机器人线彻底汇合。",
    note: `### 相关论文

1. **VoxPoser** · \`2023.07\` / **ReKep** · \`2024.09\`
   承接 M2 Code as Policies：让 VLM 写代码构造 3D 价值场与关键点关系约束，免示范引导多阶段操作。
   [VoxPoser](https://arxiv.org/abs/2307.05973) · [ReKep](https://arxiv.org/abs/2409.01652)

2. **VIA (Visual Interface Agent)** · \`2026.07\` & **Phillip Isola — Robot-Use Agents** · \`2026.09\`
   斯坦福 VIA 用虚拟半透明夹爪预览把 Computer Use 与机器人控制接上同一套双层循环；Isola 随笔正式命名 RUA 范式（参考 RUA-Survey 综述梳理，暂未公开独立论文链接）。

3. **RUA-Survey（五万字综述参考）** · \`2026.12\`
   [综述主页 · tingdeliu.github.io/RUA-Survey](https://tingdeliu.github.io/RUA-Survey/)`,
  },
  {
    id: "rt1",
    code: "RT1",
    branchId: "rua-tool",
    t: 0.62,
    side: -1,
    yearSlot: "2026 暑期 — 11",
    title: "调工具混合：Gemini 2.x · Harness2",
    subtitle: "System 2 调度 VLA/WAM 与安全急停 · 自动造工具",
    summary: "最务实的混合路径：大模型负责高层规划与安全监控，底层调 VLA；同时警惕 Anthropic 发现——让 LLM 乱改低层动作反而会掉分。",
    note: `### 相关论文

1. **Harness2** · \`2026.11\`
   清华/北大/银河通用提出双层递归 Harness：外层编码智能体用「接管探针」判断阶段瓶颈，自动训练 VLA 技能或关键点定位器。注：区别于 Google 同名工作 Harness²（\`arXiv:2610.14224\`）。
   [原文 · arXiv:2611.41846](https://arxiv.org/abs/2611.41846)

2. **Gemini Robotics 2.0 / 2.5 & Anthropic Claude + MolmoAct2** · \`2026 暑期\`
   前者用 LLM 做 System 2 调度 VLA 与安全急停；后者实验警示让 LLM 直接改写低层动作反而降低成功率（课程讲座与博客引述）。`,
  },
  {
    id: "ra1",
    code: "RA1",
    branchId: "rua-amp",
    t: 0.36,
    side: 1,
    yearSlot: "2026.10 — 11",
    title: "API & Harness：OpenRUA · AMP1",
    subtitle: "零抽象 ROS 2 终端 · 辅助强弱反转定律",
    summary: "用极简实验看透 Harness 光谱：OpenRUA 仅给终端即涌现闭环程序；AMP1 揭示辅助例程对弱模型是拐杖、对强模型反而是束缚。",
    note: `### 相关论文

1. **OpenRUA** · \`2026.10\` / **HexaShell** · \`2026.10\` / **AMP1** · \`2026.11\`
   零抽象 ROS 2 工作区与极简工具谱系；Apple AMP1 揭示关键规律——辅助例程对弱模型是拐杖，对强模型反而最多掉 7.5 分。
   [OpenRUA](https://arxiv.org/abs/2610.02459) · [HexaShell](https://arxiv.org/abs/2610.23479) · [AMP1](https://arxiv.org/abs/2611.09892)

2. **Robo-Harness K1** · \`2026.09\` / **Auriga** · \`2026.11\` / **uni-robot-agent** · \`2026.11\`
   厚 Harness 标定感知、轨迹预览、准入网关与开源统一运行层对照；另注 UCSD 开源 Harness「ORA」≠ Amazon Ora VLA 模型。
   [K1](https://arxiv.org/abs/2609.29389) · [Auriga](https://arxiv.org/abs/2611.01112) · [uni-robot-agent](https://arxiv.org/abs/2611.01560)`,
  },
  {
    id: "ra2",
    code: "RA2",
    branchId: "rua-amp",
    t: 0.80,
    side: -1,
    yearSlot: "2026.10 — 12",
    title: "自改进与 Real-to-Sim：Kinex · RAX",
    subtitle: "设备抽象 · Harness RSI · 一下午建数字孪生",
    summary: "不改主模型权重也能持续进化：从统一异步设备、预训练 Harness，走到零示范在线探索与让 Coding Agent 自动构建仿真器。",
    note: `### 相关论文

1. **Kinex** · \`2026.12\`
   将硬件、神经网络与 ROS 2 统一包装为 11 类设备，单个异步 exec 工具贯通仿真与真机，并支持蒸馏出零 LLM 调用程序。
   [原文 · arXiv:2612.12448](https://arxiv.org/abs/2612.12448)

2. **Robota-RSI** · \`2026.12\` / **SnowBall** · \`2026.12\` / **COHERE** · \`2026.12\`
   Harness 预训练—巩固—后训练三阶段自改进、带适用条件的三层经验库，以及自主复位无人值守练习。
   [Robota-RSI](https://arxiv.org/abs/2612.13193) · [SnowBall](https://arxiv.org/abs/2612.05284) · [COHERE](https://arxiv.org/abs/2612.27471)

3. **RAX: Scaling Online Exploration for Robot Agents** · \`2026.10\`
   通用 Coding Agent 零示范在线试错，把成功过程编译为模块化感知—规划—控制程序，跨多种机器人本体（同期 Real-to-Sim 另见讲座提及的 Gemini 4 Argon 自动建仿真器案例）。
   [原文 · arXiv:2610.22496](https://arxiv.org/abs/2610.22496)`,
  },
  {
    id: "rn1",
    code: "RN1",
    branchId: "rua-native",
    t: 0.36,
    side: -1,
    yearSlot: "2026.09 — 12",
    title: "原生后训练：PyRUA · PEAR · Fast-RUA",
    subtitle: "GPT-6 Astra 破局 → 交互代码/RCR & 冷启动三角",
    summary: "前沿模型零样本直出位姿引爆范式危机；开源阵营用 PyRUA 行级推理（RCR）、PEAR 纯仿真 RL、Fast-RUA 工具快推与 Datum 脚本 SFT 全面接棒。",
    note: `### 相关论文

1. **PyRUA-Lean** · \`2026.10\` / **PyRUA-Coder 1.0** · \`2026.12\`
   用交互 Python 单元替代繁琐工具调用（成功率 +14%，token -65%）；1.0 版进一步提出行级语义注释 RCR 取代独立长思考，实现 27B 开源实时运行。
   [PyRUA-Lean](https://arxiv.org/abs/2610.01939) · [PyRUA-Coder 1.0](https://arxiv.org/abs/2612.17172)

2. **PEAR** · \`2026.11\` / **Fast-RUA** · \`2026.12\` / **Datum** · \`2026.12\`
   开源后训练冷启动三角：纯仿真 RL 不伤通用能力、3D 工具 + 非思考 SFT 压至 <1s、脚本 SFT 仅 37.5h 追平并揭示 RL 教不会缺失技能（另见 CaPtain、PEAR-Go、SPAR）。
   [PEAR](https://arxiv.org/abs/2611.18562) · [Fast-RUA](https://arxiv.org/abs/2612.06021) · [Datum](https://arxiv.org/abs/2612.35146) · [CaPtain](https://arxiv.org/abs/2610.40799) · [PEAR-Go](https://arxiv.org/abs/2612.29072) · [SPAR](https://arxiv.org/abs/2612.22941)`,
  },
  {
    id: "rn2",
    code: "RN2",
    branchId: "rua-native",
    t: 0.80,
    side: 1,
    yearSlot: "2026.12",
    title: "实时化与评测真相：Lento & RoboLive",
    subtitle: "Min ARI 0.89s · 0.22M 探针 20Hz 异步跟踪",
    summary: "解决「机器人 91%–96% 时间干等模型思考」：做减法接口（Min ARI）并剥离定位循环，同时揭穿「仿真暂停」与带星号榜单的评测幻觉。",
    note: `### 相关论文

1. **Lento 1.0** · \`2026.12\`
   通过系统消融确立最小完备接口（Min ARI），纯仿真闭环 SFT 即可在 Franka 真机实现 0.89 秒单轮控制（排除网络）。
   [原文 · arXiv:2612.18627](https://arxiv.org/abs/2612.18627)

2. **RoboLive** · \`2026.12\`
   以 0.22M 注意力探针将定位从文本解码剥离，达成 20Hz 异步跟踪，并揭露「仿真暂停」掩盖的 47–345s 空闲延迟。
   [原文 · arXiv:2612.15093](https://arxiv.org/abs/2612.15093)

3. **StreamRUA** · \`2026.12\` / **RUABench** · \`2026.12\`
   逐行 SSE 下发与即时重绑定，以及墙钟延迟严格绑定仿真时间的动态基准（RoboDojo 合规榜 45.93 与带星榜 89.80* 不可混排对比）。
   [StreamRUA](https://arxiv.org/abs/2612.26902) · [RUABench](https://arxiv.org/abs/2612.25287)`,
  },

  // ---- 终章虚线汇合点：AW-0 ----
  {
    id: "aw0",
    code: "AW-0",
    branchId: "converge",
    t: 0.90,
    side: 1,
    yearSlot: "2026.10 · 三流汇合",
    title: "AW-0：Agentic World Action Model",
    subtitle: "Code + Future Video + Action 三流合一",
    summary: "三大具身大脑支柱正在更高维度重新汇流：用统一 MoT 同时联合生成代码规划（RUA）、未来视频预演（WAM）与机器人动作（VLA）。",
    note: `### 相关论文

1. **AW-0: Agentic World Action Models** · \`2026.10\`
   UC Berkeley / NVIDIA / UPenn 提出的统一 Mixture-of-Transformers，同时联合生成代码规划（RUA）、未来视频预演（WAM）与机器人动作（VLA），标志着三大具身大脑支柱在更高维度的重新汇合。
   [原文 · arXiv:2610.30136](https://arxiv.org/abs/2610.30136)`,
  },
];

/**
 * 前置知识模块占位（挂接硬件 101 / 扩散模型 / 机器人基础数学，不含运控深挖）
 */
export const PREREQ_SLOTS = [
  {
    id: "pre-01",
    code: "PRE · 01",
    title: "数学与控制最小直觉",
    desc: "位姿变换、坐标系、控制频率与闭环误差累积（O(T²) 直觉）。",
    checkpoints: [
      { id: "p1-1", label: "前置要点占位 1.1" },
      { id: "p1-2", label: "前置要点占位 1.2" },
    ],
  },
  {
    id: "pre-02",
    code: "PRE · 02",
    title: "生成式模型基础（Diffusion / Flow）",
    desc: "可挂接如《Diffusion Model 入门》，理解去噪扩散与流匹配速度场。",
    checkpoints: [
      { id: "p2-1", label: "前置要点占位 2.1" },
      { id: "p2-2", label: "前置要点占位 2.2" },
    ],
  },
  {
    id: "pre-03",
    code: "PRE · 03",
    title: "机器人硬件与本体常识 101",
    desc: "可挂接如《Humanoid Hardware 入门 101》，了解执行器、相机与本体感受。",
    checkpoints: [
      { id: "p3-1", label: "前置要点占位 3.1" },
      { id: "p3-2", label: "前置要点占位 3.2" },
    ],
  },
  {
    id: "pre-04",
    code: "PRE · 04",
    title: "VLM 与 Agent / 仿真环境直觉",
    desc: "理解 PaliGemma / Qwen-VL、MuJoCo / Isaac 与 CUA → RUA 映射。",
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
