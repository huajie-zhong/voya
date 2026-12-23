// The waterfall in the woods: water that falls out of the light, seen from under a dark old tree.
(window.Places = window.Places || {}).falls = {
  season: "spring",
  colors: {
    sky1: "- - #93D3E2 - -", sky2: "- - #CBEDEC - -", sky3: "- - #F2F7DC #F6EAC4 -",
    hillA: "#454C88 #D3D6D2 #C8E3D3 #D6DBBC #A29FBE", hillB: "#3B4679 #B7C9BE #A5D3B4 #BFCB9C #8A90B0",
    cliffA: "#2F3D70 #93ADA8 #6FAB9C #95A98B #6D7AA2", cliffB: "#222C5A #55807E #33736F #55765F #434F7E", dark: "#12183A #2F4A4C #173F42 #2C4136 #1F2850",
    moss: "#35557E #A3C487 #8FC64F #B2BC4C #7F9583", mossDeep: "#294472 #6E9B78 #559B52 #7F9447 #5A7480", fresh: "#466A8C #CFE09A #C8E566 #DBD968 #A2B18C",
    fall: "#A9BCEE #EDF5F7 #F4FCFC #FCF7E8 #D3D6F0", sea: "#2C4D86 #8CC2C4 #4FAFB4 #82B6A8 #6482B2",
    leaf1: "#223A62 #5F8A74 #3F8560 #5F8250 #475F74", leaf2: "#2C4A70 #7FA682 #62A862 #86A052 #5F7A80",
    back: "#3A5580 #AECB92 #97CB62 #B9C264 #8A9B86", near: "#50689A #D8E6BA #CFE79C #DCE09A #BCC8BE"
  },
  guests: {
    dawn: ["deer", "birds", "kingfisher"], day: ["kingfisher", "deer", "birds", "plane"], afternoon: ["kingfisher", "deer", "birds", "plane"],
    evening: ["deer", "lanterns", "birds"], night: ["owl", "deer", "lanterns"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, mix, css, rng, shape, sprite, cut, pen, dry, curve, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, ball, fall } = Palette;
    const { WHITE, land, strip, beyond, drifts, pine, roundTree, fire, lights, gust, ease, fill, dot, passing, timeline } = Props;
    const VAN = { x: 470, y: 678, z: 1.45 }, CAT = { x: 158, y: 736 }, LIP = 178, LEDGE = 412, POOL = 608, FOOT = -192;
    const poly = pts => `M${pts.map(p => p.join(" ")).join(" L")} Z`;
    // The dark frame stays at the window's edges, and steps out of the picture when the window has no room for it.
    const aside = v => 0.4 * Math.max(0, 800 - v.half) + 2 * Math.max(0, 560 - v.half), edgeR = v => v.ox + v.half + aside(v), trunkX = v => v.ox - v.half + 95 - aside(v);
    // In these windows the page puts the clock at the top left, so that corner has to be open sky.
    const clockOnTop = () => innerWidth <= 1240;

    const backY = x => 642 - 46 * smooth(110, 430, x) - 30 * smooth(-440, -700, x) + 3 * Math.sin(x / 63);
    const nearY = x => 757 + 6 * Math.sin((x - 60) / 250) + 3 * Math.sin(x / 101);

    // ---------- far: pale woods where the valley opens ----------
    function woods(f, step, v, seed) {
      const r = rng(seed); let x = v.l - 40, d = `M${x} 700 L${x} ${f(x).toFixed(1)}`;
      while (x < v.r + 40) { const w = step * (0.7 + r() * 0.6), tall = r() < 0.4, h = w * (tall ? 1.5 : 0.6), y = f(x + w); d += tall ? ` L${(x + w / 2).toFixed(1)} ${(y - h).toFixed(1)} L${(x + w).toFixed(1)} ${y.toFixed(1)}` : ` C${x.toFixed(1)} ${(y - h).toFixed(1)} ${(x + w).toFixed(1)} ${(y - h).toFixed(1)} ${(x + w).toFixed(1)} ${y.toFixed(1)}`; x += w; }
      return d + ` L${x.toFixed(1)} 700 Z`;
    }
    function paintFar(g, v) {
      cut(g, woods(x => 452 - 60 * smooth(420, 900, x) + 10 * Math.sin(x / 90), 30, v, 3), css(P.hillA));
      cut(g, woods(x => 520 - 74 * smooth(520, 1000, x) + 9 * Math.sin(x / 70 + 1), 40, v, 9), css(P.hillB)); cut(g, woods(x => 566 - 74 * smooth(520, 1000, x) + 9 * Math.sin(x / 60), 46, v, 15), shadow(0.05));
    }

    // ---------- middle: the cliffs and the pool ----------
    const RIGHT = [[-300, LIP + 4], [-134, LIP + 6], [-76, 188], [-62, 224], [24, 230], [38, 268], [54, 334], [150, 338], [166, 354], [238, 358], [250, 410], [266, 478], [330, 480], [350, 504], [462, 514], [496, 560], [560, 660], [-300, 660]];
    const STEPS = [[-62, 24, 224, 334], [54, 238, 334, 478], [266, 330, 478, 600], [350, 462, 504, 620]];
    const leftTop = x => (clockOnTop() ? 142 : 122) - 30 * smooth(-420, -680, x) + 6 * Math.sin(x / 40);
    const left = v => { const top = []; for (let x = Math.min(v.l, -900); x < -300; x += 30) top.push([x, leftTop(x).toFixed(1)]); return poly([[top[0][0], 700], ...top, [-286, 136], [-262, 168], [-250, 206], [-268, 262], [-256, 322], [-284, 384], [-274, 436], [-302, 500], [-292, 552], [-330, 620], [-330, 700]]); };
    // A tall cut face of rock: `a` is how much it is turned to the light, or away when it is below nothing.
    const face = (g, l, r, top, bottom, a, q) => cut(g, `M${l} ${top} L${r} ${top + 10 * q()} L${r - 12 * q()} ${lerp(top, bottom, 0.4 + 0.2 * q())} L${r + 6} ${bottom - 30 * q()} L${lerp(l, r, 0.4)} ${bottom} L${l + 10 * q()} ${lerp(top, bottom, 0.5 + 0.2 * q())} Z`, a > 0 ? css(P.light, a) : shadow(-a));
    function moss(g, x, y, w, col = P.moss) {
      const n = Math.max(3, Math.round(w / 9)), r = rng(Math.round(x * 3 + y)); let d = `M${-w} 2 Q${-w} -9 ${-w * 0.7} -10 Q0 -15 ${w * 0.72} -9 Q${w} -8 ${w} 2`;
      for (let i = 0; i < n; i++) { const a = lerp(w, -w, i / n), b = lerp(w, -w, (i + 1) / n); d += ` Q${((a + b) / 2).toFixed(1)} ${(7 + r() * r() * 34).toFixed(1)} ${b.toFixed(1)} 2`; }
      cut(g, d + " Z", css(mix(col, P.mossDeep, 0.55)), x, y); cut(g, `M${-w * 0.96} -1 Q${-w} -9 ${-w * 0.7} -11 Q0 -16 ${w * 0.72} -10 Q${w} -8 ${w * 0.94} -1 Q0 -5 ${-w * 0.96} -1 Z`, css(P.snowy ? P.cap : mix(col, P.fresh, 0.4)), x, y);
    }
    function shelf(g, x, y, w, col) {
      cut(g, `M${-w} 0 L${w} 0 L${w * 0.86} ${w * 0.26} L${w * 0.3} ${w * 0.5} L${w * 0.12} ${w * 0.9} L${-w * 0.3} ${w * 0.56} L${-w * 0.8} ${w * 0.3} Z`, css(mix(col, P.light, 0.1)), x, y); sides((sd, q) => cut(g, `M${sd * w} 0 L${sd * w * 0.84} ${w * 0.27} L${sd * w * 0.3} ${w * 0.5} L${w * 0.12} ${w * 0.9} L${sd * w * 0.1} 0 Z`, shadow(0.24 * q), x, y)); moss(g, x, y + 1, w * 1.04, mix(P.moss, col, 0.12));
    }
    function bush(g, x, y, z, hi, lo) {
      const c = (d, f) => cut(g, d, f, x, y, z); c(`${E(-17, -9, 15, 12)} ${E(17, -8, 14, 11)} ${E(1, -15, 18, 15)}`, css(lo)); c(`${E(-19, -13, 10, 7)} ${E(14, -12, 10, 7)} ${E(-2, -22, 12, 8)}`, css(hi)); if (P.snowy) c("M-18 -22 Q-10 -33 0 -33 Q12 -33 17 -21 Q8 -27 0 -23 Q-10 -27 -18 -22 Z", css(P.cap));
    }
    const UPPER = `M-238 ${LIP + 8} Q-236 ${LIP - 7} -190 ${LIP - 6} Q-146 ${LIP - 7} -144 ${LIP + 8} L-150 260 L-138 330 L-132 ${LEDGE} L-252 ${LEDGE} L-247 340 L-238 270 Z`, LOWER = `M-264 ${LEDGE - 2} Q-196 ${LEDGE - 14} -128 ${LEDGE - 2} L-124 470 L-108 540 L-96 ${POOL} L-292 ${POOL} L-282 540 L-262 480 Z`, THREAD = `M-116 ${LEDGE + 2} L-103 ${LEDGE} L-92 520 L-72 ${POOL} L-86 ${POOL} L-104 520 Z`;
    const POOLSHAPE = "M-404 648 Q-420 622 -376 610 Q-330 600 -200 600 Q-60 598 30 604 Q66 610 66 630 Q62 650 40 666 L-404 666 Z";
    function rock(g, x, y, w, h, col = P.cliffA) {
      cut(g, `M${-w} 4 Q${-w * 0.96} ${-h * 0.6} ${-w * 0.4} ${-h * 0.9} Q${w * 0.3} ${-h * 1.08} ${w * 0.72} ${-h * 0.6} Q${w} ${-h * 0.3} ${w} 4 Z`, css(mix(col, P.shadow, 0.12)), x, y); sides((sd, q) => cut(g, `M${sd * w} 4 Q${sd * w * 0.8} ${-h * 0.6} ${sd * w * 0.3} ${-h * 0.86} Q${sd * w * 0.4} ${-h * 0.3} ${sd * w * 0.1} 4 Z`, shadow(0.2 * q), x, y));
      cut(g, `M${-w * 0.8} ${-h * 0.56} Q${-w * 0.6} ${-h * 0.98} 0 ${-h * 1.02} Q${w * 0.5} ${-h} ${w * 0.76} ${-h * 0.52} Q${w * 0.4} ${-h * 0.72} ${w * 0.1} ${-h * 0.58} Q${-w * 0.3} ${-h * 0.74} ${-w * 0.8} ${-h * 0.56} Z`, css(P.snowy ? P.cap : P.moss), x, y);
    }
    function paintMiddle(g, v) {
      const q = rng(5), cliffR = poly(RIGHT), cliffL = left(v);
      bush(g, -112, 190, 1, P.leaf2, P.leaf1); pine(g, -40, 230, 92, P.leaf1); pine(g, -14, 230, 62, P.leaf2); pine(g, 208, 360, 78, P.leaf1); bush(g, 116, 342, 1.2, P.fresh, P.leaf2); bush(g, 302, 484, 1, P.leaf2, P.leaf1); bush(g, 392, 512, 1.25, P.fresh, P.leaf2); bush(g, 438, 516, 0.9, P.leaf2, P.leaf1);
      cut(g, cliffR, css(P.cliffA)); g.save(); g.clip(shape(cliffR));
      for (const [l, r, top, bottom] of STEPS) { const m = lerp(l, r, 0.42); face(g, l, m, top, bottom + 60, 0.13, q); face(g, m + 8, r - 10, top + 12, bottom + 90, -0.07, q); sides((sd, k) => cut(g, sd > 0 ? `M${r} ${top} L${r + 40} ${bottom} L${r + 40} 660 L${r - 26} 660 L${r - 16} ${lerp(top, bottom, 0.6)} L${r - 24} ${top} Z` : `M${l} ${top} L${l + 22} ${top} L${l + 14} ${bottom} L${l + 30} 660 L${l - 30} 660 Z`, shadow(0.2 * k))); }
      g.restore(); cut(g, poly([[-300, LIP], [-130, LIP], [-122, 300], [-96, LEDGE], [-82, 520], [-62, POOL + 10], [-330, POOL + 10]]), css(mix(P.cliffB, P.shadow, 0.16)));
      const base = css(mix(P.fall, P.sea, 0.26)); for (const d of [UPPER, LOWER, THREAD]) cut(g, d, base);
      for (const [x, y, w, h] of [[-222, LIP + 6, 10, 190], [-176, LIP + 4, 14, 200], [-250, LEDGE, 14, 170], [-206, LEDGE - 4, 20, 196], [-150, LEDGE - 2, 13, 190]]) cut(g, `M${-w / 2} 0 L${w / 2} 0 L${w} ${h} L${-w} ${h} Z`, css(P.fall, 0.85), x, y);
      bush(g, -322, 130, 1.1, P.fresh, P.leaf2); if (!clockOnTop()) bush(g, -372, 126, 1.3, P.leaf2, P.leaf1); for (let x = -430, i = 0; x > v.l && !clockOnTop(); x -= 64, i++) if (i % 3) pine(g, x, leftTop(x) + 6, 74 + i * 29 % 40, i % 2 ? P.leaf1 : P.leaf2); else bush(g, x, leftTop(x) + 4, 1.4, P.leaf2, P.leaf1);
      cut(g, cliffL, css(P.cliffB)); g.save(); g.clip(shape(cliffL)); for (let x = -300, i = 0; x > v.l - 90; x -= 78 + 30 * q(), i++) { face(g, x - 60, x - 4, 100 + 60 * q(), 660, i % 2 ? 0.04 : 0.1, q); face(g, x - 86, x - 58, 90, 660, -0.2, q); }
      sides((sd, k) => sd > 0 ? cut(g, "M-246 150 L-300 150 L-296 280 L-312 420 L-330 640 L-246 640 Z", shadow(0.26 * k)) : cut(g, "M-246 150 L-262 150 L-276 262 L-268 322 L-300 390 L-292 440 L-320 510 L-312 560 L-350 640 L-246 640 Z", css(P.light, 0.14 * k))); g.restore();
      moss(g, -330, 134, 48); for (const [x, y, w] of [[-306, 336, 36], [-470, 262, 92], [-404, 288, 34], [-548, 470, 74], [-366, 520, 46], [-780, 330, 90], [-900, 520, 70], [-1050, 260, 110], [-1180, 440, 60]]) if (x > v.l) shelf(g, x, y, w, P.cliffB);
      moss(g, -106, 188, 36); moss(g, -20, 232, 48); moss(g, 102, 340, 54); moss(g, 202, 360, 42); moss(g, 298, 482, 38); moss(g, 406, 512, 62); shelf(g, 8, 446, 40, P.cliffA); shelf(g, 176, 520, 62, P.cliffA);
      for (const [x, y, w, h] of [[-262, LEDGE + 8, 13, 16], [-108, LEDGE + 9, 15, 20]]) rock(g, x, y, w, h, P.cliffB);
      cut(g, POOLSHAPE, css(P.sea)); g.save(); g.clip(shape(POOLSHAPE)); cut(g, "M-420 596 L80 596 L80 612 Q-60 616 -190 614 Q-330 618 -420 614 Z", shadow(0.2)); cut(g, `M-262 606 L-122 606 L-138 662 L-240 662 Z`, css(P.fall, 0.34)); dry(g, -330, 636, 110, 10, 0, css(P.light, 0.14), 811); dry(g, -20, 634, 120, 10, 0, css(P.light, 0.14), 812); g.restore();
      for (const [x, y, w, h] of [[-388, 618, 30, 32], [-340, 612, 22, 20], [-46, 610, 20, 20], [-14, 612, 28, 34], [66, 622, 26, 30], [98, 632, 34, 42]]) rock(g, x, y, w, h, x < -200 ? P.cliffB : P.cliffA);
      cut(g, "M92 604 Q70 570 22 556 L-6 552 L24 552 Q46 556 60 562 L52 540 L68 566 Q90 580 104 604 Z", css(P.trunk));
    }

    // ---------- near: our side of the water ----------
    // The stream, as [x, y, width] down its middle. Its width lies on the ground, so across the picture it is wide and up the picture it is flat.
    const FLAT = 0.35, BED = [[-40, 612, 190], [16, 638, 104], [44, 668, 64], [-14, 700, 70], [-126, 728, 92], [-252, 756, 108], [-350, 798, 118], [-392, 850, 130], [-398, 940, 150]];
    const STREAM = (() => {
      const out = curve(BED, 14);
      return out.map((p, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], dx = b[0] - a[0], dy = (b[1] - a[1]) / FLAT, l = Math.hypot(dx, dy); return { x: p[0], y: p[1], w: p[2], nx: -dy / l, ny: dx / l * FLAT }; });
    })();
    // The same water where it is after each twentieth of a second. As much flows past every point, so it is fast where it is narrow; nearer to us everything looks bigger and so faster.
    const FLOW = (() => {
      const out = [], big = y => (y - 455) / 445; let i = 0, u = 0; while (i < STREAM.length - 1) { const a = STREAM[i], b = STREAM[i + 1], m = k => lerp(a[k], b[k], u); out.push({ x: m("x"), y: m("y"), w: m("w"), nx: m("nx"), ny: m("ny") }); u += 0.05 * 15000 * big(m("y")) ** 2 / m("w") / Math.hypot(b.x - a.x, (b.y - a.y) / FLAT); while (u >= 1 && i < STREAM.length - 1) { u--; i++; } } return out;
    })();
    const bank = (more, dy = 0) => { const a = [], b = []; for (const p of STREAM) { const h = p.w / 2 + more; a.push([(p.x + p.nx * h).toFixed(1), (p.y + p.ny * h + dy).toFixed(1)]); b.unshift([(p.x - p.nx * h).toFixed(1), (p.y - p.ny * h + dy).toFixed(1)]); } return poly([...a, ...b]); };
    const WATER = bank(0), LIPS = bank(5, -5), RIM = bank(11, -6);
    const leaf = (x, y, a, l) => { const c = Math.cos(a), n = Math.sin(a), at = (u, w) => `${(x + (c * u - n * w) * l).toFixed(1)} ${(y + (n * u + c * w) * l).toFixed(1)}`; return `M${at(0, 0)} Q${at(0.35, -0.42)} ${at(1, 0)} Q${at(0.35, 0.42)} ${at(0, 0)} Z`; };
    // A mass of leaves: solid in the middle, with single leaves hanging over its edge.
    const leafy = (r, n, seed) => { const q = rng(seed); let d = E(0, 0, r, r * 0.7); for (let i = 0; i < n; i++) { const a = (i + q() * 0.7) / n * TAU, x = Math.cos(a) * r * 0.84, y = Math.sin(a) * r * 0.58; d += " " + leaf(x, y, Math.atan2(Math.sin(a) + 0.7, Math.cos(a)) + (q() - 0.5) * 0.5, 17 + q() * 8); } return d; };
    const loose = (r, n, seed) => { const q = rng(seed); return Array.from({ length: n }, () => { const a = q() * TAU, k = Math.sqrt(q()) * r * 0.8; return leaf(Math.cos(a) * k, Math.sin(a) * k * 0.65 - 6, 0.7 + q() * 1.7, 15 + q() * 6); }).join(" "); };
    function oldTree(g, v) {
      const x = trunkX(v), c = (d, f) => cut(g, d, f, x, 0), dark = css(P.dark), lift = a => css(mix(P.dark, P.mossDeep, a));
      const foot = "Q84 600 116 686 Q146 734 222 750 Q160 764 100 746 Q50 768 -10 752 Q-90 772 -460 766 Z", stump = clockOnTop(), trunk = stump ? `M-460 330 L-70 318 L-44 286 L-26 314 L-4 262 L12 300 L34 280 L46 318 L66 300 L76 420 ${foot}` : `M-460 -20 L74 -20 Q64 200 76 420 ${foot}`; c(trunk, dark);
      if (!stump) {
        c("M58 74 Q170 40 266 66 Q318 78 356 108 Q308 96 260 96 Q160 88 70 140 Z", dark); c("M250 72 Q290 50 318 22 L324 28 Q300 58 272 80 Z", dark); const sunny = P.snowy ? css(mix(P.cap, P.dark, 0.16)) : lift(0.36);
        for (const [a, b, r, n] of [[86, 14, 78, 22], [186, 22, 66, 20], [276, 26, 50, 17], [146, 92, 40, 15], [232, 98, 33, 13], [324, 84, 34, 13], [368, 112, 20, 9]]) cut(g, leafy(r, n, 40 + r), dark, x + a, b, 1, 3); for (const [a, b, r, n] of [[86, 12, 70, 17], [192, 18, 58, 13], [278, 22, 44, 9], [324, 80, 28, 6], [148, 90, 32, 6], [232, 96, 26, 5]]) cut(g, loose(r, n, 60 + r), sunny, x + a, b, 1, 3);
      }
      g.save(); g.clip(shape(trunk, x, 0));
      pen(g, "M-30 60 Q-44 300 -20 560 M10 180 Q0 380 24 600 Q34 670 70 720 M44 60 Q32 240 46 430 M-70 200 Q-84 460 -60 700", lift(0.3), 5, x, 0); c("M14 330 Q34 318 42 344 Q46 384 32 398 Q12 392 14 330 Z", lift(0.18)); c("M22 340 Q34 334 37 350 Q38 376 31 384 Q20 376 22 340 Z", css(P.dark)); g.restore();
      if (P.snowy) { if (stump) c("M-460 322 L-72 310 L-44 278 L-26 306 L-4 254 L12 292 L34 272 L46 310 L66 292 L74 316 Q58 306 48 326 Q34 286 14 312 Q-2 274 -22 326 Q-44 292 -62 326 Q-200 338 -460 344 Z", css(P.cap)); c("M112 680 Q146 728 222 748 Q170 742 128 722 Q112 706 112 680 Z", css(P.cap)); }
    }
    function toadstool(g, x, y, z) { const c = (d, f) => cut(g, d, f, x, y, z, 2); c("M-4 2 Q-3 -8 -3 -15 L3 -15 Q3 -8 4 2 Z", dim("#F6EBD6")); c("M-13 -13 Q-13 -27 0 -28 Q13 -27 13 -13 Q0 -9 -13 -13 Z", dim("#D9573F")); for (const [a, b, r] of [[-6, -18, 2], [2, -22, 2.4], [7, -16, 1.7]]) c(E(a, b, r, r * 0.8), dim("#FBF3E0")); sides((sd, q) => c(`M${sd * 13} -13 Q${sd * 13} -27 ${sd * 2} -28 Q${sd * 8} -20 ${sd * 5} -11 Z`, shadow(0.16 * q))); if (P.snowy) c("M-11 -19 Q-10 -29 0 -30 Q10 -29 11 -19 Q0 -24 -11 -19 Z", css(P.cap)); }
    function leaning(g, x, y) {
      fall(g, x, y + 3, 50, 26); cut(g, "M-16 6 Q-8 -40 -34 -110 Q-48 -150 -78 -186 L-68 -192 Q-44 -166 -30 -140 Q-24 -166 -4 -190 L4 -184 Q-18 -150 -16 -112 Q6 -40 18 6 Z", css(P.trunk), x, y); sides((sd, q) => cut(g, sd > 0 ? "M18 6 Q6 -40 -16 -112 L-24 -112 Q-4 -40 4 6 Z" : "M-16 6 Q-8 -40 -34 -110 L-26 -110 Q0 -40 -4 6 Z", shadow(0.24 * q), x, y));
      const puffs = [[-104, -190, 34, 1], [-20, -198, 38, 1], [-62, -172, 32, 1], [-62, -224, 46, 0], [-108, -212, 27, 0], [-10, -222, 29, 0]]; for (const [a, b, r, k] of puffs) { cut(g, E(a, b, r), css(k ? P.leaf2 : P.fresh), x, y); ball(g, a, b, r, x, y, 1, 0.15); }
      const r = rng(71); let hi = "", lo = ""; for (let i = 0; i < 40; i++) { const [a, b, w] = puffs[i % 6], u = r() * TAU, k = 0.3 + r() * 0.8, l = leaf(a + Math.cos(u) * w * k, b + Math.sin(u) * w * k, 0.6 + r() * 1.9, 11 + r() * 4); i % 3 ? hi += l + " " : lo += l + " "; } cut(g, lo, css(P.leaf2), x, y, 1, 3); cut(g, hi, css(mix(P.fresh, P.light, 0.2 - 0.12 * P.night)), x, y, 1, 3);
      if (P.snowy) cut(g, "M-122 -226 Q-108 -246 -96 -250 Q-80 -276 -50 -272 Q-26 -266 -20 -252 Q12 -258 22 -226 Q8 -238 -8 -230 Q-36 -254 -62 -242 Q-94 -240 -122 -226 Z", css(P.cap), x, y);
    }
    const flowers = (g, list) => list.forEach(([x, y, n, w], j) => { const r = rng(300 + j); for (let i = 0; i < n; i++) { const a = Math.round(x + (r() + r() - 1) * w), b = Math.round(y + (r() - 0.5) * w * 0.34); cut(g, `${E(-3, 0, 2.6, 2)} ${E(3, 0, 2.6, 2)} ${E(0, -2, 2.4, 2)} ${E(0, 2, 2.6, 2)}`, dim(j % 2 ? "#D9C4F0" : "#FBFAF5"), a, b, 1, 1); cut(g, E(0, 0, 1.6, 1.3), dim("#F2C94C"), a, b, 1, 0.6); } });
    const EDGE = [[-420, 654, 24, 22], [-364, 664, 15, 12], [112, 656, 20, 16], [-196, 782, 24, 17], [-476, 786, 20, 13]];
    function paintNear(g, v) {
      cut(g, land(backY, v), css(P.back)); cut(g, strip(backY, -1, 5, v), css(P.snowy ? P.cap : mix(P.back, P.fresh, 0.5))); drifts(g, [[-420, 712, 100], [330, 700, 120], [620, 728, 90]]);
      const r = rng(59); for (let i = 0; i < 4; i++) dry(g, [-430, -40, 330, 640][i], 706 + r() * 16, 140 + r() * 60, 12, 0.02, css(i % 2 ? P.light : P.fresh, 0.2), 820 + i);
      beyond(v, 880, 150).forEach((x, i) => { if (x > 0) i % 4 < 2 ? pine(g, x, backY(x) + 20, 150 + i * 23 % 60, i % 3 ? P.leaf1 : P.leaf2) : roundTree(g, x, backY(x) + 26, 1.2); });
      leaning(g, 694, 664); cut(g, land(nearY, v), css(P.near)); drifts(g, [[-640, 812, 120], [160, 800, 150], [470, 832, 150]]); const q = rng(97); for (let i = 0; i < 4; i++) dry(g, [-640, 120, 470, 300][i], 796 + i * 24, 200 + q() * 120, 14 + q() * 8, 0.01, i % 2 ? css(P.light, 0.2) : shadow(0.03), 840 + i);
      g.save(); g.clip(shape(land(backY, v))); cut(g, RIM, css(P.snowy ? P.cap : mix(P.moss, P.near, 0.3))); cut(g, LIPS, css(mix(P.mossDeep, P.shadow, 0.3))); cut(g, WATER, css(mix(P.sea, P.light, 0.12))); g.save(); g.clip(shape(WATER)); cut(g, bank(-14, 3), css(mix(P.sea, P.light, 0.24))); g.restore(); g.restore();
      for (const [x, y, l, w, a] of [[-420, 700, 300, 7, 0.02], [-400, 714, 320, 8, 0], [150, 704, 200, 7, -0.05], [170, 716, 230, 8, -0.05]]) dry(g, x, y, l, w, a, css(P.near, 0.55), 860 + Math.round(y)); for (const [x, y, w, h] of EDGE) rock(g, x, y, w, h); flowers(g, [[-330, 698, 14, 70], [-520, 716, 9, 40], [316, 742, 12, 60], [610, 738, 9, 44], [96, 706, 6, 26]]);
      const e = edgeR(v), c = (d, f) => cut(g, d, f, e, 0); c("M-176 940 Q-166 760 -112 700 Q-60 640 100 628 L100 940 Z", css(P.dark)); c("M-150 800 Q-134 734 -98 704 Q-54 654 100 640 L100 668 Q-30 680 -70 722 Q-116 748 -150 800 Z", css(P.snowy ? P.cap : mix(P.dark, P.mossDeep, 0.5)));
      oldTree(g, v); const a = trunkX(v); for (const [x, y, z] of [[210, 750, 1.1], [233, 755, 0.7]]) toadstool(g, a + x, y, z);
    }

    // ---------- the falling water ----------
    // Water falls freely, so the lumps in it start close together at the lip and draw apart, and grow longer, on the way down. The ledge stops it once.
    const PULL = 124, DROPS = [[LIP + 2, LEDGE - LIP - 4, 30, [-227, -153], [-240, -141], 9], [LEDGE - 4, POOL - LEDGE + 4, 42, [-252, -136], [-282, -106], 13], [LEDGE + 2, POOL - LEDGE - 2, 42, [-111, -106], [-83, -77], 2]].map(([y, h, v0, a, b, n]) => ({ y, h, v0, last: (Math.sqrt(v0 * v0 + 2 * PULL * h) - v0) / PULL, lanes: Array.from({ length: n }, (_, i) => [lerp(...a, i / (n - 1)), lerp(...b, i / (n - 1))]) }));
    const LUMPS = 6, chance = (a, b) => { const q = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return q - Math.floor(q); };
    function falling(g, t) {
      g.lineCap = "round"; for (const pass of [0, 1]) {
        g.strokeStyle = pass ? css(mix(P.fall, WHITE, 0.75), 0.92) : css(mix(P.fall, P.sea, 0.5), 0.5);
        DROPS.forEach((D, k) => { g.lineWidth = (k ? 5.4 : 4.4) + (pass ? 0 : 1.4); g.beginPath(); D.lanes.forEach(([x0, x1], i) => {
          for (let j = 0; j < LUMPS; j++) {
            const round = t / D.last + j / LUMPS + i * 0.387 + k * 0.21, n = Math.floor(round), age = (round - n) * D.last, c = chance(n + j * 7, i + k * 20); if (c < 0.3 !== !pass) continue;
            const tail = Math.max(0, age - 0.13 - 0.2 * c), y1 = D.v0 * age + PULL / 2 * age * age, y0 = D.v0 * tail + PULL / 2 * tail * tail, at = y => lerp(x0, x1, Math.pow(y / D.h, 0.8)) + (c - 0.55) * (k === 2 ? 3 : 11) * (0.3 + 0.7 * y / D.h); g.moveTo(at(y0), D.y + y0); g.lineTo(at(y1), D.y + y1);
          }
        }); g.stroke(); });
      }
    }
    // Drops thrown up where the water hits, falling back under the same pull.
    function spray(g, t, y, l, r, n, up) { g.beginPath(); for (let i = 0; i < n; i++) { const last = 2 * up / PULL * (0.7 + 0.3 * chance(i, 3)), round = t / last + i * 0.618, k = Math.floor(round), age = (round - k) * last, c = chance(k, i), x = lerp(l, r, c) + (c - 0.5) * 60 * age, h = PULL / 2 * age * (last - age), s = 3.6 - 1.6 * age / last; g.moveTo(x + s, y - h); g.arc(x, y - h, s, 0, TAU); } g.fill(); }
    // A bank of mist that swells at the foot of the fall, and thin wisps that lift off it and fade.
    function mist(g, t) {
      const tone = mix(P.fall, WHITE, 0.35); for (let i = 0; i < 6; i++) { const q = (t * 0.075 + i * 0.382) % 1, sd = i % 2 ? 1 : -1; dot(g, FOOT + sd * (58 + 13 * i + 50 * q), POOL - 22 - 100 * q, 38 + 44 * q, 24 + 26 * q, css(tone, 0.12 * Math.min(1, q * 5) * (1 - q))); }
      for (const [size, a] of [[1, 0.22], [0.7, 0.26]]) { g.fillStyle = css(tone, a); g.beginPath(); for (let i = 0; i < 16; i++) { const u = i / 15 * 2 - 1, r = size * (27 + 9 * Math.sin(t * 0.7 + i * 2.4) + i * 7 % 9) * (1 - 0.5 * u * u), x = FOOT + u * 142 + 5 * Math.sin(t * 0.4 + i), y = POOL + 2 - size * (20 + 9 * Math.sin(t * 0.55 + i * 1.7)) * (1 - 0.7 * u * u); g.moveTo(x + r, y); g.ellipse(x, y, r, r * 0.74, 0, 0, TAU); } g.fill(); }
    }
    const POOLCLIP = sprite(POOLSHAPE, 1, 6);
    function pool(g, t) {
      g.save(); g.clip(POOLCLIP); g.strokeStyle = css(mix(P.fall, WHITE, 0.4)); g.lineWidth = 3; for (let i = 0; i < 5; i++) { const q = (t * 0.15 + i / 5) % 1; g.globalAlpha = 0.7 * Math.min(1, q * 6) * Math.pow(1 - q, 1.5); g.beginPath(); g.ellipse(FOOT, POOL + 4, 112 + 190 * q, 9 + 36 * q, 0, 0, TAU); g.stroke(); } g.restore();
      g.fillStyle = css(mix(P.fall, WHITE, 0.7)); g.beginPath(); for (let i = 0; i < 12; i++) { const x = lerp(-288, -76, i / 11), r = 9 + 3.4 * Math.sin(t * 3.1 + i * 2.2) + i * 5 % 4; g.moveTo(x + r * 1.5, POOL + i % 3 * 2); g.ellipse(x, POOL + i % 3 * 2, r * 1.5, r * 0.72, 0, 0, TAU); } g.fill();
    }

    // A rope bridge between the cliffs. It hangs by its own weight, a little lower in the middle.
    const ROPE = { l: [-272, 330], r: [62, 336] }, deckY = x => { const q = (x - ROPE.l[0]) / (ROPE.r[0] - ROPE.l[0]); return lerp(ROPE.l[1], ROPE.r[1], q) + 104 * q * (1 - q); };
    const SPAN = (() => { const n = 22, xs = Array.from({ length: n + 1 }, (_, i) => lerp(ROPE.l[0], ROPE.r[0], i / n)), line = up => "M" + xs.map(x => `${x.toFixed(1)} ${(deckY(x) - up * (1 - 0.16 * Math.sin(Math.PI * (x - xs[0]) / (xs[n] - xs[0])))).toFixed(1)}`).join(" L"); return { hand: sprite(line(25), 1, 2), ties: sprite(xs.slice(1, -1).map(x => `M${x.toFixed(1)} ${(deckY(x) - 22).toFixed(1)} V${deckY(x).toFixed(1)}`).join(" "), 1, 2), deck: sprite(line(0), 1, 2), posts: sprite(`M${ROPE.l[0] - 2} ${ROPE.l[1] + 5} v-37 M${ROPE.r[0] + 3} ${ROPE.r[1] + 5} v-37`, 1, 2) }; })();
    function ropeBridge(g) {
      const rope = css(mix(P.trunk, P.shadow, 0.15)); g.lineCap = "round"; g.strokeStyle = rope; g.lineWidth = 1.8; g.stroke(SPAN.ties); g.lineWidth = 2.4; g.stroke(SPAN.hand); g.lineWidth = 7; g.strokeStyle = css(mix(P.wood, P.shadow, 0.3)); g.stroke(SPAN.deck); g.lineWidth = 3.4; g.strokeStyle = css(P.snowy ? P.cap : mix(P.wood, P.light, 0.2)); g.save(); g.translate(0, -2); g.stroke(SPAN.deck); g.restore(); g.lineWidth = 5; g.strokeStyle = rope; g.stroke(SPAN.posts);
      if (P.night > 0.05) for (const [x, y] of [ROPE.l, ROPE.r]) { halo(g, x, y - 34, 26, LAMP, 0.7 * P.night); dot(g, x, y - 34, 4, 5, "#FFE0A0"); }
    }
    let drinker = null;
    function water(g, t) { falling(g, t); g.fillStyle = css(mix(P.fall, WHITE, 0.75)); spray(g, t, LEDGE - 2, -254, -126, 9, 34); ropeBridge(g); pool(g, t); spray(g, t + 5, POOL - 2, -282, -100, 14, 54); g.fill(); mist(g, t); }

    // ---------- the stream ----------
    // Ripples keep to the sides and wander a little: straight ones down the middle look like the lines on a road.
    const LANES = Array.from({ length: 30 }, (_, i) => ({ at: (i * 0.618) % 1, q: (i % 2 ? 1 : -1) * (0.2 + 0.066 * (i * 7 % 11)), long: 6 + i * 5 % 7 }));
    const STONES = [[40, 672, 11, 6], [-250, 744, 10, 6], [-214, 750, 18, 9]];
    function stream(g, t) {
      g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = css(mix(P.fall, WHITE, 0.3), 0.55); const n = FLOW.length, now = t * 20;
      for (const near of [false, true]) { g.lineWidth = near ? 3.4 : 2.2; g.beginPath(); for (const L of LANES) { const head = (now + L.at * (n + 20)) % (n + 20), tail = head - L.long; if (head >= n ? FLOW[n - 1].y > 720 !== near : FLOW[head | 0].y > 720 !== near) continue; let on = false; for (let k = 0; k <= 6; k++) { const u = lerp(tail, head, k / 6); if (u < 0 || u >= n - 1) continue; const a = FLOW[u | 0], b = FLOW[(u | 0) + 1], f = u % 1, h = (L.q + 0.07 * Math.sin(u * 0.22 + L.at * 40)) / 2, X = lerp(a.x + a.nx * a.w * h, b.x + b.nx * b.w * h, f), Y = lerp(a.y + a.ny * a.w * h, b.y + b.ny * b.w * h, f); on ? g.lineTo(X, Y) : g.moveTo(X, Y); on = true; } } g.stroke(); }
      for (const [x, y, w, h] of STONES) { g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + w * 0.7, y - 3); g.quadraticCurveTo(x + w * 1.1, y - h, x + w * 0.2, y - h * 1.1); g.moveTo(x + w * 0.5, y + 4); g.quadraticCurveTo(x - w, y + 6, x - w * 2.1 - 3 * Math.sin(t * 2.3 + x), y + 10); g.stroke(); rock(g, x, y, w, h); }
    }
    // Low and flat, and where the van's way in crosses the stream.
    function plankBridge(g) {
      const c = (d, f) => cut(g, d, f, -52, 704, 1, 3), dark = css(mix(P.wood, P.shadow, 0.4)); c("M-104 20 Q0 18 96 16 L84 26 Q0 34 -112 30 Z", shadow(0.24)); pen(g, "M-84 -16 V-40 M-22 -20 V-44 M40 -20 V-44 M98 -17 V-41 M-88 -35 Q8 -44 102 -37", dark, 4.4, -52, 704, 1, 3);
      c("M-116 10 Q-6 6 100 9 L99 20 Q-6 16 -115 21 Z", dark); c("M-92 -15 Q8 -21 112 -15 L100 11 Q-6 7 -116 11 Z", css(mix(P.wood, P.light, 0.1))); let gaps = ""; for (let i = 1; i < 13; i++) { const q = i / 13; gaps += `M${(-92 + 204 * q).toFixed(1)} ${(-15 - 11 * q * (1 - q)).toFixed(1)} L${(-116 + 216 * q).toFixed(1)} ${(10 - 8 * q * (1 - q)).toFixed(1)} `; } pen(g, gaps, shadow(0.3), 1.8, -52, 704, 1, 2);
      if (P.snowy) c("M-92 -15 Q8 -21 112 -15 L108 -6 Q4 -10 -100 -5 Z", css(P.cap));
    }

    // ---------- ferns ----------
    const FROND = (() => { const at = q => [16 * q * q, -100 * q]; let d = "M-1.6 0 Q2 -50 15 -99 L17 -100 Q6 -50 1.6 0 Z"; for (let i = 1; i < 12; i++) { const q = i / 12.4, [x, y] = at(q), l = 34 * Math.sin(Math.PI * Math.min(1, 0.22 + q * 0.8)); for (const sd of [-1, 1]) d += ` M${x.toFixed(1)} ${(y + 3).toFixed(1)} Q${(x + sd * l * 0.6).toFixed(1)} ${(y - l * 0.02).toFixed(1)} ${(x + sd * l).toFixed(1)} ${(y - l * 0.42).toFixed(1)} Q${(x + sd * l * 0.4).toFixed(1)} ${(y - l * 0.38).toFixed(1)} ${x.toFixed(1)} ${(y - 4).toFixed(1)} Z`; } return sprite(d, 1, 2); })();
    const SPREAD = [-1.12, 1.06, -0.72, 0.68, -0.34, 0.3, 0];
    // The fall pushes air out in front of it, so ferns beside it flutter faster and lean away from it.
    function fern(g, x, y, z, cols, t, lean, quick) { SPREAD.forEach((a, i) => { g.save(); g.translate(x + a * 7 * z, y); g.rotate(a + lean + Math.sin(t * quick + i * 1.7 + x) * 0.035 * (1 + quick * 0.3)); const k = z * (1 - 0.1 * (i % 3)); g.scale(a < 0 ? -k : k, k); fill(g, FROND, cols[i % 2]); g.restore(); }); }
    function banks(g, t, v) {
      stream(g, t); plankBridge(g); const lit = [css(P.leaf1), css(P.leaf2)], w = gust(0, t, v.wind) * 0.02; fern(g, -404, 662, 0.44, lit, t, -0.1, 3.2); fern(g, 128, 664, 0.46, lit, t, 0.08, 2.6); fern(g, -126, 676, 0.42, lit, t, w, 1.3); fern(g, 606, 700, 0.62, lit, t, w, 1.1); if (drinker) drinker(g, t);
      const dark = [css(P.dark), css(mix(P.dark, P.mossDeep, 0.34))]; fern(g, trunkX(v) + 116, 754, 0.92, dark, t, w, 0.9);
    }
    let camped = 0;
    // Before there is a camp the van is still on its way in, and its way leads behind the old tree.
    function front(g, t, v) { if (camped !== t) oldTree(g, v); const x = edgeR(v), w = gust(x, t, v.wind) * 0.02, tone = a => css(mix(P.dark, P.mossDeep, a)); fern(g, x - 36, 664, 1.15, [tone(0.2), tone(0.5)], t, w - 0.1, 0.8); fern(g, x - 104, 868, 1.6, [tone(0), tone(0.4)], t + 4, w - 0.12, 0.7); }

    // ---------- the cat's toadstool hat, and a tent on the van ----------
    const HAT = { cap: sprite("M-27 -9 Q-27 -36 0 -37 Q27 -36 27 -9 Q14 -4 0 -4 Q-14 -4 -27 -9 Z", 1, 2), gills: sprite("M-25 -9 Q0 -2 25 -9 Q12 1 0 1 Q-12 1 -25 -9 Z", 1, 1), dots: sprite(`${E(-13, -20, 4.4, 3.6)} ${E(3, -28, 5, 3.8)} ${E(15, -16, 3.8, 3.4)} ${E(-1, -13, 3, 2.4)} ${E(-21, -12, 2.2, 2)}`, 1, 1) };
    function hat(g) { g.save(); g.translate(1, -2); g.rotate(0.07); fill(g, HAT.gills, dim("#F3E3C6")); fill(g, HAT.cap, dim("#D9573F")); fill(g, HAT.dots, dim("#FBF3E0")); g.restore(); }
    function rack(c) { c(R(-58, -80, 48, 14, 7), "#E8B75A"); c(R(-58, -80, 48, 5, 2), "#F2CC7E"); c(E(-10, -73, 4.4, 7), "#C9964A"); c(E(-10, -73, 1.8, 3.4), "#8A6E52"); for (const a of [-48, -24]) c(R(a, -81, 3, 16, 1), "#5E6E78"); c("M-3 -66 L-4 -82 Q-3 -88 5 -88 L11 -88 Q18 -88 18 -81 L17 -66 Z", "#D9695F"); c(R(0, -76, 14, 9, 2), "#B9503B"); c(R(-2, -91, 18, 5, 2.4), "#8FA9C4"); }

    // ---------- passers-by ----------
    // Hip, joint and hoof: both halves of a leg keep their length, and the joint bends one way only.
    function leg(g, hx, hy, fx, fy, half, way) { const dx = fx - hx, dy = fy - hy, d = Math.min(Math.hypot(dx, dy), half * 1.99), h = Math.sqrt(half * half - d * d / 4) * way; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + dx / 2 + dy / d * h, hy + dy / 2 - dx / d * h); g.lineTo(fx, fy); g.stroke(); }
    const DEER = {
      body: sprite("M-36 -50 C-37 -61 -25 -64 -12 -61 C4 -58 16 -63 28 -58 C37 -52 35 -40 26 -36 C10 -31 -8 -35 -22 -33 C-32 -33 -36 -42 -36 -50 Z", 1, 2), belly: sprite("M-22 -34 C-6 -39 12 -36 28 -39 C22 -32 8 -30 -4 -31 C-12 -31 -20 -31 -22 -34 Z", 1, 1), rump: sprite("M-36 -57 Q-29 -57 -28 -47 Q-29 -39 -34 -40 Q-38 -48 -36 -57 Z", 1, 1), tail: sprite("M0 -3 Q-7 -2 -8 9 Q-4 12 1 5 Z", 1, 1), spots: sprite([[-22, -56], [-14, -52], [-26, -47], [-5, -55], [4, -51], [-16, -44], [12, -57], [-4, -46]].map(([x, y]) => E(x, y, 1.9, 1.5)).join(" "), 1, 0.6),
      neck: sprite("M-12 -8 Q14 -8 36 -6 L38 6 Q14 9 -8 16 Z", 1, 1), throat: sprite("M4 11 Q18 8 38 6 L37 2 Q18 3 0 8 Z", 1, 1), head: sprite("M-8 -7 Q1 -12 10 -8 L25 -2 Q29 2 25 6 Q12 9 2 9 Q-9 7 -8 -7 Z", 1, 1), muzzle: sprite("M14 2 Q22 0 27 1 Q28 5 24 6.6 Q14 9 8 8.4 Q10 4 14 2 Z", 1, 1), ear: sprite("M2 2 Q-1 -12 -14 -17 Q-17 -4 -4 4 Z", 1, 1), inner: sprite("M0 0 Q-3 -9 -11 -13 Q-12 -4 -4 2 Z", 1, 0.6),
      face: sprite("M-8 -12 Q0 -17 8 -12 Q10 -1 5 9 Q0 15 -5 9 Q-10 -1 -8 -12 Z", 1, 1), chin: sprite("M-5 4 Q0 1 5 4 Q6 9 3 12 Q0 14 -3 12 Q-6 9 -5 4 Z", 1, 0.6), side: sprite("M5 -10 Q12 -21 24 -20 Q23 -8 8 -5 Z", 1, 1), sideIn: sprite("M9 -10 Q14 -17 21 -17.6 Q19 -10 10 -7.6 Z", 1, 0.6)
    };
    // A walk: each hoof stays where it is put for two thirds of a stride while the body goes over it, and the four take turns.
    const STRIDE = 46, HOLD = 0.66, GAIT = [[-24, 0, -1], [-20, 0.5, -1], [22, 0.25, 1], [26, 0.75, 1]];
    // It comes out from behind the old tree, drinks from the stream, looks up at us, drinks again and goes back.
    function deer(stage) {
      const Y = 729, stop = -262, home = () => trunkX(stage.view) + 30, plan = [["walk"], ["look", 1.3], ["drink", 4.4], ["face", 2.8], ["drink", 2.6], ["look", 0.8], ["turn", 0.9], ["leave"]]; let x, act, time, far, v, low, front, on;
      const drawn = (g, t) => {
        const kind = plan[act][0], fur = dim("#B98256"), dark = dim("#94623F"), pale = dim("#F3E4CB"), ink = "#2F2A30", ex = trunkX(stage.view), yaw = kind === "turn" ? Math.cos(Math.PI * smooth(0, 1, time / 0.9)) : kind === "leave" ? -1 : 1, go = Math.min(1, v / 30), sip = low > 0.95 ? Math.sin(t * 5) * 0.8 : 0;
        g.save(); g.beginPath(); for (const [a, b] of [[76, 420], [88, 590], [116, 686], [146, 726], [222, 749], [222, 800], [2600, 800], [2600, 420]]) g.lineTo(ex + a, b); g.clip();
        if (low > 0.9) { g.strokeStyle = css(mix(P.fall, WHITE, 0.4), 0.8); g.lineWidth = 1.8; for (let i = 0; i < 2; i++) { const q = (t * 0.7 + i / 2) % 1; g.globalAlpha = (1 - q) * (low - 0.9) * 10; g.beginPath(); g.ellipse(x + 60 - q * 5, Y + 6 + q * 3, 4 + 15 * q, 1.4 + 4 * q, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
        dot(g, x, Y + 1, 40 * Math.max(0.5, Math.abs(yaw)), 4.6, shadow(0.17)); g.translate(x, Y); g.scale((yaw < 0 ? -1 : 1) * Math.max(0.36, Math.abs(yaw)), 1); g.lineCap = "round"; g.lineJoin = "round";
        const bob = Math.cos(far / STRIDE * TAU * 2) * 0.8 * go; GAIT.forEach(([a, off, way], i) => {
          const p = (far / STRIDE + off) % 1, s = STRIDE * HOLD / 2, u = clamp((p - HOLD) / (1 - HOLD), 0, 1), step = (p < HOLD ? s - 2 * s * p / HOLD : -s + 2 * s * smooth(0, 1, u)) * go, up = 8 * Math.sin(Math.PI * u) * go, open = way > 0 ? low * (i % 2 ? 9 : -6) : 0;
          g.strokeStyle = i % 2 ? fur : dark; g.lineWidth = 6; leg(g, a, -38 + bob, a + step + open - way * -1, -3 - up, way > 0 ? 18.6 : 19.8, way); g.strokeStyle = ink; g.lineWidth = 4.6; g.beginPath(); g.moveTo(a + step + open + way, -2.4 - up); g.lineTo(a + step + open + way + 1.6, -1.8 - up); g.stroke();
        });
        g.translate(0, bob); g.save(); g.translate(-35, -54); g.rotate(-0.9 * Math.max(0, Math.sin(t * 9)) * (Math.sin(t * 0.8) > 0.6 ? 1 : 0)); fill(g, DEER.tail, dark); g.restore(); fill(g, DEER.body, fur); fill(g, DEER.rump, pale); fill(g, DEER.belly, pale); fill(g, DEER.spots, pale);
        g.translate(23, -50); const rise = lerp(-1.02 - 0.12 * front - 0.05 * go * Math.sin(far / STRIDE * TAU * 2), 0.93, low); g.rotate(rise); fill(g, DEER.neck, fur); fill(g, DEER.throat, pale); g.translate(35, 0); const twitch = Math.max(0, Math.sin(t * 2.3)) ** 12 * Math.sin(t * 40) * 0.25, blink = t % 3.4 < 0.12;
        if (front > 0.5) {
          g.rotate(-rise + 0.05 * Math.sin(t * 1.3)); g.translate(2, -2); g.scale(0.6 + 0.4 * smooth(0.5, 1, front), 1); for (const sd of [-1, 1]) { g.save(); g.scale(sd, 1); g.rotate(sd > 0 ? twitch : -0.6 * twitch); fill(g, DEER.side, dark); fill(g, DEER.sideIn, dim("#EBC0AC")); g.restore(); } fill(g, DEER.face, fur); fill(g, DEER.chin, pale);
          for (const e of [-6, 6]) { dot(g, e, -3, 2.3, blink ? 0.5 : 3, ink); if (!blink) dot(g, e + 0.8, -4.2, 0.8, 0.8, "#FFF6E0"); } dot(g, 0, 7, 3.1, 2.3, ink);
        } else {
          g.rotate(lerp(0.14, 1.16, low) - rise + sip * 0.02); g.save(); g.translate(-3, -6); g.rotate(0.5 + twitch * 0.6 - low * 0.3); fill(g, DEER.ear, dark); g.restore(); fill(g, DEER.head, fur); fill(g, DEER.muzzle, pale); dot(g, 25.4, 0.6, 2.7, 2.4, ink); dot(g, 7, -2.6, 2.3, blink ? 0.5 : 2.8, ink); if (!blink) dot(g, 7.8, -3.7, 0.8, 0.8, "#FFF6E0"); g.save(); g.translate(-3, -5); g.rotate(-0.1 - twitch - low * 0.3); fill(g, DEER.ear, fur); fill(g, DEER.inner, dim("#EBC0AC")); g.restore();
        }
        g.restore();
      };
      return passing("ground", () => { x = home(); act = time = far = v = low = front = 0; on = drinker = drawn; }, dt => {
        const [kind, last] = plan[act], walk = kind === "walk" || kind === "leave", left = kind === "walk" ? stop - x : 999; time += dt; v = ease(v, walk ? Math.min(54, 8 + left * 1.6) : 0, 5, dt); x += (kind === "leave" ? -v : v) * dt; far += v * dt;
        low = ease(low, kind === "drink" ? 1 : 0, 3.2, dt); front = ease(front, kind === "face" && low < 0.2 ? 1 : 0, 9, dt); if (kind === "walk" ? left < 1 : time > last) { act++; time = 0; } if (kind !== "leave" || x > home()) return false; if (drinker === on) drinker = null; return true;
      }, () => {});
    }
    const KING = { tail: sprite("M-6 8 L-12 23 L-5 25 L1 11 Z", 1, 0.8), belly: sprite("M-8 10 C-13 -3 -7 -16 3 -16 C12 -15 12 1 4 11 C0 15 -6 15 -8 10 Z", 1, 1), back: sprite("M-7 12 C-14 -3 -9 -17 1 -17 C3 -8 -1 4 -5 15 Z", 1, 1), cap: sprite("M-9 2 Q-12 -8 -3 -10 Q8 -11 10 -2 Q6 1 0 0 Q-4 6 -9 2 Z", 1, 0.8), cheek: sprite("M-3 -1 Q8 -3 10 2 Q7 8 -1 7 Q-5 4 -3 -1 Z", 1, 0.8), white: sprite("M-9 1 Q-4 1 -3 7 Q-7 9 -10 5 Z", 1, 0.6), beak: sprite("M8 -3 L28 0.6 L8 3.6 Z", 1, 0.5), wing: sprite("M8 0 Q4 -17 -13 -28 Q-14 -9 -9 2 Z", 1, 1) };
    // It sits over the pool, drops on a fish, and is back on its branch before the rings are gone.
    function kingfisher(stage) {
      const SEAT = [6, 534], HIT = [-62, 632], plan = [["come", 1.7], ["sit", 2.8], ["dive", 0.6], ["under", 0.4], ["up", 0.95], ["eat", 3.4], ["sit", 1.8], ["go", 1.7]], right = () => stage.view.ox + stage.view.half + 50, show = timeline();
      const quad = (a, b, c, u) => [0, 1].map(i => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * b[i] + u * u * c[i]), way = (kind, u) => kind === "come" ? quad([right(), 440], [150, 620], SEAT, 1 - (1 - u) ** 1.7) : kind === "go" ? quad(SEAT, [140, 610], [right() + 40, 430], u ** 1.5) : kind === "dive" ? [lerp(SEAT[0], HIT[0], u), lerp(SEAT[1], HIT[1], u * u) - 30 * u * (1 - u)] : quad(HIT, [-70, 520], SEAT, 1 - (1 - u) ** 1.8);
      return passing("air", () => show.start(plan), dt => show.step(dt), (g, t) => {
        const [kind, last] = plan[show.act], { time } = show, u = time / last, hit = show.since(3), blue = dim("#3E9CCB"), deep = dim("#2F74A8"), orange = dim("#E8894A"), white = dim("#FBF3E0"); g.translate(-stage.view.ox, 0);
        if (hit >= 0 && hit < 1.8) { g.strokeStyle = css(mix(P.fall, WHITE, 0.5)); g.lineWidth = 2.2; for (const late of [0, 0.28]) { const q = (hit - late) / 1.4; if (q > 0 && q < 1) { g.globalAlpha = 0.9 * (1 - q); g.beginPath(); g.ellipse(HIT[0], HIT[1], 6 + 34 * q, 1.6 + 8 * q, 0, 0, TAU); g.stroke(); } } g.globalAlpha = 1; for (let i = 0; i < 7; i++) { const h = (120 - Math.abs(i - 3) * 20) * hit - 190 * hit * hit; if (h > 0) dot(g, HIT[0] + (i - 3) * (4 + 26 * hit), HIT[1] - h, 2.4, 2.4, css(mix(P.fall, WHITE, 0.6))); } }
        if (kind === "under") return; const still = kind === "sit" || kind === "eat"; let dir = -1, lean = 0.12, nod = 0, x = SEAT[0], y = SEAT[1];
        if (!still) { [x, y] = way(kind, u); const [a, b] = way(kind, Math.max(0, u - 0.02)), [c, d] = way(kind, Math.min(1, u + 0.02)); dir = c < a ? -1 : 1; const slope = Math.atan2(d - b, Math.abs(c - a)), level = kind === "come" ? 1 - smooth(0.86, 1, u) : kind === "go" ? smooth(0, 0.14, u) : kind === "up" ? 1 - smooth(0.75, 1, u) : smooth(0, 0.25, u); lean = lerp(0.12, slope + Math.PI / 2, level); nod = slope * level; }
        else if (kind === "sit") { nod = 0.34 * smooth(0.45, 0.6, u) * (show.act === 1 ? 1 : 0) + 0.12 * Math.round(Math.sin(t * 1.7)); y += Math.max(0, Math.sin(t * 2.6)) ** 8 * -2; } else nod = u < 0.5 ? 0.3 + 0.3 * Math.sin(time * 15) : -0.9 * smooth(0.5, 0.6, u) * (1 - smooth(0.82, 0.92, u));
        g.translate(x, y); g.scale(dir * 1.12, 1.12); g.rotate(lean); const flap = Math.sin(time * 42), wing = (k, c) => { g.save(); g.translate(1, -5); g.rotate(-lean + (lean - Math.PI / 2) * 0.8); g.scale(1, k); fill(g, KING.wing, c); g.restore(); }, open = !still && kind !== "dive"; if (open) wing(flap * 0.9 + 0.1, deep);
        fill(g, KING.tail, deep); fill(g, KING.belly, orange); fill(g, KING.back, blue); if (open) wing(flap, blue); g.translate(3, -19); g.rotate(nod - lean); fill(g, KING.beak, "#3B3A40"); if (kind === "up" || kind === "eat" && u < 0.62) { g.save(); g.translate(24, 1); g.rotate(1.3 - 1.1 * smooth(0.5, 0.6, kind === "eat" ? u : 0)); dot(g, 0, 0, 7.4, 2.8, dim("#C9D6DE")); dot(g, -8, 0, 2, 3.4, dim("#A9BAC6")); g.restore(); }
        fill(g, KING.cheek, orange); fill(g, KING.white, white); fill(g, KING.cap, blue); dot(g, 4.4, -3.2, 1.8, t % 3.1 < 0.1 ? 0.4 : 1.9, "#22252E"); dot(g, 5, -3.9, 0.6, 0.6, "#FFF6E0");
      });
    }
    const guests = { deer, kingfisher };

    return {
      van: VAN, cat: CAT, kite: { x: -470, y: 722 }, water: null, guests, hat, rack,
      // What the visitor from far away stops above: the pine on the second step of the cliff.
      lure: () => ({ x: 208, foot: 362, top: 282 }),
      tall: v => [{ l: v.l, r: trunkX(v) + (clockOnTop() ? 90 : 384), t: clockOnTop() ? 90 : 0 }, { l: -300, r: -90, t: 120 }, { l: -90, r: 200, t: 300 }, { l: 250, r: 580, t: 560 }, { l: 540, r: 740, t: 380 }],
      layers: [
        { name: "far", top: 330, bottom: 700, paint: paintFar }, { name: "middle", top: -10, bottom: 700, paint: paintMiddle }, { name: "near", top: -10, bottom: 912, paint: paintNear }
      ],
      after: { middle: water, near: banks },
      camp(g, t) { camped = t; lights(g, t, [558, 588], [672, 590]); fire(g, t, 242, 724); },
      front
    };
  }
};
