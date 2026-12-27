# CONTENT_GUIDE.md — 具身智能图谱内容指南与项目记忆

> 本文档固化本项目的**精选路线拓扑、已核实论文与 arXiv ID、关键误区与重名消歧、讲解写作规范、以及当前技术与部署状态**。
> 选站原则：**严格只收「启蒙式 / 范式定义级 / 引发领域转向」的轰动工作**，拒绝增量提点论文与无依据占位。

---

## 一、项目现状与技术记忆快照

- **本地工作区**：`/Users/yongdachen/具身智能图谱`
- **GitHub 公开仓库**：`https://github.com/Escapist-coder/embodied-ai-atlas`（账号：`Escapist-coder`）
- **GitHub Pages 在线地址**：`https://escapist-coder.github.io/embodied-ai-atlas/`
  - 首页：`index.html`（白纸 5 层门户 + 2D 嵌套拓扑预览 + 学习路径切换 + 误区/重名消歧）
  - 前置知识：`prerequisites.html`（可挂接《Humanoid Hardware 101》《Diffusion Model 入门》等基础）
  - 学术热点与论文观察：`papers.html`（`Natura-1` / `CO01` 等行业观察与延伸精读放这里，不占主图谱）
  - 进阶与求职：`career.html`（`#interview` / `#projects` / `#autumn`）
  - 3D 宇宙演进页：`roadmap.html`（当前版本 **`?v=19`**，支持 `?node=<id>` 与 `&open=1` 直达跃迁）
- **架构特点**：纯原生 HTML / CSS / ES Modules，**零服务器、零打包、零外部 CDN**。
- **本地预览**：`python3 -m http.server 8123 --bind 127.0.0.1`
- **缓存版本号规则**：每次更新 CSS / JS 时，务必**同步递增全部 HTML 与 JS 内部 import 的 `?v=` 查询参数**（当前统一为 **`?v=19`**）。
- **本地持久化 Key**：`embodied_atlas_v4_state`（含旧版 `branch-a/b/c` 向新版 `vla/wam/rua` 的自动迁移回退）。
- **3D 视觉与交互（已定型 + 多级分叉升级）**：
  - 真空纯黑 `#000000` + 65mm 单色微胶片颗粒与暗角 + 1050 颗黑体色温点星 + 320 颗景深微粒 + 34 道准直激光束；
  - 星云点阵流形轨迹（按分支家族配色）+ 无边框整体缩放浮现文字 + 滚轮 2× 灵敏度 + 巡航每站驻留 `2.4s` 并在**任意分叉奇点（M9 / A1 / B2 / C1 / BJ2）停驻**；
  - 数据驱动的动态中上方无框分叉选择器（渲染 `FORK_MENUS[forkNodeId]`）；
  - 原创 72 BPM 深空氛围电子声景（`js/audio.js`，默认开启，按 `vla* / wam* / rua* / rl* / data / converge` 分支家族微调音色）。

---

## 二、已核实的 4 个关键误区与重名消歧

1. **`RT-1` 不是 VLM 直出动作**：`RT-1`（2022.12）使用 EfficientNet + FiLM + TokenLearner；真正的首个 VLA 是 **`RT-2`（2023.07）**。
2. **`OpenVLA`、`π0`、`π0.5` 与双系统不要混为一谈**：
   - **`OpenVLA`（2024.06）**：开源 7B VLA 生态起点（延续 RT-2 离散 token 范式 + OXE）；
   - **`π0`（2024.10）**：引入 PaliGemma + **Flow Matching** 连续动作专家（50Hz）；
   - **快慢双系统**：由 `Figure Helix` / `Hi Robot` / `GR00T N1`（2025.02–03）立为公共范式；
   - **`π0.5` & `Knowledge Insulation`（2025.04–05）**：异构联合训练 + `stop-gradient` 隔离保护 VLM 语义。
3. **两个极易踩雷的重名项目**：
   - **`Amazon Ora / ROMA`（2026.12，Amazon FAR × UCB/CMU）**：9B 开源统一 token 流 **VLA 模型**（`Qwen3.5-9B`，Apache-2.0，30Hz 无外挂动作头）≠ **`UCSD ORA`（Apache-2.0, v0.1）**：UC San Diego 开源 **RUA Harness**（1cm 体素碰撞 + `move_pose` + 代码模式）。
   - **`Harness2`（`arXiv:2611.41846`，清华/北大/银河通用）** ≠ **Google `Harness²`（`arXiv:2610.14224`）**。
4. **RUA 评测口径红线**：大多数 RUA 评测在模型思考时**暂停仿真**（掩盖 47–345s 空闲，如 `OpenRUA` 真实时钟 100s 内成功率 `0%`）；且 RoboDojo 合规榜第 1 名 `45.93` 与带星号 `89.80*`（含任务攻略/参数）不可混排比较。

---

## 三、精选分层拓扑（33 站 · 公共主干 → 5 大正交范式 → 二级细分 → 汇合点）

### 公共主干 `main` · 共同基石（`M1` — `M9`）

| 站点 | 主题 / 代表工作 | 时间 / 已核实出处 | 核心意义 |
| :--- | :--- | :--- | :--- |
| `M1` | 语言破冰：SayCan & PaLM-E | `2022.04` `2204.01691` / `2023.03` `2303.03378` | 外挂 Affordance 打分 → 多模态嵌入词空间 |
| `M2` | RT-1 | `2022.12` `2212.06817` | 单一 Robotics Transformer + 离散动作 token（非互联网 VLM） |
| `M3` | ALOHA / ACT & Mobile ALOHA | `2023.04` `2304.13705` / `2024.01` `2401.02117` | 低成本开源双臂遥操平台 + Action Chunking |
| `M4` | Diffusion Policy | `2023.03` `2303.04137` | 去噪扩散生成动作，终结多峰分布平均撞障 |
| `M5` | **RT-2**（独立） | `2023.07` `2307.15818` | 首个真正的 VLA：互联网 VLM 直出动作 token |
| `M6` | **Open X-Embodiment**（独立） | `2023.10` `2310.08864` | 具身版 ImageNet（附注 `DROID` `2403.12945`、`Octo` `2405.12213`） |
| `M7` | **OpenVLA**（独立） | `2024.06` `2406.09246` | 开源 7B VLA 生态起点（单卡 LoRA 微调） |
| `M8` | **π0**（独立） | `2024.10` `2410.24164` | Flow Matching 连续动作专家（50Hz 灵巧控制） |
| `M9` | **快慢双系统（总分叉奇点）** | `2025.02–03` Helix / `2502.19417` / `2503.14734` | System 2 + System 1 公共范式，分出五大正交星轨 |

### A · VLA 视觉-语言-动作（先过 `A1`，再细分为「流式连续」vs「离散统一」）

| 子轨 | 站点 | 代表工作 | 时间 / 已核实出处 |
| :--- | :--- | :--- | :--- |
| `vla` | `A1`（子分叉） | π0.5 & Knowledge Insulation | `2025.04` `2504.16054` / `2025.05` `2505.23705`（附注 `Gemini Robotics` `2503.20020`） |
| `vla-flow` 流式连续 | `AF1` | RTC & FASTER | `2025.06` `2506.07339` / `2026.03` `2603.19199`（附注 `JADE` `2611.01215`） |
| `vla-flow` 流式连续 | `AF2` | MEM & π0.7 | `2026.03` `2603.03596` / `2026.04` `2604.15483` |
| `vla-disc` 离散统一 | `AD1` | π0-FAST & VLA-0 | `2025.01` `2501.09747` / `2025.10` `2510.13054`（附注 `CoT-VLA` `2503.22020` / `MolmoAct` `2508.07917`） |
| `vla-disc` 离散统一 | `AD2` | Amazon Ora (ROMA) | `2026.12`（9B 开源统一 token 流；对照闭源 62B `FAR-1`） |

### B · WAM 世界动作模型（先过 `B1→B2`，再细分为「级联式」vs「联合式」）

| 子轨 | 站点 | 代表工作 | 时间 / 已核实出处 |
| :--- | :--- | :--- | :--- |
| `wam` | `B1` | World Models & Dreamer V1→V3 | `1803.10122` / `1912.01603` / `2010.02193` / `2301.04104` |
| `wam` | `B2`（子分叉） | JEPA → V-JEPA 2-AC & 模拟器基建 | `2301.08243` / `2404.08471` / `2506.09985`（附注 `UniSim`/`Genie`/`Cosmos 1→3`） |
| `wam-cas` 级联式 | `BC1` | UniPi → VPP / VPP2 | `2302.00111` / `2412.14803` / `2610.10270` |
| `wam-cas` 级联式 | `BC2` | **OpenWAM**（Stanford） | `2026.09` `2609.07398` / `2026.10` `2610.07922`（VTA/ATV/Joint 模块化框架） |
| `wam-joint` 联合式 | `BJ1` | UWM & DreamZero | `2504.02792` / `2602.15922`（附注 `UVA`/`WorldVLA`/`Cosmos Policy`/`LingBot-VA`） |
| `wam-joint` 联合式 | `BJ2` | **Phoenix** | `2026.11` `2611.24938`（CS-VAE 场景结构表征 + 3.9 万小时预训练） |

### C · RUA 机器人智能体（先过 `C1`，再细分为「Harness/RSI」vs「开源后训练实时」）

> 深度参考：`https://tingdeliu.github.io/RUA-Survey/`（2026.07–12，23 篇精读 + PAPAV 框架 + RoboDojo 快照）

| 子轨 | 站点 | 代表工作 | 时间 / 已核实出处 |
| :--- | :--- | :--- | :--- |
| `rua` | `C1`（子分叉） | VIA：CUA × 机器人双线汇合 | `CaP` `2209.07753` / `VoxPoser` `2307.05973` / `ReKep` `2409.01652` × `OSWorld`/`CUA` → `VIA` (`2026.07`) + Isola (`2026.09`) |
| `rua-harness` | `CH1` | Harness 光谱：OpenRUA & AMP1 | `2610.02459` / `2610.23479` / `2611.09892`（对照厚派 `K1` `2609.29389` / `Auriga` `2611.01112` / `UCSD ORA` / `uni-robot-agent` `2611.01560`） |
| `rua-harness` | `CH2` | 自改进生态：Kinex & Harness2 | `2612.12448` / `2612.13193` / `2611.41846`（附注 `SnowBall` `2612.05284` / `RAX` `2610.22496` / `COHERE` `2612.27471`） |
| `rua-train` | `CT1` | **PyRUA-Lean → PyRUA-Coder 1.0** | `2026.10` `2610.01939`（-65% token, 4B Coder）→ `2026.12` `2612.17172`（行级 RCR, 27B 实时） |
| `rua-train` | `CT2` | 冷启动三角：PEAR · Fast-RUA · Datum | `2611.18562` / `2612.06021` / `2612.35146`（附注 `CaPtain` `2610.40799` / `PEAR-Go` `2612.29072` / `SPAR` `2612.22941`） |
| `rua-train` | `CT3` | **Lento 1.0 & RoboLive** | `2612.18627`（Min ARI, 0.89s）/ `2612.15093`（0.22M 注意力探针 20Hz，揭露仿真暂停幻觉；附注 `StreamRUA` `2612.26902` / `RUABench` `2612.25287`） |

### D · 强化学习与人形全身（直分两条子轨）

| 子轨 | 站点 | 代表工作 | 时间 / 已核实出处 |
| :--- | :--- | :--- | :--- |
| `rl-manip` 操作 RL | `RM1` | Eureka & HIL-SERL | `2310.12931` / `2410.21845` |
| `rl-manip` 操作 RL | `RM2` | SimpleVLA-RL & π*0.6 (RECAP) | `2509.09674` / `2511.14759`（附注 `VLAC` `2509.15937`） |
| `rl-loco` 人形全身 | `RL1` | HumanPlus & ASAP | `2406.10454` / `2502.01143` |
| `rl-loco` 人形全身 | `RL2` | BeyondMimic & URA | `2508.08241` / `2612.29055` |

### E · 数据飞轮与 Latent Action + 终章汇合点

| 子轨 | 站点 | 代表工作 | 时间 / 已核实出处 |
| :--- | :--- | :--- | :--- |
| `data` | `E1` | UMI & MimicGen | `2402.10329` / `2310.17596`（附注 `EgoMimic` `2410.24221` / `DemoGen` `2502.16932`） |
| `data` | `E2` | LAPA | `2410.11758`（附注 `HPT` `2409.20537`） |
| `converge` | `AW-0` | **AW-0：Agentic WAM** | `2026.10` `2610.30136`（Code + Future Video + Action 三流合一） |

---

## 四、后续待办

1. 按 `M1 → M9` 开始逐站撰写高质量原创 Markdown 讲解正文（每站 400–800 字，含类比与对比表）。
2. 在 `prerequisites.html` 完善 `PRE · 01–04` 推荐阅读清单（含硬件 101 与扩散模型入门）。
3. 每次更新后：递增 `?v=` → 本地 `1280×800` 实测零报错 → 推送 GitHub `main` 分支。
