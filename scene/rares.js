// The sights that turn up in about one tab in forty.
(function () {
  "use strict";
  const { TAU, clamp, lerp, smooth, hex, css, vnoise, sprite, E, R } = Paper;
  const { dim, halo } = Palette;
  const { rand, pick, fill } = Props;
  const dot = (g, x, y, r, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  };

  // ---------- whale ----------
  // Outlines are kept as points, not Path2D, so the swimming wave can bend them without seams.
  function outline(x, y, ...curves) {
    const pts = [[x, y]];
    for (const [a, b, c, d, e, f] of curves) {
      const n = Math.max(6, Math.ceil(Math.hypot(e - x, f - y) / 7));
      for (let i = 1; i <= n; i++) {
        const u = i / n,
          v = 1 - u;
        pts.push([
          v * v * v * x + 3 * v * v * u * a + 3 * v * u * u * c + u * u * u * e,
          v * v * v * y + 3 * v * v * u * b + 3 * v * u * u * d + u * u * u * f,
        ]);
      }
      x = e;
      y = f;
    }
    for (const p of pts) {
      const nx = p[0],
        ny = p[1];
      p[0] += (vnoise(nx * 0.04, ny * 0.04, 1) - 0.5) * 3.4;
      p[1] += (vnoise(nx * 0.04, ny * 0.04, 2) - 0.5) * 3.4;
    }
    return pts;
  }
  const BACK = outline(
    190,
    8,
    [188, -42, 130, -70, 50, -68],
    [-30, -66, -90, -36, -142, -14],
    [-152, -11, -158, -10, -164, -9],
    [-176, -22, -180, -54, -218, -64],
    [-218, -42, -208, -22, -194, -3],
    [-206, 10, -218, 28, -220, 52],
    [-190, 44, -172, 24, -160, 9],
    [-120, 20, -60, 58, 30, 63],
    [110, 68, 188, 50, 190, 8],
  );
  const BELLY = outline(
    190,
    16,
    [150, 32, 90, 22, 20, 34],
    [-40, 44, -100, 24, -150, 8],
    [-110, 24, -60, 57, 30, 62],
    [108, 67, 178, 50, 190, 16],
  );
  const SHADE = outline(
    -160,
    7,
    [-120, 18, -60, 54, 30, 59],
    [90, 62, 150, 54, 172, 40],
    [130, 50, 60, 48, 0, 42],
    [-60, 36, -110, 14, -160, 3],
  );
  const SHEEN = outline(150, -34, [112, -62, 40, -66, -30, -48], [30, -54, 100, -50, 150, -34]);
  const DORSAL = outline(
    -52,
    -48,
    [-62, -62, -76, -70, -94, -68],
    [-86, -56, -88, -44, -96, -34],
    [-82, -38, -66, -44, -52, -48],
  );
  const GROOVES = [
    [
      [172, 34],
      [120, 46],
      [50, 45],
      [-20, 45],
    ],
    [
      [160, 45],
      [112, 55],
      [52, 56],
      [-2, 54],
    ],
    [
      [176, 25],
      [130, 34],
      [80, 34],
      [30, 40],
    ],
  ];
  const FLIPPER = sprite("M2 -2 C16 26 -6 70 -66 90 C-56 70 -58 30 -30 0 Z");
  const bendY = (x, ph) => {
    const u = clamp((70 - x) / 290, 0, 1);
    return u * u * 30 * Math.sin(ph - u * 2.2);
  };
  function warped(g, pts, ph, col) {
    g.fillStyle = col;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      i ? g.lineTo(x, y + bendY(x, ph)) : g.moveTo(x, y + bendY(x, ph));
    }
    g.closePath();
    g.fill();
  }
  function paintWhale(g, ph, t, c) {
    const flap = Math.sin(ph * 0.5 + 0.6);
    g.save();
    g.translate(62, 22);
    g.rotate(-0.3 - flap * 0.2);
    g.scale(0.72, 0.72);
    fill(g, FLIPPER, c.far);
    g.restore();
    warped(g, DORSAL, ph, c.far);
    warped(g, BACK, ph, c.back);
    warped(g, SHEEN, ph, c.sheen);
    warped(g, BELLY, ph, c.belly);
    warped(g, SHADE, ph, c.shade);
    g.strokeStyle = c.groove;
    g.lineWidth = 2.6;
    g.lineCap = "round";
    g.beginPath();
    for (const [a, b, d, e] of GROOVES) {
      g.moveTo(a[0], a[1] + bendY(a[0], ph));
      g.bezierCurveTo(b[0], b[1] + bendY(b[0], ph), d[0], d[1] + bendY(d[0], ph), e[0], e[1] + bendY(e[0], ph));
    }
    g.stroke();
    for (const [x, y, r] of [
      [150, -30, 3.6],
      [138, -42, 2.6],
      [164, -20, 2.4],
      [-112, -22, 3],
      [-128, -12, 2],
    ])
      dot(g, x, y + bendY(x, ph), r, c.sheen);
    g.strokeStyle = c.line;
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(189, 15);
    g.bezierCurveTo(166, 27, 134, 26, 114, 14);
    g.stroke();
    dot(g, 108, 25, 9, c.blush);
    if (t % 5.3 < 0.18) {
      g.strokeStyle = c.eye;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(126, -4, 7, 0.25, Math.PI - 0.25);
      g.stroke();
    } else {
      dot(g, 126, 0, 8, c.eye);
      dot(g, 129, -3, 2.8, "#FBFAF5");
    }
    g.save();
    g.translate(44, 30);
    g.rotate(flap * 0.32);
    fill(g, FLIPPER, c.far);
    g.translate(-3, -2);
    g.scale(0.8, 0.78);
    fill(g, FLIPPER, c.fin);
    g.restore();
  }

  function whale(stage) {
    const SPRAY = 18,
      drops = Array.from({ length: SPRAY }, (_, i) => ({
        vx: ((i + 0.5) / SPRAY - 0.5) * 120 + rand(-8, 8),
        vy: -rand(92, 138),
        r: rand(3.2, 5.6),
        d: rand(0, 0.3),
      }));
    let dir = Math.random() < 0.6 ? 1 : -1,
      x = -dir * stage.view.half * 0.3,
      y = 0,
      wait = 0,
      age = 0,
      spout = -2.4;
    const colours = () => ({
      back: dim("#6688B0"),
      far: dim("#4F6C94"),
      fin: dim("#7899BD"),
      sheen: dim("#83A2C4"),
      belly: dim("#E9F0F2"),
      shade: "rgba(60,84,130,.17)",
      groove: dim("#B4C7D8"),
      line: dim("#40587C"),
      eye: dim("#27354A"),
      blush: css(hex("#E98AA8"), 0.55),
    });
    return {
      at: "sky",
      done: false,
      step(dt) {
        if (wait > 0) {
          wait -= dt;
          if (wait <= 0) {
            dir = -dir;
            x = -dir * (stage.view.half + 260);
            age = 0;
            spout = -3;
          }
          return;
        }
        age += dt;
        x += dir * 24 * dt;
        spout += dt;
        if (spout > 3) spout = -rand(7, 11);
        if (dir * x > stage.view.half + 520) wait = rand(20, 35);
      },
      draw(g, t) {
        if (wait > 0) return;
        const c = colours(),
          ph = t * 1.35,
          swim = Math.sin(age * 0.42);
        y = 190 + swim * 14;
        g.save();
        g.translate(x - dir * 258, 262 + Math.sin(age * 0.42 - 1.3) * 16);
        g.scale(dir * 0.34, 0.34);
        g.rotate(Math.cos(age * 0.42 - 1.3) * -0.07);
        paintWhale(g, t * 2.3 + 1, t + 2.1, c);
        g.restore();
        g.save();
        g.translate(x, y);
        g.scale(dir, 1);
        g.rotate(Math.cos(age * 0.42) * -0.045);
        paintWhale(g, ph, t, c);
        g.restore();
        if (spout > 0)
          for (const d of drops) {
            const q = spout - d.d;
            if (q <= 0 || q > 1.9) continue;
            const px = x + dir * 96 + d.vx * q * 0.8,
              py = y - 66 + d.vy * q + 82 * q * q;
            g.globalAlpha = 1 - smooth(1.1, 1.9, q);
            g.fillStyle = dim("#FBFAF5");
            g.beginPath();
            g.ellipse(px, py, d.r * 0.72, d.r * 1.25, Math.atan2(d.vx * 0.8, -(d.vy + 164 * q)), 0, TAU);
            g.fill();
          }
        g.globalAlpha = 1;
      },
    };
  }

  // ---------- rainbow ----------
  const BOW = ["#E2746C", "#F0A465", "#F4D267", "#93C58A", "#6FB3D3", "#9A8CCB"];
  function rainbow(stage) {
    const N = 140,
      edges = Array.from({ length: BOW.length + 1 }, () => new Float32Array((N + 1) * 2));
    let made = 0,
      age = 0;
    function cutArcs(half) {
      made = half;
      const rx = clamp(half * 0.9, 620, 840);
      edges.forEach((e, k) => {
        for (let i = 0; i <= N; i++) {
          const a = Math.PI * (1 - i / N),
            j = (vnoise(i * 0.22, k * 7.3, 3) - 0.5) * (k === 0 || k === BOW.length ? 9 : 4),
            in_ = k * 17 - j;
          e[i * 2] = Math.cos(a) * (rx - in_);
          e[i * 2 + 1] = 660 - Math.sin(a) * (540 - in_);
        }
      });
    }
    return {
      at: "sky",
      done: false,
      step(dt) {
        age += dt;
      },
      draw(g) {
        if (made !== stage.view.half) cutArcs(stage.view.half);
        g.globalAlpha = 0.58 - 0.2 * stage.P.night;
        BOW.forEach((col, k) => {
          // Each band starts a touch later than the one above, like the bristles of one brush.
          const u = clamp((age - 0.3 - [0.08, 0, 0.05, 0.02, 0.11, 0.16][k]) / 2, 0, 1),
            head = u * u * (3 - 2 * u) * N;
          if (head < 1) return;
          const a = edges[k],
            b = edges[k + 1],
            n = Math.floor(head);
          g.fillStyle = col;
          g.beginPath();
          g.moveTo(a[0], a[1]);
          for (let i = 1; i <= n; i++) g.lineTo(a[i * 2], a[i * 2 + 1]);
          if (u < 1) g.lineTo((a[n * 2] + b[n * 2]) / 2 + 12, (a[n * 2 + 1] + b[n * 2 + 1]) / 2);
          for (let i = n; i >= 0; i--) g.lineTo(b[i * 2], b[i * 2 + 1]);
          g.closePath();
          g.fill();
        });
        g.globalAlpha = 1;
      },
    };
  }

  // ---------- aurora ----------
  const RIBBONS = [
    { base: 215, tall: 150, amp: 34, k: 0.005, v: 0.11, ph: 0.4, col: "#9B7BE0", hem: "#C9A9F4", from: -1, to: 0.35 },
    {
      base: 285,
      tall: 175,
      amp: 46,
      k: 0.0042,
      v: -0.08,
      ph: 2.6,
      col: "#53D6A4",
      hem: "#A9F4CF",
      from: -0.72,
      to: 1.05,
    },
    { base: 345, tall: 96, amp: 30, k: 0.0068, v: 0.14, ph: 4.4, col: "#57C7C0", hem: "#B4F0E2", from: -1.05, to: 0.1 },
  ];
  function aurora(stage) {
    const N = 64,
      xs = new Float32Array(N + 1),
      lo = new Float32Array(N + 1),
      hi = new Float32Array(N + 1);
    let age = 0;
    function curtain(g, r, t, half) {
      const a = r.from * half - 40,
        b = r.to * half + 40;
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          x = lerp(a, b, u),
          taper = Math.pow(Math.sin(Math.PI * clamp(u, 0.001, 0.999)), 0.45),
          drift = t * r.v;
        const fold = Math.sin(x * r.k + drift * 4 + r.ph);
        xs[i] = x + 30 * Math.cos(x * r.k * 2 + drift * 5 + r.ph);
        lo[i] =
          r.base + r.amp * fold + 16 * Math.sin(x * r.k * 2.7 - drift * 6) + (vnoise(i * 0.7, r.ph * 9, 4) - 0.5) * 7;
        hi[i] = lo[i] - r.tall * taper * (0.66 + 0.55 * vnoise(x * 0.011 + drift * 2.5, r.ph * 5, 8));
      }
      const band = (i0, i1, top, bottom, col, alpha) => {
        g.globalAlpha = alpha;
        g.fillStyle = col;
        g.beginPath();
        for (let i = i0; i <= i1; i++) {
          const y = lerp(lo[i], hi[i], top);
          i > i0 ? g.lineTo(xs[i], y) : g.moveTo(xs[i], y);
        }
        for (let i = i1; i >= i0; i--) g.lineTo(xs[i], lerp(lo[i], hi[i], bottom));
        g.closePath();
        g.fill();
      };
      const o = smooth(0, 1.6, age) * (0.85 + 0.15 * Math.sin(t * 0.5 + r.ph));
      band(0, N, 1, 0, r.col, 0.17 * o);
      band(0, N, 0.55, 0, r.col, 0.16 * o);
      for (let i = 1; i + 3 <= N; i += 6) band(i, i + 3, 0.82 + 0.16 * Math.sin(i * 1.7 + r.ph), 0, r.col, 0.19 * o);
      band(0, N, 0.11, 0, r.hem, 0.5 * o);
    }
    return {
      at: "sky",
      done: false,
      step(dt) {
        age += dt;
      },
      draw(g, t) {
        for (const r of RIBBONS) curtain(g, r, t, stage.view.half);
        g.globalAlpha = 1;
      },
    };
  }

  // ---------- meteors ----------
  const SPARK = sprite("M0 -13 Q1.6 -1.6 13 0 Q1.6 1.6 0 13 Q-1.6 1.6 -13 0 Q-1.6 -1.6 0 -13 Z", 1, 1);
  function meteors(stage) {
    const ANG = 0.5,
      list = [];
    let next = 0.1,
      left = 3,
      big = 2.9;
    function add(bright, x, y) {
      const half = stage.view.half;
      list.push({
        x: x != null ? x : rand(-half + 220, half + 180),
        y: y != null ? y : rand(14, 250),
        age: 0,
        life: bright ? 1.7 : rand(0.7, 1.15),
        sp: bright ? 430 : rand(480, 660),
        len: bright ? 290 : rand(90, 190),
        w: bright ? 5 : rand(2.1, 3.4),
        bright,
      });
    }
    return {
      at: "sky",
      done: false,
      step(dt) {
        next -= dt;
        big -= dt;
        if (next <= 0) {
          add(false);
          if (--left > 0) next = rand(0.07, 0.3);
          else {
            left = (3 + Math.random() * 4) | 0;
            next = rand(0.45, 1.5);
          }
        }
        if (big <= 0) {
          add(true, rand(-0.15, 0.8) * stage.view.half, rand(40, 130));
          big = rand(5, 9);
        }
        for (let i = list.length - 1; i >= 0; i--) if ((list[i].age += dt) >= list[i].life) list.splice(i, 1);
      },
      draw(g) {
        for (const m of list) {
          const k = m.age / m.life,
            d = m.sp * m.age,
            fade = Math.min(1, k * 6) * (1 - smooth(0.55, 1, k)),
            len = Math.min(d + 12, m.len) * (1 - 0.4 * smooth(0.6, 1, k));
          g.save();
          g.translate(m.x - Math.cos(ANG) * d, m.y + Math.sin(ANG) * d);
          g.rotate(-ANG);
          if (m.bright) halo(g, 0, 0, 34, [190, 214, 255], 0.55 * fade);
          for (const [long, wide, alpha] of [
            [1, 1, 0.34],
            [0.55, 0.75, 0.8],
          ]) {
            g.globalAlpha = alpha * fade;
            g.fillStyle = "#E8F0FF";
            g.beginPath();
            g.moveTo(-3, 0);
            g.quadraticCurveTo(-1, -m.w * wide, m.w * 2, -m.w * wide * 0.7);
            g.lineTo(len * long, 0);
            g.lineTo(m.w * 2, m.w * wide * 0.7);
            g.quadraticCurveTo(-1, m.w * wide, -3, 0);
            g.fill();
          }
          g.globalAlpha = fade;
          if (m.bright) {
            g.rotate(ANG + m.age * 0.7);
            fill(g, SPARK, "#FFF3D6");
          }
          dot(g, 0, 0, m.w * 0.95, "#FFF9E8");
          g.restore();
        }
        g.globalAlpha = 1;
      },
    };
  }

  // ---------- fireworks ----------
  const FIRE_COLS = ["#D9695F", "#F2C94C", "#4FA3A0", "#E98AA8"];
  const PETAL = sprite("M-11 0 Q-2 -5.4 11 0 Q-2 5.4 -11 0 Z", 1, 1.6);
  function fireworks(stage) {
    const bursts = [];
    let next = 0.25,
      count = 0,
      lastCol = "";
    function launch() {
      const half = stage.view.half,
        col = pick(FIRE_COLS.filter((c) => c !== lastCol)),
        side = count % 2 ? 1 : -1,
        n = count++;
      lastCol = col;
      const inner = pick(FIRE_COLS.filter((c) => c !== col)),
        size = rand(0.85, 1.2),
        bits = [];
      for (const [num, sp, c, z] of [
        [30, 232, col, 1.5],
        [18, 134, inner, 1.15],
      ]) {
        const turn = rand(0, TAU);
        for (let i = 0; i < num; i++) {
          const a = turn + (i / num) * TAU + rand(-0.07, 0.07),
            v = sp * size * rand(0.86, 1.08);
          bits.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, z: z * rand(0.8, 1.15), ph: rand(0, TAU) });
        }
      }
      bursts.push({ x: side * rand(0.14, 0.72) * half, y: rand(150, 280), col, bits, age: n < 2 ? 0 : -0.95 });
    }
    return {
      at: "air",
      done: false,
      step(dt) {
        next -= dt;
        if (next <= 0) {
          launch();
          next = count < 4 ? 1.05 : Math.random() < 0.22 ? 0.4 : rand(1.1, 2.4);
        }
        for (let i = bursts.length - 1; i >= 0; i--) if ((bursts[i].age += dt) > 3.1) bursts.splice(i, 1);
      },
      draw(g) {
        for (const b of bursts) {
          if (b.age < 0) {
            const q = 1 + b.age / 0.95,
              e = 1 - (1 - q) * (1 - q);
            g.lineCap = "round";
            g.strokeStyle = b.col;
            g.lineWidth = 4;
            for (let i = 0; i < 3; i++) {
              const u = e - i * 0.07;
              if (u < 0) continue;
              g.globalAlpha = 1 - i * 0.3;
              const py = lerp(520, b.y, u);
              g.beginPath();
              g.moveTo(b.x + Math.sin(u * 9) * 2, py);
              g.lineTo(b.x + Math.sin(u * 9) * 2, py + 14 - i * 3);
              g.stroke();
            }
            continue;
          }
          const a = b.age,
            reach = (1 - Math.exp(-2.3 * a)) / 2.3,
            sink = 22 * a * a,
            fade = 1 - smooth(1.5, 3.05, a),
            col = hex(b.col);
          g.globalAlpha = 1;
          if (a < 0.9) halo(g, b.x, b.y, 70 + 90 * smooth(0, 0.5, a), col, 0.6 * (1 - a / 0.9));
          for (const p of b.bits) {
            const k = Math.exp(-2.3 * a),
              x = b.x + p.vx * reach,
              y = b.y + p.vy * reach + sink,
              size = p.z * (1 - 0.55 * smooth(0.9, 3, a));
            g.save();
            g.translate(x, y);
            g.rotate(Math.atan2(p.vy * k + 44 * a, p.vx * k));
            g.scale(size * (0.6 + 0.8 * Math.min(1, k * 2.4)), size);
            g.globalAlpha = fade * (0.86 + 0.14 * Math.sin(a * 5 + p.ph));
            fill(g, PETAL, p.c);
            g.restore();
          }
          if (!stage.place.water) continue;
          const glow = smooth(0, 0.3, a) * (1 - smooth(0.8, 2.6, a));
          g.strokeStyle = b.col;
          g.lineCap = "round";
          g.lineWidth = 3.6;
          for (let i = 0; i < 6; i++) {
            const w = (34 - i * 3) * (0.7 + 0.3 * Math.sin(a * 3 + i * 2.1)),
              x = b.x + Math.sin(a * 1.7 + i * 2.6) * 14,
              y = stage.place.water.top + 4 + i * 12.5;
            g.globalAlpha = 0.55 * glow * (1 - i * 0.1);
            g.beginPath();
            g.moveTo(x - w, y);
            g.lineTo(x + w, y);
            g.stroke();
          }
        }
        g.globalAlpha = 1;
      },
    };
  }

  // ---------- ufo ----------
  const HULL = sprite("M-74 6 C-70 -8 -34 -17 0 -17 C34 -17 70 -8 74 6 C60 20 30 24 0 24 C-30 24 -60 20 -74 6 Z", 1, 3);
  const UNDER = sprite("M-70 9 C-40 17 40 17 70 9 C58 21 30 25 0 25 C-30 25 -58 21 -70 9 Z", 1, 3);
  const BELLYCUP = sprite("M-28 22 C-22 35 22 35 28 22 Z", 1, 2),
    DOME = sprite("M-36 -12 C-37 -46 -20 -60 0 -60 C20 -60 37 -46 36 -12 Z", 1, 3);
  const SHINE = sprite("M-28 -24 C-27 -42 -17 -51 -6 -54 C-15 -45 -20 -35 -21 -24 Z", 1, 1),
    ALIEN = sprite("M-14 -13 C-20 -28 -14 -42 0 -42 C14 -42 20 -28 14 -13 Z", 1, 2);
  const OWL = sprite("M-13 14 C-18 0 -14 -12 -12 -20 L-5 -14 Q0 -16 5 -14 L12 -20 C14 -12 18 0 13 14 Z", 1, 2),
    OWLFACE = sprite(`${E(-5.5, -4, 6.4)} ${E(5.5, -4, 6.4)}`, 1, 1),
    BEAK = sprite("M-2.6 0 L2.6 0 L0 5 Z", 1, 0.6);
  const BANG = sprite(`${R(-4, -26, 8, 20, 3)} ${E(0, 2, 4.4)}`, 1, 1.5);
  function ufo(stage) {
    let age = 0;
    const me = {
      at: "air",
      done: false,
      step(dt) {
        age += dt;
        if (age > 12.4) me.done = true;
      },
      draw(g, t) {
        const { half, ox } = stage.view,
          { x: px, foot, top } = stage.place.lure(stage.view);
        const tx = px - ox,
          hy = top - 116;
        const inn = smooth(0, 2.6, age),
          owl = smooth(5.6, 6.1, age) * (1 - smooth(9.6, 10.1, age)),
          shock = smooth(6.1, 6.35, age) * (1 - smooth(8.6, 9, age)),
          away = Math.pow(clamp((age - 9.4) / 1.3, 0, 1), 3);
        const x =
          lerp(-half - 110, tx, inn) +
          Math.sin(age * 5.2) * 38 * (1 - inn) * inn * 2 +
          shock * 26 +
          away * (half - tx + 500);
        const y =
          lerp(hy - 150, hy, inn) +
          Math.sin(age * 2.2) * 5 +
          Math.sin(age * 7) * 16 * (1 - inn) -
          shock * 22 -
          away * 420;
        const tilt = Math.sin(age * 4.3) * (0.22 * (1 - inn) + 0.035) + shock * 0.2 + smooth(9.2, 9.7, age) * 0.3;
        const beam = smooth(3, 3.8, age) * (1 - smooth(6.2, 6.4, age));
        if (beam > 0) {
          g.fillStyle = "#FFF1B8";
          for (const [w, a] of [
            [1, 0.34],
            [0.55, 0.3],
          ]) {
            g.globalAlpha = a * beam;
            g.beginPath();
            g.moveTo(x - 20 * w, y + 28);
            g.lineTo(x + 20 * w, y + 28);
            g.lineTo(tx + 50 * w, foot);
            g.quadraticCurveTo(tx, foot + 14 * w, tx - 50 * w, foot);
            g.closePath();
            g.fill();
          }
          g.globalAlpha = 0.85 * beam;
          for (let i = 0; i < 6; i++) {
            const q = (age * 0.4 + i / 6) % 1;
            dot(g, lerp(tx, x, q) + Math.sin(i * 2.4) * lerp(34, 12, q), lerp(foot - 6, y + 34, q), 2.6, "#FFF8DC");
          }
          g.globalAlpha = 1;
        }
        if (owl > 0) {
          g.save();
          g.translate(tx, top + 10 - owl * 18);
          fill(g, OWL, dim("#A57A58"));
          fill(g, OWLFACE, dim("#F4E8D4"));
          const blink = (age > 7.3 && age < 7.5) || (age > 7.7 && age < 7.9);
          for (const sd of [-1, 1])
            if (blink) {
              g.fillStyle = "#2F3C45";
              g.fillRect(sd * 5.5 - 3.5, -5, 7, 2);
            } else dot(g, sd * 5.5, -4, 3, "#2F3C45");
          fill(g, BEAK, dim("#F2A24C"));
          g.restore();
        }
        if (away > 0 && away < 1) {
          g.strokeStyle = dim("#FBFAF5", 0.2);
          g.lineCap = "round";
          g.lineWidth = 5;
          g.globalAlpha = 0.7 * (1 - away);
          g.beginPath();
          for (const [dx, dy] of [
            [-96, 34],
            [-112, 62],
            [-70, 76],
          ]) {
            g.moveTo(x + dx, y + dy);
            g.lineTo(x + dx - 120 * away, y + dy + 80 * away);
          }
          g.stroke();
          g.globalAlpha = 1;
        }
        if (age > 10.7) return;
        g.save();
        g.translate(x, y);
        g.rotate(tilt);
        g.save();
        g.clip(DOME);
        g.globalAlpha = 0.85;
        fill(g, DOME, dim("#BFE3EC", 0.3));
        g.globalAlpha = 1;
        g.translate(0, -shock * 7);
        g.strokeStyle = dim("#5E9E62");
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(0, -40);
        g.quadraticCurveTo(2, -48, 7, -50);
        g.stroke();
        dot(g, 8, -50, 3.4, dim("#E98AA8", 0.2));
        fill(g, ALIEN, dim("#93C77E"));
        const look = clamp((tx - x) / 40, -1, 1) * 2;
        for (const sd of [-1, 1]) {
          dot(g, sd * 6.5, -28, 4.6 + shock * 2, "#FBFAF5");
          dot(g, sd * 6.5 + look, -27 + 1.4 * (1 - shock), 2.4 - shock * 0.9, "#2F3C45");
        }
        if (shock > 0.5) dot(g, 0, -18, 2.8, "#2F3C45");
        else {
          g.strokeStyle = "#2F3C45";
          g.lineWidth = 1.8;
          g.beginPath();
          g.arc(0, -21, 4, 0.4, Math.PI - 0.4);
          g.stroke();
        }
        g.restore();
        g.globalAlpha = 0.75;
        fill(g, SHINE, "#FFFFFF");
        g.globalAlpha = 1;
        fill(g, BELLYCUP, dim("#5E6E78"));
        fill(g, HULL, dim("#C3CDD6"));
        fill(g, UNDER, dim("#8894A6"));
        g.strokeStyle = dim("#E4EAEE");
        g.lineWidth = 3;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(-52, -5);
        g.quadraticCurveTo(-26, -13, 0, -12);
        g.stroke();
        for (let i = 0; i < 5; i++) {
          const lx = -48 + i * 24,
            ly = 8 - Math.abs(i - 2) * 1.2,
            on = 0.5 + 0.5 * Math.sin(age * 4 - i * 1.1);
          if (stage.P.night > 0.3) halo(g, lx, ly, 13, hex("#F2C94C"), 0.7 * on);
          dot(g, lx, ly, 5, dim(FIRE_COLS[i % 4], 0.15));
          g.globalAlpha = on * 0.6;
          dot(g, lx, ly, 3, "#FFF8DC");
          g.globalAlpha = 1;
        }
        g.restore();
        if (shock > 0) {
          g.save();
          g.translate(x + 58, y - 56);
          g.rotate(0.22);
          g.scale(shock, shock);
          fill(g, BANG, dim("#D9695F", 0.15));
          g.restore();
        }
      },
    };
    return me;
  }

  window.Rares = {
    whale: { name: "Sky whale", when: ["dawn", "day", "afternoon"], cast: whale },
    rainbow: { name: "Rainbow", when: ["day", "afternoon"], cast: rainbow },
    aurora: { name: "Northern lights", when: ["night"], cast: aurora },
    meteors: { name: "Meteor shower", when: ["night"], cast: meteors },
    fireworks: { name: "Fireworks", when: ["evening", "night"], cast: fireworks },
    ufo: { name: "Visitor from far away", when: ["dawn", "day", "afternoon", "evening", "night"], cast: ufo },
  };
})();
