/**
 * 顶部 2D 嵌套曲线分枝导航地图（SVG）
 * - 与 3D 星云共用同一份 BRANCHES / NODES / FORK_MENUS / BRANCH_PALETTE
 * - 支持多级父子分叉（如 M9 → VLA/WAM/RUA/RL/Data，A1 → 流式/离散 等）
 * - 支持极淡虚线汇合弧指向 AW-0
 * - 点击任意节点直达对应 3D 站点
 */

import {
  BRANCHES,
  NODES,
  CONVERGE_ARCS_2D,
  BRANCH_PALETTE,
  getBranchById,
  getAncestorBranchIds,
} from "./roadmap-data.js?v=19";

const SVG_NS = "http://www.w3.org/2000/svg";

function createEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

const NODE_CODE_BELOW = new Set([
  "m2", "m4", "m6", "m8",
  "b1",
  "ad1", "ad2",
  "bj1", "bj2",
  "ct1", "ct2", "ct3",
  "rl1", "rl2",
  "e1", "e2",
]);

export function createMap2D({ container, theme = "dark", onNodeClick }) {
  if (!container) {
    return { update() {}, setTheme() {} };
  }

  let curTheme = theme === "light" ? "light" : "dark";

  const svg = createEl("svg", {
    viewBox: "0 0 1340 314",
    class: "map2d-svg",
    role: "img",
    "aria-label": "具身智能演进 2D 嵌套分枝地图",
  });

  // Subtle vertical drafting guides
  const bgGroup = createEl("g", { class: "map2d-bg" });
  for (let x = 90; x <= 1220; x += 140) {
    bgGroup.appendChild(
      createEl("line", {
        x1: x,
        y1: 8,
        x2: x,
        y2: 306,
        class: "map2d-grid-line",
      })
    );
  }
  svg.appendChild(bgGroup);

  // Faint convergence arcs into AW-0
  const convGroup = createEl("g", { class: "map2d-converge-arcs" });
  for (const d of CONVERGE_ARCS_2D) {
    convGroup.appendChild(
      createEl("path", {
        d,
        class: "map2d-converge-arc",
      })
    );
  }
  svg.appendChild(convGroup);

  const pathEls = {};
  const progressPathEls = {};
  const pathLengths = {};
  const curvesGroup = createEl("g", { class: "map2d-curves" });
  const labelGroup = createEl("g", { class: "map2d-labels" });

  for (const br of BRANCHES) {
    const base = createEl("path", {
      d: br.path2d,
      class: `map2d-curve map2d-curve-${br.id}${br.isDashed ? " is-dashed" : ""}`,
      "data-branch": br.id,
      "data-family": br.family,
    });
    curvesGroup.appendChild(base);
    pathEls[br.id] = base;

    const prog = createEl("path", {
      d: br.path2d,
      class: "map2d-curve-progress",
      "data-branch": br.id,
      "data-family": br.family,
    });
    curvesGroup.appendChild(prog);
    progressPathEls[br.id] = prog;

    const anchor = br.id === "main" || br.id === "converge" ? "middle" : br.id === "vla" || br.id === "wam" || br.id === "rua" ? "middle" : "start";
    const lbl = createEl("text", {
      x: br.labelPos2d.x,
      y: br.labelPos2d.y,
      class: `map2d-branch-label${br.id === "vla" || br.id === "wam" || br.id === "rua" ? " is-stem" : ""}`,
      "text-anchor": anchor,
      "data-branch": br.id,
    });
    lbl.textContent = br.shortLabel;
    labelGroup.appendChild(lbl);
  }
  svg.appendChild(curvesGroup);
  svg.appendChild(labelGroup);

  container.innerHTML = "";
  container.appendChild(svg);

  for (const br of BRANCHES) {
    const len = pathEls[br.id].getTotalLength();
    pathLengths[br.id] = len;
    progressPathEls[br.id].style.strokeDasharray = `${len} ${len}`;
    progressPathEls[br.id].style.strokeDashoffset = `${len}`;
  }

  const nodesGroup = createEl("g", { class: "map2d-nodes" });
  const nodeEls = {};

  for (const node of NODES) {
    const pathEl = pathEls[node.branchId];
    const len = pathLengths[node.branchId] || 1;
    const pt = pathEl.getPointAtLength(node.t * len);
    const isAw0 = node.id === "aw0";

    const g = createEl("g", {
      class: `map2d-node${node.isFork ? " is-fork" : ""}${isAw0 ? " is-aw0" : ""}`,
      transform: `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`,
      role: "button",
      tabindex: "0",
      "aria-label": `${node.code} ${node.title}`,
      "data-node-id": node.id,
    });

    const hit = createEl("circle", { r: 14, fill: "transparent" });
    let ring;
    let dot;
    if (isAw0) {
      ring = createEl("polygon", {
        points: "0,-9.5 9.5,0 0,9.5 -9.5,0",
        class: "map2d-node-ring",
      });
      dot = createEl("polygon", {
        points: "0,-4.5 4.5,0 0,4.5 -4.5,0",
        class: "map2d-node-dot",
      });
    } else {
      ring = createEl("circle", {
        r: node.isFork ? 7.8 : 5.8,
        class: "map2d-node-ring",
      });
      dot = createEl("circle", {
        r: node.isFork ? 4.0 : 3.2,
        class: "map2d-node-dot",
      });
    }

    const below = NODE_CODE_BELOW.has(node.id);
    const codeY = isAw0 ? -14 : below ? (node.isFork ? 18 : 16) : (node.isFork ? -12 : -10);
    const codeLabel = createEl("text", {
      y: codeY,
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

  const traveler = createEl("g", { class: "map2d-traveler", "pointer-events": "none" });
  traveler.appendChild(createEl("circle", { r: 10, class: "map2d-traveler-pulse" }));
  traveler.appendChild(createEl("rect", { x: -3.2, y: -3.2, width: 6.4, height: 6.4, class: "map2d-traveler-core" }));
  svg.appendChild(traveler);

  function applyPalette(activeBranchId, nextBranchId) {
    const pal = BRANCH_PALETTE[curTheme] || BRANCH_PALETTE.dark;
    const ancestors = getAncestorBranchIds(activeBranchId);

    for (const br of BRANCHES) {
      const col = pal[br.id] || pal.main;
      const base = pathEls[br.id];
      const prog = progressPathEls[br.id];
      const lbl = labelGroup.querySelector(`[data-branch="${br.id}"]`);
      const isLit = br.id === activeBranchId || ancestors.has(br.id) || br.id === nextBranchId;

      base.style.stroke = isLit
        ? col.hex
        : curTheme === "dark"
          ? `rgba(${col.rgb}, 0.28)`
          : `rgba(${col.rgb}, 0.24)`;
      base.style.strokeOpacity = isLit ? (curTheme === "dark" ? "0.78" : "0.62") : "1";
      prog.style.stroke = col.hex;
      if (lbl) {
        lbl.style.fill = isLit
          ? col.hex
          : curTheme === "dark"
            ? "rgba(224, 228, 236, 0.62)"
            : "rgba(56, 62, 72, 0.68)";
      }
    }
  }

  function update({ branchId, t, visitedNodes, learnedNodes, activeNodeId, nextBranchId }) {
    const ancestors = getAncestorBranchIds(branchId);

    for (const br of BRANCHES) {
      const len = pathLengths[br.id] || 1;
      const base = pathEls[br.id];
      const prog = progressPathEls[br.id];
      const lbl = labelGroup.querySelector(`[data-branch="${br.id}"]`);

      const isCurrent = br.id === branchId;
      const isAnc = ancestors.has(br.id);
      const isSelectedNext = br.id === nextBranchId;

      base.classList.toggle("is-active", isCurrent || isAnc);
      base.classList.toggle("is-next", isSelectedNext);
      if (lbl) {
        lbl.classList.toggle("is-active", isCurrent || isAnc || isSelectedNext);
      }

      const branchNodes = NODES.filter((n) => n.branchId === br.id);
      let maxVisitedT = 0;
      for (const n of branchNodes) {
        if (visitedNodes?.[n.id] && n.t > maxVisitedT) {
          maxVisitedT = n.t;
        }
      }
      if (isCurrent) {
        maxVisitedT = Math.max(maxVisitedT, t);
      } else if (isAnc) {
        maxVisitedT = 1;
      }

      const drawRatio = Math.max(0, Math.min(1, maxVisitedT));
      prog.style.strokeDashoffset = String(len * (1 - drawRatio));
      prog.classList.toggle("is-active", isCurrent || isAnc);
    }

    applyPalette(branchId, nextBranchId);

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

    const curPath = pathEls[branchId];
    const curLen = pathLengths[branchId] || 1;
    if (curPath) {
      const pt = curPath.getPointAtLength(Math.max(0, Math.min(1, t)) * curLen);
      traveler.setAttribute("transform", `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
    }
  }

  function setTheme(nextTheme) {
    curTheme = nextTheme === "light" ? "light" : "dark";
  }

  return { update, setTheme };
}
