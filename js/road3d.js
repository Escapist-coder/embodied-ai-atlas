/**
 * =========================================================================
 * 第一视角 3D 深空粒子与光影长路引擎（纯 Canvas 2D + 叠加发光，零外部依赖）
 * =========================================================================
 * 视觉美学：
 * - 深空星轨（dark，默认）：深邃午夜星云 + 大气散射星环巨星 + 悬浮发光能量轨道 +
 *   流光粒子与星尘穿梭 + 玻璃光棱里程碑门架 + 地面倒影光斑 + 三色分枝星轨
 * - 星昼银白（light）：博物馆级银白极简宇宙 + 细点阵星环 + 铂灰与陶土/松青光轨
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
const CAMERA_HEIGHT = 2.65;
const NEAR_CLIP = 1.0;
const FAR_CLIP = 260;

const BRANCH_COLORS = {
  dark: {
    main: { rgb: "168, 206, 255", hex: "#A8CEFF" },
    "branch-a": { rgb: "238, 118, 72", hex: "#EE7648" }, // Solar terracotta amber
    "branch-b": { rgb: "94, 212, 224", hex: "#5ED4E0" }, // Aurora glacier cyan
    "branch-c": { rgb: "136, 158, 245", hex: "#889EF5" }, // Astral periwinkle
  },
  light: {
    main: { rgb: "52, 60, 72", hex: "#343C48" },
    "branch-a": { rgb: "200, 82, 42", hex: "#C8522A" },
    "branch-b": { rgb: "44, 128, 124", hex: "#2C807C" },
    "branch-c": { rgb: "76, 98, 168", hex: "#4C62A8" },
  },
};

const PALETTES = {
  dark: {
    isDark: true,
    skyTop: "#02040A",
    skyMid: "#060D1B",
    skyHorizon: "#0D1A2E",
    abyssMid: "#070E1A",
    abyssNear: "#03060C",
    horizonGlow: "rgba(92, 148, 224, 0.24)",
    nebula1: "rgba(58, 116, 198, 0.22)",
    nebula2: "rgba(96, 72, 168, 0.16)",
    nebula3: "rgba(222, 108, 64, 0.14)",
    gridLine: "rgba(136, 182, 244, 0.085)",
    roadSurface: "rgba(18, 30, 52, 0.56)",
    roadSurfaceOther: "rgba(12, 20, 36, 0.36)",
    roadInnerGrid: "rgba(168, 206, 255, 0.14)",
    planetBody: "#050912",
    planetRim: "rgba(128, 194, 255, 0.72)",
    planetGlow: "rgba(72, 142, 232, 0.26)",
    ringColor: "rgba(162, 204, 255, 0.24)",
    starColor: "#E8F2FF",
    glassFill: "rgba(8, 15, 28, 0.90)",
    glassInnerTop: "rgba(180, 218, 255, 0.14)",
    ink: "#F2F7FF",
    muted: "rgba(196, 214, 238, 0.64)",
    accent: "#EE7648",
    accentRgb: "238, 118, 72",
  },
  light: {
    isDark: false,
    skyTop: "#F6F7F9",
    skyMid: "#EDF0F4",
    skyHorizon: "#E4E8EE",
    abyssMid: "#ECEFF3",
    abyssNear: "#F5F6F8",
    horizonGlow: "rgba(200, 120, 82, 0.08)",
    nebula1: "rgba(120, 148, 188, 0.10)",
    nebula2: "rgba(148, 134, 178, 0.08)",
    nebula3: "rgba(214, 122, 78, 0.09)",
    gridLine: "rgba(42, 52, 66, 0.065)",
    roadSurface: "rgba(255, 255, 255, 0.86)",
    roadSurfaceOther: "rgba(242, 245, 248, 0.65)",
    roadInnerGrid: "rgba(42, 52, 66, 0.11)",
    planetBody: "#E7EBF0",
    planetRim: "rgba(52, 66, 86, 0.34)",
    planetGlow: "rgba(116, 138, 172, 0.14)",
    ringColor: "rgba(52, 66, 86, 0.16)",
    starColor: "#2C3542",
    glassFill: "rgba(255, 255, 255, 0.86)",
    glassInnerTop: "rgba(255, 255, 255, 0.6)",
    ink: "#1E242E",
    muted: "rgba(66, 76, 92, 0.62)",
    accent: "#C8522A",
    accentRgb: "200, 82, 42",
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

function seeded(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * 预生成高质量软光斑贴图，用于零开销叠加泛光（60fps 秘诀）
 */
function makeGlowSprite(size, innerHex, outerRgba) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  const r = size * 0.5;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.22, outerRgba);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

export function createRoad3D({
  canvas,
  initialPos,
  initialTheme = "dark",
  getProgress,
  onPoseChange,
  onNodePass,
  onNodeClick,
  onBranchChange,
}) {
  const ctx = canvas.getContext("2d");
  const splines = buildBranchSplines();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Offscreen additive glow sprites
  const glowBlue = makeGlowSprite(128, "rgba(220,240,255,0.95)", "rgba(94,164,255,0.34)");
  const glowCyan = makeGlowSprite(128, "rgba(215,252,255,0.95)", "rgba(94,212,224,0.35)");
  const glowAmber = makeGlowSprite(128, "rgba(255,236,214,0.95)", "rgba(238,118,72,0.38)");
  const glowIndigo = makeGlowSprite(128, "rgba(228,234,255,0.95)", "rgba(136,158,245,0.34)");

  const getGlowSprite = (bId) =>
    bId === "branch-a" ? glowAmber : bId === "branch-b" ? glowCyan : bId === "branch-c" ? glowIndigo : glowBlue;

  let width = 1280;
  let height = 720;
  let theme = initialTheme === "light" ? "light" : "dark";
  let rafId = null;
  let lastTime = performance.now();

  let branchId = splines[initialPos?.branchId] ? initialPos.branchId : "main";
  let s = clamp(initialPos?.s ?? 0, 0, splines[branchId].length);
  let nextBranchId = "branch-a";
  let velocity = 0;
  let bobPhase = 0;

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

  const nodePlacements = NODES.map((node) => {
    const spline = splines[node.branchId];
    const targetS = node.t * spline.length;
    const sp = sampleSplineByS(spline, targetS);
    return { node, s: targetS, sp };
  });

  // 1. Deep panoramic starfield (360° angular coordinates so stars rotate smoothly with yaw!)
  const stars = [];
  const starHues = ["#FFFFFF", "#CFE4FF", "#FFE5CA", "#C9F3FF", "#DCD9FF"];
  for (let i = 0; i < 340; i++) {
    stars.push({
      angle: seeded(i * 3.7 + 1) * Math.PI * 2,
      elev: 0.01 + Math.pow(seeded(i * 7.1 + 2), 1.35) * 0.72,
      size: 0.8 + Math.pow(seeded(i * 11.3 + 3), 2.6) * 2.4,
      twinkleSpeed: 0.8 + seeded(i * 5.9 + 4) * 2.2,
      phase: seeded(i * 13.7 + 5) * Math.PI * 2,
      color: starHues[i % starHues.length],
      flare: i % 26 === 0,
    });
  }

  // 2. 3D floating stardust particles orbiting along the entire road network
  const dust = [];
  for (let i = 0; i < 240; i++) {
    const br = BRANCHES[i % BRANCHES.length];
    const sp = sampleSplineByS(splines[br.id], seeded(i * 2.9 + 11) * splines[br.id].length);
    const lat = (seeded(i * 6.3 + 17) - 0.5) * 44;
    const y = 0.6 + seeded(i * 9.7 + 23) * 14;
    dust.push({
      x: sp.x + sp.rx * lat,
      y,
      z: sp.z + sp.rz * lat,
      baseY: y,
      branchId: br.id,
      size: 1.2 + seeded(i * 4.1 + 31) * 2.2,
      phase: seeded(i * 8.3 + 37) * Math.PI * 2,
      speed: 0.4 + seeded(i * 12.1 + 41) * 0.8,
    });
  }

  // 3. Delicate orbital stream dots racing along each branch curb toward future nodes
  const streamParticles = [];
  for (const br of BRANCHES) {
    const count = br.id === "main" ? 26 : 20;
    for (let i = 0; i < count; i++) {
      streamParticles.push({
        branchId: br.id,
        offset: i / count,
        side: i % 2 === 0 ? -1 : 1,
        speed: br.id === "main" ? 0.055 : 0.068,
        lift: 0.25 + (i % 3) * 0.2,
      });
    }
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

  function angleToScreenX(worldAngle, yaw, focal) {
    let rel = worldAngle - yaw;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.25) return null;
    return width * 0.5 + Math.tan(rel) * focal;
  }

  function drawCosmosBackdrop(pal, horizonY, yaw, focal, nowSec) {
    // Deep cosmic gradient sky
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(0.6, pal.skyMid);
    sky.addColorStop(1, pal.skyHorizon);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizonY + 12);

    // Abyss reflective floor
    const abyss = ctx.createLinearGradient(0, horizonY, 0, height);
    abyss.addColorStop(0, pal.skyHorizon);
    abyss.addColorStop(0.28, pal.abyssMid);
    abyss.addColorStop(1, pal.abyssNear);
    ctx.fillStyle = abyss;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Volumetric parallax nebula clouds
    const drawNebula = (angle, yFrac, rx, ry, color) => {
      const sx = angleToScreenX(angle, yaw, focal);
      if (sx === null) return;
      const sy = horizonY * yFrac;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(1, ry / rx);
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drift = reducedMotion ? 0 : Math.sin(nowSec * 0.08) * 0.04;
    if (pal.isDark) ctx.globalCompositeOperation = "lighter";
    drawNebula(-0.42 + drift, 0.56, width * 0.42, height * 0.24, pal.nebula1);
    drawNebula(0.36 - drift, 0.44, width * 0.36, height * 0.22, pal.nebula2);
    drawNebula(0.05 + drift * 0.5, 0.96, width * 0.46, height * 0.16, pal.nebula3);
    ctx.globalCompositeOperation = "source-over";

    // Twinkling starfield
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const sx = angleToScreenX(st.angle, yaw, focal);
      if (sx === null) continue;
      const sy = horizonY - st.elev * focal * 0.92;
      if (sy < -10 || sy > horizonY + 2) continue;

      const twinkle = reducedMotion ? 0.78 : 0.45 + 0.55 * (Math.sin(nowSec * st.twinkleSpeed + st.phase) * 0.5 + 0.5);
      ctx.globalAlpha = pal.isDark ? twinkle * 0.92 : twinkle * 0.22;
      ctx.fillStyle = pal.isDark ? st.color : pal.starColor;
      ctx.beginPath();
      ctx.arc(sx, sy, st.size * 0.65, 0, Math.PI * 2);
      ctx.fill();

      // Tiny cross flare on brightest hero stars in dark space
      if (st.flare && pal.isDark) {
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 0.7;
        const fl = st.size * 3.8 * twinkle;
        ctx.globalAlpha = twinkle * 0.45;
        ctx.beginPath();
        ctx.moveTo(sx - fl, sy); ctx.lineTo(sx + fl, sy);
        ctx.moveTo(sx, sy - fl); ctx.lineTo(sx, sy + fl);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Monumental ringed horizon planet with atmospheric Fresnel scatter rim
    const pAngle = 0.34;
    const pScreenX = angleToScreenX(pAngle, yaw, focal);
    if (pScreenX !== null) {
      const pR = Math.min(width, height) * 0.21;
      const pY = horizonY - pR * 0.36;

      // Outer atmospheric halo
      if (pal.isDark) ctx.globalCompositeOperation = "lighter";
      const halo = ctx.createRadialGradient(pScreenX, pY, pR * 0.86, pScreenX, pY, pR * 1.65);
      halo.addColorStop(0, pal.planetGlow);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(pScreenX, pY, pR * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";

      // Back half of tilted orbital rings
      ctx.save();
      ctx.translate(pScreenX, pY);
      ctx.rotate(-0.22);
      for (const rm of [1.48, 1.72, 1.98]) {
        ctx.strokeStyle = pal.ringColor;
        ctx.lineWidth = rm === 1.72 ? 2.2 : 0.9;
        ctx.beginPath();
        ctx.ellipse(0, 0, pR * rm, pR * rm * 0.19, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Planet silhouette clipped above horizon mist
      ctx.save();
      ctx.beginPath();
      ctx.arc(pScreenX, pY, pR, 0, Math.PI * 2);
      ctx.clip();
      const bodyGrad = ctx.createRadialGradient(
        pScreenX - pR * 0.45, pY - pR * 0.42, pR * 0.1,
        pScreenX, pY, pR * 1.15
      );
      bodyGrad.addColorStop(0, pal.isDark ? "#13243E" : "#F3F5F8");
      bodyGrad.addColorStop(0.65, pal.planetBody);
      bodyGrad.addColorStop(1, pal.isDark ? "#020408" : "#D6DCE6");
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(pScreenX - pR, pY - pR, pR * 2, pR * 2);
      ctx.restore();

      // Razor-thin crescent atmospheric rim
      ctx.save();
      ctx.strokeStyle = pal.planetRim;
      ctx.lineWidth = pal.isDark ? 2.2 : 1.2;
      ctx.shadowBlur = pal.isDark ? 16 : 0;
      ctx.shadowColor = pal.planetRim;
      ctx.beginPath();
      ctx.arc(pScreenX, pY, pR, Math.PI * 0.98, Math.PI * 1.78);
      ctx.stroke();
      ctx.restore();

      // Front half of tilted orbital rings
      ctx.save();
      ctx.translate(pScreenX, pY);
      ctx.rotate(-0.22);
      for (const rm of [1.48, 1.72, 1.98]) {
        ctx.strokeStyle = pal.ringColor;
        ctx.lineWidth = rm === 1.72 ? 2.2 : 0.9;
        ctx.beginPath();
        ctx.ellipse(0, 0, pR * rm, pR * rm * 0.19, 0, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Horizon atmospheric bloom line
    const hGlow = ctx.createLinearGradient(0, horizonY - 32, 0, horizonY + 46);
    hGlow.addColorStop(0, "rgba(0,0,0,0)");
    hGlow.addColorStop(0.45, pal.horizonGlow);
    hGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, horizonY - 32, width, 78);
  }

  function drawAbyssGrid(pal, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    // Faint orbital coordinate deck suspended below the road (at y = -2.0m for depth floating feel!)
    const deckY = -1.6;
    const step = 16;
    const minX = Math.floor((eyeX - 150) / step) * step;
    const maxX = Math.ceil((eyeX + 150) / step) * step;
    const minZ = Math.floor((eyeZ - 40) / step) * step;
    const maxZ = Math.ceil((eyeZ + 220) / step) * step;

    ctx.strokeStyle = pal.gridLine;
    ctx.lineWidth = 1;

    for (let gx = minX; gx <= maxX; gx += step) {
      let started = false;
      ctx.beginPath();
      for (let gz = minZ; gz <= maxZ; gz += 16) {
        const p = project(gx, deckY, gz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        if (!p) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    for (let gz = minZ; gz <= maxZ; gz += step) {
      let started = false;
      ctx.beginPath();
      for (let gx = minX; gx <= maxX; gx += 16) {
        const p = project(gx, deckY, gz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        if (!p) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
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

        const pAL = project(a.x - a.rx * ROAD_HALF_WIDTH, 0, a.z - a.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pAR = project(a.x + a.rx * ROAD_HALF_WIDTH, 0, a.z + a.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBR = project(b.x + b.rx * ROAD_HALF_WIDTH, 0, b.z + b.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBL = project(b.x - b.rx * ROAD_HALF_WIDTH, 0, b.z - b.rz * ROAD_HALF_WIDTH, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        if (!pAL || !pAR || !pBR || !pBL) continue;

        const pAC = project(a.x, 0.02, a.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
        const pBC = project(b.x, 0.02, b.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);

        quads.push({
          avgZ: (pAL.z + pAR.z + pBR.z + pBL.z) * 0.25,
          branchId: br.id,
          isCurrent,
          isNextChoice,
          dash: Math.floor(a.s / 6.2) % 2 === 0,
          rib: Math.floor(a.s / 4.4) % 2 === 0,
          pAL, pAR, pBR, pBL, pAC, pBC,
        });
      }
    }
    quads.sort((a, b) => b.avgZ - a.avgZ);
    return quads;
  }

  function drawRoadQuads(quads, pal) {
    const bCols = BRANCH_COLORS[theme] || BRANCH_COLORS.dark;

    for (const q of quads) {
      const fog = clamp((q.avgZ - 24) / (FAR_CLIP - 32), 0, 0.94);
      const alpha = 1 - fog;
      if (alpha < 0.04) continue;
      const col = bCols[q.branchId] || bCols.main;
      const active = q.isCurrent || q.isNextChoice;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Suspended glass orbital deck surface
      ctx.beginPath();
      ctx.moveTo(q.pAL.x, q.pAL.y);
      ctx.lineTo(q.pAR.x, q.pAR.y);
      ctx.lineTo(q.pBR.x, q.pBR.y);
      ctx.lineTo(q.pBL.x, q.pBL.y);
      ctx.closePath();
      ctx.fillStyle = active ? pal.roadSurface : pal.roadSurfaceOther;
      ctx.fill();

      // Subtle transverse energy rib across the glass walkway
      if (q.rib) {
        ctx.strokeStyle = active ? `rgba(${col.rgb}, ${pal.isDark ? 0.22 : 0.14})` : pal.roadInnerGrid;
        ctx.lineWidth = q.avgZ < 45 ? 1.1 : 0.7;
        ctx.beginPath();
        ctx.moveTo(q.pAL.x, q.pAL.y);
        ctx.lineTo(q.pAR.x, q.pAR.y);
        ctx.stroke();
      }

      // Luminous Fresnel plasma edge rails
      if (pal.isDark) ctx.globalCompositeOperation = "lighter";
      const railAlpha = active ? (pal.isDark ? 0.85 : 0.78) : (pal.isDark ? 0.34 : 0.35);
      ctx.strokeStyle = `rgba(${col.rgb}, ${railAlpha})`;
      ctx.lineWidth = active ? 2.2 : 1.25;
      ctx.beginPath();
      ctx.moveTo(q.pAL.x, q.pAL.y);
      ctx.lineTo(q.pBL.x, q.pBL.y);
      ctx.moveTo(q.pAR.x, q.pAR.y);
      ctx.lineTo(q.pBR.x, q.pBR.y);
      ctx.stroke();

      // Softer outer glow ribbon along close active rails
      if (pal.isDark && active && q.avgZ < 95) {
        ctx.strokeStyle = `rgba(${col.rgb}, 0.26)`;
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(q.pAL.x, q.pAL.y);
        ctx.lineTo(q.pBL.x, q.pBL.y);
        ctx.moveTo(q.pAR.x, q.pAR.y);
        ctx.lineTo(q.pBR.x, q.pBR.y);
        ctx.stroke();
      }

      // Luminous center dashed pulse guide
      if (q.dash && q.pAC && q.pBC) {
        ctx.strokeStyle = `rgba(${col.rgb}, ${active ? 0.52 : 0.22})`;
        ctx.lineWidth = active ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(q.pAC.x, q.pAC.y);
        ctx.lineTo(q.pBC.x, q.pBC.y);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function drawStreamAndDust(pal, nowSec, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const bCols = BRANCH_COLORS[theme] || BRANCH_COLORS.dark;

    // 1. Racing energy pulses along the curved rails
    if (pal.isDark) ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < streamParticles.length; i++) {
      const spObj = streamParticles[i];
      const spline = splines[spObj.branchId];
      const u = reducedMotion ? spObj.offset : (spObj.offset + nowSec * spObj.speed) % 1;
      const sp = sampleSplineByS(spline, u * spline.length);
      const wx = sp.x + sp.rx * (ROAD_HALF_WIDTH + 0.08) * spObj.side;
      const wz = sp.z + sp.rz * (ROAD_HALF_WIDTH + 0.08) * spObj.side;
      const p = project(wx, spObj.lift, wz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
      if (!p || p.z > 165) continue;
      const sz = clamp(24 * (14 / p.z), 8, 38);
      ctx.globalAlpha = clamp((1 - p.z / 165) * (pal.isDark ? 0.85 : 0.38), 0, 0.9);
      if (pal.isDark) {
        ctx.drawImage(getGlowSprite(spObj.branchId), p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
      } else {
        ctx.fillStyle = (bCols[spObj.branchId] || bCols.main).hex;
        ctx.beginPath();
        ctx.arc(p.x, p.y, clamp(sz * 0.14, 1.5, 4), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Ambient floating stardust motes around the walkway (soft warp elongation when moving!)
    const speedStretch = clamp(Math.abs(velocity) * 0.32, 0, 7);
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      const floatY = reducedMotion ? d.baseY : d.baseY + Math.sin(nowSec * d.speed + d.phase) * 0.55;
      const p = project(d.x, floatY, d.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
      if (!p || p.z > 130) continue;
      const alpha = clamp((1 - p.z / 130) * (pal.isDark ? 0.65 : 0.25), 0, 0.72);
      const sz = clamp(d.size * (24 / p.z), 1, 5.5);
      ctx.globalAlpha = alpha;
      if (pal.isDark) {
        const gs = sz * 4.5;
        ctx.drawImage(getGlowSprite(d.branchId), p.x - gs * 0.5, p.y - gs * 0.5, gs, gs);
        if (speedStretch > 1.2) {
          ctx.strokeStyle = (bCols[d.branchId] || bCols.main).hex;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + (p.x - width * 0.5) * speedStretch * 0.014, p.y + (p.y - horizonY) * speedStretch * 0.014);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = (bCols[d.branchId] || bCols.main).hex;
        ctx.fillRect(p.x - sz * 0.4, p.y - sz * 0.4, sz * 0.8, sz * 0.8);
      }
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function drawCornerOptics(x, y, w, h, len, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
    ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
    ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
    ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
    ctx.stroke();
  }

  function drawMilestonePortal(item, pal, progress, nowSec, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const { node, sp } = item;
    const isVisited = Boolean(progress.visitedNodes?.[node.id]);
    const isLearned = Boolean(progress.learnedNodes?.[node.id]);
    const isHovered = hoveredNodeId === node.id;
    const bCols = BRANCH_COLORS[theme] || BRANCH_COLORS.dark;
    const col = bCols[node.branchId] || bCols.main;
    const activeHex = isLearned || node.isFork ? pal.accent : col.hex;
    const activeRgb = isLearned || node.isFork ? pal.accentRgb : col.rgb;

    // 1. Floating luminous light portal arch spanning the orbital bridge
    const span = ROAD_HALF_WIDTH + 0.45;
    const archH = node.isFork ? 5.6 : 5.0;
    const gL0 = project(sp.x - sp.rx * span, 0, sp.z - sp.rz * span, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const gL1 = project(sp.x - sp.rx * span, archH, sp.z - sp.rz * span, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const gR0 = project(sp.x + sp.rx * span, 0, sp.z + sp.rz * span, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const gR1 = project(sp.x + sp.rx * span, archH, sp.z + sp.rz * span, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);

    if (gL0 && gL1 && gR0 && gR1) {
      const dist = (gL0.z + gR0.z) * 0.5;
      const fog = clamp((dist - 26) / (FAR_CLIP - 34), 0, 0.92);
      ctx.save();
      ctx.globalAlpha = 1 - fog;

      // Soft pool of reflected light across bridge deck
      if (pal.isDark) ctx.globalCompositeOperation = "lighter";
      const midX = (gL0.x + gR0.x) * 0.5;
      const midY = (gL0.y + gR0.y) * 0.5;
      const poolW = Math.max(14, Math.abs(gR0.x - gL0.x) * 0.65);
      const pool = ctx.createRadialGradient(midX, midY, 2, midX, midY, poolW);
      pool.addColorStop(0, `rgba(${activeRgb}, ${pal.isDark ? 0.24 : 0.10})`);
      pool.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.ellipse(midX, midY, poolW, Math.max(6, poolW * 0.14), 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing outer bloom beam
      if (pal.isDark) {
        ctx.strokeStyle = `rgba(${activeRgb}, ${isHovered || isLearned || node.isFork ? 0.42 : 0.22})`;
        ctx.lineWidth = clamp(12 * (28 / dist), 3, 14);
        ctx.beginPath();
        ctx.moveTo(gL0.x, gL0.y); ctx.lineTo(gL1.x, gL1.y);
        ctx.lineTo(gR1.x, gR1.y); ctx.lineTo(gR0.x, gR0.y);
        ctx.stroke();
      }

      // Crisp inner hairline optical gate
      ctx.strokeStyle = activeHex;
      ctx.lineWidth = isHovered || isLearned || node.isFork ? 2.1 : 1.3;
      ctx.beginPath();
      ctx.moveTo(gL0.x, gL0.y); ctx.lineTo(gL1.x, gL1.y);
      ctx.lineTo(gR1.x, gR1.y); ctx.lineTo(gR0.x, gR0.y);
      ctx.stroke();

      // Fork singularity halo floating at M7 apex
      if (node.isFork && pal.isDark) {
        const apexX = (gL1.x + gR1.x) * 0.5;
        const apexY = (gL1.y + gR1.y) * 0.5;
        const pulse = reducedMotion ? 1 : 0.92 + Math.sin(nowSec * 2.1) * 0.08;
        const gs = clamp(140 * (32 / dist) * pulse, 28, 190);
        ctx.drawImage(glowAmber, apexX - gs * 0.5, apexY - gs * 0.5, gs, gs);
      }

      ctx.restore();
    }

    // 2. Floating crystalline holographic glass plaque beside portal
    const side = node.side || 1;
    const offset = ROAD_HALF_WIDTH + 2.0;
    const floatBob = reducedMotion ? 0 : Math.sin(nowSec * 1.15 + node.t * 12) * 0.12;
    const bx = sp.x + sp.rx * offset * side;
    const bz = sp.z + sp.rz * offset * side;
    const halfW = node.isFork ? 2.15 : 1.9;
    const steleH = node.isFork ? 4.95 : 4.2;
    const baseLift = 0.85 + floatBob;

    const pBL = project(bx - sp.rx * halfW, baseLift, bz - sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pBR = project(bx + sp.rx * halfW, baseLift, bz + sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pTR = project(bx + sp.rx * halfW, baseLift + steleH, bz + sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pTL = project(bx - sp.rx * halfW, baseLift + steleH, bz - sp.rz * halfW, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const pFoot = project(bx, 0, bz, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);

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

    // Ground energy tether + halo disc under floating monolith
    if (pFoot) {
      if (pal.isDark) {
        ctx.globalCompositeOperation = "lighter";
        const gs = clamp(cardW * 0.95, 16, 120);
        ctx.globalAlpha = alpha * 0.45;
        ctx.drawImage(isLearned || node.isFork ? glowAmber : getGlowSprite(node.branchId), pFoot.x - gs * 0.5, pFoot.y - gs * 0.16, gs, gs * 0.32);
        ctx.globalAlpha = alpha;
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.strokeStyle = `rgba(${activeRgb}, 0.42)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pFoot.x, pFoot.y);
      ctx.lineTo(centerX, maxY);
      ctx.stroke();
    }

    // Translucent frosted glass panel
    ctx.fillStyle = pal.glassFill;
    ctx.fillRect(minX, minY, cardW, cardH);

    // Subtle specular glass highlight gradient from top edge
    const sheen = ctx.createLinearGradient(minX, minY, minX, minY + cardH * 0.55);
    sheen.addColorStop(0, pal.glassInnerTop);
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(minX, minY, cardW, cardH * 0.55);

    // Outer luminous border
    ctx.strokeStyle = isHovered || isLearned || node.isFork ? activeHex : `rgba(${activeRgb}, 0.52)`;
    ctx.lineWidth = isHovered ? 2 : 1.1;
    ctx.strokeRect(minX, minY, cardW, cardH);

    // Top optical indicator bar
    const beaconH = Math.max(2.5, cardH * 0.065);
    ctx.fillStyle = isLearned || node.isFork ? pal.accent : isVisited ? col.hex : pal.muted;
    ctx.fillRect(minX, minY, cardW, beaconH);

    // Corner optics reticles
    if (cardW > 42) {
      drawCornerOptics(
        minX - 5, minY - 5, cardW + 10, cardH + 10,
        Math.min(11, cardW * 0.14),
        isHovered || isLearned || node.isFork ? activeHex : `rgba(${activeRgb}, 0.72)`
      );
    }

    // Razor-sharp Retina Typography inside glass monolith
    if (cardW > 34 && dist < 135) {
      const codeSize = clamp(cardW * 0.23, 9, 25);
      ctx.fillStyle = isLearned || node.isFork ? pal.accent : pal.isDark ? col.hex : pal.ink;
      ctx.font = `600 ${codeSize.toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.code, centerX, minY + cardH * 0.34);

      if (cardW > 70) {
        const titleSize = clamp(cardW * 0.10, 9, 13.5);
        ctx.fillStyle = pal.ink;
        ctx.font = `500 ${titleSize.toFixed(1)}px "Inter", "PingFang SC", sans-serif`;
        ctx.fillText(node.title, centerX, minY + cardH * 0.58, cardW - 14);

        const statusText = isLearned
          ? "已学完 ✓"
          : isVisited
          ? "已经过"
          : node.isFork
          ? "分叉奇点"
          : "点击查看";
        ctx.fillStyle = isLearned || node.isFork ? pal.accent : pal.muted;
        ctx.font = `400 ${clamp(cardW * 0.08, 8.5, 10.5).toFixed(1)}px "JetBrains Mono", monospace`;
        ctx.fillText(statusText, centerX, minY + cardH * 0.79);
      }
    }

    if (dist < 115 && cardW > 18) {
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

  function drawForkSignpost(item, pal, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY) {
    const p0 = project(item.x, 0, item.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    const p = project(item.x, item.y, item.z, eyeX, eyeY, eyeZ, fx, fz, rx, rz, focal, horizonY);
    if (!p || p.z > 140 || p.z < 2) return;

    const bCols = BRANCH_COLORS[theme] || BRANCH_COLORS.dark;
    const col = bCols[item.br.id] || bCols.main;
    const isActive = nextBranchId === item.br.id && branchId === "main";
    const fog = clamp((p.z - 42) / 98, 0, 0.9);

    ctx.save();
    ctx.globalAlpha = 1 - fog;

    if (p0) {
      ctx.strokeStyle = `rgba(${col.rgb}, ${isActive ? 0.85 : 0.4})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    const fontSize = clamp(12 * (26 / p.z), 9.5, 14);
    ctx.font = `500 ${fontSize.toFixed(1)}px "Inter", "PingFang SC", sans-serif`;
    const tw = ctx.measureText(item.text).width + 20;
    const th = fontSize + 12;

    if (pal.isDark && isActive) {
      ctx.shadowBlur = 16;
      ctx.shadowColor = col.hex;
    }

    ctx.fillStyle = isActive ? col.hex : pal.glassFill;
    ctx.strokeStyle = col.hex;
    ctx.lineWidth = isActive ? 1.8 : 1.1;
    ctx.fillRect(p.x - tw * 0.5, p.y - th * 0.5, tw, th);
    ctx.strokeRect(p.x - tw * 0.5, p.y - th * 0.5, tw, th);
    ctx.shadowBlur = 0;

    ctx.fillStyle = isActive ? "#08101A" : pal.ink;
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
      bobPhase += Math.abs(velocity) * dt * 0.4;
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

    const pal = PALETTES[theme] || PALETTES.dark;
    const totalYaw = camYaw + lookOffsetYaw;
    const fx = Math.sin(totalYaw);
    const fz = Math.cos(totalYaw);
    const rx = Math.cos(totalYaw);
    const rz = -Math.sin(totalYaw);
    const bob = !reducedMotion ? Math.sin(bobPhase) * 0.04 * clamp(Math.abs(velocity) / 18, 0, 1) : 0;
    const eyeY = CAMERA_HEIGHT + bob;
    const focal = Math.min(width, height * 1.35) * 0.86;
    const horizonY = height * 0.51;

    drawCosmosBackdrop(pal, horizonY, totalYaw, focal, nowSec);
    drawAbyssGrid(pal, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);

    const quads = collectRoadQuads(camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);
    drawRoadQuads(quads, pal);

    drawStreamAndDust(pal, nowSec, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);

    // Unified depth-sorted Painter's queue for portals & fork signposts
    const renderList = [];
    for (const item of nodePlacements) {
      const dist = (item.sp.x - camX) * fx + (item.sp.z - camZ) * fz;
      if (dist > -1 && dist < FAR_CLIP) {
        renderList.push({ dist, type: "portal", data: item });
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
      if (obj.type === "portal") {
        drawMilestonePortal(obj.data, pal, progress, nowSec, camX, eyeY, camZ, fx, fz, rx, rz, focal, horizonY);
      } else {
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
    theme = nextTheme === "light" ? "light" : "dark";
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
