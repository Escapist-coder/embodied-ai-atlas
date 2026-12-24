/**
 * 轻量级安全 Markdown 渲染器（零依赖）
 * - 先做 HTML 转义，防止 XSS
 * - 支持：h2/h3/h4 标题、加粗、斜体、行内代码、代码块、引用块、无序/有序列表、链接、分割线
 */

function escapeHtml(raw) {
  return String(raw)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeUrl(url) {
  const trimmed = url.trim();
  if (/^(https?:\/\/|mailto:|#|\.{1,2}\/)/i.test(trimmed)) {
    return trimmed;
  }
  return "#";
}

function renderInline(escaped) {
  let out = escaped;
  // Inline code
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  // Links [text](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const safeHref = sanitizeUrl(url.replace(/&amp;/g, "&"));
    return `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  // Bold **text**
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // Italic *text*
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
  return out;
}

export function renderMarkdown(source) {
  if (!source || !source.trim()) {
    return "<p><em>暂无讲解内容。点击右上角「编辑讲解草稿」开始撰写。</em></p>";
  }

  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let inCode = false;
  let codeLang = "";
  let codeBuffer = [];
  let listType = null;
  let listItems = [];
  let quoteLines = [];
  let paraLines = [];

  const flushParagraph = () => {
    if (!paraLines.length) return;
    blocks.push(`<p>${paraLines.map((l) => renderInline(escapeHtml(l))).join("<br />")}</p>`);
    paraLines = [];
  };

  const flushList = () => {
    if (!listType || !listItems.length) return;
    const tag = listType;
    const itemsHtml = listItems.map((item) => `<li>${renderInline(escapeHtml(item))}</li>`).join("");
    blocks.push(`<${tag}>${itemsHtml}</${tag}>`);
    listType = null;
    listItems = [];
  };

  const flushQuote = () => {
    if (!quoteLines.length) return;
    const inner = quoteLines.map((l) => renderInline(escapeHtml(l))).join("<br />");
    blocks.push(`<blockquote>${inner}</blockquote>`);
    quoteLines = [];
  };

  for (const rawLine of lines) {
    const line = rawLine;

    if (line.trim().startsWith("```")) {
      flushParagraph();
      flushList();
      flushQuote();
      if (!inCode) {
        inCode = true;
        codeLang = line.trim().slice(3).trim();
        codeBuffer = [];
      } else {
        const langAttr = codeLang ? ` class="language-${escapeHtml(codeLang)}"` : "";
        blocks.push(`<pre><code${langAttr}>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`);
        inCode = false;
        codeLang = "";
        codeBuffer = [];
      }
      continue;
    }

    if (inCode) {
      codeBuffer.push(line);
      continue;
    }

    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      flushQuote();
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      flushParagraph();
      flushList();
      flushQuote();
      blocks.push("<hr />");
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      flushQuote();
      const level = Math.min(4, Math.max(2, headingMatch[1].length));
      blocks.push(`<h${level}>${renderInline(escapeHtml(headingMatch[2]))}</h${level}>`);
      continue;
    }

    if (trimmed.startsWith(">")) {
      flushParagraph();
      flushList();
      quoteLines.push(trimmed.replace(/^>\s?/, ""));
      continue;
    } else {
      flushQuote();
    }

    const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      flushParagraph();
      if (listType && listType !== "ul") flushList();
      listType = "ul";
      listItems.push(ulMatch[1]);
      continue;
    }

    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      flushParagraph();
      if (listType && listType !== "ol") flushList();
      listType = "ol";
      listItems.push(olMatch[1]);
      continue;
    }

    flushList();
    paraLines.push(trimmed);
  }

  if (inCode) {
    blocks.push(`<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`);
  }
  flushParagraph();
  flushList();
  flushQuote();

  return blocks.join("\n");
}
