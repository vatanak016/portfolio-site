/* Home page: hero, featured projects, filterable grid, about. */
(async () => {
  const { esc, formatDate, resolve, tagList, linkButtons } = Site;
  let data;
  try {
    data = await Site.loadAll();
  } catch (err) {
    Site.showError(document.getElementById("hero"), err);
    return;
  }
  const { site, projects } = data;

  document.title = `${site.name} | ${site.role || "Portfolio"}`;
  Site.renderHeader(site);
  Site.renderFooter(site);

  // ---------- Hero ----------
  document.getElementById("hero").innerHTML = `
    <p class="eyebrow">${esc(site.eyebrow || "")}</p>
    <h1>${esc(site.tagline || site.name)}</h1>
    <p class="lede">${esc(site.intro || "")}</p>
    <div class="hero-links">
      <a class="btn primary" href="#projects">View projects</a>
      ${linkButtons(site.links)}
    </div>`;

  const link = p => `project.html?p=${encodeURIComponent(p.slug)}`;
  const status = p => (p.status ? `<span class="status">${esc(p.status)}</span>` : "");

  // ---------- Featured ----------
  const featured = projects.filter(p => p.featured).slice(0, site.maxFeatured || 4);
  const featuredSection = document.getElementById("featured");
  if (!featured.length) featuredSection.hidden = true;
  document.getElementById("featured-list").innerHTML = featured.map(p => `
    <a class="feature" href="${link(p)}">
      <div class="media"><img src="${esc(resolve(p, p.cover))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"></div>
      <div class="body">
        <div class="meta"><span>${esc(formatDate(p.date))}</span>${status(p)}</div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary || "")}</p>
        ${tagList(p.tags)}
        <span class="more">Read case study →</span>
      </div>
    </a>`).join("");

  // ---------- Grid + filters ----------
  const grid = document.getElementById("project-grid");
  const empty = document.getElementById("empty");
  const count = document.getElementById("project-count");
  const search = document.getElementById("search");
  const filterEl = document.getElementById("tag-filter");

  const freq = {};
  projects.forEach(p => (p.tags || []).forEach(t => (freq[t] = (freq[t] || 0) + 1)));
  const topTags = Object.keys(freq).sort((a, b) => freq[b] - freq[a] || a.localeCompare(b)).slice(0, site.maxFilterTags || 10);

  let activeTag = "All";
  filterEl.innerHTML = ["All", ...topTags]
    .map(t => `<button class="chip" type="button" data-tag="${esc(t)}" aria-pressed="${t === "All"}">${esc(t)}</button>`)
    .join("");

  function card(p) {
    return `
      <a class="card" href="${link(p)}">
        <div class="media"><img src="${esc(resolve(p, p.cover))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"></div>
        <div class="body">
          <div class="meta"><span>${esc(formatDate(p.date))}</span>${status(p)}</div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.summary || "")}</p>
          ${tagList(p.tags)}
        </div>
      </a>`;
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const list = projects.filter(p => {
      const tagOk = activeTag === "All" || (p.tags || []).includes(activeTag);
      const hay = [p.title, p.summary, ...(p.tags || [])].join(" ").toLowerCase();
      return tagOk && (!q || hay.includes(q));
    });
    grid.innerHTML = list.map(card).join("");
    empty.hidden = list.length > 0;
    count.textContent = `${list.length} / ${projects.length}`;
  }

  filterEl.addEventListener("click", e => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    activeTag = btn.dataset.tag;
    filterEl.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-pressed", b === btn));
    render();
  });
  search.addEventListener("input", render);
  render();

  // ---------- About ----------
  const bio = (site.bio || []).map(p => `<p>${esc(p)}</p>`).join("");
  const timeline = (site.experience || []).length
    ? `<ul class="timeline">${site.experience.map(x => `
        <li><span class="when">${esc(x.when)}</span>
        <span class="what"><strong>${esc(x.title)}</strong><span>${esc(x.detail || "")}</span></span></li>`).join("")}</ul>`
    : "";
  const skills = (site.skills || []).map(g => `
    <div class="skill-group"><h4>${esc(g.group)}</h4>${tagList(g.items)}</div>`).join("");
  document.getElementById("about-body").innerHTML = `
    <div class="bio">${bio}${timeline}</div>
    <div>${skills}</div>`;
})();
