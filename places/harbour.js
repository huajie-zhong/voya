// The fishing harbour: a stone quay runs round a small bay to a town stacked up a headland, and a fishing boat comes home.
(window.Places = window.Places || {}).harbour = {
  season: "summer",
  colors: {
    sky1: "- #B9B4E0 #72BEE0 #A3C3DC -", sky2: "- #F4CBC6 #BDE2EC #F2DCCB -", sky3: "- #FDE5D2 #F1F2DE #FDDDAE -",
    sea: "#2B3E78 #86B5C6 #3FA7BC #62AFB4 #6872AE", far: "#46488C #DCCFD8 #BCE2E4 #DCE2CC #C294AE", cape: "#3F4080 #C3B6CF #9FC6CF #B9C4BE #937FAE",
    hill: "#343D6E #94A28E #7BA268 #929F62 #66708C", rock: "#46457E #C2AAAC #BBA892 #C2A282 #86739A", stone: "#50518A #CDBBBE #C6B9AC #CDB79C #9C8AAA",
    back: "#58588F #EBD8D2 #E8DCCD #EDD9BE #B8A5BE", near: "#63639A #F6E8E1 #F3EBDF #F7E9D2 #CBB9CB", grass: "#3F4A78 #9AA58C #86A56C #9AA268 #747B96"
  },
  guests: {
    dawn: ["seal", "pelican", "birds", "fox"], day: ["pelican", "seal", "kite", "birds", "plane"], afternoon: ["seal", "pelican", "kite", "birds"],
    evening: ["pelican", "seal", "lanterns", "fox"], night: ["seal", "owl", "lanterns", "fox"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, hex, mix, css, rng, shape, sprite, cut, pen, dry, curve, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, fall } = Palette;
    const { WHITE, land, strip, beyond, glitter, ripples, fire, lights, smoke, gust, hands, fill, dot, mirrored, passing, reflection, timeline } = Props;
    // Everything stands on flat ground or on flat water, seen from one height: at height y on the screen a thing is s times its size.
    const EYE = 470, DEEP = 900, QUAY = 142, SEA = 172, onQuay = s => EYE + QUAY * s, onSea = s => EYE + SEA * s, sizeAt = (y, k = QUAY) => (y - EYE) / k;
    const VAN = { x: -470, y: 690, z: 1.55 }, CAT = { x: -186, y: 738 };

    // A smooth line through all the points but the first and the last, n steps to each.
    const through = (pts, n) => curve(pts, n).slice(n, -n - 1);
    // The edge of the quay: along our side, round the end of the bay, and back to the foot of the town.
    const EDGE = through([[-1700, 596], [-1300, 620], [-950, 640], [-700, 652], [-470, 664], [-250, 682], [-40, 702], [160, 713], [340, 707], [480, 685], [580, 650], [632, 612], [642, 583], [614, 563], [560, 553], [490, 549], [420, 548], [360, 548]], 8).map(([x, y]) => { const s = sizeAt(y); return { x, y, s, X: x / s, D: DEEP / s }; });
    const TURN = EDGE.reduce((m, q, i) => q.x > EDGE[m].x ? i : m, 0);
    // The same line so far in from the edge.
    const inside = (i, far) => { const a = EDGE[Math.max(0, i - 1)], b = EDGE[Math.min(EDGE.length - 1, i + 1)], x = b.X - a.X, d = b.D - a.D, n = Math.hypot(x, d), D = EDGE[i].D - x / n * far, s = DEEP / D; return [(EDGE[i].X + d / n * far) * s, onQuay(s)]; };
    const line = pts => pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L"), part = (from, to, f) => EDGE.slice(from, to).map((q, i) => f(q, i + from));

    // ---------- the town ----------
    const WALLS = ["#EDB452", "#E5826A", "#F8E9CC", "#97C1D0", "#F2B3AC", "#D8935F", "#F5D585", "#EADBC8"], ROOFS = ["#C7664A", "#D67F58", "#B35A47", "#A8604F"], SHUT = ["#55866E", "#54829F", "#87584A", "#46989A", "#A5564C"];
    const tone = (h, q = 0.6) => css(mix(hex(h), P.shadow, q * P.night)), glass = () => mix(mix(hex("#6C92A6"), P.sky1, 0.2), P.shadow, 0.5 * P.night + 0.1);
    // Rows from the top of the hill down to the water: [middle, foot, width, height, wall, roof (4 more is a gable, 8 is a terrace), shutters, size].
    const ROWS = [
      [[372, 336, 44, 40, 4, 1, 0], [528, 330, 58, 54, 6, 4, 1], [578, 344, 44, 40, 3, 2, 2]],
      [[322, 402, 50, 60, 2, 0, 1], [374, 390, 46, 74, 0, 5, 0], [438, 384, 74, 56, 7, 1, 4], [506, 386, 50, 80, 1, 7, 0], [566, 392, 64, 58, 2, 3, 3], [628, 412, 50, 72, 0, 1, 2], [684, 430, 56, 54, 4, 7, 1]],
      [[276, 468, 50, 60, 1, 2, 3], [322, 458, 44, 88, 6, 4, 1], [384, 452, 76, 64, 3, 0, 2], [446, 450, 46, 90, 2, 5, 0], [512, 456, 78, 66, 4, 1, 1], [574, 458, 42, 88, 5, 0, 0], [632, 466, 66, 64, 7, 3, 4], [690, 478, 48, 82, 1, 4, 3], [752, 490, 66, 60, 2, 0, 2]],
      [[236, 530, 46, 62, 2, 1, 0], [286, 520, 54, 94, 4, 7, 1], [352, 514, 72, 70, 0, 2, 0], [410, 512, 44, 96, 7, 4, 2], [474, 512, 78, 74, 5, 3, 3], [532, 514, 42, 96, 2, 0, 1], [604, 518, 70, 70, 3, 1, 4], [660, 522, 44, 92, 6, 5, 0], [722, 530, 74, 72, 4, 0, 1], [790, 536, 56, 84, 0, 4, 2], [850, 544, 58, 74, 7, 1, 2]],
      [[212, 569, 42, 66, 6, 0, 2], [262, 569, 58, 118, 1, 4, 1], [329, 569, 74, 84, 2, 2, 0], [394, 569, 52, 132, 0, 0, 4], [474, 546, 104, 98, 4, 3, 2], [612, 546, 50, 88, 2, 5, 3], [668, 547, 58, 116, 3, 2, 1], [732, 550, 62, 78, 1, 8, 0, 1.06], [806, 556, 62, 90, 6, 4, 3, 1.18], [890, 566, 58, 84, 2, 1, 1, 1.42], [994, 586, 58, 82, 5, 5, 0, 1.8]]
    ];
    const LOW = 567, HAZE = [0.2, 0.14, 0.08, 0.03, 0], ALLEY = [566, 546];
    // A shadow falls on the houses behind, not on the sky.
    const onto = (g, draw) => { g.globalCompositeOperation = "source-atop"; draw(); g.globalCompositeOperation = "source-over"; };
    // Lit windows tell where their light falls on the water, if anyone asks.
    function house(g, [x, y, w, h, wall, roof, shut, z = 1], far = 0, lamps) {
      const c = (d, f) => cut(g, d, f, x, y, z, 4), r = rng(x * 7 + y), a = w / 2, flat = roof === 8, gable = roof > 3 && !flat, rise = gable ? w * 0.32 : flat ? 0 : 9 + w * 0.09, hazy = (q, f = 0.6) => css(mix(mix(hex(q), P.shadow, f * P.night), P.sky3, far)), tile = hazy(ROOFS[roof % 4]), top = gable ? ` L0 ${-h - rise}` : "";
      onto(g, () => sides((sd, q) => c(`M${sd * 8 - a} 4 V${-h - 2} H${sd * 8 + a} V4 Z`, shadow(0.13 * q))));
      c(`M${-a} 4 L${-a} ${-h}${top} L${a} ${-h} L${a} 4 Z`, hazy(WALLS[wall]));
      sides((sd, q) => c(`M${sd * a} 4 L${sd * a} ${-h} L${sd * a * 0.52} ${-h - (gable ? rise * 0.48 : 0)} L${sd * a * 0.52} 4 Z`, shadow(0.15 * q)));
      const across = Math.max(1, Math.round((w - 6) / 23)), floors = Math.floor((h - 6) / 31), wide = (w - 8) / across, lit = [], dark = [], leaves = [], shut2 = []; let door = "";
      for (let i = 0; i < floors; i++) for (let j = 0; j < across; j++) {
        const wx = -a + 4 + wide * (j + 0.5), wy = -h + 10 + i * 31, on = 0.05 + r() * 1.3 < P.night, k = r(); if (z > 1 || y > 545 && y < 570) { if (i === floors - 1 && j === x % across) { door = `M${wx - 5.5} 4 V-18 Q${wx} -25 ${wx + 5.5} -18 V4 Z`; if (wy > -42) continue; } }
        if (k < 0.08) continue; if (k < 0.2) { shut2.push(R(wx - 5, wy, 10, 15, 1)); continue; } (on ? lit : dark).push(R(wx - 4.2, wy, 8.4, 14, 1)); if (k < 0.84) leaves.push(R(wx - 9.2, wy - 0.6, 4.2, 15.2), R(wx + 5, wy - 0.6, 4.2, 15.2));
      }
      const some = [...leaves, ...shut2, door].join(" ").trim(); if (some) c(some, hazy(SHUT[shut])); if (dark.length) c(dark.join(" "), css(mix(glass(), P.sky3, far))); if (lit.length) c(lit.join(" "), css(mix(P.window, WHITE, 0.12))); if (lamps) for (const d of lit) { const [a, b] = d.match(/-?[\d.]+/g); lamps.push([x + +a + 3, 2 * LOW - y - b - 14]); }
      if (gable) c(`M${-a - 5} ${-h + 4} L0 ${-h - rise - 4} L${a + 5} ${-h + 4} L${a + 3} ${-h + 9.5} L0 ${-h - rise + 4} L${-a - 3} ${-h + 9.5} Z`, tile);
      else if (flat) { c(R(-a - 2, -h - 5, w + 4, 8, 1), hazy("#F4E6CE")); c(R(-a, -h + 3, w, 3), shadow(0.16)); if (P.snowy) c(R(-a - 2, -h - 9, w + 4, 6, 2), css(P.cap)); return; }
      else { c(`M${-a} ${-h} H${a} V${-h + 6} H${-a} Z`, shadow(0.16)); c(`M${-a - 5} ${-h + 2} L${-a + w * 0.12} ${-h - rise} L${a - w * 0.12} ${-h - rise} L${a + 5} ${-h + 2} Z`, tile); if (far < 0.1) c([0.3, 0.52, 0.72].map(q => { const m = lerp(-a, a, q); return `M${m - 0.8} ${-h} L${m * 0.8 - 0.7} ${-h - rise + 2} L${m * 0.8 + 0.7} ${-h - rise + 2} L${m + 0.8} ${-h} Z`; }).join(" "), shadow(0.14)); }
      if (r() < 0.45) { const m = (r() < 0.5 ? -1 : 1) * a * 0.42; c(R(m - 3.5, -h - rise - 8, 7, 13), hazy("#E9D3B8")); c(R(m - 5, -h - rise - 10, 10, 3), tile); }
      if (P.snowy) c(gable ? `M${-a - 5} ${-h + 1} L0 ${-h - rise - 9} L${a + 5} ${-h + 1} L${a * 0.5} ${-h - rise * 0.42} L0 ${-h - rise} L${-a * 0.5} ${-h - rise * 0.42} Z` : `M${-a - 3} ${-h - 1} L${-a + w * 0.12} ${-h - rise - 5} L${a - w * 0.12} ${-h - rise - 5} L${a + 3} ${-h - 1} Q${a * 0.5} ${-h - rise * 0.5} 0 ${-h - 3} Q${-a * 0.5} ${-h - rise * 0.6} ${-a - 3} ${-h - 1} Z`, css(P.cap));
    }
    const TOWER = { x: 436, y: 322, z: 1.12 }, BELL = { x: TOWER.x, y: TOWER.y - 110 * TOWER.z };
    function church(g) {
      const { x, y, z } = TOWER, c = (d, f) => cut(g, d, f, x, y, z, 4), wall = tone("#F9E9C8"), trim = tone("#DDA768"), tile = tone(ROOFS[0]);
      c("M8 8 L8 -48 L48 -74 L88 -48 L88 8 Z", tone("#F1D3AC")); c("M1 -44 L48 -80 L95 -44 L92 -39 L48 -71 L4 -39 Z", tile); c(E(48, -44, 8), css(P.night > 0.3 ? P.window : glass())); c("M40 8 V-14 Q48 -24 56 -14 V8 Z", tone("#87584A"));
      if (P.snowy) c("M1 -46 L48 -84 L95 -46 Q70 -58 48 -74 Q26 -58 1 -46 Z", css(P.cap));
      onto(g, () => sides((sd, q) => c(R(sd * 8 - 20, -124, 40, 132), shadow(0.12 * q)))); c("M-21 8 L-20 -126 L20 -126 L21 8 Z", wall);
      c(R(-5, -44, 10, 16, 1), css(glass())); c(E(0, -67, 10), trim); c(E(0, -67, 8), css(P.night > 0.2 ? mix(P.window, WHITE, 0.4) : mix(WHITE, P.sky3, 0.3))); c("M-10 -88 V-108 Q0 -122 10 -108 V-88 Z", css(P.night > 0.2 ? mix(hex("#6A4A52"), P.shadow, 0.3) : mix(P.shadow, P.sky1, 0.3))); if (P.night > 0.2) halo(g, x, y - 100 * z, 26, LAMP, 0.6 * P.night);
      sides((sd, q) => c(`M${sd * 21} 8 L${sd * 20} -126 L${sd * 10} -126 L${sd * 10} 8 Z`, shadow(0.19 * q))); c(R(-23, -87, 46, 5, 1), trim); c(R(-24, -130, 48, 7, 1), trim);
      c("M-16 -129 L-15 -142 L15 -142 L16 -129 Z", wall); c("M-19 -141 Q-18 -164 0 -171 Q18 -164 19 -141 Z", tone("#57A08F")); sides((sd, q) => c(`M${sd * 19} -141 Q${sd * 18} -164 0 -171 Q${sd * 9} -160 ${sd * 8} -141 Z`, shadow(0.17 * q))); c(R(-1.4, -186, 2.8, 17), tone("#5E6E78"));
      if (P.snowy) c("M-15 -156 Q-9 -169 0 -173 Q9 -169 15 -156 Q8 -160 2 -157 Q-6 -161 -15 -156 Z", css(P.cap));
    }
    const ridge = x => 562 - 246 * smooth(172, 352, x) - 14 * smooth(330, 440, x) + 114 * smooth(520, 780, x) + 40 * smooth(780, 1200, x) + 5 * Math.sin(x / 47);
    const cypress = (g, x, y, h) => { cut(g, `M${-h * 0.12} 0 Q${-h * 0.17} ${-h * 0.5} 0 ${-h} Q${h * 0.17} ${-h * 0.5} ${h * 0.12} 0 Z`, css(P.leaf1), x, y, 1, 4); sides((sd, q) => cut(g, `M${sd * h * 0.12} 0 Q${sd * h * 0.17} ${-h * 0.5} 0 ${-h} Q${sd * h * 0.05} ${-h * 0.5} ${sd * h * 0.02} 0 Z`, shadow(0.2 * q), x, y, 1, 4)); };
    // An umbrella pine: a bare leaning trunk and a wide flat crown.
    function umbrella(g, x, y, h, lean) {
      const c = (d, f) => cut(g, d, f, x, y, h / 100), t = lean * 14; c(`M-3 4 Q${t * 0.3 - 3} -34 ${t - 2} -62 L${t - 16} -80 L${t - 12} -82 L${t} -66 L${t + 13} -82 L${t + 17} -80 L${t + 3} -58 Q${t * 0.3 + 4} -30 4 4 Z`, css(P.trunk));
      const puffs = [[-30, -78, 26, 12], [30, -79, 27, 12], [-14, -88, 26, 13], [16, -90, 25, 13], [0, -82, 34, 12]]; c(puffs.map(([a, b, p, q]) => E(a + t, b + 5, p, q)).join(" "), css(mix(P.leaf1, P.shadow, 0.24))); c(puffs.map(([a, b, p, q]) => E(a + t, b, p, q)).join(" "), css(P.leaf1));
      sides((sd, q) => c(puffs.slice(0, 4).map(([a, b, p, k]) => E(a + t - sd * 5, b - 4, p * 0.62, k * 0.5)).join(" "), css(P.leaf2, 0.8 * q))); if (P.snowy) c(`M${t - 48} -84 Q${t - 30} -100 ${t} -102 Q${t + 30} -101 ${t + 48} -84 Q${t + 24} -92 ${t} -88 Q${t - 24} -93 ${t - 48} -84 Z`, css(P.cap));
    }
    // ---------- far: the open sea ----------
    function paintFar(g, v) {
      cut(g, land(() => EYE, v), css(P.far), 0, 0, 1, 2);
      for (const [s, q] of [[0.12, 0.16], [0.28, 0.36], [0.55, 0.62], [0.95, 0.86], [1.3, 1]]) cut(g, land(x => onSea(s) + 5 * s * Math.sin(x / 90 / Math.max(0.4, s) + s * 9), v), css(mix(P.far, P.sea, q)), 0, 0, 1, 3);
      const r = rng(73); for (let i = 0; i < 6; i++) dry(g, lerp(v.l, 200, r()), 500 + i * 26, 160 + r() * 240, 6 + i * 2, 0, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.12 : 0.05), 800 + i);
    }
    // ---------- middle: the far headland, the town and the end of the quay ----------
    const surface = (a, b, h) => `M${line(a)} L${line([...b].reverse())} Z`, WALL = part(TURN, EDGE.length, q => q), rim = WALL.map(q => [q.x, q.y]), foot = WALL.map(q => [q.x, q.y + 30 * q.s]);
    const POINT = "M126 600 L132 582 L144 574 L142 562 L160 557 L196 556 L216 541 L430 536 L430 600 Z";
    function cape(g, v) {
      const top = `L-1010 402 Q-900 384 -790 398 Q-700 402 -640 424 Q-560 440 -520 462 Q-470 472 -446 486 L-424 494`; cut(g, `M${v.l} 498 L${v.l} 410 ${top} L${v.l} 498 Z`, css(P.cape)); cut(g, `M${v.l} 498 L${v.l} 446 Q-820 430 -740 446 Q-640 452 -560 482 L-470 494 Z`, css(mix(P.cape, P.sea, 0.14)));
    }
    function paintMiddle(g, v) {
      cape(g, v); const up = []; for (let x = 172; x <= v.r + 20; x += 12) up.push([x, ridge(x)]); cut(g, `M166 574 L${line(up)} L${v.r + 20} 574 Z`, css(P.hill)); if (P.snowy) cut(g, strip(ridge, -2, 9, { l: 640, r: v.r }), css(P.cap));
      const r = rng(63); for (let i = 0; i < 12; i++) { const x = 640 + i * 46 + r() * 20, w = 24 + r() * 26; cut(g, `M${-w} 3 Q${-w * 0.8} ${-w * 0.5} 0 ${-w * 0.52} Q${w * 0.8} ${-w * 0.5} ${w} 3 Z`, css(i % 2 ? P.leaf2 : mix(P.hill, P.light, 0.2), 0.7), Math.round(x), Math.round(ridge(x) + 22 + r() * 40)); }
      cut(g, POINT, css(P.rock)); cut(g, "M126 600 L132 582 L144 574 L142 562 L160 557 L166 570 L156 584 L162 600 Z", css(P.light, 0.24)); cut(g, "M126 600 L132 582 L150 580 L230 582 L230 600 Z", css(mix(P.rock, P.leaf1, 0.5), 0.8)); umbrella(g, 712, ridge(712) + 6, 80, -0.7); umbrella(g, 790, ridge(790) + 6, 102, 0.5); for (const [i, x] of beyond(v, 960, 150).entries()) if (x > 0) umbrella(g, x, ridge(x) + 6, 90 + i * 17 % 40, i % 2 - 0.4);
      cypress(g, 340, 352, 60); cypress(g, 612, 372, 66); cypress(g, 600, 366, 48);
      ROWS.forEach((row, i) => {
        if (i === 1) church(g); if (i === 2) { cypress(g, 262, 440, 54); cypress(g, 722, 440, 70); } if (i === 3) cypress(g, 562, 492, 70);
        if (i === 4) { const [x, y] = ALLEY, step = tone("#EFE0C8"); cut(g, `M${x - 40} ${y + 4} L${x - 30} ${y - 66} L${x + 30} ${y - 66} L${x + 40} ${y + 4} Z`, tone("#C98F6C")); cut(g, `M${x - 20} ${y + 4} L${x - 12} ${y - 56} L${x + 12} ${y - 56} L${x + 20} ${y + 4} Z`, step); for (let j = 1; j < 8; j++) pen(g, `M${-19 + j} 0 H${19 - j}`, shadow(0.2), 1.6, x, y - j * 7.4, 1, 1); }
        for (const h of row) house(g, h, HAZE[i]);
      });
      cut(g, `M${v.r + 20} 541 L408 541 L${line([...rim].reverse())} L${v.r + 20} ${EDGE[TURN].y} Z`, css(P.back));
      cut(g, surface(rim, foot), css(P.stone)); cut(g, surface(WALL.map(q => [q.x, q.y + 21 * q.s]), foot), css(mix(P.stone, P.leaf1, 0.45))); coping(g, TURN, EDGE.length - 1);
      paintMirror(g.getTransform().a);
    }
    // ---------- the bay ----------
    const BAY = { l: 150, r: 700, h: 150 }; let mirror = null;
    const water = shape(`M-1800 470 L150 470 L166 574 L${LOW - 150} ${LOW} L${line([...foot].reverse())} L${EDGE[TURN].x.toFixed(1)} 760 L-1800 760 Z`, 0, 0, 1, 0);
    // What stands at the water again, upside down about its foot, kept as a picture so the water can bend it row by row.
    function paintMirror(k) {
      const c = Object.assign(document.createElement("canvas"), { width: Math.ceil((BAY.r - BAY.l) * k), height: Math.ceil(BAY.h * k) }), g = c.getContext("2d"), lamps = []; g.setTransform(k, 0, 0, -k, -BAY.l * k, LOW * k);
      cut(g, POINT, css(P.rock)); for (const i of [3, 4]) for (const h of ROWS[i]) if (h[0] < 700) house(g, h, 0, i === 4 && h[0] < 600 ? lamps : null); cut(g, "M424 546 L700 546 L700 568 L424 568 Z", css(P.stone));
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = css(P.sea, 0.14 + 0.16 * P.night); g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = "source-over"; g.setTransform(k, 0, 0, k, -BAY.l * k, -LOW * k); for (const [x, y] of [...lamps, ...LAMPS.slice(1).map(([x, y, s]) => [x - 34 * s, y + 40 * s])]) for (const [w, h, q] of [[6, 26, 0.26], [3.2, 13, 0.62]]) cut(g, E(0, h * 0.4, w, h * (0.7 + x * 7 % 5 * 0.2)), css(P.window, q * P.night), Math.round(x), Math.round(y)); mirror = c;
    }

    // ---------- near: the quay ----------
    function coping(g, from, to) {
      const out = part(from, to + 1, q => [q.x, q.y]), inn = part(from, to + 1, (q, i) => inside(i, 24)); cut(g, surface(out, inn), css(P.snowy ? P.cap : mix(P.near, P.light, 0.5)), 0, 0, 1, 2);
      let d = "", run = 0; for (let i = from + 1; i <= to; i++) { run += Math.hypot(EDGE[i].X - EDGE[i - 1].X, EDGE[i].D - EDGE[i - 1].D); if (run > 46) { run = 0; const [a, b] = inside(i, 24); d += `M${EDGE[i].x.toFixed(1)} ${EDGE[i].y.toFixed(1)} L${a.toFixed(1)} ${b.toFixed(1)} `; } } if (d) pen(g, d, shadow(0.17), 1.6, 0, 0, 1, 1);
    }
    // [across, foot, size]: one by the van, the others round the bay.
    const LAMPS = [[-262, 694], [622, 662], [672, 588]].map(([x, y]) => [x, y, sizeAt(y)]);
    function lamp(g, [x, y, s]) {
      const c = (d, f) => cut(g, d, f, x, y, s, 3), iron = css(mix(hex("#43525C"), P.shadow, 0.4 * P.night)); if (P.night > 0.05) { halo(g, x, y - 92 * s, 44 * s, LAMP, 0.75 * P.night); cut(g, E(0, 0, 46 * s, 9 * s), css(P.window, 0.2 * P.night), Math.round(x), Math.round(y)); }
      fall(g, x, y + 1, 7 * s, 8 * s); c("M-5 2 L-4 -9 L-2 -12 L-1.6 -84 L1.6 -84 L2 -12 L4 -9 L5 2 Z", iron); c("M-5.4 -86 L-4 -100 L4 -100 L5.4 -86 Z", css(mix(P.window, WHITE, 0.28))); c("M-8 -99 L0 -107 L8 -99 Z M-6 -87 L6 -87 L5 -83 L-5 -83 Z", iron); if (P.snowy) c("M-8 -100 Q0 -112 8 -100 Z", css(P.cap));
    }
    function bollard(g, x, y, s) { const c = (d, f) => cut(g, d, f, x, y, s, 2), iron = css(mix(hex("#46535E"), P.shadow, 0.4 * P.night)); fall(g, x, y, 11 * s, 9 * s); c("M-9 2 L-7 -3 L-6 -14 L6 -14 L7 -3 L9 2 Z", iron); c("M-9 -13 Q-10 -20 0 -20.5 Q10 -20 9 -13 Q0 -11 -9 -13 Z", iron); c("M-7 -16 Q-4 -19 3 -19 Q-3 -17.4 -7 -16 Z", css(P.light, 0.3)); if (P.snowy) c("M-9 -16 Q-7 -23 0 -23 Q8 -23 9 -16 Q4 -19 0 -17 Q-5 -19 -9 -16 Z", css(P.cap)); }
    // A pot for lobsters: net and laths over three hoops.
    function pot(g, x, y, s) {
      const c = (d, f) => cut(g, d, f, x, y, s, 3), lath = tone("#D8AC72", 0.5), body = "M-25 0 V-13 Q-25 -25 -13 -25 H13 Q25 -25 25 -13 V0 Z"; c(body, tone("#A07D5C", 0.55)); sides((sd, q) => c(`M${sd * 25} 0 V-13 Q${sd * 25} -25 ${sd * 13} -25 H${sd * 4} V0 Z`, shadow(0.14 * q)));
      pen(g, "M-22 -3 L-6 -23 M-12 -3 L4 -23 M-2 -3 L14 -23 M8 -3 L22 -20 M22 -3 L6 -23 M12 -3 L-4 -23 M2 -3 L-14 -23 M-8 -3 L-22 -20", css(mix(hex("#F1E3C4"), P.shadow, 0.5 * P.night), 0.55), 0.9 * s, x, y, s, 1);
      for (const a of [-25, -2, 21]) c(`M${a} 0 V-13 Q${a} -26 ${a / 2 + 0.6} -27 H${a / 2 + 4.6} Q${a + 4} -25 ${a + 4} -13 V0 Z`, lath); c(R(-28, -3.4, 56, 5, 1), lath); c(R(-25, -15, 50, 2.4), lath); if (P.snowy) c("M-24 -17 Q-22 -30 -11 -29 H11 Q22 -30 24 -17 Q8 -23 0 -21 Q-8 -23 -24 -17 Z", css(P.cap));
    }
    function parasol(g, x, y, s, col) { const c = (d, f) => cut(g, d, f, x, y, s, 3); fall(g, x, y, 20 * s, 14 * s); c(R(-1, -44, 2, 44), tone("#8A6E52")); c("M-12 -14 H12 V-11.5 H-12 Z", tone("#F4ECDB")); c("M-26 -34 Q-20 -50 0 -52 Q20 -50 26 -34 Q13 -38 0 -35 Q-13 -38 -26 -34 Z", tone(col, 0.5)); c("M-9 -36 Q-8 -48 0 -52 Q8 -48 9 -36 Q0 -34 -9 -36 Z", tone("#FBFAF5", 0.5)); sides((sd, q) => c(`M${sd * 26} -34 Q${sd * 20} -50 0 -52 Q${sd * 14} -46 ${sd * 13} -37 Z`, shadow(0.15 * q))); if (P.snowy) c("M-21 -42 Q-12 -55 0 -55 Q12 -55 21 -42 Q10 -46 0 -44 Q-10 -46 -21 -42 Z", css(P.cap)); }
    const FISH = "M-13 0 Q-4 -7 8 -4.6 Q14 -2 15 0 Q14 2 8 4.6 Q-4 7 -13 0 Z M-11 0 L-20 -6.5 L-18 0 L-20 6.5 Z", BUCKET = { x: -118, y: 746 };
    function paintNear(g, v) {
      const edge = part(0, TURN + 1, q => [q.x, q.y]); cut(g, `M${v.l} 960 L${v.l} ${EDGE[0].y} L${line(edge)} L${v.r + 20} ${EDGE[TURN].y} L${v.r + 20} 960 Z`, css(P.back)); coping(g, 0, TURN);
      const lane = part(0, EDGE.length, (q, i) => inside(i, 120)); cut(g, `M${v.l} 960 L${line(lane)} L${v.r + 20} 541 L${v.r + 20} 960 Z`, css(P.near));
      const r = rng(41); for (let i = 0; i < 7; i++) dry(g, lerp(v.l, v.r, (i + r()) / 7), 790 + r() * 90, 180 + r() * 200, 12 + r() * 8, 0.01, i % 2 ? css(P.light, 0.22) : shadow(0.035), 820 + i);
      for (const [x, y, w] of [[720, 640, 26], [660, 720, 34], [780, 606, 20], [-560, 742, 30], [-820, 716, 30], [470, 742, 30], [40, 768, 34], [-880, 850, 40], [560, 850, 44]]) cut(g, `M${-w} 0 L${-w * 0.8} -7 L${w * 0.9} -8 L${w} 1 L${w * 0.7} 6 L${-w * 0.86} 6 Z`, shadow(0.045), x, y, 1, 4);
      { const c = (d, f) => cut(g, d, f, 732, 550, 1, 2); for (let i = 0; i < 6; i++) c(`M${-27 + i * 9} -34 H${-18 + i * 9} L${-19.5 + i * 10.6} -22 Q${-25 + i * 10.6} -17 ${-30 + i * 10.6} -22 Z`, i % 2 ? tone("#FBFAF5", 0.5) : tone("#4FA3A0", 0.5)); }
      parasol(g, 748, 588, 0.95, "#D9695F"); parasol(g, 782, 598, 1.02, "#E8B75A"); for (const q of LAMPS) lamp(g, q);
      for (const [x, y, s] of [[66, 731, 1.8], [424, 716, 1.7], [590, 672, 1.4]]) bollard(g, x, y, s);
      pot(g, -850, 676, 1.42); pot(g, -770, 681, 1.45); pot(g, -806, 640, 1.42); cut(g, E(0, -9, 11, 10), tone("#EE8A4E", 0.5), -716, 684); cut(g, E(0, -7, 9, 8), tone("#F2C94C", 0.5), -697, 690);
      laid(g, 812, 676, 1.45);
      { const { x, y } = BUCKET, c = (d, f) => cut(g, d, f, x, y, 1, 3); fall(g, x, y + 1, 17, 9); c("M-14 0 L-18 -26 L18 -26 L14 0 Z", dim("#4F86A8")); for (const [a, h, f] of [[-7, -31, "#8FA9BC"], [1, -33, "#A9BFCB"]]) c(`M${a - 4} -22 L${a - 2} ${h} L${a - 8} ${h - 9} L${a} ${h - 5} L${a + 7} ${h - 10} L${a + 2} ${h} L${a + 5} -22 Z`, dim(f)); c("M-19 -29 L19 -29 L18 -24 L-18 -24 Z", dim("#8FBACB")); sides((sd, q) => c(`M${sd * 14} 0 L${sd * 18} -26 L${sd * 7} -26 L${sd * 6} 0 Z`, shadow(0.18 * q))); }
      if (v.half >= 640) nets(g, v.ox + v.half);
    }
    // A rowing boat out of the water for a coat of paint, on two trestles.
    function laid(g, x, y, s) {
      fall(g, x, y + 2, 66 * s, 10); const c = (d, f) => cut(g, d, f, x, y, s, 3), wood = tone("#8A6E52"); for (const a of [-26, 22]) c(`M${a - 9} 2 L${a - 1} -16 L${a + 3} -16 L${a + 11} 2 L${a + 7} 2 L${a + 1} -11 L${a - 5} 2 Z`, wood);
      c("M-58 -36 Q-30 -29 0 -29 Q34 -29 62 -41 Q58 -20 42 -13 Q0 -8 -44 -13 Q-55 -20 -58 -36 Z", tone("#5B93B4", 0.55)); c("M-58 -36 Q-30 -29 0 -29 Q34 -29 62 -41 L61 -35 Q34 -23 0 -23 Q-30 -23 -57 -30 Z", tone("#F7F0E2", 0.55)); c("M-56 -36 Q-28 -41 2 -40 Q36 -41 58 -40 Q34 -30 0 -30 Q-30 -30 -56 -36 Z", tone("#7A5E45"));
      c("M-48 -14 Q0 -8 44 -14 Q22 -9 0 -9 Q-26 -9 -48 -14 Z", tone("#D9695F", 0.55)); sides((sd, q) => c(sd > 0 ? "M62 -41 Q58 -20 42 -13 L22 -11 Q36 -20 40 -32 Z" : "M-58 -36 Q-55 -20 -44 -13 L-26 -11 Q-38 -20 -40 -31 Z", shadow(0.18 * q))); c("M52 0 L50 -11 L62 -11 L60 0 Z", tone("#3E9391", 0.5)); c("M49.4 -12 H62.6 V-9 H49.4 Z", tone("#D9695F", 0.5)); if (P.snowy) c("M-56 -37 Q-28 -46 2 -45 Q36 -46 60 -42 Q30 -34 0 -35 Q-30 -34 -56 -37 Z", css(P.cap));
    }
    // The nearest thing: a heap of nets with its floats, and the bollard they are tied to, dark against the pale stone.
    function nets(g, x) {
      const c = (d, f, z = 1) => cut(g, d, f, x, 0, 1, 6), deep = (h, q = 0.42) => css(mix(hex(h), P.shadow, q + 0.36 * P.night)), net = mix(mix(hex("#2E7078"), P.shadow, 0.34), P.shadow, 0.4 * P.night);
      c("M-262 960 Q-262 872 -212 850 Q-196 792 -138 782 Q-112 736 -48 730 Q20 716 90 734 L90 960 Z", css(mix(net, P.shadow, 0.28))); c("M-236 960 Q-232 890 -176 866 Q-150 812 -96 806 Q-60 760 0 764 Q50 756 90 770 L90 960 Z", css(net)); c("M-150 960 Q-140 900 -84 884 Q-50 842 14 846 Q54 838 90 850 L90 960 Z", css(mix(net, P.light, 0.1)));
      pen(g, "M-212 850 Q-150 880 -120 960 M-176 820 Q-110 850 -76 930 M-138 782 Q-70 810 -30 900 M-92 752 Q-20 780 20 870 M-40 732 Q20 760 60 850 M-238 890 Q-170 850 -120 858 M-196 930 Q-110 880 -40 894 M-160 806 Q-110 798 -70 826 M-110 762 Q-50 756 -14 786 M-130 960 Q-60 918 40 926", css(mix(net, P.light, 0.3), 0.55), 2, x, 0, 1, 6);
      const rope = "M-222 846 Q-186 838 -170 806 Q-150 776 -118 780 Q-84 782 -66 748 Q-40 722 10 736"; pen(g, rope, tone("#E2CB98", 0.5), 5, x, 0, 1, 6);
      for (const [a, b, q, f] of [[-214, 846, 15, "#EE8A4E"], [-172, 814, 13, "#F2C94C"], [-138, 778, 16, "#EE8A4E"], [-92, 776, 13, "#F4ECDB"], [-62, 744, 16, "#F2C94C"], [-12, 730, 15, "#EE8A4E"]]) { cut(g, E(0, 0, q, q * 0.78), tone(f, 0.5), x + a, b, 1, 4); sides((sd, w) => cut(g, `M${sd * q * 0.2} ${-q * 0.76} Q${sd * q * 0.8} 0 ${sd * q * 0.2} ${q * 0.76} Q${sd * q * 1.02} ${q * 0.6} ${sd * q} 0 Q${sd * q} ${-q * 0.6} ${sd * q * 0.2} ${-q * 0.76} Z`, shadow(0.2 * w), x + a, b, 1, 2)); }
      const b = [x - 292, 896], iron = deep("#2F3C48", 0.3); cut(g, "M-34 60 L-28 -4 L-24 -56 L24 -56 L28 -4 L34 60 Z", iron, ...b); cut(g, "M-36 -52 Q-40 -82 0 -84 Q40 -82 36 -52 Q0 -44 -36 -52 Z", iron, ...b); cut(g, "M-28 -66 Q-18 -78 8 -79 Q-12 -72 -28 -66 Z", css(P.light, 0.26), ...b);
      for (const [y, q] of [[-14, 0], [-25, 1], [-36, 0]]) cut(g, `M-31 ${y} Q0 ${y + 11} 31 ${y} L31 ${y - 9} Q0 ${y + 2} -31 ${y - 9} Z`, tone(q ? "#D6BB84" : "#E6D0A0", 0.5), ...b); pen(g, "M28 -20 Q70 6 116 -8", tone("#E2CB98", 0.5), 9, ...b);
      if (P.snowy) { c("M-196 822 Q-186 788 -138 777 Q-112 731 -48 725 Q20 711 90 729 L90 744 Q50 734 24 744 Q-20 734 -52 750 Q-96 756 -112 786 Q-150 788 -166 810 Q-182 812 -196 822 Z", css(P.cap)); cut(g, "M-36 -66 Q-34 -90 0 -91 Q36 -90 36 -66 Q18 -74 0 -68 Q-18 -76 -36 -66 Z", css(P.cap), ...b); }
    }

    // ---------- boats ----------
    // The hull from stern to bow: [along, half the width, height of the rim]. Worked out in space, then seen from where we stand, so a boat can turn round.
    const HULL = [[-1, 0.66, 21], [-0.84, 0.86, 18.6], [-0.45, 1, 16.6], [0, 1, 16.8], [0.4, 0.88, 19.4], [0.72, 0.55, 24.6], [0.92, 0.2, 30], [1, 0.02, 33]];
    const trace = (g, p, on) => { on ? g.lineTo(...p[0]) : g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p[p.length - 1]); };
    function boat(g, b, x, y, s, yaw, rock, nod) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(rock), sr = Math.sin(rock), tilt = 0.2 * s, near = cy >= 0 ? 1 : -1, W = b.w, L = b.l;
      const at = (a, w, u) => { const U = u * cr + w * sr + a * nod, B = w * cr - u * sr; return [x + s * (a * cy + B * sy), y - s * U - s * tilt * (a * sy - B * cy)]; };
      const poly = (pts, f) => { g.fillStyle = f; g.beginPath(); for (const q of pts) g.lineTo(...at(...q)); g.fill(); }, rim = (sd, drop = 0) => HULL.map(([a, w, u]) => at(a * L, sd * w * W, u - drop)), keel = sd => HULL.map(([a, w]) => at(a * L * (a > 0 ? 0.86 : 0.95), sd * w * W * 0.74, -1));
      const side = sd => { g.fillStyle = dim(b.hull); g.beginPath(); trace(g, rim(sd)); trace(g, keel(sd).reverse(), true); g.fill(); g.fillStyle = dim(b.band); g.beginPath(); trace(g, rim(sd)); trace(g, rim(sd, 5.5).reverse(), true); g.fill(); };
      const stern = () => { poly([[-L, -0.66 * W, 21], [-L, 0.66 * W, 21], [-L * 0.95, 0.5 * W, -1], [-L * 0.95, -0.5 * W, -1]], dim(b.hull)); poly([[-L, -0.66 * W, 21], [-L, 0.66 * W, 21], [-L, 0.64 * W, 15.5], [-L, -0.64 * W, 15.5]], dim(b.band)); poly([[-L, -0.66 * W, 21], [-L, 0.66 * W, 21], [-L * 0.95, 0.5 * W, -1], [-L * 0.95, -0.5 * W, -1]], shadow(0.14)); };
      side(-near); g.fillStyle = dim("#8A6A4E"); g.beginPath(); trace(g, rim(1)); trace(g, rim(-1).reverse(), true); g.fill();
      if (!b.cabin) { for (const a of [-0.5, 0.05, 0.5]) poly([[a * L, -0.86 * W, 15], [a * L + 7, -0.86 * W, 15], [a * L + 7, 0.86 * W, 15], [a * L, 0.86 * W, 15]], dim("#D9B27C")); }
      else {
        const [a0, a1] = b.cabin, w = W * 0.62, h = 47, end = sy < 0 ? a1 : a0, line = (p, q, wide, col) => { g.strokeStyle = col; g.lineWidth = wide * s; g.beginPath(); g.moveTo(...at(...p)); g.lineTo(...at(...q)); g.stroke(); };
        g.lineCap = "round"; const mast = () => { line([a1 + 13, 0, 12], [a1 + 13, 0, 92], 3, dim("#7A5E45")); line([a1 + 13, 0, 40], [L * 0.86, 0, 66], 2.2, dim("#7A5E45")); line([a1 + 13, 0, 90], [L * 0.97, 0, 32], 0.8, shadow(0.5)); line([a1 + 13, 0, 90], [-L * 0.96, 0, 22], 0.8, shadow(0.5)); const [fx, fy] = at(a1 + 13, 0, 92); g.fillStyle = dim("#D9695F"); g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx - 8 * s, fy + (1 + b.flap) * s, fx - 17 * s, fy + (4 + 2 * b.flap) * s); g.lineTo(fx, fy + 9 * s); g.fill(); };
        const heap = () => { const [hx, hy] = at(-L * 0.68, 0, 18); dot(g, hx, hy, 17 * s, 8 * s, dim("#3F8A86")); for (const [a, c] of [[-9, "#EE8A4E"], [1, "#F2C94C"], [10, "#EE8A4E"]]) dot(g, hx + a * s, hy - (5 - Math.abs(a) * 0.2) * s, 3.4 * s, 3 * s, dim(c)); };
        if (sy > 0) mast(); else heap();
        poly([[end, -w, 8], [end, w, 8], [end, w, h], [end, -w, h]], dim(b.house)); poly([[end, -w, 8], [end, w, 8], [end, w, h], [end, -w, h]], shadow(0.16)); poly([[end, -w * 0.6, 28], [end, w * 0.6, 28], [end, w * 0.6, 41], [end, -w * 0.6, 41]], b.glass);
        poly([[a0, near * w, 8], [a1, near * w, 8], [a1, near * w, h], [a0, near * w, h]], dim(b.house)); for (const q of [0.14, 0.56]) { const c0 = lerp(a0, a1, q), c1 = lerp(a0, a1, q + 0.3); poly([[c0, near * w, 28], [c1, near * w, 28], [c1, near * w, 41], [c0, near * w, 41]], b.glass); }
        const roof = u => [[a0 - 5, -w - 3, u], [a1 + 7, -w - 3, u], [a1 + 7, w + 3, u], [a0 - 5, w + 3, u]]; poly(roof(h), dim(b.band)); poly(roof(h + 4), dim(b.roof)); poly([[a0 - 5, near * (w + 3), h], [a1 + 7, near * (w + 3), h], [a1 + 7, near * (w + 3), h + 4], [a0 - 5, near * (w + 3), h + 4]], dim(b.roof)); if (sy > 0) heap(); else mast();
      }
      if (sy > 0) { side(near); stern(); } else side(near);
    }
    const foam = a => css(mix(P.sea, WHITE, 0.72), a);
    function afloat(g, b, x, y, yaw, rock, nod, heave) { const s = sizeAt(y, SEA), low = y + 0.2 * s * s * b.w * 0.74 * Math.abs(Math.cos(yaw)); mirrored(g, x, low, b.l * 1.2 * s, 46 * s, 0.4, () => boat(g, b, x, y + heave * s, s, yaw, rock, nod)); }
    const MOORED = [
      { x: 590, y: 603, yaw: 2.95, l: 46, w: 17, hull: "#4F86A8", band: "#FBFAF5", p: 0.4, v: 1.25 }, { x: 556, y: 625, yaw: 3.3, l: 52, w: 19, hull: "#D9695F", band: "#F4ECDB", cabin: [-26, 2], house: "#F4ECDB", roof: "#4FA3A0", p: 2.1, v: 1.02 }, { x: 528, y: 651, yaw: 2.86, l: 42, w: 17, hull: "#E8B75A", band: "#5C8A74", p: 4, v: 1.4 }
    ];
    // Every hull has its own beat: a longer boat rocks more slowly.
    function moored(g, t, from, to) { for (const b of MOORED) if (b.y >= from && b.y < to) { b.flap = Math.sin(t * 5 + b.p); b.glass = css(mix(glass(), P.window, P.night)); afloat(g, b, b.x + 1.6 * Math.sin(t * 0.3 + b.p), b.y, b.yaw + 0.03 * Math.sin(t * 0.23 + b.p), 0.07 * Math.sin(t * b.v + b.p), 0.018 * Math.sin(t * b.v * 0.8 + b.p * 2), 1.2 * Math.sin(t * b.v * 0.9 + b.p + 1)); } }

    // ---------- the fishing boat ----------
    // Its way in and out over the water, [across, away], in units at size 1; it stops at the tenth point.
    const ROUTE = through([[-7000, 8600], [-5200, 7700], [-2900, 6400], [-1500, 4700], [-560, 3000], [-120, 1900], [-40, 1300], [-20, 1000], [30, 800], [130, 700], [226, 672], [320, 706], [372, 820], [322, 940], [200, 1010], [20, 1180], [-160, 1800], [-640, 3000], [-1600, 4700], [-3000, 6400], [-5300, 7700], [-7000, 8600]], 16);
    ROUTE.forEach((q, i) => q.push(i ? ROUTE[i - 1][2] + Math.hypot(q[0] - ROUTE[i - 1][0], q[1] - ROUTE[i - 1][1]) : 0));
    const FAR = ROUTE[ROUTE.length - 1][2], STOP = ROUTE[9 * 16][2];
    const along = d => { const p = ROUTE; d = clamp(d, 0, FAR - 1); let a = 0, b = p.length - 1; while (b - a > 1) { const m = (a + b) >> 1; p[m][2] > d ? b = m : a = m; } const q = (d - p[a][2]) / (p[b][2] - p[a][2]); return [lerp(p[a][0], p[b][0], q), lerp(p[a][1], p[b][1], q)]; };
    // It runs evenly, loses way over the last stretch, lies at the quay, and gathers way again.
    const KNOTS = 100, SLOW = 1200, WAY = 2 * SLOW / KNOTS, STAY = 46, AWAY = 14, IN = STOP / KNOTS + WAY / 2, OUT = (FAR - STOP) / KNOTS + WAY / 2, ROUND = IN + STAY + OUT + AWAY;
    const gather = q => q < WAY ? KNOTS * q * q / (2 * WAY) : SLOW + KNOTS * (q - WAY);
    // How far along it is, how fast against its full speed, and how long it has lain at the quay.
    function trip(t) { const rest = (t + IN - 36) % ROUND - IN, run = rest < 0 ? -rest : Math.max(0, rest - STAY); return { d: STOP + (rest < 0 ? -1 : 1) * gather(run), v: Math.min(1, run / WAY), rest: rest < STAY ? rest : -1 }; }
    const HOME = { l: 74, w: 25, hull: "#3A6486", band: "#FBFAF5", cabin: [-34, 6], house: "#F2C24C", roof: "#D9695F" }, POST = { x: 424, y: 716 - 26 };
    const spot = ([X, D]) => { const s = DEEP / D; return [X * s, onSea(s), s]; };
    function comingHome(g, t, far) {
      const { d, v, rest } = trip(t), here = along(d); if (here[1] > 6300 !== far) return; const a = along(d - 6), b = along(d + 6), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]), [x, y, s] = spot(here), cy = Math.cos(yaw), sy = Math.sin(yaw);
      // The wake: two lines that spread from where it has been.
      if (v > 0.05) { g.lineCap = "round"; for (const [spread, wide, a] of [[3.4, 3, 0.6], [1.3, 2.4, 0.4]]) { g.strokeStyle = foam(a * v); g.lineWidth = Math.max(0.7, wide * s); g.beginPath(); for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) { const q = along(d + 40 - i * 26), n = along(d + 34 - i * 26), l = Math.hypot(q[0] - n[0], q[1] - n[1]) || 1, w = sd * (8 + i * spread * 2.4), [px, py] = spot([q[0] - (q[1] - n[1]) / l * w, q[1] + (q[0] - n[0]) / l * w]); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } }
      HOME.flap = Math.sin(t * 6); HOME.glass = css(mix(glass(), P.window, P.night)); const swell = 0.4 + 0.6 * v; afloat(g, HOME, x, y, yaw, 0.05 * Math.sin(t * 0.86) * (1.2 - 0.4 * v), 0.022 * Math.sin(t * 1.3) * swell + 0.02 * v, 1.3 * Math.sin(t * 1.05));
      if (P.night > 0.05) { dot(g, x + s * 19 * cy, y - s * 94, 2.6 * s + 0.6, 2.6 * s + 0.6, css(mix(P.window, WHITE, 0.4), P.night)); halo(g, x + s * 19 * cy, y - s * 94, 13 * s + 4, hex("#FFC98A"), 0.8 * P.night); }
      if (rest > 0) { const a = Math.min(1, rest * 2, (STAY - rest) * 2), bow = [x + s * 70 * cy, y - s * 29 - s * s * 0.2 * 70 * sy]; g.save(); g.globalAlpha = a; g.strokeStyle = dim("#EBDCB8"); g.lineWidth = 2.4; g.beginPath(); g.moveTo(...bow); g.quadraticCurveTo((bow[0] + POST.x) / 2, Math.max(bow[1], POST.y) + 12 + 2 * Math.sin(t * 0.9), POST.x, POST.y); g.stroke(); g.restore(); }
    }
    // Gulls hang over the stern while it runs, and circle higher when it lies still.
    function gull(g, x, y, z, dir, lift, lean) {
      g.save(); g.translate(x, y); g.scale(dir * z, z); g.rotate(lean); const wing = (sd, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(3, -1); g.quadraticCurveTo(sd * 9 + 3, -11 * lift - 4, sd * 14 + 1, -10 * lift - 2); g.quadraticCurveTo(sd * 22, -8 * lift - 1, sd * 29 - 5, -4 * lift + 3); g.quadraticCurveTo(sd * 18 - 3, -4 * lift + 1, sd * 12 - 4, -5 * lift + 3); g.quadraticCurveTo(sd * 5 - 3, -2 * lift + 3, -4, 3); g.fill(); };
      wing(-1, dim("#C2D0DB")); g.fillStyle = dim("#FBFAF5"); g.beginPath(); g.moveTo(11, -1); g.quadraticCurveTo(6, -5, -3, -2.4); g.lineTo(-12, -0.6); g.lineTo(-11, 2); g.quadraticCurveTo(3, 6, 11, -1); g.fill(); g.fillStyle = dim("#F2A24C"); g.fillRect(10, -2, 4.4, 1.8); wing(1, dim("#E3EBF0")); g.restore();
    }
    function gulls(g, t) {
      const day = 1 - smooth(0.4, 0.75, P.night); if (day <= 0) return; const { d, rest } = trip(t), still = rest > 0 ? smooth(0, 5, rest) * smooth(0, 5, STAY - rest) : 0;
      const where = (i, t) => { const q = along(trip(t).d - (1 - still) * (52 + i * 27)), a = t * (0.5 + i * 0.05) + i * 1.9, w = lerp(30, 110, still); return spot([q[0] + Math.cos(a) * w * (0.8 + i * 0.12), q[1] + Math.sin(a) * w]).concat(104 + i * 21 % 50 + 14 * Math.sin(t * 0.7 + i * 2.2) + 40 * still); };
      g.save(); g.globalAlpha = day * smooth(6900, 6000, along(d)[1]); for (let i = 0; i < 5; i++) { const [x, y, s, up] = where(i, t), [x1, y1, s1, up1] = where(i, t + 0.12), vx = x1 - x, beat = smooth(-0.25, 0.25, Math.sin(t * 0.8 + i * 2.4)); gull(g, x, y - up * s, Math.max(0.16, 0.86 * s), vx < 0 ? -1 : 1, lerp(0.5, 0.35 + 0.85 * Math.sin(t * 13 + i * 1.7), beat), clamp((y1 - up1 * s1 - y + up * s) * 0.2, -0.3, 0.3)); } g.restore();
    }

    function sea(g, t, v, orbX) { glitter(g, t, v, orbX, 480, 7); g.save(); g.globalAlpha = 0.7; ripples(g, t, v, [[478, 0.2, 0.05, 0.5], [489, 0.4, 0.04, 0.6], [507, 0.6, 0.03, 0.7], [534, 0.9, 0.024, 0.7]]); g.restore(); comingHome(g, t, true); }
    function bay(g, t, v) {
      g.save(); g.clip(water); reflection(g, mirror, t, { x: BAY.l, y: LOW, w: BAY.r - BAY.l, h: BAY.h }, { bend: [0.4, 6.5], rows: 24, fade: [0.94, 0.42] }); g.globalAlpha = 0.8; ripples(g, t, v, [[574, 0.8, 0.02, 0.6], [606, 1, 0.017, 0.6], [648, 1.3, 0.014, 0.55], [691, 1.6, 0.011, 0.5]]); g.restore();
      const y = spot(along(trip(t).d))[1]; moored(g, t, 0, y); comingHome(g, t, false); moored(g, t, y, 999); gulls(g, t); ringing(g, t); vane(g, t, v); hands(g, TOWER.x, TOWER.y - 67 * TOWER.z, 7.4); washing(g, t, v); smoke(g, 384, 292, t, 5, 0.55); if (swimmer) swimmer(g, t);
    }

    // ---------- small things that move in the town ----------
    const BRONZE = sprite("M-6 6 Q-5 -7 0 -8 Q5 -7 6 6 L7.5 8 L-7.5 8 Z", 1, 1), VANE = sprite("M-14 0 Q-4 -7 8 -4 L14 0 L8 4 Q-4 7 -14 0 Z M-12 0 L-20 -6 L-20 6 Z", 1, 1);
    // The bell rings the boat home: eight swings, each a little smaller.
    function ringing(g, t) { const q = trip(t).rest + 6, a = q > 0 && q < 11 ? 0.75 * Math.exp(-q * 0.2) * Math.sin(q * 4.4) : 0; g.save(); g.translate(BELL.x, BELL.y - 6); g.rotate(a); g.translate(0, 10); dot(g, Math.sin(-a) * 4, 9, 2, 2, tone("#5E4A3A", 0.4)); fill(g, BRONZE, tone("#D9A84E", 0.4)); g.restore(); }
    function vane(g, t, v) { const w = gust(TOWER.x, t, v.wind); g.save(); g.translate(TOWER.x, TOWER.y - 184 * TOWER.z); g.scale(0.86 + 0.14 * Math.sin(t * 0.4) - 0.1 * w, 1); fill(g, VANE, tone("#E8B75A", 0.4)); g.restore(); }
    // [from, to] of each line, and what hangs on it: [where, width, length, colour].
    const LINES = [{ a: [527, 470], b: [588, 474], hang: [[0.16, 9, 17, "#FBFAF5"], [0.36, 10, 12, "#E98A84"], [0.58, 12, 19, "#6FB7C2"], [0.82, 8, 13, "#F2C94C"]] }, { a: [706, 440], b: [758, 440], posts: 26, hang: [[0.14, 11, 20, "#6FB7C2"], [0.38, 11, 15, "#FBFAF5"], [0.62, 10, 19, "#E98A84"], [0.86, 9, 14, "#FBFAF5"]] }];
    function washing(g, t, v) {
      for (const { a, b, hang, posts } of LINES) { if (posts) { g.fillStyle = tone("#8A6E52"); for (const [x, y] of [a, b]) g.fillRect(x - 1, y - 2, 2, posts); } const at = q => [lerp(a[0], b[0], q), lerp(a[1], b[1], q) + 14 * q * (1 - q)]; g.strokeStyle = tone("#5E4A3A"); g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(...at(i / 8)); g.stroke();
        for (const [q, w, h, c] of hang) { const [x, y] = at(q), force = clamp(gust(x, t, v.wind), 0.1, 2.2), n = Math.sqrt(420 / h), lean = 0.09 * force * force + 0.09 * force * Math.sin(t * n * 0.5 + q * 9), flick = 1.4 * force * Math.sin(t * n + q * 7); g.fillStyle = tone(c, 0.5); g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y + 0.4); g.quadraticCurveTo(x + w / 2 + h * lean * 0.4, y + h * 0.5, x + w / 2 + h * lean + flick, y + h * Math.cos(lean)); g.lineTo(x - w / 2 + h * lean + flick * 0.7, y + h * Math.cos(lean) + 0.6); g.quadraticCurveTo(x - w / 2 + h * lean * 0.4, y + h * 0.5, x - w / 2, y); g.fill(); } }
    }

    // ---------- the cat's sou'wester, and what is on the van ----------
    const HAT = {
      brim: sprite("M-34 6 Q-30 -8 -17 -13 Q0 -20 17 -13 Q30 -8 34 6 Q22 -5 9 -7.6 Q0 -9 -9 -7.6 Q-22 -5 -34 6 Z", 1, 1.5), top: sprite("M-18.6 -11 Q-20 -26 -9 -30.6 Q0 -33.4 9 -30.6 Q20 -26 18.6 -11 Q0 -20 -18.6 -11 Z", 1, 1.5), band: sprite("M-18.6 -11 L-18.8 -15.4 Q0 -24.4 18.8 -15.4 L18.6 -11 Q0 -20 -18.6 -11 Z", 1, 1),
      seams: sprite("M-0.8 -32 L0.8 -32 L0.8 -21 L-0.8 -21 Z M-10 -29.6 Q-10.6 -24 -10.4 -18.6 L-8.9 -19.2 Q-9.2 -24 -8.4 -30 Z M10 -29.6 Q10.6 -24 10.4 -18.6 L8.9 -19.2 Q9.2 -24 8.4 -30 Z M-30 0 Q-22 -9 -9 -11.6 Q0 -13 9 -11.6 Q22 -9 30 0 Q21 -7.6 9 -10 Q0 -11.4 -9 -10 Q-21 -7.6 -30 0 Z", 1, 1)
    };
    function hat(g) { g.save(); g.translate(0.5, -1); g.rotate(-0.05); fill(g, HAT.brim, dim("#F0BE38")); fill(g, HAT.top, dim("#F6CD4B")); fill(g, HAT.band, dim("#D9A02C")); fill(g, HAT.seams, dim("#D9A02C")); g.restore(); }
    function rack(c) {
      c("M-60 -66 V-76 Q-60 -86 -50 -86 H-32 Q-22 -86 -22 -76 V-66 Z", "#A07D5C"); for (const a of [-55, -47, -39, -31]) c(`M${a} -67 L${a + 9} -85 L${a + 10.4} -85 L${a + 1.4} -67 Z M${a + 9} -67 L${a} -85 L${a + 1.4} -85 L${a + 10.4} -67 Z`, "#CDB48E"); for (const a of [-61, -42.6, -24.4]) c(`M${a} -66 V-76 Q${a} -87.4 ${(a - 41) / 2} -88 H${(a - 41) / 2 + 3.4} Q${a + 3.4} -87 ${a + 3.4} -76 V-66 Z`, "#D8AC72"); c(R(-63, -68.6, 44, 3.2, 1), "#D8AC72"); c(R(-61, -78, 40, 1.8), "#D8AC72");
      for (const [x, y, r, f] of [[-13, -72.4, 6.6, "#EE8A4E"], [-2, -70.6, 4.8, "#F2C94C"], [7, -70, 4.2, "#EE8A4E"]]) { c(E(x, y, r, r * 0.95), f); c(R(x - r * 0.98, y - 0.9, r * 1.96, 1.8), "#FBF3E0"); } c("M-74 -65 L38 -67.4 L38 -65.8 L-74 -63.4 Z M36 -69 Q46 -71.4 53 -68.6 Q46 -64.8 36 -65.4 Z", "#C99A5E");
    }

    // ---------- passers-by ----------
    const ring = (g, x, y, age, life, r) => { const q = age / life; if (q < 0 || q > 1) return; g.strokeStyle = foam(0.85 * smooth(0, 0.08, q) * (1 - q)); g.lineWidth = 2.2; g.beginPath(); g.ellipse(x, y, 8 + r * Math.sqrt(q), 2.4 + r * 0.26 * Math.sqrt(q), 0, 0, TAU); g.stroke(); };
    // Drops fly up and fall back under gravity.
    const drops = (g, x, y, age, up, n = 8) => { if (age < 0 || age > 1.4) return; g.fillStyle = foam(1); g.beginPath(); for (let i = 0; i < n; i++) { const a = i - (n - 1) / 2, h = (up - Math.abs(a) * up * 0.15) * age - 260 * age * age, px = x + a * 9 * (0.4 + age * 1.6); if (h > 0) { g.moveTo(px + 2.4, y - h); g.arc(px, y - h, 2.4, 0, TAU); } } g.fill(); };
    const HERRING = sprite(FISH, 1, 1), herring = (g, x, y, a, z = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); fill(g, HERRING, dim("#B9CDD8")); g.fillStyle = dim("#7793A6"); g.beginPath(); g.moveTo(-12, -0.6); g.quadraticCurveTo(-2, -7, 14, -1.4); g.quadraticCurveTo(0, -3, -12, -0.6); g.fill(); dot(g, 9.4, -1, 1.2, 1.2, "#2F3C45"); g.restore(); };
    const PELICAN = {
      body: sprite("M-38 -17 Q-36 -36 -14 -44 Q8 -50 19 -38 Q25 -24 12 -13 Q-4 -5 -20 -9 Q-31 -11 -38 -17 Z", 1, 2), tail: sprite("M-30 -24 L-50 -15 L-47 -9 L-26 -11 Z", 1, 1.5), folded: sprite("M-49 -13 Q-38 -36 -16 -41 Q2 -43 7 -32 Q3 -20 -12 -16 Q-30 -11 -49 -13 Z", 1, 2), tips: sprite("M-49 -13 Q-38 -26 -22 -28 Q-15 -20 -25 -15.6 Q-36 -12 -49 -13 Z", 1, 1),
      head: sprite("M-9 3 Q-12 -9 -1 -11 Q10 -11 13 -3 Q12 5 4 7 Q-6 8 -9 3 Z", 1, 1), tuft: sprite("M-6 -8 Q-16 -10 -20 -4 Q-14 -3 -8 0 Z", 1, 1), bill: sprite("M9 -6 Q32 -3 57 2 Q61 4 57 7 L54 4.6 Q30 3 9 3 Z", 1, 1), foot: sprite("M-5 0 L9 0 L5 -3 L0 -4 Z", 1, 0.6)
    };
    // It glides in with a fish in its bill, lands on the bollard, tips the fish down its neck, has a look at the cat and flies off over the sea.
    function pelican(stage) {
      const X = 66, Y = 731 - 20.5 * 1.8, Z = 1.16, plan = [["fly", 4.2], ["fold", 0.6], ["rest", 1.1], ["turn", 0.4], ["show", 1.5], ["gulp", 3], ["shake", 0.8], ["look", 2.6], ["crouch", 0.35], ["off", 9]], show = timeline(); let from;
      return passing("ground", () => { show.start(plan); from = stage.view.ox - stage.view.half - 130; }, dt => show.step(dt) || show.act === 9 && X - 50 * show.time - 80 * show.time ** 2 < stage.view.ox - stage.view.half - 140, (g, t) => {
        const { act, time } = show, [what, last] = plan[act], u = time / last, white = dim("#F8F2E6"), grey = dim("#8E8A8C"), dark = dim("#4C4B55"), bill = dim("#EDA94A"), skin = dim("#F4BE72"), flying = what === "fly" || what === "off"; let x = X, y = Y, pitch = 0, lift = 0, open = 0, legs = 1, turn = act < 3 ? 1 : act === 3 ? Math.cos(Math.PI * smooth(0, 1, u)) : -1, squat = 0, H = [13, -84], tip = 0.6, sag = act < 5 ? 1 : 0.12, fish = act < 5 ? 0 : 3;
        if (what === "fly") {
          const flare = smooth(0.76, 0.97, u), glide = smooth(0.2, 0.3, u) * (1 - smooth(0.5, 0.58, u)); x = lerp(from, X, 1 - Math.pow(1 - u, 1.7)); y = lerp(400, Y, Math.pow(u, 1.5)) + 26 * Math.sin(Math.PI * smooth(0.62, 1, u)); pitch = -0.62 * flare * (1 - smooth(0.94, 1, u)); open = 1; legs = flare;
          lift = lerp(0.1 + 0.8 * Math.sin(time * lerp(8.4, 15, flare)), 0.22, glide); H = [24, -52]; tip = 0.16;
        } else if (what === "off") { x = X - 50 * time - 80 * time * time; y = Y - 62 * time - 13 * time * time; pitch = -0.3 * (1 - smooth(0.4, 2.4, time)); open = 1; legs = 1 - smooth(0.1, 0.7, time); lift = 0.1 + 0.9 * Math.sin(time * 9.6 + 1.2); const q = smooth(0, 0.8, time); H = [lerp(16, 24, q), lerp(-78, -52, q)]; tip = lerp(0.3, 0.14, q); }
        else {
          if (what === "fold") { open = 1 - smooth(0, 1, u); lift = 0.7; const q = smooth(0, 1, u); H = [lerp(24, 13, q), lerp(-52, -84, q)]; tip = lerp(0.16, 0.6, q); squat = 0.1 * Math.sin(Math.PI * u); }
          if (what === "show") tip = 0.6 - 0.46 * smooth(0, 0.3, time) + 0.05 * Math.sin(time * 5);
          if (what === "gulp") { const up = smooth(0.1, 0.55, time) * (1 - smooth(2.1, 2.6, time)), jerk = up * Math.pow(Math.max(0, Math.sin((time - 0.5) * 8.4)), 2) * (1 - smooth(1.5, 1.8, time)); H = [lerp(13, 5, up), lerp(-84, -92, up) - 3 * jerk]; tip = lerp(0.14, -1.12, up) - 0.14 * jerk; sag = lerp(1, 0.12, smooth(0.8, 1.5, time)); fish = smooth(0.35, 0.8, time) * 0.35 + 0.65 * smooth(0.8, 1.5, time) + smooth(1.5, 2.5, time); if (tip > 0) tip = lerp(tip, 0.6, smooth(2.3, 2.9, time)); }
          if (what === "shake") { tip = 0.5 + 0.2 * Math.sin(time * 21) * Math.sin(Math.PI * u); sag = 0.12 + 0.5 * Math.abs(Math.sin(time * 21)) * Math.sin(Math.PI * u); }
          if (what === "look") tip = lerp(0.5, 0.26, smooth(0, 0.4, time)) + 0.12 * Math.sin(time * 1.8); if (what === "crouch") { squat = 0.2 * smooth(0, 1, u); open = smooth(0.4, 1, u); lift = 0.95; tip = 0.4; H = [15, -80]; }
        }
        g.translate(x, y); g.scale((turn < 0 ? -1 : 1) * Math.max(0.3, Math.abs(turn)) * Z * (1 + squat * 0.4), Z * (1 - squat)); g.lineCap = "round"; g.lineJoin = "round"; if (!flying) dot(g, 0, 1, 12, 2.6, shadow(0.2));
        g.save(); g.translate(0, -28); g.rotate(pitch); g.translate(0, 28);
        for (const a of [2, -6]) { const k = legs, fx = lerp(-30, a + (what === "fly" ? 12 * (1 - smooth(0.93, 1, u)) : 0), k), fy = lerp(-10, 0, k); g.strokeStyle = bill; g.lineWidth = 3.4; g.beginPath(); g.moveTo(a - 3, -12); g.lineTo(fx, fy - 2); g.stroke(); g.save(); g.translate(fx, fy); g.rotate((1 - k) * 2.6); fill(g, PELICAN.foot, bill); g.restore(); }
        const wing = (L, c, far) => { const o = far ? 7 : 0, shut = (a, b, x, y) => [lerp(a, x, open) + o, lerp(b, y, open)], W = shut(5, -40, 6 - 8 * Math.abs(L), -40 - 40 * L), T = shut(-49, -13, -30 + 8 * L, -36 - 80 * L), M = shut(-24, -15, -28, -33 - 30 * L); for (const [col, q] of [[dark, 1], [c, 0.66]]) { const tx = lerp(W[0], T[0], q), ty = lerp(W[1], T[1], q); g.fillStyle = col; g.beginPath(); g.moveTo(14 + o, -38); g.quadraticCurveTo(14 + o, lerp(-38, W[1], 0.7), ...W); g.quadraticCurveTo(lerp(W[0], tx, 0.6) + 5, lerp(W[1], ty, 0.5), tx, ty); g.quadraticCurveTo(lerp(tx, M[0], 0.5) + 6, lerp(ty, M[1], 0.6), lerp(W[0], M[0], q), lerp(W[1], M[1], q)); g.quadraticCurveTo(-26 + o, -30 - 12 * L, -22 + o, -28); g.fill(); } };
        if (open > 0.02) wing(lift * 0.92, grey, true); fill(g, PELICAN.tail, grey); fill(g, PELICAN.body, white); sides((sd, q) => { g.save(); g.clip(PELICAN.body); dot(g, sd * turn * 16 - 6, -8, 34, 13, shadow(0.13 * q)); g.restore(); });
        const c1 = [lerp(30, 22, smooth(-84, -52, H[1])), -46], c2 = [H[0] - lerp(17, 26, smooth(-84, -52, H[1])), H[1] + 20], neck = q => [0, 1].map(j => (1 - q) ** 3 * [11, -32][j] + 3 * (1 - q) ** 2 * q * c1[j] + 3 * (1 - q) * q * q * c2[j] + q ** 3 * H[j]);
        g.strokeStyle = white; g.lineWidth = 12; g.beginPath(); g.moveTo(11, -32); g.bezierCurveTo(...c1, ...c2, H[0] - 1, H[1] + 1); g.stroke(); if (fish > 1 && fish < 2) { const [a, b] = neck(2 - fish); dot(g, a, b, 9.6, 9.6, white); }
        if (open > 0.02) wing(lift, dim("#A5A1A2"), false); else { fill(g, PELICAN.folded, grey); fill(g, PELICAN.tips, dark); }
        g.translate(...H); g.rotate(tip - pitch * 0.7); fill(g, PELICAN.tuft, dim("#E8D9A8")); 
        // Held across the bill until the head goes up; then it turns head first and slides down into the pouch.
        const cross = 1 - smooth(0, 0.3, fish), hold = a => { g.save(); g.globalAlpha *= a; herring(g, lerp(40, 6, smooth(0.2, 1, fish)), lerp(6, 6 + 3 * sag, 1 - cross), lerp(Math.PI, 1.35, cross), lerp(lerp(1.15, 0.5, smooth(0.5, 0.9, fish)), 1.5, cross)); g.restore(); }; if (fish < 1) hold(1);
        g.fillStyle = skin; g.beginPath(); g.moveTo(4, 5); g.quadraticCurveTo(24, 5 + 24 * sag, 55, 5); g.lineTo(9, 1); g.fill(); if (cross > 0) hold(cross); fill(g, PELICAN.head, white); fill(g, PELICAN.bill, bill); dot(g, 5, -3.4, 3.6, 3.2, skin); dot(g, 5, -3.6, 1.9, t % 3.7 < 0.13 ? 0.4 : 2, "#2F3C45"); g.restore();
      });
    }
    const SEAL = {
      side: sprite("M-24 16 Q-26 -12 -18 -31 Q-10 -47 6 -47 Q21 -45 22 -30 Q21 -12 30 16 Z", 1, 2), chest: sprite("M8 -21 Q20 -20 22 -14 Q24 0 30 16 L6 16 Q14 -4 8 -21 Z", 1, 1.5), muzzle: sprite("M13 -38 Q26 -42 31 -34 Q32 -25 23 -22.6 Q12 -21 9 -28 Z", 1, 1),
      front: sprite("M-27 16 Q-22 -8 -20 -28 Q-17 -48 0 -48 Q17 -48 20 -28 Q22 -8 27 16 Z", 1, 2), bib: sprite("M-13 16 Q-15 -8 0 -13 Q15 -8 13 16 Z", 1, 1.5), puffs: sprite(`${E(-6, -25, 7.6, 6.4)} ${E(6, -25, 7.6, 6.4)}`, 1, 1), spots: sprite(`${E(-11, -10, 3.4, 2.6)} ${E(-15, 2, 3, 2.4)} ${E(-5, -20, 2.4, 2)} ${E(-7, 5, 2.4, 2)}`, 1, 0.6), tail: sprite("M-3 14 Q-7 2 -18 -9 Q-7 -13 0 -4 Q7 -13 18 -9 Q7 2 3 14 Z", 1, 1)
    };
    // It comes up to look at the cat, blows, looks at us, sinks; and comes up again closer with a fish, tosses it, swallows it, and dives.
    let swimmer = null;
    function seal() {
      const plan = [["rise", 1.3], ["stare", 2.8], ["blow", 1.1], ["us", 2.2], ["sink", 1], ["under", 1.5], ["rise", 0.9], ["offer", 2.6], ["toss", 0.95], ["swallow", 1], ["dive", 1.7], ["under", 1.4]], Z = 1.28, show = timeline(), since = i => show.since(i);
      const paint = (g, t) => {
        const { act, time } = show, [what, last] = plan[act], again = act > 5, x = again ? -86 : -46, y = again ? 684 : 688, fur = dim("#7F90A1"), dark = dim("#5C6B7C"), pale = dim("#C3CDD5"), ink = "#2B323B";
        const up = what === "rise" ? smooth(0, 1, time / last) : what === "sink" ? 1 - smooth(0, 1, time / last) : what === "under" ? 0 : 1, bob = Math.sin(t * 1.5) * 1.8, wet = act < 6 ? 0 : 6; ring(g, x, y + 1, since(wet), 1.9, 40); ring(g, x, y + 1, since(wet) - 0.5, 1.9, 30); if (act > 3) ring(g, -46, 689, since(4) - 0.7, 1.9, 34); if (act > 9) { ring(g, x - 30, y + 1, since(10) - 0.5, 1.8, 44); drops(g, x - 34, y, since(10) - 0.95, 84, 6); } drops(g, x, y, since(wet) - 0.3, 46, 5);
        if (what === "under") return; g.save(); g.beginPath(); g.rect(x - 120, y - 180, 240, 181); g.clip(); g.translate(x, y); g.scale(-Z, Z); g.lineCap = "round";
        const whiskers = (a, b, sd) => { g.strokeStyle = css(P.light, 0.7); g.lineWidth = 1; g.beginPath(); for (const k of [-3, 0, 3]) { g.moveTo(a, b + k * 0.5); g.lineTo(a + sd * 13, b + k * 1.7 - 1); } g.stroke(); };
        if (what === "dive") {
          // Head first: the back arches over after it, and the tail goes in last.
          const q = time / last, k = smooth(0, 0.42, q), hump = Math.sin(Math.PI * clamp((q - 0.16) / 0.5, 0, 1)), tail = Math.sin(Math.PI * clamp((q - 0.56) / 0.42, 0, 1)); if (hump > 0) dot(g, lerp(-2, 26, q), 20 - 24 * hump, 27, 18, fur); if (tail > 0) { g.save(); g.translate(16, 22 - 25 * tail); g.rotate(-0.5 + 0.4 * q); fill(g, SEAL.tail, dark); g.restore(); }
          if (q < 0.5) { g.translate(26 * k, 58 * k * k); g.rotate(1.5 * k); fill(g, SEAL.side, fur); fill(g, SEAL.spots, dark); fill(g, SEAL.muzzle, pale); dot(g, 13, -36, 3, 3.6, ink); dot(g, 29, -36, 3, 2.4, ink); } g.restore(); return;
        }
        g.translate(0, 74 * (1 - up) + bob); const face = what === "us" ? smooth(0, 0.18, time) * (1 - smooth(last - 0.18, last, time)) : 0, blink = t % 3.9 < 0.14;
        if (face > 0.5) {
          g.scale(0.7 + 0.3 * smooth(0.5, 1, face), 1); g.rotate(0.1 * Math.sin(time * 2.2)); fill(g, SEAL.front, fur); fill(g, SEAL.bib, pale); for (const e of [-9.4, 9.4]) { dot(g, e, -34, 4.4, blink ? 0.7 : 5, ink); if (!blink) dot(g, e + 1.4, -36, 1.5, 1.5, "#FFFDF4"); } fill(g, SEAL.puffs, pale); dot(g, 0, -29.6, 3.8, 2.8, ink); whiskers(-9, -25, -1); whiskers(9, -25, 1); g.restore(); return;
        }
        const nod = what === "blow" ? -0.16 * Math.sin(Math.PI * time / last) : what === "stare" ? 0.13 * Math.sin(time * 1.5) : what === "offer" ? 0.08 * Math.sin(time * 3) : what === "toss" ? -0.5 * smooth(0, 0.16, time) * (1 - smooth(0.62, 0.95, time)) : what === "swallow" ? -0.32 * Math.sin(Math.PI * Math.min(1, time / 0.7)) : 0; g.rotate(nod); g.scale(1 - 0.3 * face, 1);
        fill(g, SEAL.side, fur); fill(g, SEAL.chest, pale); fill(g, SEAL.spots, dark); const held = act === 6 || what === "offer"; if (held) herring(g, 34, -25, 1.35 + 0.12 * Math.sin(t * 9), 1.05); fill(g, SEAL.muzzle, pale); dot(g, 30, -35.6, 3.2, 2.6, ink); dot(g, 13, -36, 4.2, blink ? 0.7 : 4.8, ink); if (!blink) dot(g, 14.6, -38, 1.4, 1.4, "#FFFDF4"); whiskers(25, -28, 1); g.strokeStyle = dark; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-9, -31); g.quadraticCurveTo(-7, -29, -8, -26); g.stroke();
        // The fish is thrown and falls like anything thrown; the mouth is where it comes down.
        if (what === "toss") { const q = Math.min(1, time / 0.86); g.save(); g.rotate(-nod); herring(g, 33 - 5 * q, -28 - 4 * 48 * q * (1 - q), 1.35 + TAU * q * 0.72, 1.05 * (q < 1 ? 1 : 0)); g.restore(); }
        if (what === "blow") { const a = time - 0.3; if (a > 0 && a < 0.8) { g.fillStyle = foam(0.9 * (1 - a / 0.8)); g.beginPath(); for (let i = 0; i < 7; i++) { const w = 0.5 + i % 3 * 0.24, px = 34 + a * 62 * w, py = -35 - 30 * a * (i / 7 - 0.2) + 46 * a * a; g.moveTo(px + 1.8, py); g.arc(px, py, 1.8, 0, TAU); } g.fill(); } } g.restore();
      };
      return passing("air", () => { show.start(plan); swimmer = paint; }, dt => { const over = show.step(dt); if (over) swimmer = null; return over; }, () => {});
    }

    return {
      van: VAN, cat: CAT, kite: { x: 172, y: 557 }, water: { top: 566, bottom: 680 }, guests: { pelican, seal }, hat, rack,
      // What the visitor from far away stops above: the lamp by the van.
      lure: () => ({ x: LAMPS[0][0], foot: LAMPS[0][1], top: LAMPS[0][1] - 104 * LAMPS[0][2] }),
      tall: v => [{ l: v.l, r: -330, t: 536 }, { l: 186, r: 300, t: 430 }, { l: 300, r: 392, t: 290 }, { l: 392, r: 480, t: 90 }, { l: 480, r: 608, t: 226 }, { l: 608, r: v.r, t: 317 }],
      layers: [{ name: "far", top: 400, bottom: 800, paint: paintFar }, { name: "middle", top: 90, bottom: 640, paint: paintMiddle }, { name: "near", top: 440, bottom: 912, paint: paintNear }],
      after: { far: sea, middle: bay }, camp(g, t) { lights(g, t, [VAN.x + 60 * VAN.z, VAN.y - 63 * VAN.z], [LAMPS[0][0], LAMPS[0][1] - 100 * LAMPS[0][2]]); fire(g, t, -308, 730); }, front() {}
    };
  }
};
