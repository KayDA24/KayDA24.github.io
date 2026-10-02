(function (root) {
  "use strict";
  const icons = typeof module !== "undefined" ? require("./icons.js") : CV_ICONS;
  const escape = (value = "") => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  const chips = value => String(value || "").split(",").map(x => x.trim()).filter(Boolean);
  function safeLink(value) {
    if (!value) return "";
    try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol) ? url.href : ""; }
    catch { return ""; }
  }
  function linkedTitle(entry, tag = "h3") {
    const href = safeLink(entry.url);
    return `<${tag}>${href ? `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${escape(entry.title)}</a>` : escape(entry.title)}</${tag}>`;
  }
  const dateLabel = time => new Intl.DateTimeFormat("en", {month:"short",day:"numeric",year:"numeric",timeZone:"Asia/Seoul"}).format(time);
  const sectionTitle = (number, title, extra = "") => `<div class="section-heading"><h2><span class="section-number">${number}</span>${escape(title)}</h2>${extra}</div>`;
  function projectGroup(projects, status) {
    const items = projects.filter(entry => entry.status === status);
    const heading = status === "ongoing" ? "Ongoing projects" : "Completed projects";
    return `<div class="project-group"><div class="group-heading"><h3>${heading}<span class="count">${items.length}</span></h3></div>${items.length ? `<div class="projects-list">${items.map(entry => `<article class="project-item"><div class="entry-body"><div class="entry-title-line">${linkedTitle(entry,"h4")}</div>${entry.period ? `<div class="entry-date">${escape(entry.period)}</div>` : ""}${entry.subtitle ? `<div class="entry-subtitle">${escape(entry.subtitle)}</div>` : ""}${entry.description ? `<p class="entry-description">${escape(entry.description)}</p>` : ""}${entry.tags ? `<div class="tags">${chips(entry.tags).map(tag => `<span>${escape(tag)}</span>`).join("")}</div>` : ""}${safeLink(entry.url) ? `<a class="text-link" href="${escape(safeLink(entry.url))}" target="_blank" rel="noopener noreferrer">Project link</a>` : ""}</div></article>`).join("")}</div>` : `<div class="empty-row">${status === "ongoing" ? "Current work will appear here." : "Completed work will appear here."}</div>`}</div>`;
  }
  function timeline(entries) {
    return `<div class="timeline">${entries.map(entry => `<article class="timeline-item"><div class="timeline-date">${escape(entry.period || "—")}</div><div class="timeline-body"><div class="entry-title-line">${linkedTitle(entry)}</div>${entry.subtitle ? `<div class="entry-subtitle">${escape(entry.subtitle)}</div>` : ""}${entry.description ? `<p class="entry-description">${escape(entry.description)}</p>` : ""}</div></article>`).join("")}</div>`;
  }
  function renderCV(content) {
    const p = content.profile;
    const initials = p.name.split(/\s+/).filter(Boolean).map(x => x[0]).join("").slice(0,2).toUpperCase() || "CV";
    const papers = content.papers || [];
    const nav = [["about","About"],["projects","Projects"],["honors","Honors"],["education","Education"],["reading","Reading log"]];
    const contacts = [];
    if (p.email) contacts.push(`<a href="mailto:${escape(p.email)}">${icons.mail}<span>Email</span></a>`);
    for (const [key,label] of [["github","GitHub"],["scholar","Google Scholar"],["linkedin","LinkedIn"],["website","Website"]]) {
      const href = safeLink(p[key]);
      if (href) contacts.push(`<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${icons[key]}<span>${label}</span></a>`);
    }
    return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header"><div class="header-inner"><a href="#about" class="wordmark" aria-label="Homepage"><span class="monogram">${escape(initials)}</span><span>${escape(p.name)}</span></a><nav class="top-nav" aria-label="Main navigation">${nav.map(([id,label])=>`<a href="#${id}"${id === "about" ? ' class="active" aria-current="location"' : ""}>${label}</a>`).join("")}</nav></div></header>
<div class="page-grid"><aside class="profile-column" aria-label="Profile"><div class="portrait-wrap">${p.photo ? `<img class="portrait" src="${escape(p.photo)}" alt="Portrait of ${escape(p.name)}" width="178" height="178" fetchpriority="high">` : `<div class="portrait-placeholder"><span>${escape(initials)}</span><span class="portrait-caption">PERSONAL CV</span></div>`}</div><h1>${escape(p.name)}</h1>${p.headline ? `<p class="profile-headline">${escape(p.headline)}</p>` : ""}${p.institution ? `<p class="institution">${escape(p.institution)}</p>` : ""}${p.location ? `<p class="location">${icons.location}${escape(p.location)}</p>` : ""}<div class="contact-links">${contacts.join("")}</div><div class="sidebar-reading"><div><strong>${papers.length} ${papers.length === 1 ? "paper" : "papers"}</strong><a href="#reading">In my reading log</a></div></div></aside>
<main id="main" class="main-column"><section id="about" class="cv-section about-section"><div class="section-heading"><div><span class="eyebrow">A PERSONAL ACADEMIC PROFILE</span><h2>About me<span class="blue-period">.</span></h2></div></div>${p.about ? `<div class="about-text">${escape(p.about)}</div>` : '<div class="about-empty"><p>Introduction coming soon.</p></div>'}${p.interests ? `<div class="research-interests"><h3>Research interests</h3><div class="interest-tags">${chips(p.interests).map(tag=>`<span>${escape(tag)}</span>`).join("")}</div></div>` : ""}</section>
<section id="projects" class="cv-section">${sectionTitle("01","Projects")}${projectGroup(content.projects || [],"ongoing")}${projectGroup(content.projects || [],"completed")}</section>
<section id="honors" class="cv-section">${sectionTitle("02","Honors & Awards")}${timeline(content.awards || [])}</section>
<section id="education" class="cv-section">${sectionTitle("03","Education")}${timeline(content.education || [])}</section>
<section id="reading" class="cv-section reading-section">${sectionTitle("04",content.readingTitle,`<span class="reading-count">${papers.length} ${papers.length === 1 ? "paper" : "papers"}</span>`)}<p class="section-intro">${escape(content.readingIntro)}</p><ol class="paper-list">${papers.map((paper,index)=>`<li><span class="paper-index">${String(papers.length-index).padStart(2,"0")}</span><div class="entry-body"><div class="entry-title-line"><h3>${escape(typeof paper === "string" ? paper : paper.title)}</h3></div></div></li>`).join("")}</ol></section>
<footer class="site-footer"><span>© ${new Date().getFullYear()} ${escape(p.name)}</span>${content.updatedAt ? `<span>Updated ${dateLabel(content.updatedAt)}</span>` : ""}</footer></main></div>`;
  }
  if (typeof module !== "undefined") module.exports = { renderCV };
  if (!root.document || !root.SITE_CONTENT) return;
  const container = root.document.getElementById("site-root");
  if (container) container.innerHTML = renderCV(root.SITE_CONTENT);
  root.document.title = `${root.SITE_CONTENT.profile.name} · Personal CV`;
  const links = Array.from(root.document.querySelectorAll(".top-nav a"));
  if ("IntersectionObserver" in root) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        links.forEach(link => {
          const active = link.hash === `#${entry.target.id}`;
          link.classList.toggle("active", active);
          if (active) link.setAttribute("aria-current","location"); else link.removeAttribute("aria-current");
        });
      }
    }, {rootMargin:"-12% 0px -64% 0px"});
    links.forEach(link => {const section = root.document.querySelector(link.hash); if (section) observer.observe(section);});
  }
})(typeof window !== "undefined" ? window : globalThis);
