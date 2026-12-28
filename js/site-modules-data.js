/**
 * =========================================================================
 * 具身智能图谱 — 扩展板块数据配置（学术热点 / 后续优化进阶 / 面经 / 项目 / 秋招）
 * =========================================================================
 * 所有 `relatedNodes` 均与 `js/roadmap-data.js`（27 站 · 纯粹具身大脑 3 大正交支柱）同步。
 * RL 与 HG-DAgger 等交互式优化进阶方法统一收归 `papers.html`，不干扰大脑主星图。
 */

export const PATH_GUIDES = [
  {
    id: "beginner",
    label: "纯零基础入门",
    badge: "RECOMMENDED · 小白首选",
    summary: "先补齐最小前置概念，再走通 M1–M9 公共主干，先看懂 VLA（流式/离散），再横向对比 WAM 与 RUA。",
    steps: [
      { label: "前置知识打卡", href: "./prerequisites.html", meta: "PRE" },
      { label: "公共主干 M1–M9", href: "./roadmap.html?node=m1", meta: "具身大脑奠基" },
      { label: "VLA 支柱 A1", href: "./roadmap.html?node=a1", meta: "流式 / 离散" },
      { label: "WAM / RUA 对照", href: "./roadmap.html?node=b1", meta: "预测 / 智能体" },
    ],
  },
  {
    id: "transfer",
    label: "有 CV / LLM 背景",
    badge: "FAST TRACK · 迁移视角",
    summary: "直接从 RT-2 / OpenVLA / π0（M5–M8）切入，重点看 WAM（渲染→隐空间→无视频）与 RUA 三种介入深度。",
    steps: [
      { label: "VLA 奠基 M5–M8", href: "./roadmap.html?node=m5", meta: "M5–M8" },
      { label: "WAM 演进 B1", href: "./roadmap.html?node=b1", meta: "少推演保控制" },
      { label: "RUA 智能体 C1", href: "./roadmap.html?node=c1", meta: "CaP × CUA" },
      { label: "RL 与 HG-DAgger 进阶", href: "./papers.html", meta: "优化专题" },
    ],
  },
  {
    id: "career",
    label: "备战实习与秋招",
    badge: "INTERVIEW · 求职冲刺",
    summary: "围绕高频节点（M4 / M7 / M8 / M9 / A1 / AF2 / BL2 / RN1）建立概念闭环，再补齐 RL / HG-DAgger 优化进阶。",
    steps: [
      { label: "双系统奇点 M9", href: "./roadmap.html?node=m9", meta: "核心必考" },
      { label: "面经与高频考点", href: "./career.html#interview", meta: "刷题" },
      { label: "简历加分项目", href: "./career.html#projects", meta: "实战" },
      { label: "秋招注意事项", href: "./career.html#autumn", meta: "清单" },
    ],
  },
];

export const COMMON_MYTHS = [
  {
    id: "myth-rt1",
    tag: "VLA 起源",
    question: "RT-1 是第一个让互联网 VLM 直接输出动作的 VLA 吗？",
    answer:
      "不是。RT-1（2022.12）用的是 EfficientNet + FiLM + TokenLearner，并未接入互联网预训练 VLM；真正意义上的首个 VLA 是半年后的 RT-2（2023.07）。",
    relatedNodes: ["m3", "m5"],
  },
  {
    id: "myth-pi0",
    tag: "流匹配与双系统",
    question: "Flow Matching（流匹配）是在 π0.5 里首次提出的吗？",
    answer:
      "不是。OpenVLA（2024.06）开启开源 7B 生态；Flow Matching 连续动作专家是在 π0（2024.10）里引入的；快慢双系统由 Helix / Hi Robot / GR00T N1（2025.02–03）立为公共范式；π0.5 与 Knowledge Insulation 核心是地点多样性与梯度隔离，π1（2026.12）才转向 Action-Native 联合预训练。",
    relatedNodes: ["m7", "m8", "m9", "a1", "af2"],
  },
  {
    id: "myth-ora",
    tag: "重名消歧",
    question: "Amazon Ora（ROMA）和 UCSD 的 ORA 是同一个东西吗？",
    answer:
      "不是！Amazon FAR 的 Ora / ROMA（2026.12）是 9B 开源统一 token 流 VLA 模型（30Hz 无外挂动作头）；UC San Diego 的 ORA（Apache-2.0, v0.1）则是开源 RUA Harness（体素碰撞 + move_pose + 代码模式）。",
    relatedNodes: ["ad2", "ra1"],
  },
  {
    id: "myth-wam",
    tag: "WAM 边界",
    question: "Dreamer、Genie 和 Cosmos 都算 World Action Model（WAM）吗？",
    answer:
      "不算。它们预测「执行动作后的未来状态」，属于纯世界模型 / 神经模拟器；只有当预测的未来表征直接参与动作生成、打分或优化时，才叫 WAM。",
    relatedNodes: ["b1", "bl1", "bl2"],
  },
];

export const PAPER_CATEGORIES = [
  { id: "all", label: "全部" },
  { id: "posttrain", label: "后续优化进阶（HG-DAgger & RL）" },
  { id: "vla", label: "VLA 前沿" },
  { id: "wam", label: "WAM 前沿" },
  { id: "rua", label: "RUA 前沿" },
];

export const PAPERS_HOTSPOTS = [
  {
    id: "paper-dagger-rl",
    date: "进阶专题 · 2018 — 2025",
    status: "后续进阶",
    category: "posttrain",
    title: "突破模仿学习上限：HG-DAgger → HIL-SERL → PA-RL / ConRFT",
    venue: "arXiv:1810.02890 / 2410.21845 / 2412.06685 / 2502.05450",
    summary: "不在大脑主星图展开，但它是真实部署必学的优化进阶：通过人类在线接管纠偏（HG-DAgger / HIL-SERL）与策略无关离线-在线 RL（PA-RL / ConRFT），消解 O(T²) 分布偏移。",
    tags: ["HG-DAgger", "HIL-SERL", "真机 RL"],
    relatedNodes: ["m4"],
    url: "",
    note: "另可延伸：iRe-VLA (2501.16664)、PPO > GRPO 实证 (2505.19789)、SimpleVLA-RL (2509.09674)、VLAC (2509.15937)、π*0.6 / RECAP (2511.14759) 与 Eureka (2310.12931)。",
  },
  {
    id: "paper-vla-pi1",
    date: "跟踪中 · 2026.12",
    status: "待填精读",
    category: "vla",
    title: "VLA 续作与原生统一流：π1 vs Amazon Ora (ROMA) / FAR-1",
    venue: "PI 技术发布 (2026.12) / Amazon FAR (2026.12)",
    summary: "对比两大收官路线：π1 用 Action-Native MoT 联合预训练视觉/语言/动作/视频（任务时长 6m53s）；Ora 彻底去掉外挂动作头，靠 9B 统一 token 流跑 30Hz 双臂。",
    tags: ["π1", "Ora/ROMA", "VLA"],
    relatedNodes: ["af2", "ad2"],
    url: "",
    note: "重点记录两者的推理延迟、微调门槛与跨任务泛化差异。",
  },
  {
    id: "paper-wam-seq",
    date: "跟踪中 · 2026.10 — 11",
    status: "待填精读",
    category: "wam",
    title: "WAM「少推演、保控制」：VPP2 / Fast-WAM / MotuBrain 2.0 / Phoenix / OpenWAM",
    venue: "2610.10270 / 2603.16666 / 2610.07922 / 2611.24938",
    summary: "紧扣 WAM 全架构综述（world-action-models.github.io）的三类演进：像素渲染、仅隐空间（含 20B 四流 MotuBrain 2.0 与结构表征 Phoenix）、无视频生成。",
    tags: ["WAM", "VPP2", "MotuBrain 2.0"],
    relatedNodes: ["bl1", "bl2", "bn1"],
    url: "",
    note: "另附行业观察样本：Natura-1 / CO01（暂不占主星轨，留作动态观察）。",
  },
  {
    id: "paper-rua-survey",
    date: "跟踪中 · 2026.07 — 12",
    status: "待填精读",
    category: "rua",
    title: "RUA 精选精读与评测红线：PyRUA-Coder 1.0 / PEAR / Fast-RUA / Lento / RoboLive",
    venue: "参考 RUA-Survey & Majumdar 普林斯顿讲座",
    summary: "整理 2026 下半年 RUA 的冷启动三角、RCR 行级语义推理、Min ARI 接口，以及「仿真暂停」与 RoboDojo 带星号榜（45.93 vs 89.80*）两大评测陷阱。",
    tags: ["RUA", "PyRUA", "评测红线"],
    relatedNodes: ["c1", "rn1", "rn2"],
    url: "",
    note: "可继续跟踪 AW-0 (2610.30136) 三流合一进展与 RoboPAIR 物理越狱安全议题。",
  },
];

export const INTERVIEW_CATEGORIES = [
  { id: "all", label: "全部方向" },
  { id: "foundation", label: "策略与基础" },
  { id: "vla", label: "VLA（流式 / 离散）" },
  { id: "wam", label: "世界模型 / WAM" },
  { id: "rua-opt", label: "RUA / 优化进阶" },
];

export const INTERVIEW_SLOTS = [
  {
    id: "iv-01",
    category: "foundation",
    difficulty: "高频必问",
    question: "为什么机器人操作任务常用 Diffusion / Flow Matching，而不直接用 MSE 回归动作？",
    hint: "围绕「多模态动作分布平均」「轨迹抖动」与「OpenVLA-OFT 单任务并行 L1 例外」展开（完整答案待填）。",
    source: "考点占位 · 策略算法岗",
    relatedNodes: ["m4", "m7", "m8"],
    answer: "",
  },
  {
    id: "iv-02",
    category: "foundation",
    difficulty: "高频必问",
    question: "Action Chunking 与 HG-DAgger 分别从哪个角度缓解模仿学习的 O(T²) 误差累积？",
    hint: "提示：前者压缩决策次数 N/K，后者在 Learner 访问状态上采人工纠偏（完整解答与 RTC 对比待填）。",
    source: "考点占位 · 策略/控制岗",
    relatedNodes: ["m4", "af1"],
    answer: "",
  },
  {
    id: "iv-03",
    category: "vla",
    difficulty: "进阶高频",
    question: "梳理 RT-1、RT-2、OpenVLA、π0、π0.5、π0.7 到 π1 各自最核心的一次范式跃迁。",
    hint: "重点区分「VLM 初始化语义 vs 新运动技能」「Knowledge Insulation」与「π1 Action-Native 联合预训练」（待填）。",
    source: "考点占位 · VLA 研发岗",
    relatedNodes: ["m3", "m5", "m7", "m8", "a1", "af2"],
    answer: "",
  },
  {
    id: "iv-04",
    category: "vla",
    difficulty: "进阶高频",
    question: "离散 token（FAST / VLA-0 / Ora）与连续流匹配动作头（π0 / FASTER）各有什么取舍？",
    hint: "从高频信息量、推理延迟（750ms vs 100ms）、词表原生性与 VLM 知识保持四角度对比（待填）。",
    source: "考点占位 · VLA 算法岗",
    relatedNodes: ["ad1", "ad2", "af1"],
    answer: "",
  },
  {
    id: "iv-05",
    category: "wam",
    difficulty: "研究向",
    question: "纯世界模型、渲染解码 WAM、仅隐空间 WAM（Fast-WAM / Phoenix）和无视频 WAM 边界在哪？",
    hint: "围绕「预测的未来是否参与动作决策」「少推演、保控制」与延迟权衡作答（待填）。",
    source: "考点占位 · 世界模型岗",
    relatedNodes: ["b1", "br2", "bl1", "bl2", "bn1"],
    answer: "",
  },
  {
    id: "iv-06",
    category: "rua-opt",
    difficulty: "实战高频",
    question: "RUA 为什么慢与贵？PyRUA-Coder、Fast-RUA、Lento、RoboLive 分别在哪个环节降延迟？",
    hint: "提示：Python 交互单元/RCR、3D 工具+非思考 SFT、Min ARI、注意力探针异步 20Hz（待填）。",
    source: "考点占位 · Agent/系统岗",
    relatedNodes: ["rn1", "rn2"],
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
    goal: "看懂图像、语言指令、本体状态与动作轨迹如何对齐，建立第一手数据金字塔直觉。",
    deliverable: "产出占位：一份轨迹回放与统计分析报告（待补）",
    relatedNodes: ["m4", "m6"],
    repoUrl: "",
  },
  {
    id: "proj-02",
    tier: "single-gpu",
    tierLabel: "单卡仿真",
    title: "项目槽位 02 · 经典策略基线复现（ACT / Diffusion Policy）",
    hardware: "单张消费级 GPU / 云端租卡",
    stack: ["PyTorch", "LIBERO / RoboTwin", "复现对比"],
    goal: "跑通示范数据到闭环评估完整流程，亲眼验证 Chunk Size 与 MSE vs 扩散的差异。",
    deliverable: "产出占位：基线成功率对比 + 消融实验记录（待补）",
    relatedNodes: ["m4", "m7"],
    repoUrl: "",
  },
  {
    id: "proj-03",
    tier: "hardware",
    tierLabel: "低成本真机",
    title: "项目槽位 03 · 桌面低成本机械臂微调或 RUA 薄 Harness 接入",
    hardware: "低成本开源机械臂套件 + 相机",
    stack: ["ALOHA / SO-101", "OpenVLA / RUA", "真机部署"],
    goal: "跑通硬件标定、数据清洗与 LoRA 微调，或用极简 Harness 体验 RUA 的空间误差与延迟。",
    deliverable: "产出占位：真机任务 Demo 视频 + 失败案例复盘（待补）",
    relatedNodes: ["m7", "ra1"],
    repoUrl: "",
  },
  {
    id: "proj-04",
    tier: "portfolio",
    tierLabel: "简历综合",
    title: "项目槽位 04 · 严谨评测与延迟优化闭环报告",
    hardware: "仿真或真机均可（重在统计置信区间与口径）",
    stack: ["Wilson CI", "OOD 扰动", "延迟剖析"],
    goal: "避免「20 次试验 ±22%」与「仿真暂停」误导，输出可经受追问的实验报告。",
    deliverable: "产出占位：结构化 README + 评测表 + 面试故事线（待补）",
    relatedNodes: ["m9", "af1", "rn2"],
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
      { id: "au-1-2", label: "清单占位：整理目标公司/实验室的路线倾向（VLA / WAM / RUA / RL 优化）" },
    ],
  },
  {
    id: "autumn-resume",
    phase: "STAGE 02 · 简历与项目",
    title: "简历怎么写更有辨识度（占位）",
    desc: "具身岗更看重「你是否真的跑通过闭环并分析过失败原因」，而非空堆大模型热词。",
    checklist: [
      { id: "au-2-1", label: "清单占位：每个项目写清数据规模、评估协议、关键消融与置信区间" },
      { id: "au-2-2", label: "清单占位：准备 1 个可演示的 Demo 链接 / 短视频（真机或仿真闭环）" },
    ],
  },
  {
    id: "autumn-roles",
    phase: "STAGE 03 · 岗型认知",
    title: "不同岗位考察重点拆解（占位）",
    desc: "后续补充大脑模型研究（VLA/WAM）、RUA/系统、数据管线与 RL 后训练优化岗的能力差异。",
    checklist: [
      { id: "au-3-1", label: "清单占位：区分 VLA/WAM 算法岗与 RUA/部署工程岗的准备重点" },
      { id: "au-3-2", label: "清单占位：准备手写代码高频题（Transformer / 流匹配 / 几何变换等）" },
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
