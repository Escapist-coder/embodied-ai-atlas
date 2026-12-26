/**
 * =========================================================================
 * 具身智能图谱 — 扩展板块数据配置（学术热点 / 面经 / 项目推荐 / 秋招 / 避坑）
 * =========================================================================
 * 当前为「白纸骨架框架版」：所有条目均已定义好字段结构、节点映射与交互接口，
 * 后续只需直接在此文件中替换占位文案或追加新条目即可上线。
 *
 * 字段约定：
 * - relatedNodes: 关联 js/roadmap-data.js 中的节点 ID（如 "m4", "m6", "a1", "b4"），
 *   页面会自动渲染可点击的跃迁标签，直达 roadmap.html 对应 3D 站点。
 */

export const PATH_GUIDES = [
  {
    id: "beginner",
    label: "纯零基础入门",
    badge: "RECOMMENDED · 小白首选",
    summary: "先补齐最小前置概念，再按顺序打通 M1–M7 公共主干，优先看懂 VLA 分支，最后用入门项目建立手感。",
    steps: [
      { label: "前置知识打卡", href: "./prerequisites.html", meta: "PRE" },
      { label: "公共主干 M1–M7", href: "./roadmap.html?node=m1", meta: "3D 主干" },
      { label: "VLA 进阶 A1–A4", href: "./roadmap.html?node=a1", meta: "分支 A" },
      { label: "入门项目推荐", href: "./career.html#projects", meta: "动手" },
    ],
  },
  {
    id: "transfer",
    label: "有 CV / LLM 背景",
    badge: "FAST TRACK · 迁移视角",
    summary: "跳过基础网络扫盲，直接聚焦动作表示（M3–M4）、VLA 与流匹配（M5–M6），横向对比 A/B/C 三条路线并跟进热点。",
    steps: [
      { label: "动作块与扩散策略", href: "./roadmap.html?node=m3", meta: "M3–M4" },
      { label: "VLA 与流匹配", href: "./roadmap.html?node=m5", meta: "M5–M6" },
      { label: "世界模型 / WAM", href: "./roadmap.html?node=b1", meta: "分支 B" },
      { label: "学术热点跟进", href: "./papers.html", meta: "前沿" },
    ],
  },
  {
    id: "career",
    label: "备战实习与秋招",
    badge: "INTERVIEW · 求职冲刺",
    summary: "围绕高频考点节点（M4 / M6 / M7 / A1 / B4）做概念闭环，结合面经自检、项目包装与秋招时间线清单。",
    steps: [
      { label: "双系统奇点 M7", href: "./roadmap.html?node=m7", meta: "核心必考" },
      { label: "面经与高频考点", href: "./career.html#interview", meta: "刷题" },
      { label: "简历加分项目", href: "./career.html#projects", meta: "实战" },
      { label: "秋招注意事项", href: "./career.html#autumn", meta: "清单" },
    ],
  },
];

/**
 * 已核实的 3 个高频误区澄清（来源于 CONTENT_GUIDE.md，可直接展示）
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
      "不是。Flow Matching 连续动作专家是在 π0（2024.10）里引入的；快慢双系统则由 Helix / Hi Robot / GR00T N1（2025.02–03）立为公共范式；π0.5（2025.04）核心是异构数据联合训练与知识隔离（Knowledge Insulation）。",
    relatedNodes: ["m6", "m7", "a1"],
  },
  {
    id: "myth-far",
    tag: "前沿定位",
    question: "FAR-1 和 Ora（ROMA）是同一个模型吗？",
    answer:
      "不是。二者均出自 Amazon FAR（2026.12）：FAR-1 是约 62B MoE 的闭源原生全模态重型模型（面向仓储部署），而 Ora / ROMA 是基于 Qwen3.5-9B 的开源 30Hz 双臂实时 VLA。",
    relatedNodes: ["a4"],
  },
];

/**
 * 学术热点与论文跟进（槽位骨架）
 * category: "vla" | "world-model" | "experience" | "foundations"
 * status: "待填精读" | "跟踪中" | "已入图谱" | "经典必读"
 */
export const PAPER_CATEGORIES = [
  { id: "all", label: "全部" },
  { id: "vla", label: "VLA 与全模态" },
  { id: "world-model", label: "世界模型 / WAM" },
  { id: "experience", label: "经验与新范式" },
  { id: "foundations", label: "基础基石" },
];

export const PAPERS_HOTSPOTS = [
  {
    id: "paper-slot-01",
    date: "待填 · 2026.12",
    status: "待填精读",
    category: "vla",
    title: "论文精读槽位 01 · 全模态与端侧实时 VLA 对比",
    venue: "占位 · 可填入 arXiv / 博客出处",
    summary: "后续在此补充 FAR-1 / Ora（ROMA）或最新 VLA 架构的精读笔记：输入模态、推理频率、训练配方与落地局限。",
    tags: ["VLA", "全模态", "槽位占位"],
    relatedNodes: ["a4"],
    url: "",
    note: "在此写入核心洞察、实验对比表、个人评价及复现线索。",
  },
  {
    id: "paper-slot-02",
    date: "待填 · 2026",
    status: "跟踪中",
    category: "world-model",
    title: "论文精读槽位 02 · World Action Model（WAM）进展",
    venue: "占位 · 可填入 LingBot-VA / DreamZero 等出处",
    summary: "追踪视频生成与动作预测联合建模的最新论文，重点对比推演延时、动作一致性与闭环真机成功率。",
    tags: ["WAM", "世界模型", "槽位占位"],
    relatedNodes: ["b3", "b4"],
    url: "",
    note: "可按「动机 → 架构 → 评测基准 → 局限」模板填充。",
  },
  {
    id: "paper-slot-03",
    date: "待填 · 2026",
    status: "跟踪中",
    category: "experience",
    title: "论文精读槽位 03 · 人类经验视频与机器人 ICL",
    venue: "占位 · 可填入 Natura-1 / CO01 或新工作",
    summary: "关注脱离昂贵遥操作的新数据范式与免重训上下文学习路线，评估是否需要扩展到图谱 C3 延伸站。",
    tags: ["第一人称数据", "ICL", "槽位占位"],
    relatedNodes: ["c1", "c2", "c3"],
    url: "",
    note: "记录哪些新工作值得升格为图谱中的正式里程碑。",
  },
  {
    id: "paper-slot-04",
    date: "待填 · 基石",
    status: "经典必读",
    category: "foundations",
    title: "论文精读槽位 04 · 经典基石导读（Diffusion / π0 / π0.5）",
    venue: "占位 · 对应公共主干精读清单",
    summary: "面向入门小白的经典论文拆解位，后续可放入公式直觉图解、关键超参与常见阅读疑问。",
    tags: ["入门精读", "基石", "槽位占位"],
    relatedNodes: ["m4", "m6", "a1"],
    url: "",
    note: "与 3D 路线节点抽屉保持同源呼应。",
  },
];

/**
 * 面经与高频考点（槽位骨架，挂靠 3D 节点）
 * category: "foundation" | "vla" | "world-model" | "engineering"
 */
export const INTERVIEW_CATEGORIES = [
  { id: "all", label: "全部方向" },
  { id: "foundation", label: "策略与基础" },
  { id: "vla", label: "VLA 与多模态" },
  { id: "world-model", label: "世界模型 / WAM" },
  { id: "engineering", label: "遥操与工程落地" },
];

export const INTERVIEW_SLOTS = [
  {
    id: "iv-01",
    category: "foundation",
    difficulty: "高频必问",
    question: "为什么机器人操作任务里常用 Diffusion / Flow Matching，而不直接用 MSE 回归动作？",
    hint: "围绕「多模态动作分布平均」「轨迹抖动」与「推理步数/频率权衡」展开（完整参考答案待填）。",
    source: "考点占位 · 策略算法岗",
    relatedNodes: ["m4", "m6"],
    answer: "",
  },
  {
    id: "iv-02",
    category: "foundation",
    difficulty: "高频必问",
    question: "Action Chunking（一次预测 K 步动作）解决了什么问题？又会引入什么新问题？",
    hint: "提示：误差累积 vs 开环响应迟滞 / chunk 边界拼接抖动（完整解答与 RTC 对比待填）。",
    source: "考点占位 · 策略/控制岗",
    relatedNodes: ["m3", "a2"],
    answer: "",
  },
  {
    id: "iv-03",
    category: "vla",
    difficulty: "进阶高频",
    question: "请区分 RT-1、RT-2、OpenVLA、π0 与 π0.5 各自最核心的一次范式跃迁。",
    hint: "重点避开「RT-1 接了 VLM」和「π0.5 首次提出流匹配」这两个常见误答（详解待填）。",
    source: "考点占位 · VLA 研发岗",
    relatedNodes: ["m2", "m5", "m6", "a1"],
    answer: "",
  },
  {
    id: "iv-04",
    category: "vla",
    difficulty: "进阶高频",
    question: "什么是 Knowledge Insulation（知识隔离）？它为什么能保护 VLM 的语义推理能力？",
    hint: "提示：stop-gradient、异构数据联合训练与动作微调梯度冲突（完整答案待填）。",
    source: "考点占位 · VLA 算法岗",
    relatedNodes: ["a1"],
    answer: "",
  },
  {
    id: "iv-05",
    category: "world-model",
    difficulty: "研究向",
    question: "像素空间预测的世界模型与 JEPA 潜空间表征预测各有什么优劣？",
    hint: "围绕冗余纹理计算量、表征坍塌、可解释性与规划接口展开（完整面经待填）。",
    source: "考点占位 · 世界模型岗",
    relatedNodes: ["b1", "b2", "b4"],
    answer: "",
  },
  {
    id: "iv-06",
    category: "engineering",
    difficulty: "实战高频",
    question: "真机部署时模型推理延迟较高，如何让双臂/全身动作依然平滑连续？",
    hint: "提示：快慢双系统、异步推理、RTC（Real-Time Chunking）、动作插值与控制频率（待填）。",
    source: "考点占位 · 部署/系统岗",
    relatedNodes: ["m7", "a2"],
    answer: "",
  },
];

/**
 * 项目推荐（分硬件门槛四档，槽位骨架）
 * tier: "no-gpu" | "single-gpu" | "hardware" | "portfolio"
 */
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
    stack: ["Python", "数据格式", "可视化"],
    goal: "后续填入具体开源数据集与 notebooks 链接，让小白 1 个周末看懂图像、语言指令、本体状态与动作轨迹如何对齐。",
    deliverable: "产出占位：一份轨迹回放与统计分析报告（待补）",
    relatedNodes: ["m3", "m5"],
    repoUrl: "",
  },
  {
    id: "proj-02",
    tier: "single-gpu",
    tierLabel: "单卡仿真",
    title: "项目槽位 02 · 经典策略基线复现（ACT / Diffusion Policy）",
    hardware: "单张消费级 GPU / 云端租卡",
    stack: ["PyTorch", "仿真基准", "复现对比"],
    goal: "后续填入仿真环境、训练命令与评估指标，跑通从采集/下载示范数据到策略闭环评估的完整流程。",
    deliverable: "产出占位：基线成功率对比 + 消融实验记录（待补）",
    relatedNodes: ["m3", "m4"],
    repoUrl: "",
  },
  {
    id: "proj-03",
    tier: "hardware",
    tierLabel: "低成本真机",
    title: "项目槽位 03 · 桌面低成本双臂/单臂遥操与微调",
    hardware: "低成本开源机械臂套件 + 相机",
    stack: ["遥操采集", "开源 VLA 微调", "真机部署"],
    goal: "后续填入硬件清单、标定避坑、数据清洗与微调指南，帮想动手做真机的同学少走弯路。",
    deliverable: "产出占位：真机任务 Demo 视频 + 失败案例复盘（待补）",
    relatedNodes: ["m3", "m6"],
    repoUrl: "",
  },
  {
    id: "proj-04",
    tier: "portfolio",
    tierLabel: "简历综合",
    title: "项目槽位 04 · 可写进简历的工程闭环项目模板",
    hardware: "仿真或真机均可（重在指标与工程深度）",
    stack: ["系统延迟优化", "泛化评测", "实验报告"],
    goal: "后续填入面向实习/秋招的项目结构建议：如何定义 OOD 泛化评测、定位失效模式并量化推理延迟收益。",
    deliverable: "产出占位：结构化 README + 评测表 + 面试可讲故事线（待补）",
    relatedNodes: ["m7", "a1", "a2"],
    repoUrl: "",
  },
];

/**
 * 秋招注意事项（结构化时间线 + 可本地勾选清单）
 */
export const AUTUMN_SECTIONS = [
  {
    id: "autumn-timeline",
    phase: "STAGE 01 · 时间线",
    title: "关键时间节点（占位 · 待按届别细化）",
    desc: "梳理从暑期实习、提前批、正式批到补录的节奏安排，避免错过具身方向较早启动的团队。",
    checklist: [
      { id: "au-1-1", label: "清单占位：明确目标批次与投递时间表（暑期 / 提前批 / 正式批）" },
      { id: "au-1-2", label: "清单占位：提前整理目标公司/实验室的路线倾向（VLA / 世界模型 / 运控 / 系统）" },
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
      { id: "au-3-1", label: "清单占位：区分算法/VLA 岗与系统/部署岗的准备侧重点" },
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
