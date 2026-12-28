import {
  COMMON_MYTHS,
  INTERVIEW_CATEGORIES,
  INTERVIEW_SLOTS,
  PROJECT_TIERS,
  PROJECT_SLOTS,
  AUTUMN_SECTIONS,
} from "./site-modules-data.js?v=24";
import { loadState, saveState, bumpActivity } from "./store.js?v=24";
import { escapeHtml, initSharedShell, renderNodeChips } from "./ui-shell.js?v=24";

initSharedShell();

let state = loadState();
let activeTab = "interview";
let activeInterviewCat = "all";
let activeProjectTier = "all";

const VALID_TABS = ["interview", "projects", "autumn"];

function syncSummary() {
  const totalAu = AUTUMN_SECTIONS.reduce((acc, s) => acc + s.checklist.length, 0);
  const doneAu = Object.keys(state.autumnChecked || {}).length;
  const savedProj = PROJECT_SLOTS.filter((p) => state.savedProjects?.[p.id]).length;
  const pct = totalAu ? Math.round((doneAu / totalAu) * 100) : 0;

  const pctEl = document.getElementById("careerAutumnPct");
  const fillEl = document.getElementById("careerAutumnFill");
  const summaryEl = document.getElementById("careerSummaryText");
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (fillEl) fillEl.style.width = `${pct}%`;
  if (summaryEl) summaryEl.textContent = `秋招清单 ${doneAu} / ${totalAu} · 收藏项目 ${savedProj}`;
}

function setActiveTab(tab, updateHash = false) {
  activeTab = VALID_TABS.includes(tab) ? tab : "interview";
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    const isOn = btn.dataset.tab === activeTab;
    btn.classList.toggle("is-active", isOn);
    btn.setAttribute("aria-selected", String(isOn));
  });

  document.getElementById("tabPanelInterview").hidden = activeTab !== "interview";
  document.getElementById("tabPanelProjects").hidden = activeTab !== "projects";
  document.getElementById("tabPanelAutumn").hidden = activeTab !== "autumn";

  if (updateHash) {
    history.replaceState(null, "", `#${activeTab}`);
  }
}

document.querySelectorAll("[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => setActiveTab(btn.dataset.tab, true));
});

window.addEventListener("hashchange", () => {
  const hashTab = window.location.hash.replace("#", "").toLowerCase();
  if (VALID_TABS.includes(hashTab)) setActiveTab(hashTab, false);
});

/* ---- Tab 1: Interview ---- */
function renderInterview() {
  const bar = document.getElementById("interviewFilterBar");
  const grid = document.getElementById("interviewGrid");
  const hint = document.getElementById("interviewCountHint");

  bar.innerHTML = INTERVIEW_CATEGORIES.map(
    (c) => `
      <button
        type="button"
        role="tab"
        aria-selected="${c.id === activeInterviewCat}"
        class="filter-tab ${c.id === activeInterviewCat ? "is-active" : ""}"
        data-iv-cat="${escapeHtml(c.id)}"
      >${escapeHtml(c.label)}</button>`
  ).join("");

  bar.querySelectorAll("[data-iv-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeInterviewCat = btn.dataset.ivCat;
      renderInterview();
    });
  });

  const filtered =
    activeInterviewCat === "all"
      ? INTERVIEW_SLOTS
      : INTERVIEW_SLOTS.filter((item) => item.category === activeInterviewCat);

  hint.textContent = `当前显示 ${filtered.length} / ${INTERVIEW_SLOTS.length} 题考点占位`;

  grid.innerHTML = filtered
    .map(
      (item, idx) => `
      <article class="interview-card bracket-card">
        <div class="paper-card-top">
          <span class="portal-status is-accent">${escapeHtml(item.difficulty)}</span>
          <span class="mono-label">${escapeHtml(item.source)}</span>
        </div>
        <h2 class="interview-q">
          <span class="interview-num">Q${String(idx + 1).padStart(2, "0")}</span>
          ${escapeHtml(item.question)}
        </h2>
        <details class="slot-details">
          <summary>展开答题思路与参考答案槽位</summary>
          <p>${escapeHtml(item.hint)}</p>
          ${item.answer ? `<p>${escapeHtml(item.answer)}</p>` : `<p class="slot-placeholder-note">完整参考答案待补充，可直接写入 <code>js/site-modules-data.js</code> 的 <code>answer</code> 字段。</p>`}
        </details>
        <div class="paper-card-foot">
          <div class="node-chip-group">
            <span class="mono-label">关联节点</span>
            <div class="chip-row">${renderNodeChips(item.relatedNodes)}</div>
          </div>
          <a href="./roadmap.html?node=${encodeURIComponent(item.relatedNodes[0] || "m1")}" class="feed-more-link">回看 3D 站点 →</a>
        </div>
      </article>`
    )
    .join("");
  const mythsGrid = document.getElementById("interviewMythsGrid");
  if (mythsGrid) {
    mythsGrid.innerHTML = COMMON_MYTHS.map(
      (m) => `
      <article class="interview-card bracket-card">
        <div class="paper-card-top">
          <span class="portal-status is-accent">${escapeHtml(m.tag)}</span>
          <div class="chip-row">${renderNodeChips(m.relatedNodes)}</div>
        </div>
        <h3 class="interview-q">${escapeHtml(m.question)}</h3>
        <p class="myth-answer">${escapeHtml(m.answer)}</p>
      </article>`
    ).join("");
  }
}

/* ---- Tab 2: Projects ---- */
function renderProjects() {
  const bar = document.getElementById("projectFilterBar");
  const grid = document.getElementById("projectsGrid");
  const hint = document.getElementById("projectCountHint");

  bar.innerHTML = PROJECT_TIERS.map(
    (t) => `
      <button
        type="button"
        role="tab"
        aria-selected="${t.id === activeProjectTier}"
        class="filter-tab ${t.id === activeProjectTier ? "is-active" : ""}"
        data-proj-tier="${escapeHtml(t.id)}"
      >${escapeHtml(t.label)}</button>`
  ).join("");

  bar.querySelectorAll("[data-proj-tier]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeProjectTier = btn.dataset.projTier;
      renderProjects();
    });
  });

  const filtered =
    activeProjectTier === "all"
      ? PROJECT_SLOTS
      : PROJECT_SLOTS.filter((p) => p.tier === activeProjectTier);

  hint.textContent = `当前显示 ${filtered.length} / ${PROJECT_SLOTS.length} 个项目槽位`;

  grid.innerHTML = filtered
    .map((proj) => {
      const isSaved = Boolean(state.savedProjects?.[proj.id]);
      const stackHtml = (proj.stack || [])
        .map((s) => `<span class="meta-tag">${escapeHtml(s)}</span>`)
        .join("");

      return `
        <article class="paper-card bracket-card ${isSaved ? "is-complete" : ""}">
          <div class="paper-card-top">
            <span class="portal-status">${escapeHtml(proj.tierLabel)}</span>
            <span class="mono-label">${escapeHtml(proj.hardware)}</span>
          </div>
          <h2 class="paper-card-title">${escapeHtml(proj.title)}</h2>
          <p class="paper-card-desc">${escapeHtml(proj.goal)}</p>
          <div class="project-deliverable">${escapeHtml(proj.deliverable)}</div>
          <div class="tag-row">${stackHtml}</div>
          <div class="paper-card-foot">
            <div class="node-chip-group">
              <span class="mono-label">关联节点</span>
              <div class="chip-row">${renderNodeChips(proj.relatedNodes)}</div>
            </div>
            <div class="paper-card-actions">
              ${
                proj.repoUrl
                  ? `<a href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer" class="text-link-btn">参考仓库 ↗</a>`
                  : `<span class="mono-label">仓库待填</span>`
              }
              <button
                type="button"
                class="btn btn-sm ${isSaved ? "btn-ghost" : "btn-primary"}"
                data-save-project="${escapeHtml(proj.id)}"
              >${isSaved ? "已收藏 ★" : "加入计划"}</button>
            </div>
          </div>
        </article>`;
    })
    .join("");

  grid.querySelectorAll("[data-save-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.saveProject;
      state.savedProjects = state.savedProjects || {};
      if (state.savedProjects[id]) {
        delete state.savedProjects[id];
        saveState(state);
      } else {
        state.savedProjects[id] = true;
        bumpActivity(state, 1);
      }
      syncSummary();
      renderProjects();
    });
  });
}

/* ---- Tab 3: Autumn Recruiting Checklist ---- */
function renderAutumn() {
  const grid = document.getElementById("autumnGrid");
  grid.innerHTML = AUTUMN_SECTIONS.map((sec) => {
    const done = sec.checklist.filter((c) => state.autumnChecked?.[c.id]).length;
    const checksHtml = sec.checklist
      .map((c) => {
        const isOn = Boolean(state.autumnChecked?.[c.id]);
        return `
          <li>
            <label class="check-row ${isOn ? "is-checked" : ""}">
              <input type="checkbox" data-autumn-id="${escapeHtml(c.id)}" ${isOn ? "checked" : ""} />
              <span class="check-text">${escapeHtml(c.label)}</span>
            </label>
          </li>`;
      })
      .join("");

    return `
      <article class="prereq-card bracket-card ${done === sec.checklist.length ? "is-complete" : ""}">
        <div class="prereq-card-head">
          <div>
            <span class="prereq-code">${escapeHtml(sec.phase)} · ${done}/${sec.checklist.length}</span>
            <h2 class="prereq-title">${escapeHtml(sec.title)}</h2>
          </div>
        </div>
        <p class="prereq-why">${escapeHtml(sec.desc)}</p>
        <ul class="prereq-checklist">${checksHtml}</ul>
        <div class="prereq-tip">勾选进度自动写入本地 <code>localStorage</code>，并同步到首页「秋招注意事项」卡片。</div>
      </article>`;
  }).join("");

  grid.querySelectorAll("input[data-autumn-id]").forEach((cb) => {
    cb.addEventListener("change", (e) => {
      const id = e.target.dataset.autumnId;
      state.autumnChecked = state.autumnChecked || {};
      if (e.target.checked) {
        state.autumnChecked[id] = true;
        bumpActivity(state, 1);
      } else {
        delete state.autumnChecked[id];
        saveState(state);
      }
      syncSummary();
      renderAutumn();
    });
  });
}

// Initial hydration
const initialHash = window.location.hash.replace("#", "").toLowerCase();
setActiveTab(VALID_TABS.includes(initialHash) ? initialHash : "interview", false);
syncSummary();
renderInterview();
renderProjects();
renderAutumn();
