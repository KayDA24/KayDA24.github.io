(() => {
  const about = document.querySelector("nav a");
  const mark = document.querySelector(".mark");
  const cat = mark.querySelector(".cat");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let napTimer, hop;
  let direction = 1;
  let scene, frame, stillTimer;
  let taps = [];

  function wakeCat() {
    if (scene) return;
    clearTimeout(napTimer);
    mark.classList.remove("asleep");
    if (!reducedMotion.matches) {
      napTimer = setTimeout(() => mark.classList.add("asleep"), 2800);
    }
  }
  mark.addEventListener("pointerenter", wakeCat);
  mark.addEventListener("focus", wakeCat);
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
  wakeCat();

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
    const small = 37 * units / 315;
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
    const size = small + (1-small) * travel;
    const land = spring(t,.76,22,7);
    const wind = windowAt(t,1.33,1.72,1.72,1.89);
    const bop = windowAt(t,1.72,1.90,2.15,2.55);
    const recoil = spring(t,1.88,30,8);
    const shy = smooth(t,2.64,2.95);
    const crouch = windowAt(t,3.61,3.83,3.83,4);
    const squash = .29*land + .18*crouch - .10*air;
    const x = left*(1-travel) + (t<2 ? 48 : 19)*air;
    const y = top*(1-travel) - arc*air + 145*squash*size;
    move(p.kitten, x, y, (t<2 ? 17 : -19)*air - 4*land,
      size*(1+.58*squash), size*(1-squash));

    p["cat-shadow"].setAttribute("opacity", .14*windowAt(t,.5,.78,3.88,4.14));
    move(p["cat-shadow"],0,0,0,.68+.32*travel+.15*land,1);
    const dust = smooth(t,.75,1.15);
    move(p.dust,0,-22*dust,0,.78+.65*dust,1);
    p.dust.setAttribute("opacity",windowAt(t,.75,.83,.87,1.13));

    // A bent tail, then a loose sweep as the ears come up.
    const tip = Math.sin(10*t)*12 - 179;
    const curl = Math.cos(t*9)*13 + shy*17;
    p.tail.setAttribute("d",`M-62 122C-138 146 -184 94 -161 55S${tip+18} 14 ${tip} ${-15+curl}`);
    p["tail-tip"].setAttribute("d",`M${tip-3} ${-19+curl}l6 7`);
    move(p.torso,4*wind,0,2*wind);
    move(p.bell,0,61, -35*air+38*spring(t,.77,18,3)-32*wind+52*spring(t,1.81,20,3));
    const huff = windowAt(t,.97,1.25,2.32,2.68);
    const tilt = 7*wind - 6*bop + 10*shy + 6*recoil - 7*air;
    const nod = 11*spring(t,.83,20,6) - 6*huff + 7*bop + 4*Math.sin(t*5);
    move(p.head,8*wind-5*bop,-45+nod,tilt,1+.055*huff+.04*recoil);
    const ear = 38*(1-shy) + 8*air + 10*land - 13*spring(t,2.72,22,5);
    move(p["ear-l"],-72,-44,-ear);
    move(p["ear-r"],72,-44,ear+6*Math.sin(6*t),-1,1);
    move(p.face,-5*wind+4*bop,3*land+4*shy);
    drawFace(p,t,huff,shy);
    drawPaws(p,t,air,wind,bop,recoil,shy);
    drawAccents(p,t);
  }

  function drawFace(p,t,huff,shy) {
    const blink = windowAt(t,2.54,2.63,2.68,2.8) + windowAt(t,3.43,3.49,3.5,3.59);
    const anger = (1-shy) * (1-.22*huff);
    const lid = -31 + 26*anger;
    const edge = `M-32 ${lid-19*anger}Q0 ${lid+2} 32 ${lid+18*anger}`;
    p["lid-edge"].setAttribute("d",edge+"V36H-32Z");
    p.brow.setAttribute("d",edge);
    p.brow.setAttribute("opacity",1-shy);
    move(p.eyes,0,5*blink,0,1,1-.95*blink);
    move(p.pupil,0,0,0,.56+.78*shy,.9+.13*shy);
    move(p.glint,0,15*(1-shy),0,.63+.6*shy);
    const cry = windowAt(t,1.04,1.21,1.42,1.64) + windowAt(t,1.74,1.91,2.32,2.56);
    move(p.shout,0,38,0,.7+.3*cry,cry);
    p.muzzle.setAttribute("opacity",1-cry);
  }

  function drawPaws(p,t,air,wind,bop,recoil,shy) {
    const lift = windowAt(t,1.28,1.67,2.28,2.69);
    const x = -57 - 48*lift - 29*wind + 9*bop + 5*recoil;
    const y = 124 - 114*lift - 17*wind - 30*air - 8*bop + 4*recoil;
    p["arm-l"].setAttribute("d",`M-62 89Q${x-11} 78 ${x} ${y}`);
    move(p["paw-l"],x,y, -19*wind+14*bop+8*recoil,1+.75*bop+.28*recoil);
    const show = smooth(lift,.29,.45);
    const turn = smooth(lift,.28,.85);
    move(p.pads,0,0,0,.66+.34*turn,.48+.52*turn);
    p.toes.setAttribute("opacity",1-smooth(lift,.5,.65));
    p.pads.setAttribute("opacity",show);
    const tuck = shy*(1-smooth(t,3.58,3.82));
    const rx = 57 - 34*tuck, ry = 124 - 92*tuck - 35*air;
    p["arm-r"].setAttribute("d",`M64 89Q${rx+20} 85 ${rx} ${ry}`);
    move(p["paw-r"],rx,ry,15*air-18*tuck);
  }

  function drawAccents(p,t) {
    const grow = windowAt(t,.57,.87,2.45,2.69);
    move(p.temper,173,-157+4*Math.sin(t*10),15+7*Math.sin(t*13),grow*(1.04+.2*spring(t,.87,22,4)));
    for (const [side,sign] of [["l",-1],["r",1]]) {
      const u = t - (sign>0 ? .09 : 0);
      const puff = smooth(u,1.02,1.54);
      move(p["huff-"+side],sign*(119+51*puff),-6-15*puff,sign*46,-sign*puff,puff);
      p["huff-"+side].setAttribute("opacity",windowAt(u,1.02,1.16,1.33,1.54));
      const sparkle = windowAt(u,2.77,3.02,3.42,3.7);
      move(p["spark-"+side],sign*153,sign<0 ? -82 : -32,18*Math.sin(u*6),sparkle*(1+.22*Math.sin(u*12)));
    }
    move(p.impact,-184,-68,-31,windowAt(t,1.84,1.99,2.19,2.41));
  }
})();
