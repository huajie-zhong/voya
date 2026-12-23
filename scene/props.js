// Things that more than one place has: land, trees, houses, boats, a fire, and the tools for whatever passes through.
// x and y are where a thing stands. Snow lies on them only while P.snowy is true.
(function () {
  "use strict";
  const { TAU, clamp, lerp, smooth, hex, mix, css, sprite, cut, pen, dry, E, R } = Paper;
  const { P, LAMP, shadow, dim, sides, halo, ball, fall } = Palette;
  const WHITE = [255, 255, 255],
    DEEP = 960;

  // Land from a height line down past the bottom of the window.
  const land = (f, v) => {
    let d = `M${v.l} ${DEEP}`;
    for (let x = v.l; x <= v.r + 20; x += 20) d += ` L${x} ${f(x).toFixed(1)}`;
    return d + ` L${v.r + 20} ${DEEP} Z`;
  };
  const strip = (f, a, b, v) => {
    const up = [],
      down = [];
    for (let x = v.l; x <= v.r + 20; x += 20) {
      up.push(`${x} ${(f(x) + a).toFixed(1)}`);
      down.unshift(`${x} ${(f(x) + b).toFixed(1)}`);
    }
    return `M${up.join(" L")} L${down.join(" L")} Z`;
  };
  // Things that carry on past the composed middle on very wide windows.
  const beyond = (v, from, step) => {
    const xs = [];
    for (let x = from; x < Math.max(v.r, -v.l) + step; x += step) xs.push(x, -x - step / 2);
    return xs.filter((x) => x > v.l - step && x < v.r + step);
  };
  const NEARBY = [
    [-560, 806, 170],
    [-140, 796, 120],
    [360, 800, 150],
    [640, 850, 180],
    [-380, 876, 150],
  ];
  const drifts = (g, list = NEARBY) => {
    for (const [x, y, w] of list)
      sides((sd, q) =>
        cut(
          g,
          `M${-sd * w} 0 Q${-sd * w * 0.2} ${-w * 0.13} ${sd * w} ${w * 0.03} Q${sd * w * 0.1} ${w * 0.05} ${-sd * w} 0 Z`,
          shadow(0.1 * q),
          x,
          y,
        ),
      );
  };
  // Wide, faint brush marks across the ground in front; r is the place's own random numbers.
  const strokes = (g, v, r, y, seed, light = P.light) => {
    for (let i = 0; i < 5; i++)
      dry(
        g,
        lerp(v.l, v.r, r()),
        y + i * 24,
        200 + r() * 220,
        14 + r() * 8,
        0.01,
        i % 2 ? css(light, 0.2) : shadow(0.035),
        seed + i,
      );
  };

  // ---------- painted once ----------
  function pine(g, x, y, h, col) {
    const big = h > 100;
    if (big) fall(g, x, y + 3, h * 0.24, h * 0.16);
    cut(g, R(-h * 0.05, -h * 0.14, h * 0.1, h * 0.17), css(P.trunk), x, y);
    for (let i = 2; i >= 0; i--) {
      const w = h * (0.18 + 0.085 * i),
        top = -h + i * h * 0.25,
        b = top + h * 0.4;
      cut(
        g,
        `M0 ${top} C${w * 0.3} ${top + h * 0.1} ${w * 0.75} ${b - h * 0.08} ${w} ${b - h * 0.02} Q${w * 0.55} ${b + h * 0.05} 0 ${b + h * 0.02} Q${-w * 0.55} ${b + h * 0.05} ${-w} ${b - h * 0.02} C${-w * 0.75} ${b - h * 0.08} ${-w * 0.3} ${top + h * 0.1} 0 ${top} Z`,
        css(col),
        x,
        y,
      );
      if (big)
        for (const j of [-0.5, -0.08, 0.36])
          pen(
            g,
            `M${w * j} ${b - h * 0.1} Q${w * j * 1.05} ${b - h * 0.07} ${w * j * 1.2} ${b - h * 0.035}`,
            css(mix(col, P.light, 0.2)),
            h * 0.012,
            x,
            y,
          );
      if (P.snowy)
        cut(
          g,
          `M0 ${top - 1} C${w * 0.24} ${top + h * 0.08} ${w * 0.42} ${top + h * 0.16} ${w * 0.56} ${top + h * 0.22} Q${w * 0.34} ${top + h * 0.17} ${w * 0.16} ${top + h * 0.24} Q${-w * 0.02} ${top + h * 0.16} ${-w * 0.22} ${top + h * 0.23} Q${-w * 0.38} ${top + h * 0.17} ${-w * 0.56} ${top + h * 0.22} C${-w * 0.42} ${top + h * 0.16} ${-w * 0.24} ${top + h * 0.08} 0 ${top - 1} Z`,
          css(P.cap),
          x,
          y,
        );
      if (big && P.snowy)
        for (const sd of [-1, 1]) cut(g, E(sd * w * 0.84, b - h * 0.034, w * 0.15, h * 0.017), css(P.cap), x, y);
      sides((sd, q) =>
        cut(
          g,
          `M0 ${top} C${sd * w * 0.3} ${top + h * 0.1} ${sd * w * 0.75} ${b - h * 0.08} ${sd * w} ${b - h * 0.02} Q${sd * w * 0.55} ${b + h * 0.05} ${sd * w * 0.1} ${b + h * 0.026} Q${sd * w * 0.42} ${top + h * 0.24} 0 ${top} Z`,
          shadow(0.24 * q),
          x,
          y,
        ),
      );
    }
  }
  function roundTree(g, x, y, z) {
    fall(g, x, y + 3, 44, 30);
    cut(g, R(-5, -60, 10, 62, 4), css(P.trunk), x, y, z);
    for (const [a, b, r, c, o] of [
      [0, -74, 30, P.leaf1, 1],
      [-19, -58, 20, P.leaf2, 1],
      [21, -60, 22, P.leaf2, 1],
      [3, -90, 16, P.leaf1, 0.6],
    ]) {
      cut(g, E(a, b, r), css(c, o), x, y, z);
      if (o === 1) ball(g, a, b, r, x, y, z, 0.17);
    }
    pen(g, "M-26 -60 L-18 -57 M16 -65 L24 -62 M-5 -73 L4 -71", css(mix(P.leaf2, P.light, 0.22)), 2.6, x, y, z);
    if (P.snowy)
      cut(
        g,
        "M-29 -84 Q-24 -108 0 -109 Q25 -108 29 -84 Q20 -94 11 -87 Q0 -95 -10 -86 Q-20 -94 -29 -84 Z",
        css(P.cap),
        x,
        y,
        z,
      );
  }
  function cottage(g, x, y, z, roof) {
    const c = (d, f) => cut(g, d, f, x, y, z);
    if (P.night > 0.1) halo(g, x, y - 14 * z, 56 * z, LAMP, 0.34 * P.night);
    c(R(10, -58, 8, 20), css(mix(P.trunk, P.wall, 0.3)));
    c(R(-26, -28, 52, 30, 1), css(P.wall));
    sides((sd, q) => c(R(sd > 0 ? 9 : -26, -28, 17, 30, 1), shadow(0.16 * q)));
    c(R(-5, -17, 11, 19, 2), css(mix(roof, P.trunk, 0.55)));
    c(E(3.4, -7, 1), css(P.window));
    for (const a of [-20, 11]) {
      c(R(a, -19, 10, 10, 2), css(P.window));
      pen(g, `M${a + 5} -19 V-9 M${a} -14 H${a + 10}`, css(P.trunk), 1.5, x, y, z);
    }
    c("M-29 -27 L29 -27 L27 -22 L-27 -22 Z", shadow(0.22));
    c("M-34 -26 L-14 -50 L16 -50 L34 -26 Z", css(roof));
    if (P.snowy) c("M-26 -36 L-14 -53 L16 -53 L27 -36 Q18 -42 9 -37 Q-2 -43 -10 -37 Q-18 -42 -26 -36 Z", css(P.cap));
  }
  function bird(g, x, y, col, sd) {
    const c = (d, f) => cut(g, d, f, x, y);
    c(`M${-sd * 5} -5 L${-sd * 19} -1 L${-sd * 6} 0 Z`, dim(col));
    c(
      `M${-sd * 9} -4 Q${-sd * 7} -15 ${sd * 3} -16 Q${sd * 12} -15 ${sd * 9} -5 Q${sd * 6} 1 ${-sd * 2} 1 Q${-sd * 8} 1 ${-sd * 9} -4 Z`,
      dim(col),
    );
    c(`M${sd * 9} -12 L${sd * 16} -9 L${sd * 9} -8 Z`, dim("#F2A24C"));
    c(E(sd * 5, -11, 1.4), "#2F3C45");
    c(E(sd * 3, -4, 4, 3.4), dim("#FBFAF5"));
  }
  // A telegraph pole whose wire runs off to the right.
  function pole(g, x, y, end) {
    const c = (d, f) => cut(g, d, f, x, y);
    c(R(-6, -196, 12, 230, 5), css(P.pole));
    c(R(-31, -180, 62, 9, 4), css(P.pole));
    pen(g, `M30 -174 Q70 -150 ${end - x} -152`, css(mix(P.pole, P.trunk, 0.5)), 2.2, x, y);
    sides((sd, q) => c(R(sd > 0 ? 1 : -6, -196, 5, 230, 2), shadow(0.2 * q)));
    if (P.snowy) {
      c("M-32 -180 Q-20 -186 -6 -183 L-6 -179 L-31 -178 Z M6 -183 Q20 -187 32 -180 L31 -178 L6 -179 Z", css(P.cap));
      c("M-7 -194 Q-5 -203 1 -202 Q8 -202 7 -194 Z", css(P.cap));
    }
  }

  // ---------- drawn every frame ----------
  const BOAT = { hull: sprite("M-24 0 L24 0 L18 9 L-18 9 Z", 1.2), mast: sprite(R(-1, -46, 2, 46), 1.2) };
  function sailboat(g, x, y, z, t, main, jib) {
    const belly = 9 + Math.sin(t * 0.5) * 2;
    g.save();
    g.translate(x, y + Math.sin(t * 0.9) * 2);
    g.scale(z, z);
    g.rotate(Math.sin(t * 0.9) * 0.05);
    g.fillStyle = dim("#5E4A3A");
    g.fill(BOAT.mast);
    g.fillStyle = dim("#8A6E52");
    g.fill(BOAT.hull);
    g.scale(1.2, 1.2);
    g.fillStyle = dim(main, 0.2);
    g.beginPath();
    g.moveTo(1, -44);
    g.quadraticCurveTo(1 + belly, -24, 2, -4);
    g.lineTo(22, -4);
    g.quadraticCurveTo(14 + belly * 0.4, -26, 1, -44);
    g.fill();
    g.fillStyle = dim(jib, 0.2);
    g.beginPath();
    g.moveTo(-1, -40);
    g.quadraticCurveTo(-6 + belly * 0.3, -22, -2, -4);
    g.lineTo(-18, -4);
    g.quadraticCurveTo(-10, -22, -1, -40);
    g.fill();
    g.restore();
  }
  const DUCK = {
    body: sprite(
      "M-15 -3 Q-19 -11 -21 -11 Q-10 -9 -3 -8 Q2 -9 4 -13 Q4 -20 11 -20 Q18 -19 17 -13 Q16 -9 15 -6 Q13 2 2 2 L-7 2 Q-13 2 -15 -3 Z",
    ),
    wing: sprite("M-10 -4 Q-3 -8 6 -4 Q1 1 -5 0 Z"),
    beak: sprite("M16 -15 L24 -12 L16 -11 Z"),
  };
  function duck(g, x, y, z, t, col) {
    g.save();
    g.translate(x, y + Math.sin(t * 1.2 + x) * 1.2);
    g.scale(z, z);
    g.strokeStyle = css(mix(P.sea, WHITE, 0.5), 0.7);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-34, 4);
    g.lineTo(28, 4);
    g.stroke();
    g.fillStyle = dim(col, 0.5);
    g.fill(DUCK.body);
    g.fillStyle = shadow(0.22);
    g.fill(DUCK.wing);
    g.fillStyle = dim("#F2A24C", 0.4);
    g.fill(DUCK.beak);
    g.fillStyle = "#2F3C45";
    g.beginPath();
    g.arc(12.5, -15.5, 1.4, 0, TAU);
    g.fill();
    g.restore();
  }
  // Light from the sun or moon on the water below it.
  function glitter(g, t, v, x, y, n = 7) {
    g.lineCap = "round";
    g.lineWidth = 4.2;
    for (let i = 0; i < n; i++) {
      const w = (10 + i * 5.5) * (0.75 + 0.25 * Math.sin(t * 0.8 + i * 1.9)),
        o = Math.sin(t * 0.5 + i * 2.3) * 6;
      g.strokeStyle = css(P.orb, (0.62 - i * 0.045) * v.shine);
      g.beginPath();
      g.moveTo(x + o - w, y + i * 12.5);
      g.lineTo(x + o + w, y + i * 12.5);
      g.stroke();
    }
  }
  // Rows of [height, swell, how close the crests are, how fast they rise].
  function ripples(g, t, v, rows) {
    g.strokeStyle = css(mix(P.sea, WHITE, 0.45), 0.7);
    g.lineWidth = 2.6;
    g.setLineDash([84, 36, 19, 48]);
    rows.forEach(([y, a, f, w], i) => {
      g.lineDashOffset = -t * (8 + i * 4) + i * 57;
      g.beginPath();
      for (let x = v.l; x <= v.r; x += 30) g.lineTo(x, y + a * Math.sin(f * x - w * t + i * 2));
      g.stroke();
    });
    g.setLineDash([]);
  }
  const FLAME = {
    a: sprite("M-22 -1 L20 -9 L22 -4 L-20 5 Z"),
    b: sprite("M22 -1 L-20 -9 L-22 -4 L20 5 Z"),
    out: sprite("M-13 -4 Q-17 -18 -6 -27 Q-5 -20 0 -19 Q0 -32 7 -42 Q8 -30 13 -23 Q18 -12 12 -4 Z"),
    in: sprite("M-7 -4 Q-9 -13 -1 -20 Q1 -14 5 -14 Q10 -8 6 -4 Z"),
  };
  function fire(g, t, x, y) {
    if (P.night > 0.05) halo(g, x, y - 14, 88 + 3 * Math.sin(t * 6) + 2 * Math.sin(t * 9.7), LAMP, 0.36 * P.night);
    g.save();
    g.translate(x, y);
    g.fillStyle = shadow(0.16);
    g.beginPath();
    g.ellipse(0, 3, 32, 6, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#7A5E45";
    g.fill(FLAME.a);
    g.fillStyle = "#96734F";
    g.fill(FLAME.b);
    g.save();
    g.transform(1, 0, 0.07 * Math.sin(t * 5), 1 + 0.08 * Math.sin(t * 11), 0, 0);
    g.fillStyle = "#EE8A4E";
    g.fill(FLAME.out);
    g.transform(1, 0, 0.05 * Math.sin(t * 7), 1 + 0.1 * Math.sin(t * 13), 0, 0);
    g.fillStyle = "#F9D26E";
    g.fill(FLAME.in);
    g.restore();
    for (let i = 0; i < 4; i++) {
      const q = (t * 0.45 + i / 4) % 1;
      g.fillStyle = `rgba(247,168,91,${1 - q})`;
      g.beginPath();
      g.arc(Math.sin(i * 2.4 + q * 5) * 11, -36 - q * 46, 2.2 * (1 - q * 0.6), 0, TAU);
      g.fill();
    }
    g.restore();
  }
  const BULBS = ["#D9695F", "#F2C94C", "#4FA3A0", "#E98AA8", "#F2C94C", "#6F8FA8", "#D9695F"];
  function lights(g, t, [x0, y0], [x1, y1]) {
    const at = (q) => [
      lerp(x0, x1, q) + Math.sin(t * 0.9) * 1.6 * Math.sin(q * Math.PI),
      lerp(y0, y1, q) + 96 * q * (1 - q),
    ];
    g.strokeStyle = css(P.trunk);
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i <= 16; i++) g.lineTo(...at(i / 16));
    g.stroke();
    BULBS.forEach((c, i) => {
      const [x, y] = at((i + 0.7) / 7.4),
        on = 0.7 + 0.3 * Math.sin(t * 1.3 + i * 2.1);
      if (P.night > 0.05) halo(g, x, y + 6, 14, hex(c), 0.62 * P.night * on);
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y + 6, 3.8, 5.2, 0, 0, TAU);
      g.fill();
    });
  }
  function smoke(g, x, y, t, n, z) {
    for (let i = 0; i < n; i++) {
      const q = (t * 0.1 + i / n) % 1;
      g.fillStyle = css(mix(P.cloud, WHITE, 0.4), 0.55 * Math.min(1, q * 6) * Math.pow(1 - q, 1.3));
      g.beginPath();
      g.arc(x + q * 34 + Math.sin(q * 7 + i * 2) * 6, y - q * 86 * z, (3.5 + q * 14) * z, 0, TAU);
      g.fill();
    }
  }
  function grass(g, t, v, f) {
    g.strokeStyle = css(P.grass);
    g.lineWidth = 2.4;
    g.lineCap = "round";
    g.beginPath();
    for (let i = 0; i < 17; i++) {
      const x = lerp(v.l + 90, v.r - 90, i / 16) + Math.sin(i * 7.7) * 24,
        y = f(x) + 2,
        w = 3 + Math.sin(t * 0.9 - x * 0.006) * 2.6;
      for (let j = 0; j < 2 + (i % 2); j++) {
        const h = 9 + ((i * 5 + j * 7) % 8),
          bx = x + j * 4.6;
        g.moveTo(bx, y);
        g.quadraticCurveTo(bx + w * 0.3, y - h * 0.6, bx + w + (j - 1) * 2, y - h);
      }
    }
    g.stroke();
  }

  // How hard it blows at x just now: about 1 on an ordinary day, more when the real wind (km/h) is up.
  const gust = (x, t, wind) =>
    1 + 0.6 * Math.sin(t * 0.31 - x * 0.002) + 0.35 * Math.sin(t * 0.83 - x * 0.005) + wind * 0.03;
  // The same wind for leaves and grass: never quite still, never wild.
  const breeze = (t, x, v) => 0.55 * clamp(gust(x, t, v.wind), 0.15, 2.4);
  // Clock hands at the time the page shows.
  function hands(g, x, y, r) {
    const now = Sun.now(),
      m = now.getMinutes() / 60,
      h = ((now.getHours() % 12) + m) / 12;
    g.strokeStyle = "#3B3A46";
    g.lineCap = "round";
    for (const [q, len, w] of [
      [h, 0.62, 0.24],
      [m, 1, 0.16],
    ]) {
      const a = q * TAU;
      g.lineWidth = r * w;
      g.beginPath();
      g.moveTo(x - Math.sin(a) * r * 0.14, y + Math.cos(a) * r * 0.14);
      g.lineTo(x + Math.sin(a) * r * len, y - Math.cos(a) * r * len);
      g.stroke();
    }
  }

  // ---------- for whatever passes through ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const ease = (v, to, rate, dt) => v + (to - v) * (1 - Math.exp(-rate * dt));
  const fill = (g, p, c) => {
    g.fillStyle = c;
    g.fill(p);
  };
  const dot = (g, x, y, rx, ry, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fill();
  };
  // A picture of what stands at the water, upside down, laid on it row by row: each row slides a little, and the nearer the
  // water is to us, the more its waves bend it. bend: how far the furthest row slides, and how much more the nearest one does.
  function reflection(g, picture, t, { x, y, w, h }, { bend: [far, more], rows = 26, pace = 1.15, fade }) {
    if (!picture) return;
    const tall = h / rows,
      from = picture.height / rows;
    g.save();
    for (let i = 0; i < rows; i++) {
      const q = i / rows,
        off = (far + more * q) * (0.65 * Math.sin(i * 0.95 - t * pace) + 0.35 * Math.sin(i * 0.43 + t * 0.7)),
        over = i < rows - 1 ? 1 : 0;
      if (fade) g.globalAlpha = lerp(...fade, q);
      g.drawImage(
        picture,
        0,
        i * from,
        picture.width,
        from + over,
        x + off,
        y + i * tall,
        w,
        tall + (over * tall) / from,
      );
    }
    g.restore();
  }
  // Something floating, drawn as it is and again upside down below its own waterline, so the two always move together.
  function mirrored(g, x, line, wide, tall, a, draw) {
    g.save();
    g.beginPath();
    g.rect(x - wide, line, wide * 2, tall);
    g.clip();
    g.globalAlpha *= a;
    g.translate(0, 2 * line);
    g.scale(1, -1);
    draw();
    g.restore();
    g.save();
    g.beginPath();
    g.rect(x - wide, line - tall * 3, wide * 2, tall * 3 + 0.5);
    g.clip();
    draw();
    g.restore();
  }
  // Where a foot is, d units into the walk: planted, it stays put on the ground while the body moves over it; lifted, it swings forward.
  function foot(d, stride, planted, off) {
    const p = (((d / stride + off) % 1) + 1) % 1,
      a = (stride * planted) / 2;
    if (p < planted) return [a - (2 * a * p) / planted, 0];
    const q = (p - planted) / (1 - planted);
    return [-a + 2 * a * smooth(0, 1, q), Math.sin(Math.PI * q)];
  }
  // Acts that each last some seconds, one after another: [name, seconds] or { last: seconds }.
  function timeline() {
    const lasts = (step) => step.last ?? step[1];
    return {
      plan: null,
      act: 0,
      time: 0,
      start(plan) {
        this.plan = plan;
        this.act = this.time = 0;
      },
      // True once the last act is over.
      step(dt) {
        this.time += dt;
        const last = lasts(this.plan[this.act]);
        if (this.time > last) {
          this.time -= last;
          this.act++;
        }
        return this.act >= this.plan.length;
      },
      // Seconds since an act began; -1 before that.
      since(i) {
        let s = this.time;
        for (let j = this.act - 1; j >= i; j--) s += lasts(this.plan[j]);
        return this.act >= i ? s : -1;
      },
    };
  }
  // Something that comes by, leaves, and comes back after a while. begin() sets up a pass;
  // move(dt, t) returns true when it is over.
  function passing(at, begin, move, draw) {
    let wait = 0,
      on = false;
    return {
      at,
      done: false,
      step(dt, t) {
        if (!on) {
          if ((wait -= dt) > 0) return;
          on = true;
          begin();
        }
        if (move(dt, t)) {
          on = false;
          wait = rand(8, 20);
        }
      },
      draw(g, t) {
        if (on) draw(g, t);
      },
    };
  }

  window.Props = {
    WHITE,
    DEEP,
    land,
    strip,
    beyond,
    drifts,
    strokes,
    pine,
    roundTree,
    cottage,
    bird,
    pole,
    duck,
    sailboat,
    glitter,
    ripples,
    fire,
    lights,
    smoke,
    grass,
    gust,
    breeze,
    hands,
    rand,
    pick,
    ease,
    fill,
    dot,
    reflection,
    mirrored,
    foot,
    timeline,
    passing,
  };
})();
