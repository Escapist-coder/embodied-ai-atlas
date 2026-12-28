import { SITE_CONFIG, getNodeById } from "./roadmap-data.js?v=25";

export function escapeHtml(raw) {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderNodeChips(nodeIds = []) {
  if (!nodeIds.length) return "";
  return nodeIds
    .map((id) => {
      const node = getNodeById(id);
      return `<a href="./roadmap.html?node=${encodeURIComponent(node.id)}" class="node-chip" title="直达 3D 站点：${escapeHtml(node.title)}">${escapeHtml(node.code)}</a>`;
    })
    .join("");
}

export function initSharedShell({ scrollHeader = false } = {}) {
  const header = document.getElementById("siteHeader");
  if (scrollHeader && header) {
    window.addEventListener(
      "scroll",
      () => header.classList.toggle("is-scrolled", window.scrollY > 24),
      { passive: true }
    );
  }

  // Mobile nav drawer toggle
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Optional live GitHub Star count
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
    }
  }
}
