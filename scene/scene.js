// Draws the window: sky, the place, balloons, the camp and visitors, about 30 or 60 times a second.
// Coordinates are units: the window is 900 high and x = 0 is its middle. On narrow windows the
// place slides by view.ox so the van and the cat stay in view; the sky does not.
// A place is a set of painted layers, repainted only when the light changes, and the few things in it that move.
(function () {
  "use strict";
  const { clamp, smooth, forget } = Paper;
  const { P } = Palette;
  const $ = (id) => document.getElementById(id),
    U = 900,
    M = 60;
  const place = Place.build(),
    cv = $("scene"),
    cx = cv.getContext("2d");
  // half: half the window's width; l and r: the ends of what is drawn of the place. scale: window pixels to a unit;
  // k: canvas pixels to a unit, and kl the same for large pictures, which are painted coarser in a very large window.
  // text: how much bigger the signs are drawn so they stay readable in a small window.
  const view = { half: 0, ox: 0, l: 0, r: 0, scale: 1, k: 1, kl: 1, text: 1, shine: 1, wind: 0 };
  let now = Sun.now(),
    sun = Sun.hours(now),
    t = 0,
    items = [];
  const NO_WEATHER = { scene: "clear", cloud: null, wind: 0 };
  let weather = { ...NO_WEATHER, ...Weather.read() };
  const relight = () => Palette.update(now, weather.scene === "snow");

  // ---------- painted pictures ----------
  const pictures = {};
  function picture(name, l, top, r, bottom, scale, paint) {
    const w = Math.ceil((r - l) * scale),
      h = Math.ceil((bottom - top) * scale),
      old = pictures[name],
      c =
        old && old.c.width === w && old.c.height === h
          ? old.c
          : Object.assign(document.createElement("canvas"), { width: w, height: h }),
      g = c.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    g.setTransform(scale, 0, 0, scale, -l * scale, -top * scale);
    g.save();
    paint(g);
    g.restore();
    pictures[name] = { c, l, top, w: w / scale, h: h / scale };
  }
  const put = (name, x = 0, y = 0) => {
    const p = pictures[name];
    cx.drawImage(p.c, p.l + x, p.top + y, p.w, p.h);
  };

  // What everything that draws can ask for: the painters here, and whatever passes through.
  const stage = {
    P,
    view,
    place,
    picture,
    pictures,
    put,
    wind: (x) => Props.gust(x, t, weather.wind),
    orb: () => sky.orb(),
    get t() {
      return t;
    },
    get now() {
      return now;
    },
    get sun() {
      return sun;
    },
    get weather() {
      return weather;
    },
    get parked() {
      return camp.parked;
    },
    get still() {
      return still();
    },
  };
  const sky = Sky(stage),
    balloons = Balloons(stage, sky),
    camp = Camp(stage);

  function measure() {
    const W = innerWidth,
      H = Math.max(320, innerHeight),
      dpr = Math.min(2, devicePixelRatio || 1),
      s = H / U,
      k = s * dpr;
    view.scale = s;
    view.k = k;
    view.kl = k * Math.min(1, Math.sqrt(3.6e6 / (W * H * dpr * dpr)));
    view.text = Math.max(1, 12 / (13 * s));
    view.half = W / 2 / s;
    const [from, to] = camp.span,
      lo = to - view.half,
      hi = from + view.half;
    view.ox = lo > hi ? (from + to) / 2 : clamp(0, lo, hi);
    view.l = view.ox - view.half - M;
    view.r = view.ox + view.half + M;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    forget();
    balloons.forget();
  }

  const PAINT = { sky: sky.paint };
  for (const L of place.layers)
    PAINT[L.name] = () => picture(L.name, view.l, L.top, view.r, L.bottom, view.kl, (g) => L.paint(g, view));
  PAINT.van = camp.paint;
  PAINT.clouds = sky.paintClouds;
  let queue = [],
    paintedAt = 0;
  const paintAll = () => {
    queue = [];
    for (const n in PAINT) PAINT[n]();
    paintedAt = Date.now();
  };

  // ---------- frame ----------
  // Visitors and rare sights: { at: "sky" | "air" | "ground" | "front", step(dt, t), draw(g, t), done }.
  // "sky" is behind the mountains, "air" in front of them; "ground" stands on this side of the cat and the grass.
  let actors = [];
  const acting = (at) => {
    for (const a of actors)
      if (a.at === at) {
        cx.save();
        a.draw(cx, t);
        cx.restore();
      }
  };
  function toSky() {
    cx.setTransform(view.k, 0, 0, view.k, view.k * view.half, 0);
  }
  function toPlace() {
    cx.setTransform(view.k, 0, 0, view.k, view.k * (view.half - view.ox), 0);
  }
  function draw() {
    const gray = weather.scene === "rain" || weather.scene === "fog";
    view.wind = weather.wind;
    view.shine = gray ? 0.22 : weather.cloud > 85 ? 0.55 : 1;
    toSky();
    put("sky");
    sky.drawLights(cx);
    acting("sky");
    sky.drawClouds(cx);
    const orbX = sky.orb().x + view.ox;
    for (const L of place.layers) {
      if (L.name === "near") {
        toSky();
        acting("air");
        balloons.draw(cx);
      }
      toPlace();
      put(L.name);
      const more = place.after[L.name];
      if (more) more(cx, t, view, orbX);
      if (L.name === "middle") sky.drawFar(cx);
    }
    camp.draw(cx);
    if (place.grass) Props.grass(cx, t, view, place.grass);
    acting("ground");
    sky.drawNear(cx);
    place.front(cx, t, view);
    toSky();
    acting("front");
    sky.drawFalling(cx);
  }
  function step(dt) {
    t += dt;
    if (camp.step(dt)) hotspots();
    for (const a of actors) a.step(dt, t);
    actors = actors.filter((a) => !a.done);
  }

  // Draws on every nth refresh of the screen, so all steps are equally long: about 60 or 30 a second, as set. A computer
  // that can't keep up 60 gets 30, and one that can't keep up 30 for about five seconds gets a still picture instead of
  // a busy processor. A hiccup while the tab opens doesn't count.
  const PACES = [
    { fps: 60, patience: 2000 },
    { fps: 30, patience: 5000 },
  ];
  // Seconds without a mouse or a key before the scene comes to rest, and how long it takes to stop and to start again.
  const REST = { after: 60, stop: 2, start: 0.6 };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let fps = 30,
    tooSlow = false,
    raf = 0,
    nap = 0,
    last = 0,
    behind = 0,
    pace = 1,
    seen = 0,
    vsync = 1000 / 60,
    timed = 0,
    napped = false,
    touched = 0,
    speed = 1,
    resting = false;
  const off = () => !fps || calm.matches || tooSlow;
  const still = () => off() || resting;
  function halt() {
    cancelAnimationFrame(raf);
    clearTimeout(nap);
  }
  const ask = () => {
    raf = requestAnimationFrame(frame);
  };
  // Chrome does a good part of a frame's work for every refresh it is asked to call back on, drawn or not. So the ones
  // that won't be drawn are slept through, once ten in a row have shown how far apart they are. After a nap, the time
  // since the last call says nothing about that. A single one isn't worth a nap: a timer that is a little late would
  // cost a frame.
  function next(at) {
    const skip = Math.ceil(1000 / PACES[pace].fps / vsync - 0.6) - 1;
    if (timed < 10 || skip < 2) return ask();
    napped = true;
    nap = setTimeout(ask, at + skip * vsync - performance.now());
  }
  function frame(at) {
    if (!napped) {
      vsync = clamp(at - seen, 4, vsync * 1.01);
      timed++;
    }
    napped = false;
    seen = at;
    const { fps: rate, patience } = PACES[pace],
      every = 1000 / rate,
      gap = at - last;
    if (gap < every - vsync * 0.6) return ask();
    last = at;
    behind = gap > every * 1.4 ? behind + Math.min(gap, 250) : Math.max(0, behind - 2 * gap);
    if (behind > patience) {
      behind = 0;
      if (pace < PACES.length - 1) pace++;
      else {
        tooSlow = true;
        play();
        return;
      }
    }
    const dt = Math.min(0.05, gap / 1000),
      idle = at - touched > REST.after * 1000;
    speed = clamp(speed + (idle ? -dt / REST.stop : dt / REST.start), 0, 1);
    if (speed || queue.length) next(at);
    else resting = true;
    if (queue.length) PAINT[queue.shift()]();
    step(dt * smooth(0, 1, speed));
    draw();
  }
  // A still picture shows the scene a few seconds in, so visitors are already there.
  function pose() {
    camp.settle();
    for (let i = 0; i < 100; i++) step(0.04);
    draw();
  }
  function play() {
    halt();
    resting = false;
    if (off()) {
      paintAll();
      pose();
      return;
    }
    timed = 0;
    napped = false;
    raf = requestAnimationFrame((at) => {
      last = seen = at;
      ask();
    });
  }
  function wake() {
    touched = performance.now();
    if (resting) play();
  }
  for (const sign of ["pointermove", "pointerdown", "wheel", "keydown", "focus"])
    addEventListener(sign, wake, { passive: true, capture: true });
  document.addEventListener("visibilitychange", wake);

  // Real buttons over the canvas, so balloons, cat and van work with a keyboard and a screen reader.
  let onPick = () => {};
  const at = (el, [l, top, w, h]) => {
    const s = view.scale;
    el.style.cssText = `left:${l * s}px;top:${top * s}px;width:${w * s}px;height:${h * s}px`;
  };
  function hotspots() {
    const box = $("hot-sky"),
      focus = document.activeElement && document.activeElement.dataset.id;
    box.textContent = "";
    for (const b of balloons.list) {
      const e = document.createElement("button");
      e.type = "button";
      e.dataset.id = b.id;
      e.title = b.item.title;
      e.setAttribute("aria-label", `${b.top}: ${b.item.title}`);
      at(e, [view.half + b.x - b.w / 2, b.y - b.r, b.w, b.r * 2.92 + 14 + (b.far ? 40 : 48) * view.text]);
      e.addEventListener("click", () => onPick(b.item));
      box.append(e);
      if (focus === b.id) e.focus();
    }
    for (const who of ["cat", "van"]) {
      const [l, ...rest] = camp[who];
      $(who).hidden = camp.driving;
      at($(who), [view.half - view.ox + l, ...rest]);
    }
  }
  function arrange() {
    balloons.arrange(cx, items);
    hotspots();
  }
  $("cat").addEventListener("click", () => {
    if (!still()) {
      camp.pet();
      return;
    }
    camp.love(true);
    draw();
    setTimeout(() => {
      camp.love(false);
      draw();
    }, 1200);
  });
  $("van").addEventListener("click", () => {
    camp.switchLights();
    PAINT.van();
    if (still()) draw();
  });
  addEventListener("pointermove", (e) => camp.look(e.clientX / view.scale - view.half + view.ox), { passive: true });
  document.documentElement.addEventListener("pointerleave", () => camp.look(null));
  let resized;
  const remeasure = () => {
    clearTimeout(resized);
    resized = setTimeout(() => {
      measure();
      paintAll();
      arrange();
      draw();
    }, 120);
  };
  addEventListener("resize", remeasure);
  (function watchScale() {
    matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener(
      "change",
      () => {
        remeasure();
        watchScale();
      },
      { once: true },
    );
  })();
  // After the graphics driver restarts, Chrome hands back empty canvases.
  cv.addEventListener("contextrestored", () => {
    for (const n in pictures) delete pictures[n];
    paintAll();
    draw();
  });
  calm.addEventListener("change", play);

  // Called when time passes, the calendar changes or the weather does.
  function refresh() {
    now = Sun.now();
    sun = Sun.hours(now);
    const away = Date.now() - paintedAt > 10 * 60000;
    if (relight()) {
      if (still() || away) paintAll();
      else {
        queue = Object.keys(PAINT);
        paintedAt = Date.now();
      }
    }
    arrange();
    if (still()) draw();
  }
  window.Scene = {
    setItems(list) {
      items = list;
      refresh();
    },
    setWeather(w) {
      const next = { ...NO_WEATHER, ...w };
      if (JSON.stringify(next) === JSON.stringify(weather)) return;
      weather = next;
      PAINT.clouds();
      refresh();
    },
    // Frames a second: 60, 30, or 0 for a still picture.
    setPace(to) {
      if (to === fps) return;
      fps = to;
      tooSlow = false;
      behind = 0;
      pace = to === 60 ? 0 : 1;
      play();
    },
    cast(factory) {
      if (factory) {
        actors.push(factory(stage));
        if (still()) pose();
      }
    },
    arrive() {
      if (!still()) {
        camp.arrive();
        hotspots();
      }
    },
    set onPick(f) {
      onPick = f;
    },
    get tooSlow() {
      return tooSlow;
    },
    // For tests: moves time on without waiting.
    skip(sec) {
      for (let i = 0; i < sec / 0.04; i++) step(0.04);
      draw();
    },
    get balloons() {
      return balloons.list;
    },
    get actors() {
      return actors.length;
    },
    guests: place.guests || {},
  };

  relight();
  measure();
  paintAll();
  arrange();
  draw();
  document.documentElement.classList.add("painted");
  play();
  document.fonts
    .load("700 16px Mali")
    .then(() => document.fonts.load("500 16px Mali"))
    .then(refresh, () => {});
})();
