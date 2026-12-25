/**
 * 顶部 2D 曲线分枝导航地图（SVG）
 * - 使用与 3D 道路同一份 BRANCHES / NODES 拓扑
 * - 动态把节点精确落在三次贝塞尔曲线上（getPointAtLength）
 * - 实时同步 3D 人物所在曲线位置（脉冲光标）
 * - 支持点击任意节点直接跳转，悬停预览标题
 */

import { BRANCHES, NODES, getBranchById } from "./roadmap-data.js?v=15";

const SVG_NS = "http://www.w3.org/2000/svg";

function createEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

export function createMap2D({ container, onNodeClick }) {
  if (!container) {
    return { update() {} };
  }

  const svg = createEl("svg", {
    viewBox: "0 0 1240 200",
    class: "map2d-svg",
    role: "img",
    "aria-label": "具身智能演进 2D 曲线分枝地图",
  });

  // Subtle horizontal contour ticks in background
  const bgGroup = createEl("g", { class: "map2d-bg" });
  for (let x = 80; x <= 1160; x += 120) {
    bgGroup.appendChild(
      createEl("line", {
        x1: x,
        y1: 10,
        x2: x,
        y2: 190,
        class: "map2d-grid-line",
      })
    );
  }
  svg.appendChild(bgGroup);

  // Branch base curves & progress overlay curves
  const pathEls = {};
  const progressPathEls = {};
  const pathLengths = {};

  const curvesGroup = createEl("g", { class: "map2d-curves" });
  const labelGroup = createEl("g", { class: "map2d-labels" });

  for (const br of BRANCHES) {
    // Base hairline curve
    const base = createEl("path", {
      d: br.path2d,
      class: `map2d-curve map2d-curve-${br.id}`,
      "data-branch": br.id,
    });
    curvesGroup.appendChild(base);
    pathEls[br.id] = base;

    // Active / visited overlay curve
    const prog = createEl("path", {
      d: br.path2d,
      class: `map2d-curve-progress`,
      "data-branch": br.id,
    });
    curvesGroup.appendChild(prog);
    progressPathEls[br.id] = prog;

    // Branch name label
    const lbl = createEl("text", {
      x: br.labelPos2d.x,
      y: br.labelPos2d.y,
      class: "map2d-branch-label",
      "text-anchor": br.id === "main" ? "middle" : "start",
      "data-branch": br.id,
    });
    lbl.textContent = br.shortLabel;
    labelGroup.appendChild(lbl);
  }
  svg.appendChild(curvesGroup);
  svg.appendChild(labelGroup);

  // Measure path lengths once SVG is mounted
  container.innerHTML = "";
  container.appendChild(svg);

  for (const br of BRANCHES) {
    const len = pathEls[br.id].getTotalLength();
    pathLengths[br.id] = len;
    progressPathEls[br.id].style.strokeDasharray = `${len} ${len}`;
    progressPathEls[br.id].style.strokeDashoffset = `${len}`;
  }

  // Create clickable nodes directly on the exact curve points
  const nodesGroup = createEl("g", { class: "map2d-nodes" });
  const nodeEls = {};

  for (const node of NODES) {
    const pathEl = pathEls[node.branchId];
    const len = pathLengths[node.branchId] || 1;
    const pt = pathEl.getPointAtLength(node.t * len);

    const g = createEl("g", {
      class: "map2d-node",
      transform: `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`,
      role: "button",
      tabindex: "0",
      "aria-label": `${node.code} ${node.title}`,
      "data-node-id": node.id,
    });

    const hit = createEl("circle", { r: 15, fill: "transparent" });
    const ring = createEl("circle", {
      r: node.isFork ? 9.5 : 7,
      class: "map2d-node-ring",
    });
    const dot = createEl("circle", {
      r: node.isFork ? 5.2 : 4.2,
      class: "map2d-node-dot",
    });

    const codeLabel = createEl("text", {
      y: node.branchId === "branch-a" ? -12 : node.branchId === "branch-c" ? 18 : -12,
      "text-anchor": "middle",
      class: "map2d-node-code",
    });
    codeLabel.textContent = node.code;

    const titleEl = createEl("title");
    titleEl.textContent = `${node.code} · ${node.title}（点击跳转）`;

    g.appendChild(titleEl);
    g.appendChild(hit);
    g.appendChild(ring);
    g.appendChild(dot);
    g.appendChild(codeLabel);

    g.addEventListener("click", () => onNodeClick?.(node.id));
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onNodeClick?.(node.id);
      }
    });

    nodesGroup.appendChild(g);
    nodeEls[node.id] = g;
  }
  svg.appendChild(nodesGroup);

  // Live traveler reticle moving continuously along the active branch curve
  const traveler = createEl("g", { class: "map2d-traveler", "pointer-events": "none" });
  traveler.appendChild(createEl("circle", { r: 10.5, class: "map2d-traveler-pulse" }));
  traveler.appendChild(createEl("rect", { x: -3.5, y: -3.5, width: 7, height: 7, class: "map2d-traveler-core" }));
  svg.appendChild(traveler);

  // Update visual state whenever position or progress changes
  function update({ branchId, t, visitedNodes, learnedNodes, activeNodeId, nextBranchId }) {
    const activeBr = getBranchById(branchId);

    // Highlight active curve & visited progress
    for (const br of BRANCHES) {
      const len = pathLengths[br.id] || 1;
      const base = pathEls[br.id];
      const prog = progressPathEls[br.id];
      const lbl = labelGroup.querySelector(`[data-branch="${br.id}"]`);

      const isCurrent = br.id === branchId;
      const isParentOfCurrent = activeBr.parentBranchId === br.id;
      const isSelectedNext = branchId === "main" && br.id === nextBranchId;

      base.classList.toggle("is-active", isCurrent || isParentOfCurrent);
      base.classList.toggle("is-next", isSelectedNext);
      if (lbl) {
        lbl.classList.toggle("is-active", isCurrent || isSelectedNext);
      }

      // Compute progress stroke length from visited nodes + live cursor
      const branchNodes = NODES.filter((n) => n.branchId === br.id);
      let maxVisitedT = 0;
      for (const n of branchNodes) {
        if (visitedNodes?.[n.id] && n.t > maxVisitedT) {
          maxVisitedT = n.t;
        }
      }
      if (isCurrent) {
        maxVisitedT = Math.max(maxVisitedT, t);
      } else if (isParentOfCurrent) {
        maxVisitedT = 1;
      }

      const drawRatio = Math.max(0, Math.min(1, maxVisitedT));
      prog.style.strokeDashoffset = String(len * (1 - drawRatio));
      prog.classList.toggle("is-active", isCurrent || isParentOfCurrent);
    }

    // Update every node badge state
    for (const node of NODES) {
      const g = nodeEls[node.id];
      if (!g) continue;
      const isVisited = Boolean(visitedNodes?.[node.id]);
      const isLearned = Boolean(learnedNodes?.[node.id]);
      const isCurrentNode = node.id === activeNodeId;

      g.classList.toggle("is-visited", isVisited);
      g.classList.toggle("is-learned", isLearned);
      g.classList.toggle("is-current", isCurrentNode);
    }

    // Move live pulsing traveler reticle smoothly along active SVG curve
    const curPath = pathEls[branchId];
    const curLen = pathLengths[branchId] || 1;
    if (curPath) {
      const pt = curPath.getPointAtLength(Math.max(0, Math.min(1, t)) * curLen);
      traveler.setAttribute("transform", `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
    }
  }

  return { update };
}
