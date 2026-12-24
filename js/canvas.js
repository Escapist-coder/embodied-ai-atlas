/**
 * Hero 点云流形场（Canvas 2D）
 * 呼应 Nature Will 首页的细点阵波动质感与激光雷达/物理流形意象。
 * - 自动响应窗口大小与 DPR
 * - 鼠标移动时产生柔和扰动
 * - 页面不可见或用户开启「减少动态效果」时自动静止节能
 */

export function initHeroCanvas(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let rafId = null;
  let isVisible = true;
  let pointerX = 0.72;
  let pointerY = 0.52;
  let targetX = 0.72;
  let targetY = 0.52;

  // Deterministic pseudo-random helper for calm organic grain
  const particles = [];
  const COLS = 74;
  const ROWS = 42;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const u = c / (COLS - 1);
      const v = r / (ROWS - 1);
      const seed = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
      const frac = seed - Math.floor(seed);
      particles.push({
        u,
        v,
        jitterX: (frac - 0.5) * 0.015,
        jitterY: (((frac * 13.7) % 1) - 0.5) * 0.019,
        size: 0.9 + frac * 1.25,
        phase: frac * Math.PI * 2,
      });
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reducedMotion) render(0);
  }

  function render(timeMs) {
    const t = timeMs * 0.00055;
    pointerX += (targetX - pointerX) * 0.05;
    pointerY += (targetY - pointerY) * 0.05;

    ctx.clearRect(0, 0, width, height);

    const isNarrow = width < 820;
    const centerX = isNarrow ? width * 0.56 : width * 0.72;
    const centerY = isNarrow ? height * 0.62 : height * 0.52;
    const spreadX = isNarrow ? width * 0.92 : width * 0.62;
    const spreadY = isNarrow ? height * 0.44 : height * 0.62;

    let markerPt = null;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const nu = p.u - 0.5 + p.jitterX;
      const nv = p.v - 0.5 + p.jitterY;

      // Soft curved manifold sheet (3D wave projection)
      const waveA = Math.sin(nu * 5.2 + t * 1.2 + nv * 1.6) * 0.16;
      const waveB = Math.cos(nv * 4.4 - t * 0.9 + nu * 2.1) * 0.14;
      const radial = Math.sqrt(nu * nu + nv * nv);
      const ridge = Math.exp(-radial * radial * 5.2) * 0.18;

      const rotX = nu * Math.cos(0.32) - nv * Math.sin(0.32);
      const rotY = nu * Math.sin(0.32) + nv * Math.cos(0.32);

      // Subtle cursor repulsion/attraction wave
      const px = centerX + rotX * spreadX;
      const py = centerY + (rotY * 0.62 + waveA + waveB - ridge) * spreadY;
      const dx = px - pointerX * width;
      const dy = py - pointerY * height;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const influence = Math.max(0, 1 - dist / 180);
      const lift = influence * influence * 20;

      const finalX = px + (dx / (dist + 28)) * lift * 0.35;
      const finalY = py - lift * 0.85;

      // Fade smoothly towards edges so text on the left stays crystal clear
      const edgeFade = Math.max(0, 1 - radial * 1.72);
      const ridgeBoost = Math.max(0, (waveA + waveB + ridge + 0.08) * 2.1);
      const alpha = Math.min(0.78, Math.max(0, edgeFade * (0.18 + ridgeBoost * 0.58 + influence * 0.28)));

      if (alpha < 0.03) continue;

      ctx.fillStyle = `rgba(36, 37, 37, ${alpha.toFixed(3)})`;
      const s = p.size + influence * 0.85;
      ctx.fillRect(finalX, finalY, s, s);

      if (i === Math.floor(particles.length * 0.42)) {
        markerPt = { x: finalX, y: finalY };
      }
    }

    // Precision square reticle dot floating on the manifold
    if (markerPt) {
      ctx.fillStyle = "#C84B24";
      ctx.fillRect(markerPt.x - 3, markerPt.y - 3, 6, 6);
      ctx.strokeStyle = "rgba(200, 75, 36, 0.32)";
      ctx.lineWidth = 1;
      ctx.strokeRect(markerPt.x - 9, markerPt.y - 9, 18, 18);
    }
  }

  function loop(now) {
    if (!isVisible) {
      rafId = null;
      return;
    }
    render(now);
    rafId = window.requestAnimationFrame(loop);
  }

  const onPointerMove = (e) => {
    targetX = e.clientX / Math.max(1, window.innerWidth);
    targetY = e.clientY / Math.max(1, window.innerHeight);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible && !reducedMotion && rafId === null) {
        rafId = window.requestAnimationFrame(loop);
      }
    },
    { threshold: 0.05 }
  );

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  observer.observe(canvas);

  if (reducedMotion) {
    render(0);
  } else {
    rafId = window.requestAnimationFrame(loop);
  }

  return () => {
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointerMove);
    observer.disconnect();
    if (rafId !== null) window.cancelAnimationFrame(rafId);
  };
}
