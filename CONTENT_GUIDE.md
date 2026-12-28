# CONTENT_GUIDE.md — 具身智能图谱内容指南与项目记忆

> 本文档固化本项目的**「具身大脑模型」三大正交支柱路线（27 站）、经典续作与已核实 arXiv ID、重名消歧与评测红线、以及工程与部署状态**。
> 范围边界：**主星图只讲「具身大脑模型」**（不含底层 System 0 运控）；**`HG-DAgger` 与 RL 等交互优化进阶**归入 `papers.html` 专题，**数据金字塔**（`OXE / DROID / UMI / MimicGen / LAPA`）归位主干 `M6`。

---

## 一、项目现状与技术记忆快照

- **GitHub 公开仓库**：`https://github.com/Escapist-coder/embodied-ai-atlas`
- **GitHub Pages**：`https://escapist-coder.github.io/embodied-ai-atlas/`
  - 首页 `index.html` · 前置知识 `prerequisites.html` · 3D 演进路线 `roadmap.html` · 专项进阶（RL / DAgger / RTC / 训练推理加速）`topics.html` · 好文解读 `papers.html` · 求职 `career.html`（当前统一 **`?v=28`**）
- **参考资料体系**：
  - Anirudha Majumdar（Princeton / Google DeepMind）《从 VLA 学到 RUA》讲座
  - Anirudh Srinivasan《From VLMs to VLAs》（`srini-anirudh.github.io/blogs/from-vlms-to-vlas/`）
  - WAM 全架构综述（`world-action-models.github.io`）
  - RUA 5 万字综述（`tingdeliu.github.io/RUA-Survey/`）
  - 2026 年代表综述：`2605.00080`、`2510.16732`、`2508.15201`、`2605.12090`、`2610.20442`、`2611.39572`

---

## 二、已核实的 4 个关键误区与重名消歧

1. **`RT-1` 不是 VLA**：真正首个 VLA 是 `RT-2`（2023.07）。
2. **`OpenVLA`、`π0`、`π0.5`、`π0.7`、`π1` 各司其职**：`OpenVLA` 开源 7B 生态；`π0` 引入 Flow Matching + Action Expert；双系统由 `Helix / Hi Robot / GR00T N1` 确立；`π0.5` + `Knowledge Insulation` 解决地点多样性与梯度隔离；`π0.7` 加入 `MEM` 与质量元数据；**`π1`（2026.12.16）转向 Action-Native 联合预训练视觉/语言/动作/视频，Physical Task Horizon 从 ~39s 跃升至 6m53s**。
3. **重名消歧**：
   - `Amazon Ora / ROMA`（9B 开源统一 token 流 VLA）≠ `UCSD ORA`（开源 RUA Harness）。
   - `Harness2`（`2611.41846`，清华/北大/银河通用）≠ Google `Harness²`（`2610.14224`）。
4. **纯世界模型 ≠ WAM**：`Dreamer`、`UniSim`、`Genie`、`Cosmos` 是神经模拟器；**预测的未来直接参与动作决策才叫 WAM**。

---

## 三、27 站纯正「具身大脑模型」拓扑

### 公共主干 `main`（`M1` — `M9`）
- `M1` **SayCan & PaLM-E**（`2204.01691` / `2303.03378`）：可供性打分 → 视觉状态嵌入词空间
- `M2` **Code as Policies**（`2209.07753`，独立）：LLM 写可执行 Python 调用控制 API（RUA 祖师爷）
- `M3` **RT-1**（`2212.06817`）：单一 Robotics Transformer + 离散动作 token（非互联网 VLM）
- `M4` **ALOHA/ACT & Diffusion Policy**（`2304.13705` / `2303.04137`）：Action Chunking 抗误差累积 + 扩散表达多峰分布（`HG-DAgger` `1810.02890` 与 RL 进阶放 `papers.html`）
- `M5` **RT-2**（`2307.15818`，独立）：首个 VLA（语义泛化 ≠ 新运动技能）
- `M6` **Open X-Embodiment & 数据金字塔**（`2310.08864`）：附注 `DROID` `2403.12945`、`UMI` `2402.10329`、`MimicGen` `2310.17596`、`EgoMimic` `2410.24221`、`LAPA` `2410.11758`、`HPT` `2409.20537`
- `M7` **OpenVLA**（`2406.09246`，独立）：开源 7B 生态起点（附注 `Octo` `2405.12213`、`OpenVLA-OFT` `2502.19645`、`SmolVLA` `2506.01844`）
- `M8` **π0**（`2410.24164`，独立）：PaliGemma + Flow Matching 300M 连续动作专家（50Hz）
- `M9` **快慢双系统 · 总分叉奇点**：`Helix` / `Hi Robot` `2502.19417` / `GR00T N1` `2503.14734`

### 支柱 A · VLA 反应式大脑
- `A1`（子分叉）**π0.5 & Knowledge Insulation**（`2504.16054` / `2505.23705`）
- `vla-flow`：`AF1` **RTC & FASTER**（`2506.07339` / `2603.19199`）→ `AF2` **MEM → π0.7 → π1**（`2603.03596` / `2604.15483` / `2026.12.16`）
- `vla-disc`：`AD1` **π0-FAST & VLA-0**（`2501.09747` / `2510.13054`，附注 `ECoT` `2407.08693`）→ `AD2` **Amazon Ora (ROMA)**（对照闭源 `FAR-1`）

### 支柱 B · WAM 预测式大脑（「少推演、保控制」）
- `B1`（子分叉）**纯世界模型与神经模拟器**：`World Models` `1803.10122` → `Dreamer V3→4`（`2301.04104` / `2509.24527`）· `UniSim` `2310.06114` · `Genie 1–3` `2402.15391` · `Cosmos 1→3`（`2501.03575` / `2606.02800`）
- `wam-render`（渲染后解码）：`BR1` **UniPi → GR-1 / GR-2**（`2302.00111` / `2410.06158`）→ `BR2` **DreamZero**（`2602.15922`）
- `wam-latent`（仅隐空间）：`BL1` **VPP → VPP2 · UWM · Fast-WAM**（`2412.14803` / `2610.10270` / `2504.02792` / `2603.16666`）→ `BL2` **MotuBrain 1.0 → 2.0 · OpenWAM · Phoenix**（`2604.27792` / `2026 晚` / `2609.07398` / `2610.07922` / `2611.24938`）
- `wam-novid`（无视频生成）：`BN1` **I-JEPA → V-JEPA 2-AC · CoT-VLA · MolmoAct 1→2**（`2301.08243` / `2506.09985` / `2503.22020` / `2508.07917` / `2605.02881`）

### 支柱 C · RUA / Coding Agents
- `C1`（子分叉）**VIA：CUA × 机器人双线汇合**（承接 `M2 CaP` + `VoxPoser` `2307.05973` + `ReKep` `2409.01652`）
- `rua-tool`：`RT1` **Gemini Robotics 2.0/2.5 · Anthropic Claude+MolmoAct2 · Harness2**（`2611.41846`）
- `rua-amp`：`RA1` **OpenRUA · HexaShell · AMP1**（`2610.02459` / `2610.23479` / `2611.09892`，对照 `K1` / `Auriga` / `UCSD ORA`）→ `RA2` **Kinex · Robota-RSI · RAX (+ Real-to-Sim)**（`2612.12448` / `2612.13193` / `2610.22496`）
- `rua-native`：`RN1` **PyRUA-Lean → PyRUA-Coder 1.0 · PEAR · Fast-RUA · Datum**（`2610.01939` / `2612.17172` / `2611.18562` / `2612.06021` / `2612.35146`）→ `RN2` **Lento 1.0 & RoboLive**（`2612.18627` / `2612.15093`，附注 `StreamRUA` `2612.26902`、`RUABench` `2612.25287` 与评测红线）

### 终章虚线汇合点：`AW-0`（`2610.30136`，Code + Future Video + Action 三流合一）

### 后续优化进阶（收归 `papers.html`，不挤占主星图）
- **`HG-DAgger`**（`1810.02890`）、**`Eureka`**（`2310.12931`）、**`HIL-SERL`**（`2410.21845`）、**`PA-RL`**（`2412.06685`）、**`iRe-VLA`**（`2501.16664`）、**`ConRFT`**（`2502.05450`）、**`What Can RL Bring to VLA Generalization?`**（`2505.19789`）、**`SimpleVLA-RL`**（`2509.09674`）、**`VLAC`**（`2509.15937`）、**`π*0.6 / RECAP`**（`2511.14759`）
