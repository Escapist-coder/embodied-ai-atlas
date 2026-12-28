import { TOPIC_MODULES } from "./site-modules-data.js?v=27";
import { loadState, saveState, bumpActivity } from "./store.js?v=27";
import { escapeHtml, initSharedShell, renderNodeChips } from "./ui-shell.js?v=27";
import { initScrollReveal } from "./scroll-reveal.js?v=27";

initSharedShell();

let state = loadState();
let activeFilter = "all";

const filterBar = document.getElementById("topicFilterBar");
const grid = document.getElementById("topicsGrid");
const countHint = document.getElementById("topicCountHint");
const pctEl = document.getElementById("topicsPct");
const fillEl = document.getElementById("topicsProgressFill");
const statusEl = document.getElementById("topicsStatusText");

function syncProgress() {
  const total = TOPIC_MODULES.reduce((acc, m) => acc + m.checkpoints.length, 0);
  const done = TOPIC_MODULES.reduce(
    (acc, m) => acc + m.checkpoints.filter((c) => state.topicsChecked?.[c.id]).length,
    0
  );
  const pct = total ? Math.round((done / total) * 100) : 0;
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (fillEl) fillEl.style.width = `${pct}%`;
  if (statusEl) statusEl.textContent = `已完成 ${done} / ${total} 项`;
}

function renderFilters() {
  if (!filterBar) return;
  const cats = [{ id: "all", label: "全部" }].concat(
    TOPIC_MODULES.map((m) => ({ id: m.id, label: m.shortLabel }))
  );
  filterBar.innerHTML = cats
    .map(
      (c) => `
      <button
        type="button"
        role="tab"
        aria-selected="${c.id === activeFilter}"
        class="filter-tab ${c.id === activeFilter ? "is-active" : ""}"
        data-topic-filter="${escapeHtml(c.id)}"
      >${escapeHtml(c.label)}</button>`
    )
    .join("");

  filterBar.querySelectorAll("[data-topic-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.topicFilter;
      renderFilters();
      renderModules(true);
    });
  });
}

function renderModules(instant = false) {
  const items =
    activeFilter === "all"
      ? TOPIC_MODULES
      : TOPIC_MODULES.filter((m) => m.id === activeFilter);

  if (countHint) {
    countHint.textContent = `${items.length} / ${TOPIC_MODULES.length} 模块`;
  }

  grid.innerHTML = items
    .map((mod) => {
      const doneCount = mod.checkpoints.filter((c) => state.topicsChecked?.[c.id]).length;
      const checksHtml = mod.checkpoints
        .map((cp) => {
          const checked = Boolean(state.topicsChecked?.[cp.id]);
          const linkHtml = cp.url
            ? `<a href="${escapeHtml(cp.url)}" target="_blank" rel="noopener noreferrer" class="topic-cp-link">${escapeHtml(cp.ref)} ↗</a>`
            : cp.ref
              ? `<span class="topic-cp-ref">${escapeHtml(cp.ref)}</span>`
              : "";
          return `
            <li class="topic-cp-item ${checked ? "is-checked" : ""}">
              <label class="topic-cp-label">
                <input type="checkbox" data-topic-cp="${escapeHtml(cp.id)}" ${checked ? "checked" : ""} />
                <span class="topic-cp-text">${escapeHtml(cp.label)}</span>
              </label>
              ${linkHtml}
            </li>`;
        })
        .join("");

      return `
        <article id="${escapeHtml(mod.id)}" class="topic-row${instant ? " is-revealed" : ""}" data-reveal="up">
          <div class="topic-row-meta">
            <span class="atlas-index">${escapeHtml(mod.code)}</span>
            <h2 class="topic-row-title">${escapeHtml(mod.title)}</h2>
            <p class="topic-row-sub">${escapeHtml(mod.subtitle)}</p>
            <div class="topic-row-nodes">
              <span class="mono-label">关联节点</span>
              <div class="chip-row">${renderNodeChips(mod.relatedNodes)}</div>
            </div>
          </div>
          <div class="topic-row-body">
            <div class="topic-body-head">
              <span class="mono-label">KEY TOPICS</span>
              <span class="mono-label">${doneCount} / ${mod.checkpoints.length}</span>
            </div>
            <ul class="topic-cp-list">${checksHtml}</ul>
          </div>
        </article>`;
    })
    .join("");

  grid.querySelectorAll("[data-topic-cp]").forEach((input) => {
    input.addEventListener("change", () => {
      const id = input.dataset.topicCp;
      state.topicsChecked = state.topicsChecked || {};
      if (input.checked) {
        state.topicsChecked[id] = true;
        bumpActivity(state, 1);
      } else {
        delete state.topicsChecked[id];
        saveState(state);
      }
      syncProgress();
      renderModules(true);
    });
  });
}

syncProgress();
renderFilters();
renderModules();
initScrollReveal();
