// The savanna after the rains: a baobab older than anyone, a waterhole at its feet, and giraffes on their way across.
(window.Places = window.Places || {}).savanna = {
  season: "summer",
  colors: {
    sky1: "- #B7B2E2 #79C1DF #A9D0DC #6A62AE", sky2: "- #F5CBC4 #BFE4EC #F1E6C6 #DB8F98", sky3: "#4F5596 #FFE8CC #F3F4DC #FBE3AC #FBC084",
    mount: "#393F80 #B3B7DA #92BCD8 #A2B9CC #8A80B4", cap: "#7D83C0 #FFF4F0 #FAFCFA #FFF6E4 #F0CFCB",
    plainA: "#3F4C88 #C5CFD0 #B3D6C8 #C9D4B4 #A78FAE", plainB: "#425689 #CCD5AC #BEDA90 #D5D488 #B39A98",
    back: "#42608A #C5D08C #AFCF60 #D0C95A #A6976E", near: "#56709C #DEE4B2 #D2E388 #E8DC8C #D0BC98", grass: "#34527C #8FA868 #7BAA3E #A8993A #776C5E", gold: "#6E79A8 #E6D08E #E9CB62 #F2C65A #DCAE7E",
    leaf1: "#24396A #66906E #45875A #738A4C #4E566C", leaf2: "#34527E #93B47C #7DB85A #A5B45A #7A7C70",
    bark: "#2F2E5C #A88A86 #A07F68 #AE8662 #75587C", sea: "#33508C #C3D6DE #98D3DE #BBD7D2 #BE8FA8", mud: "#4C5A88 #D9C6A8 #D8C38C #DDC184 #B8957E"
  },
  guests: {
    dawn: ["elephants", "birds", "meerkats"], day: ["meerkats", "elephants", "kite", "birds", "plane"], afternoon: ["elephants", "meerkats", "kite", "birds"],
    evening: ["elephants", "lanterns", "birds"], night: ["owl", "elephants", "lanterns"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, hex, mix, css, rng, shape, sprite, cut, pen, dry, curve, E, R } = Paper;
    const { P, shadow, dim, sides, fall } = Palette;
    const { WHITE, land, strip, beyond, drifts, glitter, fire, lights, ease, fill, dot, foot, passing, breeze, reflection } = Props;
    const VAN = { x: -478, y: 694, z: 1.5 }, CAT = { x: -226, y: 737 }, TREE = { x: 372, y: 690 }, POLE = { x: -172, y: 714 }, BROWSE = { x: -58, y: 582 };
    // The ground is flat and we look from a small rise: at height y on the screen, a metre is size(y) long.
    const DUSK = hex("#4A3330"), HORIZON = 520, size = y => (y - HORIZON) / 4.1, far = y => clamp(1 - size(y) / 30, 0, 1);
    const nearY = x => 755 + 5 * Math.sin((x + 90) / 260) + 3 * Math.sin(x / 101);

    // ---------- the lie of the land ----------
    const line = pts => pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L"), poly = pts => `M${line(pts)} Z`;
    // The two banks of the water, from the far plain to our feet.
    const LEFT = curve([[96, 523], [30, 528], [-96, 537], [-146, 548], [-92, 562], [30, 579], [62, 598], [18, 620], [-50, 646], [-62, 678], [-92, 712], [-150, 746], [-222, 786], [-296, 836], [-344, 890], [-364, 950]], 10);
    const RIGHT = curve([[106, 523], [54, 528], [-52, 537], [-82, 547], [-14, 561], [118, 577], [168, 597], [160, 618], [176, 642], [214, 668], [262, 700], [372, 722], [500, 742], [580, 780], [622, 830], [640, 890], [650, 950]], 10);
    // A bank moved over the ground, away from the water, by so many metres.
    const rim = (pts, sd, more) => pts.map(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = (b[1] - a[1]) / 0.35, l = Math.hypot(dx, dy) || 1, w = sd * more * size(y); return [x - dy / l * w, y + dx / l * w * 0.35]; });
    const water = more => poly([...rim(LEFT, 1, more), ...rim(RIGHT, -1, more).reverse()]), WATER = water(0);
    const xAt = (pts, y) => { const i = clamp(pts.findIndex(p => p[1] >= y), 1, pts.length - 1), [a, b] = [pts[i - 1], pts[i]]; return lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1]), 0, 1)); };
    const wet = (x, y, more = 0) => x > xAt(LEFT, y) - more && x < xAt(RIGHT, y) + more;
    // Our side: the camp's bank on the left, the tree's on the right.
    const topL = x => 656 + 14 * smooth(-420, -80, x) + 3 * Math.sin(x / 70), topR = x => 668 - 12 * smooth(380, 900, x) + 3 * Math.sin(x / 60);
    const banks = (v, more) => { const l = rim(LEFT, 1, more).filter(p => p[1] > 676), r = rim(RIGHT, -1, more).filter(p => p[1] > 674), a = [], b = []; for (let x = v.l; x < -76; x += 20) a.push([x, topL(x)]); for (let x = v.r + 20; x > 226; x -= 20) b.push([x, topR(x)]); return [poly([[v.l, 960], ...a, ...l]), poly([[v.r + 20, 960], ...b, ...r])]; };

    // ---------- far: the mountain and the end of the plain ----------
    const ridge = curve([[-1010, 531], [-790, 506], [-612, 466], [-512, 432], [-452, 413], [-400, 407], [-352, 413], [-306, 409], [-256, 424], [-170, 458], [-50, 492], [220, 531]], 10), ALONG = ridge.map(([x, y]) => [y, x]), ridgeY = x => x < -1010 || x > 220 ? 531 : xAt(ALONG, x);
    function paintFar(g, v) {
      cut(g, land(x => 508 + 5 * Math.sin(x / 120) + 7 * Math.sin(x / 310 + 2), v), css(mix(P.mount, P.sky3, 0.55)));
      const d = poly(ridge); cut(g, d, css(P.mount)); g.save(); g.clip(shape(d)); sides((sd, q) => cut(g, sd > 0 ? "M-330 380 L-318 436 L-268 462 L-232 498 L-120 540 L260 540 L260 380 Z" : "M-440 380 L-462 432 L-532 460 L-590 500 L-760 540 L-1040 540 L-1040 380 Z", shadow(0.09 * q)));
      cut(g, "M-540 396 L-520 436 L-484 428 L-462 446 L-430 428 L-404 456 L-376 430 L-348 442 L-322 426 L-290 450 L-262 432 L-226 442 L-210 396 Z", css(P.cap)); g.restore();
      cut(g, land(() => HORIZON, v), css(P.plainA), 0, 0, 1, 2);
    }

    // ---------- middle: the plain, the stream and the acacias ----------
    // A flat umbrella of leaves on a few bent stems. h is its height; one further off is paler.
    function acacia(g, x, y, h, turn = 1, pale = 0.75 * far(y)) {
      const leaf = mix(P.leaf1, P.plainA, pale), hi = mix(P.leaf2, P.plainA, pale), wood = css(mix(P.trunk, P.plainA, pale)), s = h / 100 * turn, c = (d, f) => cut(g, d, f, 0, 0, 1, 5), big = h > 100; g.save(); g.translate(x, y); g.scale(s, Math.abs(s));
      if (big) sides((sd, q) => c(E(sd * turn * 26, 1, 40, 4), shadow(0.12 * q)));
      c("M-3.6 1 Q-1 -20 -5 -36 Q-14 -56 -34 -77 L-30 -79 Q-10 -62 -2 -46 Q0 -62 -4 -80 L1 -80 Q5 -62 3 -44 Q14 -60 32 -78 L36 -76 Q16 -54 5 -34 Q3 -18 4.4 1 Z", wood);
      const under = "M-66 -74 Q-60 -82 -46 -82 L46 -82 Q62 -82 68 -73 Q48 -69 34 -72 Q18 -67 4 -71 Q-14 -66 -28 -71 Q-46 -68 -66 -74 Z"; c(under, css(mix(leaf, P.shadow, 0.16)));
      c("M-66 -74 Q-66 -84 -50 -86 Q-44 -95 -26 -94 Q-14 -101 4 -98 Q20 -101 30 -94 Q48 -94 52 -85 Q68 -83 68 -73 Q50 -77 36 -75 Q20 -79 4 -76 Q-14 -79 -30 -75 Q-48 -77 -66 -74 Z", css(leaf));
      if (h > 60) { c("M-52 -85 Q-44 -94 -26 -93 Q-14 -100 4 -97 Q18 -100 28 -93 Q10 -92 0 -89 Q-18 -92 -30 -87 Q-42 -88 -52 -85 Z", css(hi)); c("M10 -84 Q26 -90 46 -86 Q34 -82 10 -84 Z M-44 -80 Q-24 -85 -8 -81 Q-24 -78 -44 -80 Z", css(hi, 0.7)); }
      if (P.snowy) c("M-54 -83 Q-46 -96 -26 -95 Q-14 -102 4 -99 Q20 -102 30 -95 Q48 -95 54 -83 Q36 -90 20 -87 Q0 -93 -20 -87 Q-38 -91 -54 -83 Z", css(P.cap)); g.restore();
    }
    const scrub = (g, x, y, w) => { const col = mix(P.leaf1, P.plainA, 0.6 * far(y)); cut(g, `M${-w} 1 Q${-w * 1.05} ${-w * 0.5} ${-w * 0.5} ${-w * 0.52} Q${-w * 0.2} ${-w * 0.95} ${w * 0.25} ${-w * 0.66} Q${w * 0.9} ${-w * 0.7} ${w} 1 Z`, css(col), x, y, 1, 4); cut(g, `M${-w * 0.7} ${-w * 0.36} Q${-w * 0.2} ${-w * 0.86} ${w * 0.3} ${-w * 0.58} Q${-w * 0.1} ${-w * 0.5} ${-w * 0.7} ${-w * 0.36} Z`, css(P.snowy ? P.cap : mix(P.leaf2, P.plainA, 0.6 * far(y))), x, y, 1, 4); };
    let mirror = null;
    function paintMiddle(g, v) {
      const r = rng(23), bandY = [x => 541 + 3 * Math.sin(x / 90), x => 566 + 4 * Math.sin(x / 120), x => 612 + 5 * Math.sin(x / 150 + 2)], cols = [mix(P.plainA, P.plainB, 0.6), P.plainB, mix(P.plainB, P.back, 0.6)];
      bandY.forEach((f, i) => { cut(g, land(f, v), css(cols[i])); cut(g, strip(f, -1, 2 + i, v), css(P.snowy ? P.cap : mix(cols[i], P.light, 0.1))); });
      for (let i = 0; i < 9; i++) dry(g, lerp(v.l, v.r, (i + r()) / 9), 552 + i * 41 % 92, 170 + r() * 200, 6 + i % 3 * 3, 0, css(i % 2 ? P.gold : P.light, i % 2 ? 0.28 : 0.2), 900 + i);
      for (const [i, x] of beyond(v, 1010, 190).entries()) acacia(g, x, 548 + i * 13 % 22, 7.4 * size(548 + i * 13 % 22), i % 2 ? 1 : -1);
      for (const [x, y, m, turn] of [[-596, 545, 8, 1], [-640, 549, 7.6, -1], [-300, 538, 7, 1], [-262, 536, 7, -1], [104, 540, 7, 1], [136, 542, 7.8, -1], [566, 541, 7, 1], [604, 543, 8, -1], [646, 540, 6.6, 1], [742, 562, 8.2, -1], [676, 574, 8.6, 1], [886, 543, 7.4, 1]]) acacia(g, x, y, m * size(y), turn);
      for (const [x, y, w] of [[-520, 551, 9], [-505, 553, 6], [-228, 556, 12], [-206, 559, 8], [560, 572, 14], [582, 577, 9], [806, 584, 20], [836, 590, 13], [-700, 588, 18], [-664, 604, 14], [-168, 566, 9], [530, 606, 20]]) scrub(g, x, y, w);
      cut(g, water(0.55), css(P.mud)); cut(g, WATER, css(mix(P.sea, P.light, 0.3 - 0.24 * P.night))); g.save(); g.clip(shape(WATER)); cut(g, water(-0.4), css(P.sea));
      for (const [y, a] of [[676, 0.16], [726, 0.18], [786, 0.2], [846, 0.2]]) cut(g, land(x => y + 6 * Math.sin(x / 130 + y) + 2 * Math.sin(x / 47), v), css(mix(P.sea, P.sky1, 0.7), a)); g.restore();
      acacia(g, BROWSE.x, BROWSE.y, 8 * size(BROWSE.y)); mound(g, 716, 664);
      // The foot of the tree upside down, as the water shows it, in a picture of its own so that it can be bent row by row.
      const k = g.getTransform().a, c = Object.assign(document.createElement("canvas"), { width: Math.ceil(MIRROR.w * k), height: Math.ceil(MIRROR.h * k) }), m = c.getContext("2d"); m.setTransform(k, 0, 0, -k, -MIRROR.x * k, MIRROR.y * k); tree(m);
      m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = "source-atop"; m.fillStyle = css(P.sea, 0.62); m.fillRect(0, 0, c.width, c.height); mirror = c;
    }
    // A termite hill.
    function mound(g, x, y) {
      const c = (d, f) => cut(g, d, f, x, y), col = mix(hex("#C9805A"), P.shadow, 0.55 * P.night); fall(g, x, y + 1, 34, 18); c("M-34 3 Q-24 -10 -23 -30 Q-22 -52 -13 -56 Q-8 -50 -7 -62 Q-5 -92 3 -94 Q11 -90 12 -64 Q14 -56 20 -58 Q27 -50 27 -28 Q30 -8 40 3 Z", css(col)); sides((sd, q) => c(sd > 0 ? "M40 3 Q30 -8 27 -28 Q27 -50 20 -58 Q14 -56 12 -64 Q11 -90 3 -94 Q6 -60 6 -40 Q10 -16 8 3 Z" : "M-34 3 Q-24 -10 -23 -30 Q-22 -52 -13 -56 Q-12 -20 -14 3 Z", shadow(0.2 * q)));
      pen(g, "M-2 -76 Q-3 -56 -1 -40 M-15 -40 Q-16 -24 -14 -12 M14 -34 Q15 -20 14 -10", shadow(0.14), 2.4, x, y); if (P.snowy) c("M-17 -52 Q-12 -60 -8 -54 Q-6 -96 3 -97 Q12 -94 12 -72 Q4 -80 -2 -66 Q-8 -46 -17 -52 Z M15 -56 Q22 -62 27 -44 Q20 -50 15 -56 Z", css(P.cap));
    }

    // ---------- the baobab ----------
    // Each limb is a crooked line with a width at every joint, thick at the trunk and suddenly thin at the end.
    const LIMBS = [
      [[-64, -258, 96], [-128, -316, 58], [-190, -328, 40], [-238, -360, 27], [-288, -366, 15], [-322, -390, 5]], [[-50, -280, 92], [-90, -384, 58], [-108, -446, 42], [-146, -492, 28], [-152, -540, 14], [-172, -568, 4]],
      [[-14, -300, 92], [-26, -416, 56], [-8, -484, 40], [-40, -536, 24], [-38, -590, 5]], [[36, -300, 88], [64, -398, 56], [56, -458, 40], [92, -510, 25], [90, -560, 12], [110, -592, 4]],
      [[62, -280, 84], [114, -368, 52], [136, -430, 34], [160, -470, 21], [156, -526, 5]], [[70, -246, 92], [146, -304, 52], [208, -312, 35], [250, -344, 22], [302, -338, 12], [328, -362, 4]],
      [[-190, -326, 30], [-222, -300, 16], [-262, -296, 9], [-290, -274, 3]], [[-108, -446, 28], [-158, -452, 16], [-186, -484, 9], [-216, -482, 3]], [[-8, -484, 28], [28, -530, 16], [22, -582, 4]], [[134, -424, 22], [166, -414, 13], [184, -434, 7], [186, -452, 3]], [[206, -312, 25], [240, -290, 14], [278, -294, 8], [300, -272, 3]],
      [[-238, -360, 18], [-248, -392, 9], [-270, -404, 3]], [[-146, -492, 16], [-118, -528, 9], [-112, -560, 3]], [[92, -510, 16], [130, -528, 8], [142, -556, 3]], [[250, -344, 14], [262, -376, 8], [284, -388, 3]], [[64, -398, 18], [94, -420, 10], [100, -448, 4]]
    ];
    // From one edge of a limb to the other, 1 being the full half width on that side.
    const limb = (pts, from = () => -1, to = () => 1) => { const l = [], r = [], c = curve(pts, 10); c.forEach(([x, y, w], i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) * 2; const p = i / (c.length - 1), k = w * to(p) / n, m = w * from(p) / n; l.push([x - dy * k, y + dx * k]); r.unshift([x - dy * m, y + dx * m]); }); return poly([...l, ...r]); };
    // Which side of a limb faces that way.
    const facing = (pts, x, y) => { const a = pts[0], b = pts[pts.length - 1]; return -(b[1] - a[1]) * x + (b[0] - a[0]) * y > 0 ? 1 : -1; };
    const TRUNK = "M-206 18 Q-150 6 -132 -30 Q-114 -78 -120 -140 Q-126 -204 -110 -262 Q-102 -300 -76 -336 L74 -336 Q106 -292 114 -250 Q128 -190 118 -128 Q112 -72 136 -34 Q158 2 222 20 Q160 30 100 19 Q46 32 -14 20 Q-100 34 -206 18 Z";
    const CLUMPS = [[-328, -392, 24], [-282, -404, 19], [-250, -396, 15], [-296, -272, 19], [-264, -294, 12], [-222, -484, 21], [-190, -492, 13], [-176, -566, 27], [-112, -562, 22], [-146, -580, 15], [-40, -588, 28], [24, -580, 22], [-10, -596, 15], [112, -588, 26], [144, -556, 18], [156, -524, 25], [180, -504, 13], [186, -452, 18], [330, -360, 24], [288, -380, 17], [304, -270, 20], [276, -294, 13], [100, -450, 14]];
    // Fresh leaves in a loose bunch: a dark middle, and single leaves that point away from it.
    const leaf = (x, y, a, l) => { const c = Math.cos(a), n = Math.sin(a), at = (u, w) => `${(x + (c * u - n * w) * l).toFixed(1)} ${(y + (n * u + c * w) * l).toFixed(1)}`; return `M${at(0, 0)} Q${at(0.5, -0.46)} ${at(1, 0)} Q${at(0.5, 0.46)} ${at(0, 0)} Z`; };
    function clump(g, x, y, r) {
      const q = rng(r * 31 + Math.round(x)), l = 9 + r * 0.26, ring = (n, k, up, turn) => { let d = ""; for (let i = 0; i < n; i++) { const a = (i + q() * 0.6) / n * TAU + turn, c = Math.cos(a), s = Math.sin(a); d += leaf(c * r * k, s * r * k * 0.62 + up, Math.atan2(s * 0.8 + 0.1, c), l * (0.85 + q() * 0.35)) + " "; } return d; }, n = Math.round(6 + r * 0.34);
      cut(g, E(0, 1, r * 1.05, r * 0.66) + " " + ring(n, 0.84, 2, 0.2), css(P.leaf1), x, y, 1, 3); cut(g, E(0, -r * 0.2, r * 0.82, r * 0.44) + " " + ring(n, 0.62, -r * 0.2, 0), css(P.leaf2), x, y, 1, 3); cut(g, ring(Math.round(n * 0.6), 0.3, -r * 0.36, 0.5), css(P.snowy ? P.cap : mix(P.leaf2, P.light, 0.3 - 0.12 * P.night)), x, y, 1, 3);
      if (P.snowy) cut(g, `M${-r} ${-r * 0.2} Q${-r * 0.8} ${-r * 0.94} 0 ${-r * 0.96} Q${r * 0.8} ${-r * 0.94} ${r} ${-r * 0.2} Q${r * 0.4} ${-r * 0.5} 0 ${-r * 0.3} Q${-r * 0.4} ${-r * 0.5} ${-r} ${-r * 0.2} Z`, css(P.cap), x, y);
      else if (P.night > 0.3 && r > 25) for (const [a, b] of [[-0.6, 0.6], [0.45, 0.72]]) { pen(g, `M${a * r} ${r * 0.1} V${b * r}`, css(P.leaf2), 1.6, x, y); cut(g, `${E(a * r - 4, b * r + 3, 4, 5)} ${E(a * r + 4, b * r + 3, 4, 5)} ${E(a * r, b * r + 5, 4, 5)}`, css(mix(P.light, WHITE, 0.6), P.night), x, y); }
    }
    function tree(g) {
      const { x, y } = TREE, c = (d, f) => cut(g, d, f, x, y), hi = mix(P.bark, P.light, 0.3 - 0.14 * P.night); c(TRUNK, css(P.bark)); for (const d of LIMBS) c(limb(d), css(P.bark));
      sides((sd, q) => { LIMBS.forEach((d, i) => { const k = facing(d, sd * 0.8, 0.6); c(limb(d, u => k * lerp(1, 0.1, i < 6 ? smooth(0.06, 0.3, u) : smooth(0, 0.4, u)), u => k), shadow(0.2 * q)); }); }); if (P.snowy) for (const d of LIMBS) { const k = facing(d, 0, -1); c(limb(d, u => k * lerp(1, 0.3, smooth(0.24, 0.5, u)), u => k * lerp(1, 1.12, smooth(0.24, 0.5, u))), css(P.cap)); }
      g.save(); g.clip(shape(TRUNK, x, y));
      sides((sd, q) => { c(sd > 0 ? "M108 -300 Q70 -240 64 -150 Q56 -60 84 30 L240 30 L240 -300 Z" : "M-104 -300 Q-66 -240 -64 -150 Q-56 -60 -90 30 L-240 30 L-240 -300 Z", shadow(0.2 * q)); c(sd > 0 ? "M118 -230 Q98 -180 92 -120 Q92 -50 128 30 L240 30 L240 -230 Z" : "M-120 -230 Q-102 -180 -96 -120 Q-94 -50 -134 30 L-240 30 L-240 -230 Z", shadow(0.14 * q)); c(sd < 0 ? "M106 -270 Q114 -200 104 -130 Q100 -70 126 -20 Q100 -40 88 -90 Q82 -130 92 -190 Q98 -230 106 -270 Z" : "M-104 -270 Q-116 -200 -108 -130 Q-102 -70 -128 -20 Q-104 -40 -92 -90 Q-84 -130 -94 -190 Q-100 -230 -104 -270 Z", css(hi, 0.7 * q)); });
      pen(g, "M-40 -318 Q-58 -220 -52 -130 Q-52 -60 -76 10 M4 -320 Q-8 -260 4 -226 M8 -100 Q-2 -40 6 14 M44 -300 Q62 -200 50 -110 Q50 -50 74 8 M-96 -250 Q-104 -190 -96 -140 M92 -240 Q104 -180 94 -120", shadow(0.17), 4, x, y); pen(g, "M-22 -300 Q-34 -230 -28 -196 M24 -90 Q22 -40 30 4 M-26 -80 Q-34 -30 -36 4 M70 -260 Q80 -210 74 -170", css(hi, 0.8), 3.4, x, y);
      for (const [a, b, w] of [[-74, -96, 34], [-30, -262, 30], [40, -232, 26], [70, -70, 28], [-70, -196, 24], [22, -40, 24]]) pen(g, `M${a} ${b} Q${a + w / 2} ${b + 6} ${a + w} ${b}`, shadow(0.15), 3, x, y);
      c("M-24 -150 Q-26 -198 0 -206 Q28 -200 27 -152 Q22 -118 2 -114 Q-20 -118 -24 -150 Z", css(hi, 0.75)); c("M-15 -152 Q-16 -188 1 -194 Q20 -188 19 -152 Q16 -128 2 -126 Q-12 -128 -15 -152 Z", css(mix(P.bark, DUSK, 0.8 - 0.3 * P.night))); g.restore();
      for (const q of CLUMPS) clump(g, x + q[0], y + q[1], q[2]);
    }

    // ---------- near: the two banks ----------
    const BURROWS = [[-474, 772, 0.96], [-436, 779, 0.8], [-396, 771, 1], [-358, 777, 0.62]], bigX = v => clamp(v.ox - v.half + 104, -884, -706);
    const tuft = (g, x, y, h, col) => { let d = ""; for (let i = -2; i < 3; i++) d += `M${i * h * 0.12} 2 Q${i * h * 0.16} ${-h * 0.5} ${i * h * 0.3} ${-h * (1 - Math.abs(i) * 0.16)} L${i * h * 0.12 + h * 0.1} 2 Z `; cut(g, d, col, x, y, 1, 2); };
    function paintNear(g, v) {
      const low = banks(v, 0.02), grass = banks(v, 0.42), q = rng(97);
      for (let i = 0; i < 2; i++) {
        cut(g, low[i], css(mix(P.mud, P.shadow, 0.16))); cut(g, banks(v, 0.12)[i], css(P.mud)); cut(g, grass[i], css(P.back)); g.save(); g.clip(shape(grass[i])); cut(g, strip(i ? topR : topL, -1, 5, v), css(P.snowy ? P.cap : mix(P.back, P.light, 0.3)));
        cut(g, land(x => (i ? 712 : 704) + 4 * Math.sin(x / 88), v), css(mix(P.back, P.near, 0.45))); cut(g, land(nearY, v), css(P.near)); g.restore();
      }
      acacia(g, bigX(v), 674, 326, 1, 0); drifts(g, [[-640, 706, 110], [-330, 752, 100], [-700, 806, 150], [700, 742, 90], [760, 820, 120]]);
      for (let i = 0; i < 6; i++) dry(g, [-760, -560, -640, 700, 780, -480][i], [716, 742, 826, 716, 800, 866][i], 150 + q() * 130, 12, 0.01, css(i % 2 ? P.gold : P.light, i % 2 ? 0.16 : 0.2), 920 + i);
      tree(g); for (const [a, h] of [[-190, 15], [-164, 20], [-120, 13], [-56, 15], [30, 13], [104, 15], [150, 21], [184, 15], [210, 11]]) tuft(g, TREE.x + a, TREE.y + 22, h, css(P.grass));
      for (const [x, y, z] of BURROWS) { cut(g, E(0, 0, 25 * z, 7 * z), css(P.mud), x, y + 3); cut(g, `M${-21 * z} 1 Q${-15 * z} ${-10 * z} 0 ${-10 * z} Q${15 * z} ${-10 * z} ${21 * z} 1 Z`, css(mix(P.mud, P.shadow, 0.1)), x, y); cut(g, E(0, 0, 13 * z, 3.6 * z), css(mix(P.mud, DUSK, 0.72 - 0.3 * P.night)), x, y); }
      for (const [x, y, w] of [[-118, 744, 13], [-96, 740, 8], [556, 754, 15], [580, 762, 9]]) { cut(g, `M${-w} 3 Q${-w} ${-w * 0.7} ${-w * 0.2} ${-w * 0.8} Q${w * 0.9} ${-w * 0.7} ${w} 3 Z`, css(mix(P.mount, P.bark, 0.5)), x, y); sides((sd, k) => cut(g, `M${sd * w} 3 Q${sd * w * 0.9} ${-w * 0.7} ${sd * w * 0.1} ${-w * 0.8} Q${sd * w * 0.3} ${-w * 0.2} ${sd * w * 0.2} 3 Z`, shadow(0.18 * k), x, y)); if (P.snowy) cut(g, `M${-w * 0.9} ${-w * 0.4} Q0 ${-w * 1.2} ${w * 0.9} ${-w * 0.3} Q0 ${-w * 0.5} ${-w * 0.9} ${-w * 0.4} Z`, css(P.cap), x, y); }
      if (!P.snowy) for (const [x, y, n, w] of [[-560, 744, 9, 50], [-640, 724, 6, 34], [660, 706, 9, 46], [600, 716, 5, 26], [-300, 760, 5, 24], [796, 724, 7, 40]]) for (let i = 0; i < n; i++) { const a = Math.round(x + (q() + q() - 1) * w), b = Math.round(y + (q() - 0.5) * w * 0.3); cut(g, `${E(-2.6, 0, 2.4, 1.8)} ${E(2.6, 0, 2.4, 1.8)} ${E(0, -1.8, 2.2, 1.8)} ${E(0, 1.8, 2.4, 1.8)}`, dim(i % 3 ? "#FBFAF5" : "#F3B9C6"), a, b, 1, 1); cut(g, E(0, 0, 1.5, 1.2), dim("#F2C94C"), a, b, 1, 0.6); }
    }

    // ---------- the water ----------
    const MIRROR = { x: 130, y: 704, w: 480, h: 210 };
    function surface(g, t, v, orbX) {
      g.save(); g.clip(shape(WATER)); reflection(g, mirror, t, MIRROR, { bend: [0.5, 5], rows: 22, pace: 1.05 });
      glitter(g, t, { shine: v.shine * smooth(-110, 20, orbX) * (1 - smooth(520, 640, orbX)) }, orbX, 652, 9);
      // The water stands still, so a puff of wind only draws a few flat curls on it, here and there.
      g.lineCap = "round"; g.strokeStyle = css(mix(P.sea, WHITE, 0.55)); for (let i = 0; i < 15; i++) { const round = t / 5.2 + i * 0.382, n = Math.floor(round), q = round - n, r = rng(n * 53 + i * 7), y = 628 + 262 * ((i * 0.618) % 1) ** 1.15, z = size(y) / 50, w = (14 + 22 * r()) * z, x = lerp(xAt(LEFT, y) + w, xAt(RIGHT, y) - w, r()) + 12 * q * z; g.globalAlpha = 0.75 * Math.sin(Math.PI * q); g.lineWidth = 1.4 + 1.2 * z; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.2, y + 5 * z, x + w, y - z); g.moveTo(x - w * 0.3, y + 9 * z); g.quadraticCurveTo(x + w * 0.2, y + 12 * z, x + w * 0.8, y + 8 * z); g.stroke(); }
      g.restore();
    }
    // Rings where something stands in the water.
    const rings = (g, t, x, y, r, a = 0.8) => { g.strokeStyle = css(mix(P.sea, WHITE, 0.6)); g.lineWidth = 1.8; for (let i = 0; i < 2; i++) { const q = (t * 0.55 + i / 2 + x * 0.013) % 1; g.globalAlpha = a * Math.min(1, q * 5) * (1 - q); g.beginPath(); g.ellipse(x, y, r * (0.7 + q), r * (0.7 + q) * 0.24, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; };

    // ---------- grass in the wind ----------
    // Gusts cross the plain as waves, so grass further along bends a moment later.
    const sway = (t, x, y, v) => breeze(t, x, v) * (0.5 + 0.9 * Math.sin(t * 1.5 - x * 0.011 - y * 0.05));
    const gr = rng(61), sow = (n, l, r, a, b, ok) => { const out = []; for (let i = 0; i < n * 6 && out.length < n; i++) { const x = lerp(l, r, (i % n + gr()) / n), y = lerp(a, b, gr()); if (ok(x, y)) out.push([x, y, (0.3 + gr() * 0.24) * size(y), 3 + gr() * 3 | 0]); } return out.sort((p, q) => p[1] - q[1]); }, dryLand = (x, y) => !wet(x, y, 0.8 * size(y));
    const BEHIND = sow(64, -1100, 1100, 556, 590, dryLand), BEFORE = sow(52, -1100, 1100, 598, 650, (x, y) => dryLand(x, y) && !(x > 664 && x < 764)), OURS = sow(46, -1100, 1100, 676, 748, (x, y) => dryLand(x, y) && !(x > -730 && x < -120) && !(x > 150 && x < 600)), FEW = sow(11, -1000, -300, 742, 756, (x, y) => dryLand(x, y) && !(x > -510 && x < -330));
    function blades(g, t, v, list, col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); for (const [x, y, h, n] of list) { if (x < v.l || x > v.r) continue; const w = sway(t, x, y, v) * h * 0.34; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * h * 0.2, up = h * (1 - Math.abs(i - 1) * 0.16); g.moveTo(x + a, y); g.quadraticCurveTo(x + a * 1.2 + w * 0.2, y - up * 0.6, x + a * 1.9 + w, y - up); } } g.stroke(); }
    const GUST = sprite("M-150 1 Q-60 -7 40 -5 Q120 -4 160 0 Q90 6 0 5 Q-90 6 -150 1 Z", 1, 3);
    function gusts(g, t, v) { for (let i = 0; i < 7; i++) { const y = 556 + i * 5 % 7 * 14, z = size(y) / 17, all = v.r - v.l + 400 * z, q = ((t * 5.5 * size(y) + i * 0.618 * all) % all) / all; g.save(); g.translate(v.l - 200 * z + q * all, y); g.scale(z * 1.2, z); fill(g, GUST, css(mix(P.plainB, P.light, 0.55), 0.3 * (0.6 + 0.4 * Math.sin(t * 0.5 + i * 2)))); g.restore(); } }
    const hr = rng(83), HERD = Array.from({ length: 26 }, (_, i) => [Math.floor(i / 6.5) * 170 + hr() * 105, 535 + hr() * 6, hr()]), GNU = sprite("M5 0 L5 -5 L3.6 -5 L3.2 0 L2.4 0 L2.4 -4.6 L-2.6 -4.4 L-2.8 0 L-3.6 0 L-3.8 -4.6 L-4.6 -4.4 L-5 0 L-5.8 0 L-5.6 -5.4 Q-7 -5 -7.4 -2.4 L-9.2 -2.8 Q-9.4 -6 -6.6 -8.8 Q-2 -9.8 2 -8.6 Q6 -8.6 6 -5 L7.6 -2 L6.4 -3 Z", 1, 0.6);
    // The herd trails in from the right, far off, and passes behind the tree.
    function herd(g, t, v) { g.fillStyle = css(mix(P.trunk, P.plainA, 0.4)); const all = v.r > 600 ? v.r - 360 : v.r - v.l + 80; for (const [x, y, p] of HERD) { const z = size(y) * 0.17; g.save(); g.translate(v.r + 40 - (x + t * 4.4) % all, y - Math.abs(Math.sin(t * 2.6 + p * 9)) * 0.5); g.scale(z, z); g.fill(GNU); g.restore(); } }

    // ---------- the giraffes ----------
    const GIRAFFE = {
      body: sprite("M-22 -50 C-26 -61 -16 -66 -5 -67 C6 -70 14 -78 21 -74 C27 -67 24 -52 17 -45 C5 -39 -10 -41 -17 -42 C-21 -44 -21 -46 -22 -50 Z", 1, 1.2), neck: sprite("M-10 9 C-8 -6 -4.4 -24 -3.6 -42 L3.4 -43 C4 -26 7 -8 10 5 Z", 1, 1), mane: sprite("M-10 5 C-8.6 -8 -5.4 -24 -4.6 -43 L-2.6 -43 C-3.6 -24 -6.4 -8 -7.6 6 Z", 1, 0.8), head: sprite("M-5 3 Q-6 -6 1 -7 Q7 -7 11 -3 L20 2 Q22 6 18 7.4 L8 6.4 Q0 8 -5 3 Z", 1, 0.8),
      coat: sprite("M-20 -52 L-19 -61 L-12 -63 L-11 -54 L-15 -50 Z M-9 -64 L-1 -65.6 L0 -58 L-8 -55 Z M2 -66 L9 -70 L12 -62 L4 -57 Z M12 -71 L19 -73 L22 -66 L15 -61 Z M-18 -48 L-11 -51 L-8 -45 L-15 -43 Z M-6 -53 L1 -55 L3 -47 L-4 -43.6 Z M5 -55 L12 -59 L14 -50 L7 -46 Z M15 -58 L22 -62 L21.6 -53 L16.6 -49 Z", 1, 0.8), marks: sprite("M-6 2 L0 0 L1 -8 L-5 -8 Z M2 1 L7 2 L5 -7 L3 -8 Z M-4.6 -11 L0.6 -11 L0.6 -19 L-3.6 -19 Z M2 -11 L5 -10 L4 -19 L2.2 -19 Z M-3.4 -22 L1 -22 L0.8 -29 L-2.8 -29 Z M2.4 -22 L3.8 -22 L3.4 -31 L2.2 -30 Z M-2.4 -32 L1.4 -33 L1.2 -39 L-2 -38 Z", 1, 0.5), ear: sprite("M0 0 Q-8 -4 -10 1 Q-5 4 0 2 Z", 1, 0.4)
    };
    const PACE = 23, RAMP = 1.4, REST = 15, TRACK = 592, STOP = -172;
    const went = (time, all) => { const T = all / PACE + RAMP; return time <= 0 ? 0 : time >= T ? all : time < RAMP ? PACE * time * time / 2 / RAMP : time > T - RAMP ? all - PACE * (T - time) ** 2 / 2 / RAMP : PACE * (time - RAMP / 2); };
    // They come in on the left, stop at the acacia, wade the stream and pass behind the tree. The tab opens just before the stop.
    function leader(t, v) { const from = v.l - 60, out = v.r + 460, T1 = (STOP - from) / PACE + RAMP, T2 = (out - STOP) / PACE + RAMP, now = (t + T1 - 6) % (T1 + REST + T2); return now < T1 ? [from + went(now, STOP - from), 0] : [STOP + went(now - T1 - REST, out - STOP), smooth(0.4, 1.8, now - T1) * (1 - smooth(REST - 1.4, REST - 0.2, now - T1))]; }
    function giraffe(g, t, x, y, z, d, eat, seed) {
      const tone = h => css(mix(mix(hex(h), P.shadow, 0.35 * P.night), P.plainB, 0.1)), cream = tone("#F3DDAE"), dark = tone("#D9BC88"), coat = tone("#BC7A42"), hoof = tone("#5E4A3A"), stride = 62, turn = d / z / stride * TAU * 2, bob = 0.9 * Math.sin(turn); dot(g, x, y + 1, 30 * z, 3.6 * z, shadow(0.15)); const ford = wet(x, y); if (ford) for (const a of [-14, 14]) rings(g, t, x + a * z, y, 10 * z, 0.9);
      g.save(); g.translate(x, y); g.scale(z, z); g.lineCap = "round"; g.lineJoin = "round";
      // Both legs of one side step nearly together, as a giraffe's do.
      const leg = (hx, hy, off, way, col) => { const [a, up] = foot(d / z, stride, 0.64, off), fx = hx + a, fy = -2 - 7 * up, kx = (hx + fx) / 2 + way * (0.8 + 7 * up), ky = (hy + fy) / 2 - 2 * up; g.strokeStyle = col; g.lineWidth = 6.4; g.beginPath(); g.moveTo(hx, hy); g.lineTo(kx, ky); g.stroke(); g.lineWidth = 3.9; g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy); g.stroke(); g.strokeStyle = hoof; g.beginPath(); g.moveTo(fx, fy + 0.2); g.lineTo(fx + 1.4, fy + 0.6); g.stroke(); };
      leg(-14, -48, 0.03, -1, dark); leg(15, -50, 0.09, 1, dark); g.translate(0, bob); const flick = 0.25 * Math.sin(t * 1.9 + seed); g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.moveTo(-21, -58); g.quadraticCurveTo(-26, -50, -24 - 9 * flick, -38); g.stroke(); dot(g, -24 - 10 * flick, -35, 2, 4, hoof);
      const neck = lerp(0.5, 0.3, eat) + 0.045 * Math.sin(turn + 1) + eat * 0.05 * Math.sin(t * 2.7 + seed); g.save(); g.translate(15, -66); g.rotate(neck); fill(g, GIRAFFE.neck, cream); fill(g, GIRAFFE.marks, coat); fill(g, GIRAFFE.mane, tone("#8E5A34"));
      g.translate(0, -41); g.rotate(0.12 - neck - 0.42 * eat + 0.05 * Math.sin(t * 1.3 + seed) + (eat > 0.5 ? 0.09 * Math.sin(t * 5.4 + seed) * Math.max(0, Math.sin(t * 1.35 + seed)) : 0)); g.strokeStyle = coat; g.lineWidth = 2; g.beginPath(); g.moveTo(-1, -5); g.lineTo(-3, -12); g.moveTo(3, -6); g.lineTo(2.4, -12.6); g.stroke(); dot(g, -3, -12.6, 1.8, 1.7, hoof); dot(g, 2.4, -13, 1.8, 1.7, hoof);
      g.save(); g.translate(-3, -4); g.rotate(0.35 * Math.max(0, Math.sin(t * 2.2 + seed * 3)) ** 6); fill(g, GIRAFFE.ear, dark); g.restore(); fill(g, GIRAFFE.head, cream); dot(g, 17, 4.6, 3.4, 2.6, dark); if ((t + seed) % 3.6 > 0.13) dot(g, 5.6, -2, 1.5, 1.9, "#2F2A30"); g.restore();
      fill(g, GIRAFFE.body, cream); fill(g, GIRAFFE.coat, coat); g.translate(0, -bob); leg(-17, -47, 0.53, -1, cream); leg(12, -49, 0.59, 1, cream); if (ford) { g.fillStyle = css(P.sea); g.fillRect(-26, -0.4, 52, 5); } g.restore();
    }
    function giraffes(g, t, v) { for (const [back, late, z, y, seed] of [[-158, 0.9, 0.97, -4, 2.1], [-88, 0.5, 0.56, 1, 4.4], [0, 0, 0.93, 0, 0.6]]) { const [x, eat] = leader(t - late, v), at = x + back; if (at > v.l - 60 && at < v.r + 60) giraffe(g, t, at, TRACK + y, z, x - STOP, back ? 0 : eat, seed); } }

    // ---------- in and round the tree ----------
    const NEST = [[104, 334, 20, 1], [82, 331, 40, 0.86], [146, 402, 18, 0.9], [641, 357, 22, 0.95], [664, 356, 42, 1]], WOVEN = sprite("M-3 -2 Q-13 4 -12 17 Q-11 28 -3 29 L-4 38 L4 38 L4.6 28 Q12 24 12 15 Q11 3 3 -2 Z", 1, 1.6), STRAWS = sprite("M-10 10 Q0 15 11 9 M-11 18 Q0 24 11 17 M-6 3 Q-2 14 -4 27 M5 3 Q6 14 3 27", 1, 1.2), WEAVER = { body: sprite("M-13 1 L-7 -2 Q-3 -7 4 -6 Q10 -5 10 0 Q8 5 0 5 Q-6 4 -13 1 Z", 1, 0.8), wing: sprite("M3 -2 Q-2 -14 -10 -15 Q-9 -5 -4 0 Z", 1, 0.8) };
    const hang = (t, i, v) => 0.05 * Math.sin(t * 1.25 + i * 1.7) * (0.6 + breeze(t, i * 90, v)) + 0.03 * breeze(t, i * 90, v), door = (t, i, v) => { const [x, y, l, z] = NEST[i], a = hang(t, i, v), r = l + 40 * z; return [x - Math.sin(a) * r, y + Math.cos(a) * r]; };
    function nests(g, t, v) { NEST.forEach(([x, y, l, z], i) => { g.save(); g.translate(x, y - 6); g.rotate(hang(t, i, v)); g.strokeStyle = css(mix(P.trunk, P.gold, 0.3)); g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, l + 6); g.stroke(); g.translate(0, l + 6); g.scale(z, z); fill(g, WOVEN, css(mix(P.gold, P.trunk, 0.28))); g.save(); g.clip(WOVEN); sides((sd, q) => dot(g, sd * 11, 16, 9, 24, shadow(0.2 * q))); g.restore(); g.strokeStyle = css(mix(P.gold, P.trunk, 0.6)); g.lineWidth = 1.3; g.stroke(STRAWS); if (P.snowy) dot(g, 0, 1, 8, 3.4, css(P.cap)); g.restore(); }); }
    // Weaver birds fetch grass for their nests: out in a dip, down on a stalk, and back up with a straw.
    const TRIPS = [[0, -110, 668, 10.5, 2], [2, -96, 616, 12.5, 7.4], [3, 716, 566, 11.5, 0.5], [4, 806, 690, 14, 6]]; BEFORE.push([-95, 640, 26, 5]); OURS.push([-109, 694, 29, 5], [807, 716, 29, 5]);
    function weavers(g, t, v) {
      const day = 1 - smooth(0.2, 0.5, P.night); if (day <= 0) return; g.globalAlpha = day;
      for (const [i, sx, sy, all, from] of TRIPS) {
        const q = (t + from) % all, home = door(t, i, v), stalk = [sx, sy], fly = 1.9, rest = 3.2, work = all - 2 * fly - rest, out = q > work && q < work + fly, back = q >= all - fly, a = out || q >= work + fly && !back ? home : stalk, b = out ? stalk : home, u = out ? (q - work) / fly : back ? (q - all + fly) / fly : 0, s = smooth(0, 1, u), dip = out || back ? 38 * Math.sin(Math.PI * s) * (out ? 1 : -0.7) : 0, at = q < work ? home : out || back ? [lerp(a[0], b[0], s), lerp(a[1], b[1], s) + dip] : stalk, air = out || back, dir = air ? Math.sign(b[0] - a[0]) : q < work ? (i > 2 ? -1 : 1) : Math.sin(t * 0.9 + i) > 0 ? 1 : -1, busy = q < work && Math.sin(q * 2.2) > -0.2, flap = air ? Math.sin(t * 34) : busy ? Math.sin(t * 26) * 0.6 : -1;
        g.save(); g.translate(...at); g.scale(dir * 1.06, 1.06); g.rotate(air ? 0 : q < work ? -0.9 : -0.35 + (Math.sin(t * 5 + i) > 0.7 ? 0.4 : 0)); if (flap > -1) { g.save(); g.scale(1, flap); fill(g, WEAVER.wing, dim("#A8913E")); g.restore(); } fill(g, WEAVER.body, dim("#F2C733")); dot(g, 6.6, -1.6, 4, 3.6, dim("#3B3238")); g.fillStyle = dim("#3B3238"); g.beginPath(); g.moveTo(9, -3); g.lineTo(14.6, -0.4); g.lineTo(9, 1); g.fill(); dot(g, 7.4, -2.4, 0.9, 0.9, "#F7DE86"); if (flap > -1) { g.save(); g.translate(-1, 0); g.scale(1, flap); fill(g, WEAVER.wing, dim("#C9A93A")); g.restore(); } else dot(g, -3, 0, 6, 2.8, dim("#A8913E")); if (back) { g.strokeStyle = dim("#C9D07A"); g.lineWidth = 1.6; g.beginPath(); g.moveTo(5, 1); g.quadraticCurveTo(12, 1, 20, 7); g.stroke(); } g.restore();
      }
      g.globalAlpha = 1;
    }
    // Bushbabies in the tree and somebody small in the grass: big round eyes that look about, blink, and hide for a while.
    const SHY = [[375, 528, 1, 0], [262, 146, 0.78, 3.1], [530, 166, 0.74, 5.6], [700, 702, 0.62, 2.2], [842, 672, 0.5, 7.7], [-748, 716, 0.6, 4.4], [588, 634, 0.42, 9.1]];
    function eyes(g, t) {
      const a = P.snowy ? 0 : smooth(0.45, 0.9, P.night); if (a <= 0) return;
      for (const [x, y, z, p] of SHY) {
        const round = (t * 0.09 + p * 0.37) % 1, up = smooth(0.02, 0.05, round) * (1 - smooth(0.8, 0.83, round)); if (up <= 0) continue; const look = Math.round(Math.sin(t * 0.7 + p * 3) * 1.3) * 2, lid = (t + p) % 3.7 < 0.16 ? 0.12 : 1, fur = css(mix(P.shadow, hex("#A08E94"), 0.6));
        g.save(); g.globalAlpha = a; g.beginPath(); g.rect(x - 30 * z, y - 40 * z, 60 * z, 50 * z); g.clip(); g.translate(x, y + 30 * z * (1 - up)); g.rotate(0.12 * Math.sin(t * 0.5 + p)); g.scale(z, z); for (const sd of [-1, 1]) { dot(g, sd * 11, -11, 5, 8, fur); dot(g, sd * 11, -11, 2.6, 5, css(mix(P.shadow, hex("#E9A0B0"), 0.72))); } dot(g, 0, 0, 14, 12, fur); for (const e of [-5.6, 5.6]) { dot(g, e, -1, 5, 5 * lid, "#F9D98A"); if (lid === 1) { dot(g, e + look * 0.6, -1, 2.6, 3, "#2B2430"); dot(g, e + look * 0.6 + 1, -2.4, 0.9, 0.9, "#FFF9E8"); } } dot(g, 0, 5, 1.8, 1.3, "#2B2430"); g.restore();
      }
    }

    // ---------- the night sky ----------
    // Below the clouds, so that no star shines through one; the page's own stars are higher up.
    const st = rng(29), STARS = Array.from({ length: 200 }, (_, i) => [st() * 2 - 1, 252 + 252 * st(), 0.7 + st() ** 3 * 1.7, i % 5]);
    let overhead = [], over = 0;
    function stars(g, t, v, orbX) {
      const a = P.night * v.shine; if (a < 0.05) return; if (over !== v.half) { over = v.half; overhead = STARS.map(([u, y, r, k]) => [v.ox + u * (v.half + 40), y, r, k]).filter(([x, y]) => y < ridgeY(x) - 5); }
      for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(255,248,232,${(a * (0.62 + 0.38 * Math.sin(t * 1.1 + k * 1.3))).toFixed(3)})`; g.beginPath(); for (const [x, y, r, n] of overhead) if (n === k && Math.abs(x - orbX) > 118) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); }
    }

    // ---------- the tall grass in the corner ----------
    const cr = rng(17), STALKS = Array.from({ length: 22 }, (_, i) => { const u = (i + cr() * 0.7) / 22; return { a: -250 + 340 * u, h: (90 + 190 * smooth(0, 0.8, u)) * (0.78 + cr() * 0.34), lean: -14 + cr() * 20, head: i % 5 !== 3, k: i % 3 }; }), PLUME = sprite("M0 5 Q-6 -2 -6.4 -20 Q-7 -52 1 -76 Q3 -80 5 -75 Q8 -50 6 -20 Q5 -2 0 5 Z", 1, 1.6), GRAIN = sprite("M-1 -4 L-9 -14 M1 -8 L9 -18 M-3 -18 L-11 -29 M3 -23 L11 -34 M-3 -32 L-11 -44 M3 -38 L11 -50 M-2 -48 L-8 -60 M3 -54 L10 -66 M1 -66 L-3 -80 M2 -68 L7 -82", 1, 0.8);
    function corner(g, t, v) {
      if (v.half < 640) return; const bx = v.ox + v.half - 40, by = 916, cols = [mix(P.grass, P.shadow, 0.22), mix(P.grass, P.shadow, 0.06), mix(P.grass, P.leaf1, 0.4)]; g.lineCap = "round";
      for (const k of [0, 1, 2]) { g.strokeStyle = css(cols[k]); g.lineWidth = 6.4 - k; g.beginPath(); for (const s of STALKS) if (s.k === k) for (const [o, q, w] of [[-9, 0.62, -26], [11, 0.5, 24]]) { const h = s.h * q, b = w + sway(t, bx + s.a, 700, v) * h * 0.2; g.moveTo(bx + s.a, by); g.quadraticCurveTo(bx + s.a + o * 0.4, by - h * 0.62, bx + s.a + b, by - h); } g.stroke(); }
      for (const s of STALKS) if (s.head) { const x = bx + s.a, w = s.lean + sway(t, x, 700, v) * s.h * 0.2, tip = [x + w, by - s.h], a = Math.atan2(w * 0.8, s.h * 0.4); g.strokeStyle = css(cols[1]); g.lineWidth = 3; g.beginPath(); g.moveTo(x, by); g.quadraticCurveTo(x + w * 0.2, by - s.h * 0.6, ...tip); g.stroke(); g.save(); g.translate(...tip); g.rotate(a); g.scale(s.k === 1 ? -0.9 : 1, s.k === 2 ? 0.86 : 1); const col = mix(P.gold, P.bark, s.k * 0.17); g.strokeStyle = css(col, 0.8); g.lineWidth = 1.8; g.stroke(GRAIN); fill(g, PLUME, css(col)); g.save(); g.clip(PLUME); sides((sd, q) => dot(g, sd * 7, -36, 5.4, 44, css(mix(P.gold, P.bark, 0.8), 0.4 * q))); g.restore(); if (P.snowy) dot(g, 2, -70, 4.6, 9, css(P.cap)); g.restore(); }
    }

    // ---------- the cat's sun helmet, and what the van carries on safari ----------
    const HAT = { dome: sprite("M-17 -10 Q-18 -30 0 -33 Q18 -30 17 -10 Q0 -6 -17 -10 Z", 1, 1.4), brim: sprite("M-28 -5 Q-22 -14 0 -14 Q22 -14 28 -5 Q15 -4 0 -5 Q-15 -4 -28 -5 Z", 1, 1.2), band: sprite("M-17.4 -10 Q-17.6 -15 -17 -17 Q0 -13 17 -17 Q17.6 -15 17.4 -10 Q0 -6.6 -17.4 -10 Z", 1, 0.8) };
    function hat(g) { g.save(); g.translate(0.5, -2); g.rotate(-0.06); fill(g, HAT.dome, dim("#F1E3BE")); fill(g, HAT.band, dim("#8A6A4A")); fill(g, HAT.brim, dim("#E2CD9C")); dot(g, 0, -33, 3, 2, dim("#CDB581")); g.strokeStyle = dim("#D9C492"); g.lineWidth = 1.5; g.lineCap = "round"; g.beginPath(); g.moveTo(-6, -30); g.quadraticCurveTo(-10, -25, -11, -19); g.moveTo(6, -30); g.quadraticCurveTo(10, -25, 11, -19); g.stroke(); g.restore(); }
    function rack(c) {
      c(R(-60, -83, 33, 18, 2), "#B9834F"); c(R(-60, -83, 33, 5, 2), "#CF9C64"); for (const a of [-54, -36]) c(R(a, -83.6, 3.4, 19, 0.6), "#6B4E37"); c(R(-46.4, -76, 6, 4, 1), "#E8C86A");
      c(R(-61, -92, 35, 9, 4.4), "#8C9A62"); c(E(-26, -87.5, 2.6, 4.4), "#6E7B4A"); for (const a of [-55, -35]) c(R(a, -92.6, 2.4, 10, 0.6), "#5E4A3A");
      c(E(-10, -77, 12.4), "#3B4A55"); c(E(-10, -77, 7.4), "#C9CED2"); c(E(-10, -77, 2.6), "#6F7A82");
    }
    // A forked pole for the lights, with the binoculars on a peg.
    function pole(g) {
      const { x, y } = POLE, c = (d, f) => cut(g, d, f, x, y, 1, 3), wood = css(mix(P.trunk, P.light, 0.12)); fall(g, x, y + 1, 11, 10); pen(g, "M0 2 Q-2 -60 1 -98 M1 -96 L-9 -118 M1 -96 L12 -114", wood, 5, x, y); pen(g, "M0 -70 H9 M8 -70 Q4 -54 5 -48 M8 -70 Q15 -56 16 -48", css(P.trunk), 1.8, x, y); c(`${R(2, -50, 7, 15, 2)} ${R(12, -50, 7, 15, 2)} ${R(8, -46, 5, 6, 1)}`, dim("#4A4A52")); c(`${R(1, -38, 9, 4, 1)} ${R(11, -38, 9, 4, 1)}`, dim("#6E6E78"));
    }

    // ---------- passers-by ----------
    let bathers = null;
    const ELEPHANT = {
      body: sprite("M-60 -34 C-71 -58 -64 -89 -34 -95 C-12 -100 10 -90 32 -95 C52 -92 57 -60 48 -38 C38 -25 18 -22 0 -22 C-24 -20 -50 -21 -60 -34 Z", 1, 2.4), head: sprite("M28 -84 C31 -106 54 -111 66 -98 C75 -90 78 -78 76 -66 C74 -54 64 -49 56 -53 C42 -54 28 -66 28 -84 Z", 1, 2), ear: sprite("M5 -8 C-8 -20 -32 -17 -37 2 C-42 24 -30 45 -14 46 C-3 42 10 20 7 2 Z", 1, 1.6), lap: sprite("M0 -5 C-10 -13 -27 -10 -31 4 C-34 21 -26 36 -15 37 C-6 33 3 16 1 3 Z", 1, 1.2), tusk: sprite("M-4 -2 Q4 10 20 6 Q9 17 -5 6 Z", 1, 0.6)
    };
    // Near side first: where each leg hangs from, and its turn in the walk.
    const FEET = [[-42, 0.02], [24, 0.27], [-32, 0.52], [32, 0.77]];
    // The trunk, joint by joint: the way each piece of it points, in degrees, 90 being straight down.
    const TRUNKS = { hang: [66, 80, 90, 96, 98, 90, 66, 32, 2], drink: [60, 70, 82, 92, 98, 100, 98, 92, 84], mouth: [40, 62, 88, 116, 148, 184, 222, 262, 290], spray: [24, -4, -34, -62, -86, -104, -122, -140, -156] };
    const PIECE = 8.8, joints = pose => { let x = 68, y = -72; const out = [[x, y]]; for (const a of pose) { x += Math.cos(a * TAU / 360) * PIECE; y += Math.sin(a * TAU / 360) * PIECE; out.push([x, y]); } return out; };
    function elephant(g, t, e) {
      const skin = dim(e.calf ? "#A79A9E" : "#948A94"), low = dim(e.calf ? "#8B7F86" : "#786F7C"), pink = dim("#D9A9A4"), stride = 66, walk = Math.min(1, e.v / 20), turn = e.far / e.z / stride * TAU, bob = Math.sin(turn * 2) * 1.2 * walk; g.save(); g.translate(e.x, e.y + e.dip); g.scale(e.z * Math.sign(e.face) * Math.max(0.35, Math.abs(e.face)), e.z); g.lineCap = "round"; g.lineJoin = "round";
      // Each foot in its turn: hind, then the front one on the same side, then the other pair. Three are always on the ground.
      const leg = (hx, off, way, col) => { const [a, up] = foot(e.far / e.z, stride, 0.74, off), fx = hx + a * Math.max(walk, e.rest), fy = -8 - 7 * up * walk; g.strokeStyle = col; g.lineWidth = 19; g.beginPath(); g.moveTo(hx, -40); g.lineTo((hx + fx) / 2 + way * (1 + 5 * up * walk), (fy - 40) / 2); g.lineTo(fx, fy); g.stroke(); g.fillStyle = col; g.fillRect(fx - 10, fy, 20, 8.6); return [fx, fy]; };
      for (const [h, o] of FEET.slice(2)) leg(h, o, h < 0 ? -1 : 1, low); g.save(); g.translate(0, bob); g.strokeStyle = low; g.lineWidth = 3.4; const tail = 7 * Math.sin(t * 1.7 + e.z * 9); g.beginPath(); g.moveTo(-61, -78); g.quadraticCurveTo(-69, -66, -67 - tail, -44); g.stroke(); dot(g, -67.4 - tail, -40, 3, 6, dim("#4A4450")); g.restore();
      for (const [h, o] of FEET.slice(0, 2)) { const [fx, fy] = leg(h, o, h < 0 ? -1 : 1, skin); for (const n of [2, 7]) dot(g, fx + n, fy + 6.4, 2.4, 1.8, pink); }
      g.translate(0, bob); fill(g, ELEPHANT.body, skin); g.save(); g.clip(ELEPHANT.body); g.fillStyle = shadow(0.13); g.beginPath(); g.ellipse(0, -14, 62, 24, 0, 0, TAU); g.fill(); g.restore(); if (P.snowy) dot(g, -14, -95, 30, 3, css(P.cap));
      g.save(); g.translate(40, -78); g.rotate(e.nod + 0.025 * Math.sin(turn * 2 + 1) * walk); const k = e.calf ? 1.14 : 1; g.scale(k, k); g.translate(-40, 78); const js = joints(e.pose); for (const pass of [0, 1]) { if (pass && !e.calf) { g.save(); g.translate(68, -58); fill(g, ELEPHANT.tusk, dim("#FBF3E0")); g.restore(); } for (let i = 0; i < js.length - 1; i++) { const w = lerp(20, 7.6, i / (js.length - 2)); g.strokeStyle = pass ? skin : low; g.lineWidth = pass ? w : w + 1.6; if (pass || i > 0) { g.beginPath(); g.moveTo(...js[i]); g.lineTo(...js[i + 1]); g.stroke(); } } }
      g.strokeStyle = low; g.lineWidth = 1.5; g.beginPath(); for (let i = 2; i < 8; i++) { const [a, b] = [js[i], js[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], w = lerp(20, 7.6, i / 8) * 0.34 / PIECE; g.moveTo(a[0] - dy * w, a[1] + dx * w); g.lineTo(a[0] + dy * w, a[1] - dx * w); } g.stroke();
      fill(g, ELEPHANT.head, skin); const blink = (t + e.z * 7) % 3.9 < 0.14; dot(g, 62, -82, 2.6, blink ? 0.6 : 3, "#2F2A30"); if (!blink) dot(g, 62.8, -83.2, 0.9, 0.9, "#FFF6E0"); g.strokeStyle = low; g.lineWidth = 1.6; g.beginPath(); g.arc(61, -81, 5.4, -2.6, -0.5); g.stroke();
      g.translate(42, -84); g.scale(1 - 0.34 * e.fan * (0.5 + 0.5 * Math.sin(t * (e.calf ? 7 : 3.2))), 1); g.rotate(0.05 * Math.sin(t * 1.3)); fill(g, ELEPHANT.ear, low); fill(g, ELEPHANT.lap, css(mix(hex(e.calf ? "#8B7F86" : "#786F7C"), hex("#D9A9A4"), 0.34).map((n, i) => lerp(n, P.shadow[i], 0.35 * P.night)))); g.restore(); g.restore();
    }
    // They come out from behind the great tree, wade in, drink, and the mother gives them both a shower.
    function elephants() {
      const LINE = 657, HOME = TREE.x + 6, STAND = 86, plan = [["walk"], ["hang", 0.7], ["drink", 2.4], ["mouth", 1.7], ["drink", 2.4], ["spray", 3.2], ["drink", 2.2], ["mouth", 1.6], ["hang", 0.9], ["turn", 1.5], ["leave"]], pull = 330;
      let act, time, mum, calf, drops, wade; const all = () => [mum, calf];
      const pose = (e, name, rate, dt) => { e.pose = e.pose.map((a, i) => ease(a, TRUNKS[name][i], rate * (1 - i * 0.05), dt)); }, tip = e => { const [x, y] = joints(e.pose)[9]; return [e.x + x * e.z * Math.sign(e.face), e.y + e.dip + y * e.z]; };
      const drawn = (g, t) => {
        const both = f => { for (const e of all()) f(e); }, shore = 186;
        // What the water shows of them: one flat shape, fainter further down.
        const pale = g.createLinearGradient(0, LINE, 0, LINE + 124), tint = mix(P.sea, mix(hex("#6A6074"), P.shadow, 0.8 * P.night), 0.8); pale.addColorStop(0, css(tint, 0.42 * wade)); pale.addColorStop(1, css(tint, 0.1 * wade)); g.fillStyle = pale; g.save(); g.clip(shape(WATER)); g.beginPath(); g.rect(-70, LINE, 400, 140); g.clip();
        g.beginPath(); both(e => { const at = (x, y) => [e.x + x * e.z * Math.sign(e.face), LINE - (y + e.dip / e.z) * e.z], oval = (x, y, a, b) => { const [p, q] = at(x, y); g.moveTo(p + a * e.z, q); g.ellipse(p, q, a * e.z, b * e.z, 0, 0, TAU); }, js = joints(e.pose); oval(-4, -58, 60, 37); oval(54, -80, 25, 27); for (const [h, o] of FEET) { const [x, y] = at(h + foot(e.far / e.z, 66, 0.74, o)[0] * e.rest, 0); g.rect(x - 9.5 * e.z, y, 19 * e.z, 44 * e.z); } js.forEach(([x, y], i) => { if (y < 2) oval(x, y, lerp(10, 4, i / 9), lerp(10, 4, i / 9)); }); }); g.fill(); g.restore();
        both(e => { if (e.x > 170) dot(g, e.x, e.y + 1, 52 * e.z, 5 * e.z, shadow(0.15)); }); g.save(); g.beginPath(); g.rect(-400, 300, shore + 400, LINE - 300); g.rect(shore, 300, 900, LINE - 294); g.clip(); both(e => elephant(g, t, e)); g.restore();
        for (const e of all()) if (e.x < 200) for (const a of [-42, 28]) { const x = e.x + a * e.z * Math.sign(e.face); if (x < shore) rings(g, t, x, LINE, 15 * e.z, 0.75); } const [tx, ty] = tip(mum), [cx, cy] = tip(calf); if (ty > LINE - 9) rings(g, t, tx, LINE + 1, 9, 0.9); if (cy > LINE - 9) rings(g, t, cx, LINE + 1, 6, 0.8);
        g.fillStyle = css(mix(P.sea, WHITE, 0.72)); g.beginPath(); for (const d of drops) if (d.age > 0) { const x = d.x + d.vx * d.age, y = d.y + d.vy * d.age + pull / 2 * d.age ** 2; if (y < LINE + 4) { g.moveTo(x + d.r, y); g.arc(x, y, d.r, 0, TAU); } } g.fill();
      };
      return passing("air", () => {
        const one = (z, calf) => ({ x: HOME, y: LINE, z, calf, face: -1, v: 0, far: 0, dip: 0, nod: 0, fan: 0.4, rest: 1, pose: [...TRUNKS.hang] }); mum = one(1.24); calf = one(0.58, true); act = time = wade = 0; drops = []; bathers = drawn;
      }, dt => {
        const [what, last] = plan[act]; time += dt; const go = (e, to, top, rate) => { const left = Math.abs(to - e.x), dir = Math.sign(to - e.x); e.v = ease(e.v, left < 1 ? 0 : Math.min(top, 6 + left * 1.5), rate, dt); const by = Math.min(left, e.v * dt); e.x += dir * by; e.far += by * (dir === Math.sign(e.face) ? 1 : -1); };
        const home = what === "leave", turn = what === "turn" ? -Math.cos(Math.PI * smooth(0, 1, time / last)) : home ? 1 : -1; mum.face = calf.face = turn; go(mum, home ? HOME : STAND, what === "turn" ? 0 : 36, 3); go(calf, home ? HOME : Math.min(HOME, Math.max(STAND + 118, mum.x + 108)), what === "turn" ? 0 : home ? 46 : 44, 4);
        for (const e of all()) { e.dip = (e.calf ? 3.6 : 7) * smooth(182, 128, e.x); const act2 = e.calf ? (what === "drink" || what === "mouth" ? (Math.sin(time * 2 + act) > 0.2 ? "drink" : "mouth") : what === "spray" && time > 0.9 ? "spray" : "hang") : TRUNKS[what] ? what : "hang"; pose(e, e.v > 8 ? "hang" : act2, act2 === "spray" ? 6 : 3.4, dt); e.fan = ease(e.fan, e.calf && what === "spray" ? 1 : 0.5, 4, dt); e.nod = ease(e.nod, act2 === "drink" ? 0.16 : act2 === "spray" ? -0.14 : 0, 4, dt); }
        wade = smooth(200, 120, mum.x); if (what === "spray" && time > 0.8 && time < 2.3) { const [x, y] = tip(mum); for (let i = Math.round(100 * dt); i > 0; i--) drops.push({ x, y, age: -Math.random() * dt, vx: 20 + Math.random() * 150, vy: -(110 + Math.random() * 100), r: 1.5 + Math.random() * 2 }); }
        for (const d of drops) d.age += dt; drops = drops.filter(d => d.age < 1.8); if (what === "walk" ? mum.x < STAND + 1.5 && calf.x < STAND + 120 : last && time > last) { act++; time = 0; } if (home && mum.x > HOME - 1.5) { bathers = null; return true; } return false;
      }, () => {});
    }
    const MEERKAT = { body: sprite("M-8 3 C-12 -10 -9 -27 -6 -34 C-3 -38 3 -38 6 -34 C9 -27 12 -10 8 3 Z", 1, 1.2), front: sprite("M-5 3 C-7 -10 -5 -23 0 -27 C5 -23 7 -10 5 3 Z", 1, 1), head: sprite("M-9 -2 C-9.6 -10 -5 -13.4 0 -13.4 C5 -13.4 9.6 -10 9 -2 C7 3.6 3 5.4 0 5.4 C-3 5.4 -7 3.6 -9 -2 Z", 1, 1) };
    // One pops up, and then another, until all four stare at the cat. A squeak and they are gone, all but the little one.
    function meerkats() {
      const UP = [0.5, 2.5, 1.5, 3.7], DOWN = [9.3, 9.6, 9.45, 11.2], PEEK = [12.6, 14.6]; let age;
      const rise = (up, down) => { const a = age - up, b = age - down; return a < 0 ? 0 : (1 - Math.exp(-11 * a) * Math.cos(13 * a)) * (1 - smooth(0, 0.16, b)); };
      return passing("ground", () => { age = 0; }, dt => (age += dt) > 16, (g, t) => {
        BURROWS.forEach(([x, y, z], i) => {
          const last = i === 3, a = Math.max(rise(UP[i], DOWN[i]), last || i !== 2 ? 0 : 0.56 * rise(...PEEK)); if (a <= 0.01) return; const since = age - UP[i], fur = dim(i % 2 ? "#C9A472" : "#BC9566"), dark = dim("#7A5E45"), pale = dim("#F0DFBE"), ink = "#2F2A30";
          const scan = Math.sin(since * 5) > 0 ? 1 : -1, alone = last && age > 9.5, look = since < 1.3 ? scan * smooth(0, 0.2, since) : alone && age < 10.9 ? (Math.floor(age * 2.2) % 2 ? -1 : 1) : 0.9, breath = 0.5 * Math.sin(t * 3 + i * 2), shock = age > 8.6 && !last || alone ? 1 : 0;
          g.save(); g.beginPath(); g.rect(x - 34, y - 90, 68, 90); g.ellipse(x, y, 13 * z, 3.6 * z, 0, 0, TAU); g.clip(); g.translate(x, y + 58 * z * (1 - a)); g.scale(z * 1.04, z * 1.04); g.lineCap = "round"; fill(g, MEERKAT.body, fur); fill(g, MEERKAT.front, pale); g.save(); g.clip(MEERKAT.body); sides((sd, q) => dot(g, sd * 11, -16, 6.4, 26, shadow(0.17 * q))); g.restore();
          g.strokeStyle = fur; g.lineWidth = 4; g.beginPath(); for (const sd of [-1, 1]) { g.moveTo(sd * 7, -28); g.quadraticCurveTo(sd * 10, -20 + breath, sd * 2.6, -17 + breath); } g.stroke(); for (const sd of [-1, 1]) dot(g, sd * 2, -16 + breath, 2, 2.4, dark);
          g.translate(0, -39 - breath * 0.6); g.rotate(look * 0.07); for (const sd of [-1, 1]) dot(g, sd * (9 - sd * look * 1.4), -3.4, 2.6, 3.4, dark); fill(g, MEERKAT.head, fur); dot(g, look * 4.4, 0.6, 5, 4, pale); const blink = (t + i * 1.3) % 3.1 < 0.12;
          for (const sd of [-1, 1]) { const ex = sd * 4.2 + look * 2.6; dot(g, ex, -4, 3 - 0.6 * sd * -look, 3.3, dark); dot(g, ex + look * 0.4, -4, 1.7, blink ? 0.4 : 1.9 + shock * 0.5, ink); if (!blink) dot(g, ex + look * 0.4 + 0.7, -4.8, 0.7, 0.7, "#FFF6E0"); } dot(g, look * 6.4, -0.6, 2, 1.5, ink); if (shock && age < 9.4) dot(g, look * 5, 3, 1.3, 1.6, ink); g.restore();
        });
      });
    }

    return {
      van: VAN, cat: CAT, kite: { x: -652, y: 600 }, water: { top: 680, bottom: 890 }, guests: { elephants, meerkats }, hat, rack,
      // What the visitor from far away stops above: the acacia the giraffes like.
      lure: () => ({ x: BROWSE.x, foot: BROWSE.y, top: BROWSE.y - 8 * size(BROWSE.y) }),
      tall: v => [{ l: v.l, r: bigX(v) + 226, t: 338 }, { l: STOP - 200, r: STOP + 60, t: 456 }, { l: 24, r: 190, t: 272 }, { l: 190, r: 566, t: 70 }, { l: 566, r: 716, t: 288 }],
      layers: [{ name: "far", top: 390, bottom: 620, paint: paintFar }, { name: "middle", top: 420, bottom: 912, paint: paintMiddle }, { name: "near", top: 40, bottom: 912, paint: paintNear }],
      after: {
        far: stars,
        middle(g, t, v, orbX) { surface(g, t, v, orbX); herd(g, t, v); gusts(g, t, v); const col = css(mix(P.grass, P.plainB, 0.35)); blades(g, t, v, BEHIND, col, 1.7); giraffes(g, t, v); blades(g, t, v, BEFORE, col, 2.2); if (bathers) bathers(g, t); },
        near(g, t, v) { blades(g, t, v, OURS, css(P.grass), 2.8); nests(g, t, v); weavers(g, t, v); eyes(g, t); }
      },
      camp(g, t) { pole(g); lights(g, t, [VAN.x + 58 * VAN.z, VAN.y - 62 * VAN.z], [POLE.x - 9, POLE.y - 116]); fire(g, t, -312, 728); },
      front(g, t, v) { blades(g, t, v, FEW, css(P.grass), 2.6); corner(g, t, v); }
    };
  }
};
