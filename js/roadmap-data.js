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
    note: `> **聚合站占位（SayCan / PaLM-E）**：讲解待补。\n\n### 核心工作\n- **SayCan**（2022.04，\`arXiv:2204.01691\`）：LLM 语义得分 × 物理可供性 Affordance（受限于预定义技能库）\n- **PaLM-E**（2023.03，\`arXiv:2303.03378\`）：最大 562B，把图像与连续状态直接嵌入词空间，展示具身正向迁移（但仍输出文字计划）`,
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
    note: `> **里程碑占位（Code as Policies）**：讲解待补。\n\n- **Code as Policies**（2022.09，\`arXiv:2209.07753\`，Google）：LLM 编写调用感知/控制 API 的 Python 程序（遗留痛点：一次写完，执行中看不到场景反馈）\n- 向后直接引出 **支柱 C · RUA**（\`C1\`）。`,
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
    note: `> **站点占位（RT-1）**：讲解待补。\n\n- **RT-1**（2022.12，\`arXiv:2212.06817\`）：35M，EfficientNet + FiLM + TokenLearner，3Hz，256 bins 离散动作\n- 关键澄清：真正的首个 VLA 是 **RT-2（M5）**。`,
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
    note: `> **聚合站占位（ALOHA/ACT & Diffusion Policy）**：讲解待补。\n\n- **ALOHA / ACT**（2023.04，\`arXiv:2304.13705\`；续作 Mobile ALOHA \`2401.02117\`）：开源双臂遥操 + Action Chunking（仿真的 1% → 44%）\n- **Diffusion Policy**（2023.03，\`arXiv:2303.04137\`）：用去噪扩散表达多模态动作分布\n- 延伸优化（不在大脑主线展开）：关于误差累积的另一条补救「在访问状态采纠偏」详见 \`papers.html\` 中的 **HG-DAgger**（\`1810.02890\`）与 RL 进阶。`,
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
    note: `> **站点占位（RT-2）**：讲解待补。\n\n- **RT-2**（2023.07，\`arXiv:2307.15818\`，PaLI-X 55B / PaLM-E）：Co-Fine-Tuning 混合网络图文数据与机器人轨迹，1–3Hz 云端运行。`,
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
    note: `> **数据底座聚合站（OXE & Data Pyramid）**：讲解待补。\n\n- **Open X-Embodiment**（2023.10，\`arXiv:2310.08864\`）：21 机构 60 数据集，RT-1-X / RT-2-X 验证容量门槛\n- **数据金字塔延伸**（不单开大脑分支）：**DROID**（\`2403.12945\`，350h 野外）、**UMI**（\`2402.10329\`，无本体手持夹爪）、**MimicGen**（\`2310.17596\`，合成扩增）、**EgoMimic**（\`2410.24221\`，第一人称人手）、**LAPA**（\`2410.11758\`，无动作标签隐动作预训练）、**HPT**（\`2409.20537\`，异构 stem 共享主干）。`,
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
    note: `> **站点占位（OpenVLA）**：讲解待补。\n\n- **OpenVLA**（2024.06，\`arXiv:2406.09246\`）：SigLIP + DINOv2 + Llama 2 7B，97 万轨迹，约 6Hz（RTX 4090）\n- 同系对比：**Octo**（\`2405.12213\`，先驱开源通用 Diffusion 策略）、**OpenVLA-OFT**（\`2502.19645\`，单任务并行 L1 回归 97.1%）、**SmolVLA**（\`2506.01844\`，0.45B 轻量端侧）。`,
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
    note: `> **站点占位（π0）**：讲解待补。\n\n- **π0**（2024.10，\`arXiv:2410.24164\`，Physical Intelligence）：流匹配与 Action Expert 是从 **π0** 开始引入的（本地 RTX 4090 约 73ms / chunk）。`,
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
    note: `> **总分叉奇点**：讲解待补。\n\n- **Figure Helix**（2025.02）：7B VLM (7–9Hz) + 80M 快策略 (200Hz)\n- **Hi Robot**（2025.02，\`arXiv:2502.19417\`）：以自然语言为层间接口支持途中纠错\n- **GR00T N1**（2025.03，\`arXiv:2503.14734\`，NVIDIA）：发现读 VLM **第 12 层特征**既快又准（后续迭代至 N1.6）\n\n### 前方三大纯正具身大脑支柱\n- **A · VLA**：反应式大脑（语义 + 动作），分「流式连续」vs「离散统一」\n- **B · WAM**：预测式大脑（物理动力学），分「渲染解码」/「仅隐空间」/「无视频生成」\n- **C · RUA**：通用模型/编码智能体大脑，分「调工具」/「AMP Harness」/「原生后训练实时」`,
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
    note: `> **VLA 子分叉站**：讲解待补。\n\n- **π0.5**（2025.04，\`arXiv:2504.16054\`）：异构联合训练，第一阶段 97.6% 样本来自非目标任务\n- **Knowledge Insulation**（2025.05，\`arXiv:2505.23705\`）：骨干吃离散 FAST token 与 Web 数据，动作专家跑 Flow，中间 \`stop-gradient\` 隔离\n- 附注：**Gemini Robotics 1.0/1.5**（\`2503.20020\`）也将 ER 空间推理与控制拆层。`,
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
    note: `> **流式 VLA 聚合站**：讲解待补。\n\n- **RTC**（2025.06，\`arXiv:2506.07339\`）：异步推理下冻结即将执行的动作并 inpaint 剩余部分\n- **FASTER**（2026.03，\`arXiv:2603.19199\`）：Horizon-Aware 调度专攻高速动态响应（如乒乓）\n- 附注：**JADE**（\`2611.01215\`，VLM 参与每步联合去噪）。`,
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
    note: `> **π 系列续作里程碑**：讲解待补。\n\n- **MEM**（2026.03，\`arXiv:2603.03596\`）：短期高频视觉记忆 + 长期语义语言记忆\n- **π0.7**（2026.04，\`arXiv:2604.15483\`）：Gemma 3 4B + 860M 专家，用子目标图与质量评分元数据实现可驾驭与组合涌现\n- **π1**（2026.12.16，Physical Intelligence 技术发布）：**Action-Native** 架构，MoT 联合预训练视觉/语言/连续动作/视频生成 + 价值专家，*Physical Task Horizon* 从 ~39s 跃升至 **6m53s**。`,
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
    note: `> **离散 VLA 聚合站**：讲解待补。\n\n- **π0-FAST**（2025.01，\`arXiv:2501.09747\`）：DCT 频域压缩 + BPE，训练快 5×（但 RTX 4090 解码约 750ms，适合训练而非极速动态控制）\n- **VLA-0**（2025.10，\`arXiv:2510.13054\`，NVIDIA）：零架构改造纯文本数字字符串直出\n- 附注：**ECoT**（\`2407.08693\`，动作前生成具身思维链）。`,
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
    note: `> **离散 VLA 前沿站**：讲解待补。\n\n- **Amazon Ora / ROMA**（2026.12，Amazon FAR × UCB/CMU，基于 \`Qwen3.5-9B\`，Apache-2.0）：推理文本与 30Hz 双臂动作交替原生输出\n- **闭源对照**：Amazon **FAR-1**（2026.12，62B MoE 全模态进仓约 500 台）\n- **重名消歧**：不是 UC San Diego 的开源 RUA Harness **ORA**（见 \`RA1\`）。`,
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
    note: `> **WAM 边界子分叉站**：讲解待补。\n\n- **潜空间想象**：**World Models**（\`1803.10122\`）→ **Dreamer V1→V3**（\`2301.04104\`）→ **Dreamer 4**（\`2509.24527\`，块因果 Transformer + 离线挖钻）\n- **视频神经模拟器**：**UniSim**（\`2310.06114\`）→ **Genie 1–3**（\`2402.15391\`）→ **NVIDIA Cosmos 1.0→3**（\`2501.03575\` / \`2606.02800\`）\n- **边界定义**（引自 \`world-action-models.github.io\`）：只有预测的未来直接参与动作生成/打分/优化，才叫 **WAM**；演进规律是 **「少推演、保控制」**。`,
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
    note: `> **渲染后解码 WAM**：讲解待补。\n\n- **UniPi**（2023.02，\`arXiv:2302.00111\`）：文本生未来视频 + 逆动力学模型（IDM）\n- **GR-1 / GR-2**（2023 / 2024.10 \`arXiv:2410.06158\`）：3800 万视频片段预训练，自回归联合预测画面与动作`,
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
    note: `> **渲染后解码标杆**：讲解待补。\n\n- **DreamZero**（2026.02，\`arXiv:2602.15922\`）：14B 预训练图生视频扩散模型，仅 10–20 分钟他机或人类纯视频示范即可让未见任务相对提升 >42%。`,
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
    note: `> **仅隐空间 WAM 聚合站**：讲解待补。\n\n- **VPP → VPP2**（\`2412.14803\` → \`2610.10270\`）：事件级视频预训练 + 单步视觉规划蒸馏 + MoT 隐式逆动力学\n- **UWM**（2025.04，\`arXiv:2504.02792\`，RSS 2025）：独立模态时间步统一策略、世界模型与视频生成\n- **Fast-WAM**（2026.03，\`arXiv:2603.16666\`）：训练用视频联合监督，**推理跳过未来画面生成**以大幅压低延迟\n- 附注：**UVA**（\`2503.00200\`）、**Cosmos Policy**（\`2601.16163\`）、**LingBot-VA**（\`2601.21998\` / 2.0 \`2607.08639\`）。`,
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
    note: `> **仅隐空间 WAM 前沿**：讲解待补。\n\n- **MotuBrain 1.0 → 2.0**（\`2604.27792\`，三流 MoT 11Hz → 2026 晚 **20B 四流**：Text + Video + Action + 3D Geometry / Depth Anything 3，约 250 万小时预训练）\n- **OpenWAM**（\`2609.07398\` / \`2610.07922\`，Stanford）：模块化开源框架，统一对比 VTA / ATV / Joint\n- **Phoenix**（2026.11，\`arXiv:2611.24938\`）：DINOv3 双教师蒸馏 + **CS-VAE** 保留空间结构布局，约 3.9 万小时预训练。`,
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
    note: `> **无视频生成 WAM**：讲解待补。\n\n- **I-JEPA → V-JEPA → V-JEPA 2-AC**（\`2301.08243\` / \`2404.08471\` / \`2506.09985\`）：百万小时视频抽象表征 + 62 小时动作条件化零样本规划\n- **CoT-VLA**（\`2503.22020\`）：动作前先预测未来子目标图像帧\n- **MolmoAct → MolmoAct2**（\`2508.07917\` → \`2605.02881\`）：深度 token + 2D 空间轨迹草图 token（可人工编辑）。`,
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
    note: `> **RUA 起源子分叉**：讲解待补。\n\n- **机器人线**：承接主干 \`M2 Code as Policies\` → **VoxPoser**（\`2307.05973\`）→ **ReKep**（\`2409.01652\`）\n- **CUA 线**：\`World of Bits\` → \`WebArena / OSWorld\` → \`Set-of-Mark / SeeAct\` → \`Claude computer use\` / \`OpenAI CUA\` → \`UI-TARS\`\n- **汇合点**：斯坦福 **VIA**（2026.07，虚拟半透明夹爪预览）+ MIT **Phillip Isola**（2026.09.07）命名 *Robot-Use Agents*\n- 延伸综述：\`tingdeliu.github.io/RUA-Survey/\`（PAPAV 物理五约束）。`,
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
    note: `> **混合工具派**：讲解待补。\n\n- **Gemini Robotics 2.0 / 2.5**（引自 Majumdar 课程讲座）：LLM 做 System 2 调度 VLA 并持续监控手部安全急停\n- **Anthropic Claude + MolmoAct2**（2026.07 博客）：LLM 直接修改/替换低层 VLA 动作反而低于单独 VLA（~85% → ~60%）\n- **Harness2**（2026.11，\`arXiv:2611.41846\`，清华/北大/银河通用，*区分于 Google \`2610.14224\`*）：外层编码智能体用接管探针决定训练 VLA 技能还是关键点定位器。`,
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
    note: `> **AMP / Harness 光谱**：讲解待补。\n\n- **薄派**：**OpenRUA**（\`2610.02459\`，零抽象 ROS 2）、**HexaShell**（\`2610.23479\`，14 个通用工具）、**AMP1**（\`2611.09892\`，Apple：最强的 4 个模型加辅助反降最多 7.5 分）\n- **厚派对照**：**Robo-Harness K1**（\`2609.29389\`）、**Auriga**（\`2611.01112\`，预览/准入网关/偏差即停）、**UCSD ORA**（开源 Harness 底座，≠ Amazon Ora VLA！）\n- 附注：**uni-robot-agent**（\`2611.01560\`）、**JustRUA**（\`2611.16009\`）。`,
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
    note: `> **RSI 与 Real-to-Sim**：讲解待补。\n\n- **Kinex**（\`2612.12448\`）：11 类统一设备 + 单 \`exec\` 异步编排，蒸馏出零 LLM 调用程序\n- **Robota-RSI**（\`2612.13193\`，NVIDIA）：预训练/巩固/后训练三阶段改 Harness，可跨模型迁移\n- **RAX**（\`2610.22496\`）与 **Gemini 4 Argon Cornhole**（引自 Majumdar 讲座）：先探索/自动搭建仿真器再练习改进，把数月 Real-to-Sim 压至一下午\n- 附注：**SnowBall**（\`2612.05284\`，三层条件经验库）、**COHERE**（\`2612.27471\`）。`,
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
    note: `> **原生与开源后训练 RUA**：讲解待补。\n\n- **破局点**：**GPT-6 Astra (RoboDojo)**（2026.09，官方基线 Score 28.97）及 **Fable 5.2**（课程讲座引述）\n- **PyRUA 系列（PKU）**：**PyRUA-Lean**（\`2610.01939\`，省 65% token + 4B Coder）→ **PyRUA-Coder 1.0**（\`2612.17172\`，RCR 行级语义注释，27B 实时）\n- **冷启动三角**：**PEAR**（\`2611.18562\`，27B 无 Harness 纯仿真 RL，不伤通用能力）· **Fast-RUA**（\`2612.06021\`，<1s/轮）· **Datum**（\`2612.35146\`，4B 脚本 SFT 37.5h 追平，揭露 RL 教不会缺失技能）\n- 附注：**CaPtain**（\`2610.40799\`）、**PEAR-Go**（\`2612.29072\`）、**SPAR**（\`2612.22941\`）。`,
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
    note: `> **RUA 实时化与评测红线**：讲解待补。\n\n- **Lento 1.0**（2026.12，\`arXiv:2612.18627\`）：最小完备接口 Min ARI，纯仿真 SFT 真机单轮 0.89s（排除网络）\n- **RoboLive**（2026.12，\`arXiv:2612.15093\`）：0.22M 注意力探针 0.19s 读 3D 目标 + 20Hz 跟踪\n- **延伸与红线**：**StreamRUA**（\`2612.26902\`）、**RUABench**（\`2612.25287\`）；RoboDojo 合规第 1 名 \`45.93\` vs 带星号 \`89.80*\` 不可混排比较，且 OpenRUA 不暂停仿真时 100s 内成功率 0%。`,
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
    note: `> **终章汇合站（AW-0）**：讲解待补。\n\n- **AW-0**（2026.10，\`arXiv:2610.30136\`，UC Berkeley / NVIDIA / UPenn）：桥接 **VLA 动作（支柱 A）**、**WAM 视频（支柱 B）** 与 **RUA 代码（支柱 C）**。`,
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
