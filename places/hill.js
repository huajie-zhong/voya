// The windmill hill in spring: an old mill that turns with the wind outside, tulip fields, and sheep that take the day slowly.
(window.Places = window.Places || {}).hill = {
  season: "spring",
  colors: {
    sky1: "- - #93CFEC - -", sky2: "- - #CDEAF2 - -", sky3: "#514E92 #FFEAD8 #F5F6E0 #FBE8C6 -",
    farA: "#43467E #CFD3C8 #C0DCC0 #CED6AC #A39DBC", farB: "#3D4679 #BACDB0 #A9D299 #BDCC8F #9198B2", field: "#39497A #A9C79A #95C878 #A9C070 #8190A4",
    shore: "#3A4C7C #AECB9A #8CC26C #A6BC69 #7C8EA0", back: "#435685 #BED6A8 #A2D180 #B7CA7E #8D9DAE", near: "#4C5F8E #CFE2BB #B4DC93 #C6D48E #9DABB9",
    grass: "#36457A #8FB47F #74AE58 #8FA953 #6E8294", path: "#5C5F92 #EAD9C4 #EBD9AE #EDD1A0 #B4A3B4"
  },
  guests: {
    dawn: ["rabbit", "birds", "fox"], day: ["butterflies", "kite", "rabbit", "birds", "plane"], afternoon: ["butterflies", "kite", "rabbit", "birds"],
    evening: ["lanterns", "rabbit", "birds"], night: ["owl", "fox", "lanterns"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, hex, mix, css, rng, shape, sprite, cut, pen, dry, curve, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, ball, fall } = Palette;
    const { land, strip, beyond, drifts, roundTree, cottage, fire, lights, smoke, rand, ease, fill, dot, passing, strokes } = Props;
    const VAN = { x: 440, y: 716, z: 1.75 }, MILL = { x: -470, y: 646 }, TINY = { x: 372, y: 456 }, TREE = { x: 690, y: 726 };
    const TULIPS = ["#D9695F", "#F2C94C", "#EFA0B8", "#FBF3E0", "#D9695F", "#EE9A62", "#EFA0B8"];

    const bump = (x, at, w) => Math.exp(-(((x - at) / w) ** 2));
    const farA = x => 504 - 46 * bump(x, -840, 260) - 36 * bump(x, -200, 230) - 54 * bump(x, 410, 250) - 34 * bump(x, 940, 220) + 2 * Math.sin(x / 50);
    const farB = x => 548 - 46 * bump(x, -640, 260) - 18 * bump(x, 240, 220) - 70 * bump(x, 800, 270) + 2 * Math.sin(x / 61);
    const fieldY = x => 676 - 112 * Math.exp(-(((x - 30) / 330) ** 4)) + 9 * Math.sin((x + 60) / 150);
    const meadowY = x => 674 - 38 * bump(x, -480, 200) - 132 * bump(x, 610, 250) + 2.4 * Math.sin(x / 47);
    const backY = x => 700 - 7 * Math.sin((x + 160) / 280) - 3 * Math.sin(x / 96);
    const nearY = x => 753 + 8 * Math.sin((x - 90) / 290) + 3 * Math.sin(x / 104);
    const blobs = (g, list, f, col) => cut(g, list.map(([x, r]) => E(x, f(x) - r * 0.5, r)).join(" "), col, 0, 0);

    // ---------- far: the hills and the tulip field ----------
    const bloom = c => mix(mix(hex(c), P.sky3, 0.1), P.shadow, 0.35 * P.night);
    function tulipField(g, v) {
      // Blocks of one colour, as they are planted. The rows run up to a point beyond the hill, off to the right.
      const hill = land(fieldY, v), X = (i, s) => 128 - 108 * s + i * (20 + 27 * Math.pow(s, 1.15)), Y = s => 572 + 110 * s, r = rng(17);
      cut(g, hill, css(P.field)); g.save(); g.clip(shape(land(x => fieldY(x) + 11, v)));
      for (let i = -14; i <= 13; i++) {
        const c = bloom(TULIPS[Math.floor((i + 14) / 4) % 7]), side = w => { const q = []; for (let k = 0; k <= 12; k++) q.push(`${X(i + w, k / 12).toFixed(1)} ${Y(k / 12).toFixed(1)}`); return q; };
        cut(g, `M${side(-0.37).join(" L")} L${side(0.37).reverse().join(" L")} Z`, css(c), 0, 0, 1, 4);
        const lit = [], low = []; for (let k = 0; k < 26; k++) { const s = Math.pow((k + r() * 0.8) / 26, 0.8), z = 1.1 + 2.4 * s; (k % 2 ? lit : low).push(E(X(i + (r() - 0.5) * 0.5, s), Y(s), z, z * 0.72)); }
        cut(g, lit.join(" "), css(mix(c, P.light, 0.36)), 0, 0, 1, 1); cut(g, low.join(" "), css(mix(c, P.shadow, 0.09)), 0, 0, 1, 1);
      }
      sides((sd, q) => cut(g, `M${30 + sd * 170} 540 Q${30 + sd * 210} 620 ${30 + sd * 300} 700 L${30 + sd * 680} 700 L${30 + sd * 680} 540 Z`, shadow(0.12 * q), 0, 0));
      g.restore(); blobs(g, [[-206, 13], [-184, 18], [-160, 12], [214, 12], [232, 16], [254, 13]], fieldY, css(mix(P.leaf1, P.field, 0.3))); roundTree(g, 178, fieldY(178) + 6, 0.5); roundTree(g, -128, fieldY(-128) + 6, 0.62);
    }
    function tinyMill(g, { x, y }) {
      const c = (d, f) => cut(g, d, f, x, y, 1, 2);
      c("M-10 3 L-6 -36 L6 -36 L10 3 Z", css(mix(P.wall, P.sky3, 0.2))); sides((sd, q) => c(`M${sd * 10} 3 L${sd * 6} -36 L${sd * 1.5} -36 L${sd * 2.5} 3 Z`, shadow(0.18 * q))); c("M-8 -35 Q-6 -46 0 -46 Q6 -46 8 -35 Z", css(mix(P.roof, P.sky3, 0.2))); c(R(-2, -9, 4, 11, 1), css(P.trunk, 0.7)); c(R(-1.8, -26, 3.6, 5, 1), css(P.window));
    }
    function paintFar(g, v) {
      cut(g, land(farA, v), css(P.farA)); drifts(g, [[-260, 520, 130], [560, 500, 120], [-760, 520, 110]]); tinyMill(g, TINY);
      blobs(g, [[318, 13], [334, 10], [420, 12], [437, 16], [456, 11], [-150, 13], [-130, 17], [-108, 12]], farA, css(mix(P.leaf2, P.farA, 0.5)));
      cut(g, land(farB, v), css(P.farB)); blobs(g, [[-320, 17], [-298, 22], [-272, 16], [724, 18], [750, 23], [780, 17], [900, 20], [926, 15]], farB, css(mix(P.leaf1, P.farB, 0.42)));
      roundTree(g, -222, farB(-222) + 12, 0.66);
      // A hedge along each flank, so the hills read as farmed land.
      for (const [a, b] of [[-900, -560], [560, 980]]) { let d = `M${a} ${farB(a) + 34}`; for (let x = a; x <= b; x += 34) d += ` L${x} ${farB(x) + 34 + 9 * Math.sin(x / 80)}`; pen(g, d, css(mix(P.leaf1, P.farB, 0.5)), 4); }
      const r = rng(41); for (let i = 0; i < 5; i++) dry(g, lerp(v.l, v.r, r()), 560 + i * 16, 180 + r() * 200, 9, 0, css(i % 2 ? P.light : P.shadow, 0.07), 720 + i);
      tulipField(g, v);
    }

    // ---------- middle: the mill, the farm and the meadow ----------
    function mill(g, { x, y }) {
      const c = (d, f) => cut(g, d, f, x, y), wood = dim("#8A6B50"), lit = css(P.window), r = rng(8);
      fall(g, x, y + 2, 78, 50); if (P.night > 0.05) { halo(g, x, y - 100, 80, LAMP, 0.36 * P.night); halo(g, x, y - 20, 62, LAMP, 0.3 * P.night); }
      c("M-60 6 L-51 -62 L51 -62 L60 6 Z", dim("#C8846A")); for (let i = 0; i < 16; i++) { const h = 8 + (i % 6) * 9, a = lerp(-48, 40, r()); if (Math.abs(a + 5) > 20) c(R(a, -h, 11, 5, 1), i % 2 ? shadow(0.1) : css(P.light, 0.16)); }
      c("M-46 -64 L-27 -198 L27 -198 L46 -64 Z", dim("#F4ECDB")); for (const h of [98, 134, 168]) { const w = lerp(46, 27, (h - 64) / 134); pen(g, `M${-w + 1} ${-h} L${w - 1} ${-h}`, shadow(0.1), 2, x, y); }
      sides((sd, q) => { c(`M${sd * 60} 6 L${sd * 51} -62 L${sd * 14} -62 L${sd * 17} 6 Z`, shadow(0.18 * q)); c(`M${sd * 46} -64 L${sd * 27} -198 L${sd * 7} -198 L${sd * 13} -64 Z`, shadow(0.17 * q)); });
      c("M-15 6 L-15 -28 Q0 -44 15 -28 L15 6 Z", dim("#5E8C61")); pen(g, "M0 5 V-34 M-14 -14 H14", shadow(0.28), 2, x, y); c(E(5, -12, 1.8), dim("#F2C94C"));
      for (const [a, h, w] of [[-34, 26, 11], [23, 26, 11], [-6, 96, 12], [-5, 142, 10]]) { c(R(a - 2, -h - 18, w + 4, 20, 2), wood); c(R(a, -h - 16, w, 16, 1), lit); pen(g, `M${a + w / 2} ${-h - 16} V${-h} M${a} ${-h - 8} H${a + w}`, wood, 1.6, x, y); }
      pen(g, "M-74 -64 L-54 -38 M74 -64 L54 -38 M-40 -64 L-48 -44 M40 -64 L48 -44", wood, 4, x, y); c(R(-82, -70, 164, 8, 2), wood); pen(g, "M-80 -90 H80", wood, 3, x, y); for (let i = 0; i <= 8; i++) pen(g, `M${-80 + i * 20} -90 V-68`, wood, 2.6, x, y);
      c("M-37 -192 Q-40 -224 -14 -236 Q4 -243 22 -233 Q41 -220 37 -192 Q0 -184 -37 -192 Z", dim("#A56B4C")); for (const a of [-20, -2, 17]) pen(g, `M${a} -229 L${a * 1.24} -194`, shadow(0.14), 2.4, x, y); c("M-41 -196 Q0 -186 41 -196 L40 -188 Q0 -178 -40 -188 Z", wood);
      sides((sd, q) => c(`M${sd * 37} -192 Q${sd * 41} -222 ${sd * 18} -234 Q${sd * 16} -210 ${sd * 12} -188 Z`, shadow(0.18 * q)));
      if (P.snowy) { c("M-38 -204 Q-40 -226 -14 -239 Q4 -246 22 -236 Q42 -222 38 -204 Q26 -214 14 -206 Q0 -216 -12 -207 Q-26 -214 -38 -204 Z", css(P.cap)); c(R(-82, -74, 164, 6, 3), css(P.cap)); }
    }
    // The path is a smooth line through points of [x, y, width].
    const WALK = curve([[-470, 648, 24], [-456, 660, 28], [-414, 672, 34], [-398, 688, 42], [-440, 708, 54], [-452, 728, 66], [-398, 752, 84], [-352, 786, 108], [-368, 846, 146], [-420, 930, 190]], 8);
    const PATH = (() => { const left = [], right = []; for (const [x, y, w] of WALK) { left.push(`${(x - w / 2).toFixed(1)} ${y.toFixed(1)}`); right.unshift(`${(x + w / 2).toFixed(1)} ${y.toFixed(1)}`); } return `M${left.join(" L")} L${right.join(" L")} Z`; })();
    const path = (g, f, v, col) => { g.save(); g.clip(shape(land(f, v))); cut(g, PATH, css(col), 0, 0); g.restore(); };
    function fence(g, from, to, f) {
      const c = dim("#EFE4CE"), xs = []; for (let x = from; x <= to; x += 42) xs.push(x); if (!xs.length) return;
      for (const h of [15, 27]) { let d = ""; xs.forEach((x, i) => { d += `${i ? "L" : "M"}${x} ${(f(x) - h).toFixed(1)} `; }); pen(g, d, c, 4); }
      for (const x of xs) { cut(g, "M-4 6 L-4 -32 L0 -37 L4 -32 L4 6 Z", c, x, f(x)); sides((sd, q) => cut(g, R(sd > 0 ? 0.6 : -4, -32, 3.4, 38), shadow(0.16 * q), x, f(x))); if (P.snowy) cut(g, "M-5 -31 Q0 -41 5 -31 Z", css(P.cap), x, f(x)); }
    }
    function paintMiddle(g, v) {
      cut(g, land(meadowY, v), css(P.shore)); cut(g, strip(meadowY, -1, 4, v), css(P.snowy ? P.cap : mix(P.shore, P.light, 0.26))); drifts(g, [[-600, 684, 100], [-300, 690, 90], [640, 610, 110], [760, 640, 120]]);
      roundTree(g, 268, meadowY(268) + 6, 0.72); roundTree(g, 414, meadowY(414) + 5, 0.6); roundTree(g, 592, meadowY(592) + 5, 0.86); cottage(g, 510, meadowY(510) + 6, 1.45, P.roof);
      beyond(v, 860, 210).forEach((x, i) => { if (x > 0 || x < -900) roundTree(g, x, meadowY(x) + 8, 0.9 + i % 3 * 0.16); });
      path(g, meadowY, v, P.path); mill(g, MILL);
      const r = rng(29); for (let i = 0; i < 46; i++) { const x = lerp(v.l, v.r, r()), y = meadowY(x) + 8 + r() * 26; if (Math.abs(x + 440) > 60) cut(g, E(0, 0, 1.6, 1.3), dim(["#FBFAF5", "#F2C94C", "#EFA0B8"][i % 3]), Math.round(x), Math.round(y), 1, 0); }
    }

    // ---------- near: the camp ----------
    const HEAD = "M-5.4 0 Q-7.4 -8 -5.2 -13.4 L-2.2 -9.6 L0 -14.6 L2.2 -9.6 L5.2 -13.4 Q7.4 -8 5.4 0 Q0 4.6 -5.4 0 Z", HEART = "M-2.6 1.4 Q-3.7 -6 0 -14.6 Q3.7 -6 2.6 1.4 Q0 3 -2.6 1.4 Z";
    const tulip = (g, x, y, z, c) => { cut(g, HEAD, dim(c), x, y, z, 2); cut(g, HEART, css(mix(mix(hex(c), P.light, 0.3), P.shadow, 0.35 * P.night)), x, y, z, 2); };
    function barrow(g, x, y) {
      const c = (d, f) => cut(g, d, f, x, y, 1.3), r = rng(5), green = dim("#6FA35A"), stems = Array.from({ length: 10 }, (_, i) => [-26 + i * 5.6, 46 + r() * 13]); fall(g, x, y + 2, 52, 20);
      stems.forEach(([a, h], i) => { pen(g, `M${a * 0.8} -28 L${a} ${-h}`, green, 2.6, x, y, 1.3); if (i % 2) c(`M${a * 0.8} -28 Q${a - 8} -38 ${a - 6} -50 Q${a + 3} -40 ${a * 0.8 + 2} -28 Z`, green); }); stems.forEach(([a, h], i) => tulip(g, x + a * 1.3, y - h * 1.3, 1.05, TULIPS[(i * 3) % 7]));
      pen(g, "M12 -14 L20 1", dim("#8A6E52"), 4.4, x, y, 1.3); c("M-34 -36 L30 -36 L20 -12 L-22 -12 Z", dim("#6F8FA8")); c("M-36 -39 L32 -39 L31 -34 L-35 -34 Z", dim("#5E7E98")); sides((sd, k) => c(sd > 0 ? "M30 -36 L20 -12 L8 -12 L12 -36 Z" : "M-34 -36 L-22 -12 L-10 -12 L-14 -36 Z", shadow(0.18 * k)));
      pen(g, "M-34 -9 L-12 -14 L58 -26", dim("#A87F58"), 4.4, x, y, 1.3); c(E(-34, -9, 10), dim("#3B4A55")); c(E(-34, -9, 6), dim("#C9CED2")); pen(g, "M-39 -9 H-29 M-34 -14 V-4", dim("#6F7A82"), 1.6, x, y, 1.3); if (P.snowy) c("M-34 -40 Q-10 -46 30 -40 L31 -36 L-35 -36 Z", css(P.cap));
    }
    function picnic(g, x, y) {
      const X = (u, w) => lerp(lerp(-46, 58, u), lerp(-72, 76, u), w), Y = w => lerp(-23, 3, w), quad = (a, b, p, q) => `M${X(a, p).toFixed(1)} ${Y(p).toFixed(1)} L${X(b, p).toFixed(1)} ${Y(p).toFixed(1)} L${X(b, q).toFixed(1)} ${Y(q).toFixed(1)} L${X(a, q).toFixed(1)} ${Y(q).toFixed(1)} Z`;
      cut(g, quad(-0.01, 1.01, 0, 1), dim("#FBFAF5"), x, y); for (let i = 0; i < 4; i++) cut(g, quad(i / 4 + 0.03, i / 4 + 0.15, 0, 1), dim("#D9695F"), x, y); for (const w of [0.12, 0.62]) cut(g, quad(0, 1, w, w + 0.22), css(mix(hex("#D9695F"), P.shadow, 0.35 * P.night), 0.55), x, y);
      const bx = x + 26, by = y - 8, c = (d, f) => cut(g, d, f, bx, by, 1.15); c("M-22 -20 L22 -20 L18 2 L-18 2 Z", dim("#C99A5E")); pen(g, "M-20 -13 H20 M-19 -6 H19 M-10 -20 L-8 2 M2 -20 V2 M12 -20 L10 2", shadow(0.2), 1.5, bx, by, 1.15); pen(g, "M-17 -24 Q0 -52 17 -24", dim("#B4844A"), 3.6, bx, by, 1.15); c("M-20 -22 Q-8 -33 8 -30 Q18 -29 20 -22 Z", dim("#FBFAF5")); c("M-25 -24 L25 -24 L24 -18 L-24 -18 Z", dim("#B4844A")); sides((sd, q) => c(`M${sd * 22} -20 L${sd * 18} 2 L${sd * 6} 2 L${sd * 8} -20 Z`, shadow(0.16 * q)));
      cut(g, "M-9 0 L-10 -13 L4 -13 L3 0 Z", dim("#4FA3A0"), x - 24, y - 7); cut(g, E(-3, -13, 7, 2.2), dim("#7A5E45"), x - 24, y - 7); cut(g, E(0, 0, 13, 4.6), dim("#F4ECDB"), x - 48, y - 5); for (const [a, b] of [[-5, -3], [4, -4], [0, -8]]) cut(g, E(a, b, 4.4), dim("#D9493F"), x - 48, y - 5);
    }
    const PINK = ["#EFA6BA", "#F5C1CD", "#FADBE1"];
    function blossom(g, x, y, z) {
      const c = (d, f) => cut(g, d, f, x, y, z); fall(g, x, y + 3, 78 * z, 44);
      c("M-13 6 Q-6 -30 -9 -62 Q-14 -86 -40 -104 L-34 -112 Q-10 -98 -2 -84 Q2 -110 -2 -136 L8 -136 Q10 -108 10 -86 Q22 -104 46 -114 L50 -106 Q26 -92 14 -66 Q8 -34 15 6 Z", css(P.trunk)); sides((sd, q) => c(sd > 0 ? "M15 6 Q8 -34 14 -66 L5 -66 Q2 -30 5 6 Z" : "M-13 6 Q-6 -30 -9 -62 L-1 -62 Q0 -30 -3 6 Z", shadow(0.2 * q)));
      const puffs = [[-58, -118, 32, 0], [56, -122, 33, 0], [-30, -152, 36, 0], [32, -156, 37, 0], [0, -118, 38, 0], [-46, -136, 28, 1], [44, -142, 30, 1], [0, -178, 32, 1], [-14, -140, 30, 1], [22, -126, 26, 1], [-28, -168, 20, 2], [22, -178, 20, 2], [-56, -132, 15, 2], [58, -140, 16, 2], [4, -146, 17, 2]];
      for (const [a, b, r, k] of puffs) { c(E(a, b, r), dim(PINK[k], 0.42)); if (k < 2) ball(g, a, b, r, x, y, z, 0.13); }
      const r = rng(33); for (let i = 0; i < 34; i++) { const [a, b, q] = puffs[i % 10], u = r() * TAU, w = Math.sqrt(r()) * q * 0.84; cut(g, E(0, 0, 2.6 + r() * 1.4), dim(i % 3 ? "#FFF1F3" : "#E2839F", 0.4), Math.round(x + (a + Math.cos(u) * w) * z), Math.round(y + (b + Math.sin(u) * w) * z), 1, 1); }
      if (P.snowy) c("M-78 -140 Q-70 -172 -36 -184 Q-20 -212 4 -211 Q28 -210 40 -190 Q76 -180 84 -146 Q68 -160 52 -152 Q40 -178 18 -176 Q-6 -190 -22 -172 Q-44 -172 -54 -150 Q-68 -154 -78 -140 Z", css(P.cap));
    }
    function daisy(g, x, y, z) { cut(g, [0, 1, 2, 3, 4, 5].map(i => E(Math.cos(i * TAU / 6) * 4.2, Math.sin(i * TAU / 6) * 3.1, 2.7, 2.1)).join(" "), dim("#FBFAF5", 0.5), x, y, z, 0.6); cut(g, E(0, 0, 2.2, 1.8), dim("#F2C94C", 0.5), x, y, z, 0.6); }
    function paintNear(g, v) {
      cut(g, land(backY, v), css(P.back)); cut(g, strip(backY, -1, 4, v), css(P.snowy ? P.cap : mix(P.back, P.light, 0.3))); drifts(g, [[-640, 736, 120], [-60, 722, 110], [280, 742, 90], [780, 742, 110]]);
      const r = rng(63); for (let i = 0; i < 4; i++) dry(g, -700 + i * 430 + r() * 60, 722 + r() * 14, 150 + r() * 130, 11, 0.02, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.14 : 0.05), 740 + i);
      path(g, backY, v, P.path); fence(g, 580, v.r + 40, x => backY(x) + 6); fence(g, v.l - 20, -590, x => backY(x) + 8);
      blossom(g, 890, 722, 0.8); roundTree(g, -770, 730, 1.55); blossom(g, TREE.x, TREE.y, 1.14); barrow(g, -248, 742); picnic(g, -54, 746);
      cut(g, land(nearY, v), css(P.near)); drifts(g, [[-600, 806, 170], [-120, 796, 120], [360, 800, 150], [640, 850, 180], [-700, 876, 150]]); path(g, nearY, v, mix(P.path, P.light, 0.16));
      const q = rng(97); strokes(g, v, q, 786, 760);
      const text = v.ox - v.half + 380, onPath = (x, y) => WALK.some(p => Math.abs(p[1] - y) < 16 && Math.abs(p[0] - x) < p[2] / 2 + 12);
      for (let i = 0; i < 64; i++) { const x = Math.round(lerp(v.l, v.r, q())), low = i % 3, y = Math.round(low ? 772 + q() * 120 : 716 + q() * 28); if (onPath(x, y) || low && x < text || !low && (Math.abs(x + 150) < 190 || Math.abs(x - 200) < 130 || x > 300 && x < 620)) continue; daisy(g, x, y, low ? 1 + (y - 772) / 200 : 0.8); }
      for (let i = 0; i < 40; i++) { const x = Math.round(TREE.x + (q() - 0.5) * 250), y = Math.round(724 + q() * 42); cut(g, E(0, 0, 3.4, 1.8), dim(PINK[i % 2], 0.4), x, y, 1, 0.5); }
    }

    // ---------- what moves ----------
    // The engine only tells the time, so what keeps its own state steps on from the last time it was drawn.
    function clock() { let last = 0; return (t, step) => { let dt = clamp(t - last, 0, 30); last = t; while (dt > 0) { step(Math.min(dt, 0.05)); dt -= 0.05; } }; }
    const SAIL = { cloth: sprite("M3 -30 L31 -30 L29 -152 L3 -152 Z", 1, 2), lead: sprite("M-3 -34 L-9 -40 L-8 -146 L-3 -150 Z", 1, 1.5), stock: sprite(R(-3.4, -158, 6.8, 158, 2), 1, 1.5), bars: sprite("M3 -30 H31 L29 -152 H3 M3 -50 H30.6 M3 -70 H30.4 M3 -91 H30 M3 -111 H29.7 M3 -132 H29.4 M16.5 -30 L16 -152", 1, 1.5), hub: sprite(E(0, 0, 11), 1, 2), pin: sprite(E(0, 0, 5), 1, 1) };
    let turn = 0.4, pace = 0; const milltime = clock();
    // Seen from the front these mills turn anticlockwise, the cloth trailing behind the wooden stock. The heavy sails take a while to answer the wind.
    function spin(t, v) { milltime(t, dt => { const goal = Math.min(1.7, 0.3 + 0.045 * (v.wind || 0)) * (1 + 0.14 * Math.sin(t * 0.23)); pace = pace ? ease(pace, goal, 0.4, dt) : goal; turn = (turn + pace * dt) % (TAU * 10); }); }
    function sails(g) {
      const cloth = dim("#FBF6E9"), wood = dim("#8A6B50"), dark = dim("#6E533E"); g.save(); g.translate(MILL.x, MILL.y - 206); g.rotate(-turn); g.lineCap = "round";
      for (let i = 0; i < 4; i++) { fill(g, SAIL.cloth, cloth); fill(g, SAIL.lead, wood); g.strokeStyle = wood; g.lineWidth = 2; g.stroke(SAIL.bars); fill(g, SAIL.stock, dark); g.rotate(TAU / 4); }
      fill(g, SAIL.hub, dark); fill(g, SAIL.pin, dim("#C9A06A")); g.restore();
    }
    function tinySails(g) {
      g.save(); g.translate(TINY.x, TINY.y - 39); g.rotate(-turn * 1.3 - 0.5); g.fillStyle = css(mix(P.wall, P.light, 0.3)); g.strokeStyle = css(mix(P.trunk, P.farA, 0.3)); g.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) { g.fillRect(0.5, -26, 5.4, 21); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -27); g.stroke(); g.rotate(TAU / 4); } g.restore();
    }

    // Sheep. The body is the same from both sides, so turning round is a real turn: legs and head swing past the front.
    const SHEEP = {
      wool: sprite(`${E(-15, -28, 12)} ${E(15, -28, 12)} ${E(0, -32, 14)} ${E(-9, -21, 14, 10.5)} ${E(9, -21, 14, 10.5)}`, 1, 1.5), under: sprite("M-23 -21 Q0 -14 23 -21 Q17 -10 0 -10.5 Q-17 -10 -23 -21 Z", 1, 1.5),
      face: sprite("M-4 -6 Q3 -10 11 -7 Q20 -3 20 1.6 Q19 6.4 12 6 Q2 6 -4 4 Z", 1, 1.5), ear: sprite("M0 -4 Q-9 -8 -13 -2 Q-7 2 0 0 Z", 1, 1), tuft: sprite(`${E(-3, -7, 6, 5)} ${E(3, -9, 5, 4)}`, 1, 1), front: sprite("M-7 -7 Q0 -11 7 -7 Q8.6 3 4.6 9.6 Q0 13 -4.6 9.6 Q-8.6 3 -7 -7 Z", 1, 1.5)
    };
    const bed = () => P.night > 0.6;
    const flock = [[-610, 680, 0.86, 24], [-152, 692, 1.02, 24], [-374, 672, 0.84, 14], [6, 692, 0.92, 24], [-84, 697, 0.6, 20]].map(([x, y, z, room], i) => { const dir = i % 2 ? 1 : -1; return { x, y, z, room, home: x, dir, yaw: dir > 0 ? 0 : Math.PI, act: i % 3 ? "graze" : "look", left: 1.5 + i * 1.3, went: i * 7, v: 0, head: i % 3 ? 1 : 0, lie: bed() ? 1 : 0, lamb: z < 0.7 }; }), flocktime = clock();
    function herd(dt) {
      for (const s of flock) {
        if ((s.left -= dt) <= 0) {
          s.act = s.act === "walk" ? (Math.random() < 0.75 ? "graze" : "look") : s.act === "look" ? "graze" : Math.random() < 0.6 ? "walk" : "look"; s.left = s.act === "graze" ? rand(5, 11) : s.act === "walk" ? rand(2, 4) : rand(1.8, 3.6);
          if (s.act === "walk" && !bed()) { if (Math.abs(s.x - s.home) > s.room * 0.5) s.dir = s.x > s.home ? -1 : 1; else if (Math.random() < 0.3) s.dir = -s.dir; }
        }
        const off = (s.dir > 0 ? 0 : Math.PI) - s.yaw, swing = clamp(off, -2.2 * dt, 2.2 * dt), turning = Math.abs(off) > 0.03;
        s.yaw += swing; s.lie = ease(s.lie, bed() && !turning ? 1 : 0, 1.4, dt); s.v = ease(s.v, s.act === "walk" && !bed() && !turning ? 10 * s.z : 0, 4, dt);
        s.x += s.dir * s.v * dt; s.went += s.v * dt / s.z + Math.abs(swing) * 9; s.step = ease(s.step || 0, turning || s.v > 1 ? 1 : 0, 6, dt); s.head = ease(s.head, turning ? 0 : s.act === "graze" ? 1 : s.act === "walk" ? 0.35 : 0, 2.6, dt);
      }
    }
    // Each hoof stays put on the grass for two thirds of a stride and swings forward for the rest.
    const STRIDE = 20, DUTY = 0.68;
    function sheep(g, s, t) {
      const wool = dim(s.lamb ? "#FFFDF6" : "#F6EFE0"), dark = dim("#6B5650"), near = dim("#5A4742"), c = Math.cos(s.yaw), n = Math.sin(s.yaw), awake = 1 - s.lie, drop = 11 * s.lie, wide = Math.hypot(c, n * 0.62);
      g.save(); g.translate(s.x, s.y); dot(g, 0, 1, 27 * s.z * wide, 4 * s.z, shadow(0.16)); g.scale(s.z, s.z * (1 + 0.012 * Math.sin(t * 1.5 + s.home))); g.lineCap = "round";
      if (awake > 0.08) {
        g.lineWidth = 5; const legs = [[-15, -4.5, 0], [12, -4.5, 0.25], [-15, 4.5, 0.5], [12, 4.5, 0.75]].map(([along, across, at]) => {
          const p = (s.went / STRIDE + at) % 1, a = STRIDE * DUTY / 2, u = (p - DUTY) / (1 - DUTY), reach = p < DUTY ? lerp(a, -a, p / DUTY) : lerp(-a, a, u * u * (3 - 2 * u)), up = p < DUTY ? 0 : 5 * Math.sin(Math.PI * u) * s.step;
          const far = along * n + across * c; return { hip: along * c - across * n, foot: (along + reach) * c - across * n, far, y: -2 - up + (far + reach * n) * 0.12 };
        }).sort((a, b) => a.far - b.far);
        legs.forEach((q, i) => { g.strokeStyle = i < 2 ? near : dark; g.beginPath(); g.moveTo(q.hip, -18 + drop); g.lineTo(lerp(q.hip, q.foot, awake), q.y); g.stroke(); });
      }
      g.translate(0, drop); dot(g, -27 * c, -26, 5, 6, wool); const h = lerp(s.head, 0.72, s.lie), jx = lerp(21, 25, h), jy = lerp(-35, -20, h) + n * 5, chew = s.act === "graze" ? Math.sin(t * 5 + s.home) * 0.05 * s.head * awake : 0;
      g.strokeStyle = wool; g.lineWidth = 15; g.beginPath(); g.moveTo(11 * c, -29); g.lineTo((jx - 3) * c, jy + 1); g.stroke(); g.save(); g.scale(wide, 1); fill(g, SHEEP.wool, wool); fill(g, SHEEP.under, shadow(0.13)); g.restore();
      const shut = s.lie > 0.6 || (t + 900 + s.home) % 4.3 < 0.13, eye = (x, y, r) => { if (shut) { g.strokeStyle = "#2F2A30"; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - 0.5, 2.2, 0.3, Math.PI - 0.3); g.stroke(); } else { dot(g, x, y, r, 2.3, "#FBFAF5"); dot(g, x + 0.4 * c, y + 0.2, r * 0.58, 1.4, "#2F2A30"); } };
      g.translate(jx * c, jy); if (Math.abs(c) > 0.5) {
        g.scale(Math.sign(c) * lerp(0.62, 1, (Math.abs(c) - 0.5) * 2), 1); g.rotate(lerp(0.12, 1.18, h) + chew); fill(g, SHEEP.face, dark); fill(g, SHEEP.ear, near); fill(g, SHEEP.tuft, wool); eye(9, -2.6, 2.3);
      } else { g.translate(c * 5, 1); for (const sd of [-1, 1]) { g.save(); g.scale(-sd, 1); g.translate(-5, -3); fill(g, SHEEP.ear, near); g.restore(); } fill(g, SHEEP.front, dark); fill(g, SHEEP.tuft, wool); for (const e of [-4, 4]) eye(e + c * 3, -1, 2); }
      g.restore();
    }
    const ZED = sprite("M-3 -4 H3 L-3 4 H3", 1, 0.8);
    function animals(g, t) {
      flocktime(t, herd); for (const s of [...flock].sort((a, b) => a.y - b.y)) sheep(g, s, t);
      const s = flock[1]; if (s.lie > 0.95) for (let i = 0; i < 2; i++) { const q = (t * 0.16 + i / 2) % 1; g.save(); g.translate(s.x + s.dir * 34 + q * 16, s.y - 30 - q * 34); g.scale(0.7 + q * 0.7, 0.7 + q * 0.7); g.strokeStyle = css(P.light, 0.75 * Math.sin(Math.PI * q)); g.lineWidth = 1.9; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(ZED); g.restore(); }
    }
    // Petals leave the crown one at a time, sink at a steady pace rocking from side to side, and lie still for a moment before they fade.
    const PETAL = sprite("M-5 0 Q-2 -4.4 5 -1 Q3 3.6 -5 0 Z", 1, 0.8);
    function petals(g, t) {
      for (let i = 0; i < 9; i++) {
        const round = t / (9 + i % 4) + i * 0.37, n = Math.floor(round), q = round - n, r = rng(n * 53 + i * 7), x0 = TREE.x - 92 + r() * 184, y0 = 556 + r() * 40, down = Math.min(1, q / 0.76), loose = 1 - smooth(0.82, 1, down), rock = t * 2.1 + i;
        g.save(); g.globalAlpha = Math.min(1, q * 10) * Math.min(1, (1 - q) * 9); g.translate(x0 + down * (16 + 50 * pace) + Math.sin(rock) * 13 * loose, lerp(y0, 728 + r() * 30, down) - Math.abs(Math.cos(rock)) * 5 * loose); g.rotate(0.1 + Math.cos(rock) * 0.6 * loose); fill(g, PETAL, dim(PINK[i % 2], 0.4)); g.restore();
      }
    }
    const BIG = [[-92, 78, -14, 0], [-58, 118, -8, 1], [-26, 88, -3, 2], [8, 134, 4, 4], [40, 98, 9, 3], [70, 122, 15, 1], [98, 80, 20, 2]], CUP = [sprite(HEAD, 2.5, 2), sprite(HEART, 2.5, 2)];
    function front(g, t, v) {
      petals(g, t); if (v.half < 640) return; const bx = v.ox + v.half - 176, by = 916; g.lineCap = "round";
      BIG.forEach(([a, h, lean, k], i) => {
        const sway = Math.sin(t * 0.8 + i * 0.9) * 4, x = bx + a + lean + sway, y = by - h; g.strokeStyle = css(mix(P.grass, P.leaf2, 0.35)); g.lineWidth = 5; g.beginPath(); g.moveTo(bx + a, by); g.quadraticCurveTo(bx + a, by - h * 0.6, x, y); g.stroke();
        g.fillStyle = css(mix(P.grass, P.leaf1, i % 2 ? 0.2 : 0.55)); for (const sd of i % 2 ? [1] : [-1, 1]) { const tip = h * (0.5 + 0.1 * (i % 3)); g.beginPath(); g.moveTo(bx + a - 2, by); g.quadraticCurveTo(bx + a + sd * 26, by - tip * 0.5, bx + a + sd * (17 + sway * 0.4), by - tip - 10); g.quadraticCurveTo(bx + a + sd * 5, by - tip * 0.55, bx + a + 3 * sd, by); g.closePath(); g.fill(); }
        g.save(); g.translate(x, y + 2); g.rotate((lean + sway) * 0.012); fill(g, CUP[0], dim(TULIPS[k], 0.42)); fill(g, CUP[1], css(mix(mix(hex(TULIPS[k]), P.light, 0.26), P.shadow, 0.4 * P.night))); g.restore();
      });
    }

    // ---------- the cat's flower crown ----------
    const PETALS = sprite([0, 1, 2, 3, 4].map(i => E(Math.cos(i * TAU / 5 - 1.57) * 3.1, Math.sin(i * TAU / 5 - 1.57) * 3.1, 2.5)).join(" "), 1, 0.6), LEAF = sprite("M0 0 Q-5 -5 -10 -2 Q-6 3 0 0 Z", 1, 0.6), CROWN = [[-15, -7.4, "#F2C94C"], [-8.6, -12, "#EFA0B8"], [0, -14, "#FBFAF5"], [8.6, -12, "#D9695F"], [15, -7.4, "#F2C94C"]];
    function hat(g) {
      g.strokeStyle = dim("#6FA35A"); g.lineWidth = 3; g.beginPath(); g.moveTo(-17, -5); g.quadraticCurveTo(0, -22, 17, -5); g.stroke(); for (const [x, y, a] of [[-11, -10, 0.5], [-3, -13.6, 0.1], [12, -11, 2.4], [5, -13.6, 2.9]]) { g.save(); g.translate(x, y); g.rotate(a); fill(g, LEAF, dim("#6FA35A")); g.restore(); }
      CROWN.forEach(([x, y, c], i) => { g.save(); g.translate(x, y); g.rotate(i * 0.7); fill(g, PETALS, dim(c)); dot(g, 0, 0, 1.9, 1.9, dim(i === 2 || i === 1 ? "#F2C94C" : "#FBF3E0")); g.restore(); });
    }

    // ---------- passers-by ----------
    const HARE = {
      body: sprite("M-20 2 C-24 -12 -12 -20 2 -18 C16 -17 27 -12 28 -2 C28 7 16 10 4 10 C-8 11 -18 11 -20 2 Z", 1, 2), thigh: sprite(E(-7, 1, 12, 11), 1, 2), chest: sprite("M12 -2 Q24 -8 28 -1 Q27 7 14 9 Q8 4 12 -2 Z", 1, 1.5), head: sprite("M-10 1 C-12 -10 -3 -14 5 -12 C13 -10 18 -4 17 1 C16 6 8 8 1 8 C-6 8 -10 6 -10 1 Z", 1, 1.5), cheek: sprite("M5 1 Q12 -3 17 1 Q15 7 7 7 Q2 5 5 1 Z", 1, 1),
      ear: sprite("M-3 0 C-7 -12 -5 -26 1 -30 C6 -25 6 -11 3 0 Z", 1, 1.5), inner: sprite("M-1.4 -4 C-3 -13 -2 -21 0.8 -24 C3 -20 3 -11 1.6 -4 Z", 1, 1)
    };
    const HOP = 0.42, JUMP = 26, BOUND = 100;
    // A hop is a throw: up and down along a parabola at a steady pace, feet off the ground, then a rest with the feet planted. It even turns round in the air.
    function rabbit(stage) {
      let x, dir, act, time, air, up, squash, from, far, rest, down; const stop = stage.place.cat.x - 176, edge = () => stage.view.ox - stage.view.half, Y = stage.place.cat.y + 35;
      const plan = [["hop"], ["sniff", 1.7], ["sit", 4.6], ["sniff", 1.1], ["turn"], ["leave"]], jumps = k => k === "hop" || k === "turn" || k === "leave";
      return passing("ground", () => { x = edge() - 40; dir = 1; act = time = up = squash = air = 0; down = false; }, dt => {
        const [kind, arg] = plan[act]; time += dt; squash = ease(squash, 0, 9, dt); up = ease(up, kind === "sit" ? 1 : 0, kind === "sit" ? 5 : 8, dt);
        if (!jumps(kind)) { if (time > arg) { act++; time = 0; } return false; }
        if (air === 0) { const left = stop - x; from = x; far = kind === "turn" ? 0 : kind === "leave" || left > 320 ? BOUND : left / Math.max(1, Math.ceil(left / 62)); rest = far === BOUND ? 0.05 : 0.2; }
        air += dt; if (air < HOP) x = from + dir * far * air / HOP; else {
          if (!down) { down = true; squash = 1; x = from + dir * far; if (kind === "turn") dir = -1; }
          if (air > HOP + rest) { air = 0; down = false; if (kind === "turn" || kind === "hop" && x >= stop - 1) { act++; time = 0; } }
        }
        return kind === "leave" && x < edge() - 60;
      }, (g, t) => {
        const kind = plan[act][0], fur = dim("#B98F6B"), dark = dim("#9A7353"), cream = dim("#FBF3E0"), flying = jumps(kind) && air > 0 && !down, q = flying ? air / HOP : 1, high = flying ? 4 * JUMP * q * (1 - q) : 0, tilt = flying ? (q - 0.5) * 0.9 : 0, sq = 1 - 0.16 * squash, sniff = Math.sin(t * 13) * 0.6, yaw = flying && kind === "turn" ? Math.cos(Math.PI * q) : 1;
        dot(g, x, Y + 1, 25 - high * 0.35, 4.4 - high * 0.06, shadow(0.17)); g.translate(x, Y - high); g.scale(dir * (yaw < 0 ? -1 : 1) * Math.max(0.42, Math.abs(yaw)) * 1.12 / Math.sqrt(sq), 1.12 * sq); g.lineCap = "round";
        const reach = flying ? Math.sin(Math.PI * Math.min(1, q * 1.15)) : 0; g.strokeStyle = dark; g.lineWidth = 6.4; g.beginPath(); g.moveTo(-10, -8); g.lineTo(-10 - reach * 16, -3 + reach * 2); g.lineTo(lerp(3, -26, reach), -3 + reach * 5); g.stroke();
        g.save(); g.translate(-8, -13); g.rotate(tilt - up * 0.98); g.strokeStyle = up > 0.5 ? dark : fur; g.lineWidth = 5; const paw = up > 0.5 ? null : [lerp(20 + reach * 12, 18, up * 2), lerp(11 - reach * 5, 12, up * 2)]; if (paw) { g.beginPath(); g.moveTo(19, 5); g.lineTo(...paw); g.stroke(); }
        dot(g, -20, -3, 6.4, 6, cream); fill(g, HARE.body, fur); fill(g, HARE.chest, cream); fill(g, HARE.thigh, dim("#AB8260")); if (!paw) { g.beginPath(); g.moveTo(17, 6); g.lineTo(14, 13); g.stroke(); }
        g.translate(27, -11); g.rotate(-tilt * 0.6 + up * 0.94 + (kind === "sniff" ? 0.42 * smooth(0, 0.3, time) * (1 - smooth(plan[act][1] - 0.3, plan[act][1], time)) + sniff * 0.04 : 0)); const twitch = kind === "sit" && time % 1.7 < 0.28 ? Math.sin(time * 34) * 0.16 : 0, back = -0.42 - (flying ? 0.75 * Math.sin(Math.PI * q) : 0) + up * 0.34;
        for (const [e, c] of [[-0.16, dark], [0.12, fur]]) { g.save(); g.translate(e > 0 ? -1 : -4, -9); g.rotate(back + e + (e > 0 ? twitch : -twitch * 0.5)); fill(g, HARE.ear, c); if (e > 0) fill(g, HARE.inner, dim("#EBB1A6")); g.restore(); }
        fill(g, HARE.head, fur); fill(g, HARE.cheek, cream); dot(g, 17, -1 + sniff * 0.5, 2, 1.7, dim("#E09A92")); const blink = t % 3.1 < 0.12; dot(g, 6, -4, 2.3, blink ? 0.5 : 2.8, "#2F2A30"); if (!blink) dot(g, 6.8, -5, 0.8, 0.8, "#FBFAF5"); g.restore();
      });
    }

    const WING = { top: sprite("M0 0 C2 -11 13 -15 15 -8 C16 -2 8 1 0 0 Z", 1, 1), low: sprite("M0 0 C7 0 12 4 9 9 C6 13 1 8 0 0 Z", 1, 1) }, COATS = [["#F2C94C", "#FBE8A6"], ["#8FC4E0", "#CBE6F0"], ["#EE8F7E", "#F8CDBE"], ["#FBFAF5", "#F6DDE4"]];
    // Butterflies steer from place to place and bob with every wing beat. The first one takes a rest on the cat's crown.
    function butterflies(stage) {
      const cat = stage.place.cat; let list, age; const perch = t => ({ x: cat.x + 1, y: cat.y - 64 * (1 + 0.025 * Math.sin(t * 2.1)) }), left = () => stage.view.ox - stage.view.half, right = () => stage.view.ox + stage.view.half;
      return passing("ground", () => { age = 0; list = COATS.map((c, i) => ({ c, x: left() - 20 - i * 34, y: 600 + (i * 37) % 70, vx: 150, vy: 0, ph: i * 1.7, beat: 1, goal: [-190 + i * 46, 640 + i * 14], wait: 9, sat: 0, z: 1.15 - i * 0.09 })); }, (dt, t) => {
        age += dt; const bye = age > 23;
        list.forEach((b, i) => {
          const p = perch(t), land = i === 0 && age > 4 && age < 17; if (land && (b.sat || Math.hypot(p.x - b.x, p.y - b.y) < 5)) { b.sat = 1; b.x = ease(b.x, p.x, 14, dt); b.y = ease(b.y, p.y, 14, dt); b.vx = b.vy = 0; b.beat = ease(b.beat, 0, 4, dt); b.ph += dt * lerp(2.2, 22, b.beat); return; }
          b.sat = 0; b.beat = ease(b.beat, 1, 8, dt); b.wait -= dt; if (land) b.goal = [p.x, p.y]; else if (bye) b.goal = [right() + 260, 420 + i * 60]; else if (b.wait <= 0 || Math.hypot(b.goal[0] - b.x, b.goal[1] - b.y) < 24) { b.goal = [Math.max(left() + 80, rand(-250, 290)), rand(570, 728)]; b.wait = rand(1.4, 3); }
          const dx = b.goal[0] - b.x, dy = b.goal[1] - b.y, d = Math.hypot(dx, dy) || 1, v = Math.min(bye ? 150 : Math.abs(dx) > 260 ? 165 : 78, d * 2.2); b.vx = ease(b.vx, dx / d * v, 2.6, dt); b.vy = ease(b.vy, dy / d * v, 2.6, dt); b.x += b.vx * dt; b.y += b.vy * dt; b.ph += dt * 22;
        });
        return bye && list.every(b => b.x > right() + 40);
      }, g => {
        for (const b of list) {
          const open = lerp(0.58 + 0.42 * Math.sin(b.ph), 0.5 + 0.5 * Math.sin(b.ph), b.beat); g.save(); g.translate(b.x, b.y + Math.sin(b.ph) * 2.6 * b.beat); g.rotate(clamp(b.vx * 0.004, -0.4, 0.4)); g.scale(b.z, b.z);
          for (const sd of [-1, 1]) { g.save(); g.scale(sd * (0.14 + 0.86 * open), 1); fill(g, WING.low, dim(b.c[1], 0.3)); fill(g, WING.top, dim(b.c[0], 0.3)); dot(g, 10, -8, 1.8, 1.8, dim(b.c[1], 0.3)); g.restore(); }
          g.strokeStyle = "#4A3B3A"; g.lineCap = "round"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -5); g.lineTo(0, 6); g.stroke(); g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -5); g.lineTo(-3.4, -11); g.moveTo(0, -5); g.lineTo(3.4, -11); g.stroke(); g.restore();
        }
      });
    }

    return {
      van: VAN, cat: { x: 108, y: 731 }, kite: { x: -304, y: 690 }, water: null, guests: { rabbit, butterflies }, hat,
      // What the visitor from far away stops above: the tree on the open hillside, or in a narrow window the one by the van.
      lure(v) { const open = -222 - v.ox > 110 - v.half, x = open ? -222 : 268, foot = open ? farB(x) + 12 : meadowY(x) + 6; return { x, foot, top: foot - (open ? 72 : 79) }; },
      tall: v => [{ l: -636, r: -304, t: 276 }, { l: 590, r: 795, t: 484 }, { l: 430, r: 590, t: 462 }, { l: 200, r: 560, t: 560 }, { l: v.l, r: -690, t: 560 }],
      layers: [
        { name: "far", top: 390, bottom: 720, paint: paintFar }, { name: "middle", top: 390, bottom: 790, paint: paintMiddle }, { name: "near", top: 460, bottom: 912, paint: paintNear }
      ],
      after: {
        far(g, t, v) { spin(t, v); tinySails(g); },
        middle(g, t) { smoke(g, 531, meadowY(510) - 80, t + 2, 6, 0.75); sails(g); animals(g, t); },
      },
      camp(g, t) { lights(g, t, [546, 606], [648, 612]); fire(g, t, 196, 732); },
      grass: nearY, front
    };
  }
};
