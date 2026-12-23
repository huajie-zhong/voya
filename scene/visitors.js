// The things that pass through: each factory takes the stage and gives back an actor.
(function () {
  "use strict";
  const { TAU, clamp, lerp, smooth, mix, css, sprite, E } = Paper;
  const { LAMP, dim, shadow, sides, halo } = Palette;
  const { rand, ease, fill, dot, passing } = Props;

  // ---------- birds ----------
  const BIRD = {
    body: sprite("M15 -2 Q12 -9 4 -7 Q-4 -6 -12 -3 L-25 -6 L-22 0 L-26 4 L-12 3 Q0 10 10 4 Q15 2 15 -2 Z", 1, 3),
    belly: sprite("M13 1 Q6 9 -3 6 Q-9 5 -12 3 Q0 4 13 1 Z", 1, 2),
    beak: sprite("M14 -3 L22 0 L14 2 Z", 1, 1),
  };
  function wing(g, lift, c) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(7, -2);
    g.quadraticCurveTo(2, lift * 0.85 - 4, -13, lift);
    g.quadraticCurveTo(-7, lift * 0.35, -9, 0);
    g.closePath();
    g.fill();
  }
  function birds(stage) {
    let dir, x, y, speed, age, flock;
    return passing(
      "air",
      () => {
        dir = Math.random() < 0.7 ? 1 : -1;
        x = -dir * (stage.view.half + 20);
        y = rand(190, 320);
        speed = rand(125, 160);
        age = 0;
        flock = Array.from({ length: 5 + ((Math.random() * 3) | 0) }, (_, i) => {
          const row = Math.ceil(i / 2),
            sd = i % 2 ? 1 : -1;
          return {
            back: row * 52 + rand(-10, 14),
            off: sd * row * 24 + rand(-10, 10),
            s: rand(0.85, 1.1),
            ph: rand(0, TAU),
            flap: rand(0, TAU),
            amp: 1,
            glide: false,
            next: rand(0.6, 2),
          };
        });
      },
      (dt, t) => {
        age += dt;
        x += dir * speed * dt;
        for (const b of flock) {
          if ((b.next -= dt) <= 0) {
            b.glide = !b.glide;
            b.next = b.glide ? rand(0.5, 1.4) : rand(1, 2.4);
          }
          b.amp = ease(b.amp, b.glide ? 0 : 1, 6, dt);
          b.flap += dt * 10 * (0.35 + 0.65 * b.amp);
        }
        return x * dir > stage.view.half + 260;
      },
      (g, t) => {
        const back = dim("#4A5578"),
          body = dim("#5B6B8C"),
          pale = dim("#DCE3EC"),
          beak = dim("#F2A24C");
        for (const b of flock) {
          const lift = lerp(-5, -19 * Math.sin(b.flap), b.amp);
          g.save();
          g.translate(
            x - dir * b.back + Math.sin(t * 0.7 + b.ph) * 8,
            y + b.off + Math.sin(age * 0.5) * 26 + Math.sin(t * 1.1 + b.ph) * 6 + Math.sin(b.flap) * 2 * b.amp,
          );
          g.scale(dir * b.s, b.s);
          g.save();
          g.translate(5, -2);
          wing(g, lift * 0.85, back);
          g.restore();
          fill(g, BIRD.body, body);
          fill(g, BIRD.belly, pale);
          fill(g, BIRD.beak, beak);
          dot(g, 9, -3, 1.4, 1.4, "#2F3C45");
          wing(g, lift, back);
          g.restore();
        }
      },
    );
  }

  // ---------- paper plane ----------
  const PLANE = {
    far: sprite("M42 0 L-30 -24 L-18 -3 Z", 1, 2),
    keel: sprite("M42 0 L-20 -1 L-17 14 Z", 1, 2),
    near: sprite("M42 0 L-40 -7 L-22 7 Z", 1, 2),
    fold: sprite("M42 0 L-24 -1 L-22 2 Z", 1, 1),
  };
  function plane(stage) {
    let dir, s, span, y0, loop, ph;
    const where = (u) => {
      let x = dir * (u * span - span / 2),
        y = y0 + 34 * Math.sin(u * 8 + ph) + u * 60;
      const w = (u - loop) / 0.17;
      if (w > 0 && w < 1) {
        const f = TAU * smooth(0, 1, w);
        x += dir * 84 * Math.sin(f);
        y -= 70 * (1 - Math.cos(f));
      }
      return [x, y];
    };
    return passing(
      "air",
      () => {
        dir = Math.random() < 0.6 ? 1 : -1;
        s = 0;
        span = stage.view.half * 2 + 80;
        y0 = rand(250, 350);
        ph = rand(0, TAU);
        // the loop falls in the outer third on the side it arrives from, clear of the clock
        loop = rand(0.16, 0.24);
      },
      (dt) => (s += (dt * 140) / span) >= 1,
      (g, t) => {
        const [x, y] = where(s),
          [ax, ay] = where(s - 0.003),
          [bx, by] = where(s + 0.003);
        g.translate(x, y);
        g.rotate(Math.atan2(by - ay, bx - ax));
        if (dir < 0) g.scale(1, -1);
        g.scale(1.2, 1.2 + 0.07 * Math.sin(t * 3));
        fill(g, PLANE.far, dim("#D9DDE4"));
        fill(g, PLANE.keel, dim("#B9B8C2"));
        fill(g, PLANE.near, dim("#FFFDF7"));
        fill(g, PLANE.fold, dim("#C9C9D2"));
      },
    );
  }

  // ---------- kite ----------
  const KITE = {
    tl: sprite("M0 -42 L0 -8 L-30 -8 Z", 1, 3),
    tr: sprite("M0 -42 L30 -8 L0 -8 Z", 1, 3),
    bl: sprite("M-30 -8 L0 -8 L0 46 Z", 1, 3),
    br: sprite("M0 -8 L30 -8 L0 46 Z", 1, 3),
    spar: sprite("M-1.2 -42 L1.2 -42 L1.2 46 L-1.2 46 Z M-30 -9.2 L30 -9.2 L30 -6.8 L-30 -6.8 Z", 1, 2),
    bow: sprite("M-11 -7 L0 0 L-11 7 Z M11 -7 L0 0 L11 7 Z", 1, 2),
  };
  function kite(stage) {
    const HAND = stage.place.kite;
    let x,
      y,
      tilt = 0,
      vx = 0;
    const goal = (t) => {
      const { half, ox } = stage.view,
        w = stage.wind(x || 0);
      const gx = clamp(HAND.x - ox + 120, -half * 0.55, -190) + w * 36 + Math.sin(t * 0.53) * 34;
      return [Math.min(gx, -120), 285 - w * 34 + Math.sin(t * 0.91) * 16 + Math.sin(t * 2.1) * 4];
    };
    return {
      at: "air",
      done: false,
      step(dt, t) {
        const [gx, gy] = goal(t);
        if (x == null) {
          x = gx;
          y = gy;
        }
        const nx = ease(x, gx, 1.1, dt);
        vx = ease(vx, (nx - x) / Math.max(dt, 0.001), 3, dt);
        x = nx;
        y = ease(y, gy, 1.1, dt);
        tilt = ease(tilt, clamp(0.28 + vx * 0.006, -0.1, 0.6) + Math.sin(t * 1.3) * 0.07, 3, dt);
      },
      draw(g, t) {
        const hx = HAND.x - stage.view.ox,
          hy = HAND.y - 14,
          cx = x,
          cy = y - 6;
        g.lineCap = "round";
        g.strokeStyle = shadow(0.6);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(hx, hy);
        g.quadraticCurveTo(lerp(hx, cx, 0.68), lerp(hy, cy, 0.38) + 34, cx, cy);
        g.stroke();
        if (hx > -stage.view.half) {
          g.save();
          g.translate(HAND.x - stage.view.ox, HAND.y);
          g.strokeStyle = dim("#3B4A55");
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(-3, -6);
          g.lineTo(-4, 1);
          g.moveTo(2, -6);
          g.lineTo(3, 1);
          g.stroke();
          dot(g, 0, -10, 6, 7, dim("#D9695F"));
          dot(g, 1, -20, 4.6, 4.6, dim("#FBE3D2"));
          dot(g, 0, -23, 5.2, 3.2, dim("#4FA3A0"));
          g.restore();
        }
        const bx = x - Math.sin(tilt) * 46,
          by = y + Math.cos(tilt) * 46;
        const tail = (u) => [
          bx + u * u * 66 - u * 14 + Math.sin(t * 3.2 - u * 7) * 13 * u,
          by + u * 112 - u * u * 24 + Math.cos(t * 3.2 - u * 7) * 5 * u,
        ];
        g.strokeStyle = dim("#8A6E52");
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(bx, by);
        for (let i = 1; i <= 16; i++) {
          const [a, b] = tail(i / 16);
          g.lineTo(a, b);
        }
        g.stroke();
        for (let i = 1; i <= 3; i++) {
          const [a, b] = tail(i / 3),
            [c, d] = tail(i / 3 - 0.06);
          g.save();
          g.translate(a, b);
          g.rotate(Math.atan2(b - d, a - c) + Math.PI / 2);
          fill(g, KITE.bow, dim(i % 2 ? "#4FA3A0" : "#F2C94C"));
          g.restore();
        }
        g.translate(x, y);
        g.rotate(tilt);
        fill(g, KITE.tl, dim("#F7DA7A"));
        fill(g, KITE.tr, dim("#F2C94C"));
        fill(g, KITE.bl, dim("#E98A84"));
        fill(g, KITE.br, dim("#D9695F"));
        fill(g, KITE.spar, dim("#8A6E52"));
      },
    };
  }

  // ---------- fox ----------
  const FOX = {
    body: sprite(
      "M-38 -40 C-40 -54 -22 -58 -6 -54 C8 -52 18 -60 32 -54 C44 -48 42 -32 30 -27 C14 -21 -8 -26 -22 -24 C-34 -23 -38 -30 -38 -40 Z",
      1,
      4,
    ),
    belly: sprite(
      "M-30 -27 C-14 -33 10 -29 22 -37 C30 -45 42 -44 39 -36 C36 -28 26 -25 14 -24 C0 -23 -12 -26 -22 -24 Z",
      1,
      3,
    ),
    tail: sprite("M4 -5 C-14 -18 -40 -22 -62 -8 C-66 -4 -68 1 -72 3 C-56 16 -26 17 -8 9 C-1 6 4 2 4 -5 Z", 1, 4),
    tip: sprite(
      "M-49 -14 C-55 -12 -60 -9 -62 -8 C-66 -4 -68 1 -72 3 C-66 8 -59 10 -52 11 C-55 5 -49 2 -52 -3 C-48 -6 -52 -10 -49 -14 Z",
      1,
      2,
    ),
    // head seen from the side, around the neck
    head: sprite("M-8 4 C-12 -14 2 -28 16 -24 C24 -22 28 -16 34 -12 L48 -5 C46 2 36 5 24 6 C12 12 -4 14 -8 4 Z", 1, 3),
    cheek: sprite("M48 -5 C46 2 36 5 24 6 C16 10 4 12 -2 9 C8 4 16 -2 28 -4 Z", 1, 2),
    ears: sprite("M-4 -16 L-2 -44 L13 -24 Z M10 -23 L21 -44 L26 -18 Z", 1, 2),
    inner: sprite("M0 -21 L0 -36 L8 -25 Z M15 -24 L20 -36 L22 -22 Z", 1, 1),
    // head turned to the viewer
    face: sprite(
      "M0 13 C-8 12 -18 6 -29 -2 L-21 -7 C-22 -22 -12 -30 0 -30 C12 -30 22 -22 21 -7 L29 -2 C18 6 8 12 0 13 Z",
      1,
      3,
    ),
    mask: sprite(
      "M0 13 C-8 12 -18 6 -29 -2 L-20 -5 C-12 -7 -6 -6 0 -12 C6 -6 12 -7 20 -5 L29 -2 C18 6 8 12 0 13 Z",
      1,
      2,
    ),
    faceEars: sprite("M-20 -16 L-22 -45 L-4 -28 Z M20 -16 L22 -45 L4 -28 Z", 1, 2),
    faceInner: sprite("M-17 -23 L-19 -37 L-9 -28 Z M17 -23 L19 -37 L9 -28 Z", 1, 1),
  };
  function leg(g, hx, phase, amp, col, sock) {
    const swing = Math.sin(phase) * 15 * amp,
      lift = Math.max(0, Math.cos(phase)) * 9 * amp,
      fx = hx + swing,
      fy = -3 - lift;
    const kx = (hx + fx) / 2 - 2,
      ky = (-32 + fy) / 2;
    g.strokeStyle = col;
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(hx, -34);
    g.lineTo(kx, ky);
    g.lineTo(fx, fy);
    g.stroke();
    g.strokeStyle = sock;
    g.lineWidth = 7.4;
    g.beginPath();
    g.moveTo(lerp(kx, fx, 0.2), lerp(ky, fy, 0.2));
    g.lineTo(fx, fy);
    g.lineTo(fx + 4, fy);
    g.stroke();
  }
  function fox(stage) {
    const Y = stage.place.cat.y + 33,
      stop = stage.place.cat.x - 160;
    let x, dir, v, ph, plan, act, time, down, look, alert;
    const edge = () => stage.view.ox - stage.view.half;
    return passing(
      "ground",
      () => {
        dir = 1;
        x = edge() - 60;
        v = 75;
        ph = 0;
        act = 0;
        time = 0;
        down = look = alert = 0;
        // it comes from the left and stops short of the cat, which would rather be left alone
        plan = [
          ["walk", clamp(stop - 278, edge() + 70, stop - 78)],
          ["stop", 0.5],
          ["sniff", 2.8],
          ["look", 2.6],
          ["walk", stop],
          ["alert", 1.8],
          ["turn", 0.35],
          ["trot"],
        ];
      },
      (dt) => {
        const [kind, arg] = plan[act];
        time += dt;
        let speed = 0,
          next = false;
        if (kind === "walk") {
          speed = 62;
          next = x >= arg;
        } else if (kind === "trot") speed = 150;
        else {
          next = time > arg;
          if (kind === "turn" && next) dir = -1;
        }
        v = kind === "turn" ? 0 : ease(v, speed, 4, dt);
        x += v * dir * dt;
        ph += (v * dt) / (kind === "trot" ? 13 : 9);
        down = ease(down, kind === "sniff" ? 1 : 0, 4, dt);
        alert = ease(alert, kind === "alert" ? 1 : 0, 7, dt);
        look = kind === "look" ? time : 0;
        if (next) {
          act++;
          time = 0;
        }
        return dir < 0 && x < edge() - 110;
      },
      (g, t) => {
        const fur = dim("#DB7F45"),
          dark = dim("#B4623A"),
          white = dim("#FBF3E0"),
          sock = dim("#5A3D36"),
          ink = "#2F3C45";
        const amp = clamp(v / 62, 0, 1) * (v > 100 ? 1.25 : 0.85),
          bob = Math.abs(Math.sin(ph)) * amp * 3,
          run = clamp((v - 80) / 60, 0, 1);
        g.translate(x, Y);
        dot(g, 0, 1, 48, 6, shadow(0.17));
        g.scale(dir * 1.05, 1.05);
        g.lineCap = "round";
        g.lineJoin = "round";
        leg(g, -18, ph + Math.PI, amp, dark, sock);
        leg(g, 30, ph, amp, dark, sock);
        g.save();
        g.translate(0, -bob);
        g.save();
        g.translate(-32, -42);
        g.rotate(0.3 - run * 0.34 + Math.sin(t * 2) * 0.09 + alert * 0.45);
        fill(g, FOX.tail, fur);
        fill(g, FOX.tip, white);
        g.restore();
        g.restore();
        leg(g, -28, ph, amp, fur, sock);
        leg(g, 22, ph + Math.PI, amp, fur, sock);
        g.translate(0, -bob);
        fill(g, FOX.body, fur);
        fill(g, FOX.belly, white);
        if (look) {
          const q = smooth(0, 0.25, look),
            blink = look > 1.2 && look < 1.36;
          g.translate(31, -60 + Math.sin(look * 1.4) * 1.2);
          g.rotate(Math.sin(Math.min(look, 2.2) * 1.5) * 0.14);
          g.scale(0.7 + 0.3 * q, 1);
          fill(g, FOX.faceEars, dark);
          fill(g, FOX.faceInner, sock);
          fill(g, FOX.face, fur);
          fill(g, FOX.mask, white);
          for (const e of [-9, 9]) dot(g, e, -12, 2.8, blink ? 0.6 : 3.4, ink);
          if (!blink) for (const e of [-9, 9]) dot(g, e + 1, -13.4, 1, 1, "#FFF6C8");
          dot(g, 0, 7, 4, 3, ink);
        } else {
          g.translate(28 + down * 10, -50 + down * 22 - alert * 6);
          g.rotate(down * (0.72 + Math.sin(t * 9) * 0.07) - alert * 0.18);
          fill(g, FOX.ears, dark);
          fill(g, FOX.inner, sock);
          fill(g, FOX.head, fur);
          fill(g, FOX.cheek, white);
          dot(g, 47, -5, 3.6, 3.2, ink);
          const blink = t % 3.7 < 0.14;
          dot(g, 20, -12, 2.6, blink ? 0.6 : 3 + alert, ink);
          if (!blink) dot(g, 21, -13.2, 0.9, 0.9, "#FFF6C8");
        }
      },
    );
  }

  // ---------- owl ----------
  const OWL = {
    body: sprite("M-17 0 C-22 -16 -17 -31 0 -31 C17 -31 22 -16 17 0 C9 5 -9 5 -17 0 Z", 1, 3),
    belly: sprite("M-10 0 C-13 -12 -8 -21 0 -21 C8 -21 13 -12 10 0 C4 3 -4 3 -10 0 Z", 1, 2),
    flecks: sprite("M-5 -15 L-2 -12 L1 -15 L-2 -14 Z M2 -9 L5 -6 L8 -9 L5 -8 Z M-8 -7 L-5 -4 L-2 -7 L-5 -6 Z", 1, 1),
    wing: sprite("M-13 -26 C-22 -20 -22 -6 -13 4 C-9 -5 -9 -18 -13 -26 Z", 1, 2),
    head: sprite("M-18 -8 C-20 -24 -10 -30 0 -27 C10 -30 20 -24 18 -8 C14 2 -14 2 -18 -8 Z", 1, 3),
    tufts: sprite("M-17 -19 L-18 -36 L-5 -27 Z M17 -19 L18 -36 L5 -27 Z", 1, 2),
    disc: sprite(`${E(-7.5, -13, 8.6)} ${E(7.5, -13, 8.6)}`, 1, 2),
    beak: sprite("M-3 -9 L3 -9 L0 -2 Z", 1, 1),
    snow: sprite("M-22 1 Q-12 -4 -2 0 Q10 -5 22 1 Q10 6 -22 1 Z", 1, 3),
  };
  function owl(stage) {
    let look = 0,
      target = 0,
      lookIn = 1,
      blinkIn = 2,
      blink = 0,
      puffIn = 3,
      puff = 0;
    return {
      at: "ground",
      done: false,
      step(dt) {
        if ((lookIn -= dt) <= 0) {
          target = [-1, -0.6, 0, 0, 0.6, 1][(Math.random() * 6) | 0];
          lookIn = rand(1.8, 4.5);
        }
        look = ease(look, target, 6, dt);
        if ((blinkIn -= dt) <= 0) {
          blink = 0.28;
          blinkIn = rand(2, 5);
        }
        blink = Math.max(0, blink - dt);
        if ((puffIn -= dt) <= 0) {
          puff = 1;
          puffIn = rand(7, 13);
        }
        puff = Math.max(0, puff - dt * 0.8);
      },
      draw(g, t) {
        if (!stage.parked) return;
        const p = Math.sin(Math.PI * puff),
          breath = Math.sin(t * 1.8) * 0.018,
          lid = blink > 0 ? Math.sin((Math.PI * blink) / 0.28) : 0;
        const brown = dim("#A07D5E"),
          dark = dim("#715640"),
          cream = dim("#E4CBA4");
        const { x, y, z } = stage.place.van;
        g.translate(x + 5 * z, y - 66.3 * z);
        g.scale(1.02, 1.02);
        g.save();
        g.scale(1 + p * 0.13 + breath, 1 + p * 0.04 + breath);
        fill(g, OWL.body, brown);
        fill(g, OWL.belly, cream);
        fill(g, OWL.flecks, dark);
        sides((sd, q) => {
          g.save();
          g.clip(OWL.body);
          g.translate(sd * 24, -12);
          dot(g, 0, 0, 16, 26, shadow(0.2 * q));
          g.restore();
        });
        for (const sd of [-1, 1]) {
          g.save();
          g.scale(sd, 1);
          g.translate(-13, -24);
          g.rotate(p * 0.35);
          g.translate(13, 24);
          fill(g, OWL.wing, dark);
          g.restore();
        }
        g.restore();
        for (const e of [-7, 7]) {
          dot(g, e - 2, 1, 2, 3, dim("#F2A24C"));
          dot(g, e + 2, 1, 2, 3, dim("#F2A24C"));
        }
        g.translate(look * 2.5, -24 - p * 2.5);
        g.rotate(look * 0.1);
        fill(g, OWL.tufts, dark);
        fill(g, OWL.head, brown);
        g.translate(look * 4.5, 0);
        g.scale(1 - Math.abs(look) * 0.14, 1);
        fill(g, OWL.disc, cream);
        for (const e of [-7.5, 7.5]) {
          dot(g, e, -13, 5.2, 5.2, "#F2C94C");
          dot(g, e + look, -13, 2.8, 2.8, "#2F3C45");
          dot(g, e + look + 1, -14.2, 0.9, 0.9, "#FFF6E0");
          if (lid > 0.02) {
            g.save();
            g.beginPath();
            g.arc(e, -13, 5.6, 0, TAU);
            g.clip();
            g.fillStyle = dark;
            g.fillRect(e - 6, -19, 12, 12 * lid);
            g.restore();
          }
        }
        fill(g, OWL.beak, dim("#F2A24C"));
      },
    };
  }

  // ---------- lanterns ----------
  const LANTERN = {
    paper: sprite("M-13 -19 Q0 -27 13 -19 Q19 -3 9 17 L-9 17 Q-19 -3 -13 -19 Z", 1, 3),
    glow: sprite("M-7 -12 Q0 -17 7 -12 Q11 0 5 15 L-5 15 Q-11 0 -7 -12 Z", 1, 2),
    ribs: sprite("M-7 -21 Q-13 -3 -6 17 L-4.6 17 Q-11 -3 -5.6 -21 Z M7 -21 Q13 -3 6 17 L4.6 17 Q11 -3 5.6 -21 Z", 1, 1),
    rim: sprite("M-10 15 L10 15 L9 20 L-9 20 Z", 1, 2),
  };
  function lanterns(stage) {
    const LAKE = 628;
    const launch = (l, i, y) => {
      const half = stage.view.half;
      // one to each slice of the window, so they never bunch up
      l.x = (((i + rand(0.2, 0.8)) / list.length) * 2 - 1) * (half - 40);
      l.y = y;
      l.d = rand(0.7, 1.15);
      l.v = rand(11, 17) * l.d;
      l.ph = rand(0, TAU);
    };
    const list = Array.from({ length: 4 + ((Math.random() * 3) | 0) }, () => ({}));
    let first = true;
    const scatter = () => list.forEach((l, i) => launch(l, i, 270 + ((i * 0.618) % 1) * 330));
    return {
      at: "air",
      done: false,
      step(dt, t) {
        if (first) {
          scatter();
          first = false;
        }
        list.forEach((l, i) => {
          l.y -= l.v * dt;
          l.x += ((stage.wind(l.x) - 0.7) * 9 * l.d + Math.sin(t * 0.4 + l.ph) * 5) * dt;
          if (l.y < -60 || Math.abs(l.x) > stage.view.half + 60) launch(l, i, LAKE + rand(0, 30));
        });
      },
      draw(g, t) {
        for (const l of list) {
          const flick = 0.9 + 0.07 * Math.sin(t * 7 + l.ph) + 0.05 * Math.sin(t * 13 + l.ph * 2);
          g.save();
          g.globalAlpha = smooth(LAKE + 30, LAKE - 50, l.y);
          g.translate(l.x, l.y);
          g.scale(l.d, l.d);
          halo(g, 0, 2, 52 * flick, LAMP, 0.55);
          g.rotate(Math.sin(t * 0.8 + l.ph) * 0.07 + (stage.wind(l.x) - 0.9) * 0.08);
          fill(g, LANTERN.paper, "#F49A55");
          fill(g, LANTERN.glow, css(mix([255, 212, 122], [255, 236, 170], flick * 2 - 1.4)));
          fill(g, LANTERN.ribs, "rgba(181,96,58,.45)");
          fill(g, LANTERN.rim, "#A6533C");
          dot(g, 0, 11, 3, 5 * flick, "#FFF6D6");
          g.restore();
        }
      },
    };
  }

  window.Visitors = { birds, plane, kite, fox, owl, lanterns };
})();
