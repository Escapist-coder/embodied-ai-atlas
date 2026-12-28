import { initHeroCanvas } from "./canvas.js?v=23";
import { HERO_VERBS, NODES, PREREQ_SLOTS, getNodeById } from "./roadmap-data.js?v=23";
import {
  PATH_GUIDES,
  COMMON_MYTHS,
  PAPERS_HOTSPOTS,
  INTERVIEW_SLOTS,
  PROJECT_SLOTS,
  AUTUMN_SECTIONS,
} from "./site-modules-data.js?v=23";
import { loadState } from "./store.js?v=23";
import { createMap2D } from "./map2d.js?v=23";
import { escapeHtml, initSharedShell, renderNodeChips } from "./ui-shell.js?v=23";

initSharedShell({ scrollHeader: true });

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

// Hydrate live saved progress from shared localStorage
const state = loadState();
const totalNodes = NODES.length;
const visitedCount = Object.keys(state.visitedNodes || {}).length;
const learnedCount = Object.keys(state.learnedNodes || {}).length;

const totalPrereq = PREREQ_SLOTS.reduce((acc, m) => acc + m.checkpoints.length, 0);
const donePrereq = Object.keys(state.prereqChecked || {}).length;

const totalPapers = PAPERS_HOTSPOTS.length;
const readPapers = Object.keys(state.papersRead || {}).filter((id) =>
  PAPERS_HOTSPOTS.some((p) => p.id === id)
).length;

const totalProjects = PROJECT_SLOTS.length;
const savedProjects = Object.keys(state.savedProjects || {}).filter((id) =>
  PROJECT_SLOTS.some((p) => p.id === id)
).length;

const totalAutumn = AUTUMN_SECTIONS.reduce((acc, s) => acc + s.checklist.length, 0);
const doneAutumn = Object.keys(state.autumnChecked || {}).length;

const setText = (id, text) => {
  const node = document.getElementById(id);
  if (node) node.textContent = text;
};

setText("headerProgressText", `${visitedCount} / ${totalNodes} 节点`);
setText("portalPrereqStatus", `${donePrereq} / ${totalPrereq} 占位打卡`);
setText("portalRoadStatus", `已经过 ${visitedCount} / ${totalNodes} · 已学 ${learnedCount}`);
setText("homeMapStatus", `已抵达 ${visitedCount} / ${totalNodes} · 已学完 ${learnedCount} · 点击任意站点直达 3D`);
setText("satPapersStatus", `${readPapers} / ${totalPapers} 槽位已读`);
setText("satInterviewStatus", `${INTERVIEW_SLOTS.length} 题考点占位`);
setText("satProjectsStatus", `${savedProjects} / ${totalProjects} 已收藏`);
setText("satAutumnStatus", `${doneAutumn} / ${totalAutumn} 清单打卡`);

if (state.activeNodeId && (visitedCount > 1 || (state.roadPos?.s || 0) > 6 || state.roadPos?.branchId !== "main")) {
  const node = getNodeById(state.activeNodeId);
  const resumeBanner = document.getElementById("resumeBanner");
  const resumeBannerText = document.getElementById("resumeBannerText");
  if (resumeBanner && resumeBannerText) {
    resumeBannerText.textContent = `上次进度：${node.code} · ${node.title}（已经过 ${visitedCount}/${totalNodes}）`;
    resumeBanner.hidden = false;
  }
  setText("heroEnterRoadText", "继续 3D 演进路线");
  setText("portalRoadCta", `继续探索（当前：${node.code}）`);
}

// Mount interactive 2D topology map preview (light paper-white theme)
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

// Background-based learning path switcher
const pathTabs = document.getElementById("pathTabs");
const pathPanel = document.getElementById("pathPanel");
let activePathId = PATH_GUIDES[0]?.id || "beginner";

function renderPathGuide(id) {
  const guide = PATH_GUIDES.find((g) => g.id === id) || PATH_GUIDES[0];
  if (!guide || !pathTabs || !pathPanel) return;

  pathTabs.innerHTML = PATH_GUIDES.map(
    (g) => `
      <button
        type="button"
        role="tab"
        aria-selected="${g.id === guide.id}"
        class="filter-tab ${g.id === guide.id ? "is-active" : ""}"
        data-path-id="${escapeHtml(g.id)}"
      >${escapeHtml(g.label)}</button>`
  ).join("");

  pathPanel.innerHTML = `
    <div class="path-panel-meta">
      <span class="portal-status is-accent">${escapeHtml(guide.badge)}</span>
      <p class="path-panel-summary">${escapeHtml(guide.summary)}</p>
    </div>
    <div class="path-steps">
      ${guide.steps
        .map(
          (step, idx) => `
          <a href="${escapeHtml(step.href)}" class="path-step-chip">
            <span class="path-step-num">0${idx + 1}</span>
            <span class="path-step-main">
              <strong>${escapeHtml(step.label)}</strong>
              <small>${escapeHtml(step.meta)}</small>
            </span>
            <span class="path-step-arrow" aria-hidden="true">→</span>
          </a>`
        )
        .join("")}
    </div>
  `;

  pathTabs.querySelectorAll("[data-path-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activePathId = btn.dataset.pathId;
      renderPathGuide(activePathId);
    });
  });
}
renderPathGuide(activePathId);

// Highlights feed: top 3 paper hotspot slots
const papersPreview = document.getElementById("homePapersPreview");
if (papersPreview) {
  papersPreview.innerHTML = PAPERS_HOTSPOTS.slice(0, 3)
    .map(
      (p) => `
      <article class="feed-item">
        <div class="feed-item-top">
          <span class="portal-status">${escapeHtml(p.status)}</span>
          <span class="mono-label">${escapeHtml(p.date)}</span>
        </div>
        <h3 class="feed-item-title">
          <a href="./papers.html#${escapeHtml(p.id)}">${escapeHtml(p.title)}</a>
        </h3>
        <p class="feed-item-desc">${escapeHtml(p.summary)}</p>
        <div class="feed-item-foot">
          <div class="chip-row">${renderNodeChips(p.relatedNodes)}</div>
          <a href="./papers.html#${escapeHtml(p.id)}" class="feed-more-link">占位详情 →</a>
        </div>
      </article>`
    )
    .join("");
}

// Highlights feed: 3 verified myth clarifications from CONTENT_GUIDE.md
const mythsPreview = document.getElementById("homeMythsPreview");
if (mythsPreview) {
  mythsPreview.innerHTML = COMMON_MYTHS.map(
    (m) => `
      <article class="feed-item">
        <div class="feed-item-top">
          <span class="portal-status is-accent">${escapeHtml(m.tag)}</span>
          <div class="chip-row">${renderNodeChips(m.relatedNodes)}</div>
        </div>
        <h3 class="feed-item-title">${escapeHtml(m.question)}</h3>
        <p class="feed-item-desc">${escapeHtml(m.answer)}</p>
      </article>`
  ).join("");
}
