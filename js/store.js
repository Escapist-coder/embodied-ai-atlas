/**
 * =========================================================================
 * 统一本地状态存储（零服务器，跨 index / prerequisites / roadmap 共享）
 * =========================================================================
 * 保存内容：
 * - roadPos: 3D 演进路线当前所在位置 { branchId, s }（s 为该分支曲线上的弧长进度 0..length）
 * - visitedNodes: 已经走过/经过的里程碑节点 ID -> 首次经过日期
 * - learnedNodes: 手动标记「已学完」的里程碑节点 ID -> 日期
 * - activeNodeId: 最近停靠的节点 ID
 * - draftNotes: 讲解草稿覆盖（Markdown）
 * - personalNotes: 个人随笔
 * - prereqChecked: 前置知识占位打卡状态
 * - checkinDays / activityLog: 打卡日历基础数据
 */

const STORAGE_KEY = "embodied_atlas_v4_state";

export function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function createEmptyState() {
  return {
    roadPos: {
      branchId: "main",
      s: 0,
    },
    activeNodeId: "m1",
    visitedNodes: { m1: getTodayKey() },
    learnedNodes: {},
    draftNotes: {},
    personalNotes: {},
    prereqChecked: {},
    topicsChecked: {},
    autumnChecked: {},
    papersRead: {},
    savedProjects: {},
    checkinDays: {},
    activityLog: {},
    theme: "dark", // "dark" (深空星轨，默认) | "light" (星昼银白)
    audioMuted: false, // 默认开启声景；仅当用户主动关闭后保持静音
  };
}

const LEGACY_BRANCH_MAP = {
  "branch-a": "vla",
  "branch-b": "wam",
  "branch-c": "rua",
  "wam-cas": "wam-render",
  "wam-joint": "wam-latent",
  "rua-harness": "rua-amp",
  "rua-train": "rua-native",
  "rl-manip": "main",
  "rl-loco": "main",
  data: "main",
};

const VALID_BRANCH_IDS = new Set([
  "main", "vla", "vla-flow", "vla-disc",
  "wam", "wam-render", "wam-latent", "wam-novid",
  "rua", "rua-tool", "rua-amp", "rua-native",
  "converge",
]);

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw);
    const base = createEmptyState();
    const rawBranch = parsed.roadPos?.branchId;
    const mappedBranch = LEGACY_BRANCH_MAP[rawBranch] || rawBranch;
    const safeBranch = VALID_BRANCH_IDS.has(mappedBranch) ? mappedBranch : "main";
    const safeS = safeBranch === rawBranch ? (parsed.roadPos?.s ?? 0) : 0;
    return {
      ...base,
      ...parsed,
      roadPos: { branchId: safeBranch, s: safeS },
      visitedNodes: { ...base.visitedNodes, ...(parsed.visitedNodes || {}) },
      learnedNodes: parsed.learnedNodes || {},
      draftNotes: parsed.draftNotes || {},
      personalNotes: parsed.personalNotes || {},
      prereqChecked: parsed.prereqChecked || {},
      topicsChecked: parsed.topicsChecked || {},
      autumnChecked: parsed.autumnChecked || {},
      papersRead: parsed.papersRead || {},
      savedProjects: parsed.savedProjects || {},
      checkinDays: parsed.checkinDays || {},
      activityLog: parsed.activityLog || {},
    };
  } catch {
    return createEmptyState();
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded — caller can prompt export
  }
}

export function bumpActivity(state, amount = 1) {
  const today = getTodayKey();
  state.activityLog[today] = (state.activityLog[today] || 0) + amount;
  saveState(state);
}

export function exportStateJson(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `embodied-atlas-progress-${getTodayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importStateJson(file) {
  const text = await file.text();
  const parsed = JSON.parse(text);
  const base = createEmptyState();
  const merged = {
    ...base,
    ...parsed,
    roadPos: { ...base.roadPos, ...(parsed.roadPos || {}) },
  };
  saveState(merged);
  return merged;
}

export function resetState() {
  const fresh = createEmptyState();
  saveState(fresh);
  return fresh;
}
