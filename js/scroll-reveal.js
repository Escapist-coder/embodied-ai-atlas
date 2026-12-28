/**
 * Apple-inspired Scroll Reveal & Scrubbed Depth Choreography (zero-dependency)
 * - Uses GPU-composited transform & opacity only
 * - Honors prefers-reduced-motion cleanly
 * - Never hides content permanently if JS fails (.reveal-ready scoped)
 */

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function initScrollReveal() {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if (!revealEls.length && !document.querySelector("[data-scroll-scrub]")) return;

  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  document.documentElement.classList.add("reveal-ready");

  // Reveal anything already visible in the initial viewport smoothly on first tick
  const markInitialVisible = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        el.classList.add("is-revealed");
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -6% 0px",
      }
    );

    revealEls.forEach((el) => io.observe(el));
    requestAnimationFrame(markInitialVisible);
  } else {
    revealEls.forEach((el) => el.classList.add("is-revealed"));
  }

  // Continuous scroll-scrubbed depth (Hero handoff + Panorama stage)
  const heroSection = document.querySelector("[data-scroll-scrub='hero']");
  const heroInner = heroSection?.querySelector(".hero-inner");
  const heroCanvas = heroSection?.querySelector(".hero-field");
  const stageEls = Array.from(document.querySelectorAll("[data-scroll-scrub='stage']"));

  if (!heroSection && !stageEls.length) return;

  let ticking = false;
  const updateScrub = () => {
    ticking = false;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const scrollY = window.scrollY || window.pageYOffset || 0;

    if (heroSection && heroInner) {
      const heroH = Math.max(heroSection.offsetHeight || vh, 1);
      const p = clamp(scrollY / (heroH * 0.92), 0, 1);
      const easeOut = 1 - Math.pow(1 - p, 2);
      heroInner.style.transform = `translate3d(0, ${(easeOut * -58).toFixed(2)}px, 0) scale(${(1 - easeOut * 0.035).toFixed(4)})`;
      heroInner.style.opacity = String((1 - Math.pow(p, 1.35) * 0.88).toFixed(3));
      if (heroCanvas) {
        heroCanvas.style.transform = `translate3d(0, ${(easeOut * 42).toFixed(2)}px, 0) scale(${(1 + easeOut * 0.055).toFixed(4)})`;
      }
    }

    for (const el of stageEls) {
      const rect = el.getBoundingClientRect();
      // Progress 0 when top sits at 98% vh -> 1 when top reaches 46% vh
      const raw = (vh * 0.98 - rect.top) / (vh * 0.52);
      const p = clamp(raw, 0, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const scale = 0.94 + ease * 0.06;
      const ty = (1 - ease) * 32;
      const opacity = 0.35 + ease * 0.65;
      el.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrub);
    }
  };

  updateScrub();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
}
