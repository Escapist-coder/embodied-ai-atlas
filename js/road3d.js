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
  FORK_MENUS,
  BRANCH_PALETTE,
  buildBranchSplines,
  sampleSplineByS,
  getBranchById,
  getNodeById,
  getAncestorBranchIds,
} from "./roadmap-data.js?v=28";

const NEAR_CLIP = 0.9;
const FAR_CLIP = 380;

const BRANCH_COLORS = BRANCH_PALETTE;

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
  const glowEmerald = makeGlowSprite(96, "rgba(244,255,248,1)", "rgba(110,224,174,0.42)", "rgba(56,178,132,0.06)");
  const glowRose = makeGlowSprite(96, "rgba(255,248,252,1)", "rgba(232,184,200,0.42)", "rgba(184,120,148,0.06)");
  const glowGold = makeGlowSprite(96, "rgba(255,253,242,1)", "rgba(255,232,172,0.46)", "rgba(220,180,96,0.08)");
  const getGlow = (bId) => {
    const fam = getBranchById(bId).family;
    if (fam === "vla") return glowAmber;
    if (fam === "wam") return glowCyan;
    if (fam === "rua") return glowIndigo;
    if (fam === "rl") return glowEmerald;
    if (fam === "data") return glowRose;
    if (fam === "converge") return glowGold;
    return glowWhite;
  };

  // Ultra-soft desaturated photographic nebula dust puff sprites (never neon/cartoon)
  const wispMain = makeGlowSprite(128, "rgba(218,214,208,0.16)", "rgba(162,166,174,0.06)", "rgba(92,94,102,0.015)");
  const wispAmber = makeGlowSprite(128, "rgba(244,186,148,0.18)", "rgba(196,118,78,0.07)", "rgba(110,60,38,0.015)");
  const wispCyan = makeGlowSprite(128, "rgba(182,226,234,0.18)", "rgba(96,164,178,0.07)", "rgba(48,92,104,0.015)");
  const wispIndigo = makeGlowSprite(128, "rgba(196,204,238,0.18)", "rgba(118,128,176,0.07)", "rgba(64,70,108,0.015)");
  const wispEmerald = makeGlowSprite(128, "rgba(164,228,198,0.17)", "rgba(86,168,132,0.06)", "rgba(40,92,70,0.015)");
  const wispRose = makeGlowSprite(128, "rgba(232,190,206,0.16)", "rgba(168,116,136,0.06)", "rgba(92,56,72,0.015)");
  const wispGold = makeGlowSprite(128, "rgba(248,236,196,0.20)", "rgba(202,174,104,0.07)", "rgba(112,92,48,0.015)");
  const getWisp = (bId) => {
    const fam = getBranchById(bId).family;
    if (fam === "vla") return wispAmber;
    if (fam === "wam") return wispCyan;
    if (fam === "rua") return wispIndigo;
    if (fam === "rl") return wispEmerald;
    if (fam === "data") return wispRose;
    if (fam === "converge") return wispGold;
    return wispMain;
  };

  let width = 1280;
  let height = 720;
  let theme = initialTheme === "light" ? "light" : "dark";
  let rafId = null;
  let lastTime = performance.now();

  let branchId = splines[initialPos?.branchId] ? initialPos.branchId : "main";
  let s = clamp(initialPos?.s ?? 0, 0, splines[branchId].length);
  let nextBranchId = "vla";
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
  let cruisePauseUntil = 0; // timestamp (ms) while auto-cruise pauses calmly at a station
  let pausedStationIds = new Set(); // tracks stations already dwelt on in current run
  let lastDetentId = null; // tracks gentle manual wheel brake detent per node
  let wheelMomentum = 0; // lets wheel impulses glide naturally before damping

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

  // 5. Stippled Nebula Particle Trail (brings the Homepage point-cloud manifold texture into 3D space!)
  const nebulaWisps = [];
  const trailDots = [];
  const gauss = (seed) => (seeded(seed) + seeded(seed + 19.7) + seeded(seed + 41.3)) / 3 - 0.5;

  for (const br of BRANCHES) {
    const isMain = br.id === "main";
    const isShort = splines[br.id].length < 130;
    // Volumetric soft dust wisps along the curve (scaled for crisp FPS across 14 sub-branches)
    const wispCount = isMain ? 44 : isShort ? 16 : 22;
    for (let i = 0; i < wispCount; i++) {
      const u = i / Math.max(1, wispCount - 1);
      const forkFlare = isMain ? Math.pow(u, 2.2) * 1.6 : 0;
      nebulaWisps.push({
        branchId: br.id,
        u,
        lat: gauss(i * 5.3 + br.id.length * 13) * (3.0 + forkFlare),
        vert: gauss(i * 8.1 + br.id.length * 29) * (1.7 + forkFlare * 0.6),
        radius: 4.5 + seeded(i * 3.7 + br.id.length * 17) * 4.8 + forkFlare,
        phase: seeded(i * 6.7 + br.id.length * 7) * Math.PI * 2,
      });
    }

    // Fine stippled Nature-Will-style point-cloud stream forming the organic trail
    const dotCount = isMain ? 480 : isShort ? 120 : 180;
    for (let i = 0; i < dotCount; i++) {
      const sBase = i * 3.17 + br.id.length * 71 + br.id.charCodeAt(br.id.length - 1) * 13;
      const coreBias = Math.pow(seeded(sBase + 1), 1.6);
      const angle = seeded(sBase + 2) * Math.PI * 2;
      const spread = (isMain ? 2.9 : 2.15) * (0.28 + coreBias * 1.4);
      const lat = Math.cos(angle) * spread * 1.42;
      const vert = Math.sin(angle) * spread * 0.56;
      trailDots.push({
        branchId: br.id,
        uBase: seeded(sBase + 3),
        lat,
        vert,
        speed: (isMain ? 0.011 : 0.014) * (0.65 + seeded(sBase + 4) * 0.9),
        size: seeded(sBase + 5) > 0.86 ? 1.85 : seeded(sBase + 5) > 0.45 ? 1.15 : 0.72,
        alpha: (1 - coreBias * 0.62) * (0.34 + seeded(sBase + 6) * 0.6),
        phase: seeded(sBase + 7) * Math.PI * 2,
        brightCore: coreBias < 0.22 && seeded(sBase + 8) > 0.72,
      });
    }
  }

  // Sparse bright specular photon motes drifting forward to keep unmistakable flow direction
  const filamentPulses = [];
  for (const br of BRANCHES) {
    const count = br.id === "main" ? 18 : 7;
    for (let i = 0; i < count; i++) {
      filamentPulses.push({
        branchId: br.id,
        uBase: i / count,
        speed: br.id === "main" ? 0.044 : 0.056,
        lat: (seeded(i * 7.3 + br.id.length * 11) - 0.5) * 1.5,
        vert: (seeded(i * 4.1 + br.id.length * 19) - 0.5) * 0.65,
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

  function drawNebulaParticleTrail(pal, b, eyeX, eyeY, eyeZ, focal, nowSec) {
    const bCols = BRANCH_COLORS[theme] || BRANCH_COLORS.dark;
    if (pal.isDark) ctx.globalCompositeOperation = "lighter";

    // Pass 1: Soft volumetric desaturated cosmic dust ribbon (NO hard rigid stroke line!)
    for (let i = 0; i < nebulaWisps.length; i++) {
      const nw = nebulaWisps[i];
      const spline = splines[nw.branchId];
      const ancestors = getAncestorBranchIds(branchId);
      const active = nw.branchId === branchId || ancestors.has(nw.branchId) || nw.branchId === nextBranchId;
      const sp = sampleSplineByS(spline, nw.u * spline.length);
      const breathe = reducedMotion ? 0 : Math.sin(nowSec * 0.35 + nw.phase) * 0.45;
      const wx = sp.x + sp.rx * (nw.lat + breathe * 0.6);
      const wy = (sp.y || 0) + nw.vert + breathe * 0.35;
      const wz = sp.z + sp.rz * (nw.lat + breathe * 0.6);
      const p = project(wx, wy, wz, eyeX, eyeY, eyeZ, b, focal);
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;

      const fog = clamp((p.z - 28) / (FAR_CLIP - 34), 0, 0.92);
      const nearFade = clamp((p.z - 2.5) / 8, 0, 1);
      const alpha = (1 - fog) * nearFade * (active ? (pal.isDark ? 0.78 : 0.34) : (pal.isDark ? 0.56 : 0.22));
      if (alpha < 0.02) continue;

      const sz = clamp(nw.radius * p.scale * 2.1, 20, 260);
      ctx.globalAlpha = alpha;
      ctx.drawImage(getWisp(nw.branchId), p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
    }

    // Pass 2: Stippled point-cloud manifold stream (echoing the serene Homepage hero particle sheet!)
    for (let i = 0; i < trailDots.length; i++) {
      const td = trailDots[i];
      const spline = splines[td.branchId];
      const col = bCols[td.branchId] || bCols.main;
      const ancestors = getAncestorBranchIds(branchId);
      const active = td.branchId === branchId || ancestors.has(td.branchId) || td.branchId === nextBranchId;

      const u = reducedMotion ? td.uBase : (td.uBase + nowSec * td.speed) % 1;
      const sp = sampleSplineByS(spline, u * spline.length);
      const wave = reducedMotion ? 0 : Math.sin(u * Math.PI * 6 + nowSec * 0.55 + td.phase) * 0.38;
      // Soft manifold ripple reminiscent of the homepage hero wave
      const sheetRipple = Math.sin(u * 14 + td.lat * 0.7) * 0.32;

      const wx = sp.x + sp.rx * (td.lat + wave);
      const wy = (sp.y || 0) + td.vert + sheetRipple;
      const wz = sp.z + sp.rz * (td.lat + wave);
      const p = project(wx, wy, wz, eyeX, eyeY, eyeZ, b, focal);
      if (!p || p.x < -12 || p.x > width + 12 || p.y < -12 || p.y > height + 12) continue;

      const fog = clamp((p.z - 30) / (FAR_CLIP - 38), 0, 0.94);
      const nearFade = clamp((p.z - 1.8) / 5.5, 0, 1);
      const shimmer = reducedMotion ? 1 : 0.72 + 0.28 * Math.sin(nowSec * 1.4 + td.phase);
      const alpha = (1 - fog) * nearFade * td.alpha * shimmer * (active ? 1.0 : 0.72) * (pal.isDark ? 1 : 0.96);
      if (alpha < 0.03) continue;

      const sz = clamp(td.size * (24 / Math.max(10, p.z)) * (pal.isDark ? 1 : 1.32), 0.75, 3.0);
      ctx.globalAlpha = alpha;
      if (td.brightCore && pal.isDark) {
        const gs = sz * 4.8;
        ctx.drawImage(getGlow(td.branchId), p.x - gs * 0.5, p.y - gs * 0.5, gs, gs);
      } else {
        ctx.fillStyle = td.brightCore && pal.isDark ? "#FFFFFF" : active && pal.isDark && td.branchId === "main" ? "#EDEAE4" : col.hex;
        ctx.fillRect(p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
      }
    }

    // Pass 3: Subtle flowing directional dust-photon motes guiding the eye down the stream
    for (let i = 0; i < filamentPulses.length; i++) {
      const fp = filamentPulses[i];
      const spline = splines[fp.branchId];
      const col = bCols[fp.branchId] || bCols.main;
      const u1 = reducedMotion ? fp.uBase : (fp.uBase + nowSec * fp.speed) % 1;
      const u2 = Math.min(1, u1 + 0.018);
      if (u2 <= u1) continue;

      const s1 = sampleSplineByS(spline, u1 * spline.length);
      const s2 = sampleSplineByS(spline, u2 * spline.length);
      const p1 = project(s1.x + s1.rx * fp.lat, (s1.y || 0) + fp.vert, s1.z + s1.rz * fp.lat, eyeX, eyeY, eyeZ, b, focal);
      const p2 = project(s2.x + s2.rx * fp.lat, (s2.y || 0) + fp.vert, s2.z + s2.rz * fp.lat, eyeX, eyeY, eyeZ, b, focal);
      if (!p1 || !p2) continue;

      const alpha = clamp((1 - p2.z / 210) * 0.65, 0, 0.72);
      const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
      grad.addColorStop(0, `rgba(${col.rgb}, 0)`);
      grad.addColorStop(0.75, `rgba(${col.rgb}, ${(alpha * 0.65).toFixed(3)})`);
      grad.addColorStop(1, pal.isDark ? `rgba(255,255,255,${alpha.toFixed(3)})` : col.core);

      ctx.strokeStyle = grad;
      ctx.lineWidth = pal.isDark ? 1.2 : 1.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.lineCap = "butt";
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
    const fog = clamp((dist - 42) / (FAR_CLIP - 48), 0, 0.92);
    const alpha = 1 - fog;
    if (alpha < 0.04) return;

    const scaleR = clamp((node.isFork ? 2.8 : 1.85) * pCore.scale, 3, 46);

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Real optical diffraction flare + delicate crosshair (always visible as spatial anchor!)
    if (pal.isDark) {
      ctx.globalCompositeOperation = "lighter";
      const pulse = reducedMotion ? 1 : 0.93 + Math.sin(nowSec * 1.9 + node.t * 8) * 0.07;
      const hoverBoost = isHovered ? 1.3 : 1.0;
      const gs = scaleR * (node.isFork ? 5.2 : 3.6) * pulse * hoverBoost;
      ctx.drawImage(glowSprite, pCore.x - gs * 0.5, pCore.y - gs * 0.5, gs, gs);

      const streakW = scaleR * (node.isFork ? 5.6 : 3.2) * pulse * hoverBoost;
      const fg = ctx.createLinearGradient(pCore.x - streakW, pCore.y, pCore.x + streakW, pCore.y);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(0.5, `rgba(${activeRgb}, ${isHovered ? 0.9 : 0.65})`);
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.strokeStyle = fg;
      ctx.lineWidth = node.isFork ? 1.4 : 0.95;
      ctx.beginPath();
      ctx.moveTo(pCore.x - streakW, pCore.y);
      ctx.lineTo(pCore.x + streakW, pCore.y);
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
    }

    // Crisp pinpoint star core
    ctx.fillStyle = pal.isDark ? "#FFFFFF" : activeHex;
    ctx.beginPath();
    ctx.arc(pCore.x, pCore.y, clamp(scaleR * (isHovered ? 0.22 : 0.16), 2, 5.2), 0, Math.PI * 2);
    ctx.fill();

    // Subtle static optical crosshair ticks
    const cr = clamp(scaleR * 0.95, 7, 26);
    const gap = Math.max(3, cr * 0.42);
    ctx.strokeStyle = `rgba(${activeRgb}, ${isHovered || isLearned || node.isFork ? 0.92 : 0.44})`;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(pCore.x - cr, pCore.y); ctx.lineTo(pCore.x - gap, pCore.y);
    ctx.moveTo(pCore.x + gap, pCore.y); ctx.lineTo(pCore.x + cr, pCore.y);
    ctx.moveTo(pCore.x, pCore.y - cr); ctx.lineTo(pCore.x, pCore.y - gap);
    ctx.moveTo(pCore.x, pCore.y + gap); ctx.lineTo(pCore.x, pCore.y + cr);
    ctx.stroke();

    // 2. Unified whole-block spatial zoom-in reveal (ALL lines appear TOGETHER & scale smoothly from small → full!)
    // Feels like physically drifting up to a suspended luminous inscription in deep space.
    const smoothstep = (e0, e1, x) => {
      const t = clamp((x - e0) / (e1 - e0), 0, 1);
      return t * t * (3 - 2 * t);
    };
    // Far (> 105m): invisible pure starlight. Closing in (105m → 22m): smooth simultaneous fade + scale 0.42 → 1.0
    const proximity = 1 - smoothstep(22, 105, dist);
    const reveal = isHovered ? 1 : proximity;
    const textScale = isHovered ? 1.02 : 0.42 + 0.58 * proximity;

    // Beacon star clickable hitbox
    if (dist < 135) {
      const hr = Math.max(16, scaleR * 1.35);
      hitboxes.push({
        nodeId: node.id,
        dist,
        x1: pCore.x - hr,
        y1: pCore.y - hr,
        x2: pCore.x + hr,
        y2: pCore.y + hr,
      });
    }

    if (reveal > 0.025) {
      const side = node.side || 1;
      const floatOff = reducedMotion ? 0 : Math.sin(nowSec * 0.85 + node.t * 10) * 0.1;
      const leaderLen = (16 + 34 * reveal) * clamp(28 / Math.max(14, dist), 0.72, 1.32);
      const liftY = 16 * clamp(28 / Math.max(14, dist), 0.7, 1.25);

      const anchorX = pCore.x + side * leaderLen;
      const rawAnchorY = pCore.y - liftY + floatOff * 16;
      const anchorY = clamp(rawAnchorY, 148, Math.max(180, height - 150));
      const elbowX = pCore.x + side * (leaderLen * 0.38);

      // Delicate optical callout leader (fades simultaneously with the text block)
      ctx.save();
      ctx.globalAlpha = alpha * reveal * (isHovered ? 0.92 : 0.52);
      ctx.strokeStyle = activeHex;
      ctx.lineWidth = isHovered ? 1.15 : 0.8;
      ctx.beginPath();
      ctx.moveTo(pCore.x + side * (gap + 3), pCore.y - 2);
      ctx.lineTo(elbowX, anchorY);
      ctx.lineTo(anchorX, anchorY);
      ctx.stroke();

      ctx.fillStyle = activeHex;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, isHovered ? 2.4 : 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Transform entire text block as ONE cohesive physical object scaling from anchor point!
      const localOriginX = anchorX + side * 12;
      const localOriginY = anchorY;

      ctx.save();
      ctx.translate(localOriginX, localOriginY);
      ctx.scale(textScale, textScale);
      ctx.globalAlpha = alpha * reveal;
      ctx.textAlign = side > 0 ? "left" : "right";
      ctx.textBaseline = "middle";

      // Soft edgeless radial cushion behind whole block (zero visible rectangle)
      const cushionX = side * 112;
      const cushionR = 148;
      const cGrad = ctx.createRadialGradient(cushionX, 24, 10, cushionX, 24, cushionR);
      if (pal.isDark) {
        cGrad.addColorStop(0, "rgba(0, 0, 0, 0.58)");
        cGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        cGrad.addColorStop(0, "rgba(246, 246, 245, 0.78)");
        cGrad.addColorStop(1, "rgba(246, 246, 245, 0)");
      }
      ctx.fillStyle = cGrad;
      ctx.fillRect(cushionX - cushionR, -56, cushionR * 2, 178);

      // All lines drawn TOGETHER with identical opacity & unified scale!
      if (pal.isDark) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = "rgba(0, 0, 0, 0.92)";
      }

      // Line 1: Code + Date + Status
      ctx.font = `500 12px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillStyle = isLearned || node.isFork ? pal.accent : activeHex;
      const statusTag = isLearned ? " · 已学完" : isVisited ? " · 已抵达" : node.isFork ? " · 跃迁奇点" : "";
      ctx.fillText(`${node.code}  ${node.yearSlot}${statusTag}`, 0, 0);

      // Line 2: Editorial title (serif-free crisp typography scaled cleanly as one unit)
      ctx.font = `500 21px "Inter", "PingFang SC", sans-serif`;
      ctx.fillStyle = isHovered ? (pal.isDark ? "#FFFFFF" : pal.accent) : pal.ink;
      ctx.fillText(node.title, 0, 29);
      const titleW = ctx.measureText(node.title).width;

      // Delicate fading hairline shelf
      ctx.shadowBlur = 0;
      const shelfLen = Math.min(265, Math.max(124, titleW + 32));
      const shelfGrad = ctx.createLinearGradient(0, 48, side * shelfLen, 48);
      shelfGrad.addColorStop(0, `rgba(${activeRgb}, ${isHovered ? 0.95 : 0.56})`);
      shelfGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.strokeStyle = shelfGrad;
      ctx.lineWidth = isHovered ? 1.3 : 0.9;
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.lineTo(side * shelfLen, 48);
      ctx.stroke();

      // Line 3: Subtitle
      if (pal.isDark) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = "rgba(0, 0, 0, 0.92)";
      }
      ctx.font = `400 12.5px "Inter", "PingFang SC", sans-serif`;
      ctx.fillStyle = pal.muted;
      const subText = node.subtitle;
      ctx.fillText(subText, 0, 67);

      // Line 4: Quiet affordance cue (simultaneous with the rest!)
      ctx.font = `500 11px "JetBrains Mono", "PingFang SC", monospace`;
      ctx.fillStyle = isHovered || isLearned || node.isFork ? pal.accent : activeHex;
      ctx.fillText("展开讲解  →", 0, 90);

      ctx.restore();

      // Exact scaled clickable hitbox matching the unified text block
      const hitW = Math.max(150, Math.max(titleW, ctx.measureText(subText).width) + 20) * textScale;
      const topOff = -14 * textScale;
      const botOff = 104 * textScale;
      const hx1 = side > 0 ? localOriginX - 8 : localOriginX - hitW - 8;
      const hx2 = side > 0 ? localOriginX + hitW + 8 : localOriginX + 8;
      hitboxes.push({
        nodeId: node.id,
        dist,
        x1: hx1,
        y1: localOriginY + topOff,
        x2: hx2,
        y2: localOriginY + botOff,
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

    // Borderless floating directional label + whisper underline (zero pill box!)
    const fontSize = clamp(12.5 * (28 / p.z), 10, 14);
    ctx.font = `${isActive ? "600" : "400"} ${fontSize.toFixed(1)}px "Inter", "PingFang SC", sans-serif`;
    const tw = ctx.measureText(item.text).width;
    if (pal.isDark) {
      ctx.shadowBlur = isActive ? 14 : 8;
      ctx.shadowColor = isActive ? col.hex : "rgba(0,0,0,0.9)";
    }
    ctx.fillStyle = isActive ? col.hex : pal.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(item.text, p.x, p.y);
    ctx.shadowBlur = 0;

    // Fading optical underline under active/inactive fork direction
    const lg = ctx.createLinearGradient(p.x - tw * 0.65, p.y + 11, p.x + tw * 0.65, p.y + 11);
    lg.addColorStop(0, "rgba(0,0,0,0)");
    lg.addColorStop(0.5, `rgba(${col.rgb}, ${isActive ? 0.9 : 0.4})`);
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.strokeStyle = lg;
    ctx.lineWidth = isActive ? 1.4 : 0.9;
    ctx.beginPath();
    ctx.moveTo(p.x - tw * 0.65, p.y + 11);
    ctx.lineTo(p.x + tw * 0.65, p.y + 11);
    ctx.stroke();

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
      cruisePauseUntil = 0;
      wheelMomentum = 0;
      const p = clamp((now - teleport.startTime) / teleport.duration, 0, 1);
      // Quintic smoothstep glide for silky cinema-grade transitions
      const ease = p < 0.5 ? 16 * Math.pow(p, 5) : 1 - Math.pow(-2 * p + 2, 5) / 2;
      if (teleport.targetBranchId !== branchId) {
        if (p >= 0.48) {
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
          s = lerp(s, teleport.fadeS, dt * 6);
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

      const isPausingAtStation = autoWalk && now < cruisePauseUntil;
      if (autoWalk && moveInput === 0 && !isPausingAtStation) {
        moveInput = 1;
      }

      // 2x snappier wheel/scroll & keyboard response
      const maxSpeed = 36;
      if (moveInput !== 0) {
        wheelMomentum = 0;
        const targetVel = moveInput * (autoWalk && !keys.forward && !keys.backward ? 24 : maxSpeed);
        velocity = lerp(velocity, targetVel, clamp(dt * 7.5, 0, 1));
      } else if (Math.abs(wheelMomentum) > 0.15) {
        velocity = lerp(velocity, wheelMomentum, clamp(dt * 10, 0, 1));
        wheelMomentum *= Math.pow(0.08, dt); // smooth natural inertia decay
      } else {
        wheelMomentum = 0;
        velocity = lerp(velocity, 0, clamp(dt * (isPausingAtStation ? 8.5 : 5.5), 0, 1));
      }

      const prevS = s;
      s += velocity * dt;

      // Check station arrival pause (auto-cruise dwells calmly; manual scroll gets a soft detent)
      for (const item of nodePlacements) {
        if (item.node.branchId !== branchId) continue;
        const stopS = Math.max(0, item.s - 14);
        const crossedForward = prevS < stopS && s >= stopS && velocity > 0;
        if (crossedForward) {
          if (autoWalk && !pausedStationIds.has(item.node.id)) {
            pausedStationIds.add(item.node.id);
            s = stopS;
            velocity = 0;
            if (item.node.isFork) {
              // At any fork hub (M9 / A1 / B2 / C1 / BJ2), hold completely so the user chooses their branch calmly
              autoWalk = false;
            } else {
              // Dwell 2.4s to savor the station inscription before resuming cruise
              cruisePauseUntil = now + 2400;
            }
            break;
          } else if (!autoWalk && lastDetentId !== item.node.id) {
            // Soft magnetic stop at the viewing spot (scrolling again breaks free immediately!)
            lastDetentId = item.node.id;
            velocity *= 0.22;
            wheelMomentum *= 0.22;
          }
        }
      }

      const curBr = getBranchById(branchId);
      const childIds = BRANCHES.filter((br) => br.parentBranchId === branchId).map((br) => br.id);
      const defaultChild =
        childIds.includes(nextBranchId)
          ? nextBranchId
          : curBr.defaultChildBranchId || childIds[0] || null;

      if (s >= curSpline.length && defaultChild) {
        branchId = defaultChild;
        s = 0.5;
        onBranchChange?.(branchId);
      } else if (curBr.parentBranchId && s <= 0 && velocity < 0) {
        nextBranchId = branchId;
        branchId = curBr.parentBranchId;
        s = splines[branchId].length - 1.2;
        onBranchChange?.(branchId);
      } else {
        s = clamp(s, 0, splines[branchId].length);
        if (!defaultChild && s >= splines[branchId].length && autoWalk) {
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

    const forkNodeHere = nodePlacements.find(
      (item) => item.node.branchId === branchId && FORK_MENUS[item.node.id] && Math.abs(s - item.s) < 38
    );
    const activeForkNodeId = forkNodeHere ? forkNodeHere.node.id : null;
    if (activeForkNodeId) {
      const validIds = FORK_MENUS[activeForkNodeId].choices.map((c) => c.branchId);
      if (!validIds.includes(nextBranchId)) {
        nextBranchId = validIds[0];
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
        nearFork: Boolean(activeForkNodeId),
        forkNodeId: activeForkNodeId,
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
    drawNebulaParticleTrail(pal, basis, camX, camY, camZ, focal, nowSec);

    // Unified Painter's queue for optical beacons & fork signposts
    const renderList = [];
    for (const item of nodePlacements) {
      const dist = (item.sp.x - camX) * basis.fx + ((item.sp.y || 0) - camY) * basis.fy + (item.sp.z - camZ) * basis.fz;
      if (dist > -2 && dist < FAR_CLIP) {
        renderList.push({ dist, type: "node", data: item });
      }
    }
    const activeForkHub = nodePlacements.find(
      (item) => item.node.branchId === branchId && FORK_MENUS[item.node.id] && Math.abs(s - item.s) < 95
    );
    // Hide 3D floating signpost text once the upper-center forkOverlay takes over (< 38m), preventing clutter/overlap!
    if (activeForkHub && Math.abs(s - activeForkHub.s) >= 38) {
      const menu = FORK_MENUS[activeForkHub.node.id];
      for (const ch of menu.choices) {
        const spCh = splines[ch.branchId];
        if (!spCh) continue;
        const pt = sampleSplineByS(spCh, Math.min(spCh.length * 0.45, 34));
        const fl = {
          br: getBranchById(ch.branchId),
          x: pt.x,
          y: (pt.y || 0) + 3.2,
          z: pt.z,
          text: ch.label,
        };
        const dist = (fl.x - camX) * basis.fx + (fl.y - camY) * basis.fy + (fl.z - camZ) * basis.fz;
        if (dist > 2 && dist < 165) {
          renderList.push({ dist, type: "signpost", data: fl });
        }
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
      lookTargetYaw = clamp(lookTargetYaw - 0.16, -0.85, 0.85);
    } else if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") {
      lookTargetYaw = clamp(lookTargetYaw + 0.16, -0.85, 0.85);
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
    cruisePauseUntil = 0;
    // 2x doubled sensitivity for crisp effortless gliding on both mouse & trackpad
    const impulse = Math.sign(e.deltaY) * Math.min(34, 17 + Math.abs(e.deltaY) * 0.08);
    wheelMomentum = clamp(wheelMomentum + impulse, -48, 48);
    velocity = clamp(velocity + impulse * 0.72, -48, 48);
    // Reset detent if scrolling strongly backwards or away
    if (Math.abs(impulse) > 16) {
      lastDetentId = null;
    }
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
    if (autoWalk) {
      cruisePauseUntil = 0;
      // Clear past stations behind current position so cruising dwells on every upcoming one
      pausedStationIds = new Set(
        nodePlacements
          .filter((item) => item.node.branchId === branchId && item.s - 14 <= s + 2)
          .map((item) => item.node.id)
      );
    }
  }

  function enterBranch(targetBranchId) {
    if (!splines[targetBranchId] || targetBranchId === "main") return;
    nextBranchId = targetBranchId;
    const firstNode = NODES.find((n) => n.branchId === targetBranchId);
    if (firstNode) {
      jumpToNode(firstNode.id);
    }
  }

  function setHoldMove(dir) {
    holdMove = dir;
    if (dir !== 0) autoWalk = false;
  }

  function resetPosition() {
    autoWalk = false;
    branchId = "main";
    s = 0;
    nextBranchId = "vla";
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
    enterBranch,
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
