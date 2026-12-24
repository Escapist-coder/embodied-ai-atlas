import { initHeroCanvas } from "./canvas.js";
import { SITE_CONFIG, HERO_VERBS, NODES, PREREQ_SLOTS, getNodeById } from "./roadmap-data.js";
import { loadState } from "./store.js";

const header = document.getElementById("siteHeader");
const heroCanvas = document.getElementById("heroCanvas");
const heroVerb = document.getElementById("heroVerb");
const heroVerbZh = document.getElementById("heroVerbZh");

// Point-cloud manifold wave
initHeroCanvas(heroCanvas);

// Scroll border
window.addEventListener(
  "scroll",
  () => header?.classList.toggle("is-scrolled", window.scrollY > 24),
  { passive: true }
);

// Semantic verb roller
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

// Hydrate live saved progress from shared localStorage
const state = loadState();
const totalNodes = NODES.length;
const visitedCount = Object.keys(state.visitedNodes || {}).length;
const learnedCount = Object.keys(state.learnedNodes || {}).length;

const totalPrereq = PREREQ_SLOTS.reduce((acc, m) => acc + m.checkpoints.length, 0);
const donePrereq = Object.keys(state.prereqChecked || {}).length;

const headerProgressText = document.getElementById("headerProgressText");
const portalPrereqStatus = document.getElementById("portalPrereqStatus");
const portalRoadStatus = document.getElementById("portalRoadStatus");
const portalRoadCta = document.getElementById("portalRoadCta");
const resumeBanner = document.getElementById("resumeBanner");
const resumeBannerText = document.getElementById("resumeBannerText");
const heroEnterRoadText = document.getElementById("heroEnterRoadText");

if (headerProgressText) {
  headerProgressText.textContent = `${visitedCount} / ${totalNodes} 节点`;
}
if (portalPrereqStatus) {
  portalPrereqStatus.textContent = `${donePrereq} / ${totalPrereq} 占位打卡`;
}
if (portalRoadStatus) {
  portalRoadStatus.textContent = `已经过 ${visitedCount} / ${totalNodes} · 已学 ${learnedCount}`;
}

if (state.activeNodeId && (visitedCount > 1 || (state.roadPos?.s || 0) > 6 || state.roadPos?.branchId !== "main")) {
  const node = getNodeById(state.activeNodeId);
  if (resumeBanner && resumeBannerText) {
    resumeBannerText.textContent = `上次进度：${node.code} · ${node.title}（已经过 ${visitedCount}/${totalNodes}）`;
    resumeBanner.hidden = false;
  }
  if (heroEnterRoadText) heroEnterRoadText.textContent = "继续 3D 演进路线";
  if (portalRoadCta) portalRoadCta.textContent = `继续探索（当前：${node.code}）`;
}

// Wire optional GitHub Star button (activates live count once SITE_CONFIG.githubRepo is set)
const githubStarBtn = document.getElementById("githubStarBtn");
const githubStarText = document.getElementById("githubStarText");
if (githubStarBtn && githubStarText) {
  const repoUrl = (SITE_CONFIG.githubRepo || "").trim().replace(/\/+$/, "");
  if (repoUrl) {
    githubStarBtn.href = repoUrl;
    const match = repoUrl.match(/github\.com\/([^/]+\/[^/]+)/i);
    if (match) {
      fetch(`https://api.github.com/repos/${match[1]}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && typeof data.stargazers_count === "number") {
            githubStarText.textContent = `Star · ${data.stargazers_count}`;
          }
        })
        .catch(() => {});
    }
  } else {
    githubStarBtn.href = "#";
    githubStarBtn.removeAttribute("target");
    githubStarText.textContent = "Star（待绑定仓库）";
    githubStarBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.alert(
        "上线到 GitHub 后，只需把仓库地址填入 js/roadmap-data.js 的 SITE_CONFIG.githubRepo，此按钮就会自动跳转到你的仓库并实时显示 Star 数。"
      );
    });
  }
}
