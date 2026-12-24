import { PREREQ_SLOTS } from "./roadmap-data.js";
import { loadState, saveState, bumpActivity } from "./store.js";

let state = loadState();

const grid = document.getElementById("prereqGrid");
const pctEl = document.getElementById("prereqPct");
const fillEl = document.getElementById("prereqProgressFill");
const statusEl = document.getElementById("prereqStatusText");

function escapeHtml(raw) {
  return String(raw)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function render() {
  let total = 0;
  let checked = 0;

  grid.innerHTML = PREREQ_SLOTS.map((mod) => {
    const modDone = mod.checkpoints.filter((c) => state.prereqChecked[c.id]).length;
    total += mod.checkpoints.length;
    checked += modDone;

    const checksHtml = mod.checkpoints
      .map((c) => {
        const isOn = Boolean(state.prereqChecked[c.id]);
        return `
          <li>
            <label class="check-row ${isOn ? "is-checked" : ""}">
              <input type="checkbox" data-id="${escapeHtml(c.id)}" ${isOn ? "checked" : ""} />
              <span class="check-text">${escapeHtml(c.label)}</span>
            </label>
          </li>`;
      })
      .join("");

    return `
      <article class="prereq-card bracket-card ${modDone === mod.checkpoints.length ? "is-complete" : ""}">
        <div class="prereq-card-head">
          <div>
            <span class="prereq-code">${escapeHtml(mod.code)} · ${modDone}/${mod.checkpoints.length}</span>
            <h2 class="prereq-title">${escapeHtml(mod.title)}</h2>
          </div>
        </div>
        <p class="prereq-why">${escapeHtml(mod.desc)}</p>
        <ul class="prereq-checklist">${checksHtml}</ul>
        <div class="prereq-tip">接口已就绪：勾选状态写入本地 <code>localStorage</code>，首页会自动同步显示完成数。</div>
      </article>
    `;
  }).join("");

  const pct = total ? Math.round((checked / total) * 100) : 0;
  pctEl.textContent = `${pct}%`;
  fillEl.style.width = `${pct}%`;
  statusEl.textContent = `已勾选 ${checked} / ${total} 项占位`;

  grid.querySelectorAll("input[data-id]").forEach((cb) => {
    cb.addEventListener("change", (e) => {
      const id = e.target.dataset.id;
      if (e.target.checked) {
        state.prereqChecked[id] = true;
        bumpActivity(state, 1);
      } else {
        delete state.prereqChecked[id];
        saveState(state);
      }
      render();
    });
  });
}

render();
