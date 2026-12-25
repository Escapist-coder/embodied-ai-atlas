import { NODES, BRANCHES, FORK_Z, getBranchById, getNodeById } from "./roadmap-data.js?v=14";
import {
  loadState,
  saveState,
  bumpActivity,
  getTodayKey,
  exportStateJson,
  importStateJson,
  resetState,
} from "./store.js?v=14";
import { createMap2D } from "./map2d.js?v=14";
import { createRoad3D } from "./road3d.js?v=14";
import { renderMarkdown } from "./markdown.js?v=14";
import { createSpaceAudio } from "./audio.js?v=14";

let state = loadState();
let openNodeId = null;
let isEditMode = false;
let currentPose = {
  branchId: state.roadPos?.branchId || "main",
  s: state.roadPos?.s || 0,
  t: 0,
  nextBranchId: "branch-a",
  nearestNode: null,
  nearFork: false,
  autoWalk: false,
};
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
  nodePrompt: document.getElementById("nodePrompt"),
  promptCode: document.getElementById("promptCode"),
  promptTitle: document.getElementById("promptTitle"),
  promptSubtitle: document.getElementById("promptSubtitle"),
  promptOpenBtn: document.getElementById("promptOpenBtn"),
  forkOverlay: document.getElementById("forkOverlay"),
  telemetryPos: document.getElementById("telemetryPos"),
  telemetryProgress: document.getElementById("telemetryProgress"),
  prevNodeBtn: document.getElementById("prevNodeBtn"),
  holdBackBtn: document.getElementById("holdBackBtn"),
  autoWalkBtn: document.getElementById("autoWalkBtn"),
  holdFwdBtn: document.getElementById("holdFwdBtn"),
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

    const absMeters = pose.branchId === "main" ? pose.s : FORK_Z + pose.s;
    el.telemetryPos.textContent = `POS ${String(Math.round(absMeters)).padStart(3, "0")}m`;

    // Sync auto walk visual
    el.autoWalkBtn.classList.toggle("is-active", pose.autoWalk);
    el.autoWalkBtn.textContent = pose.autoWalk ? "暂停巡航 ❚❚" : "自动巡航 ▸";

    // Sync 2D curved map cursor
    map2d.update({
      branchId: pose.branchId,
      t: pose.t,
      visitedNodes: state.visitedNodes,
      learnedNodes: state.learnedNodes,
      activeNodeId: pose.nearestNode?.id || state.activeNodeId,
      nextBranchId: pose.nextBranchId,
    });

    // Nearest milestone prompt
    if (pose.nearestNode && !openNodeId) {
      el.promptCode.textContent = pose.nearestNode.code;
      el.promptTitle.textContent = pose.nearestNode.title;
      el.promptSubtitle.textContent = pose.nearestNode.isFork
        ? "分叉路口 · 可在上方选择分支或按 E 查看说明"
        : "按 E 或点击右侧按钮展开讲解";
      el.nodePrompt.hidden = false;
    } else {
      el.nodePrompt.hidden = true;
    }

    // Fork junction selector overlay
    const showFork = pose.nearFork && !openNodeId;
    el.forkOverlay.hidden = !showFork;
    if (showFork) {
      el.forkOverlay.querySelectorAll(".fork-btn").forEach((btn) => {
        btn.classList.toggle("is-selected", btn.dataset.branch === pose.nextBranchId);
      });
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
    el.telemetryProgress.textContent = `已达 ${visited}/${total}`;
    el.popoverStat.textContent = `已抵达 ${visited} / ${total} · 已学 ${learned}`;
}
syncHudCounters();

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

/* ---- Fork Branch Choice ---- */
el.forkOverlay.querySelectorAll(".fork-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const brId = btn.dataset.branch;
    road.setNextBranch(brId);
    el.forkOverlay.querySelectorAll(".fork-btn").forEach((b) =>
      b.classList.toggle("is-selected", b.dataset.branch === brId)
    );
    const br = getBranchById(brId);
    showToast(`已切换下一段路线：${br.shortLabel}（继续向前走即可进入）`);
  });
});

/* ---- Bottom Walk Controls ---- */
el.autoWalkBtn.addEventListener("click", () => {
  road.setAutoWalk(!currentPose.autoWalk);
});

const bindHold = (btn, dir) => {
  btn.addEventListener("pointerdown", () => road.setHoldMove(dir));
  btn.addEventListener("pointerup", () => road.setHoldMove(0));
  btn.addEventListener("pointerleave", () => road.setHoldMove(0));
  btn.addEventListener("pointercancel", () => road.setHoldMove(0));
};
bindHold(el.holdFwdBtn, 1);
bindHold(el.holdBackBtn, -1);

el.prevNodeBtn.addEventListener("click", () => {
  const target = getNeighborNode(-1);
  road.jumpToNode(target.id);
  state.activeNodeId = target.id;
  saveState(state);
});

el.nextNodeBtn.addEventListener("click", () => {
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

el.promptOpenBtn.addEventListener("click", () => {
  if (currentPose.nearestNode) openDrawer(currentPose.nearestNode.id);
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
