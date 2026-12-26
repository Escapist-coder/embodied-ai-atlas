import { PAPER_CATEGORIES, PAPERS_HOTSPOTS } from "./site-modules-data.js?v=17";
import { loadState, saveState, bumpActivity } from "./store.js?v=17";
import { escapeHtml, initSharedShell, renderNodeChips } from "./ui-shell.js?v=17";

initSharedShell();

let state = loadState();
let activeCat = "all";

const filterBar = document.getElementById("paperFilterBar");
const grid = document.getElementById("papersGrid");
const countHint = document.getElementById("paperCountHint");
const pctEl = document.getElementById("papersPct");
const fillEl = document.getElementById("papersProgressFill");
const statusEl = document.getElementById("papersStatusText");

function syncProgress() {
  const total = PAPERS_HOTSPOTS.length;
  const read = PAPERS_HOTSPOTS.filter((p) => state.papersRead?.[p.id]).length;
  const pct = total ? Math.round((read / total) * 100) : 0;
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (fillEl) fillEl.style.width = `${pct}%`;
  if (statusEl) statusEl.textContent = `已读 ${read} / ${total} 个槽位`;
}

function renderFilters() {
  if (!filterBar) return;
  filterBar.innerHTML = PAPER_CATEGORIES.map(
    (cat) => `
      <button
        type="button"
        role="tab"
        aria-selected="${cat.id === activeCat}"
        class="filter-tab ${cat.id === activeCat ? "is-active" : ""}"
        data-cat="${escapeHtml(cat.id)}"
      >${escapeHtml(cat.label)}</button>`
  ).join("");

  filterBar.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.cat;
      renderFilters();
      renderCards();
    });
  });
}

function renderCards() {
  const filtered =
    activeCat === "all"
      ? PAPERS_HOTSPOTS
      : PAPERS_HOTSPOTS.filter((p) => p.category === activeCat);

  if (countHint) {
    countHint.textContent = `当前显示 ${filtered.length} / ${PAPERS_HOTSPOTS.length} 个槽位`;
  }

  grid.innerHTML = filtered
    .map((paper) => {
      const isRead = Boolean(state.papersRead?.[paper.id]);
      const tagsHtml = (paper.tags || [])
        .map((t) => `<span class="meta-tag">${escapeHtml(t)}</span>`)
        .join("");

      const actionLink = paper.url
        ? `<a href="${escapeHtml(paper.url)}" target="_blank" rel="noopener noreferrer" class="text-link-btn">查看原文 ↗</a>`
        : `<span class="mono-label">链接待填</span>`;

      return `
        <article id="${escapeHtml(paper.id)}" class="paper-card bracket-card ${isRead ? "is-complete" : ""}">
          <div class="paper-card-top">
            <span class="portal-status ${paper.status === "经典必读" ? "is-accent" : ""}">${escapeHtml(paper.status)}</span>
            <span class="mono-label">${escapeHtml(paper.date)}</span>
          </div>

          <h2 class="paper-card-title">${escapeHtml(paper.title)}</h2>
          <div class="paper-venue">${escapeHtml(paper.venue)}</div>
          <p class="paper-card-desc">${escapeHtml(paper.summary)}</p>

          <details class="slot-details">
            <summary>展开精读笔记槽位</summary>
            <p>${escapeHtml(paper.note)}</p>
          </details>

          <div class="tag-row">${tagsHtml}</div>

          <div class="paper-card-foot">
            <div class="node-chip-group">
              <span class="mono-label">映射站点</span>
              <div class="chip-row">${renderNodeChips(paper.relatedNodes)}</div>
            </div>
            <div class="paper-card-actions">
              ${actionLink}
              <button
                type="button"
                class="btn btn-sm ${isRead ? "btn-ghost" : "btn-primary"}"
                data-toggle-read="${escapeHtml(paper.id)}"
              >${isRead ? "已读 ✓" : "标为已读"}</button>
            </div>
          </div>
        </article>`;
    })
    .join("");

  grid.querySelectorAll("[data-toggle-read]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleRead;
      state.papersRead = state.papersRead || {};
      if (state.papersRead[id]) {
        delete state.papersRead[id];
        saveState(state);
      } else {
        state.papersRead[id] = true;
        bumpActivity(state, 1);
      }
      syncProgress();
      renderCards();
    });
  });
}

syncProgress();
renderFilters();
renderCards();
