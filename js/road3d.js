/**
 * =========================================================================
 * 第一视角 3D 演进道路渲染引擎（纯 Canvas 2D 透视投影，零外部依赖）
 * =========================================================================
 * 特色：
 * - 极简建筑画廊/科研手记美学：无限透视网格地面、柔和地平线雾化、细点阵远山
 * - 真实 3D 曲线分叉道路：站在主干上能亲眼看到前方道路分出分支 A / B / C 三条曲线
 * - 建筑感里程碑碑（Stele）+ 跨路定位门框 + 状态信标灯（未经过 / 已经过 / 已学）
 * - 支持键盘行走、自动漫步、拖拽环顾、点击 3D 石碑打开讲解、点击 2D 地图平滑瞬移
 */

import {
  BRANCHES,
  NODES,
  FORK_Z,
  buildBranchSplines,
  sampleSplineByS,
  getBranchById,
  getNodeById,
} from "./roadmap-data.js";

const ROAD_HALF_WIDTH = 3.2;
const CAMERA_HEIGHT = 2.65;
const NEAR_CLIP = 1.0;
const FAR_CLIP = 240;

const PALETTES = {
  light: {
    skyTop: "#FFFFFF",
    skyHorizon: "#F3F2EE",
    ground: "#F7F6F3",
    gridLine: "rgba(36, 37, 37, 0.08)",
    ridgeDot: "rgba(36, 37, 37, 0.22)",
    roadFill: "#EAEAE5",
    roadFillOther: "#EFEFEA",
    roadCurb: "rgba(36, 37, 37, 0.42)",
    roadCenter: "rgba(36, 37, 37, 0.24)",
    monolithFace: "#FFFFFF",
    monolithSide: "#E5E4DF",
    monolithEdge: "#242525",
    archStroke: "rgba(36, 37, 37, 0.26)",
    ink: "#1E1F1F",
    muted: "#7D8080",
    shadow: "rgba(36, 37, 37, 0.08)",
    accent: "#C84B24",
    fogRgb: "243, 242, 238",
  },
  dark: {
    skyTop: "#0D0E0F",
    skyHorizon: "#181A1C",
    ground: "#121314",
    gridLine: "rgba(242, 242, 240, 0.07)",
    ridgeDot: "rgba(242, 242, 240, 0.22)",
    roadFill: "#1F2123",
    roadFillOther: "#191B1D",
    roadCurb: "rgba(242, 242, 240, 0.34)",
    roadCenter: "rgba(242, 242, 240, 0.2)",
    monolithFace: "#1B1D1F",
    monolithSide: "#131416",
    monolithEdge: "rgba(242, 242, 240, 0.72)",
    archStroke: "rgba(242, 242, 240, 0.22)",
    ink: "#F2F2F0",
    muted: "rgba(242, 242, 240, 0.56)",
    shadow: "rgba(0, 0, 0, 0.35)",
    accent: "#E05A2B",
    fogRgb: "24, 26, 28",
  },
};

function lerp(a, b, f) {
  return a + (b - a) * f;
}

function lerpAngle(a, b, f) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * f;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function createRoad3D({
  canvas,
  initialPos,
  initialTheme = "light",
  getProgress,
  onPoseChange,
  onNodePass,
  onNodeClick,
  onBranchChange,
}) {
  const ctx = canvas.getContext("2d");
  const splines = buildBranchSplines();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 1280;
  let height = 720;
  let theme = initialTheme;
  let rafId = null;
  let lastTime = performance.now();

  // Player / camera state along the active spline
  let branchId = splines[initialPos?.branchId] ? initialPos.branchId : "main";
  let s = clamp(initialPos?.s ?? 0, 0, splines[branchId].length);
  let nextBranchId = "branch-a"; // default choice at fork m7
  let velocity = 0;
  let bobPhase = 0;

  // Input state
  const keys = { forward: false, backward: false };
  let autoWalk = false;
  let holdMove = 0; // -1 | 0 | 1 from on-screen buttons
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let lookOffsetYaw = 0;
  let lookTargetYaw = 0;
  let pointerHoverX = -999;
  let pointerHoverY = -999;
  let hoveredNodeId = null;

  // Smooth camera pose
  const startSample = sampleSplineByS(splines[branchId], s);
  let camX = startSample.x - startSample.tx * 7;
  let camZ = startSample.z - startSample.tz * 7;
  let camYaw = Math.atan2(startSample.tx, startSample.tz);

  // Smooth teleport transition state
  let teleport = null; // { targetBranchId, targetS, startTime, duration }

  // Hitboxes recorded each frame for clicking 3D stele gates
  let hitboxes = [];
  let lastNotifyTime = 0;
  let lastPassedId = null;

  // Precompute milestone 3D placements
  const nodePlacements = NODES.map((node) => {
    const spline = splines[node.branchId];
    const targetS = node.t * spline.length;
    const sp = sampleSplineByS(spline, targetS);
    return { node, s: targetS, sp };
  });

  // Precompute stippled distant horizon ridge dots (monograph echo)
  const ridgeDots = [];
  for (let i = 0; i < 160; i++) {
    const angle = (i / 160) * Math.PI * 2;
    const wave = Math.sin(angle * 5) * 0.4 + Math.cos(angle * 9) * 0.25 + 0.65;
    ridgeDots.push({
      angle,
      elev: Math.max(0.08, wave) * 0.085,
      size: 1 + (i % 3) * 0.45,
      alpha: 0.28 + (i % 4) * 0.14,
    });
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Project 3D world point (wx, wy, wz) into screen pixels
  function project(wx, wy, wz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const dx = wx - eyeX;
    const dy = wy - eyeY;
    const dz = wz - eyeZ;
    const cz = dx * fx + dz * fz;
    if (cz < NEAR_CLIP || cz > FAR_CLIP) return null;
    const cx = dx * rx + dz * rz;
    return {
      x: width * 0.5 + (cx / cz) * focal,
      y: horizonY - (dy / cz) * focal,
      z: cz,
      scale: focal / cz,
    };
  }

  function drawSkyAndGround(pal, horizonY, yaw, focal) {
    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, pal.skyTop);
    skyGrad.addColorStop(1, pal.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizonY);

    // Subtle stippled distant horizon ridge
    ctx.fillStyle = pal.ridgeDot;
    for (let i = 0; i < ridgeDots.length; i++) {
      const rd = ridgeDots[i];
      let rel = rd.angle - yaw;
      while (rel > Math.PI) rel -= Math.PI * 2;
      while (rel < -Math.PI) rel += Math.PI * 2;
      if (Math.abs(rel) > 1.05) continue;
      const sx = width * 0.5 + Math.tan(rel) * focal;
      const peakH = rd.elev * focal;
      for (let k = 0; k < 4; k++) {
        const yOff = peakH * (1 - k * 0.24);
        ctx.globalAlpha = rd.alpha * (1 - k * 0.18);
        ctx.fillRect(sx, horizonY - yOff, rd.size, rd.size);
      }
    }
    ctx.globalAlpha = 1;

    // Ground plane
    const gGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    gGrad.addColorStop(0, pal.skyHorizon);
    gGrad.addColorStop(0.24, pal.ground);
    gGrad.addColorStop(1, pal.ground);
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Crisp horizon rule
    ctx.strokeStyle = pal.gridLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.stroke();
  }

  function drawWorldGrid(pal, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const step = 12;
    const minX = Math.floor((eyeX - 150) / step) * step;
    const maxX = Math.ceil((eyeX + 150) / step) * step;
    const minZ = Math.floor((eyeZ - 60) / step) * step;
    const maxZ = Math.ceil((eyeZ + 220) / step) * step;

    ctx.strokeStyle = pal.gridLine;
    ctx.lineWidth = 1;

    for (let gx = minX; gx <= maxX; gx += step) {
      let started = false;
      ctx.beginPath();
      for (let gz = minZ; gz <= maxZ; gz += 12) {
        const p = project(gx, 0, gz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        if (!p) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      }
      ctx.stroke();
    }

    for (let gz = minZ; gz <= maxZ; gz += step) {
      let started = false;
      ctx.beginPath();
      for (let gx = minX; gx <= maxX; gx += 12) {
        const p = project(gx, 0, gz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        if (!p) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      }
      ctx.stroke();
    }
  }

  function collectRoadQuads(eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const quads = [];
    for (const br of BRANCHES) {
      const spline = splines[br.id];
      const arr = spline.samples;
      const isCurrent = br.id === branchId;
      const isNextChoice = branchId === "main" && br.id === nextBranchId;
      const stride = 2;

      for (let i = 0; i < arr.length - stride; i += stride) {
        const a = arr[i];
        const b = arr[Math.min(arr.length - 1, i + stride)];

        const pAL = project(a.x - a.rx * ROAD_HALF_WIDTH, 0.02, a.z - a.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pAR = project(a.x + a.rx * ROAD_HALF_WIDTH, 0.02, a.z + a.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBR = project(b.x + b.rx * ROAD_HALF_WIDTH, 0.02, b.z + b.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBL = project(b.x - b.rx * ROAD_HALF_WIDTH, 0.02, b.z - b.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        if (!pAL || !pAR || !pBR || !pBL) continue;

        const pAC = project(a.x, 0.03, a.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBC = project(b.x, 0.03, b.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);

        const avgZ = (pAL.z + pAR.z + pBR.z + pBL.z) * 0.25;
        quads.push({
          avgZ,
          br,
          isCurrent,
          isNextChoice,
          dash: Math.floor(a.s / 6) % 2 === 0,
          pAL, pAR, pBR, pBL, pAC, pBC,
        });
      }
    }
    quads.sort((a, b) => b.avgZ - a.avgZ);
    return quads;
  }

  function drawRoadQuads(quads, pal) {
    for (const q of quads) {
      const fog = clamp((q.avgZ - 18) / (FAR_CLIP - 30), 0, 0.92);
      const alpha = 1 - fog;
      if (alpha < 0.04) continue;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(q.pAL.x, q.pAL.y);
      ctx.lineTo(q.pAR.x, q.pAR.y);
      ctx.lineTo(q.pBR.x, q.pBR.y);
      ctx.lineTo(q.pBL.x, q.pBL.y);
      ctx.closePath();
      ctx.fillStyle = q.isCurrent || q.isNextChoice ? pal.roadFill : pal.roadFillOther;
      ctx.fill();

      // Side curbs
      ctx.strokeStyle = q.isNextChoice ? pal.accent : q.isCurrent ? pal.roadCurb : pal.gridLine;
      ctx.lineWidth = q.isCurrent || q.isNextChoice ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(q.pAL.x, q.pAL.y);
      ctx.lineTo(q.pBL.x, q.pBL.y);
      ctx.moveTo(q.pAR.x, q.pAR.y);
      ctx.lineTo(q.pBR.x, q.pBR.y);
      ctx.stroke();

      // Center dashed survey line
      if (q.dash && q.pAC && q.pBC) {
        ctx.strokeStyle = q.isNextChoice ? pal.accent : pal.roadCenter;
        ctx.lineWidth = q.isCurrent ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(q.pAC.x, q.pAC.y);
        ctx.lineTo(q.pBC.x, q.pBC.y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawCornerBrackets(x, y, w, h, len, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    // TL
    ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
    // TR
    ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
    // BL
    ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
    // BR
    ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
    ctx.stroke();
  }

  function drawMilestoneStele(item, pal, progress, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const { node, sp } = item;
    const isVisited = Boolean(progress.visitedNodes?.[node.id]);
    const isLearned = Boolean(progress.learnedNodes?.[node.id]);
    const isHovered = hoveredNodeId === node.id;

    // 1. Subtle architectural gate frame across the road
    const gL0 = project(sp.x - sp.rx * (ROAD_HALF_WIDTH + 0.5), 0, sp.z - sp.rz * (ROAD_HALF_WIDTH + 0.5), eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const gL1 = project(sp.x - sp.rx * (ROAD_HALF_WIDTH + 0.5), 5.2, sp.z - sp.rz * (ROAD_HALF_WIDTH + 0.5), eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const gR0 = project(sp.x + sp.rx * (ROAD_HALF_WIDTH + 0.5), 0, sp.z + sp.rz * (ROAD_HALF_WIDTH + 0.5), eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const gR1 = project(sp.x + sp.rx * (ROAD_HALF_WIDTH + 0.5), 5.2, sp.z + sp.rz * (ROAD_HALF_WIDTH + 0.5), eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);

    if (gL0 && gL1 && gR0 && gR1) {
      const dist = (gL0.z + gR0.z) * 0.5;
      const fog = clamp((dist - 22) / (FAR_CLIP - 32), 0, 0.9);
      ctx.save();
      ctx.globalAlpha = 1 - fog;
      ctx.strokeStyle = isLearned || node.isFork ? pal.accent : isVisited ? pal.monolithEdge : pal.archStroke;
      ctx.lineWidth = isHovered || node.isFork ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.moveTo(gL0.x, gL0.y);
      ctx.lineTo(gL1.x, gL1.y);
      ctx.lineTo(gR1.x, gR1.y);
      ctx.lineTo(gR0.x, gR0.y);
      ctx.stroke();

      // Road threshold line on ground
      ctx.strokeStyle = isLearned ? pal.accent : pal.roadCurb;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(gL0.x, gL0.y);
      ctx.lineTo(gR0.x, gR0.y);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Sculptural monolith card standing off the road edge
    const side = node.side || 1;
    const offset = ROAD_HALF_WIDTH + 1.85;
    const bx = sp.x + sp.rx * offset * side;
    const bz = sp.z + sp.rz * offset * side;
    const halfW = node.isFork ? 2.1 : 1.85;
    const steleH = node.isFork ? 5.2 : 4.3;
    const baseLift = 0.55;

    const pBL = project(bx - sp.rx * halfW, baseLift, bz - sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pBR = project(bx + sp.rx * halfW, baseLift, bz + sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pTR = project(bx + sp.rx * halfW, baseLift + steleH, bz + sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pTL = project(bx - sp.rx * halfW, baseLift + steleH, bz - sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pFoot = project(bx, 0, bz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);

    if (!pBL || !pBR || !pTR || !pTL) return;
    const dist = (pBL.z + pBR.z) * 0.5;
    if (dist > FAR_CLIP - 10) return;

    const fog = clamp((dist - 24) / (FAR_CLIP - 40), 0, 0.92);
    const alpha = 1 - fog;
    if (alpha < 0.05) return;

    const minX = Math.min(pBL.x, pTL.x, pBR.x, pTR.x);
    const maxX = Math.max(pBL.x, pTL.x, pBR.x, pTR.x);
    const minY = Math.min(pTL.y, pTR.y);
    const maxY = Math.max(pBL.y, pBR.y);
    const cardW = maxX - minX;
    const cardH = maxY - minY;
    const centerX = (minX + maxX) * 0.5;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Ground shadow + pedestal stem
    if (pFoot) {
      ctx.fillStyle = pal.shadow;
      ctx.beginPath();
      ctx.ellipse(pFoot.x, pFoot.y, Math.max(6, cardW * 0.45), Math.max(2, cardW * 0.09), 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = pal.monolithEdge;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pFoot.x, pFoot.y);
      ctx.lineTo(centerX, maxY);
      ctx.stroke();
    }

    // Crisp monolith face polygon
    ctx.beginPath();
    ctx.moveTo(pTL.x, pTL.y);
    ctx.lineTo(pTR.x, pTR.y);
    ctx.lineTo(pBR.x, pBR.y);
    ctx.lineTo(pBL.x, pBL.y);
    ctx.closePath();
    ctx.fillStyle = pal.monolithFace;
    ctx.fill();
    ctx.strokeStyle = isHovered || isLearned ? pal.accent : pal.monolithEdge;
    ctx.lineWidth = isHovered ? 2 : 1.1;
    ctx.stroke();

    // Status beacon strip at top of monolith
    const beaconH = Math.max(2, cardH * 0.07);
    ctx.fillStyle = isLearned
      ? pal.accent
      : node.isFork
      ? pal.accent
      : isVisited
      ? pal.ink
      : pal.muted;
    ctx.fillRect(minX, minY, cardW, beaconH);

    // Subtle viewfinder corner reticles when close enough
    if (cardW > 46) {
      drawCornerBrackets(minX - 4, minY - 4, cardW + 8, cardH + 8, Math.min(10, cardW * 0.14), isHovered || isLearned ? pal.accent : pal.monolithEdge);
    }

    // Razor-sharp Retina Typography inside monolith (no blurry textures!)
    if (cardW > 38 && dist < 130) {
      const codeSize = clamp(cardW * 0.24, 9, 24);
      ctx.fillStyle = isLearned || node.isFork ? pal.accent : pal.ink;
      ctx.font = `600 ${codeSize.toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.code, centerX, minY + cardH * 0.34);

      if (cardW > 74) {
        const titleSize = clamp(cardW * 0.105, 9, 13.5);
        ctx.fillStyle = pal.ink;
        ctx.font = `500 ${titleSize.toFixed(1)}px "Inter", "PingFang SC", sans-serif`;
        ctx.fillText(node.title, centerX, minY + cardH * 0.58, cardW - 14);

        const statusText = isLearned
          ? "已学完 ✓"
          : isVisited
          ? "已经过"
          : node.isFork
          ? "分叉路口"
          : "点击查看";
        ctx.fillStyle = isLearned ? pal.accent : pal.muted;
        ctx.font = `400 ${clamp(cardW * 0.08, 8.5, 10.5).toFixed(1)}px "JetBrains Mono", monospace`;
        ctx.fillText(statusText, centerX, minY + cardH * 0.78);
      }
    }

    // Register clickable hitbox
    if (dist < 110 && cardW > 18) {
      hitboxes.push({
        nodeId: node.id,
        dist,
        x1: minX - 8,
        y1: minY - 8,
        x2: maxX + 8,
        y2: maxY + 8,
      });
    }

    ctx.restore();
  }

  function drawForkSignposts(pal, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const labels = [
      { br: getBranchById("branch-a"), x: -12.5, y: 2.8, z: FORK_Z + 24, text: "← VLA 进阶" },
      { br: getBranchById("branch-b"), x: 0.2, y: 2.9, z: FORK_Z + 28, text: "↑ 世界模型/WAM" },
      { br: getBranchById("branch-c"), x: 14.5, y: 3.1, z: FORK_Z + 28, text: "经验/新范式 →" },
    ];
    for (const item of labels) {
      const p = project(item.x, item.y, item.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
      if (!p || p.z > 140 || p.z < 2) continue;
      const isActive = nextBranchId === item.br.id && branchId === "main";
      const fog = clamp((p.z - 40) / 100, 0, 0.9);
      ctx.save();
      ctx.globalAlpha = 1 - fog;
      const fontSize = clamp(12 * (26 / p.z), 9.5, 14);
      ctx.font = `500 ${fontSize.toFixed(1)}px "JetBrains Mono", "PingFang SC", monospace`;
      const tw = ctx.measureText(item.text).width + 16;
      const th = fontSize + 10;
      ctx.fillStyle = isActive ? pal.accent : pal.monolithFace;
      ctx.strokeStyle = isActive ? pal.accent : pal.monolithEdge;
      ctx.lineWidth = 1;
      ctx.fillRect(p.x - tw * 0.5, p.y - th * 0.5, tw, th);
      ctx.strokeRect(p.x - tw * 0.5, p.y - th * 0.5, tw, th);
      ctx.fillStyle = isActive ? "#FFFFFF" : pal.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.text, p.x, p.y + 0.5);
      ctx.restore();
    }
  }

  function stepSimulation(dt, now) {
    const curSpline = splines[branchId];

    // Smooth teleport glide triggered by clicking a node on the 2D top map
    if (teleport) {
      const p = clamp((now - teleport.startTime) / teleport.duration, 0, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      if (teleport.targetBranchId !== branchId) {
        if (p >= 0.45) {
          branchId = teleport.targetBranchId;
          onBranchChange?.(branchId);
          s = teleport.startSOnTarget;
          const sp = sampleSplineByS(splines[branchId], s);
          camX = sp.x - sp.tx * 9;
          camZ = sp.z - sp.tz * 9;
          camYaw = Math.atan2(sp.tx, sp.tz);
        } else {
          s = lerp(s, teleport.fadeS, dt * 6);
        }
      } else {
        s = lerp(teleport.fromS, teleport.targetS, ease);
      }

      if (p >= 1) {
        branchId = teleport.targetBranchId;
        s = teleport.targetS;
        teleport = null;
      }
      velocity = 0;
    } else {
      // Player walking velocity
      let moveInput = holdMove;
      if (keys.forward) moveInput = 1;
      if (keys.backward) moveInput = -1;
      if (autoWalk && moveInput === 0) moveInput = 1;

      const maxSpeed = 24;
      const targetVel = moveInput * maxSpeed;
      velocity = lerp(velocity, targetVel, clamp(dt * 8, 0, 1));
      s += velocity * dt;

      // Handle seamless transitions at the fork junction
      if (branchId === "main" && s >= curSpline.length) {
        branchId = nextBranchId;
        s = 0.5;
        onBranchChange?.(branchId);
      } else if (branchId !== "main" && s <= 0 && velocity < 0) {
        nextBranchId = branchId;
        branchId = "main";
        s = splines.main.length - 1.2;
        onBranchChange?.(branchId);
      } else {
        s = clamp(s, 0, splines[branchId].length);
        if (branchId !== "main" && s >= splines[branchId].length && autoWalk) {
          autoWalk = false;
        }
      }
    }

    // Gentle look-around spring back when walking
    if (!isDragging && Math.abs(velocity) > 1.5) {
      lookTargetYaw = lerp(lookTargetYaw, 0, clamp(dt * 2.5, 0, 1));
    }
    lookOffsetYaw = lerp(lookOffsetYaw, lookTargetYaw, clamp(dt * 8, 0, 1));

    // Smooth camera chase on curve
    const activeSpline = splines[branchId];
    const playerPt = sampleSplineByS(activeSpline, s);
    const lookPt = sampleSplineByS(activeSpline, Math.min(activeSpline.length, s + 14));

    const desiredCamX = playerPt.x - playerPt.tx * 2.0;
    const desiredCamZ = playerPt.z - playerPt.tz * 2.0;
    const desiredYaw = Math.atan2(lookPt.x - desiredCamX, lookPt.z - desiredCamZ);

    const followAlpha = clamp(dt * 7, 0, 1);
    camX = lerp(camX, desiredCamX, followAlpha);
    camZ = lerp(camZ, desiredCamZ, followAlpha);
    camYaw = lerpAngle(camYaw, desiredYaw, followAlpha);

    // Subtle head-bob when moving
    if (!reducedMotion && Math.abs(velocity) > 0.4) {
      bobPhase += Math.abs(velocity) * dt * 0.42;
    }

    // Detect passed milestones & nearest node
    let nearest = null;
    let nearestDist = Infinity;
    for (const item of nodePlacements) {
      if (item.node.branchId === branchId) {
        const ds = Math.abs(s - item.s);
        if (ds < nearestDist) {
          nearestDist = ds;
          nearest = item;
        }
        // Automatically mark passed when within 15m of the gate
        if (ds < 15 && !teleport) {
          if (lastPassedId !== item.node.id) {
            lastPassedId = item.node.id;
            onNodePass?.(item.node);
          }
        }
      }
    }

    if (now - lastNotifyTime > 60) {
      lastNotifyTime = now;
      onPoseChange?.({
        branchId,
        s,
        t: playerPt.t,
        length: activeSpline.length,
        nextBranchId,
        nearestNode: nearest && nearestDist < 19 ? nearest.node : null,
        nearFork: branchId === "main" && s >= splines.main.length - 36,
        autoWalk,
      });
    }
  }

  function renderFrame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    stepSimulation(dt, now);

    const pal = PALETTES[theme] || PALETTES.light;
    const totalYaw = camYaw + lookOffsetYaw;
    const fx = Math.sin(totalYaw);
    const fz = Math.cos(totalYaw);
    const rx = Math.cos(totalYaw);
    const rz = -Math.sin(totalYaw);
    const bob = !reducedMotion ? Math.sin(bobPhase) * 0.055 * clamp(Math.abs(velocity) / 18, 0, 1) : 0;
    const eyeY = CAMERA_HEIGHT + bob;
    const focal = Math.min(width, height * 1.35) * 0.86;
    const horizonY = height * 0.54;

    drawSkyAndGround(pal, horizonY, totalYaw, focal);
    drawWorldGrid(pal, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);

    const quads = collectRoadQuads(camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);
    drawRoadQuads(quads, pal);

    drawForkSignposts(pal, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);

    // Depth-sort milestone steles back-to-front
    hitboxes = [];
    hoveredNodeId = null;
    const progress = getProgress();
    const sortedNodes = nodePlacements
      .map((item) => {
        const dx = item.sp.x - camX;
        const dz = item.sp.z - camZ;
        return { item, dist: dx * fx + dz * fz };
      })
      .filter((x) => x.dist > -1 && x.dist < FAR_CLIP)
      .sort((a, b) => b.dist - a.dist);

    // Determine hover first from front-most box
    for (let i = sortedNodes.length - 1; i >= 0; i--) {
      // Hover detection runs after draw using previous frame boxes below
    }

    for (const entry of sortedNodes) {
      drawMilestoneStele(entry.item, pal, progress, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);
    }

    // Update hover cursor from recorded hitboxes (front-most wins)
    for (let i = hitboxes.length - 1; i >= 0; i--) {
      const hb = hitboxes[i];
      if (
        pointerHoverX >= hb.x1 &&
        pointerHoverX <= hb.x2 &&
        pointerHoverY >= hb.y1 &&
        pointerHoverY <= hb.y2
      ) {
        hoveredNodeId = hb.nodeId;
        break;
      }
    }
    canvas.style.cursor = isDragging ? "grabbing" : hoveredNodeId ? "pointer" : "grab";

    rafId = window.requestAnimationFrame(renderFrame);
  }

  // Event listeners
  const onKeyDown = (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "w" || e.key === "W" || e.key === "ArrowUp") {
      keys.forward = true;
      autoWalk = false;
    } else if (e.key === "s" || e.key === "S" || e.key === "ArrowDown") {
      keys.backward = true;
      autoWalk = false;
    } else if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") {
      if (branchId === "main" && s >= splines.main.length - 44) {
        setNextBranch("branch-a");
      } else {
        lookTargetYaw = clamp(lookTargetYaw - 0.14, -0.45, 0.45);
      }
    } else if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") {
      if (branchId === "main" && s >= splines.main.length - 44) {
        setNextBranch("branch-c");
      } else {
        lookTargetYaw = clamp(lookTargetYaw + 0.14, -0.45, 0.45);
      }
    }
  };

  const onKeyUp = (e) => {
    if (e.key === "w" || e.key === "W" || e.key === "ArrowUp") keys.forward = false;
    if (e.key === "s" || e.key === "S" || e.key === "ArrowDown") keys.backward = false;
  };

  const onWheel = (e) => {
    if (document.body.classList.contains("has-drawer")) return;
    e.preventDefault();
    autoWalk = false;
    velocity += Math.sign(e.deltaY) * 6.5;
  };

  const onPointerDown = (e) => {
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    canvas.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    pointerHoverX = e.clientX - rect.left;
    pointerHoverY = e.clientY - rect.top;
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 4) dragMoved = true;
    dragStartX = e.clientX;
    lookTargetYaw = clamp(lookTargetYaw - dx * 0.0045, -0.58, 0.58);
  };

  const onPointerUp = (e) => {
    if (isDragging && !dragMoved) {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      for (let i = hitboxes.length - 1; i >= 0; i--) {
        const hb = hitboxes[i];
        if (px >= hb.x1 && px <= hb.x2 && py >= hb.y1 && py <= hb.y2) {
          onNodeClick?.(hb.nodeId);
          break;
        }
      }
    }
    isDragging = false;
  };

  function jumpToNode(nodeId) {
    const node = getNodeById(nodeId);
    if (!node) return;
    autoWalk = false;
    const targetSpline = splines[node.branchId];
    const targetS = Math.max(0, node.t * targetSpline.length - 13.5);
    if (node.branchId === branchId) {
      teleport = {
        targetBranchId: branchId,
        fromS: s,
        targetS,
        startTime: performance.now(),
        duration: 620,
      };
    } else {
      teleport = {
        targetBranchId: node.branchId,
        fromS: s,
        fadeS: Math.min(splines[branchId].length, s + 8),
        startSOnTarget: Math.max(0, targetS - 10),
        targetS,
        startTime: performance.now(),
        duration: 680,
      };
    }
    lastPassedId = null;
  }

  function setNextBranch(id) {
    if (splines[id] && id !== "main") {
      nextBranchId = id;
    }
  }

  function setTheme(nextTheme) {
    theme = nextTheme === "dark" ? "dark" : "light";
  }

  function setAutoWalk(enabled) {
    autoWalk = Boolean(enabled);
  }

  function setHoldMove(dir) {
    holdMove = dir;
    if (dir !== 0) autoWalk = false;
  }

  function resetPosition() {
    autoWalk = false;
    branchId = "main";
    s = 0;
    nextBranchId = "branch-a";
    lookTargetYaw = 0;
    lookOffsetYaw = 0;
    const sp = sampleSplineByS(splines.main, 0);
    camX = sp.x - sp.tx * 7;
    camZ = sp.z - sp.tz * 7;
    camYaw = Math.atan2(sp.tx, sp.tz);
    lastPassedId = null;
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);

  rafId = window.requestAnimationFrame(renderFrame);

  return {
    jumpToNode,
    setNextBranch,
    setTheme,
    setAutoWalk,
    setHoldMove,
    resetPosition,
    destroy() {
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    },
  };
}
