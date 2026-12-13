/* ==========================================================
   Shared code: loads site + project data, renders header/footer,
   and a small Markdown renderer for project descriptions.
   You normally never need to edit this file.
   ========================================================== */

const Site = (() => {
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function formatDate(d) {
    if (!d) return "";
    const [y, m] = String(d).split("-");
    return m ? `${MONTHS[parseInt(m, 10) - 1]} ${y}` : y;
  }

  async function getJSON(url) {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
    return res.json();
  }

  async function getText(url) {
    const res = await fetch(url, { cache: "no-cache" });
    return res.ok ? res.text() : "";
  }

  // Paths inside project.json are relative to that project's folder,
  // unless they are full URLs or start with "/".
  function resolve(project, path) {
    if (!path) return "";
    if (/^(https?:)?\/\//.test(path) || path.startsWith("/")) return path;
    return `projects/${project.slug}/${path}`;
  }

  async function loadAll() {
    const [site, index] = await Promise.all([getJSON("data/site.json"), getJSON("projects/index.json")]);
    const slugs = index.projects || [];
    const loaded = await Promise.all(
      slugs.map(slug =>
        getJSON(`projects/${slug}/project.json`)
          .then(p => ({ ...p, slug }))
          .catch(err => { console.warn(err.message); return null; })
      )
    );
    const projects = loaded
      .filter(p => p && !p.hidden)
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    return { site, projects };
  }

  function renderHeader(site) {
    const el = document.getElementById("site-header");
    if (!el) return;
    const initials = site.shortName || site.name;
    el.innerHTML = `
      <div class="wrap">
        <a class="brand" href="index.html">${esc(initials)}<span>_</span></a>
        <nav class="site-nav" aria-label="Main">
          <a href="index.html#projects">Projects</a>
          <a href="index.html#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </div>`;
  }

  function linkButtons(links = [], primaryFirst = false) {
    return links
      .map((l, i) => `<a class="btn${primaryFirst && i === 0 ? " primary" : ""}" href="${esc(l.url)}"
        ${/^mailto:/.test(l.url) ? "" : 'target="_blank" rel="noopener"'}>${esc(l.label)} ↗</a>`)
      .join("");
  }

  function renderFooter(site) {
    const el = document.getElementById("contact");
    if (!el) return;
    el.innerHTML = `
      <div class="wrap">
        <div>
          <h2>${esc(site.contactHeading || "Let's build something.")}</h2>
          <div class="hero-links">${linkButtons(site.links, true)}</div>
        </div>
        <small>© ${new Date().getFullYear()} ${esc(site.name)}</small>
      </div>`;
  }

  function tagList(tags = []) {
    return `<ul class="tags">${tags.map(t => `<li class="tag">${esc(t)}</li>`).join("")}</ul>`;
  }

  /* ---------- Minimal Markdown ----------
     Supports: # headings, paragraphs, - / 1. lists, ``` code blocks,
     > quotes, **bold**, *italic*, `code`, [links](url), ![images](url). */
  function inline(text, project) {
    let s = esc(text);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) =>
      `<img src="${esc(resolve(project, src))}" alt="${alt}" loading="lazy">`);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    return s;
  }

  function markdown(md, project) {
    const lines = md.replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^```/.test(line)) {
        const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        out.push(`<pre><code>${esc(buf.join("\n"))}</code></pre>`);
        continue;
      }
      const h = line.match(/^(#{1,4})\s+(.*)$/);
      if (h) {
        // "#" in a description becomes h2, since the page title is the h1
        const level = Math.min(h[1].length + 1, 4);
        out.push(`<h${level}>${inline(h[2], project)}</h${level}>`);
        i++;
        continue;
      }
      if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
        const ordered = /^\s*\d+\./.test(line);
        const items = [];
        while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
          items.push(`<li>${inline(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""), project)}</li>`);
          i++;
        }
        out.push(ordered ? `<ol>${items.join("")}</ol>` : `<ul>${items.join("")}</ul>`);
        continue;
      }
      if (/^>\s?/.test(line)) {
        const buf = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
        out.push(`<blockquote><p>${inline(buf.join(" "), project)}</p></blockquote>`);
        continue;
      }
      if (!line.trim()) { i++; continue; }
      const buf = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>|\s*([-*]|\d+\.)\s)/.test(lines[i])) {
        buf.push(lines[i++]);
      }
      out.push(`<p>${inline(buf.join(" "), project)}</p>`);
    }
    return out.join("\n");
  }

  function showError(container, err) {
    console.error(err);
    container.innerHTML = `<p class="loading">Couldn't load content: ${esc(err.message)}.<br>
      If you opened this file directly, run a local server instead (see README).</p>`;
  }

  return { esc, formatDate, getText, resolve, loadAll, renderHeader, renderFooter, linkButtons, tagList, markdown, showError };
})();
