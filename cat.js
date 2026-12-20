(() => {
  const about = document.querySelector("nav a");
  const mark = document.querySelector(".mark");
  const cat = mark.querySelector(".cat");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let napTimer, hop;
  let direction = 1;
  let scene, frame, stillTimer;
  let taps = [];

  function wakeCat(delay = 2800) {
    if (scene) return;
    clearTimeout(napTimer);
    mark.classList.remove("asleep");
    if (!reducedMotion.matches) {
      napTimer = setTimeout(() => mark.classList.add("asleep"), delay);
    }
  }
  mark.addEventListener("pointerenter", () => wakeCat());
  mark.addEventListener("focus", () => wakeCat());
  mark.addEventListener("click", event => {
    if (!cat || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (scene) {
      event.preventDefault();
      return;
    }
    wakeCat();
    const now = performance.now();
    if (taps.length && now - taps[taps.length-1] > 1250) taps = [];
    taps = taps.filter(time => now-time < 5500);
    taps.push(now);
    mark.classList.toggle("grumpy", taps.length >= 8);
    const still = reducedMotion.matches || !cat.animate;
    if (taps.length >= 12) {
      event.preventDefault();
      const start = getComputedStyle(cat).transform;
      hop?.cancel();
      showScene(start, still);
      return;
    }
    if (still) {
      napTimer = setTimeout(() => mark.classList.remove("grumpy"), 1000);
      return;
    }
    const box = mark.getBoundingClientRect();
    const next = about.getBoundingClientRect();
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
      if (event.target === hop) mark.classList.remove("pouncing", "grumpy");
    };
  });
  reducedMotion.addEventListener?.("change", resetCat);
  wakeCat(1000);

  function resetCat() {
    cancelAnimationFrame(frame);
    clearTimeout(stillTimer);
    hop?.cancel();
    scene?.remove();
    scene = null;
    taps = [];
    mark.classList.remove("away", "grumpy", "pouncing");
    wakeCat();
  }

  // All the moving parts share one clock, from takeoff to the return to the header.
  function showScene(start, still) {
    clearTimeout(napTimer);
    taps = [];
    scene = document.querySelector("#cat-scene").content.firstElementChild.cloneNode(true);
    scene.style.visibility = "hidden";
    document.body.append(scene);
    const veil = scene.querySelector(".cat-veil");
    const parts = Object.fromEntries([...scene.querySelectorAll("[id]")].map(el => [el.id, el]));
    // Use the actual header drawing, including the collar, feet and ear silhouette.
    const model = cat.querySelector(".cat-breath").cloneNode(true);
    parts.model.append(model);
    for (const name of ["body","tail","head","eyes","bell"]) {
      parts[name] = model.querySelector(".cat-" + name);
    }
    parts.head.append(parts.mouth);
    parts.rest = parts.body.getAttribute("d");
    if (still) {
      drawKitten(parts, 2.06, 0, 0, 1, 0);
      scene.style.visibility = "visible";
      stillTimer = setTimeout(resetCat, 1800);
      return;
    }
    const home = mark.getBoundingClientRect();
    const stage = scene.querySelector("svg").getBoundingClientRect();
    const units = 480 / stage.width;
    const left = (home.x + home.width/2 - stage.x - stage.width/2) * units;
    const top = (home.y + home.height/2 - stage.y - stage.height/2) * units;
    const small = home.width * units / 54;
    // Use a shallower arc in short viewports so both ears stay in frame.
    const arc = Math.max(5, Math.min(64, (-top - 223) / 4));
    hop = cat.animate([{transform:start},{transform:"scale(1.15,.68) rotate(-7deg)"}],
      {duration:150, easing:"ease-in", fill:"forwards"});

    const begin = performance.now();
    function draw(now) {
      const t = (now - begin) / 1000;
      if (t >= 4.45) {
        resetCat();
        hop = cat.animate([{transform:"scale(1.16,.76)"},{transform:"scale(.96,1.07)"},{transform:"none"}], 320);
        return;
      }
      if (t >= .15) {
        mark.classList.add("away");
        scene.style.visibility = "visible";
        veil.style.opacity = windowAt(t, .15, .43, 4.13, 4.45);
        drawKitten(parts, t, left, top, small, arc);
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }
  document.addEventListener("keydown", e => { if (scene && e.key === "Escape") resetCat(); });
  document.addEventListener("pointerdown", e => { if (scene && !mark.contains(e.target)) resetCat(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && scene) resetCat(); });
  addEventListener("resize", () => { if (scene) resetCat(); });

  function smooth(t, a, b) {
    const u = Math.max(0, Math.min(1, (t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function windowAt(t, a, b, c, d) {
    return smooth(t,a,b) * (1-smooth(t,c,d));
  }
  function spring(t, start, rate, damping) {
    const dt = Math.max(0,t-start);
    return Math.sin(dt*rate) * Math.exp(-dt*damping);
  }
  function move(el, x, y, rotation=0, sx=1, sy=sx) {
    el.setAttribute("transform", `translate(${x} ${y}) rotate(${rotation}) scale(${sx} ${sy})`);
  }

  function drawKitten(p, t, left, top, small, arc) {
    const travel = windowAt(t,.15,.78,3.86,4.45);
    const air = 4 * travel * (1-travel);
    const size = small + (7-small) * travel;
    const land = spring(t,.76,22,7);
    const inhale = windowAt(t,1,1.36,1.36,1.56);
    const hiss = windowAt(t,1.36,1.55,2.36,2.68);
    const arch = windowAt(t,1.18,1.55,2.46,2.88);
    const shake = hiss*Math.sin((t-1.5)*42);
    const pop = spring(t,1.49,22,6);
    const crouch = windowAt(t,3.61,3.83,3.83,4);
    const squash = .21*land + .18*crouch - .075*air + .14*inhale;
    const x = left*(1-travel) + (t<2 ? 48 : 19)*air;
    const y = top*(1-travel) - arc*air + 18*squash*size;
    move(p.kitten,x,y,(t<2 ? 14 : -16)*air-3*land,size*(1+.4*squash),size*(1-squash));
    p.shadow.setAttribute("opacity",.13*windowAt(t,.57,.78,3.88,4.16));
    move(p.shadow,0,0,0,.78+.22*travel+.12*land,1);

    // Front paws stay planted. The back rises first, then the neck reaches forward.
    const reach = 1.85*hiss + .38*pop - .75*inhale;
    const tense = arch+.04*shake;
    const tilt = -7*inhale+5*hiss+1.15*shake+3*pop+8*windowAt(t,2.82,3.15,3.43,3.7);
    const nod = 1.4*inhale + .65*hiss + .5*land + .16*shake;
    p.head.setAttribute("transform",`translate(${reach} ${nod}) rotate(${tilt} 36 23)`);
    if (arch || inhale || Math.abs(tilt) > .05) {
      // Follow the original neck joint (25,15) around the collar pivot (36,23).
      const angle = tilt * Math.PI / 180;
      const neckX = 36+reach-11*Math.cos(angle)+8*Math.sin(angle);
      const neckY = 23+nod-11*Math.sin(angle)-8*Math.cos(angle);
      p.body.setAttribute("d", `M18 39C${11+1.5*arch} 38 ${10-1.6*arch} ${29-7*tense} ${15-1.6*arch} ${23-7*tense}
        C${18-2*arch} ${19-8*tense} ${22-.5*arch} ${18-7*tense} ${neckX} ${neckY}
        L${41.4+reach} ${24+.65*hiss}L${40.4+1.5*arch} 36c4 0 4 4 1 4h-6
        L${34.4+.6*arch} 30L${33.4-.7*arch} 40H17Z`);
    } else {
      p.body.setAttribute("d",p.rest);
    }
    const bristle = smooth(arch,.72,1);
    move(p.bristle,18*(1-bristle),15*(1-bristle)+.2*shake,0,bristle);

    // Keep the hook in the tail even when it stands on end.
    const swish = (1-arch)*1.4*Math.sin(t*6) + .35*shake;
    const tip = 7-4*arch+swish;
    const high = 15-10*arch+air*2+shake*.25;
    p.tail.setAttribute("d",`M19 ${37-10*arch}Q${8-1.5*arch} ${39-8*arch} ${6-2*arch} ${31-9*arch}
      C${4-2.7*arch} ${23-8*arch} ${tip+8} ${high+7} ${tip+5} ${high+1}
      Q${tip+3} ${high-2} ${tip} ${high}`);
    p.tail.setAttribute("stroke-width",4+.65*arch);

    p.bell.setAttribute("transform",`rotate(${-32*air+42*spring(t,.77,18,3)+40*spring(t,1.44,19,4)-26*spring(t,2.52,17,4)} 37 23)`);

    const pinch = windowAt(t,1.15,1.37,2.47,2.72);
    const blink = windowAt(t,3.27,3.35,3.38,3.49);
    p.eyes.setAttribute("d",`M29 ${14-pinch+blink}L33 15L29 ${14+3*pinch+blink}
      M44 ${14-pinch+blink}L40 15L44 ${14+3*pinch+blink}`);
    p.eyes.setAttribute("stroke-width",2.3-.82*pinch-1.1*blink);
    const jaw = hiss*(.91+.09*Math.cos(14*(t-1.56)));
    move(p.mouth,36.6,17.15,0,.78+.24*hiss,jaw);
    p.surprise.setAttribute("opacity",windowAt(t,1.34,1.54,1.8,2.03));
    // Two short bursts of air travel out from the muzzle.
    for (const [i,name] of ["breath-a","breath-b","breath-c"].entries()) {
      const u = t - i*.035;
      const wave = u<1.98 ? u-1.45 : u-1.98;
      const out = smooth(wave,0,.5);
      const visible = windowAt(wave,0,.12,.27,.5);
      move(p[name],51.7+4.4*out,17+2*i+out*2*(i-1),0,.55+.35*visible);
      p[name].setAttribute("opacity",visible);
    }
  }
})();
