/**
 * =========================================================================
 * 第一视角 3D 宇宙星际穿梭引擎（纯 Canvas 2D + 叠加发光，零外部依赖）
 * =========================================================================
 * 无道路、无地面、无地平线！
 * - 真 3D (X, Y, Z) 零重力空间穿梭：航线在三维深空中起伏盘旋，M7 奇点处向三个高度与方向绽放
 * - 540 颗无限循环 3D 视差星海 + 加速/跃迁径向星光拉丝（Warp Streaks）
 * - 游弋的星云光幕 + 远景冰蓝大气星环巨星 + 旋臂星系微光
 * - 纤细发光星流轨迹 + 螺旋伴飞微粒（替代地面道路）
 * - 悬浮轨道信标恒星（旋转星环 + 脉冲核）+ 晶透全息节点牌
 * - 拖拽 360° 俯仰 + 偏航自由环顾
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

const NEAR_CLIP = 1.0;
const FAR_CLIP = 310;

const BRANCH_COLORS = {
  dark: {
    main: { rgb: "162, 206, 255", hex: "#A2CEFF" },
    "branch-a": { rgb: "242, 124, 74", hex: "#F27C4A" }, // Solar amber
    "branch-b": { rgb: "94, 218, 228", hex: "#5EDAE4" }, // Aurora cyan
    "branch-c": { rgb: "144, 166, 248", hex: "#90A6F8" }, // Astral periwinkle
  },
  light: {
    main: { rgb: "44, 54, 68", hex: "#2C3644" },
    "branch-a": { rgb: "200, 82, 42", hex: "#C8522A" },
    "branch-b": { rgb: "40, 128, 124", hex: "#28807C" },
    "branch-c": { rgb: "74, 96, 168", hex: "#4A60A8" },
  },
};

const PALETTES = {
  dark: {
    isDark: true,
    bgTop: "#010308",
    bgMid: "#040916",
    bgBot: "#081224",
    nebulaA: "rgba(44, 98, 186, 0.22)",
    nebulaB: "rgba(96, 62, 168, 0.16)",
    nebulaC: "rgba(218, 98, 58, 0.13)",
    nebulaD: "rgba(56, 158, 178, 0.14)",
    planetBody: "#040812",
    planetRim: "rgba(138, 202, 255, 0.78)",
    planetGlow: "rgba(72, 146, 240, 0.28)",
    ringColor: "rgba(166, 208, 255, 0.22)",
    glassFill: "rgba(6, 13, 25, 0.94)",
    glassTop: "rgba(182, 220, 255, 0.16)",
    ink: "#F3F8FF",
    muted: "rgba(192, 212, 238, 0.68)",
    accent: "#F27C4A",
    accentRgb: "242, 124, 74",
  },
  light: {
    isDark: false,
    bgTop: "#F8F9FB",
    bgMid: "#F0F2F6",
    bgBot: "#E6EBF1",
    nebulaA: "rgba(120, 148, 188, 0.10)",
    nebulaB: "rgba(148, 134, 178, 0.07)",
    nebulaC: "rgba(214, 122, 78, 0.09)",
    nebulaD: "rgba(86, 148, 152, 0.08)",
    planetBody: "#E8ECF1",
    planetRim: "rgba(48, 62, 82, 0.34)",
    planetGlow: "rgba(116, 138, 172, 0.14)",
    ringColor: "rgba(48, 62, 82, 0.15)",
    glassFill: "rgba(255, 255, 255, 0.90)",
    glassTop: "rgba(255, 255, 255, 0.65)",
    ink: "#1E242E",
    muted: "rgba(66, 76, 92, 0.64)",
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

function wrapMod(val, min, span) {
  return ((((val - min) % span) + span) % span) + min;
}

function makeGlowSprite(size, inner, outer) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  const r = size * 0.5;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.2, outer);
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

  const glowBlue = makeGlowSprite(128, "rgba(232,244,255,0.98)", "rgba(104,174,255,0.34)");
  const glowCyan = makeGlowSprite(128, "rgba(224,254,255,0.98)", "rgba(94,218,228,0.35)");
  const glowAmber = makeGlowSprite(128, "rgba(255,240,220,0.98)", "rgba(242,124,74,0.40)");
  const glowIndigo = makeGlowSprite(128, "rgba(234,238,255,0.98)", "rgba(144,166,248,0.34)");
  const getGlow = (bId) =>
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
  let driftPhase = 0;

  const keys = { forward: false, backward: false };
  let autoWalk = false;
  let holdMove = 0;
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let lookOffsetYaw = 0;
  let lookTargetYaw = 0;
  let lookOffsetPitch = 0;
  let lookTargetPitch = 0;
  let pointerHoverX = -999;
  let pointerHoverY = -999;
  let hoveredNodeId = null;

  const startSample = sampleSplineByS(splines[branchId], s);
  let camX = startSample.x - startSample.tx * 9;
  let camY = startSample.y - startSample.ty * 9 + 0.6;
  let camZ = startSample.z - startSample.tz * 9;
  let camYaw = Math.atan2(startSample.tx, startSample.tz);
  let camPitch = Math.asin(clamp(startSample.ty, -0.7, 0.7));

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

  // 1. 540 True 3D Looping Warp Stars surrounding the traveler in ALL directions
  const STAR_SPAN_X = 240;
  const STAR_SPAN_Y = 170;
  const STAR_SPAN_Z = 240;
  const starColors = ["#FFFFFF", "#D4E8FF", "#FFE4C9", "#CCF6FF", "#DDD9FF"];
  const stars3d = [];
  for (let i = 0; i < 540; i++) {
    stars3d.push({
      wx: (seeded(i * 3.1 + 1) - 0.5) * STAR_SPAN_X,
      wy: (seeded(i * 7.3 + 2) - 0.5) * STAR_SPAN_Y,
      wz: (seeded(i * 11.7 + 3) - 0.5) * STAR_SPAN_Z,
      size: 0.9 + Math.pow(seeded(i * 5.9 + 4), 2.3) * 2.4,
      phase: seeded(i * 13.1 + 5) * Math.PI * 2,
      twinkle: 0.7 + seeded(i * 4.7 + 6) * 1.9,
      color: starColors[i % starColors.length],
      hero: i % 38 === 0,
    });
  }

  // 2. Helical braided micro-particles orbiting along each star-stream filament
  const helixParticles = [];
  for (const br of BRANCHES) {
    const count = br.id === "main" ? 72 : 56;
    for (let i = 0; i < count; i++) {
      helixParticles.push({
        branchId: br.id,
        uBase: i / count,
        angleOff: (i / count) * Math.PI * 10,
        radius: 1.45 + (i % 4) * 0.55,
        speed: br.id === "main" ? 0.032 : 0.04,
        size: 1.2 + (i % 3) * 0.65,
        dir: i % 2 === 0 ? 1 : -1,
      });
    }
  }

  // 3. Soft distant spiral galaxy dots off to port side of cosmos
  const galaxyDots = [];
  for (let i = 0; i < 140; i++) {
    const arm = i % 3;
    const dist = Math.pow(seeded(i * 2.3 + 9), 0.75);
    const theta = arm * ((Math.PI * 2) / 3) + dist * 3.8 + (seeded(i * 8.1) - 0.5) * 0.55;
    galaxyDots.push({
      lx: Math.cos(theta) * dist,
      ly: Math.sin(theta) * dist * 0.34,
      size: 0.8 + (1 - dist) * 1.5,
      alpha: (1 - dist * 0.75) * 0.75,
      hue: i % 4 === 0 ? "#FFE2C4" : "#BFE0FF",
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

  function makeBasis(yaw, pitch) {
    const sy = Math.sin(yaw);
    const cy = Math.cos(yaw);
    const sp = Math.sin(pitch);
    const cp = Math.cos(pitch);
    return {
      fx: sy * cp, fy: sp, fz: cy * cp,
      rx: cy, ry: 0, rz: -sy,
      ux: -sy * sp, uy: cp, uz: -cy * sp,
    };
  }

  function project(wx, wy, wz, eyeX, eyeY, eyeZ, b, focal) {
    const dx = wx - eyeX;
    const dy = wy - eyeY;
    const dz = wz - eyeZ;
    const cz = dx * b.fx + dy * b.fy + dz * b.fz;
    if (cz < NEAR_CLIP || cz > FAR_CLIP) return null;
    const cx = dx * b.rx + dy * b.ry + dz * b.rz;
    const cy = dx * b.ux + dy * b.uy + dz * b.uz;
    return {
      x: width * 0.5 + (cx / cz) * focal,
      y: height * 0.5 - (cy / cz) * focal,
      z: cz,
      scale: focal / cz,
    };
  }

  function projectDir(dx, dy, dz, b, focal) {
    const cz = dx * b.fx + dy * b.fy + dz * b.fz;
    if (cz <= 0.1) return null;
    const cx = dx * b.rx + dy * b.ry + dz * b.rz;
    const cy = dx * b.ux + dy * b.uy + dz * b.uz;
    return {
      x: width * 0.5 + (cx / cz) * focal,
      y: height * 0.5 - (cy / cz) * focal,
      cz,
    };
  }

  function drawDeepSpaceBackdrop(pal, b, focal, nowSec) {
    // Rich obsidian-indigo cosmic void gradient (NO flat horizon line!)
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, pal.bgTop);
    bg.addColorStop(0.55, pal.bgMid);
    bg.addColorStop(1, pal.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const drift = reducedMotion ? 0 : Math.sin(nowSec * 0.06) * 0.035;

    // Volumetric drifting nebula clouds anchored in 3D sky directions
    const nebulae = [
      { dx: -0.45 + drift, dy: 0.22, dz: 0.88, r: width * 0.46, color: pal.nebulaA },
      { dx: 0.42 - drift, dy: -0.18, dz: 0.89, r: width * 0.42, color: pal.nebulaB },
      { dx: -0.06, dy: 0.05 + drift * 0.6, dz: 1.0, r: width * 0.36, color: pal.nebulaC },
      { dx: 0.12 + drift * 0.5, dy: 0.36, dz: 0.92, r: width * 0.34, color: pal.nebulaD },
    ];
    if (pal.isDark) ctx.globalCompositeOperation = "lighter";
    for (const n of nebulae) {
      const p = projectDir(n.dx, n.dy, n.dz, b, focal);
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(n.r) || n.r <= 0) continue;
      const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, n.r);
      g.addColorStop(0, n.color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";

    // Distant tilted spiral galaxy off port-bow
    const galDir = projectDir(-0.56, 0.26, 0.78, b, focal);
    if (galDir && Number.isFinite(galDir.x) && Number.isFinite(galDir.y)) {
      const gR = Math.min(width, height) * 0.19;
      ctx.save();
      ctx.translate(galDir.x, galDir.y);
      ctx.rotate(-0.34);
      if (pal.isDark) ctx.globalCompositeOperation = "lighter";
      const outerGal = ctx.createRadialGradient(0, 0, 2, 0, 0, gR * 0.95);
      outerGal.addColorStop(0, pal.isDark ? "rgba(128,176,255,0.22)" : "rgba(60,72,92,0.06)");
      outerGal.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = outerGal;
      ctx.beginPath();
      ctx.ellipse(0, 0, gR * 1.1, gR * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      const core = ctx.createRadialGradient(0, 0, 1, 0, 0, gR * 0.44);
      core.addColorStop(0, pal.isDark ? "rgba(255,238,214,0.72)" : "rgba(60,72,92,0.18)");
      core.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, gR * 0.44, 0, Math.PI * 2);
      ctx.fill();
      for (const gd of galaxyDots) {
        ctx.globalAlpha = pal.isDark ? Math.min(1, gd.alpha * 1.15) : gd.alpha * 0.34;
        ctx.fillStyle = pal.isDark ? gd.hue : pal.ink;
        ctx.fillRect(gd.lx * gR, gd.ly * gR, gd.size * 1.15, gd.size * 1.15);
      }
      ctx.restore();
    }

    // Distant monumental ringed planet floating off starboard bow
    const pDir = projectDir(0.46, 0.14, 0.88, b, focal);
    if (pDir) {
      const pR = Math.min(width, height) * 0.20;
      const pX = pDir.x;
      const pY = pDir.y;

      if (pal.isDark) ctx.globalCompositeOperation = "lighter";
      const halo = ctx.createRadialGradient(pX, pY, pR * 0.86, pX, pY, pR * 1.65);
      halo.addColorStop(0, pal.planetGlow);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(pX, pY, pR * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";

      // Back orbital rings
      ctx.save();
      ctx.translate(pX, pY);
      ctx.rotate(-0.26);
      for (const rm of [1.46, 1.72, 2.0]) {
        ctx.strokeStyle = pal.ringColor;
        ctx.lineWidth = rm === 1.72 ? 2.1 : 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, pR * rm, pR * rm * 0.19, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Planet sphere body
      ctx.save();
      ctx.beginPath();
      ctx.arc(pX, pY, pR, 0, Math.PI * 2);
      ctx.clip();
      const body = ctx.createRadialGradient(pX - pR * 0.45, pY - pR * 0.42, pR * 0.1, pX, pY, pR * 1.2);
      body.addColorStop(0, pal.isDark ? "#132642" : "#F4F6F9");
      body.addColorStop(0.65, pal.planetBody);
      body.addColorStop(1, pal.isDark ? "#010308" : "#D4DBE6");
      ctx.fillStyle = body;
      ctx.fillRect(pX - pR, pY - pR, pR * 2, pR * 2);
      ctx.restore();

      // Glowing Fresnel crescent rim
      ctx.save();
      ctx.strokeStyle = pal.planetRim;
      ctx.lineWidth = pal.isDark ? 2.2 : 1.1;
      if (pal.isDark) {
        ctx.shadowBlur = 16;
        ctx.shadowColor = pal.planetRim;
      }
      ctx.beginPath();
      ctx.arc(pX, pY, pR, Math.PI * 0.94, Math.PI * 1.76);
      ctx.stroke();
      ctx.restore();

      // Front orbital rings
      ctx.save();
      ctx.translate(pX, pY);
      ctx.rotate(-0.26);
      for (const rm of [1.46, 1.72, 2.0]) {
        ctx.strokeStyle = pal.ringColor;
        ctx.lineWidth = rm === 1.72 ? 2.1 : 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, pR * rm, pR * rm * 0.19, 0, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawWarpStarfield(pal, b, eyeX, eyeY, eyeZ, focal, nowSec, streakStrength) {
    if (pal.isDark) ctx.globalCompositeOperation = "lighter";

    for (let i = 0; i < stars3d.length; i++) {
      const st = stars3d[i];
      // Infinite camera-centered wrapping box for genuine 3D parallax in all directions
      const rx = wrapMod(st.wx - eyeX, -STAR_SPAN_X * 0.5, STAR_SPAN_X);
      const ry = wrapMod(st.wy - eyeY, -STAR_SPAN_Y * 0.5, STAR_SPAN_Y);
      const rz = wrapMod(st.wz - eyeZ, -STAR_SPAN_Z * 0.5, STAR_SPAN_Z);
      const wx = eyeX + rx;
      const wy = eyeY + ry;
      const wz = eyeZ + rz;

      const p = project(wx, wy, wz, eyeX, eyeY, eyeZ, b, focal);
      if (!p) continue;
      if (p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20) continue;

      const depthFade = clamp(1 - p.z / 160, 0.08, 1);
      const twinkle = reducedMotion ? 0.85 : 0.52 + 0.48 * (Math.sin(nowSec * st.twinkle + st.phase) * 0.5 + 0.5);
      const alpha = pal.isDark ? depthFade * twinkle * 0.94 : depthFade * twinkle * 0.28;

      if (streakStrength > 0.35 && !reducedMotion) {
        // Project trailing point slightly opposite flight vector for true radial warp streaks
        const pTail = project(
          wx - b.fx * streakStrength,
          wy - b.fy * streakStrength,
          wz - b.fz * streakStrength,
          eyeX, eyeY, eyeZ, b, focal
        );
        if (pTail) {
          ctx.strokeStyle = pal.isDark ? st.color : pal.ink;
          ctx.globalAlpha = alpha * 0.85;
          ctx.lineWidth = clamp(st.size * (32 / p.z), 0.7, 2.4);
          ctx.beginPath();
          ctx.moveTo(pTail.x, pTail.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          continue;
        }
      }

      const rad = clamp(st.size * (28 / p.z), 0.65, 2.8);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pal.isDark ? st.color : pal.ink;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();

      if (st.hero && pal.isDark && p.z < 120) {
        const fl = rad * 4.2 * twinkle;
        ctx.strokeStyle = st.color;
        ctx.globalAlpha = alpha * 0.45;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(p.x - fl, p.y); ctx.lineTo(p.x + fl, p.y);
        ctx.moveTo(p.x, p.y - fl); ctx.lineTo(p.x, p.y + fl);
        ctx.stroke();
      }
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function drawStarStreamFilaments(pal, b, eyeX, eyeY, eyeZ, focal, nowSec) {
    const bCols = BRANCH_COLORS[theme] || BRANCH_COLORS.dark;

    if (pal.isDark) ctx.globalCompositeOperation = "lighter";

    // Connect all branches with gossamer glowing energy threads (NO road deck!)
    for (const br of BRANCHES) {
      const spline = splines[br.id];
      const arr = spline.samples;
      const col = bCols[br.id] || bCols.main;
      const active = br.id === branchId || (branchId === "main" && br.id === nextBranchId);

      // Draw core thread & soft outer bloom thread in depth-faded segments
      for (let i = 0; i < arr.length - 2; i += 2) {
        const a = arr[i];
        const c = arr[Math.min(arr.length - 1, i + 2)];
        const pA = project(a.x, a.y, a.z, eyeX, eyeY, eyeZ, b, focal);
        const pC = project(c.x, c.y, c.z, eyeX, eyeY, eyeZ, b, focal);
        if (!pA || !pC) continue;
        const avgZ = (pA.z + pC.z) * 0.5;
        const fog = clamp((avgZ - 32) / (FAR_CLIP - 38), 0, 0.94);
        const alpha = 1 - fog;
        if (alpha < 0.04) continue;

        // Soft outer luminous halo filament
        if (pal.isDark) {
          ctx.strokeStyle = `rgba(${col.rgb}, ${(active ? 0.34 : 0.14) * alpha})`;
          ctx.lineWidth = clamp((active ? 10 : 5) * (24 / avgZ), 1.6, 13);
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pC.x, pC.y);
          ctx.stroke();
        }

        // Crisp center star-thread
        ctx.strokeStyle = `rgba(${col.rgb}, ${(active ? 0.9 : 0.42) * alpha})`;
        ctx.lineWidth = active ? 1.9 : 1.1;
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pC.x, pC.y);
        ctx.stroke();
      }
    }

    // Helical braided light-motes spiraling smoothly around the constellation threads
    for (let i = 0; i < helixParticles.length; i++) {
      const hp = helixParticles[i];
      const spline = splines[hp.branchId];
      const u = reducedMotion ? hp.uBase : (hp.uBase + nowSec * hp.speed) % 1;
      const sp = sampleSplineByS(spline, u * spline.length);
      const ang = hp.angleOff + (reducedMotion ? 0 : nowSec * 1.1 * hp.dir);
      const wx = sp.x + sp.rx * Math.cos(ang) * hp.radius;
      const wy = sp.y + Math.sin(ang) * hp.radius;
      const wz = sp.z + sp.rz * Math.cos(ang) * hp.radius;
      const p = project(wx, wy, wz, eyeX, eyeY, eyeZ, b, focal);
      if (!p || p.z > 210) continue;

      const alpha = clamp((1 - p.z / 210) * (pal.isDark ? 0.85 : 0.42), 0, 0.9);
      const gs = clamp(hp.size * (120 / p.z), 6, 30);
      ctx.globalAlpha = alpha;
      if (pal.isDark) {
        ctx.drawImage(getGlow(hp.branchId), p.x - gs * 0.5, p.y - gs * 0.5, gs, gs);
      } else {
        ctx.fillStyle = (bCols[hp.branchId] || bCols.main).hex;
        ctx.beginPath();
        ctx.arc(p.x, p.y, clamp(gs * 0.14, 1.2, 3.2), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function drawCornerOptics(x, y, w, h, len, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
    ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
    ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
    ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
    ctx.stroke();
  }

  function drawCelestialNode(item, pal, progress, nowSec, b, eyeX, eyeY, eyeZ, focal) {
    const { node, sp } = item;
    const isVisited = Boolean(progress.visitedNodes?.[node.id]);
    const isLearned = Boolean(progress.learnedNodes?.[node.id]);
    const isHovered = hoveredNodeId === node.id;
    const bCols = BRANCH_COLORS[theme] || BRANCH_COLORS.dark;
    const col = bCols[node.branchId] || bCols.main;
    const activeHex = isLearned || node.isFork ? pal.accent : col.hex;
    const activeRgb = isLearned || node.isFork ? pal.accentRgb : col.rgb;
    const glowSprite = isLearned || node.isFork ? glowAmber : getGlow(node.branchId);

    // 1. Central orbiting star beacon directly on the 3D filament
    const pCore = project(sp.x, sp.y, sp.z, eyeX, eyeY, eyeZ, b, focal);
    if (!pCore) return;
    const dist = pCore.z;
    const fog = clamp((dist - 36) / (FAR_CLIP - 42), 0, 0.92);
    const alpha = 1 - fog;
    if (alpha < 0.04) return;

    const beaconR = clamp((node.isFork ? 3.2 : 2.15) * pCore.scale, 4, 58);

    ctx.save();
    ctx.globalAlpha = alpha;

    // Rotating concentric gimbal orbital rings around the beacon star
    const spinA = reducedMotion ? 0.3 : nowSec * 0.48 + node.t * 5;
    const spinB = reducedMotion ? -0.45 : -nowSec * 0.34 + node.t * 8;
    ctx.save();
    ctx.translate(pCore.x, pCore.y);
    ctx.rotate(spinA);
    ctx.strokeStyle = `rgba(${activeRgb}, ${pal.isDark ? 0.62 : 0.42})`;
    ctx.lineWidth = isHovered || node.isFork ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 0, beaconR * 1.45, beaconR * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(pCore.x, pCore.y);
    ctx.rotate(spinB);
    ctx.strokeStyle = `rgba(${activeRgb}, ${pal.isDark ? 0.38 : 0.25})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(0, 0, beaconR * 1.9, beaconR * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Pulsing star bloom core
    const pulse = reducedMotion ? 1 : 0.9 + Math.sin(nowSec * 2.1 + node.t * 9) * 0.1;
    if (pal.isDark) {
      ctx.globalCompositeOperation = "lighter";
      const gs = beaconR * (node.isFork ? 4.4 : 3.2) * pulse;
      ctx.drawImage(glowSprite, pCore.x - gs * 0.5, pCore.y - gs * 0.5, gs, gs);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.fillStyle = isLearned || node.isFork ? pal.accent : pal.isDark ? "#FFFFFF" : activeHex;
    ctx.beginPath();
    ctx.arc(pCore.x, pCore.y, clamp(beaconR * 0.24, 2.5, 11), 0, Math.PI * 2);
    ctx.fill();

    // 2. Floating holographic optical plaque tethered beside the star beacon
    const side = node.side || 1;
    const floatBob = reducedMotion ? 0 : Math.sin(nowSec * 1.15 + node.t * 11) * 0.16;
    const cardWorldW = node.isFork ? 4.2 : 3.8;
    const cardWorldH = node.isFork ? 4.6 : 4.0;
    const offsetLat = 5.4;
    const px = sp.x + sp.rx * offsetLat * side;
    const py = sp.y + 0.8 + floatBob;
    const pz = sp.z + sp.rz * offsetLat * side;

    const pCard = project(px, py, pz, eyeX, eyeY, eyeZ, b, focal);
    if (pCard && dist < 165) {
      const cardW = cardWorldW * pCard.scale;
      const cardH = cardWorldH * pCard.scale;
      const minX = pCard.x - cardW * 0.5;
      const minY = pCard.y - cardH * 0.5;

      // Hairline optical tether connecting beacon star → holographic plaque
      ctx.strokeStyle = `rgba(${activeRgb}, ${pal.isDark ? 0.55 : 0.4})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(pCore.x, pCore.y);
      ctx.lineTo(side > 0 ? minX : minX + cardW, pCard.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Translucent smoked-glass plaque (high enough opacity so far labels don't bleed through)
      ctx.fillStyle = pal.glassFill;
      ctx.fillRect(minX, minY, cardW, cardH);

      const sheen = ctx.createLinearGradient(minX, minY, minX, minY + cardH * 0.55);
      sheen.addColorStop(0, pal.glassTop);
      sheen.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(minX, minY, cardW, cardH * 0.55);

      ctx.strokeStyle = isHovered || isLearned || node.isFork ? activeHex : `rgba(${activeRgb}, 0.58)`;
      ctx.lineWidth = isHovered ? 2 : 1.1;
      ctx.strokeRect(minX, minY, cardW, cardH);

      const barH = Math.max(2.5, cardH * 0.068);
      ctx.fillStyle = isLearned || node.isFork ? pal.accent : isVisited ? col.hex : pal.muted;
      ctx.fillRect(minX, minY, cardW, barH);

      if (cardW > 42) {
        drawCornerOptics(
          minX - 5, minY - 5, cardW + 10, cardH + 10,
          Math.min(11, cardW * 0.14),
          isHovered || isLearned || node.isFork ? activeHex : `rgba(${activeRgb}, 0.72)`
        );
      }

      if (cardW > 34) {
        const codeSize = clamp(cardW * 0.24, 9, 24);
        ctx.fillStyle = isLearned || node.isFork ? pal.accent : pal.isDark ? col.hex : pal.ink;
        ctx.font = `600 ${codeSize.toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(node.code, pCard.x, minY + cardH * 0.34);

        if (cardW > 70) {
          ctx.fillStyle = pal.ink;
          ctx.font = `500 ${clamp(cardW * 0.10, 9, 13.5).toFixed(1)}px "Inter", "PingFang SC", sans-serif`;
          ctx.fillText(node.title, pCard.x, minY + cardH * 0.58, cardW - 14);

          const statusText = isLearned
            ? "已学完 ✓"
            : isVisited
            ? "已抵达"
            : node.isFork
            ? "跃迁奇点"
            : "点击查看";
          ctx.fillStyle = isLearned || node.isFork ? pal.accent : pal.muted;
          ctx.font = `400 ${clamp(cardW * 0.08, 8.5, 10.5).toFixed(1)}px "JetBrains Mono", monospace`;
          ctx.fillText(statusText, pCard.x, minY + cardH * 0.79);
        }
      }

      if (dist < 120 && cardW > 18) {
        hitboxes.push({
          nodeId: node.id,
          dist,
          x1: minX - 8,
          y1: minY - 8,
          x2: minX + cardW + 8,
          y2: minY + cardH + 8,
        });
      }
    }

    // Core star itself is also clickable!
    if (dist < 120) {
      const hr = Math.max(12, beaconR * 1.1);
      hitboxes.push({
        nodeId: node.id,
        dist,
        x1: pCore.x - hr,
        y1: pCore.y - hr,
        x2: pCore.x + hr,
        y2: pCore.y + hr,
      });
    }

    ctx.restore();
  }

  function drawForkSignpost(item, pal, b, eyeX, eyeY, eyeZ, focal) {
    const p = project(item.x, item.y, item.z, eyeX, eyeY, eyeZ, b, focal);
    if (!p || p.z > 165 || p.z < 2) return;

    const bCols = BRANCH_COLORS[theme] || BRANCH_COLORS.dark;
    const col = bCols[item.br.id] || bCols.main;
    const isActive = nextBranchId === item.br.id && branchId === "main";
    const fog = clamp((p.z - 46) / 118, 0, 0.9);

    ctx.save();
    ctx.globalAlpha = 1 - fog;

    const fontSize = clamp(12 * (28 / p.z), 9.5, 14);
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

    ctx.fillStyle = isActive ? "#06101B" : pal.ink;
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
          camX = sp.x - sp.tx * 12;
          camY = sp.y - sp.ty * 12 + 0.6;
          camZ = sp.z - sp.tz * 12;
          camYaw = Math.atan2(sp.tx, sp.tz);
          camPitch = Math.asin(clamp(sp.ty, -0.7, 0.7));
        } else {
          s = lerp(s, teleport.fadeS, dt * 7);
        }
      } else {
        s = lerp(teleport.fromS, teleport.targetS, ease);
      }
      velocity = lerp(velocity, (1 - p) * 42, clamp(dt * 8, 0, 1));
      if (p >= 1) {
        branchId = teleport.targetBranchId;
        s = teleport.targetS;
        teleport = null;
        velocity = 0;
      }
    } else {
      let moveInput = holdMove;
      if (keys.forward) moveInput = 1;
      if (keys.backward) moveInput = -1;
      if (autoWalk && moveInput === 0) moveInput = 1;

      const maxSpeed = 28;
      velocity = lerp(velocity, moveInput * maxSpeed, clamp(dt * 6.5, 0, 1));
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
      lookTargetYaw = lerp(lookTargetYaw, 0, clamp(dt * 2.2, 0, 1));
      lookTargetPitch = lerp(lookTargetPitch, 0, clamp(dt * 2.2, 0, 1));
    }
    lookOffsetYaw = lerp(lookOffsetYaw, lookTargetYaw, clamp(dt * 8, 0, 1));
    lookOffsetPitch = lerp(lookOffsetPitch, lookTargetPitch, clamp(dt * 8, 0, 1));

    const activeSpline = splines[branchId];
    const playerPt = sampleSplineByS(activeSpline, s);
    const lookPt = sampleSplineByS(activeSpline, Math.min(activeSpline.length, s + 18));

    if (!reducedMotion) driftPhase += dt * 0.7;
    const floatY = reducedMotion ? 0 : Math.sin(driftPhase) * 0.18;

    const desiredCamX = playerPt.x - playerPt.tx * 2.5;
    const desiredCamY = playerPt.y - playerPt.ty * 2.5 + 0.8 + floatY;
    const desiredCamZ = playerPt.z - playerPt.tz * 2.5;

    const dxL = lookPt.x - desiredCamX;
    const dyL = lookPt.y - desiredCamY;
    const dzL = lookPt.z - desiredCamZ;
    const horizL = Math.hypot(dxL, dzL) || 1;
    const desiredYaw = Math.atan2(dxL, dzL);
    const desiredPitch = clamp(Math.atan2(dyL, horizL), -0.65, 0.65);

    const followAlpha = clamp(dt * 6.5, 0, 1);
    camX = lerp(camX, desiredCamX, followAlpha);
    camY = lerp(camY, desiredCamY, followAlpha);
    camZ = lerp(camZ, desiredCamZ, followAlpha);
    camYaw = lerpAngle(camYaw, desiredYaw, followAlpha);
    camPitch = lerp(camPitch, desiredPitch, followAlpha);

    let nearest = null;
    let nearestDist = Infinity;
    for (const item of nodePlacements) {
      if (item.node.branchId === branchId) {
        const ds = Math.abs(s - item.s);
        if (ds < nearestDist) {
          nearestDist = ds;
          nearest = item;
        }
        if (ds < 16 && !teleport) {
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
        nearestNode: nearest && nearestDist < 20 ? nearest.node : null,
        nearFork: branchId === "main" && s >= splines.main.length - 38,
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
    const totalPitch = clamp(camPitch + lookOffsetPitch, -0.78, 0.78);
    const basis = makeBasis(totalYaw, totalPitch);
    const focal = Math.min(width, height * 1.35) * 0.86;
    const streakStrength = clamp(Math.abs(velocity) * 0.24, 0, 14);

    drawDeepSpaceBackdrop(pal, basis, focal, nowSec);
    drawWarpStarfield(pal, basis, camX, camY, camZ, focal, nowSec, streakStrength);
    drawStarStreamFilaments(pal, basis, camX, camY, camZ, focal, nowSec);

    // Unified Painter's queue for constellation nodes & fork signposts
    const renderList = [];
    for (const item of nodePlacements) {
      const dist = (item.sp.x - camX) * basis.fx + (item.sp.y - camY) * basis.fy + (item.sp.z - camZ) * basis.fz;
      if (dist > -2 && dist < FAR_CLIP) {
        renderList.push({ dist, type: "node", data: item });
      }
    }
    const forkLabels = [
      { br: getBranchById("branch-a"), x: -13, y: 6.5, z: FORK_Z + 28, text: "← VLA 进阶" },
      { br: getBranchById("branch-b"), x: -0.5, y: 2.2, z: FORK_Z + 32, text: "↑ 世界模型/WAM" },
      { br: getBranchById("branch-c"), x: 11.2, y: -7.2, z: FORK_Z + 28, text: "经验/新范式 →" },
    ];
    for (const fl of forkLabels) {
      const dist = (fl.x - camX) * basis.fx + (fl.y - camY) * basis.fy + (fl.z - camZ) * basis.fz;
      if (dist > 2 && dist < 165) {
        renderList.push({ dist, type: "signpost", data: fl });
      }
    }
    renderList.sort((a, b) => b.dist - a.dist);

    hitboxes = [];
    hoveredNodeId = null;
    const progress = getProgress();

    for (const obj of renderList) {
      if (obj.type === "node") {
        drawCelestialNode(obj.data, pal, progress, nowSec, basis, camX, camY, camZ, focal);
      } else {
        drawForkSignpost(obj.data, pal, basis, camX, camY, camZ, focal);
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
        lookTargetYaw = clamp(lookTargetYaw - 0.16, -0.85, 0.85);
      }
    } else if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") {
      if (branchId === "main" && s >= splines.main.length - 44) {
        setNextBranch("branch-c");
      } else {
        lookTargetYaw = clamp(lookTargetYaw + 0.16, -0.85, 0.85);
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
    velocity += Math.sign(e.deltaY) * 8.5;
  };

  const onPointerDown = (e) => {
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    pointerHoverX = e.clientX - rect.left;
    pointerHoverY = e.clientY - rect.top;
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.hypot(dx, dy) > 4) dragMoved = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    lookTargetYaw = clamp(lookTargetYaw - dx * 0.005, -1.05, 1.05);
    lookTargetPitch = clamp(lookTargetPitch + dy * 0.004, -0.58, 0.58);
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
    const targetS = Math.max(0, node.t * targetSpline.length - 15);
    if (node.branchId === branchId) {
      teleport = {
        targetBranchId: branchId,
        fromS: s,
        targetS,
        startTime: performance.now(),
        duration: 760,
      };
    } else {
      teleport = {
        targetBranchId: node.branchId,
        fromS: s,
        fadeS: Math.min(splines[branchId].length, s + 10),
        startSOnTarget: Math.max(0, targetS - 14),
        targetS,
        startTime: performance.now(),
        duration: 840,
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
    lookTargetPitch = 0;
    lookOffsetPitch = 0;
    const sp = sampleSplineByS(splines.main, 0);
    camX = sp.x - sp.tx * 9;
    camY = sp.y - sp.ty * 9 + 0.6;
    camZ = sp.z - sp.tz * 9;
    camYaw = Math.atan2(sp.tx, sp.tz);
    camPitch = Math.asin(clamp(sp.ty, -0.7, 0.7));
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
