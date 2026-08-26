(function () {
  "use strict";

  const content = window.SITE_CONTENT;
  if (!content) return;

  const byId = (id) => document.getElementById(id);

  function setText(id, value) {
    const element = byId(id);
    if (element && value) element.textContent = value;
  }

  function safeLink(url) {
    if (!url) return "";
    try {
      const parsed = new URL(url, window.location.href);
      return ["http:", "https:", "mailto:"].includes(parsed.protocol) ? parsed.href : "";
    } catch {
      return "";
    }
  }

  function setLink(id, url) {
    const element = byId(id);
    const validUrl = safeLink(url);
    if (element && validUrl) element.href = validUrl;
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function createCard(item, type) {
    const card = createElement("article", "content-card");

    const metaText =
      type === "news"
        ? item.date
        : type === "publications"
          ? item.venue
          : [item.organization, item.period].filter(Boolean).join(" · ");

    if (metaText) card.appendChild(createElement("p", "meta", metaText));
    card.appendChild(createElement("h3", "", item.title));

    const description = item.description || item.authors;
    if (description) card.appendChild(createElement("p", "", description));

    if (Array.isArray(item.tags) && item.tags.length) {
      const tags = createElement("div", "tag-list");
      item.tags.forEach((tag) => tags.appendChild(createElement("span", "tag", tag)));
      card.appendChild(tags);
    }

    const href = safeLink(item.url);
    if (href) {
      const link = createElement("a", "card-link", "View details ↗");
      link.href = href;
      link.target = "_blank";
      link.rel = "noreferrer";
      card.appendChild(link);
    }

    return card;
  }

  function addNavLink(id, label, url = "") {
    const link = createElement("a", "", label);
    link.href = url || `#${id}`;
    if (url) {
      link.target = "_blank";
      link.rel = "noreferrer";
    }
    byId("dynamic-nav").appendChild(link);
  }

  function renderSection(config, index) {
    if (!Array.isArray(config.items) || config.items.length === 0) return;

    const section = createElement("section", "dynamic-section");
    section.id = config.id;
    section.setAttribute("aria-labelledby", `${config.id}-title`);

    const shell = createElement("div", "site-shell");
    shell.appendChild(createElement("div", "section-label", `${String(index).padStart(2, "0")} / ${config.label.toUpperCase()}`));

    const row = createElement("div", "section-heading-row");
    const title = createElement("h2", "", config.title);
    title.id = `${config.id}-title`;
    row.appendChild(title);

    if (config.type === "interests") {
      const list = createElement("div", "interest-list");
      config.items.forEach((item) => list.appendChild(createElement("span", "", item)));
      row.appendChild(list);
    } else {
      const list = createElement("div", "content-list");
      config.items.forEach((item) => list.appendChild(createCard(item, config.type)));
      row.appendChild(list);
    }

    shell.appendChild(row);
    section.appendChild(shell);
    byId("dynamic-sections").appendChild(section);
    addNavLink(config.id, config.navLabel || config.label);
  }

  function renderProfileImage() {
    const imageUrl = safeLink(content.profileImage);
    if (!imageUrl) return;

    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = `${content.name} profile`;
    byId("profile-visual").replaceChildren(image);
    byId("profile-visual").parentElement.setAttribute("aria-label", `${content.name} profile photo`);
  }

  document.title = content.name;
  setText("nav-name", content.name);
  setText("footer-name", content.name);
  setText("initials", content.initials);
  setText("hero-eyebrow", content.role.toUpperCase());
  setText("hero-subtitle", content.headline);
  setText("hero-description", content.about);
  setText("about-description", content.about);
  setText("university", content.university);
  setText("fields", content.fields);
  setText("contact-email", content.email);
  setLink("email-button", `mailto:${content.email}`);
  setLink("contact-email", `mailto:${content.email}`);
  setLink("github-button", content.github);
  setText("current-year", new Date().getFullYear());
  renderProfileImage();

  const sections = [
    {
      id: "research",
      label: "Research Interests",
      navLabel: "Research",
      title: "Questions I want to explore.",
      type: "interests",
      items: content.researchInterests,
    },
    {
      id: "news",
      label: "News",
      title: "Recent updates.",
      type: "news",
      items: content.news,
    },
    {
      id: "projects",
      label: "Selected Projects",
      navLabel: "Projects",
      title: "Work in progress and completed projects.",
      type: "projects",
      items: content.projects,
    },
    {
      id: "publications",
      label: "Publications",
      title: "Research publications.",
      type: "publications",
      items: content.publications,
    },
    {
      id: "activities",
      label: "Academic Activities",
      navLabel: "Activities",
      title: "Research, learning, and community.",
      type: "activities",
      items: content.activities,
    },
  ];

  let sectionNumber = 2;
  sections.forEach((section) => {
    if (Array.isArray(section.items) && section.items.length) {
      renderSection(section, sectionNumber);
      sectionNumber += 1;
    }
  });

  const cvUrl = safeLink(content.cvUrl);
  if (cvUrl) addNavLink("", "CV", cvUrl);

  const toggle = byId("theme-toggle");
  toggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("theme", nextTheme);
  });
})();
