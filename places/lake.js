// The snowy lake.
(window.Places = window.Places || {}).lake = {
  season: "winter",
  guests: {
    dawn: ["birds", "plane", "fox"], day: ["birds", "kite", "plane"], afternoon: ["birds", "kite", "plane"],
    evening: ["fox", "lanterns", "birds"], night: ["owl", "fox", "lanterns"]
  },
  build() {
    const { TAU, lerp, smooth, hex, mix, css, rng, vnoise, shape, cut, pen, dry, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, ball, fall } = Palette;
    const { WHITE, DEEP, land, strip, beyond, drifts, pine, roundTree, cottage, bird, pole, duck, sailboat, glitter, ripples, fire, lights, smoke, strokes } = Props;
    const VAN = { x: 440, y: 716, z: 1.75 }, TREE = { x: 680, y: 724, z: 1.75 };

    const shoreY = x => 556 + 8 * Math.sin(x / 210) + 4 * Math.sin(x / 77 + 1);
    const backY = x => 678 - 14 * Math.sin((x + 200) / 330) - 5 * Math.sin(x / 120);
    const nearY = x => 752 + 9 * Math.sin((x - 120) / 300) + 3 * Math.sin(x / 110);

    // ---------- far: mountains ----------
    const PEAKS = [[-690, 290, 230, "mtnA", 3], [690, 330, 262, "mtnA", 5], [170, 300, 236, "mtnA", 8], [-300, 340, 330, "mtnB", 11], [470, 270, 205, "mtnB", 14], [-900, 260, 200, "mtnB", 15], [960, 260, 220, "mtnB", 17]];
    const peaks = v => [...beyond(v, 1230, 290).map((x, i) => [x, 270 + i % 3 * 30, 190 + (i * 53) % 90, i % 2 ? "mtnA" : "mtnB", 20 + i]), ...PEAKS];
    function mountain(g, x, w, h, col, seed) {
      const b = 600, r = rng(seed), lean = (r() - 0.5) * w * 0.2, d = `M${-w} 0 C${-w * 0.62} ${-h * 0.2} ${lean - w * 0.34} ${-h * 0.98} ${lean} ${-h} C${lean + w * 0.32} ${-h * 0.98} ${w * 0.58} ${-h * 0.24} ${w} 0 Z`;
      cut(g, d, css(col), x, b);
      const n = 5, y0 = -h * 0.66; let c = `M${-w} ${-h - 40} L${w} ${-h - 40} L${w} ${y0}`;
      for (let i = 0; i < n; i++) { const a = lerp(w * 0.5, -w * 0.5, i / n) + lean, e = lerp(w * 0.5, -w * 0.5, (i + 1) / n) + lean, dip = h * (0.05 + r() * 0.13); c += ` L${a} ${y0 - h * 0.03} Q${(a + e) / 2} ${y0 + dip * 1.7} ${e} ${y0 - h * 0.03}`; }
      g.save(); g.clip(shape(d, x, b));
      for (let i = 0; i < 2; i++) { const sd = i % 2 ? 1 : -1, u = 0.5 + 0.12 * i; dry(g, x + lean + sd * w * u * 0.62, b - h * (0.46 - 0.1 * i), h * 0.42, h * 0.07, sd * Math.atan2(h, w * 0.86), css(P.light, 0.1), seed * 10 + i); }
      cut(g, c + ` L${-w} ${y0} Z`, css(P.cap), x, b);
      sides((sd, q) => {
        let p = `M${lean - sd * w * 0.02} ${-h - 30}`; const o = rng(seed + 50);
        for (let i = 1; i <= 5; i++) p += ` L${lean + sd * w * (0.03 * i + (i % 2 ? 0.075 : -0.035) * (0.7 + o() * 0.6))} ${-h + h * i * 0.205}`;
        cut(g, p + ` L${sd * w * 1.15} 24 L${sd * w * 1.15} ${-h - 30} Z`, shadow(0.2 * q), x, b);
        for (const [u, y, z] of [[0.2, 0.6, 1], [0.42, 0.36, 0.8]]) cut(g, `M${lean - sd * w * u} ${-h * y} L${lean - sd * w * (u + 0.06)} ${-h * (y - 0.26 * z)} L${lean - sd * w * (u - 0.05)} ${-h * (y - 0.2 * z)} Z`, shadow(0.13 * q), x, b);
      });
      g.restore();
    }
    function paintFar(g, v) {
      cut(g, land(x => 452 - 46 * Math.sin(x / 150 + 1.2) - 24 * Math.sin(x / 63) - 8 * Math.sin(x / 24), v), css(mix(P.sky2, P.mtnA, 0.5)));
      for (const [x, w, h, c, seed] of peaks(v)) mountain(g, x, w, h, P[c], seed);
    }

    // ---------- middle: the far shore and the water ----------
    const SHORE_PINES = [[-720, 62, 1], [-672, 78, 0], [-622, 54, 1], [-190, 56, 0], [-150, 72, 1], [118, 60, 1], [300, 76, 0], [346, 58, 1], [560, 66, 0], [612, 84, 1], [662, 60, 0], [820, 70, 1]];
    function paintMiddle(g, v) {
      const r = rng(44); let d = `M${v.l} 640`;
      for (let x = v.l; x < v.r;) { const w = 14 + r() * 10, top = shoreY(x) + 2 - (5 + 40 * smooth(0.36, 0.64, vnoise(x * 0.0055 + 40, 3, 5))) * (0.7 + r() * 0.5); d += ` L${x} ${shoreY(x) + 6} L${x + w / 2} ${top} L${x + w} ${shoreY(x) + 6}`; x += w; }
      cut(g, d + ` L${v.r} 640 Z`, css(mix(P.leaf2, P.mtnB, 0.56)), 0, 0, 1, 4);
      cut(g, land(shoreY, v), css(P.shore));
      for (const [x, h, c] of [...SHORE_PINES, ...beyond(v, 930, 160).map((x, i) => [x, 56 + (i * 17) % 30, i % 2])]) pine(g, x, shoreY(x) + 5, h, c ? P.leaf1 : P.leaf2);
      for (const [x, z, c] of [[-298, 0.86, "#E8B75A"], [-360, 1, "#4FA3A0"]]) cottage(g, x, shoreY(x) + 5, z, mix(hex(c), P.shadow, 0.55 * P.night));
      cottage(g, -440, shoreY(-440) + 6, 1.25, P.roof);
      const band = (a, b) => `M${v.l} ${a} L${v.r} ${a} L${v.r} ${b} L${v.l} ${b} Z`;
      cut(g, band(582, DEEP), css(P.sea));
      for (const [x, w, h] of peaks(v)) cut(g, `M${-w * 0.84} 0 C${-w * 0.5} ${h * 0.08} ${-w * 0.22} ${h * 0.34} 0 ${h * 0.36} C${w * 0.22} ${h * 0.34} ${w * 0.5} ${h * 0.08} ${w * 0.84} 0 Z`, css(mix(P.sea, P.mtnB, 0.62), 0.42), x, 584);
      cut(g, band(580, 589), shadow(0.16));
      const q = rng(61); for (let i = 0; i < 5; i++) dry(g, lerp(v.l, v.r, q()), 602 + i * 15, 180 + q() * 240, 8 + q() * 8, 0, css(i % 2 ? P.light : P.shadow, 0.09), 300 + i);
      for (const [x, w] of [[-560, 62], [-120, 48], [40, 30], [420, 58], [760, 70]]) cut(g, `M${-w} 0 Q${-w * 0.5} -5 0 -4 Q${w * 0.6} -6 ${w} 0 Q${w * 0.4} 6 ${-w * 0.2} 5 Q${-w * 0.7} 5 ${-w} 0 Z`, css(P.shore), x, 594 + Math.abs(x) % 7);
    }

    // ---------- near: this side of the lake ----------
    function snowman(g, x, y, z) {
      const f = css(mix(P.near, WHITE, 0.3)), c = (d, col) => cut(g, d, col, x, y, z);
      fall(g, x, y, 34, 22); pen(g, "M-17 -52 L-39 -66 M-31 -61 L-33 -71 M17 -52 L39 -60 M31 -57 L36 -50", css(P.trunk), 4, x, y, z);
      for (const [cy, r] of [[-20, 23], [-52, 17], [-78, 13]]) { c(E(0, cy, r), f); ball(g, 0, cy, r, x, y, z, 0.17); }
      for (const [a, b] of [[-4.5, -80], [4.5, -80], [0, -57], [0, -48]]) c(E(a, b, 1.7), "#3B4A55");
      c("M0 -78 L14 -74 L0 -73 Z", dim("#F2A24C")); for (const a of [-8, 8]) c(E(a, -74, 2.2, 1.4), dim("#F0B4A8"));
      pen(g, "M-11 -66 Q0 -61 11 -66 M7 -64 L11 -48", dim("#4FA3A0"), 9, x, y, z); pen(g, "M6.4 -58 L11.6 -59 M7.6 -53 L12.6 -54", dim("#FBFAF5"), 2.2, x, y, z);
      c("M-12 -86 Q-11 -106 2 -105 Q13 -103 12 -86 Z", dim("#D9695F")); c(R(-13.5, -90, 27, 6, 3), dim("#FBFAF5")); c(E(2, -106, 4.5), css(P.cap));
    }
    function pier(g, x, y) {
      const c = (d, f) => cut(g, d, f, x, y, 1, 4), post = (a, b, h) => { c(R(a - 4, b - h, 8, h + 10, 2), css(mix(P.wood, P.shadow, 0.34))); c(E(a, b - h, 6, 3.6), css(P.cap)); };
      post(-27, -58, 13); post(27, -58, 13); c("M-41 4 L41 4 L41 11 L-41 11 Z", css(mix(P.wood, P.shadow, 0.42))); c("M-41 4 L41 4 L25 -62 L-25 -62 Z", css(P.wood));
      for (let i = 1; i < 8; i++) { const q = 1 - Math.pow(1 - i / 8, 1.3), w = lerp(41, 25, q) - 2, yy = lerp(4, -62, q); pen(g, `M${-w} ${yy} H${w}`, shadow(0.32), 2, x, y, 1, 4); }
      for (const sd of [-1, 1]) c(`M${sd * 42} 5 L${sd * 25} -63 L${sd * 20} -63 Q${sd * 23} -44 ${sd * 27} -34 Q${sd * 29} -14 ${sd * 34} 5 Z`, css(P.cap)); post(-43, 2, 24); post(43, 2, 24);
      pen(g, "M43 -24 V-42 H54", css(P.trunk), 3, x, y, 1, 4); c(R(49, -41, 10, 13, 3), "#F7A85B"); if (P.night > 0.05) halo(g, x + 54, y - 34, 40, LAMP, 0.6 * P.night);
    }
    function sled(g, x, y) {
      fall(g, x, y + 2, 34, 12); pen(g, "M-32 0 H26 Q40 -1 38 -15 M-20 0 V-11 M14 0 V-11", dim("#8A6E52"), 4, x, y);
      cut(g, R(-30, -18, 58, 8, 3), dim("#D9695F"), x, y); cut(g, "M-29 -19 Q-22 -26 -6 -23 Q10 -27 20 -19 Z", css(P.cap), x, y);
    }
    const poleX = v => Math.max(v.ox + v.half - 74, 780);
    function paintNear(g, v) {
      cut(g, land(backY, v), css(P.back)); cut(g, strip(backY, -2, 6, v), css(P.cap));
      drifts(g, [[-600, 734, 120], [-300, 722, 90], [-60, 716, 110], [250, 738, 80], [760, 736, 110]]);
      const r = rng(83); for (let i = 0; i < 4; i++) dry(g, -700 + i * 430 + r() * 60, 712 + r() * 22, 150 + r() * 130, 12, 0.02, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.14 : 0.04), 400 + i);
      pier(g, -205, 702);
      const ink = css(mix(P.back, P.mtnA, 0.6));
      for (let i = 0; i < 10; i++) { const x = -160 + i * 25, y = 722 + i * 1.5 + (i % 2 ? 7 : 0); cut(g, E(x, y, 4, 2.6), ink); for (const q of [-3, 1, 5]) cut(g, E(x + q, y - 4.4, 1.3, 1), ink); }
      beyond(v, 960, 190).forEach((x, i) => { if (Math.abs(x - poleX(v)) > 110) pine(g, x, 716 + i % 3 * 7, 150 + (i * 37) % 80, i % 2 ? P.leaf1 : P.leaf2); });
      pine(g, -650, 716, 190, P.leaf1); pine(g, -760, 734, 232, P.leaf2); pine(g, -560, 712, 118, P.leaf2); snowman(g, -440, 726, 1.15); sled(g, -338, 736);
      roundTree(g, TREE.x, TREE.y, TREE.z); { const x = poleX(v); pole(g, x, 730, v.r); bird(g, x - 20, 548, "#6F8FA8", 1); bird(g, x + 18, 548, "#C8846A", -1); }
      cut(g, land(nearY, v), css(P.near)); drifts(g, [[-560, 800, 170], [-140, 790, 120], [360, 794, 150], [640, 846, 180], [-380, 872, 150]]);
      strokes(g, v, rng(97), 782, 500);
    }

    // ---------- what moves ----------
    function water(g, t, v, orbX) {
      glitter(g, t, v, orbX, 592); ripples(g, t, v, [[600, 2, 0.018, 1.1], [622, 2.4, 0.015, 0.9], [645, 2.8, 0.012, 0.75], [668, 3, 0.01, 0.6]]);
      const span = v.r - v.l + 40; sailboat(g, v.l - 20 + (t * 6 + span * 0.42) % span, 625, 1, t, "#FBFAF5", "#F2C94C");
      duck(g, -70, 640, 0.95, t, "#FBFAF5"); duck(g, -22, 650, 0.75, t, "#C8A06A");
    }
    const TWIGS = [[-52, 74, -22], [-24, 112, -10], [4, 90, 8], [30, 126, 20], [62, 82, 34]];
    function berries(g, t, v) {
      if (v.half < 640) return;
      const bx = v.ox + v.half - 190, base = 900; g.lineCap = "round";
      TWIGS.forEach(([a, h, lean], i) => {
        const x0 = bx + a * 0.4, y0 = base + 16, x1 = bx + a, y1 = base - h * 0.5, x2 = bx + a + lean + Math.sin(t * 0.9 + i) * 3, y2 = base - h, at = q => [(1 - q) * (1 - q) * x0 + 2 * q * (1 - q) * x1 + q * q * x2, (1 - q) * (1 - q) * y0 + 2 * q * (1 - q) * y1 + q * q * y2];
        g.strokeStyle = css(P.trunk); g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke();
        for (let j = 0; j < 5; j++) {
          const [x, y] = at(0.46 + j * 0.135), sd = j % 2 ? 1 : -1, ex = j === 4 ? x : x + sd * 13, ey = j === 4 ? y - 3 : y - 9, r = 6.4 - (i + j) % 3 * 0.7; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
          g.fillStyle = dim("#D9695F", 0.45); g.beginPath(); g.arc(ex, ey, r, 0, TAU); g.fill(); g.fillStyle = css(mix(P.cap, P.shadow, 0.13)); g.beginPath(); g.ellipse(ex, ey - r * 0.78, r * 0.72, r * 0.34, 0, 0, TAU); g.fill(); g.fillStyle = css(WHITE, 0.5 - 0.25 * P.night); g.beginPath(); g.arc(ex - r * 0.32, ey - r * 0.1, r * 0.2, 0, TAU); g.fill();
        }
      });
    }

    return {
      van: VAN, cat: { x: 108, y: 731 }, kite: { x: -402, y: 564 }, water: { top: 590, bottom: 660 },
      // What the visitor from far away stops above: a pine on the far shore that is in view.
      lure(v) { const [x, h] = SHORE_PINES.find(p => p[0] >= -150 && p[0] - v.ox > 110 - v.half), foot = shoreY(x) + 5; return { x, foot, top: foot - h }; },
      // Tall things that would hide a balloon's sign.
      tall: v => [{ l: -840, r: -500, t: 490 }, { l: 610, r: 750, t: 530 }, { l: 200, r: 560, t: 580 }, { l: 478, r: 545, t: 470 }, { l: poleX(v) - 40, r: poleX(v) + 40, t: 520 }],
      layers: [
        { name: "far", top: 240, bottom: 640, paint: paintFar }, { name: "middle", top: 450, bottom: 740, paint: paintMiddle }, { name: "near", top: 480, bottom: 912, paint: paintNear }
      ],
      after: { middle(g, t, v, orbX) { smoke(g, -424, 490, t + 3, 6, 0.75); water(g, t, v, orbX); } },
      // Only there once the van has parked.
      camp(g, t) { smoke(g, VAN.x + 51, VAN.y - 146, t, 9, 1); lights(g, t, [546, 606], [652, 600]); fire(g, t, 196, 732); },
      grass: nearY, front: berries
    };
  }
};
