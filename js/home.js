import { initHeroCanvas } from "./canvas.js?v=27";
import { HERO_VERBS, NODES, PREREQ_SLOTS, getNodeById } from "./roadmap-data.js?v=27";
import { TOPIC_MODULES } from "./site-modules-data.js?v=27";
import { loadState } from "./store.js?v=27";
import { createMap2D } from "./map2d.js?v=27";
import { initSharedShell } from "./ui-shell.js?v=27";
import { initScrollReveal } from "./scroll-reveal.js?v=27";

initSharedShell({ scrollHeader: true });
initScrollReveal();

// Point-cloud manifold wave
const heroCanvas = document.getElementById("heroCanvas");
initHeroCanvas(heroCanvas);

// Semantic verb roller
const heroVerb = document.getElementById("heroVerb");
const heroVerbZh = document.getElementById("heroVerbZh");
if (heroVerb && heroVerbZh && HERO_VERBS.length) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let idx = 0;
  const apply = (i) => {
    const item = HERO_VERBS[i];
    heroVerb.textContent = item.en;
    heroVerbZh.textContent = item.zh;
    if (!reduced) {
      heroVerb.className = "hero-verb";
      void heroVerb.offsetWidth;
      heroVerb.classList.add(`anim-${item.anim}`);
    }
  };
  apply(0);
  if (!reduced) {
    window.setInterval(() => {
      idx = (idx + 1) % HERO_VERBS.length;
      apply(idx);
    }, 3200);
  }
}

// Hydrate quiet live progress indicators from shared localStorage
const state = loadState();
const totalNodes = NODES.length;
const visitedCount = Object.keys(state.visitedNodes || {}).length;
const learnedCount = Object.keys(state.learnedNodes || {}).length;
const totalPrereq = PREREQ_SLOTS.reduce((acc, m) => acc + m.checkpoints.length, 0);
const donePrereq = Object.keys(state.prereqChecked || {}).length;
const totalTopics = TOPIC_MODULES.reduce((acc, m) => acc + m.checkpoints.length, 0);
const doneTopics = TOPIC_MODULES.reduce(
  (acc, m) => acc + m.checkpoints.filter((c) => state.topicsChecked?.[c.id]).length,
  0
);

const setText = (id, text) => {
  const node = document.getElementById(id);
  if (node) node.textContent = text;
};

setText("headerProgressText", `${visitedCount} / ${totalNodes}`);
setText("portalPrereqStatus", `${donePrereq} / ${totalPrereq}`);
setText("portalRoadStatus", `${visitedCount} / ${totalNodes}`);
setText("portalTopicsStatus", `${doneTopics} / ${totalTopics}`);
setText(
  "homeMapStatus",
  learnedCount > 0
    ? `${visitedCount} / ${totalNodes} 已抵达 · ${learnedCount} 已学完`
    : `${visitedCount} / ${totalNodes} 已抵达`
);

if (state.activeNodeId && (visitedCount > 1 || (state.roadPos?.s || 0) > 6 || state.roadPos?.branchId !== "main")) {
  const node = getNodeById(state.activeNodeId);
  const resumeBanner = document.getElementById("resumeBanner");
  const resumeBannerText = document.getElementById("resumeBannerText");
  if (resumeBanner && resumeBannerText) {
    resumeBannerText.textContent = `继续上次进度 · ${node.code} ${node.title}`;
    resumeBanner.hidden = false;
  }
  setText("heroEnterRoadText", "继续 3D 演进路线");
  setText("portalRoadCta", `继续漫游 · ${node.code}`);
}

// Frameless interactive 2D topology map preview
const homeMapContainer = document.getElementById("homeMap2d");
if (homeMapContainer) {
  const activeNode = getNodeById(state.activeNodeId || "m1");
  const homeMap = createMap2D({
    container: homeMapContainer,
    theme: "light",
    onNodeClick(nodeId) {
      window.location.href = `./roadmap.html?node=${encodeURIComponent(nodeId)}`;
    },
  });
  homeMap.update({
    branchId: activeNode.branchId || "main",
    t: activeNode.t ?? 0.05,
    visitedNodes: state.visitedNodes,
    learnedNodes: state.learnedNodes,
    activeNodeId: activeNode.id,
    nextBranchId: "vla",
  });
}
