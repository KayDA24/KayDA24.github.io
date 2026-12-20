(() => {
  const root = document.documentElement;
  const langs = document.querySelector(".languages");
  const nav = [...document.querySelectorAll("nav a")];
  const sections = nav.map(link => document.querySelector(link.hash));
  const header = document.querySelector("header");
  const viewer = document.getElementById("figure-view");
  const scroller = viewer.querySelector(".view-scroll");
  const figure = scroller.querySelector("img");
  const scale = viewer.querySelector(".scale");
  const korean = () => root.lang === "ko";

  const mark = document.querySelector(".mark");
  const cat = mark.querySelector(".cat");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let napTimer, hop;
  let direction = 1;

  function wakeCat() {
    clearTimeout(napTimer);
    mark.classList.remove("asleep");
    if (!reducedMotion.matches) {
      napTimer = setTimeout(() => mark.classList.add("asleep"), 2800);
    }
  }
  mark.addEventListener("pointerenter", wakeCat);
  mark.addEventListener("focus", wakeCat);
  mark.addEventListener("click", event => {
    if (!cat || !cat.animate || reducedMotion.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    wakeCat();
    const box = mark.getBoundingClientRect();
    const next = nav[0].getBoundingClientRect();
    const center = box.left + box.width / 2;
    // Keep the link stationary, even when the cat dodges a second click mid-hop.
    const start = getComputedStyle(cat).transform;
    const current = cat.getBoundingClientRect();
    const x = current.left + current.width / 2 - center;
    hop?.cancel();
    const pointer = event.clientX - center;
    direction = event.detail && Math.abs(pointer) > 7 && Math.abs(x) < 7
      ? -Math.sign(pointer) : -direction;
    const room = direction < 0 ? box.left : (next.top >= box.bottom ? innerWidth : next.left) - box.right;
    const dx = direction * Math.min(23, Math.max(0, room - 3));
    const pose = (offset, left, up, angle, sx, sy, easing = "ease-in-out") => ({
      offset, easing, transform:`translate(${left}px,${-up}px) rotate(${angle}deg) scale(${sx},${sy})`
    });
    mark.classList.add("pouncing");
    hop = cat.animate([
      {offset:0, transform:start},
      pose(.10, x, 0, -4*direction, 1.09, .82, "ease-out"),
      pose(.25, (x+dx)*.5, Math.min(8, box.top-3), 9*direction, .95, 1.06, "ease-in"),
      pose(.39, dx, 0, 0, 1.11, .85),
      pose(.48, dx, 0, -5*direction, 1, 1),
      pose(.62, dx, 0, -5*direction, 1, 1),
      pose(.68, dx, 0, 0, 1.05, .91, "ease-out"),
      pose(.79, dx*.48, 5, -6*direction, .98, 1.03, "ease-in"),
      pose(.91, 0, 0, 0, 1.06, .9),
      pose(1, 0, 0, 0, 1, 1)
    ], 1040);
    hop.onfinish = event => {
      if (event.target === hop) mark.classList.remove("pouncing");
    };
  });
  reducedMotion.addEventListener?.("change", () => {
    hop?.cancel();
    mark.classList.remove("pouncing");
    wakeCat();
  });
  wakeCat();

  function zoom(large) {
    scroller.classList.toggle("large", large);
    scale.setAttribute("aria-pressed", String(large));
    scale.textContent = korean() ? (large ? "전체 보기" : "확대") : (large ? "Fit to screen" : "Zoom in");
    scroller.scrollTo(0,0);
  }
  document.querySelectorAll(".zoom").forEach(link => {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !viewer.showModal) return;
      event.preventDefault();
      viewer.querySelector("h3").textContent = korean() ? link.dataset.titleKo : link.dataset.title;
      figure.src = link.href;
      figure.alt = link.querySelector("img").alt;
      viewer.showModal();
      zoom(viewer.clientWidth < 760);
    });
  });
  [scale, figure].forEach(control => control.addEventListener("click", () => zoom(!scroller.classList.contains("large"))));
  viewer.querySelector(".dismiss").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => { if (event.target === viewer) viewer.close(); });
  document.querySelectorAll(".fold").forEach(button => {
    button.hidden = false;
    button.addEventListener("click", () => {
      const details = button.closest("details");
      details.open = false;
      const summary = details.querySelector("summary");
      summary.focus({preventScroll:true});
      summary.scrollIntoView({block:"start"});
    });
  });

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
    const before = [...document.querySelectorAll("section, .study, .awards li, details[open] .topic, details[open] .measure, .diagram")].reverse()
      .find(item => item.getClientRects().length && item.getBoundingClientRect().top <= header.offsetHeight+54);
    const top = before?.getBoundingClientRect().top;
    root.lang = code;
    document.querySelectorAll(".zoom").forEach(link => {
      const img = link.querySelector("img");
      img.dataset.altEn ||= img.alt;
      img.alt = korean() ? link.dataset.altKo : img.dataset.altEn;
    });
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
  document.querySelectorAll(".permalink").forEach(link => {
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
