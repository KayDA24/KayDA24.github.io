(() => {
  const root = document.documentElement;
  const langs = document.querySelector(".languages");
  const nav = [...document.querySelectorAll("nav a")];
  const sections = nav.map(link => document.querySelector(link.hash));
  const header = document.querySelector("header");

  function highlight() {
    const pivot = header.offsetHeight + 54;
    const last = Math.ceil(window.scrollY + innerHeight) >= root.scrollHeight - 1;
    const current = last ? nav.length - 1 :
      sections.reduce((index, section, i) => section.getBoundingClientRect().top <= pivot ? i : index, 0);
    nav.forEach((item,i) => {
      if (i === current) item.setAttribute("aria-current","location");
      else item.removeAttribute("aria-current");
    });
  }

  function setLanguage(code) {
    const before = [...document.querySelectorAll("section, .study, .awards li, .topic")].reverse()
      .find(item => item.getClientRects().length && item.getBoundingClientRect().top <= header.offsetHeight+54);
    const top = before?.getBoundingClientRect().top;
    root.lang = code;
    langs.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(code === button.id));
    });
    document.querySelector(".cv").setAttribute("aria-label",
      code === "ko" ? "영문 CV 다운로드 (PDF)" : "Download CV (PDF)");
    document.querySelectorAll(".permalink").forEach(link => {
      link.href = (code === "ko" ? "?lang=ko" : location.pathname) + link.hash;
    });
    document.querySelectorAll(".project > summary").forEach(button => {
      const title = button.closest("article").querySelector('h3 [lang="' + code + '"]').textContent;
      button.setAttribute("aria-label", title + (code === "ko" ? " 자세히 보기" : " details"));
    });
    if (before && before !== document.body) scrollBy(0, before.getBoundingClientRect().top - top);
    highlight();
  }
  langs.hidden = false;
  setLanguage(new URLSearchParams(location.search).get("lang") === "ko" ? "ko" : "en");
  langs.addEventListener("click", event => {
    if (event.target.tagName !== "BUTTON") return;
    const code = event.target.id;
    setLanguage(code);
    const url = new URL(location.href);
    if (code === "ko") url.searchParams.set("lang", code);
    else url.searchParams.delete("lang");
    try { history.replaceState(null,"",url); } catch { /* Local file preview */ }
  });
  function revealTarget() {
    const item = document.getElementById(location.hash.slice(1));
    const details = item?.querySelector(":scope > details");
    if (!details) return;
    details.open = true;
    item.scrollIntoView({block:"start"});
    highlight();
  }
  document.querySelectorAll('a[href="#pitch-command"], .permalink').forEach(link => {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null,"",link.hash);
      revealTarget();
      document.getElementById(link.hash.slice(1))?.querySelector("summary")?.focus({preventScroll:true});
    });
  });
  addEventListener("hashchange", revealTarget);
  addEventListener("load", revealTarget, {once:true});
  addEventListener("scroll", highlight, {passive:true});
  addEventListener("resize", highlight);
  document.addEventListener("toggle", highlight, true);
  highlight();
})();
