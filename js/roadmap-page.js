import {
  NODES,
  FORK_MENUS,
  BRANCH_PALETTE,
  getBranchById,
  getNodeById,
} from "./roadmap-data.js?v=19";
import {
  loadState,
  saveState,
  bumpActivity,
  getTodayKey,
  exportStateJson,
  importStateJson,
  resetState,
} from "./store.js?v=19";
import { createMap2D } from "./map2d.js?v=19";
import { createRoad3D } from "./road3d.js?v=19";
import { renderMarkdown } from "./markdown.js?v=19";
import { createSpaceAudio } from "./audio.js?v=19";

let state = loadState();
let openNodeId = null;
let isEditMode = false;
let currentPose = {
  branchId: state.roadPos?.branchId || "main",
  s: state.roadPos?.s || 0,
  t: 0,
  nextBranchId: "vla",
  nearestNode: null,
  nearFork: false,
  forkNodeId: null,
  autoWalk: false,
};
let renderedForkNodeId = null;
let lastSaveAt = 0;
let toastTimer = null;

// Elements
const el = {
  mapHud: document.getElementById("mapHud"),
  map2dContainer: document.getElementById("map2dContainer"),
  roadCanvas: document.getElementById("roadCanvas"),
  hudBranchLabel: document.getElementById("hudBranchLabel"),
  toggleAudioBtn: document.getElementById("toggleAudioBtn"),
  audioBtnLabel: document.getElementById("audioBtnLabel"),
  volumeSlider: document.getElementById("volumeSlider"),
  toggleMapExpandBtn: document.getElementById("toggleMapExpandBtn"),
  toggleThemeBtn: document.getElementById("toggleThemeBtn"),
  menuBtn: document.getElementById("menuBtn"),
  menuPopover: document.getElementById("menuPopover"),
  popoverStat: document.getElementById("popoverStat"),
  exportBtn: document.getElementById("exportBtn"),
  importInput: document.getElementById("importInput"),
  resetPosBtn: document.getElementById("resetPosBtn"),
  resetAllBtn: document.getElementById("resetAllBtn"),
  forkOverlay: document.getElementById("forkOverlay"),
  prevNodeBtn: document.getElementById("prevNodeBtn"),
  autoWalkBtn: document.getElementById("autoWalkBtn"),
  nextNodeBtn: document.getElementById("nextNodeBtn"),
  drawerBackdrop: document.getElementById("drawerBackdrop"),
  drawer: document.getElementById("milestoneDrawer"),
  drawerIndex: document.getElementById("drawerIndex"),
  drawerPrevBtn: document.getElementById("drawerPrevBtn"),
  drawerNextBtn: document.getElementById("drawerNextBtn"),
  drawerEditToggle: document.getElementById("drawerEditToggle"),
  drawerCloseBtn: document.getElementById("drawerCloseBtn"),
  drawerBody: document.getElementById("drawerBody"),
  drawerCode: document.getElementById("drawerCode"),
  drawerBranch: document.getElementById("drawerBranch"),
  drawerTitle: document.getElementById("drawerTitle"),
  drawerSubtitle: document.getElementById("drawerSubtitle"),
  drawerSummary: document.getElementById("drawerSummary"),
  drawerReadView: document.getElementById("drawerReadView"),
  drawerDraftBadge: document.getElementById("drawerDraftBadge"),
  drawerContent: document.getElementById("drawerContent"),
  drawerEditView: document.getElementById("drawerEditView"),
  saveDraftBtn: document.getElementById("saveDraftBtn"),
  copySnippetBtn: document.getElementById("copySnippetBtn"),
  restoreDefaultBtn: document.getElementById("restoreDefaultBtn"),
  draftTextarea: document.getElementById("draftTextarea"),
  draftPreview: document.getElementById("draftPreview"),
  drawerLearnedDesc: document.getElementById("drawerLearnedDesc"),
  drawerLearnedBtn: document.getElementById("drawerLearnedBtn"),
  drawerContinueWalkBtn: document.getElementById("drawerContinueWalkBtn"),
  toastNotice: document.getElementById("toastNotice"),
};

function showToast(msg) {
  el.toastNotice.textContent = msg;
  el.toastNotice.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toastNotice.hidden = true;
  }, 2400);
}

// Apply saved theme
function applyTheme(theme) {
  document.body.dataset.theme = theme;
  el.toggleThemeBtn.textContent = theme === "dark" ? "星昼银白" : "深空星轨";
}
applyTheme(state.theme || "dark");

// Helper: ordered navigation sequence across branches
function getOrderedNavIndex(nodeId) {
  return NODES.findIndex((n) => n.id === nodeId);
}

function getNeighborNode(delta) {
  const curId = openNodeId || currentPose.nearestNode?.id || state.activeNodeId || "m1";
  const idx = getOrderedNavIndex(curId);
  const nextIdx = Math.max(0, Math.min(NODES.length - 1, idx + delta));
  return NODES[nextIdx];
}

// Mount original procedural deep-space chillstep soundscape (0 copyright, Web Audio API)
const spaceAudio = createSpaceAudio({ initialVolume: 0.72 });
let lastSForAudio = state.roadPos?.s || 0;

// Mount 2D Top Curved Branching Map
const map2d = createMap2D({
  container: el.map2dContainer,
  theme: state.theme || "dark",
  onNodeClick(nodeId) {
    road.jumpToNode(nodeId);
    const node = getNodeById(nodeId);
    state.activeNodeId = nodeId;
    if (!state.visitedNodes[nodeId]) {
      state.visitedNodes[nodeId] = getTodayKey();
      bumpActivity(state, 1);
    } else {
      saveState(state);
    }
    showToast(`已跳转至 ${node.code} · ${node.title}`);
  },
});

// Mount 3D First-Person Road Engine
const road = createRoad3D({
  canvas: el.roadCanvas,
  initialPos: state.roadPos,
  initialTheme: state.theme || "dark",
  getProgress: () => ({
    visitedNodes: state.visitedNodes,
    learnedNodes: state.learnedNodes,
  }),
  onBranchChange(newBranchId) {
    const br = getBranchById(newBranchId);
    showToast(`进入 ${br.label}`);
  },
  onNodePass(node) {
    state.activeNodeId = node.id;
    const isNew = !state.visitedNodes[node.id];
    if (isNew) {
      state.visitedNodes[node.id] = getTodayKey();
      bumpActivity(state, 1);
      showToast(`已抵达并记录：${node.code} · ${node.title}`);
    } else {
      saveState(state);
    }
    spaceAudio.playArrivalChime(Boolean(state.learnedNodes[node.id]));
    syncHudCounters();
  },
  onNodeClick(nodeId) {
    openDrawer(nodeId);
  },
  onPoseChange(pose) {
    currentPose = pose;
    const br = getBranchById(pose.branchId);
    el.hudBranchLabel.textContent = br.label;

    // Sync top-header cruise option state
    el.autoWalkBtn?.classList.toggle("is-active", pose.autoWalk);
    el.autoWalkBtn?.setAttribute("aria-pressed", String(pose.autoWalk));
    if (el.autoWalkBtn) {
      el.autoWalkBtn.textContent = pose.autoWalk ? "巡航 · 开" : "巡航";
    }

    // Sync 2D curved map cursor
    map2d.update({
      branchId: pose.branchId,
      t: pose.t,
      visitedNodes: state.visitedNodes,
      learnedNodes: state.learnedNodes,
      activeNodeId: pose.nearestNode?.id || state.activeNodeId,
      nextBranchId: pose.nextBranchId,
    });

    // Dynamic borderless fork branch switcher (works at M9, A1, B2, C1!)
    const showFork = Boolean(pose.nearFork && pose.forkNodeId && FORK_MENUS[pose.forkNodeId] && !openNodeId);
    el.forkOverlay.hidden = !showFork;
    if (showFork) {
      if (renderedForkNodeId !== pose.forkNodeId) {
        renderedForkNodeId = pose.forkNodeId;
        renderForkOverlay(pose.forkNodeId);
      }
      const pal = BRANCH_PALETTE[state.theme || "dark"] || BRANCH_PALETTE.dark;
      el.forkOverlay.querySelectorAll(".fork-btn").forEach((btn) => {
        const isSel = btn.dataset.branch === pose.nextBranchId;
        const col = pal[btn.dataset.branch] || pal.main;
        btn.classList.toggle("is-selected", isSel);
        btn.style.setProperty("--fork-accent", col.hex);
      });
    } else {
      renderedForkNodeId = null;
    }

    // Sync audio dynamics with flight speed & active branch timbre
    const estSpeed = Math.abs(pose.s - lastSForAudio) / 0.06;
    lastSForAudio = pose.s;
    spaceAudio.setFlightState({
      speed: pose.autoWalk ? Math.max(18, estSpeed) : estSpeed,
      branchId: pose.branchId,
    });

    // Persist 3D walking position smoothly (throttled)
    const now = performance.now();
    if (now - lastSaveAt > 450) {
      lastSaveAt = now;
      state.roadPos = { branchId: pose.branchId, s: Number(pose.s.toFixed(2)) };
      saveState(state);
    }
  },
});

function syncHudCounters() {
  const visited = Object.keys(state.visitedNodes || {}).length;
  const learned = Object.keys(state.learnedNodes || {}).length;
  const total = NODES.length;
  el.popoverStat.textContent = `已抵达 ${visited} / ${total} · 已学 ${learned}`;
}
syncHudCounters();

// Support deep-linking from portal/papers/career pages: roadmap.html?node=m6(&open=1)
const urlParams = new URLSearchParams(window.location.search);
const deepNodeId = urlParams.get("node");
if (deepNodeId && NODES.some((n) => n.id === deepNodeId)) {
  const targetNode = getNodeById(deepNodeId);
  road.jumpToNode(deepNodeId);
  state.activeNodeId = deepNodeId;
  if (!state.visitedNodes[deepNodeId]) {
    state.visitedNodes[deepNodeId] = getTodayKey();
    bumpActivity(state, 1);
  } else {
    saveState(state);
  }
  syncHudCounters();
  showToast(`已直达 ${targetNode.code} · ${targetNode.title}`);
  if (urlParams.get("open") === "1") {
    requestAnimationFrame(() => openDrawer(deepNodeId));
  }
}

/* ---- Top HUD Controls ---- */
function updateAudioButtonUI(playing, pendingUnlock = false) {
  if (!el.toggleAudioBtn) return;
  el.toggleAudioBtn.classList.toggle("is-playing", playing);
  el.toggleAudioBtn.setAttribute("aria-pressed", String(playing));
  if (el.audioBtnLabel) {
    el.audioBtnLabel.textContent = playing ? "声景 · 开" : pendingUnlock ? "声景 · 待启" : "声景 · 关";
  }
}

let gestureListenersAttached = false;
const unlockEvents = ["pointerdown", "keydown", "wheel", "touchstart"];

function detachUnlockListeners() {
  if (!gestureListenersAttached) return;
  gestureListenersAttached = false;
  unlockEvents.forEach((evt) => window.removeEventListener(evt, handleFirstGesture, true));
}

async function handleFirstGesture(e) {
  // Let direct clicks on the toggle button be handled solely by its click handler
  if (e?.target && el.toggleAudioBtn?.contains(e.target)) return;
  if (state.audioMuted) {
    detachUnlockListeners();
    return;
  }
  const started = await spaceAudio.start();
  if (started) {
    detachUnlockListeners();
    updateAudioButtonUI(true, false);
  }
}

function attachUnlockListeners() {
  if (gestureListenersAttached || state.audioMuted) return;
  gestureListenersAttached = true;
  unlockEvents.forEach((evt) =>
    window.addEventListener(evt, handleFirstGesture, { capture: true, passive: true })
  );
}

// Default-ON soundscape: start immediately on entry; if browser blocks autoplay,
// arm one-shot unlock so ANY first interaction seamlessly fades music in.
(async () => {
  if (state.audioMuted) {
    updateAudioButtonUI(false, false);
    return;
  }
  const started = await spaceAudio.start();
  if (started) {
    updateAudioButtonUI(true, false);
  } else {
    updateAudioButtonUI(false, true);
    attachUnlockListeners();
  }
})();

el.toggleAudioBtn?.addEventListener("click", async () => {
  detachUnlockListeners();
  if (spaceAudio.isPlaying()) {
    spaceAudio.stop();
    state.audioMuted = true;
    saveState(state);
    updateAudioButtonUI(false, false);
    showToast("已关闭声景（下次进入将保持静音）");
  } else {
    state.audioMuted = false;
    saveState(state);
    const playing = await spaceAudio.start();
    updateAudioButtonUI(playing, !playing);
    if (playing) {
      showToast("已开启原创深空氛围声景（72 BPM）");
    } else {
      attachUnlockListeners();
    }
  }
});

el.volumeSlider?.addEventListener("input", (e) => {
  spaceAudio.setVolume(Number(e.target.value) / 100);
});

el.toggleMapExpandBtn.addEventListener("click", () => {
  const expanded = el.mapHud.classList.toggle("is-expanded");
  el.toggleMapExpandBtn.textContent = expanded ? "收起地图" : "展开地图";
});

el.toggleThemeBtn.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState(state);
  applyTheme(state.theme);
  road.setTheme(state.theme);
  map2d.setTheme(state.theme);
  if (renderedForkNodeId) renderForkOverlay(renderedForkNodeId);
});

el.menuBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  const next = el.menuPopover.hidden;
  el.menuPopover.hidden = !next;
  el.menuBtn.setAttribute("aria-expanded", String(next));
});

document.addEventListener("click", () => {
  el.menuPopover.hidden = true;
  el.menuBtn.setAttribute("aria-expanded", "false");
});

el.menuPopover.addEventListener("click", (e) => e.stopPropagation());

el.exportBtn.addEventListener("click", () => {
  exportStateJson(state);
  el.menuPopover.hidden = true;
  showToast("已导出本地进度 JSON 备份");
});

el.importInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    state = await importStateJson(file);
    applyTheme(state.theme);
    road.setTheme(state.theme);
    road.jumpToNode(state.activeNodeId || "m1");
    syncHudCounters();
    showToast("备份已导入，进度已恢复");
  } catch {
    showToast("导入失败：请选择有效的 JSON 备份文件");
  } finally {
    e.target.value = "";
    el.menuPopover.hidden = true;
  }
});

el.resetPosBtn.addEventListener("click", () => {
  road.resetPosition();
  state.roadPos = { branchId: "main", s: 0 };
  state.activeNodeId = "m1";
  saveState(state);
  el.menuPopover.hidden = true;
  showToast("已回到起点 M1");
});

el.resetAllBtn.addEventListener("click", () => {
  if (!window.confirm("确定清空所有已经过、已学完节点及草稿吗？")) return;
  state = resetState();
  applyTheme(state.theme);
  road.setTheme(state.theme);
  road.resetPosition();
  syncHudCounters();
  el.menuPopover.hidden = true;
  showToast("已清空全部本地记录");
});

/* ---- Dynamic Fork Branch Choice (M9 / A1 / B2 / C1) ---- */
function renderForkOverlay(forkNodeId) {
  const menu = FORK_MENUS[forkNodeId];
  if (!menu) return;
  const pal = BRANCH_PALETTE[state.theme || "dark"] || BRANCH_PALETTE.dark;
  el.forkOverlay.innerHTML = `
    <div class="fork-title">${menu.title}</div>
    <div class="fork-choices ${menu.choices.length > 3 ? "is-dense" : ""}">
      ${menu.choices
        .map((ch) => {
          const col = pal[ch.branchId] || pal.main;
          return `
            <button type="button" class="fork-btn" data-branch="${ch.branchId}" style="--fork-accent:${col.hex}">
              <span class="fork-name">${ch.label}</span>
              ${ch.hint ? `<span class="fork-hint">${ch.hint}</span>` : ""}
            </button>`;
        })
        .join("")}
    </div>
  `;
  el.forkOverlay.querySelectorAll(".fork-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const brId = btn.dataset.branch;
      el.forkOverlay.querySelectorAll(".fork-btn").forEach((b) =>
        b.classList.toggle("is-selected", b.dataset.branch === brId)
      );
      road.enterBranch(brId);
      const br = getBranchById(brId);
      showToast(`跃迁进入 ${br.shortLabel}`);
    });
  });
}

/* ---- Navigation Controls (Wheel + Edge Chevrons + Top Cruise Option) ---- */
el.autoWalkBtn?.addEventListener("click", () => {
  road.setAutoWalk(!currentPose.autoWalk);
});

el.prevNodeBtn?.addEventListener("click", () => {
  const target = getNeighborNode(-1);
  road.jumpToNode(target.id);
  state.activeNodeId = target.id;
  saveState(state);
});

el.nextNodeBtn?.addEventListener("click", () => {
  const target = getNeighborNode(1);
  road.jumpToNode(target.id);
  state.activeNodeId = target.id;
  if (!state.visitedNodes[target.id]) {
    state.visitedNodes[target.id] = getTodayKey();
    bumpActivity(state, 1);
  } else {
    saveState(state);
  }
  syncHudCounters();
});

/* ---- Slide-Over Milestone Explanation Drawer ---- */
function getEffectiveNote(node) {
  return state.draftNotes[node.id] !== undefined ? state.draftNotes[node.id] : node.note;
}

function openDrawer(nodeId) {
  const idx = NODES.findIndex((n) => n.id === nodeId);
  if (idx === -1) return;
  openNodeId = nodeId;
  isEditMode = false;
  road.setAutoWalk(false);

  if (!state.visitedNodes[nodeId]) {
    state.visitedNodes[nodeId] = getTodayKey();
    bumpActivity(state, 1);
    syncHudCounters();
  }
  state.activeNodeId = nodeId;
  saveState(state);

  renderDrawer(idx);
  el.drawerBackdrop.hidden = false;
  el.drawer.hidden = false;
  el.drawerBody.scrollTop = 0;
  document.body.classList.add("has-drawer");
}

function closeDrawer() {
  openNodeId = null;
  isEditMode = false;
  el.drawerBackdrop.hidden = true;
  el.drawer.hidden = true;
  document.body.classList.remove("has-drawer");
}

function renderDrawer(idx) {
  const node = NODES[idx];
  const br = getBranchById(node.branchId);
  const learned = Boolean(state.learnedNodes[node.id]);
  const hasDraft = state.draftNotes[node.id] !== undefined;

  el.drawerIndex.textContent = `NODE ${node.code} · ${idx + 1} / ${NODES.length}`;
  el.drawerPrevBtn.disabled = idx === 0;
  el.drawerNextBtn.disabled = idx === NODES.length - 1;
  el.drawerCode.textContent = `${node.code} · ${node.yearSlot}`;
  el.drawerBranch.textContent = br.label;
  el.drawerTitle.textContent = node.title;
  el.drawerSubtitle.textContent = node.subtitle;
  el.drawerSummary.textContent = node.summary;

  el.drawerReadView.hidden = isEditMode;
  el.drawerEditView.hidden = !isEditMode;
  el.drawerEditToggle.textContent = isEditMode ? "返回阅读" : "编辑讲解草稿";
  el.drawerDraftBadge.hidden = !hasDraft;

  const md = getEffectiveNote(node);
  el.drawerContent.innerHTML = renderMarkdown(md);
  if (isEditMode) {
    el.draftTextarea.value = md;
    el.draftPreview.innerHTML = renderMarkdown(md);
  }

  el.drawerLearnedBtn.textContent = learned ? "已学完 ✓（点击取消）" : "标记为已学完";
  el.drawerLearnedBtn.className = learned ? "btn btn-ghost" : "btn btn-primary";
  el.drawerLearnedDesc.textContent = learned
    ? `你已于 ${state.learnedNodes[node.id]} 完成本节点打卡。`
    : "经过时已自动记录「已经过」，读完后点击按钮点亮橙色节点。";
}

el.drawerBackdrop.addEventListener("click", closeDrawer);
el.drawerCloseBtn.addEventListener("click", closeDrawer);

el.drawerContinueWalkBtn.addEventListener("click", () => {
  closeDrawer();
  road.setAutoWalk(true);
});

el.drawerPrevBtn.addEventListener("click", () => {
  const idx = getOrderedNavIndex(openNodeId);
  if (idx > 0) {
    const prev = NODES[idx - 1];
    road.jumpToNode(prev.id);
    openDrawer(prev.id);
  }
});

el.drawerNextBtn.addEventListener("click", () => {
  const idx = getOrderedNavIndex(openNodeId);
  if (idx >= 0 && idx < NODES.length - 1) {
    const next = NODES[idx + 1];
    road.jumpToNode(next.id);
    openDrawer(next.id);
  }
});

el.drawerEditToggle.addEventListener("click", () => {
  const idx = getOrderedNavIndex(openNodeId);
  if (idx === -1) return;
  isEditMode = !isEditMode;
  renderDrawer(idx);
});

el.draftTextarea.addEventListener("input", () => {
  el.draftPreview.innerHTML = renderMarkdown(el.draftTextarea.value);
});

el.saveDraftBtn.addEventListener("click", () => {
  if (!openNodeId) return;
  state.draftNotes[openNodeId] = el.draftTextarea.value;
  bumpActivity(state, 1);
  isEditMode = false;
  renderDrawer(getOrderedNavIndex(openNodeId));
  showToast("草稿已保存至浏览器本地");
});

el.copySnippetBtn.addEventListener("click", async () => {
  if (!openNodeId) return;
  const esc = el.draftTextarea.value.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
  const snippet = `// 替换 js/roadmap-data.js 中 id: "${openNodeId}" 的 note 字段：\nnote: \`\n${esc}\n\`,`;
  try {
    await navigator.clipboard.writeText(snippet);
    showToast("已复制片段，可粘贴到 js/roadmap-data.js");
  } catch {
    showToast("请手动全选文本框复制");
  }
});

el.restoreDefaultBtn.addEventListener("click", () => {
  if (!openNodeId) return;
  delete state.draftNotes[openNodeId];
  saveState(state);
  isEditMode = false;
  renderDrawer(getOrderedNavIndex(openNodeId));
  showToast("已恢复骨架占位模板");
});

el.drawerLearnedBtn.addEventListener("click", () => {
  if (!openNodeId) return;
  if (state.learnedNodes[openNodeId]) {
    delete state.learnedNodes[openNodeId];
    saveState(state);
    showToast("已取消「已学完」标记");
  } else {
    state.learnedNodes[openNodeId] = getTodayKey();
    bumpActivity(state, 2);
    spaceAudio.playArrivalChime(true);
    showToast("已点亮橙色节点，完成学习打卡！");
  }
  syncHudCounters();
  renderDrawer(getOrderedNavIndex(openNodeId));
});

// Global shortcuts for roadmap page
window.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.key === "Escape" && openNodeId) {
    closeDrawer();
  } else if ((e.key === "e" || e.key === "E") && !openNodeId && currentPose.nearestNode) {
    openDrawer(currentPose.nearestNode.id);
  }
});
