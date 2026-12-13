/* Project detail page: project.html?p=<folder-name> */
(async () => {
  const { esc, formatDate, resolve, tagList, linkButtons } = Site;
  const main = document.getElementById("project");
  const slug = new URLSearchParams(location.search).get("p");

  let data;
  try {
    data = await Site.loadAll();
  } catch (err) {
    Site.showError(main, err);
    return;
  }
  const { site, projects } = data;
  Site.renderHeader(site);
  Site.renderFooter(site);

  const idx = projects.findIndex(p => p.slug === slug);
  if (idx === -1) {
    main.innerHTML = `<p class="loading">Project not found. <a href="index.html#projects">Back to all projects</a></p>`;
    return;
  }
  const p = projects[idx];
  document.title = `${p.title} | ${site.name}`;

  const isVideo = src => /\.(mp4|webm|mov|m4v)$/i.test(src || "");
  const description = await Site.getText(resolve(p, p.description || "description.md"));

  // ---------- Media ----------
  const media = p.media || [];
  const images = []; // for the lightbox
  const mediaHTML = media.map(m => {
    const cap = m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : "";
    if (m.youtube) {
      return `<figure class="video-item"><div class="frame wide">
        <iframe src="https://www.youtube-nocookie.com/embed/${esc(m.youtube)}" title="${esc(m.caption || p.title)}"
          loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>${cap}</figure>`;
    }
    const src = resolve(p, m.src);
    if (isVideo(m.src)) {
      const poster = m.poster ? ` poster="${esc(resolve(p, m.poster))}"` : "";
      return `<figure class="video-item"><div class="frame wide">
        <video src="${esc(src)}"${poster} controls preload="metadata" playsinline></video></div>${cap}</figure>`;
    }
    const n = images.push({ src, caption: m.caption || "" }) - 1;
    return `<figure><button class="frame" type="button" data-lb="${n}" aria-label="Enlarge image">
      <img src="${esc(src)}" alt="${esc(m.alt || m.caption || "")}" loading="lazy"></button>${cap}</figure>`;
  }).join("");

  // ---------- Facts sidebar ----------
  const facts = [
    ["Date", formatDate(p.date) + (p.endDate ? ` – ${formatDate(p.endDate)}` : "")],
    ["Status", p.status],
    ["My role", p.role],
    ["Team", p.team],
    ["Course / context", p.context],
  ].filter(([, v]) => v && String(v).trim());

  const cover = p.cover
    ? `<div class="cover">${isVideo(p.cover)
        ? `<video src="${esc(resolve(p, p.cover))}" autoplay muted loop playsinline></video>`
        : `<img src="${esc(resolve(p, p.cover))}" alt="">`}</div>`
    : "";

  const prev = projects[idx - 1], next = projects[idx + 1];
  const pager = `
    <nav class="pager" aria-label="More projects">
      ${prev ? `<a href="project.html?p=${encodeURIComponent(prev.slug)}"><span class="dir">← Newer</span>${esc(prev.title)}</a>` : ""}
      ${next ? `<a class="next" href="project.html?p=${encodeURIComponent(next.slug)}"><span class="dir">Older →</span>${esc(next.title)}</a>` : ""}
    </nav>`;

  main.innerHTML = `
    <a class="back" href="index.html#projects">← All projects</a>
    <div class="project-head">
      <div class="meta"><span>${esc(formatDate(p.date))}</span>${p.status ? `<span class="status">${esc(p.status)}</span>` : ""}</div>
      <h1>${esc(p.title)}</h1>
      <p class="summary">${esc(p.summary || "")}</p>
      ${tagList(p.tags)}
      ${(p.links || []).length ? `<div class="links">${linkButtons(p.links, true)}</div>` : ""}
    </div>
    ${cover}
    <div class="project-body">
      <article class="prose">${description ? Site.markdown(description, p) : ""}</article>
      <aside class="facts">${facts.map(([k, v]) => `<div class="fact"><h4>${esc(k)}</h4><p>${esc(v)}</p></div>`).join("")}</aside>
    </div>
    ${media.length ? `<section class="gallery-section">
      <div class="section-head"><span class="kicker">Media</span><h2>Photos &amp; video</h2></div>
      <div class="gallery">${mediaHTML}</div></section>` : ""}
    ${pager}`;

  // ---------- Lightbox ----------
  const lb = document.getElementById("lightbox");
  const lbImg = lb.querySelector("img");
  const lbCap = lb.querySelector("figcaption");
  let cur = 0;
  const show = i => {
    cur = (i + images.length) % images.length;
    lbImg.src = images[cur].src;
    lbImg.alt = images[cur].caption;
    lbCap.textContent = images[cur].caption;
  };
  const open = i => { show(i); lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ""; };

  main.addEventListener("click", e => {
    const b = e.target.closest("[data-lb]");
    if (b) open(Number(b.dataset.lb));
  });
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", () => show(cur - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => show(cur + 1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(cur - 1);
    if (e.key === "ArrowRight") show(cur + 1);
  });
})();
