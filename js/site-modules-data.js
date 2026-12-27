/**
 * =========================================================================
 * 具身智能图谱 — 扩展板块数据配置（学术热点 / 面经 / 项目推荐 / 秋招 / 避坑）
 * =========================================================================
 * 所有 `relatedNodes` 均与最新 `js/roadmap-data.js`（33 站 · 嵌套细分星轨）保持同步。
 */

export const PATH_GUIDES = [
  {
    id: "beginner",
    label: "纯零基础入门",
    badge: "RECOMMENDED · 小白首选",
    summary: "先补齐最小前置概念，再按顺序打通 M1–M9 公共主干，优先看懂 VLA（流式/离散）与 RUA 两条最热路线。",
    steps: [
      { label: "前置知识打卡", href: "./prerequisites.html", meta: "PRE" },
      { label: "公共主干 M1–M9", href: "./roadmap.html?node=m1", meta: "3D 主干" },
      { label: "VLA 分支 A1", href: "./roadmap.html?node=a1", meta: "流式 / 离散" },
      { label: "入门项目推荐", href: "./career.html#projects", meta: "动手" },
    ],
  },
  {
    id: "transfer",
    label: "有 CV / LLM 背景",
    badge: "FAST TRACK · 迁移视角",
    summary: "跳过基础网络扫盲，直击 RT-2 / OpenVLA / π0（M5–M8），横向对比 WAM（级联/联合）与 RUA（Harness/后训练）。",
    steps: [
      { label: "VLA 奠基 M5–M8", href: "./roadmap.html?node=m5", meta: "M5–M8" },
      { label: "WAM 世界动作模型", href: "./roadmap.html?node=b1", meta: "级联 / 联合" },
      { label: "RUA 智能体 C1", href: "./roadmap.html?node=c1", meta: "CUA 汇合" },
      { label: "学术热点跟进", href: "./papers.html", meta: "前沿" },
    ],
  },
  {
    id: "career",
    label: "备战实习与秋招",
    badge: "INTERVIEW · 求职冲刺",
    summary: "围绕高频必考节点（M4 / M7 / M8 / M9 / A1 / BJ2 / CT2）做概念闭环，结合面经自检、项目包装与秋招清单。",
    steps: [
      { label: "双系统奇点 M9", href: "./roadmap.html?node=m9", meta: "核心必考" },
      { label: "面经与高频考点", href: "./career.html#interview", meta: "刷题" },
      { label: "简历加分项目", href: "./career.html#projects", meta: "实战" },
      { label: "秋招注意事项", href: "./career.html#autumn", meta: "清单" },
    ],
  },
];

/**
 * 已核实的 4 个高频误区与重名消歧
 */
export const COMMON_MYTHS = [
  {
    id: "myth-rt1",
    tag: "VLA 起源",
    question: "RT-1 是第一个让互联网 VLM 直接输出动作的 VLA 吗？",
    answer:
      "不是。RT-1（2022.12）用的是 EfficientNet + FiLM + TokenLearner，并未接入互联网预训练 VLM，核心突破在于规模化真机数据与动作离散化 token；真正意义上的首个 VLA 是半年后的 RT-2（2023.07）。",
    relatedNodes: ["m2", "m5"],
  },
  {
    id: "myth-pi0",
    tag: "流匹配与双系统",
    question: "Flow Matching（流匹配）是在 π0.5 里首次提出的吗？",
    answer:
      "不是。OpenVLA（2024.06）开启开源 7B VLA 生态，Flow Matching 连续动作专家是在 π0（2024.10）里引入的；快慢双系统则由 Helix / Hi Robot / GR00T N1（2025.02–03）立为公共范式；π0.5 与 Knowledge Insulation（2025.04–05）核心是异构联训与知识隔离。",
    relatedNodes: ["m7", "m8", "m9", "a1"],
  },
  {
    id: "myth-ora",
    tag: "重名消歧",
    question: "Amazon Ora（ROMA）和 UCSD 的 ORA 是同一个东西吗？",
    answer:
      "不是！Amazon FAR 的 Ora / ROMA（2026.12）是 9B 开源统一 token 流 VLA 模型（30Hz 双臂无外挂动作头）；UC San Diego 的 ORA（Apache-2.0, v0.1）则是开源 RUA Harness（体素碰撞 + move_pose + 代码模式）。",
    relatedNodes: ["ad2", "ch1"],
  },
  {
    id: "myth-sim-pause",
    tag: "RUA 评测红线",
    question: "排行榜上 RUA 动辄 80%–90% 成功率，可以直接和 VLA 横向比吗？",
    answer:
      "不能。很多 RUA 评测在模型思考时暂停仿真（掩盖几十到几百秒空闲），且部分榜单条目含任务专用提示（如 RoboDojo 合规第 1 名 45.93 vs 带星号 89.80*）。对比必须固定 Harness、计时规则与提示词口径。",
    relatedNodes: ["ct2", "ct3"],
  },
];

export const PAPER_CATEGORIES = [
  { id: "all", label: "全部" },
  { id: "vla", label: "VLA（流式 / 离散）" },
  { id: "wam", label: "WAM（级联 / 联合）" },
  { id: "rua", label: "RUA 智能体" },
  { id: "rl-data", label: "RL / 全身 / 数据" },
];

export const PAPERS_HOTSPOTS = [
  {
    id: "paper-slot-01",
    date: "跟踪中 · 2026.12",
    status: "待填精读",
    category: "vla",
    title: "离散统一流 vs 流式连续动作：Amazon Ora (ROMA) / π0.7 对照",
    venue: "占位 · 可填入 arXiv / 博客出处",
    summary: "同样是 VLA，一边是 MEM + π0.7 的流式连续动作专家，另一边是去掉外挂动作头的 Ora 统一 token 流与极简 VLA-0。",
    tags: ["VLA", "流式/离散", "槽位占位"],
    relatedNodes: ["ad1", "ad2", "af2"],
    url: "",
    note: "在此写入延迟、精度、微调成本与泛化表现对比。",
  },
  {
    id: "paper-slot-02",
    date: "跟踪中 · 2026.11",
    status: "待填精读",
    category: "wam",
    title: "结构表征与模块化 WAM：Phoenix & OpenWAM",
    venue: "arXiv:2611.24938 / 2610.07922",
    summary: "追踪 Phoenix 的 CS-VAE 场景结构表征与 OpenWAM 对 VTA / ATV / Joint 交互范式的系统消融结论。",
    tags: ["WAM", "Phoenix", "OpenWAM"],
    relatedNodes: ["bc2", "bj2"],
    url: "",
    note: "对比纯像素预测、抽象表征（JEPA）与结构潜变量在长程接触任务上的差异。",
  },
  {
    id: "paper-slot-03",
    date: "跟踪中 · 2026.12",
    status: "待填精读",
    category: "rua",
    title: "RUA 开源后训练与实时化：PyRUA-Coder 1.0 / PEAR / Fast-RUA / Lento / Datum",
    venue: "参考 RUA-Survey 23 篇精读",
    summary: "整理 RUA 的冷启动三角、行级语义推理（RCR）、Min ARI 接口以及 RoboLive 揭示的「仿真暂停」问题。",
    tags: ["RUA", "PyRUA", "Lento"],
    relatedNodes: ["ct1", "ct2", "ct3"],
    url: "",
    note: "重点记录算力开销、通用能力保持度以及真机实时延迟口径。",
  },
  {
    id: "paper-slot-04",
    date: "跟踪中 · 2026.10",
    status: "观察样本",
    category: "rl-data",
    title: "三流合一与行业观察：AW-0 / Natura-1 / CO01",
    venue: "占位 · 行业动态与未定型前沿",
    summary: "持续观察把代码、视频和动作三流合一的 AW-0，以及工业界的第一人称视频 / 上下文学习探索（暂不挤占主演进星轨）。",
    tags: ["AW-0", "行业观察", "槽位占位"],
    relatedNodes: ["aw0", "e2"],
    url: "",
    note: "后续若出现公认范式突破，再升格至主图谱。",
  },
];

export const INTERVIEW_CATEGORIES = [
  { id: "all", label: "全部方向" },
  { id: "foundation", label: "策略与基础" },
  { id: "vla", label: "VLA（流式 / 离散）" },
  { id: "wam", label: "世界模型 / WAM" },
  { id: "rua-rl", label: "RUA / RL / 工程" },
];

export const INTERVIEW_SLOTS = [
  {
    id: "iv-01",
    category: "foundation",
    difficulty: "高频必问",
    question: "为什么机器人操作任务常用 Diffusion / Flow Matching，而不直接用 MSE 回归动作？",
    hint: "围绕「多模态动作分布平均」「轨迹抖动」与「推理步数/频率权衡」展开（完整答案待填）。",
    source: "考点占位 · 策略算法岗",
    relatedNodes: ["m4", "m8"],
    answer: "",
  },
  {
    id: "iv-02",
    category: "foundation",
    difficulty: "高频必问",
    question: "Action Chunking（一次预测 K 步动作）解决了什么问题？又会引入什么新问题？",
    hint: "提示：误差累积 vs 开环响应迟滞 / chunk 边界拼接抖动（完整解答与 RTC 对比待填）。",
    source: "考点占位 · 策略/控制岗",
    relatedNodes: ["m3", "af1"],
    answer: "",
  },
  {
    id: "iv-03",
    category: "vla",
    difficulty: "进阶高频",
    question: "请区分 RT-1、RT-2、OpenVLA、π0、π0.5 与 π0.7 各自最核心的一次范式跃迁。",
    hint: "重点避开「RT-1 接了 VLM」和「π0.5 首次提出流匹配」这两个常见误答（详解待填）。",
    source: "考点占位 · VLA 研发岗",
    relatedNodes: ["m2", "m5", "m7", "m8", "a1", "af2"],
    answer: "",
  },
  {
    id: "iv-04",
    category: "vla",
    difficulty: "进阶高频",
    question: "离散 token（FAST / VLA-0 / Ora）与连续流匹配动作头（π0 / FASTER）各有什么取舍？",
    hint: "从词表/精度瓶颈、推理延迟、VLM 知识保持与端到端统一性四个角度作答（待填）。",
    source: "考点占位 · VLA 算法岗",
    relatedNodes: ["ad1", "ad2", "af1"],
    answer: "",
  },
  {
    id: "iv-05",
    category: "wam",
    difficulty: "研究向",
    question: "级联式 WAM（VPP / OpenWAM-VTA）与联合式 WAM（UWM / DreamZero / Phoenix）差异在哪？",
    hint: "对比表征空间、逆动力学误差传播、多任务复用与推理成本（完整面经待填）。",
    source: "考点占位 · 世界模型岗",
    relatedNodes: ["bc1", "bc2", "bj1", "bj2"],
    answer: "",
  },
  {
    id: "iv-06",
    category: "rua-rl",
    difficulty: "实战高频",
    question: "RUA 为什么常被诟病慢与贵？PyRUA-Coder、Fast-RUA、Lento、RoboLive 分别怎么解？",
    hint: "提示：从 Python 交互单元/RCR、3D 工具+非思考 SFT、Min ARI、注意力探针异步控制作答（待填）。",
    source: "考点占位 · Agent/系统岗",
    relatedNodes: ["ct1", "ct2", "ct3"],
    answer: "",
  },
];

export const PROJECT_TIERS = [
  { id: "all", label: "全部档位" },
  { id: "no-gpu", label: "零显卡 / 跑通概念" },
  { id: "single-gpu", label: "单卡仿真复现" },
  { id: "hardware", label: "低成本真机" },
  { id: "portfolio", label: "简历综合项目" },
];

export const PROJECT_SLOTS = [
  {
    id: "proj-01",
    tier: "no-gpu",
    tierLabel: "零显卡 / 入门",
    title: "项目槽位 01 · 数据集可视化与动作分布分析",
    hardware: "笔记本 CPU / 免费 Colab 即可",
    stack: ["Python", "OXE / DROID", "可视化"],
    goal: "看懂图像、语言指令、本体状态与动作轨迹如何对齐，建立第一手数据直觉。",
    deliverable: "产出占位：一份轨迹回放与统计分析报告（待补）",
    relatedNodes: ["m3", "m6"],
    repoUrl: "",
  },
  {
    id: "proj-02",
    tier: "single-gpu",
    tierLabel: "单卡仿真",
    title: "项目槽位 02 · 经典策略基线复现（ACT / Diffusion Policy）",
    hardware: "单张消费级 GPU / 云端租卡",
    stack: ["PyTorch", "LIBERO / RoboTwin", "复现对比"],
    goal: "跑通从示范数据到闭环评估的完整流程，对比回归 vs 扩散 vs 动作块差异。",
    deliverable: "产出占位：基线成功率对比 + 消融实验记录（待补）",
    relatedNodes: ["m3", "m4"],
    repoUrl: "",
  },
  {
    id: "proj-03",
    tier: "hardware",
    tierLabel: "低成本真机",
    title: "项目槽位 03 · 桌面低成本机械臂遥操 / 开源 VLA 微调 / RUA 接入",
    hardware: "低成本开源机械臂套件 + 相机",
    stack: ["ALOHA / SO-101", "OpenVLA / RUA", "真机部署"],
    goal: "跑通硬件标定、数据清洗与 LoRA 微调，或用薄 Harness 接入通用模型体验 RUA 延迟与误差。",
    deliverable: "产出占位：真机任务 Demo 视频 + 失败案例复盘（待补）",
    relatedNodes: ["m3", "m7", "ch1"],
    repoUrl: "",
  },
  {
    id: "proj-04",
    tier: "portfolio",
    tierLabel: "简历综合",
    title: "项目槽位 04 · 可写进简历的闭环评测与优化项目模板",
    hardware: "仿真或真机均可（重在指标与工程深度）",
    stack: ["延迟优化", "扰动评测", "实验报告"],
    goal: "定义严谨的 OOD 泛化评测（避免「仿真暂停」口径误导），量化推理延迟与成功率权衡。",
    deliverable: "产出占位：结构化 README + 评测表 + 面试故事线（待补）",
    relatedNodes: ["m9", "af1", "ct3"],
    repoUrl: "",
  },
];

export const AUTUMN_SECTIONS = [
  {
    id: "autumn-timeline",
    phase: "STAGE 01 · 时间线",
    title: "关键时间节点（占位 · 待按届别细化）",
    desc: "梳理从暑期实习、提前批、正式批到补录的节奏安排，避免错过具身方向较早启动的团队。",
    checklist: [
      { id: "au-1-1", label: "清单占位：明确目标批次与投递时间表（暑期 / 提前批 / 正式批）" },
      { id: "au-1-2", label: "清单占位：整理目标公司/实验室的路线倾向（VLA / WAM / RUA / RL 全身）" },
    ],
  },
  {
    id: "autumn-resume",
    phase: "STAGE 02 · 简历与项目",
    title: "简历怎么写更有辨识度（占位）",
    desc: "具身岗更看重「你是否真的跑通过闭环并分析过失败原因」，而非空堆大模型热词。",
    checklist: [
      { id: "au-2-1", label: "清单占位：每个项目写清数据规模、评估协议、关键消融与定量指标" },
      { id: "au-2-2", label: "清单占位：准备 1 个可演示的 Demo 链接 / 短视频（真机或仿真闭环）" },
    ],
  },
  {
    id: "autumn-roles",
    phase: "STAGE 03 · 岗型认知",
    title: "不同岗位考察重点拆解（占位）",
    desc: "后续补充算法研究、策略微调、数据管线、仿真/Sim2Real 与真机部署工程岗的能力差异表。",
    checklist: [
      { id: "au-3-1", label: "清单占位：区分算法/VLA/WAM 岗与 RUA/系统/部署岗的准备侧重点" },
      { id: "au-3-2", label: "清单占位：准备手写代码高频题（Transformer / 扩散采样 / 几何变换等）" },
    ],
  },
  {
    id: "autumn-pitfalls",
    phase: "STAGE 04 · 避坑与复盘",
    title: "面试与 Offer 决策注意事项（占位）",
    desc: "后续填入常见反问问题（算力/真机资源、数据闭环、汇报与落地指标）以及每次面试后的复盘模板。",
    checklist: [
      { id: "au-4-1", label: "清单占位：准备对业务方的反问清单（真机配比、数据规模、评测口径）" },
      { id: "au-4-2", label: "清单占位：建立个人面经复盘文档，及时回补薄弱节点" },
    ],
  },
];
