// The riverside: a watermill on a slow green river that comes down from under an old stone bridge.
(window.Places = window.Places || {}).river = {
  season: "summer",
  colors: {
    sky2: "- - #CDEBEA - -", sky3: "- - #EEF5DA #F3E8C2 -",
    sea: "#2C4176 #A3C3C0 #6DB5AE #8FB79C #6D7AA6", hillA: "#3B4379 #BECBC3 #B2D6B8 #C3CDA6 #8A8DB0", hillB: "#343E70 #A3BBA6 #8FC296 #A8BB85 #7480A2",
    leaf1: "#28365F #789B80 #5B9D68 #7F9D59 #51657F", leaf2: "#304269 #90AF8D #78B26D #98AE64 #63788B", leaf3: "#3A4F75 #ABC49A #9DCB78 #B7C172 #7E8F98",
    back: "#435480 #B3C89D #9ACA76 #B3BF6E #98A4B3", near: "#50618E #CADAB2 #B9DE90 #CBD188 #C2C9CE", grass: "#33456F #7FA274 #66A154 #8B9C4C #64748C",
    stone: "#5B5C89 #D5CCC8 #D3CDC0 #DACBB3 #A8A1B8", willow: "#3B5078 #A2BC8A #8ABC60 #A6B65A #738791"
  },
  guests: {
    dawn: ["otter", "birds", "fox", "frog"], day: ["frog", "otter", "kite", "birds", "plane"], afternoon: ["frog", "otter", "kite", "birds"],
    evening: ["otter", "frog", "lanterns", "fox"], night: ["frog", "owl", "lanterns", "fox"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, hex, mix, css, rng, shape, sprite, cut, pen, dry, curve, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, fall } = Palette;
    const { WHITE, land, strip, drifts, pine, cottage, duck, glitter, ripples, fire, lights, smoke, fill, dot, mirrored, passing, strokes, breeze, reflection, timeline } = Props;
    // The river comes from under the bridge, far off, and past the mill towards us, to the left.
    // The ground is flat: at height y on the screen a thing is size(y) as big as at 112 below eye level.
    const HORIZON = 520, size = y => (y - HORIZON) / 112;
    const VAN = { x: 440, y: 716, z: 1.75 }, BRIDGE = { x: 150, y: 553, z: 0.55 }, DEPTH = 166;

    // Where the water meets the mill's bank, and where that bank's grass begins behind it.
    const bankY = x => BRIDGE.y + 90 * Math.pow(clamp((60 - x) / 1010, 0, 1.4), 0.8) + 2 * Math.sin(x / 47) * smooth(40, -200, x), bankTop = x => bankY(x) - 8 - 34 * size(bankY(x));
    // Our bank: along the bottom, then up beside the water to the bridge.
    const backY = x => lerp(712, 551, smooth(-60, 262, x)) + (4 * Math.sin((x + 300) / 130) + 2 * Math.sin(x / 51)) * smooth(230, -60, x) - 8 * smooth(300, 900, x);
    const nearY = x => 753 + 8 * Math.sin((x - 60) / 270) + 3 * Math.sin(x / 101);
    const MILL = { x: -450, y: bankY(-450), z: 1.75 };
    // The ground between two height lines.
    const between = (f, q, l, r) => { const up = [], down = []; for (let x = l; x <= r; x += 20) { up.push(`${x} ${f(x).toFixed(1)}`); down.unshift(`${x} ${q(x).toFixed(1)}`); } return `M${up.join(" L")} L${down.join(" L")} Z`; };

    // ---------- far: wooded hills ----------
    // A line of round treetops along a height line, filled down past the river.
    function treetops(f, step, v, seed) {
      const r = rng(seed); let x = v.l - 40, d = `M${x} 640 L${x} ${f(x).toFixed(1)}`;
      while (x < v.r + 40) { const w = step * (0.7 + r() * 0.6), y1 = f(x + w), up = w * (0.34 + r() * 0.16); d += ` C${(x + w * 0.04).toFixed(1)} ${(f(x) - up).toFixed(1)} ${(x + w * 0.96).toFixed(1)} ${(y1 - up).toFixed(1)} ${(x + w).toFixed(1)} ${y1.toFixed(1)}`; x += w; }
      return d + ` L${x.toFixed(1)} 640 Z`;
    }
    const ridgeA = x => 424 - 104 * smooth(80, -640, x) - 72 * smooth(260, 900, x) + 9 * Math.sin(x / 66);
    const ridgeB = x => 478 - 84 * smooth(40, -760, x) - 56 * smooth(330, 860, x) + 7 * Math.sin(x / 51 + 1);
    function hills(g, v) {
      const layer = (f, step, col, seed) => {
        cut(g, treetops(f, step, v, seed), css(col)); cut(g, treetops(x => f(x) + 26, step * 1.1, v, seed + 1), shadow(0.05)); cut(g, treetops(x => f(x) + 58, step * 1.2, v, seed + 2), shadow(0.05));
        const r = rng(seed + 3); for (let i = 0; i < 16; i++) { const x = lerp(v.l, v.r, (i + r()) / 16), w = step * (0.3 + r() * 0.16), y = f(x) + 18 + r() * 50; cut(g, `M${-w} 4 Q${-w * 0.8} ${-w * 0.66} 0 ${-w * 0.68} Q${w * 0.8} ${-w * 0.66} ${w} 4 Q0 ${-w * 0.3} ${-w} 4 Z`, css(mix(col, P.light, 0.3), 0.5), x, y); }
      };
      layer(ridgeA, 58, P.hillA, 301); layer(ridgeB, 72, P.hillB, 311);
    }

    // ---------- middle: the mill's bank and the bridge ----------
    function tree(g, x, y, w, h, col, seed) {
      const r = rng(seed), puffs = [[0, 0.62, 0.42], [-0.3, 0.4, 0.34], [0.3, 0.42, 0.35], [-0.14, 0.2, 0.32], [0.18, 0.2, 0.3]].map(([a, b, q]) => [(a + (r() - 0.5) * 0.08) * w, -(b + (r() - 0.5) * 0.06) * h, q * w * (0.92 + r() * 0.16), q * h * 0.86]);
      for (const [a, b, p, q] of puffs) cut(g, E(a, b + h * 0.05, p, q), css(mix(col, P.shadow, 0.14)), x, y); for (const [a, b, p, q] of puffs) cut(g, E(a, b, p * 0.97, q * 0.92), css(col), x, y);
      sides((sd, k) => { for (const [a, b, p, q] of puffs.slice(0, 3)) cut(g, E(a - sd * p * 0.3, b - q * 0.36, p * 0.5, q * 0.38), css(mix(col, P.light, 0.22), 0.75 * k), x, y); });
      if (P.snowy) cut(g, `M${-w * 0.36} ${-h * 0.82} Q${-w * 0.2} ${-h * 1.04} 0 ${-h * 1.02} Q${w * 0.24} ${-h * 1.03} ${w * 0.37} ${-h * 0.8} Q${w * 0.2} ${-h * 0.9} ${w * 0.06} ${-h * 0.82} Q${-w * 0.16} ${-h * 0.92} ${-w * 0.36} ${-h * 0.82} Z`, css(P.cap), x, y);
    }
    const TREES = [[-1110, 300, 290, 2], [-960, 280, 300, 1], [-824, 230, 236, 3], [-706, 250, 270, 1], [-588, 220, 262, 2], [-318, 190, 200, 1], [-236, 150, 142, 3], [-14, 86, 78, 2], [30, 80, 70, 1]];
    const FAR_TREES = [[296, 84, 74, 1], [352, 104, 96, 2], [436, 128, 112, 1], [524, 116, 92, 3], [612, 146, 126, 2], [716, 136, 108, 1], [820, 160, 138, 2], [936, 150, 118, 3], [1060, 170, 140, 1]];
    const PINE = { x: -64, h: 104 }, footY = x => bankTop(x) + 6, one = (g, [x, w, h, c]) => tree(g, x, footY(x), w, h, P["leaf" + c], 400 + x);

    // The bridge has its own coordinates: W is its waterline and (-270, W) the middle of its foot.
    const W = 566, onBridge = (g, draw) => { const { x, y, z } = BRIDGE; g.save(); g.translate(x + 270 * z, y - W * z); g.scale(z, z); draw(); g.restore(); };
    const ARCHES = [[-392, 45, 50], [-270, 62, 70], [-148, 45, 50]], railY = x => 462 + Math.pow((x + 270) / 210, 2) * 44;
    const arch = ([a, r, h], dx = 0) => `M${a - r + dx} ${W + 2} C${a - r + dx} ${W - h * 1.33} ${a + r + dx} ${W - h * 1.33} ${a + r + dx} ${W + 2} Z`;
    function bridge(g, glow) {
      let d = `M-488 ${W + 2}`; for (let x = -488; x <= -52; x += 18) d += ` L${x} ${railY(x).toFixed(1)}`; d += ` L-52 ${railY(-52).toFixed(1)} L-52 ${W + 2}`;
      for (const [a, r, h] of [...ARCHES].reverse()) d += ` L${a + r} ${W + 2} C${a + r} ${W - h * 1.33} ${a - r} ${W - h * 1.33} ${a - r} ${W + 2}`;
      for (const q of ARCHES) { g.save(); g.clip(shape(arch(q))); sides((sd, k) => { g.fillStyle = css(mix(P.stone, P.shadow, 0.5), k); g.fill(shape(`M-600 300 L100 300 L100 700 L-600 700 Z ${arch(q, -sd * 15)}`), "evenodd"); }); g.restore(); }
      cut(g, d + " Z", css(P.stone)); g.save(); g.clip(shape(d + " Z")); const r = rng(37);
      for (let i = 0; i < 74; i++) { const x = -490 + r() * 440, y = 470 + Math.floor(r() * 9) * 11, w = 16 + r() * 16; cut(g, R(x, y, w, 9, 2.4), i % 3 ? shadow(0.06 + r() * 0.05) : css(P.light, 0.26)); }
      for (const [a, q, h] of ARCHES) for (let i = 0; i < 11; i++) { const u = Math.PI * (i + 0.08) / 11, w = Math.PI * (i + 0.92) / 11, at = (n, k) => `${(a - Math.cos(n) * (q + k)).toFixed(1)} ${(W - Math.sin(n) * (h + k)).toFixed(1)}`; cut(g, `M${at(u, 0)} L${at(w, 0)} L${at(w, 13)} L${at(u, 13)} Z`, css(i % 2 ? mix(P.stone, P.light, 0.3) : mix(P.stone, P.shadow, 0.13)), 0, 0, 1, 3); }
      cut(g, strip(x => railY(x), 17, 23, { l: -488, r: -52 }), shadow(0.2)); g.restore();
      for (const a of [-331, -209]) { cut(g, `M${a - 11} ${W + 4} L${a - 9} 526 L${a} 517 L${a + 9} 526 L${a + 11} ${W + 4} Z`, css(mix(P.stone, P.light, 0.12))); sides((sd, k) => cut(g, `M${a} ${W + 4} L${a} 517 L${a + sd * 9} 526 L${a + sd * 11} ${W + 4} Z`, shadow(0.2 * k))); }
      cut(g, strip(railY, -5, 4, { l: -494, r: -56 }), css(P.snowy ? P.cap : mix(P.stone, P.light, 0.36)));
      for (const [x, y, q, c] of [[-478, 520, 15, 1], [-466, 540, 13, 2], [-484, 552, 17, 2], [-60, 528, 13, 1], [-70, 546, 15, 2], [-56, 556, 14, 1]]) cut(g, E(0, 0, q, q * 0.84), css(P["leaf" + c]), x, y);
      for (const x of [-444, -96]) { const y = railY(x) - 4; pen(g, "M0 0 V-24", dim("#4B5560"), 3, x, y); cut(g, "M-6 -24 L6 -24 L8 -37 L-8 -37 Z", css(mix(P.window, WHITE, 0.2)), x, y); cut(g, "M-10 -36 L0 -44 L10 -36 Z", dim("#4B5560"), x, y); if (P.night > 0.05) halo(g, x, y - 30, glow, LAMP, 0.7 * P.night); }
    }
    const WHEEL = { x: MILL.x + 64 * MILL.z, y: MILL.y - 31 * MILL.z, r: 43 };
    function mill(g) {
      const { x, y, z } = MILL, c = (d, f) => cut(g, d, f, x, y, z, 6), line = (d, f, w) => pen(g, d, f, w * 1.5, x, y, z, 6), wood = css(P.trunk), straw = (h, q) => css(mix(hex(h), P.shadow, q * P.night)); if (P.night > 0.1) halo(g, x - 10, y - 58 * z, 84 * z, LAMP, 0.3 * P.night);
      c(R(28, -141, 15, 34, 1), css(mix(P.stone, P.shadow, 0.16))); c(R(25, -144, 21, 6, 1), css(P.stone)); c("M-62 8 L-60 -38 L64 -38 L66 8 Z", css(P.stone)); const r = rng(77); for (let i = 0; i < 24; i++) c(R(-58 + r() * 104, -35 + Math.floor(r() * 5) * 8, 10 + r() * 9, 6, 2), i % 3 ? shadow(0.08) : css(P.light, 0.24));
      c(R(-56, -84, 116, 48, 1), css(P.wall)); line("M-54 -38 H58 M-54 -82 V-38 M-19 -82 V-38 M20 -82 V-38 M58 -82 V-38 M24 -40 L56 -62 M24 -80 L56 -60", wood, 3.2);
      for (const a of [-45, -8]) { c(R(a, -73, 17, 20, 2), css(P.window)); line(`M${a + 8.5} -73 V-53 M${a} -63 H${a + 17} M${a - 1} -73 H${a + 18} V-53 H${a - 1} Z`, wood, 1.6); c(R(a - 2, -52, 21, 5, 1), css(mix(P.wood, P.light, 0.1))); if (!P.snowy) for (let i = 0; i < 5; i++) c(E(a + 0.5 + i * 4, -53 - i % 2 * 1.6, 2.7, 2.3), i % 2 ? dim("#D9695F") : css(P.leaf2)); }
      c("M-46 4 L-46 -19 Q-35 -33 -24 -19 L-24 4 Z", css(mix(P.stone, P.light, 0.3))); c("M-43 4 L-43 -18 Q-35 -28.6 -27 -18 L-27 4 Z", css(mix(P.wood, P.shadow, 0.2))); line("M-35 -24 V3", shadow(0.3), 1); c(E(-30, -8, 1.1), css(P.window)); c("M-9 -10 L-9 -20 Q0 -30 9 -20 L9 -10 Z", css(P.window)); line("M0 -26 V-10 M-9 -17 H9", wood, 1.6);
      sides((sd, q) => c(sd > 0 ? "M30 8 L30 -84 L60 -84 L66 8 Z" : "M-62 8 L-56 -84 L-34 -84 L-36 8 Z", shadow(0.15 * q))); c("M-56 -84 H60 V-76 H-56 Z", shadow(0.16));
      c("M-74 -78 Q-54 -104 -34 -130 L38 -130 Q58 -104 78 -78 Q60 -73 40 -79 Q2 -73 -34 -79 Q-56 -73 -74 -78 Z", straw("#C99A5E", 0.55)); sides((sd, q) => c(sd > 0 ? "M38 -130 Q58 -104 78 -78 Q60 -73 40 -79 L30 -78 Q34 -104 24 -130 Z" : "M-34 -130 Q-54 -104 -74 -78 Q-56 -73 -34 -79 L-24 -78 Q-32 -104 -20 -130 Z", shadow(0.13 * q)));
      line("M-54 -87 L-34 -114 M-32 -88 L-22 -116 M34 -87 L26 -116 M58 -87 L40 -114 M8 -88 L8 -92", shadow(0.13), 2.4); c("M-20 -86 Q-16 -110 2 -110 Q20 -110 24 -86 Q2 -92 -20 -86 Z", straw("#D9AF70", 0.52)); c("M-9 -86 L-9 -96 Q2 -105 13 -96 L13 -86 Z", css(P.window)); line("M2 -101 V-86 M-9 -93 H13", wood, 1.6);
      c("M-38 -126 Q2 -139 42 -126 L38 -133 Q2 -141 -34 -133 Z", straw("#E2BD7E", 0.5));
      if (P.snowy) { c("M-68 -84 Q-52 -108 -36 -133 Q2 -142 40 -133 Q58 -108 72 -84 Q54 -94 42 -88 Q34 -108 22 -110 Q2 -122 -18 -110 Q-30 -106 -36 -88 Q-54 -94 -68 -84 Z", css(P.cap)); }
    }
    const crossing = (g, glow) => { onBridge(g, () => { upstream(g); bridge(g, glow); }); };
    function bank(g, v) {
      cut(g, between(bankTop, bankY, v.l, 80), css(mix(P.back, P.leaf2, 0.4))); cut(g, between(x => bankY(x) - 24 * size(bankY(x)), x => bankY(x) - 17 * size(bankY(x)), v.l, 60), css(P.snowy ? P.cap : mix(P.back, P.light, 0.16), P.snowy ? 1 : 0.6)); cut(g, between(x => bankY(x) - 10 * size(bankY(x)), x => bankY(x) + 4, v.l, 80), css(mix(P.leaf1, P.shadow, 0.3)));
    }
    // The river comes from behind the bridge, so there is more water through the arches.
    const upstream = g => { cut(g, `M-470 ${W + 4} L-420 540 Q-300 530 -210 533 L-90 541 L-60 ${W + 4} Z`, css(mix(P.sea, P.leaf1, 0.3))); pen(g, "M-410 552 H-360 M-300 545 H-240 M-180 553 H-130 M-296 558 H-262", css(mix(P.sea, WHITE, 0.45), 0.7), 2.2); };

    let mirror = null, surface = null;
    // What stands by the water again, upside down, each thing about its own waterline, kept in a picture of its own so the water can bend it row by row.
    function paintMirror(k, v) {
      const c = Object.assign(document.createElement("canvas"), { width: Math.ceil((v.r - v.l) * k), height: Math.ceil(DEPTH * k) }), g = c.getContext("2d"), wash = a => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = css(P.sea, a); g.fillRect(0, 0, c.width, c.height); g.restore(); };
      const about = line => g.setTransform(k, 0, 0, -k, -v.l * k, (2 * line - BRIDGE.y) * k), upright = () => g.setTransform(k, 0, 0, k, -v.l * k, -BRIDGE.y * k);
      about(BRIDGE.y); wash(1); hills(g, v); wash(0.46); for (const q of TREES) { about(bankY(q[0])); one(g, q); } about(bankY(PINE.x)); pine(g, PINE.x, footY(PINE.x), PINE.h, P.leaf1);
      upright(); cut(g, between(bankY, x => 2 * bankY(x) - bankTop(x), v.l, 80), css(mix(P.leaf1, P.shadow, 0.2))); wash(0.3); about(BRIDGE.y); crossing(g, 20); about(MILL.y); mill(g); wash(0.3);
      upright(); for (const [y, a] of [[590, 0.12], [622, 0.15], [656, 0.17], [688, 0.2]]) cut(g, land(x => y + 5 * Math.sin(x / 120 + y) + 2 * Math.sin(x / 43), v), css(mix(P.sky2, P.sea, 0.35), a));
      mirror = c; surface = shape(land(bankY, v));
    }
    function paintMiddle(g, v) {
      for (const [x, w, h, c] of FAR_TREES) tree(g, x, 556, w, h, mix(P["leaf" + c], P.hillB, 0.3), 400 + x);
      cottage(g, 322, 553, 0.8, P.roof); cottage(g, 380, 550, 0.66, mix(hex("#7E8FB4"), P.shadow, 0.55 * P.night)); bank(g, v); for (const q of TREES) one(g, q); pine(g, PINE.x, footY(PINE.x), PINE.h, P.leaf1);
      crossing(g, 40); mill(g); paintMirror(g.getTransform().a, v);
    }

    // ---------- near: this side ----------
    const JETTY = { x: -566, y: 731 };
    function jetty(g) {
      const { x, y } = JETTY, c = (d, f) => cut(g, d, f, x, y, 1, 4), dark = css(mix(P.wood, P.shadow, 0.36)), post = (a, b, h, w) => { c(R(a - w, b - h, w * 2, h + 14, 2), dark); c(E(a, b - h, w + 1.6, 3), css(P.snowy ? P.cap : mix(P.wood, P.light, 0.2))); };
      for (const [a, b] of [[-24, -66], [24, -66], [-32, -28], [34, -28]]) c(`M${a - 4} ${b} L${a + 4} ${b} L${a + 3} ${b + 26} L${a - 3} ${b + 26} Z`, css(mix(P.sea, P.shadow, 0.4), 0.55));
      post(-25, -66, 12, 3.6); post(25, -66, 12, 3.6); c("M-40 6 L40 6 L27 -66 L-27 -66 Z", css(P.wood)); c("M-27 -66 L27 -66 L27 -62 L-27 -62 Z", css(mix(P.wood, P.light, 0.24)));
      for (let i = 1; i < 9; i++) { const q = 1 - Math.pow(1 - i / 9, 1.25), w = lerp(40, 27, q) - 1.5, yy = lerp(6, -66, q); pen(g, `M${-w} ${yy} H${w}`, shadow(0.3), 2, x, y, 1, 4); } post(-41, 6, 26, 4.4); post(41, 6, 26, 4.4); if (P.snowy) for (const sd of [-1, 1]) c(`M${sd * 39} 4 L${sd * 27} -65 L${sd * 21} -65 Q${sd * 25} -44 ${sd * 22} -32 Q${sd * 31} -14 ${sd * 27} 4 Z`, css(P.cap));
    }
    function bucket(g, x, y) { fall(g, x, y + 1, 16, 9); cut(g, "M4 -20 Q14 -34 10 -42 Q20 -40 24 -46 Q26 -34 18 -30 Q14 -24 14 -18 Z", dim("#8FB4C4"), x - 6, y); cut(g, "M-14 0 L-18 -25 L18 -25 L14 0 Z", dim("#6F8FA8"), x, y); cut(g, "M-19 -28 L19 -28 L18 -23 L-18 -23 Z", dim("#9DB6C6"), x, y); sides((sd, q) => cut(g, `M${sd * 14} 0 L${sd * 18} -25 L${sd * 7} -25 L${sd * 6} 0 Z`, shadow(0.18 * q), x, y)); }
    // The willow stands at the right edge of the window, wherever that is.
    const trunkX = v => clamp(v.ox + v.half - 104, 690, 860);
    // A footpath from the fire to the bridge, narrower as it goes.
    const PATH = (() => {
      const bends = [[262, 545], [284, 553], [282, 566], [256, 586], [222, 612], [196, 644], [186, 680], [190, 716], [206, 744]], l = [], r = [];
      for (const [x, y] of curve(bends, 6)) { const w = 19 * size(y); l.push(`${(x - w).toFixed(1)} ${y.toFixed(1)}`); r.unshift(`${(x + w).toFixed(1)} ${y.toFixed(1)}`); }
      return `M${l.join(" L")} L${r.join(" L")} Z`;
    })();
    function paintNear(g, v) {
      cut(g, strip(backY, -7, 6, v), css(mix(P.back, P.shadow, 0.3))); cut(g, land(backY, v), css(P.back)); cut(g, strip(backY, -1, 5, v), css(P.snowy ? P.cap : mix(P.back, P.light, 0.26)));
      cut(g, land(x => Math.max(backY(x) + 5, 652 - 26 * smooth(200, 900, x) + 5 * Math.sin(x / 90)), v), css(mix(P.back, P.near, 0.4))); drifts(g, [[660, 604, 90], [470, 640, 120], [820, 672, 110]]);
      const earth = css(mix(P.near, hex("#E3CB96"), 0.62 * (1 - 0.72 * P.night))); cut(g, PATH, earth, 0, 0, 1, 4); cut(g, E(206, 742, 104, 14), earth, 0, 0, 1, 5);
      const r = rng(59); for (let i = 0; i < 4; i++) dry(g, -700 + i * 220 + r() * 60, 730 + r() * 12, 160 + r() * 130, 12, 0.02, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.14 : 0.05), 700 + i);
      let d = ""; for (let x = v.l; x < 236; x += 9 + r() * 15) { const y = backY(x) + 3, z = clamp(size(y) / 1.7, 0.2, 1), h = (8 + r() * 13) * z; d += `M${x.toFixed(1)} ${y.toFixed(1)} L${(x + (2 + r() * 4) * z).toFixed(1)} ${(y - h).toFixed(1)} L${(x + 5 * z).toFixed(1)} ${y.toFixed(1)} Z `; } cut(g, d, css(P.grass), 0, 0, 1, 2);
      jetty(g); const x = trunkX(v), y = 734; fall(g, x, y + 4, 60, 40); cut(g, "M-34 10 Q-20 -30 -24 -120 Q-40 -220 -84 -300 L-70 -308 Q-24 -240 -8 -196 Q2 -270 44 -330 L58 -320 Q26 -240 20 -170 Q12 -60 36 10 Z", css(P.trunk), x, y); sides((sd, q) => cut(g, sd > 0 ? "M36 10 Q12 -60 20 -170 L6 -170 Q-2 -60 10 10 Z" : "M-34 10 Q-20 -30 -24 -120 L-10 -120 Q-8 -40 -14 10 Z", shadow(0.26 * q), x, y)); pen(g, "M-8 -20 Q-14 -70 -8 -120 M8 -50 Q4 -90 8 -140", css(mix(P.trunk, P.light, 0.16)), 3, x, y);
      bucket(g, 26, 740);
      cut(g, land(nearY, v), css(P.near)); drifts(g); strokes(g, v, rng(97), 786, 720);
      for (const [a, b, c] of [[-470, 792, 0], [-448, 800, 0], [-486, 806, 1], [-352, 850, 0], [-334, 842, 1], [560, 786, 0], [584, 796, 1], [-804, 770, 1], [-782, 762, 0], [452, 862, 0], [474, 854, 0], [-452, 884, 1], [330, 800, 1]]) { for (let i = 0; i < 5; i++) { const u = i * TAU / 5; cut(g, E(Math.cos(u) * 4, Math.sin(u) * 2.8, 3, 2.2), dim(c ? "#F7DA7A" : "#FBFAF5"), a, b, 1, 1); } cut(g, E(0, 0, 2.4, 1.8), dim(c ? "#E8975A" : "#F2C94C"), a, b, 1, 1); }
    }

    // ---------- the water ----------
    // The current: slower on the screen where the river is further off. It runs to the left.
    const flow = y => 14 * size(y), foam = a => css(mix(P.sea, WHITE, 0.7), a);
    // Something swimming or floating straight down the river from the bridge: where it is after so long, and how big. slope is how far it comes down the screen for each unit to the left.
    const FROM = BRIDGE.y + 3 - HORIZON, down = (x0, slope, speed, time) => { const d = FROM * Math.exp(speed * slope * time / 112); return [x0 - (d - FROM) / slope, HORIZON + d, d / 112]; }, reach = (x0, slope, speed, x) => Math.log(1 + slope * (x0 - x) / FROM) * 112 / (speed * slope);
    const PADDLE = sprite(R(-6, -47, 12, 13, 1.5), MILL.z, 2);
    // The race beside the mill is quicker than the river. It pushes the bottom of the wheel along, to the left.
    const RACE = 24;
    function wheel(g, t) {
      const { x, y, r } = WHEEL, z = MILL.z;
      mirrored(g, x, MILL.y, 100, 100, 0.36, () => {
        g.save(); g.translate(x, y); g.lineCap = "butt"; for (const [c, w, q] of [["#6B4E37", 7, r - 4], ["#96734F", 3.4, r - 4], ["#6B4E37", 4, r - 21]]) { g.strokeStyle = dim(c); g.lineWidth = w * z; g.beginPath(); g.arc(0, 0, q * z, 0, TAU); g.stroke(); }
        g.rotate(t * RACE / (r * z)); g.strokeStyle = dim("#7E5F43"); g.lineWidth = 4 * z; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 10; g.moveTo(Math.cos(a) * r * z, Math.sin(a) * r * z); g.lineTo(-Math.cos(a) * r * z, -Math.sin(a) * r * z); } g.stroke(); g.fillStyle = dim("#A9835B"); for (let i = 0; i < 10; i++) { g.save(); g.rotate(i * TAU / 10 + 0.31); g.fill(PADDLE); g.restore(); } dot(g, 0, 0, 6 * z, 6 * z, dim("#5E4A3A")); g.restore();
      });
      g.lineWidth = 3.6; g.lineCap = "round"; for (let i = 0; i < 7; i++) { const life = 7, q = (t / life + i / 7) % 1, a = Math.sin(Math.PI * q), px = x + 34 - q * life * RACE, w = 6 + 16 * a, py = MILL.y + 5 + (i * 7 % 5) * 4; g.strokeStyle = foam(0.6 * a); g.beginPath(); g.moveTo(px - w, py); g.lineTo(px + w, py); g.stroke(); }
    }
    const PAD = sprite("M0 0 L21 -4 Q14 -10 0 -9.4 Q-21 -8 -21 0 Q-20 8 0 9 Q17 8.4 21 3 Z", 1, 2), LILY = [sprite("M-11 0 Q-14 -9 -9 -12 Q-4 -8 0 -2 Q4 -8 9 -12 Q14 -9 11 0 Q0 5 -11 0 Z", 1, 1), sprite("M-6 0 Q-8 -10 -3 -15 Q0 -12 0 -9 Q0 -12 3 -15 Q8 -10 6 0 Z", 1, 1)];
    const PADS = [[-398, 694, 1.3, 0], [-354, 686, 1.15, 1], [-314, 697, 1.4, 0], [-276, 687, 1.1, 2], [-912, 688, 1.2, 0], [-866, 697, 1.4, 1]];
    // Lily pads are rooted, so they only stir.
    function pads(g, t) {
      for (const [x, y, z, f] of PADS) {
        const a = Math.sin(t * 0.7 + x) * 1.4, b = Math.sin(t * 0.9 + x * 0.3) * 0.7; g.save(); g.translate(x + a, y + b); g.scale(z, z); g.fillStyle = css(mix(P.sea, P.shadow, 0.34), 0.7); g.save(); g.translate(1, 3); g.fill(PAD); g.restore(); g.save(); if (Math.round(x) % 4) g.scale(-1, 1); g.fillStyle = css(mix(P.leaf2, P.leaf3, 0.4)); g.fill(PAD); g.restore();
        if (f) { g.translate(-3, -4); fill(g, LILY[0], dim(f === 1 ? "#F3B9C6" : "#FBFAF5")); fill(g, LILY[1], dim(f === 1 ? "#E98AA8" : "#EDE6DC")); dot(g, 0, -3, 3, 2, dim("#F2C94C", 0.2)); } g.restore();
      }
    }
    // Loose leaves go wherever the current goes.
    function drift(g, t, v) { for (let i = 0; i < 7; i++) { const x0 = 130 + i * 3 % 7 * 7, slope = 0.086 + i * 3 % 7 * 0.0075, all = reach(x0, slope, 14, v.l - 20), time = (t + all * ((i * 0.618 + 0.3) % 1)) % all, [x, y, z] = down(x0, slope, 14, time); g.save(); g.globalAlpha = smooth(0, 5, time); g.translate(x, y + Math.sin(t * 0.8 + i) * 0.8 * z); g.rotate(Math.sin(t * 0.25 + i * 2) * 0.5); g.scale(z, 0.55 * z); dot(g, 0, 0, 5.4, 3, css(i % 3 ? P.leaf3 : mix(hex("#F2C94C"), P.shadow, 0.35 * P.night))); g.restore(); } }
    // The ducklings swim where their mother swam, a little faster than the river.
    const FAMILY = [[122, 0.46, "#F2D06B"], [97, 0.5, "#EBC45C"], [71, 0.48, "#F2D06B"], [44, 0.5, "#F2D06B"], [0, 0.95, "#B98B5E"]];
    function family(g, t, v) {
      const lane = 0.135, speed = 19, all = reach(150, lane, speed, v.l - 60) + 14, head = (t + 22) % all;
      for (const [back, z, c] of FAMILY) { const time = head - back / speed; if (time < 0) continue; const [x, y, near] = down(150, lane, speed, time); g.save(); g.globalAlpha = smooth(0, 4, time); mirrored(g, x, y + 2 * near, 36 * near, 24 * near, 0.3, () => { g.save(); g.translate(x, y); g.scale(-1, 1); duck(g, 0, 0, z * near, t + back, c); g.restore(); }); g.restore(); }
    }
    const HULL = { out: sprite("M-66 -21 Q-34 -11 0 -11 Q36 -11 68 -24 Q64 -2 48 6 Q0 13 -46 6 Q-62 -2 -66 -21 Z", 1, 3), band: sprite("M-66 -21 Q-34 -11 0 -11 Q36 -11 68 -24 L67 -17 Q36 -4 0 -4 Q-34 -4 -65 -14 Z", 1, 3), inn: sprite("M-62 -21 Q-32 -27 0 -26 Q38 -27 64 -24 Q34 -12 0 -12 Q-34 -12 -62 -21 Z", 1, 3), seat: sprite("M-14 -26 L8 -26 L12 -14 L-16 -14 Z", 1, 1) };
    // It lies downstream of the post it is tied to.
    const MOORED = JETTY.x - 114;
    function boat(g, t) {
      const x = MOORED + Math.sin(t * 0.35) * 2, y = 685, up = Math.sin(t * 0.9) * 1.6, tilt = Math.sin(t * 0.72 + 0.6) * 0.03, bow = [x + 66 * Math.cos(tilt), y + up - 23 + 66 * tilt], post = [JETTY.x - 25, JETTY.y - 64];
      mirrored(g, x, y + 3, 92, 40, 0.36, () => {
        g.save(); g.translate(x, y + up); g.rotate(tilt); fill(g, HULL.inn, dim("#7A5E45")); fill(g, HULL.seat, dim("#C9A06E")); g.strokeStyle = dim("#D6B27E"); g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(-50, -22); g.lineTo(38, -33); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(38, -33); g.lineTo(56, -35); g.stroke();
        fill(g, HULL.out, dim("#FBFAF5")); fill(g, HULL.band, dim("#D9695F")); sides((sd, q) => { g.save(); g.clip(HULL.out); dot(g, sd * 62, 0, 36, 22, shadow(0.2 * q)); g.restore(); }); g.restore();
      });
      g.strokeStyle = foam(0.7); g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 56, y + 4); g.quadraticCurveTo(x, y + 7, x + 54, y + 4); g.stroke(); g.strokeStyle = dim("#E9DCC0"); g.lineWidth = 2; g.beginPath(); g.moveTo(...bow); g.quadraticCurveTo((bow[0] + post[0]) / 2, Math.max(bow[1], post[1]) + 11 - (x - MOORED) * 1.4, ...post); g.stroke();
    }
    // The otter is drawn here, not with the other visitors, so that the pads and the boat, both nearer, pass in front of it.
    let afloat = null;
    function river(g, t, v, orbX) {
      g.save(); g.clip(surface); reflection(g, mirror, t, { x: v.l, y: BRIDGE.y, w: v.r - v.l, h: DEPTH }, { bend: [0.3, 5.6] }); glitter(g, t, v, orbX, 592, 8); ripples(g, -t, v, [[574, 0.5, 0.024, 0.8], [592, 0.8, 0.018, 0.7], [614, 1, 0.015, 0.6], [641, 1.2, 0.013, 0.55], [674, 1.4, 0.011, 0.5]]); g.restore();
      wheel(g, t); drift(g, t, v); family(g, t, v); if (afloat) afloat(g, t); pads(g, t); boat(g, t); smoke(g, MILL.x + 36 * MILL.z, MILL.y - 146 * MILL.z, t, 6, 1.2);
    }
    // A ring is carried along while it spreads.
    const ring = (g, x, y, age, life, r) => { const q = age / life; if (q < 0 || q > 1) return; g.strokeStyle = foam(0.85 * smooth(0, 0.08, q) * (1 - q)); g.lineWidth = 2.2; g.beginPath(); g.ellipse(x - age * flow(y), y, 5 + r * Math.sqrt(q), 1.8 + r * 0.3 * Math.sqrt(q), 0, 0, TAU); g.stroke(); };
    // Drops fly up and fall back under gravity.
    function splash(g, x, y, age, z) { if (age < 0 || age > 2) return; ring(g, x, y, age, 1.6, 46 * z); ring(g, x, y, age - 0.25, 1.7, 34 * z); g.fillStyle = foam(1); g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i - 3.5) * 13 * z, up = (150 - Math.abs(i - 3.5) * 22) * Math.sqrt(z), h = up * age - 260 * age * age; if (h > 0) { const px = x + a * (0.3 + age * 1.5), py = y - h; g.moveTo(px + 2.6, py); g.arc(px, py, 2.6 * z, 0, TAU); } } g.fill(); }

    // ---------- willow, reeds, irises ----------
    const wr = rng(141), STRANDS = Array.from({ length: 50 }, (_, i) => { const u = i / 49 * 2 - 1; return { u, x: u * 182 - 4 + (wr() - 0.5) * 14, y: 344 + 96 * u * u + (wr() - 0.5) * 60, len: (262 - 70 * u * u) * (0.7 + wr() * 0.42), c: i * 7 % 3, p: wr() * TAU }; });
    function dome(w, h, low, n, seed) {
      const r = rng(seed); let d = `M${-w} ${low} C${-w * 1.02} ${low - h * 0.72} ${-w * 0.56} ${low - h} 0 ${low - h} C${w * 0.56} ${low - h} ${w * 1.02} ${low - h * 0.72} ${w} ${low}`;
      for (let i = 0; i < n; i++) { const a = lerp(w, -w, i / n), b = lerp(w, -w, (i + 1) / n), m = (a + b) / 2, drop = low - 30 * (1 - (m / w) ** 2) + 26 + r() * 40; d += ` Q${a * 0.7 + m * 0.3} ${drop - 10} ${m} ${drop} Q${b * 0.7 + m * 0.3} ${drop - 14} ${b} ${low - 34 * (1 - (b / w) ** 2)}`; }
      return sprite(d + " Z", 1, 8);
    }
    const CROWN = [[dome(196, 152, -262, 13, 5), 1], [dome(164, 132, -296, 11, 6), 0], [dome(112, 88, -336, 8, 7), 2]];
    const SNOWCAP = sprite("M-150 -368 Q-104 -430 0 -432 Q104 -430 150 -368 Q124 -384 98 -374 Q62 -400 30 -386 Q-10 -404 -44 -384 Q-82 -398 -104 -374 Q-128 -386 -150 -368 Z", 1, 9);
    // Branches hang free: the end swings furthest and a moment later than the top, and a longer branch swings more slowly.
    function willow(g, t, v) {
      const trunk = trunkX(v); g.save(); g.translate(trunk, 0); const col = [P.willow, mix(P.willow, P.shadow, 0.15), mix(P.willow, P.light, 0.16)].map(c => css(c)), force = breeze(t, trunk, v);
      const at = (b, s) => { const w = 13.5 / Math.sqrt(b.len); return [b.x + b.u * 16 * s + Math.pow(s, 1.5) * b.len * 0.085 * force * (0.35 + Math.sin(w * t + b.p * 0.35 + b.x * 0.006 - s * 1.1)), b.y + b.len * s]; };
      const curtain = odd => { for (let k = 0; k < 3; k++) { g.strokeStyle = g.fillStyle = col[k]; g.lineCap = "round"; g.lineWidth = 3; g.beginPath(); const leaves = []; STRANDS.forEach((b, i) => { if (b.c !== k || i % 2 !== odd) return; let px, py; for (let j = 0; j <= 9; j++) { const [x, y] = at(b, j / 9); j ? g.lineTo(x, y) : g.moveTo(x, y); if (j) leaves.push([px, py, x, y, 1 - j / 14]); px = x; py = y; } }); g.stroke();
        g.beginPath(); for (const [a, b, c, d, z] of leaves) for (const q of [0.2, 0.7]) { const x = lerp(a, c, q), y = lerp(b, d, q); for (const sd of [-1, 1]) { const w = 9.5 * z * sd; g.moveTo(x, y); g.quadraticCurveTo(x + w * 1.2, y + 4, x + w * 0.9, y + 21 * z); g.quadraticCurveTo(x + w * 0.05, y + 15 * z, x, y); } } g.fill(); } };
      curtain(0); g.save(); g.translate(3 * force * Math.sin(t * 0.5), 734); for (const [p, c] of CROWN) fill(g, p, col[c]); if (P.snowy) fill(g, SNOWCAP, css(P.cap)); g.restore(); curtain(1); g.restore();
    }
    const REEDS = [[-842, 78, 1], [-829, 118, 0], [-816, 84, 1], [-803, 102, 0], [-790, 72, 1], [-222, 76, 1], [-210, 104, 0], [-198, 70, 1], [-186, 88, 0]];
    const bend = (t, x, h, v) => (0.05 + 0.07 * breeze(t, x, v) * (1 + Math.sin(t * 1.25 - x * 0.012))) * h;
    function reeds(g, t, v) {
      g.lineCap = "round"; for (const [x, h, leafy] of REEDS) { const y = backY(x) + 6, w = bend(t, x, h, v), tip = [x + w, y - h]; g.strokeStyle = css(leafy ? P.leaf2 : P.grass); g.lineWidth = leafy ? 5 : 3.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * 0.2, y - h * 0.6, ...tip); if (leafy) { g.moveTo(x + 3, y); g.quadraticCurveTo(x + 6, y - h * 0.4, x + 19 + w * 0.5, y - h * 0.56); } g.stroke();
        if (!leafy) { g.save(); g.translate(...tip); g.rotate(Math.atan2(w * 0.8, h * 0.4)); g.strokeStyle = dim("#7A5238"); g.lineWidth = 9; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, 22); g.stroke(); g.strokeStyle = css(P.grass); g.lineWidth = 2; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -13); g.stroke(); g.restore(); } }
    }
    const IRIS = [sprite("M0 0 Q-15 -2 -16 11 Q-8 14 0 3 Q8 14 16 11 Q15 -2 0 0 Z", 1, 1), sprite("M0 2 Q-11 -6 -6 -19 Q-1 -17 0 -11 Q1 -17 6 -19 Q11 -6 0 2 Z", 1, 1)];
    function iris(g, x, y, z, a, c) { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); fill(g, IRIS[0], dim(c ? "#8C7BC4" : "#F2C94C")); fill(g, IRIS[1], dim(c ? "#A99BDA" : "#F7DE86")); dot(g, 0, 2, 2.6, 3.4, dim(c ? "#F7DE86" : "#E8975A")); g.restore(); }
    const STEMS = [[-104, 78, 0], [-74, 118, 1], [-40, 90, 1], [-6, 132, 1], [30, 98, 0], [64, 124, 1], [98, 86, 1]];
    function corner(g, t, v) {
      if (v.half < 640) return; const bx = v.ox + v.half - 176, by = 916, r = rng(12); g.lineCap = "round"; for (const [c, w, n] of [[P.grass, 7, 13], [P.leaf2, 5, 14]]) { g.strokeStyle = css(c); g.lineWidth = w; g.beginPath(); for (let i = 0; i < n; i++) { const a = -124 + (i + r() * 0.6) * 250 / n, h = 58 + r() * 62, lean = (i - n / 2) * 4 + bend(t, bx + a, h, v) * 1.2; g.moveTo(bx + a, by); g.quadraticCurveTo(bx + a + lean * 0.15, by - h * 0.62, bx + a + lean, by - h); } g.stroke(); }
      STEMS.forEach(([a, h, c]) => { const w = a * 0.12 + bend(t, bx + a, h, v) * 1.3; g.strokeStyle = css(mix(P.grass, P.shadow, 0.12)); g.lineWidth = 3.6; g.beginPath(); g.moveTo(bx + a, by); g.quadraticCurveTo(bx + a + w * 0.2, by - h * 0.6, bx + a + w, by - h); g.stroke(); iris(g, bx + a + w, by - h - 2, 1.25, w * 0.006, c); });
    }
    const BANK_IRIS = [[-864, 52, 1], [-852, 66, 0], [-170, 60, 1], [-156, 48, 0]];
    function irises(g, t, v) { g.lineCap = "round"; for (const [x, h, c] of BANK_IRIS) { const y = backY(x) + 9, w = bend(t, x, h, v); g.strokeStyle = css(P.grass); g.lineWidth = 4; g.beginPath(); g.moveTo(x - 4, y); g.quadraticCurveTo(x - 6, y - h * 0.4, x - 13 + w * 0.5, y - h * 0.62); g.moveTo(x + 4, y); g.quadraticCurveTo(x + 6, y - h * 0.4, x + 14 + w * 0.5, y - h * 0.5); g.stroke(); g.lineWidth = 2.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * 0.2, y - h * 0.6, x + w, y - h); g.stroke(); iris(g, x + w, y - h, 0.8, w * 0.01, c); } }

    const fr = rng(207), FLIES = Array.from({ length: 30 }, (_, i) => { const at = [[-720, 320, 664, 60], [210, 130, 640, 90], [690, 220, 660, 90], [-240, 420, 770, 70], [420, 380, 780, 70], [-170, 420, 620, 60]][i % 6]; return { x: at[0] + (fr() - 0.5) * at[1], y: at[2] + (fr() - 0.5) * at[3], a: 14 + fr() * 24, p: fr() * TAU, s: 0.16 + fr() * 0.2, every: 3.4 + fr() * 3.2 }; });
    // Each one brightens, lingers and fades in its own time.
    function fireflies(g, t, v) {
      const a = P.snowy ? 0 : smooth(0.25, 0.9, P.night) * smooth(0.22, 0.5, v.shine); if (a <= 0) return;
      for (const f of FLIES) { const q = (t / f.every + f.p) % 1, on = smooth(0, 0.2, q) * (1 - smooth(0.2, 0.75, q)) * a; if (on < 0.004) continue; const x = f.x + Math.sin(t * f.s + f.p) * f.a + Math.sin(t * f.s * 2.3 + f.p * 2) * f.a * 0.3, y = f.y + Math.sin(t * f.s * 1.6 + f.p * 3) * f.a * 0.5; dot(g, x, y, 13, 13, `rgba(200,224,84,${0.16 * on})`); dot(g, x, y, 7, 7, `rgba(216,234,92,${0.32 * on})`); dot(g, x, y, 2.7, 2.7, `rgba(250,250,160,${on})`); }
    }

    // ---------- the cat goes fishing ----------
    // Two nibbles, then the float is pulled under, and it bobs back up when it is let go. The rod's tip bends with the pull.
    const EVERY = 13, NIBBLES = [[8.4, 0.35, 0.4], [9.3, 0.35, 0.5], [10.2, 1.1, 1]];
    function fishing(g, t) {
      const q = t % EVERY; let pull = 0, free = 0; for (const [at, last, much] of NIBBLES) { pull = Math.max(pull, much * smooth(at, at + 0.14, q) * (1 - smooth(at + last, at + last + 0.16, q))); const after = q - at - last - 0.16; if (after > 0) free -= 5 * much * Math.exp(-2.6 * after) * Math.sin(9 * after); }
      const fx = -22, fy = 662, bob = Math.sin(t * 1.4) * 1.3 + pull * 15 + free, tip = [4 - pull * 5, 612 + pull * 9], base = [66, 741];
      for (const [at, last, much] of NIBBLES) { ring(g, fx, fy + 1, q - at, 1.5, 30 * much); if (much === 1) ring(g, fx, fy + 1, q - at - last, 1.7, 40); }
      mirrored(g, fx, fy + 2, 14, 22, 0.3, () => { g.save(); g.translate(fx, fy + bob); g.rotate(0.08 * Math.sin(t * 1.1)); g.fillStyle = dim("#5E4A3A"); g.fillRect(-0.9, -17, 1.8, 8); dot(g, 0, -4, 5.2, 7, dim("#FBFAF5")); g.beginPath(); g.rect(-8, -14, 16, 9); g.clip(); dot(g, 0, -4, 5.4, 7.2, dim("#D9695F")); g.restore(); });
      const top = [fx, Math.min(fy, fy + bob - 17)]; g.strokeStyle = css(mix(P.light, P.shadow, 0.25), 0.75); g.lineWidth = 1.2; g.beginPath(); g.moveTo(...tip); g.quadraticCurveTo(lerp(tip[0], top[0], 0.35), lerp(tip[1], top[1], 0.72) + 7 * (1 - pull), ...top); g.stroke();
      g.lineCap = "round"; g.strokeStyle = css(P.trunk); g.lineWidth = 3.6; g.beginPath(); g.moveTo(48, 748); g.lineTo(48, 712); g.moveTo(48, 716); g.lineTo(41, 704); g.moveTo(48, 716); g.lineTo(55, 706); g.stroke();
      g.strokeStyle = dim("#B98B5E"); g.lineWidth = 3.2; g.beginPath(); g.moveTo(...base); g.quadraticCurveTo(34, 676 - pull * 4, ...tip); g.stroke(); g.strokeStyle = dim("#6B4E37"); g.lineWidth = 6; g.beginPath(); g.moveTo(...base); g.lineTo(58, 726); g.stroke(); dot(g, 60, 723, 4.6, 4.6, dim("#5E6E78")); dot(g, 60, 723, 1.8, 1.8, dim("#C9CED2"));
    }

    // ---------- the cat's leaf hat, and a canoe on the van ----------
    const HAT = { leaf: sprite("M-27 -9 Q-27 -25 0 -28 Q27 -26 28 -10 Q17 -5 9 -8 L3 -14 L0 -7 Q-14 -4 -27 -9 Z", 1, 2), under: sprite("M-27 -9 Q-14 -4 0 -7 L3 -14 L9 -8 Q17 -5 28 -10 Q18 -1 8 -5 L3 -10 L0 -4 Q-15 0 -27 -9 Z", 1, 1) };
    function hat(g) { g.save(); g.translate(1, -3); g.rotate(-0.07); fill(g, HAT.under, dim("#4F8A4A")); fill(g, HAT.leaf, dim("#7FBC5C")); g.strokeStyle = dim("#A9D67F"); g.lineWidth = 1.6; g.lineCap = "round"; g.beginPath(); for (const [x, y] of [[-20, -11], [-12, -8], [13, -9], [22, -12], [-13, -22], [14, -22]]) { g.moveTo(1, -21); g.lineTo(x, y); } g.stroke(); g.strokeStyle = dim("#5E9A48"); g.lineWidth = 2.6; g.beginPath(); g.moveTo(1, -26); g.quadraticCurveTo(1, -35, 8, -36); g.stroke(); g.restore(); }
    function rack(c) { c("M-78 -65 Q-72 -80 -54 -80 L2 -80 Q19 -80 25 -65 Q-26 -71 -78 -65 Z", "#D9695F"); c("M-78 -65 Q-26 -71 25 -65 L24 -68 Q-26 -74.4 -77 -68 Z", "#F4ECDB"); c("M-66 -76.6 Q-26 -80 13 -76.6 L10 -79 Q-26 -81.4 -62 -79 Z", "#E88A80"); for (const a of [-50, 2]) c(R(a, -82, 3, 18, 1), "#5E6E78"); }

    // ---------- passers-by ----------
    const FROG = {
      body: sprite("M-23 -4 Q-27 -18 -12 -25 Q0 -35 14 -34 Q27 -32 27 -22 Q25 -8 12 -2 Q-8 2 -23 -4 Z", 1, 2), pale: sprite("M27 -21 Q14 -16 5 -4 Q8 -1 13 -2 Q25 -8 27 -21 Z", 1, 1), thigh: sprite("M-22 -3 Q-24 -17 -11 -19 Q3 -18 2 -7 Q0 0 -10 0 Q-20 1 -22 -3 Z", 1, 2), foot: sprite("M-14 0 Q-8 -5 4 -4 L15 -1 L14 1 Z", 1, 1),
      leap: sprite("M-24 4 Q-18 -10 2 -15 Q20 -18 28 -9 Q30 -2 20 3 Q-2 10 -24 4 Z", 1, 2), under: sprite("M28 -6 Q14 0 -20 4 Q0 10 20 3 Q29 -1 28 -6 Z", 1, 1)
    };
    const Z = 1.12, GRAVITY = 950, PUSH = 0.11, LINE = 684, foot = s => [lerp(-10, -46, s), lerp(12, 11, s)];
    // A jump: the hind foot stays planted while the leg straightens, then the body flies a plain parabola.
    function jump(from, to, high, wet) {
      const dir = Math.sign(to[0] - from[0]), air = 2 * Math.sqrt(2 * high / GRAVITY), end = [to[0], to[1] - 12 * Z], tilt = (vx, vy) => clamp(Math.atan2(vy, Math.abs(vx)) * 0.8, -0.95, 0.7);
      const a0 = tilt((end[0] - from[0]) / air, (end[1] - from[1] + 30 - 4 * high) / air), plant = [from[0] - dir * 10 * Z, from[1]];
      const over = (s, a) => { const [x, y] = foot(s), c = Math.cos(a), n = Math.sin(a); return [plant[0] - dir * Z * (x * c - y * n), plant[1] - Z * (x * n + y * c)]; }, start = wet ? from : over(1, a0), push = wet ? 0 : PUSH;
      return { dir, wet, last: push + air, end: to, at(time) {
        if (time < push) { const s = time / push; return { c: over(s * s, a0 * s), a: a0 * s, s: s * s, u: 0 }; }
        const u = clamp((time - push) / air, 0, 1), vx = (end[0] - start[0]) / air, vy = (end[1] - start[1] - 4 * high * (1 - 2 * u)) / air; return { c: [lerp(start[0], end[0], u), lerp(start[1], end[1], u) - 4 * high * u * (1 - u)], a: tilt(vx, vy) * (1 - smooth(0.78, 1, u)), s: 1 - smooth(0.2, 0.9, u), u };
      } };
    }
    // It leaps out of the river, sits by the cat with its throat going, has a good look, and leaps back in.
    function frog(stage) {
      let plan, w, bank; const show = timeline(), since = i => show.since(i), seat = [-40, 764], pause = last => ({ last });
      return passing("ground", () => {
        w = Math.max(-128, stage.view.ox - stage.view.half + 10); const under = [w, LINE + 26]; bank = [(w + seat[0]) / 2, 732];
        plan = [pause(0.9), jump(under, bank, 104, true), pause(0.7), jump(bank, seat, 40), pause(5.6), { last: 0.3 }, jump(seat, bank, 44), pause(0.5), jump(bank, under, 96), pause(2.1)]; show.start(plan);
      }, dt => show.step(dt), (g, t) => {
        const { act, time } = show, step = plan[act], green = dim("#7DB64E"), dark = dim("#5A963F"), pale = dim("#E6EDB4");
        ring(g, w, LINE, since(0) - 0.1, 1.2, 20); splash(g, w, LINE, since(1) - 0.06, 0.9); splash(g, w, LINE, since(9) + 0.06, 1); if (act === 9) return;
        const eye = (x, y, r, look) => { dot(g, x, y, r, r, green); dot(g, x + 0.6, y - 0.4, r * 0.72, r * 0.72, dim("#FBF3C4", 0.15)); if (t % 3.9 < 0.13) dot(g, x, y, r * 0.9, r * 0.9, dark); else dot(g, x + 0.8 + look, y - 0.2, r * 0.34, r * 0.5, "#2F3C45"); };
        if (act === 0) { g.beginPath(); g.rect(w - 40, LINE - 60, 80, 61); g.clip(); const up = 9 * (1 - smooth(0.05, 0.45, time)); dot(g, w, LINE + 3 + up, 15, 7, green); eye(w - 5, LINE - 3 + up, 5.6, 0.6); eye(w + 7, LINE - 3 + up, 5.6, 0.6); return; }
        if (step.at) {
          const { c, a, s, u } = step.at(time), high = Math.max(0, lerp(plan[act - 1].spot || LINE, step.end[1], u) - c[1]); if (step.end[1] < LINE + 20 && u > 0.45 || !step.wet && act !== 8 || act === 8 && u < 0.25) dot(g, c[0], step.wet || act === 8 ? 733 : lerp(act === 3 ? 732 : 764, step.end[1], u) + 1, 25 - Math.min(8, high * 0.05), 4, shadow(0.13)); g.save(); if (act === 1 && u < 0.5 || act === 8 && u > 0.5) { g.beginPath(); g.rect(w - 200, 400, 560, LINE - 399); g.clip(); }
          g.translate(...c); g.scale(step.dir * Z, Z); g.rotate(a); const [fx, fy] = foot(s), knee = [lerp(-26, -29, s), lerp(-2, 9, s)]; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = dark; g.lineWidth = 7; g.beginPath(); g.moveTo(-14, 1); g.lineTo(...knee); g.lineTo(fx, fy - 2); g.stroke(); g.lineWidth = 4.6; g.beginPath(); g.moveTo(13, 2); g.lineTo(lerp(18, 25, Math.sin(Math.PI * Math.min(1, u * 1.1))), 12 - 5 * (1 - u) * s); g.stroke(); fill(g, FROG.leap, green); fill(g, FROG.under, pale); eye(12, -17, 6, 0); eye(21, -15, 5.2, 0); g.restore(); return;
        }
        const here = act === 2 || act === 7 ? bank : seat, last = step.last, land = act === 5 ? 0 : Math.exp(-9 * time) * Math.cos(16 * time), ready = act === 5 ? 0 : smooth(last - 0.25, last, time), squash = land * 0.2 + ready * 0.15, turn = act === 5 ? Math.cos(Math.PI * smooth(0, 1, time / last)) : act === 7 ? -1 : 1;
        const calm = smooth(0.7, 1.2, time) * (1 - smooth(4.9, 5.3, time)), puff = act === 4 ? calm * Math.max(0, Math.sin((time - 0.7) * 4.2)) : 0, look = act === 4 ? 1.2 * smooth(2.2, 2.5, time) * (1 - smooth(4.5, 4.8, time)) : 0; dot(g, here[0], here[1] + 1, 27, 4.4, shadow(0.17)); g.save(); g.translate(here[0], here[1] - (act === 5 ? GRAVITY / 2 * time * (last - time) : 0)); g.scale(Z * Math.max(0.7, Math.abs(turn)) * (turn < 0 ? -1 : 1) * (1 + squash * 0.5), Z * (1 - squash));
        g.lineCap = "round"; g.strokeStyle = dark; g.lineWidth = 5; g.beginPath(); g.moveTo(10, -9); g.lineTo(14, -1); g.stroke(); fill(g, FROG.body, green); fill(g, FROG.pale, pale); if (puff > 0) dot(g, 19 + 2 * puff, -13, 8 * puff + 4, 9 * puff + 2, pale); dot(g, -6, -22, 3, 2, dark); dot(g, 3, -27, 2.4, 1.7, dark); fill(g, FROG.thigh, dark); fill(g, FROG.foot, dark); g.strokeStyle = green; g.lineWidth = 4.6; g.beginPath(); g.moveTo(14, -9); g.lineTo(19, -1); g.lineTo(24, -0.6); g.stroke();
        g.strokeStyle = dark; g.lineWidth = 1.8; g.beginPath(); g.moveTo(27, -22); g.quadraticCurveTo(19, -17, 10, -19); g.stroke(); eye(10, -34 - look, 6.4, look); eye(20, -33 - look, 5.6, look); g.restore();
      });
    }
    const OTTER = {
      body: sprite("M-50 -3 Q-44 -17 -14 -19 Q20 -19 40 -6 Q48 0 40 6 L-44 8 Q-52 4 -50 -3 Z", 1, 2), belly: sprite("M-40 -8 Q-32 -18 -8 -19 Q16 -18 32 -8 Q10 -3 -40 -8 Z", 1, 1), tail: sprite("M34 -6 Q56 -8 74 -15 Q80 -14 76 -10 Q60 2 34 6 Z", 1, 2), foot: sprite("M0 0 Q-7 -8 -3 -16 Q4 -18 8 -12 Q8 -4 0 0 Z", 1, 1),
      head: sprite("M-17 2 Q-20 -13 -8 -18 Q4 -22 13 -14 Q19 -4 12 5 Q0 11 -17 2 Z", 1, 2), muzzle: sprite("M-14 -13 Q-9 -23 1 -21 Q8 -17 5 -10 Q-3 -5 -14 -13 Z", 1, 1), shell: sprite("M0 6 L-10 -2 Q-9 -11 0 -12 Q9 -11 10 -2 Z", 1, 1), snout: sprite("M-18 1 Q-24 -3 -20 -9 Q-12 -13 -6 -8 Q-5 -1 -18 1 Z", 1, 1)
    };
    // It surfaces, goes by on its back at the speed of the current, then rolls over and goes under head first.
    // Its lane is behind the lily pads and in front of the ducks and the mill.
    function otter() {
      const Y = 636, SEA = Y + 4, ROLL = 13.4, DIVE = 14.6, END = 18; let x, from, age;
      // roll 0 is belly up and 1 is belly down: the belly, paws and face slide over the top of the body and out of sight.
      const animal = (g, t) => {
        const rise = smooth(0.1, 1.3, age), fur = dim("#9A6F4C"), dark = dim("#75523A"), pale = dim("#E6CFA9"), roll = smooth(0, 1, (age - ROLL) / 1), up = Math.cos(Math.PI * roll), over = Math.sin(Math.PI * roll), dive = Math.max(0, (age - DIVE) / 1.1), nose = Math.min(1, dive * 1.15);
        const turned = (y, draw) => { if (up <= 0.02) return; g.save(); g.translate(0, y - 5 * over); g.scale(1, up); g.translate(0, -y); draw(); g.restore(); };
        g.save(); g.translate(x, Y + Math.sin(t * 1.5) * 1.6 + 36 * (1 - rise)); g.translate(-46 * nose, 60 * dive * dive); g.rotate(-0.95 * Math.sin(nose * Math.PI / 2)); g.lineCap = "round";
        const paddle = Math.sin(t * 2.2) * 0.22, tap = smooth(3.5, 4.5, age) * smooth(0, 0.35, Math.sin(t * 0.9)) * Math.max(0, Math.sin(t * 6)) * up; g.save(); g.rotate(Math.sin(t * 1.1) * 0.05); fill(g, OTTER.tail, dark); g.restore();
        turned(-8, () => { for (const [a, q] of [[36, 1], [48, -1]]) { g.save(); g.translate(a, -5); g.rotate(0.3 + paddle * q); fill(g, OTTER.foot, dark); g.restore(); } });
        turned(-16, () => { g.save(); g.translate(-8, -23 - tap * 6); fill(g, OTTER.shell, dim("#F0B4A8")); g.strokeStyle = shadow(0.24); g.lineWidth = 1.3; g.beginPath(); for (const a of [-5, 0, 5]) { g.moveTo(0, 5); g.lineTo(a, -9); } g.stroke(); g.restore(); });
        fill(g, OTTER.body, fur); if (up > 0.02) { g.save(); g.clip(OTTER.body); turned(-19, () => fill(g, OTTER.belly, pale)); g.restore(); }
        turned(-14, () => { g.strokeStyle = dark; g.lineWidth = 6.4; g.beginPath(); g.moveTo(-32, -10); g.quadraticCurveTo(-26, -24, -16, -21 - tap * 6); g.moveTo(12, -12); g.quadraticCurveTo(10, -24, 0, -21 - tap * 6); g.stroke(); });
        g.translate(-55, -6); g.rotate(-0.12 + Math.sin(t * 0.8) * 0.05); dot(g, 10, -13, 4.6, 4.6, dark); fill(g, OTTER.head, fur);
        turned(-19, () => { fill(g, OTTER.muzzle, pale); dot(g, -6, -20, 3.6, 2.8, "#3B2F2C"); g.strokeStyle = "#3B2F2C"; g.lineWidth = 1.8; g.beginPath(); g.arc(5, -8, 3.2, 0.2, Math.PI - 0.5, true); g.moveTo(-3, -12); g.quadraticCurveTo(0, -10, 2, -12); g.stroke(); g.strokeStyle = "rgba(251,250,245,.6)"; g.lineWidth = 1; g.beginPath(); for (const a of [-3, 0, 3]) { g.moveTo(-9, -15 + a * 0.4); g.lineTo(-20, -18 + a * 1.6); } g.stroke(); });
        if (up < 0) { g.save(); g.translate(0, 1); g.scale(1, -up); g.translate(0, 1); fill(g, OTTER.snout, pale); dot(g, -20, -8, 3.2, 2.6, "#3B2F2C"); dot(g, -5, -10, 2, 2.4, "#2F3C45"); g.restore(); }
        g.restore();
      };
      const swim = (g, t) => {
        const wake = smooth(0.4, 1.4, age) * (1 - smooth(DIVE, DIVE + 0.8, age)); splash(g, x - 6, SEA, age - 0.2, 0.6); splash(g, x - 44, SEA, age - DIVE - 0.12, 0.8);
        if (age < DIVE + 2) mirrored(g, x, SEA, 150, 34, 0.26, () => animal(g, t)); g.strokeStyle = foam(0.75 * wake); g.lineWidth = 2.2; g.lineCap = "round"; g.beginPath(); for (const [a, b, w] of [[-4, 2, 56], [10, 8, 34]]) { g.moveTo(x + a - w, SEA + b); g.quadraticCurveTo(x + a, SEA + b + 3, x + a + w, SEA + b); } g.stroke();
      };
      return passing("air", () => { x = from = -90 + Math.random() * 70; age = 0; afloat = (g, t) => { g.save(); g.translate(0, (from - x) * 0.1); swim(g, t); g.restore(); }; }, dt => { age += dt; x -= flow(SEA) * dt; if (age > END) afloat = null; return age > END; }, () => {});
    }

    return {
      van: VAN, cat: { x: 108, y: 731 }, kite: { x: -156, y: bankTop(-156) + 12 }, water: { top: 622, bottom: 704 }, guests: { frog, otter }, hat, rack,
      // What the visitor from far away stops above: the pine between the bridge and the mill.
      lure: () => ({ x: PINE.x, foot: footY(PINE.x), top: footY(PINE.x) - PINE.h }),
      tall: v => [{ l: v.l, r: -500, t: 300 }, { l: -590, r: -305, t: 350 }, { l: -305, r: -180, t: 420 }, { l: 20, r: 280, t: 480 }, { l: 280, r: v.r, t: 430 }, { l: trunkX(v) - 200, r: v.r, t: 290 }],
      layers: [
        { name: "far", top: 260, bottom: 640, paint: hills }, { name: "middle", top: 270, bottom: 660, paint: paintMiddle }, { name: "near", top: 360, bottom: 912, paint: paintNear }
      ],
      after: { middle: river, near(g, t, v) { irises(g, t, v); reeds(g, t, v); willow(g, t, v); } },
      camp(g, t, v) { lights(g, t, [546, 606], [trunkX(v) - 23, 606]); fire(g, t, 196, 732); fishing(g, t); },
      grass: nearY, front(g, t, v) { corner(g, t, v); fireflies(g, t, v); }
    };
  }
};
