/**
 * =========================================================================
 * 第一视角 3D 真实深空激光与粒子穿梭引擎（纯 Canvas 2D，零外部依赖）
 * =========================================================================
 * 设计理念：摒弃卡通星球、蓝紫星云与粗线条动画感，回归 65mm 胶片级物理深空：
 * - 真空纯黑背景（#000000 → #030305）+ 极克制的去饱和银河尘埃带
 * - 真实黑体色温点星（亚像素至 1px 锐利光点，幂律亮度分布）
 * - 持续掠过镜头的物理激光束（白热纤细核心 + 光学色散微晕）与景深散景粒子流
 * - 预烘培 65mm 单色微胶片颗粒叠加 + 暗角，彻底消除廉价数码动画感
 * - 精密天文/莱卡光学瞄准十字准星 + 极简黑曜石数据牌（无厚边框、无卡通旋转环）
 */

import {
  BRANCHES,
  NODES,
  FORK_Z,
  buildBranchSplines,
  sampleSplineByS,
  getBranchById,
  getNodeById,
} from "./roadmap-data.js?v=8";

const NEAR_CLIP = 0.9;
const FAR_CLIP = 340;

const BRANCH_COLORS = {
  dark: {
    main: { core: "#F5FAFF", rgb: "220, 236, 255", hex: "#DCEEFF" },
    "branch-a": { core: "#FFF0E6", rgb: "255, 130, 72", hex: "#FF8248" }, // tungsten amber laser
    "branch-b": { core: "#EBFCFF", rgb: "110, 224, 245", hex: "#6EE0F5" }, // cyan-white laser
    "branch-c": { core: "#EEF1FF", rgb: "168, 182, 255", hex: "#A8B6FF" }, // silver-indigo laser
  },
  light: {
    main: { core: "#15171A", rgb: "30, 34, 40", hex: "#1E2228" },
    "branch-a": { core: "#B84722", rgb: "184, 71, 34", hex: "#B84722" },
    "branch-b": { core: "#1E6F72", rgb: "30, 111, 114", hex: "#1E6F72" },
    "branch-c": { core: "#445494", rgb: "68, 84, 148", hex: "#445494" },
  },
};

const PALETTES = {
  dark: {
    isDark: true,
    voidColor: "#000000",
    voidDeep: "#030305",
    plateFill: "rgba(4, 4, 6, 0.90)",
    plateBorder: "rgba(255, 255, 255, 0.22)",
    plateHairline: "rgba(255, 255, 255, 0.12)",
    ink: "#F4F5F7",
    muted: "rgba(218, 222, 228, 0.56)",
    accent: "#FF8248",
    accentRgb: "255, 130, 72",
  },
  light: {
    isDark: false,
    voidColor: "#F6F6F5",
    voidDeep: "#ECECE9",
    plateFill: "rgba(252, 252, 250, 0.94)",
    plateBorder: "rgba(24, 26, 30, 0.26)",
    plateHairline: "rgba(24, 26, 30, 0.14)",
    ink: "#16181B",
    muted: "rgba(68, 72, 78, 0.62)",
    accent: "#C84B24",
    accentRgb: "200, 75, 36",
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

/**
 * 预生成 65mm 胶片级细腻单色颗粒贴图
 */
function makeGrainPattern(ctx) {
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 160;
  const g = c.getContext("2d");
  const img = g.createImageData(160, 160);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return ctx.createPattern(c, "repeat");
}

function makeGlowSprite(size, inner, mid, outer) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  const r = size * 0.5;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.14, mid);
  grad.addColorStop(0.45, outer);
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
  const grainPattern = makeGrainPattern(ctx);

  // Tight, realistic optical star/laser scatter sprites (white-hot center, whisper halo)
  const glowWhite = makeGlowSprite(96, "rgba(255,255,255,1)", "rgba(220,234,255,0.42)", "rgba(180,206,240,0.06)");
  const glowAmber = makeGlowSprite(96, "rgba(255,250,244,1)", "rgba(255,148,88,0.42)", "rgba(255,108,48,0.06)");
  const glowCyan = makeGlowSprite(96, "rgba(248,255,255,1)", "rgba(116,226,246,0.42)", "rgba(68,188,220,0.06)");
  const glowIndigo = makeGlowSprite(96, "rgba(250,252,255,1)", "rgba(176,188,255,0.4)", "rgba(128,144,235,0.06)");
  const getGlow = (bId) =>
    bId === "branch-a" ? glowAmber : bId === "branch-b" ? glowCyan : bId === "branch-c" ? glowIndigo : glowWhite;

  let width = 1280;
  let height = 720;
  let theme = initialTheme === "light" ? "light" : "dark";
  let rafId = null;
  let lastTime = performance.now();

  let branchId = splines[initialPos?.branchId] ? initialPos.branchId : "main";
  let s = clamp(initialPos?.s ?? 0, 0, splines[branchId].length);
  let nextBranchId = "branch-a";
  let velocity = 0;
  let ambientDrift = 0;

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
  let camPitch = Math.asin(clamp(startSample.ty || 0, -0.7, 0.7));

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

  // 1. Real Astronomical Blackbody Pinpoint Starfield (1050 ultra-fine stars, realistic brightness power-law)
  const blackbodyColors = ["#FFFFFF", "#F2F5FF", "#DCE8FF", "#FFF6E6", "#FFE8CC", "#E6ECF5"];
  const stars = [];
  for (let i = 0; i < 1050; i++) {
    const bMag = Math.pow(seeded(i * 5.3 + 2), 4.2); // 90% dim pinpoint dust, rare bright stars
    stars.push({
      dx: (seeded(i * 3.1 + 1) - 0.5) * 2,
      dy: (seeded(i * 7.7 + 3) - 0.5) * 2,
      dz: seeded(i * 11.3 + 5) * 1.4 - 0.2,
      mag: bMag,
      px: bMag > 0.72 ? 1.5 : bMag > 0.35 ? 1.15 : 0.75,
      color: blackbodyColors[Math.floor(seeded(i * 17.1) * blackbodyColors.length)],
      phase: seeded(i * 9.7) * Math.PI * 2,
      flare: bMag > 0.91,
    });
  }

  // 2. Desaturated Photographic Milky Way Dust Band (diagonal subtle soot/ivory micro-dust)
  const milkyDust = [];
  for (let i = 0; i < 620; i++) {
    const u = (seeded(i * 2.7 + 13) - 0.5) * 2.8;
    const spread = (seeded(i * 6.9 + 19) + seeded(i * 4.3 + 29) - 1.0) * 0.26;
    const tilt = 0.48;
    const dx = Math.sin(u) * 0.96;
    const dy = Math.sin(u) * tilt + spread;
    const dz = Math.cos(u) * 0.96;
    milkyDust.push({
      dx,
      dy,
      dz,
      alpha: (1 - Math.abs(spread) / 0.28) * (0.04 + seeded(i * 8.3) * 0.14),
      warm: seeded(i * 15.1) > 0.58,
      r: 0.7 + seeded(i * 3.9) * 1.1,
    });
  }

  // 3. Ambient Passing Optical Particles (3D wrapping box, ALWAYS gently streaming past the lens!)
  const PART_X = 92;
  const PART_Y = 58;
  const PART_Z = 140;
  const particles = [];
  for (let i = 0; i < 320; i++) {
    const isNearAccent = i % 7 === 0;
    particles.push({
      ox: (seeded(i * 3.3 + 7) - 0.5) * PART_X,
      oy: (seeded(i * 6.1 + 11) - 0.5) * PART_Y,
      oz: (seeded(i * 9.9 + 17) - 0.5) * PART_Z,
      speed: 5 + seeded(i * 4.7 + 23) * 16,
      size: isNearAccent ? 2.0 + seeded(i * 2.1) * 1.8 : 0.75 + seeded(i * 7.3) * 1.2,
      alpha: 0.34 + seeded(i * 5.9) * 0.62,
      tint: i % 13 === 0 ? "amber" : i % 9 === 0 ? "cyan" : "white",
    });
  }

  // 4. Physical Passing Laser Beams (collimated razor-sharp light shafts zipping around camera corridor!)
  const lasers = [];
  for (let i = 0; i < 34; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const rad = 4.2 + seeded(i * 4.9 + 31) * 28;
    const ang = seeded(i * 8.7 + 41) * Math.PI * 2;
    lasers.push({
      ox: Math.cos(ang) * rad * side,
      oy: Math.sin(ang) * rad * 0.68,
      oz: seeded(i * 12.3 + 53) * 180,
      length: 16 + seeded(i * 3.7 + 61) * 34,
      speed: 48 + seeded(i * 5.1 + 71) * 76,
      tint: i % 6 === 0 ? "amber" : i % 4 === 0 ? "cyan" : "white",
      alpha: 0.28 + seeded(i * 6.7 + 83) * 0.52,
      width: 0.7 + seeded(i * 2.9 + 97) * 0.95,
    });
  }

  // 5. Fine photonic pulses traveling smoothly along each real branch laser filament
  const filamentPulses = [];
  for (const br of BRANCHES) {
    const count = br.id === "main" ? 18 : 14;
    for (let i = 0; i < count; i++) {
      filamentPulses.push({
        branchId: br.id,
        uBase: i / count,
        speed: br.id === "main" ? 0.045 : 0.056,
        lenU: br.id === "main" ? 0.022 : 0.03,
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
    if (cz <= 0.12) return null;
    const cx = dx * b.rx + dy * b.ry + dz * b.rz;
    const cy = dx * b.ux + dy * b.uy + dz * b.uz;
    return {
      x: width * 0.5 + (cx / cz) * focal,
      y: height * 0.5 - (cy / cz) * focal,
    };
  }

  function drawTrueVacuumSky(pal, b, focal, nowSec) {
    // True deep space vacuum black (ZERO royal blue wash!)
    ctx.fillStyle = pal.voidColor;
    ctx.fillRect(0, 0, width, height);

    if (pal.isDark) {
      // Barely perceptible desaturated cosmic dust band (Milky Way) — never saturated blue blobs!
      const dustGlow = ctx.createRadialGradient(
        width * 0.48, height * 0.46, 24,
        width * 0.48, height * 0.46, Math.max(width, height) * 0.68
      );
      dustGlow.addColorStop(0, "rgba(38, 36, 35, 0.24)");
      dustGlow.addColorStop(0.45, "rgba(18, 17, 19, 0.16)");
      dustGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = dustGlow;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < milkyDust.length; i++) {
        const md = milkyDust[i];
        const p = projectDir(md.dx, md.dy, md.dz, b, focal);
        if (!p || p.x < -10 || p.x > width + 10 || p.y < -10 || p.y > height + 10) continue;
        ctx.globalAlpha = Math.min(0.28, md.alpha * 1.45);
        ctx.fillStyle = md.warm ? "#D6CBB8" : "#C6CDD6";
        ctx.fillRect(p.x, p.y, md.r, md.r);
      }
      ctx.globalAlpha = 1;
    }

    // Real astronomical pinpoint blackbody stars
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const p = projectDir(st.dx, st.dy, st.dz, b, focal);
      if (!p || p.x < -8 || p.x > width + 8 || p.y < -8 || p.y > height + 8) continue;

      const shimmer = reducedMotion ? 1 : 0.86 + 0.14 * Math.sin(nowSec * 1.6 + st.phase);
      const alpha = pal.isDark
        ? (0.14 + st.mag * 0.86) * shimmer
        : (0.04 + st.mag * 0.22);

      ctx.globalAlpha = alpha;
      ctx.fillStyle = pal.isDark ? st.color : pal.ink;
      ctx.fillRect(p.x, p.y, st.px, st.px);

      // Extremely delicate photographic diffraction spike on only the top ~1% brightest stars
      if (st.flare && pal.isDark) {
        const fl = 4 + st.mag * 6;
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 0.5;
        ctx.globalAlpha = alpha * 0.42;
        ctx.beginPath();
        ctx.moveTo(p.x - fl, p.y); ctx.lineTo(p.x + fl, p.y);
        ctx.moveTo(p.x, p.y - fl); ctx.lineTo(p.x, p.y + fl);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawPassingParticlesAndLasers(pal, b, eyeX, eyeY, eyeZ, focal, flowOffset, speedBoost) {
    if (pal.isDark) ctx.globalCompositeOperation = "lighter";

    const getTint = (tint) => {
      if (!pal.isDark) return tint === "amber" ? "#B84722" : tint === "cyan" ? "#1E6F72" : "#22262C";
      return tint === "amber" ? "#FF9A66" : tint === "cyan" ? "#7FE8FF" : "#FFFFFF";
    };

    const getRgb = (tint) => {
      if (tint === "amber") return "255, 136, 76";
      if (tint === "cyan") return "108, 224, 246";
      return "236, 244, 255";
    };

    // 1. Always-alive passing micro-particles with depth-of-field bokeh & subtle velocity streak
    const streakFactor = clamp(0.18 + speedBoost * 0.08, 0.18, 2.2);
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      // Continuously stream backwards past the camera even while idling!
      const zRel = wrapMod(pt.oz - flowOffset * pt.speed - eyeZ, -PART_Z * 0.5, PART_Z);
      const xRel = wrapMod(pt.ox - eyeX * 0.5, -PART_X * 0.5, PART_X);
      const yRel = wrapMod(pt.oy - eyeY * 0.5, -PART_Y * 0.5, PART_Y);
      const wx = eyeX + xRel;
      const wy = eyeY + yRel;
      const wz = eyeZ + zRel;

      const p = project(wx, wy, wz, eyeX, eyeY, eyeZ, b, focal);
      if (!p || p.x < -30 || p.x > width + 30 || p.y < -30 || p.y > height + 30) continue;

      const depthFade = clamp(1 - p.z / (PART_Z * 0.7), 0, 1);
      const nearFade = clamp((p.z - 1.5) / 5, 0, 1);
      const alpha = pt.alpha * depthFade * nearFade * (pal.isDark ? 0.9 : 0.3);
      if (alpha < 0.03) continue;

      // Short physical motion streak along forward axis
      const pTail = project(
        wx - b.fx * (0.35 + pt.speed * 0.06) * streakFactor,
        wy - b.fy * (0.35 + pt.speed * 0.06) * streakFactor,
        wz - b.fz * (0.35 + pt.speed * 0.06) * streakFactor,
        eyeX, eyeY, eyeZ, b, focal
      );

      if (pTail && !reducedMotion) {
        ctx.strokeStyle = getTint(pt.tint);
        ctx.globalAlpha = alpha * 0.72;
        ctx.lineWidth = clamp(pt.size * (12 / p.z), 0.55, 1.9);
        ctx.beginPath();
        ctx.moveTo(pTail.x, pTail.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }

      // Crisp point head / near-camera soft bokeh halo
      const r = clamp(pt.size * (12 / p.z), 0.55, 3.2);
      ctx.globalAlpha = alpha;
      if (pal.isDark && p.z < 18) {
        const gs = r * 5.2;
        const spr = pt.tint === "amber" ? glowAmber : pt.tint === "cyan" ? glowCyan : glowWhite;
        ctx.drawImage(spr, p.x - gs * 0.5, p.y - gs * 0.5, gs, gs);
      } else {
        ctx.fillStyle = getTint(pt.tint);
        ctx.fillRect(p.x - r * 0.5, p.y - r * 0.5, r, r);
      }
    }

    // 2. Physical Collimated Laser Beams zipping silently past the camera corridor
    for (let i = 0; i < lasers.length; i++) {
      const lz = lasers[i];
      const zHead = wrapMod(lz.oz - flowOffset * lz.speed - eyeZ, -30, 210);
      const wx = eyeX + lz.ox;
      const wy = eyeY + lz.oy;
      const wz1 = eyeZ + zHead;
      const wz2 = wz1 + lz.length * (1 + speedBoost * 0.045);

      const p1 = project(wx, wy, wz1, eyeX, eyeY, eyeZ, b, focal);
      const p2 = project(wx, wy, wz2, eyeX, eyeY, eyeZ, b, focal);
      if (!p1 || !p2) continue;

      const avgZ = (p1.z + p2.z) * 0.5;
      const fade = clamp(1 - avgZ / 185, 0, 1) * clamp((p1.z - 1.2) / 5, 0, 1);
      const alpha = lz.alpha * fade * (pal.isDark ? 1 : 0.24);
      if (alpha < 0.03) continue;

      const rgb = getRgb(lz.tint);
      // Tapered optical laser gradient: bright crisp head → fading tail
      const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
      grad.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.28, `rgba(${rgb}, ${(alpha * 0.55).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);

      // Subtle optical scatter halo
      if (pal.isDark) {
        ctx.strokeStyle = grad;
        ctx.lineWidth = lz.width * 3.8;
        ctx.globalAlpha = 0.26;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // Razor-sharp white-hot laser core
      ctx.globalAlpha = 1;
      ctx.strokeStyle = grad;
      ctx.lineWidth = lz.width;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.lineCap = "butt";
    ctx.lineJoin = "miter";
  }

  function drawTrajectoryLasers(pal, b, eyeX, eyeY, eyeZ, focal, nowSec) {
    const bCols = BRANCH_COLORS[theme] || BRANCH_COLORS.dark;
    if (pal.isDark) ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const br of BRANCHES) {
      const spline = splines[br.id];
      const arr = spline.samples;
      const col = bCols[br.id] || bCols.main;
      const active = br.id === branchId || (branchId === "main" && br.id === nextBranchId);

      // Build continuous projected screen polyline segments (no butt-cap seams or ribbon artifacts)
      const pts = [];
      for (let i = 0; i < arr.length; i += 2) {
        const a = arr[i];
        const p = project(a.x, a.y, a.z, eyeX, eyeY, eyeZ, b, focal);
        pts.push(p);
      }

      const strokePoly = (widthPx, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = widthPx;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          if (!p) { started = false; continue; }
          if (!started) { ctx.moveTo(p.x, p.y); started = true; }
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      };

      if (pal.isDark) {
        strokePoly(active ? 5.2 : 2.6, `rgba(${col.rgb}, ${active ? 0.14 : 0.06})`);
        strokePoly(active ? 2.2 : 1.3, `rgba(${col.rgb}, ${active ? 0.34 : 0.16})`);
        strokePoly(active ? 0.95 : 0.65, active ? "rgba(255, 255, 255, 0.85)" : `rgba(${col.rgb}, 0.45)`);
      } else {
        strokePoly(active ? 1.5 : 0.9, active ? col.core : `rgba(${col.rgb}, 0.4)`);
      }
    }

    // High-speed photonic pulse streaks racing along the laser tracks
    for (let i = 0; i < filamentPulses.length; i++) {
      const fp = filamentPulses[i];
      const spline = splines[fp.branchId];
      const col = bCols[fp.branchId] || bCols.main;
      const u1 = reducedMotion ? fp.uBase : (fp.uBase + nowSec * fp.speed) % 1;
      const u2 = Math.min(1, u1 + fp.lenU);
      if (u2 <= u1) continue;

      const s1 = sampleSplineByS(spline, u1 * spline.length);
      const s2 = sampleSplineByS(spline, u2 * spline.length);
      const p1 = project(s1.x, s1.y, s1.z, eyeX, eyeY, eyeZ, b, focal);
      const p2 = project(s2.x, s2.y, s2.z, eyeX, eyeY, eyeZ, b, focal);
      if (!p1 || !p2) continue;

      const avgZ = (p1.z + p2.z) * 0.5;
      const alpha = clamp(1 - avgZ / 210, 0, 0.92);
      const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
      grad.addColorStop(0, `rgba(${col.rgb}, 0)`);
      grad.addColorStop(0.7, `rgba(${col.rgb}, ${(alpha * 0.78).toFixed(3)})`);
      grad.addColorStop(1, pal.isDark ? `rgba(255,255,255,${alpha.toFixed(3)})` : col.core);

      ctx.strokeStyle = grad;
      ctx.lineWidth = pal.isDark ? 2.2 : 1.8;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.lineCap = "butt";
    ctx.lineJoin = "miter";
  }

  function drawCornerTicks(x, y, w, h, len, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
    ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
    ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
    ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
    ctx.stroke();
  }

  function drawOpticalBeaconNode(item, pal, progress, nowSec, b, eyeX, eyeY, eyeZ, focal) {
    const { node, sp } = item;
    const isVisited = Boolean(progress.visitedNodes?.[node.id]);
    const isLearned = Boolean(progress.learnedNodes?.[node.id]);
    const isHovered = hoveredNodeId === node.id;
    const bCols = BRANCH_COLORS[theme] || BRANCH_COLORS.dark;
    const col = bCols[node.branchId] || bCols.main;
    const activeHex = isLearned || node.isFork ? pal.accent : col.hex;
    const activeRgb = isLearned || node.isFork ? pal.accentRgb : col.rgb;
    const glowSprite = isLearned || node.isFork ? glowAmber : getGlow(node.branchId);

    const pCore = project(sp.x, sp.y, sp.z, eyeX, eyeY, eyeZ, b, focal);
    if (!pCore) return;
    const dist = pCore.z;
    const fog = clamp((dist - 40) / (FAR_CLIP - 46), 0, 0.92);
    const alpha = 1 - fog;
    if (alpha < 0.04) return;

    const scaleR = clamp((node.isFork ? 2.6 : 1.7) * pCore.scale, 3, 44);

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Real optical diffraction flare + surgical crosshair targeting reticle (NO spinning cartoon ellipses!)
    if (pal.isDark) {
      ctx.globalCompositeOperation = "lighter";
      const pulse = reducedMotion ? 1 : 0.94 + Math.sin(nowSec * 1.9 + node.t * 8) * 0.06;
      const gs = scaleR * (node.isFork ? 4.8 : 3.4) * pulse;
      ctx.drawImage(glowSprite, pCore.x - gs * 0.5, pCore.y - gs * 0.5, gs, gs);

      // Subtle anamorphic horizontal lens flare streak at close-mid range
      const streakW = scaleR * (node.isFork ? 5.2 : 3.0) * pulse;
      const fg = ctx.createLinearGradient(pCore.x - streakW, pCore.y, pCore.x + streakW, pCore.y);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(0.5, `rgba(${activeRgb}, 0.65)`);
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.strokeStyle = fg;
      ctx.lineWidth = node.isFork ? 1.4 : 0.9;
      ctx.beginPath();
      ctx.moveTo(pCore.x - streakW, pCore.y);
      ctx.lineTo(pCore.x + streakW, pCore.y);
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
    }

    // Crisp pinpoint optical core
    ctx.fillStyle = pal.isDark ? "#FFFFFF" : activeHex;
    ctx.beginPath();
    ctx.arc(pCore.x, pCore.y, clamp(scaleR * 0.16, 1.8, 4.6), 0, Math.PI * 2);
    ctx.fill();

    // Precision instrument crosshair ticks (static Leica/NASA feel!)
    const cr = clamp(scaleR * 0.95, 7, 26);
    const gap = Math.max(3, cr * 0.42);
    ctx.strokeStyle = `rgba(${activeRgb}, ${isHovered || isLearned || node.isFork ? 0.9 : 0.45})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(pCore.x - cr, pCore.y); ctx.lineTo(pCore.x - gap, pCore.y);
    ctx.moveTo(pCore.x + gap, pCore.y); ctx.lineTo(pCore.x + cr, pCore.y);
    ctx.moveTo(pCore.x, pCore.y - cr); ctx.lineTo(pCore.x, pCore.y - gap);
    ctx.moveTo(pCore.x, pCore.y + gap); ctx.lineTo(pCore.x, pCore.y + cr);
    ctx.stroke();

    // 2. Ultra-clean Obsidian Instrument Data Plate
    const side = node.side || 1;
    const cardWorldW = node.isFork ? 4.3 : 3.9;
    const cardWorldH = node.isFork ? 3.2 : 2.85;
    const offsetLat = 5.4;
    const px = sp.x + sp.rx * offsetLat * side;
    const py = sp.y + 0.55;
    const pz = sp.z + sp.rz * offsetLat * side;

    const pCard = project(px, py, pz, eyeX, eyeY, eyeZ, b, focal);
    if (pCard && dist < 175) {
      const cardW = cardWorldW * pCard.scale;
      const cardH = cardWorldH * pCard.scale;
      const minX = pCard.x - cardW * 0.5;
      const minY = pCard.y - cardH * 0.5;

      // Crisp 0.8px optical tether ray
      ctx.strokeStyle = `rgba(${activeRgb}, 0.52)`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(pCore.x, pCore.y);
      ctx.lineTo(side > 0 ? minX : minX + cardW, pCard.y);
      ctx.stroke();

      // Matte obsidian glass plate (near opaque so background never muddies text)
      ctx.fillStyle = pal.plateFill;
      ctx.fillRect(minX, minY, cardW, cardH);

      ctx.strokeStyle = isHovered || isLearned || node.isFork ? activeHex : pal.plateBorder;
      ctx.lineWidth = isHovered ? 1.4 : 0.85;
      ctx.strokeRect(minX, minY, cardW, cardH);

      if (cardW > 46) {
        drawCornerTicks(
          minX - 4, minY - 4, cardW + 8, cardH + 8,
          Math.min(8, cardW * 0.12),
          isHovered || isLearned || node.isFork ? activeHex : `rgba(${activeRgb}, 0.65)`
        );
      }

      if (cardW > 38) {
        const padX = Math.max(8, cardW * 0.09);
        const dotR = clamp(cardW * 0.022, 2, 3.6);
        const codeSize = clamp(cardW * 0.145, 9, 17);

        // Minimal telemetry header row: live dot + code + status
        ctx.fillStyle = isLearned || node.isFork ? pal.accent : isVisited ? col.hex : pal.muted;
        ctx.beginPath();
        ctx.arc(minX + padX + dotR, minY + cardH * 0.25, dotR, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = `500 ${codeSize.toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = isLearned || node.isFork ? pal.accent : pal.ink;
        ctx.fillText(node.code, minX + padX + dotR * 2 + 6, minY + cardH * 0.25);

        if (cardW > 82) {
          const statusLabel = isLearned ? "DONE" : isVisited ? "REACHED" : node.isFork ? "SPLIT" : "LOCK";
          ctx.font = `400 ${clamp(cardW * 0.068, 7.5, 9.5).toFixed(1)}px "JetBrains Mono", monospace`;
          ctx.textAlign = "right";
          ctx.fillStyle = isLearned || node.isFork ? pal.accent : pal.muted;
          ctx.fillText(statusLabel, minX + cardW - padX, minY + cardH * 0.25);

          // Thin internal hairline rule
          ctx.strokeStyle = pal.plateHairline;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(minX + padX, minY + cardH * 0.42);
          ctx.lineTo(minX + cardW - padX, minY + cardH * 0.42);
          ctx.stroke();

          // Clean readable title
          ctx.textAlign = "left";
          ctx.fillStyle = pal.ink;
          ctx.font = `500 ${clamp(cardW * 0.095, 9, 13).toFixed(1)}px "Inter", "PingFang SC", sans-serif`;
          ctx.fillText(node.title, minX + padX, minY + cardH * 0.63, cardW - padX * 2);

          // Subtitle / time slot
          ctx.fillStyle = pal.muted;
          ctx.font = `400 ${clamp(cardW * 0.068, 7.5, 9.5).toFixed(1)}px "JetBrains Mono", monospace`;
          ctx.fillText(node.yearSlot, minX + padX, minY + cardH * 0.82, cardW - padX * 2);
        }
      }

      if (dist < 125 && cardW > 18) {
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

    if (dist < 120) {
      const hr = Math.max(12, scaleR * 1.1);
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
    const fog = clamp((p.z - 52) / 112, 0, 0.9);

    ctx.save();
    ctx.globalAlpha = 1 - fog;

    const fontSize = clamp(11 * (28 / p.z), 9, 12.5);
    ctx.font = `500 ${fontSize.toFixed(1)}px "JetBrains Mono", "PingFang SC", monospace`;
    const tw = ctx.measureText(item.text).width + 18;
    const th = fontSize + 10;

    ctx.fillStyle = isActive ? col.hex : pal.plateFill;
    ctx.strokeStyle = isActive ? col.hex : `rgba(${col.rgb}, 0.72)`;
    ctx.lineWidth = isActive ? 1.2 : 0.8;
    ctx.fillRect(p.x - tw * 0.5, p.y - th * 0.5, tw, th);
    ctx.strokeRect(p.x - tw * 0.5, p.y - th * 0.5, tw, th);

    ctx.fillStyle = isActive ? (pal.isDark ? "#050507" : "#FFFFFF") : pal.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(item.text, p.x, p.y + 0.5);
    ctx.restore();
  }

  function drawOpticalPostProcess(pal) {
    if (!pal.isDark) return;
    // Ultra-subtle edge vignette like a real wide-angle cinema lens
    const vig = ctx.createRadialGradient(
      width * 0.5, height * 0.5, Math.min(width, height) * 0.34,
      width * 0.5, height * 0.5, Math.max(width, height) * 0.74
    );
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.52)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    // Subtle 65mm optical film grain overlay
    if (grainPattern) {
      ctx.save();
      ctx.globalAlpha = 0.032;
      ctx.fillStyle = grainPattern;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  function stepSimulation(dt, now) {
    const curSpline = splines[branchId];
    if (!reducedMotion) {
      ambientDrift += dt * (1 + Math.abs(velocity) * 0.16);
    }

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
          camY = (sp.y || 0) - (sp.ty || 0) * 12 + 0.6;
          camZ = sp.z - sp.tz * 12;
          camYaw = Math.atan2(sp.tx, sp.tz);
          camPitch = Math.asin(clamp(sp.ty || 0, -0.7, 0.7));
        } else {
          s = lerp(s, teleport.fadeS, dt * 7);
        }
      } else {
        s = lerp(teleport.fromS, teleport.targetS, ease);
      }
      velocity = lerp(velocity, (1 - p) * 44, clamp(dt * 8, 0, 1));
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

    const desiredCamX = playerPt.x - playerPt.tx * 2.5;
    const desiredCamY = (playerPt.y || 0) - (playerPt.ty || 0) * 2.5 + 0.65;
    const desiredCamZ = playerPt.z - playerPt.tz * 2.5;

    const dxL = lookPt.x - desiredCamX;
    const dyL = (lookPt.y || 0) - desiredCamY;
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
    const speedBoost = Math.abs(velocity);

    drawTrueVacuumSky(pal, basis, focal, nowSec);
    drawPassingParticlesAndLasers(pal, basis, camX, camY, camZ, focal, ambientDrift, speedBoost);
    drawTrajectoryLasers(pal, basis, camX, camY, camZ, focal, nowSec);

    // Unified Painter's queue for optical beacons & fork signposts
    const renderList = [];
    for (const item of nodePlacements) {
      const dist = (item.sp.x - camX) * basis.fx + ((item.sp.y || 0) - camY) * basis.fy + (item.sp.z - camZ) * basis.fz;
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
        drawOpticalBeaconNode(obj.data, pal, progress, nowSec, basis, camX, camY, camZ, focal);
      } else {
        drawForkSignpost(obj.data, pal, basis, camX, camY, camZ, focal);
      }
    }

    drawOpticalPostProcess(pal);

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
    camY = (sp.y || 0) - (sp.ty || 0) * 9 + 0.6;
    camZ = sp.z - sp.tz * 9;
    camYaw = Math.atan2(sp.tx, sp.tz);
    camPitch = Math.asin(clamp(sp.ty || 0, -0.7, 0.7));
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
