/**
 * =========================================================================
 * 第一视角 3D 北欧建筑感演进长路引擎（纯 Canvas 2D 透视投影，零外部依赖）
 * =========================================================================
 * 视觉美学：北欧晨光 / 宜家家居式的温暖简约自然主义
 * - 晨光白昼（light）：浅亚麻暖灰天空 + 低斜晨曦光晕 + 浅石板/橡木步道 +
 *   白桦/松杉庭院树 + 远景斜顶白墙木构小屋 + 原木边框展示碑与廊架 + 柔和投射阴影
 * - 北欧暮色（dark）：静谧深石板蓝夜空 + 暖琥珀步道灯柱 + 亮灯木屋窗口 +
 *   柔和暖光展示碑，呈现 Fika 庭院氛围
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

const ROAD_HALF_WIDTH = 3.25;
const CAMERA_HEIGHT = 2.55;
const NEAR_CLIP = 1.0;
const FAR_CLIP = 250;

const PALETTES = {
  light: {
    // Warm Scandinavian morning sky
    skyTop: "#DCE5E8",
    skyMid: "#EDF0EC",
    skyHorizon: "#F5F0E6",
    sunGlow: "rgba(255, 241, 212, 0.72)",
    sunCore: "rgba(255, 250, 236, 0.92)",
    // Layered misty Nordic hills
    hillFar: "#D5DDD6",
    hillMid: "#C3CEC5",
    hillNear: "#DCE0D4",
    // Warm limestone / Nordic lawn ground
    groundHorizon: "#ECE7DC",
    groundMid: "#E6E0D4",
    groundNear: "#DFD8CA",
    groundSeam: "rgba(116, 104, 88, 0.11)",
    groundGrain: "rgba(104, 92, 76, 0.12)",
    // Stone & honey-oak walkway
    roadStone: "#F3EEE4",
    roadStoneOther: "#EAE4D8",
    roadJoint: "rgba(128, 114, 96, 0.19)",
    roadPlank: "#E8D5B9",
    roadPlankEdge: "rgba(140, 108, 72, 0.24)",
    curbTop: "#C7A47D",
    curbSide: "#9E7C58",
    centerGuide: "rgba(164, 134, 98, 0.36)",
    // Timber & plaster architecture
    oakLight: "#CAA67E",
    oakMid: "#B58F67",
    oakDark: "#876746",
    birchBark: "#EFEAE0",
    birchMark: "#8C8478",
    foliageFar: "#8DA18F",
    foliageMid: "#7A917E",
    foliageLight: "#A4B6A1",
    pineDark: "#5E7565",
    pineMid: "#738B78",
    houseWall: "#F6F2EA",
    houseSide: "#E5DDD0",
    houseRoof: "#64605B",
    houseWindow: "#B8C7CE",
    houseWindowLit: "rgba(244, 214, 160, 0.4)",
    // Milestone museum kiosk
    signFace: "#FCF9F3",
    signFrame: "#C5A077",
    signFrameDark: "#8B6946",
    signInk: "#2C2824",
    signMuted: "#7E7469",
    postMetal: "#3C3732",
    bollardGlow: "#FAF4E6",
    shadow: "rgba(82, 72, 58, 0.13)",
    shadowSoft: "rgba(82, 72, 58, 0.08)",
    accent: "#C8552E",
    fogHex: "#F0EBE0",
    fogRgb: "240, 235, 224",
  },
  dark: {
    // Cozy Scandinavian twilight sky
    skyTop: "#131922",
    skyMid: "#1F2935",
    skyHorizon: "#313740",
    sunGlow: "rgba(244, 184, 118, 0.22)",
    sunCore: "rgba(255, 220, 170, 0.38)",
    hillFar: "#1D242E",
    hillMid: "#192028",
    hillNear: "#171D23",
    groundHorizon: "#23282D",
    groundMid: "#1B2024",
    groundNear: "#161A1E",
    groundSeam: "rgba(232, 220, 200, 0.06)",
    groundGrain: "rgba(232, 220, 200, 0.07)",
    roadStone: "#2B2D2F",
    roadStoneOther: "#232527",
    roadJoint: "rgba(245, 230, 205, 0.09)",
    roadPlank: "#3A3229",
    roadPlankEdge: "rgba(245, 200, 138, 0.14)",
    curbTop: "#7B6147",
    curbSide: "#4B3B2B",
    centerGuide: "rgba(242, 186, 118, 0.28)",
    oakLight: "#8B6C4E",
    oakMid: "#6D543C",
    oakDark: "#4B3929",
    birchBark: "#99938B",
    birchMark: "#4C4844",
    foliageFar: "#2B3A35",
    foliageMid: "#34463E",
    foliageLight: "#43594E",
    pineDark: "#21302B",
    pineMid: "#2B3D36",
    houseWall: "#2C3036",
    houseSide: "#202429",
    houseRoof: "#16191D",
    houseWindow: "#F2C07A",
    houseWindowLit: "rgba(245, 194, 122, 0.78)",
    signFace: "#22252A",
    signFrame: "#9B7B58",
    signFrameDark: "#5A4530",
    signInk: "#F4EFE6",
    signMuted: "#A89F92",
    postMetal: "#141618",
    bollardGlow: "#F6C27D",
    shadow: "rgba(5, 8, 12, 0.36)",
    shadowSoft: "rgba(5, 8, 12, 0.22)",
    accent: "#E06A3E",
    fogHex: "#242A32",
    fogRgb: "36, 42, 50",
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

function seededRand(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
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

  // Player state along active curve
  let branchId = splines[initialPos?.branchId] ? initialPos.branchId : "main";
  let s = clamp(initialPos?.s ?? 0, 0, splines[branchId].length);
  let nextBranchId = "branch-a";
  let velocity = 0;
  let bobPhase = 0;

  // Input state
  const keys = { forward: false, backward: false };
  let autoWalk = false;
  let holdMove = 0;
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let lookOffsetYaw = 0;
  let lookTargetYaw = 0;
  let pointerHoverX = -999;
  let pointerHoverY = -999;
  let hoveredNodeId = null;

  const startSample = sampleSplineByS(splines[branchId], s);
  let camX = startSample.x - startSample.tx * 7;
  let camZ = startSample.z - startSample.tz * 7;
  let camYaw = Math.atan2(startSample.tx, startSample.tz);

  let teleport = null;
  let hitboxes = [];
  let lastNotifyTime = 0;
  let lastPassedId = null;

  // Precompute distance helper against ALL road splines (keeps trees/houses off walkways)
  function minDistToAnyRoad(wx, wz) {
    let minD = Infinity;
    for (const br of BRANCHES) {
      const arr = splines[br.id].samples;
      for (let i = 0; i < arr.length; i += 4) {
        const dx = wx - arr[i].x;
        const dz = wz - arr[i].z;
        const d = Math.hypot(dx, dz);
        if (d < minD) minD = d;
      }
    }
    return minD;
  }

  // Precompute milestone placements
  const nodePlacements = NODES.map((node) => {
    const spline = splines[node.branchId];
    const targetS = node.t * spline.length;
    const sp = sampleSplineByS(spline, targetS);
    return { node, s: targetS, sp };
  });

  // 1. Precompute low warm oak lamp bollards evenly along each road
  const bollards = [];
  for (const br of BRANCHES) {
    const spline = splines[br.id];
    const step = br.id === "main" ? 26 : 30;
    const startOffset = br.id === "main" ? 14 : 20;
    for (let bs = startOffset; bs < spline.length - 12; bs += step) {
      const sp = sampleSplineByS(spline, bs);
      for (const side of [-1, 1]) {
        const bx = sp.x + sp.rx * (ROAD_HALF_WIDTH + 0.92) * side;
        const bz = sp.z + sp.rz * (ROAD_HALF_WIDTH + 0.92) * side;
        // Skip bollards right next to milestone kiosks or inside fork overlap
        if (minDistToAnyRoad(bx, bz) < ROAD_HALF_WIDTH + 0.65) continue;
        const nearNode = nodePlacements.some(
          (np) => Math.hypot(bx - np.sp.x, bz - np.sp.z) < 7.5
        );
        if (nearNode) continue;
        bollards.push({ x: bx, z: bz, branchId: br.id });
      }
    }
  }

  // 2. Precompute serene Nordic birch & pine trees framing the campus
  const trees = [];
  for (let i = 0; i < 190; i++) {
    const r1 = seededRand(i * 3.1 + 1);
    const r2 = seededRand(i * 7.3 + 2);
    const r3 = seededRand(i * 11.7 + 3);
    const z = -20 + r1 * 640;
    const x = -118 + r2 * 236;
    const dRoad = minDistToAnyRoad(x, z);
    if (dRoad < 9.5) continue;
    // Keep foreground start sightline open
    if (z < 20 && Math.abs(x) < 16) continue;
    // Keep fork plaza airy
    if (Math.abs(z - FORK_Z) < 22 && Math.abs(x) < 22) continue;

    // Cluster trees slightly more naturally closer to midground
    const nearKiosk = nodePlacements.some(
      (np) => Math.hypot(x - np.sp.x, z - np.sp.z) < 10.5
    );
    if (nearKiosk) continue;

    trees.push({
      x,
      z,
      kind: r3 > 0.44 ? "birch" : "pine",
      height: r3 > 0.44 ? 6.2 + (i % 5) * 0.9 : 7.5 + (i % 4) * 1.4,
      crownW: r3 > 0.44 ? 2.5 + (i % 3) * 0.55 : 2.3 + (i % 3) * 0.45,
      shade: i % 3,
      swaySeed: r1 * Math.PI * 2,
    });
  }

  // 3. Precompute minimalist Scandinavian gable cabins / pavilions in the midground
  const houses = [];
  const houseCandidates = [
    { x: -34, z: 38, w: 12, d: 8.5, h: 4.8, roofH: 3.1, rot: 0.25 },
    { x: 38, z: 74, w: 14, d: 9.0, h: 5.2, roofH: 3.2, rot: -0.22 },
    { x: -38, z: 142, w: 15, d: 10.0, h: 5.6, roofH: 3.5, rot: 0.14 },
    { x: 42, z: 196, w: 13, d: 8.5, h: 4.9, roofH: 3.0, rot: -0.32 },
    { x: -40, z: 274, w: 15, d: 9.5, h: 5.4, roofH: 3.3, rot: 0.18 },
    { x: 42, z: 294, w: 13, d: 8.5, h: 5.0, roofH: 3.2, rot: -0.18 },
    { x: -86, z: 404, w: 16, d: 10.0, h: 5.8, roofH: 3.6, rot: 0.2 },
    { x: 88, z: 432, w: 16, d: 10.0, h: 5.6, roofH: 3.5, rot: -0.24 },
    { x: -84, z: 520, w: 14, d: 9.0, h: 5.2, roofH: 3.2, rot: 0.1 },
    { x: 86, z: 534, w: 14, d: 9.0, h: 5.2, roofH: 3.2, rot: -0.12 },
  ];
  for (const hc of houseCandidates) {
    if (minDistToAnyRoad(hc.x, hc.z) >= 20) {
      houses.push(hc);
    }
  }

  // 4. Subtle organic pebbles / linen lawn grain dots
  const pebbles = [];
  for (let i = 0; i < 160; i++) {
    const z = -10 + seededRand(i * 5.7) * 610;
    const x = -68 + seededRand(i * 9.1) * 136;
    if (minDistToAnyRoad(x, z) < ROAD_HALF_WIDTH + 1.1) continue;
    pebbles.push({ x, z, r: 0.14 + (i % 3) * 0.08 });
  }

  // 5. Layered Nordic horizon hills
  const hillProfile = (angle, freq, amp, phase) =>
    (Math.sin(angle * freq + phase) * 0.5 + 0.5) * amp +
    (Math.cos(angle * (freq * 2.1) - phase) * 0.5 + 0.5) * (amp * 0.35);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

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

  function drawSkyHillsGround(pal, horizonY, yaw, focal) {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(0.58, pal.skyMid);
    sky.addColorStop(1, pal.skyHorizon);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizonY + 2);

    // Warm low Nordic sun glow off to the upper-left/right horizon
    const sunWorldAngle = -0.36;
    let relSun = sunWorldAngle - yaw;
    while (relSun > Math.PI) relSun -= Math.PI * 2;
    while (relSun < -Math.PI) relSun += Math.PI * 2;
    if (Math.abs(relSun) < 1.3) {
      const sunX = width * 0.5 + Math.tan(relSun) * focal;
      const sunY = horizonY - height * 0.14;
      const rOuter = Math.max(width, height) * 0.32;
      const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, rOuter);
      sg.addColorStop(0, pal.sunCore);
      sg.addColorStop(0.22, pal.sunGlow);
      sg.addColorStop(1, "rgba(255, 245, 224, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, width, horizonY + 60);
    }

    // Two gentle misty Nordic hill bands
    const drawHillLayer = (color, freq, amp, phase, baseLift) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 4);
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const sx = (i / steps) * width;
        const ang = yaw + Math.atan((sx - width * 0.5) / focal);
        const h = (baseLift + hillProfile(ang, freq, amp, phase)) * height;
        ctx.lineTo(sx, horizonY - h);
      }
      ctx.lineTo(width, horizonY + 4);
      ctx.closePath();
      ctx.fill();
    };
    drawHillLayer(pal.hillFar, 2.2, 0.095, 0.4, 0.015);
    drawHillLayer(pal.hillMid, 3.6, 0.055, 2.1, 0.005);

    // Warm tactile limestone/meadow ground plane
    const ground = ctx.createLinearGradient(0, horizonY, 0, height);
    ground.addColorStop(0, pal.groundHorizon);
    ground.addColorStop(0.32, pal.groundMid);
    ground.addColorStop(1, pal.groundNear);
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Very soft distant meadow strip at horizon for natural depth separation
    const hBand = ctx.createLinearGradient(0, horizonY - 2, 0, horizonY + 40);
    hBand.addColorStop(0, pal.hillNear);
    hBand.addColorStop(1, "rgba(236, 231, 220, 0)");
    ctx.fillStyle = hBand;
    ctx.fillRect(0, horizonY, width, 42);
  }

  function drawGroundSeamsAndPebbles(pal, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    // Wide architectural stone lawn seams (subtle, organic, NOT dense digital grid!)
    const step = 20;
    const minX = Math.floor((eyeX - 140) / step) * step;
    const maxX = Math.ceil((eyeX + 140) / step) * step;
    const minZ = Math.floor((eyeZ - 40) / step) * step;
    const maxZ = Math.ceil((eyeZ + 210) / step) * step;

    ctx.strokeStyle = pal.groundSeam;
    ctx.lineWidth = 1;

    for (let gz = minZ; gz <= maxZ; gz += step) {
      let started = false;
      ctx.beginPath();
      for (let gx = minX; gx <= maxX; gx += 18) {
        const p = project(gx, 0, gz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        if (!p) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    // Subtle limestone grain / lawn pebbles
    ctx.fillStyle = pal.groundGrain;
    for (let i = 0; i < pebbles.length; i++) {
      const pb = pebbles[i];
      const p = project(pb.x, 0.01, pb.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
      if (!p || p.z > 90) continue;
      const sz = clamp(pb.r * p.scale, 1, 3.8);
      ctx.globalAlpha = clamp(1 - p.z / 90, 0, 0.55);
      ctx.fillRect(p.x, p.y, sz * 1.4, sz * 0.7);
    }
    ctx.globalAlpha = 1;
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

        const curbW = 0.28;
        const pAL = project(a.x - a.rx * ROAD_HALF_WIDTH, 0.05, a.z - a.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pAR = project(a.x + a.rx * ROAD_HALF_WIDTH, 0.05, a.z + a.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBR = project(b.x + b.rx * ROAD_HALF_WIDTH, 0.05, b.z + b.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBL = project(b.x - b.rx * ROAD_HALF_WIDTH, 0.05, b.z - b.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        if (!pAL || !pAR || !pBR || !pBL) continue;

        const pALOut = project(a.x - a.rx * (ROAD_HALF_WIDTH + curbW), 0.14, a.z - a.rz * (ROAD_HALF_WIDTH + curbW), eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBLOut = project(b.x - b.rx * (ROAD_HALF_WIDTH + curbW), 0.14, b.z - b.rz * (ROAD_HALF_WIDTH + curbW), eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pAROut = project(a.x + a.rx * (ROAD_HALF_WIDTH + curbW), 0.14, a.z + a.rz * (ROAD_HALF_WIDTH + curbW), eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBROut = project(b.x + b.rx * (ROAD_HALF_WIDTH + curbW), 0.14, b.z + b.rz * (ROAD_HALF_WIDTH + curbW), eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);

        const pAC = project(a.x, 0.06, a.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBC = project(b.x, 0.06, b.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);

        const avgZ = (pAL.z + pAR.z + pBR.z + pBL.z) * 0.25;
        quads.push({
          avgZ,
          isCurrent,
          isNextChoice,
          paverIdx: Math.floor(a.s / 3.4),
          isWoodBand: Math.floor(a.s / 3.4) % 4 === 0,
          dash: Math.floor(a.s / 6.8) % 2 === 0,
          pAL, pAR, pBR, pBL, pALOut, pBLOut, pAROut, pBROut, pAC, pBC,
        });
      }
    }
    quads.sort((a, b) => b.avgZ - a.avgZ);
    return quads;
  }

  function drawRoadQuads(quads, pal) {
    for (const q of quads) {
      const fog = clamp((q.avgZ - 26) / (FAR_CLIP - 34), 0, 0.94);
      const alpha = 1 - fog;
      if (alpha < 0.04) continue;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Subtle stone pavement alternating with warm honey-oak inlay strips
      ctx.beginPath();
      ctx.moveTo(q.pAL.x, q.pAL.y);
      ctx.lineTo(q.pAR.x, q.pAR.y);
      ctx.lineTo(q.pBR.x, q.pBR.y);
      ctx.lineTo(q.pBL.x, q.pBL.y);
      ctx.closePath();
      ctx.fillStyle = q.isWoodBand
        ? pal.roadPlank
        : q.isCurrent || q.isNextChoice
        ? pal.roadStone
        : pal.roadStoneOther;
      ctx.fill();

      // Transverse stone paver joint
      ctx.strokeStyle = q.isWoodBand ? pal.roadPlankEdge : pal.roadJoint;
      ctx.lineWidth = q.avgZ < 45 ? 1.1 : 0.7;
      ctx.beginPath();
      ctx.moveTo(q.pAL.x, q.pAL.y);
      ctx.lineTo(q.pAR.x, q.pAR.y);
      ctx.stroke();

      // Raised oak timber curbs flanking both sides of walkway
      if (q.pALOut && q.pBLOut) {
        ctx.fillStyle = q.isNextChoice ? pal.accent : pal.curbTop;
        ctx.beginPath();
        ctx.moveTo(q.pAL.x, q.pAL.y);
        ctx.lineTo(q.pALOut.x, q.pALOut.y);
        ctx.lineTo(q.pBLOut.x, q.pBLOut.y);
        ctx.lineTo(q.pBL.x, q.pBL.y);
        ctx.closePath();
        ctx.fill();
      }
      if (q.pAROut && q.pBROut) {
        ctx.fillStyle = q.isNextChoice ? pal.accent : pal.curbTop;
        ctx.beginPath();
        ctx.moveTo(q.pAR.x, q.pAR.y);
        ctx.lineTo(q.pAROut.x, q.pAROut.y);
        ctx.lineTo(q.pBROut.x, q.pBROut.y);
        ctx.lineTo(q.pBR.x, q.pBR.y);
        ctx.closePath();
        ctx.fill();
      }

      // Delicate warm dashed brass/oak inlay guide down the center
      if (q.dash && q.pAC && q.pBC) {
        ctx.strokeStyle = q.isNextChoice ? pal.accent : pal.centerGuide;
        ctx.lineWidth = q.isCurrent ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(q.pAC.x, q.pAC.y);
        ctx.lineTo(q.pBC.x, q.pBC.y);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  /* ---- Architectural Nordic Props ---- */

  function drawHouse(h, pal, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const cos = Math.cos(h.rot);
    const sin = Math.sin(h.rot);
    const toW = (lx, ly, lz) => [
      h.x + lx * cos - lz * sin,
      ly,
      h.z + lx * sin + lz * cos,
    ];
    const hw = h.w * 0.5;
    const hd = h.d * 0.5;
    const P = (lx, ly, lz) => {
      const [wx, wy, wz] = toW(lx, ly, lz);
      return project(wx, wy, wz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    };

    const fl0 = P(-hw, 0, -hd);
    const fr0 = P(hw, 0, -hd);
    const fl1 = P(-hw, h.h, -hd);
    const fr1 = P(hw, h.h, -hd);
    const ridgeF = P(0, h.h + h.roofH, -hd);
    const bl0 = P(-hw, 0, hd);
    const br0 = P(hw, 0, hd);
    const bl1 = P(-hw, h.h, hd);
    const br1 = P(hw, h.h, hd);
    const ridgeB = P(0, h.h + h.roofH, hd);
    const sh = P(2.5, 0, 1.5);

    if (!fl0 || !fr0 || !fl1 || !fr1 || !ridgeF) return;
    const dist = (fl0.z + fr0.z) * 0.5;
    const fog = clamp((dist - 40) / (FAR_CLIP - 45), 0, 0.9);
    ctx.save();
    ctx.globalAlpha = 1 - fog;

    // Soft cast shadow on ground
    if (sh && br0 && bl0) {
      ctx.fillStyle = pal.shadowSoft;
      ctx.beginPath();
      ctx.ellipse(sh.x + (fr0.x - fl0.x) * 0.14, fl0.y + 2, Math.abs(fr0.x - fl0.x) * 0.72, Math.max(4, Math.abs(fr0.x - fl0.x) * 0.08), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Side wall if visible
    if (h.x > eyeX && bl0 && bl1 && ridgeB) {
      ctx.fillStyle = pal.houseSide;
      ctx.beginPath();
      ctx.moveTo(fl0.x, fl0.y); ctx.lineTo(bl0.x, bl0.y);
      ctx.lineTo(bl1.x, bl1.y); ctx.lineTo(fl1.x, fl1.y);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = pal.houseRoof;
      ctx.beginPath();
      ctx.moveTo(fl1.x, fl1.y); ctx.lineTo(bl1.x, bl1.y);
      ctx.lineTo(ridgeB.x, ridgeB.y); ctx.lineTo(ridgeF.x, ridgeF.y);
      ctx.closePath(); ctx.fill();
    } else if (h.x <= eyeX && br0 && br1 && ridgeB) {
      ctx.fillStyle = pal.houseSide;
      ctx.beginPath();
      ctx.moveTo(fr0.x, fr0.y); ctx.lineTo(br0.x, br0.y);
      ctx.lineTo(br1.x, br1.y); ctx.lineTo(fr1.x, fr1.y);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = pal.houseRoof;
      ctx.beginPath();
      ctx.moveTo(fr1.x, fr1.y); ctx.lineTo(br1.x, br1.y);
      ctx.lineTo(ridgeB.x, ridgeB.y); ctx.lineTo(ridgeF.x, ridgeF.y);
      ctx.closePath(); ctx.fill();
    }

    // Clean Scandinavian plaster front gable wall
    ctx.fillStyle = pal.houseWall;
    ctx.beginPath();
    ctx.moveTo(fl0.x, fl0.y); ctx.lineTo(fr0.x, fr0.y);
    ctx.lineTo(fr1.x, fr1.y); ctx.lineTo(ridgeF.x, ridgeF.y);
    ctx.lineTo(fl1.x, fl1.y);
    ctx.closePath(); ctx.fill();

    // Recessed oak roof eaves trim
    ctx.strokeStyle = pal.oakDark;
    ctx.lineWidth = Math.max(1.2, 2.2 * (55 / dist));
    ctx.beginPath();
    ctx.moveTo(fl1.x - 2, fl1.y + 1);
    ctx.lineTo(ridgeF.x, ridgeF.y);
    ctx.lineTo(fr1.x + 2, fr1.y + 1);
    ctx.stroke();

    // Nordic wide picture windows (warm glow in twilight!)
    const drawWin = (lx1, ly1, lx2, ly2) => {
      const a = P(lx1, ly1, -hd - 0.04);
      const b = P(lx2, ly1, -hd - 0.04);
      const c = P(lx2, ly2, -hd - 0.04);
      const d = P(lx1, ly2, -hd - 0.04);
      if (!a || !b || !c || !d) return;
      ctx.fillStyle = theme === "dark" ? pal.houseWindowLit : pal.houseWindow;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pal.oakMid;
      ctx.lineWidth = 1;
      ctx.stroke();
    };
    drawWin(-hw * 0.62, 1.3, -hw * 0.14, 3.3);
    drawWin(hw * 0.14, 1.3, hw * 0.62, 3.3);

    ctx.restore();
  }

  function drawTree(tr, pal, nowSec, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const pBase = project(tr.x, 0, tr.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    if (!pBase) return;
    const sway = reducedMotion ? 0 : Math.sin(nowSec * 0.75 + tr.swaySeed) * 0.14;
    const pTop = project(tr.x + sway, tr.height, tr.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    if (!pTop) return;

    const fog = clamp((pBase.z - 28) / (FAR_CLIP - 38), 0, 0.92);
    const alpha = 1 - fog;
    if (alpha < 0.05) return;

    const pxH = Math.max(6, pBase.y - pTop.y);
    const pxW = tr.crownW * pBase.scale;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Soft elongated Nordic morning shadow shifted right
    ctx.fillStyle = pal.shadowSoft;
    ctx.beginPath();
    ctx.ellipse(pBase.x + pxW * 0.55, pBase.y, Math.max(4, pxW * 0.95), Math.max(1.8, pxW * 0.18), 0, 0, Math.PI * 2);
    ctx.fill();

    if (tr.kind === "pine") {
      // Slender warm trunk
      const tw = Math.max(1.2, pxW * 0.09);
      ctx.fillStyle = pal.oakDark;
      ctx.fillRect(pBase.x - tw * 0.5, pBase.y - pxH * 0.34, tw, pxH * 0.34);

      // 3 crisp layered Nordic spruce silhouettes
      for (let k = 0; k < 3; k++) {
        const yBot = pBase.y - pxH * (0.2 + k * 0.22);
        const yTip = pBase.y - pxH * (0.64 + k * 0.19);
        const hw = pxW * (0.86 - k * 0.2);
        ctx.fillStyle = k === 0 ? pal.pineDark : k === 1 ? pal.pineMid : pal.foliageLight;
        ctx.beginPath();
        ctx.moveTo(pBase.x - hw, yBot);
        ctx.lineTo(pTop.x, yTip);
        ctx.lineTo(pBase.x + hw, yBot);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      // Pale Scandinavian birch trunk with subtle bark dashes
      const tw = Math.max(1.6, pxW * 0.1);
      ctx.fillStyle = pal.birchBark;
      ctx.beginPath();
      ctx.moveTo(pBase.x - tw * 0.55, pBase.y);
      ctx.lineTo(pTop.x - tw * 0.25, pBase.y - pxH * 0.55);
      ctx.lineTo(pTop.x + tw * 0.25, pBase.y - pxH * 0.55);
      ctx.lineTo(pBase.x + tw * 0.55, pBase.y);
      ctx.closePath();
      ctx.fill();

      if (tw > 2.2) {
        ctx.fillStyle = pal.birchMark;
        ctx.fillRect(pBase.x - tw * 0.4, pBase.y - pxH * 0.18, tw * 0.55, 1.4);
        ctx.fillRect(pBase.x - tw * 0.1, pBase.y - pxH * 0.36, tw * 0.5, 1.4);
      }

      // Soft airy layered sage-green canopy ellipses
      const cy = pBase.y - pxH * 0.68;
      ctx.fillStyle = tr.shade === 0 ? pal.foliageFar : pal.foliageMid;
      ctx.beginPath();
      ctx.ellipse(pTop.x + pxW * 0.14, cy + pxH * 0.04, pxW * 0.68, pxH * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.foliageLight;
      ctx.beginPath();
      ctx.ellipse(pTop.x - pxW * 0.12, cy - pxH * 0.07, pxW * 0.6, pxH * 0.21, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawBollard(bl, pal, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const p0 = project(bl.x, 0, bl.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const p1 = project(bl.x, 1.05, bl.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    if (!p0 || !p1 || p0.z > 130) return;
    const fog = clamp((p0.z - 22) / 108, 0, 0.92);
    const h = Math.max(4, p0.y - p1.y);
    const w = Math.max(2, h * 0.19);

    ctx.save();
    ctx.globalAlpha = 1 - fog;

    // Ground shadow
    ctx.fillStyle = pal.shadow;
    ctx.beginPath();
    ctx.ellipse(p0.x + w * 0.9, p0.y, w * 1.4, Math.max(1, w * 0.25), 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm lantern ambient halo in twilight mode
    if (theme === "dark") {
      const gl = ctx.createRadialGradient(p1.x, p1.y + h * 0.12, 1, p1.x, p1.y + h * 0.12, Math.max(12, h * 0.95));
      gl.addColorStop(0, "rgba(246, 194, 125, 0.55)");
      gl.addColorStop(1, "rgba(246, 194, 125, 0)");
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(p1.x, p1.y + h * 0.12, Math.max(12, h * 0.95), 0, Math.PI * 2);
      ctx.fill();
    }

    // Honey-oak timber post
    ctx.fillStyle = pal.oakMid;
    ctx.fillRect(p0.x - w * 0.5, p1.y, w, h);
    // Warm cream/amber diffuser lens near top
    ctx.fillStyle = pal.bollardGlow;
    ctx.fillRect(p0.x - w * 0.52, p1.y + h * 0.08, w * 1.04, Math.max(2, h * 0.16));
    // Matte dark bronze cap
    ctx.fillStyle = pal.postMetal;
    ctx.fillRect(p0.x - w * 0.65, p1.y - Math.max(1.5, h * 0.05), w * 1.3, Math.max(2, h * 0.09));

    ctx.restore();
  }

  function drawMilestoneKiosk(item, pal, progress, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const { node, sp } = item;
    const isVisited = Boolean(progress.visitedNodes?.[node.id]);
    const isLearned = Boolean(progress.learnedNodes?.[node.id]);
    const isHovered = hoveredNodeId === node.id;

    // 1. Minimalist Nordic timber pergola arch spanning the walkway
    const archSpan = ROAD_HALF_WIDTH + 0.58;
    const archH = node.isFork ? 5.2 : 4.85;
    const gL0 = project(sp.x - sp.rx * archSpan, 0, sp.z - sp.rz * archSpan, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const gL1 = project(sp.x - sp.rx * archSpan, archH, sp.z - sp.rz * archSpan, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const gR0 = project(sp.x + sp.rx * archSpan, 0, sp.z + sp.rz * archSpan, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const gR1 = project(sp.x + sp.rx * archSpan, archH, sp.z + sp.rz * archSpan, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);

    if (gL0 && gL1 && gR0 && gR1) {
      const dist = (gL0.z + gR0.z) * 0.5;
      const fog = clamp((dist - 28) / (FAR_CLIP - 38), 0, 0.92);
      const beamW = clamp(0.26 * ((gL0.scale + gR0.scale) * 0.5), 1.6, 13);

      ctx.save();
      ctx.globalAlpha = 1 - fog;

      // Ground threshold wood plank line
      ctx.strokeStyle = isLearned ? pal.accent : pal.roadPlankEdge;
      ctx.lineWidth = Math.max(1.5, beamW * 0.45);
      ctx.beginPath();
      ctx.moveTo(gL0.x, gL0.y);
      ctx.lineTo(gR0.x, gR0.y);
      ctx.stroke();

      // Warm oak vertical timber posts
      ctx.strokeStyle = pal.oakDark;
      ctx.lineWidth = beamW;
      ctx.lineCap = "butt";
      ctx.beginPath();
      ctx.moveTo(gL0.x, gL0.y); ctx.lineTo(gL1.x, gL1.y);
      ctx.moveTo(gR0.x, gR0.y); ctx.lineTo(gR1.x, gR1.y);
      ctx.stroke();

      // Lighter sunlit inner bevel on posts
      ctx.strokeStyle = pal.oakLight;
      ctx.lineWidth = Math.max(0.8, beamW * 0.36);
      ctx.beginPath();
      ctx.moveTo(gL0.x, gL0.y); ctx.lineTo(gL1.x, gL1.y);
      ctx.moveTo(gR0.x, gR0.y); ctx.lineTo(gR1.x, gR1.y);
      ctx.stroke();

      // Overhead horizontal Nordic timber beam
      ctx.strokeStyle = isLearned || node.isFork ? pal.accent : pal.oakDark;
      ctx.lineWidth = beamW * 1.1;
      ctx.beginPath();
      ctx.moveTo(gL1.x - beamW * 0.8, gL1.y);
      ctx.lineTo(gR1.x + beamW * 0.8, gR1.y);
      ctx.stroke();

      ctx.strokeStyle = isLearned || node.isFork ? pal.accent : pal.oakLight;
      ctx.lineWidth = Math.max(1, beamW * 0.35);
      ctx.beginPath();
      ctx.moveTo(gL1.x - beamW * 0.8, gL1.y - beamW * 0.25);
      ctx.lineTo(gR1.x + beamW * 0.8, gR1.y - beamW * 0.25);
      ctx.stroke();

      ctx.restore();
    }

    // 2. Grounded Oak-Framed Museum Information Kiosk
    const side = node.side || 1;
    const offset = ROAD_HALF_WIDTH + 2.0;
    const bx = sp.x + sp.rx * offset * side;
    const bz = sp.z + sp.rz * offset * side;
    const halfW = node.isFork ? 2.15 : 1.9;
    const steleH = node.isFork ? 4.95 : 4.2;
    const baseLift = 0.65;

    const pBL = project(bx - sp.rx * halfW, baseLift, bz - sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pBR = project(bx + sp.rx * halfW, baseLift, bz + sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pTR = project(bx + sp.rx * halfW, baseLift + steleH, bz + sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pTL = project(bx - sp.rx * halfW, baseLift + steleH, bz - sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pFoot = project(bx, 0, bz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pLegL = project(bx - sp.rx * (halfW * 0.72), 0, bz - sp.rz * (halfW * 0.72), eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pLegR = project(bx + sp.rx * (halfW * 0.72), 0, bz + sp.rz * (halfW * 0.72), eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);

    if (!pBL || !pBR || !pTR || !pTL) return;
    const dist = (pBL.z + pBR.z) * 0.5;
    if (dist > FAR_CLIP - 10) return;

    const fog = clamp((dist - 28) / (FAR_CLIP - 42), 0, 0.92);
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

    // Directional sunlit shadow cast diagonally onto stone ground
    if (pFoot) {
      ctx.fillStyle = pal.shadow;
      ctx.beginPath();
      ctx.ellipse(pFoot.x + cardW * 0.24, pFoot.y + 1, Math.max(8, cardW * 0.62), Math.max(2.5, cardW * 0.1), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two solid oak timber support legs rooted on ground plinth
    if (pLegL && pLegR) {
      const legW = clamp(cardW * 0.06, 2, 9);
      ctx.fillStyle = pal.oakDark;
      ctx.fillRect(pLegL.x - legW * 0.5, maxY - 2, legW, Math.max(2, pLegL.y - maxY + 3));
      ctx.fillRect(pLegR.x - legW * 0.5, maxY - 2, legW, Math.max(2, pLegR.y - maxY + 3));
      ctx.fillStyle = pal.oakLight;
      ctx.fillRect(pLegL.x - legW * 0.2, maxY - 2, legW * 0.35, Math.max(2, pLegL.y - maxY + 3));
      ctx.fillRect(pLegR.x - legW * 0.2, maxY - 2, legW * 0.35, Math.max(2, pLegR.y - maxY + 3));
    }

    // Outer thick honey-oak timber frame
    const framePad = clamp(cardW * 0.055, 2, 8.5);
    ctx.fillStyle = isHovered || isLearned ? pal.accent : pal.signFrame;
    ctx.fillRect(minX - framePad, minY - framePad, cardW + framePad * 2, cardH + framePad * 2);
    ctx.strokeStyle = isHovered ? pal.accent : pal.signFrameDark;
    ctx.lineWidth = 1;
    ctx.strokeRect(minX - framePad, minY - framePad, cardW + framePad * 2, cardH + framePad * 2);

    // Warm matte ceramic/linen sign face
    ctx.fillStyle = pal.signFace;
    ctx.fillRect(minX, minY, cardW, cardH);

    // Subtle status header bar
    const beaconH = Math.max(3, cardH * 0.085);
    ctx.fillStyle = isLearned || node.isFork ? pal.accent : isVisited ? pal.postMetal : pal.oakMid;
    ctx.fillRect(minX, minY, cardW, beaconH);

    // Twilight gentle top warm gallery wash light
    if (theme === "dark") {
      const wash = ctx.createLinearGradient(0, minY, 0, minY + cardH * 0.7);
      wash.addColorStop(0, "rgba(255, 214, 152, 0.16)");
      wash.addColorStop(1, "rgba(255, 214, 152, 0)");
      ctx.fillStyle = wash;
      ctx.fillRect(minX, minY, cardW, cardH * 0.7);
    }

    // Razor-sharp Retina Typography inside framed sign
    if (cardW > 34 && dist < 135) {
      const codeSize = clamp(cardW * 0.23, 9, 25);
      ctx.fillStyle = isLearned || node.isFork ? pal.accent : pal.signInk;
      ctx.font = `600 ${codeSize.toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.code, centerX, minY + cardH * 0.34);

      if (cardW > 70) {
        const titleSize = clamp(cardW * 0.10, 9, 13.5);
        ctx.fillStyle = pal.signInk;
        ctx.font = `500 ${titleSize.toFixed(1)}px "Inter", "PingFang SC", sans-serif`;
        ctx.fillText(node.title, centerX, minY + cardH * 0.58, cardW - 14);

        const statusText = isLearned
          ? "已学完 ✓"
          : isVisited
          ? "已经过"
          : node.isFork
          ? "分叉路口"
          : "点击查看";
        ctx.fillStyle = isLearned ? pal.accent : pal.signMuted;
        ctx.font = `400 ${clamp(cardW * 0.08, 8.5, 10.5).toFixed(1)}px "JetBrains Mono", monospace`;
        ctx.fillText(statusText, centerX, minY + cardH * 0.79);
      }
    }

    if (dist < 115 && cardW > 18) {
      hitboxes.push({
        nodeId: node.id,
        dist,
        x1: minX - framePad - 4,
        y1: minY - framePad - 4,
        x2: maxX + framePad + 4,
        y2: maxY + framePad + 4,
      });
    }

    ctx.restore();
  }

  function drawForkSignpost(item, pal, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const p0 = project(item.x, 0, item.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const p = project(item.x, item.y, item.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    if (!p || p.z > 140 || p.z < 2) return;
    const isActive = nextBranchId === item.br.id && branchId === "main";
    const fog = clamp((p.z - 42) / 98, 0, 0.9);
    ctx.save();
    ctx.globalAlpha = 1 - fog;

    // Grounded slender oak signpost pole
    if (p0) {
      ctx.strokeStyle = pal.oakDark;
      ctx.lineWidth = clamp(1.4 * (28 / p.z), 1, 4);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    const fontSize = clamp(12 * (26 / p.z), 9.5, 14);
    ctx.font = `500 ${fontSize.toFixed(1)}px "Inter", "PingFang SC", sans-serif`;
    const tw = ctx.measureText(item.text).width + 18;
    const th = fontSize + 12;
    ctx.fillStyle = isActive ? pal.accent : pal.signFace;
    ctx.strokeStyle = isActive ? pal.accent : pal.signFrame;
    ctx.lineWidth = 1.6;
    ctx.fillRect(p.x - tw * 0.5, p.y - th * 0.5, tw, th);
    ctx.strokeRect(p.x - tw * 0.5, p.y - th * 0.5, tw, th);
    ctx.fillStyle = isActive ? "#FFFFFF" : pal.signInk;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(item.text, p.x, p.y + 0.5);
    ctx.restore();
  }

  function stepSimulation(dt, now) {
    const curSpline = splines[branchId];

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
      let moveInput = holdMove;
      if (keys.forward) moveInput = 1;
      if (keys.backward) moveInput = -1;
      if (autoWalk && moveInput === 0) moveInput = 1;

      const maxSpeed = 24;
      velocity = lerp(velocity, moveInput * maxSpeed, clamp(dt * 8, 0, 1));
      s += velocity * dt;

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

    if (!isDragging && Math.abs(velocity) > 1.5) {
      lookTargetYaw = lerp(lookTargetYaw, 0, clamp(dt * 2.5, 0, 1));
    }
    lookOffsetYaw = lerp(lookOffsetYaw, lookTargetYaw, clamp(dt * 8, 0, 1));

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

    if (!reducedMotion && Math.abs(velocity) > 0.4) {
      bobPhase += Math.abs(velocity) * dt * 0.42;
    }

    let nearest = null;
    let nearestDist = Infinity;
    for (const item of nodePlacements) {
      if (item.node.branchId === branchId) {
        const ds = Math.abs(s - item.s);
        if (ds < nearestDist) {
          nearestDist = ds;
          nearest = item;
        }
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
    const nowSec = now * 0.001;

    stepSimulation(dt, now);

    const pal = PALETTES[theme] || PALETTES.light;
    const totalYaw = camYaw + lookOffsetYaw;
    const fx = Math.sin(totalYaw);
    const fz = Math.cos(totalYaw);
    const rx = Math.cos(totalYaw);
    const rz = -Math.sin(totalYaw);
    const bob = !reducedMotion ? Math.sin(bobPhase) * 0.05 * clamp(Math.abs(velocity) / 18, 0, 1) : 0;
    const eyeY = CAMERA_HEIGHT + bob;
    const focal = Math.min(width, height * 1.35) * 0.86;
    const horizonY = height * 0.52;

    drawSkyHillsGround(pal, horizonY, totalYaw, focal);
    drawGroundSeamsAndPebbles(pal, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);

    const quads = collectRoadQuads(camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);
    drawRoadQuads(quads, pal);

    // Unified Painter's algorithm draw queue for all vertical 3D objects
    const renderList = [];
    for (const h of houses) {
      const dist = (h.x - camX) * fx + (h.z - camZ) * fz;
      if (dist > -6 && dist < FAR_CLIP) {
        renderList.push({ dist, type: "house", data: h });
      }
    }
    for (const tr of trees) {
      const dist = (tr.x - camX) * fx + (tr.z - camZ) * fz;
      if (dist > 0.5 && dist < FAR_CLIP - 8) {
        renderList.push({ dist, type: "tree", data: tr });
      }
    }
    for (const bl of bollards) {
      const dist = (bl.x - camX) * fx + (bl.z - camZ) * fz;
      if (dist > 0.8 && dist < 130) {
        renderList.push({ dist, type: "bollard", data: bl });
      }
    }
    for (const item of nodePlacements) {
      const dist = (item.sp.x - camX) * fx + (item.sp.z - camZ) * fz;
      if (dist > -1 && dist < FAR_CLIP) {
        renderList.push({ dist, type: "kiosk", data: item });
      }
    }
    const forkLabels = [
      { br: getBranchById("branch-a"), x: -12.5, y: 2.9, z: FORK_Z + 24, text: "← VLA 进阶" },
      { br: getBranchById("branch-b"), x: -1.8, y: 3.1, z: FORK_Z + 28, text: "↑ 世界模型/WAM" },
      { br: getBranchById("branch-c"), x: 14.5, y: 3.2, z: FORK_Z + 28, text: "经验/新范式 →" },
    ];
    for (const fl of forkLabels) {
      const dist = (fl.x - camX) * fx + (fl.z - camZ) * fz;
      if (dist > 2 && dist < 140) {
        renderList.push({ dist, type: "signpost", data: fl });
      }
    }
    renderList.sort((a, b) => b.dist - a.dist);

    hitboxes = [];
    hoveredNodeId = null;
    const progress = getProgress();

    for (const obj of renderList) {
      if (obj.type === "house") {
        drawHouse(obj.data, pal, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);
      } else if (obj.type === "tree") {
        drawTree(obj.data, pal, nowSec, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);
      } else if (obj.type === "bollard") {
        drawBollard(obj.data, pal, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);
      } else if (obj.type === "kiosk") {
        drawMilestoneKiosk(obj.data, pal, progress, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);
      } else if (obj.type === "signpost") {
        drawForkSignpost(obj.data, pal, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);
      }
    }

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
