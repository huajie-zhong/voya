// The fairground: a big wheel that stops to let people on, a carousel, and a circus tent on the meadow outside a small town.
(window.Places = window.Places || {}).fair = {
  season: "summer",
  colors: {
    sky2: "- - #CBE8EE - -", sky3: "#54508F #FFE6D2 #F4F2DE #FBE5C2 -",
    farA: "#42447F #D2D2D6 #BFDACE #CED4B6 #A39EC0", farB: "#3A4577 #BCCDB8 #A6CFA0 #BCCB94 #8C94AF",
    shore: "#37497A #B0CC9E #96C97C #ABBF72 #76928F", back: "#435586 #C0D7AA #A6D386 #BACA82 #87A39C", near: "#4B5C8E #CFE2BB #B7DD96 #C8D58F #9DB5A9",
    grass: "#37477A #90B07F #74AE58 #90AA53 #66827E", path: "#62639A #EBDAC6 #EFDFBC #F0D7AA #B9A8B9"
  },
  guests: {
    dawn: ["duckparade", "birds", "plane"], day: ["freeballoon", "duckparade", "birds", "plane"], afternoon: ["freeballoon", "duckparade", "birds", "plane"],
    evening: ["freeballoon", "duckparade", "lanterns", "fox"], night: ["lanterns", "owl", "fox", "duckparade"]
  },
  build() {
    const { TAU, clamp, lerp, hex, mix, css, rng, sprite, cut, pen, dry, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, fall } = Palette;
    const { WHITE, land, strip, beyond, drifts, roundTree, fire, lights, rand, ease, gust, fill, dot, foot, passing, strokes } = Props;
    const VAN = { x: 432, y: 702, z: 1.55 }, CAT = { x: 598, y: 746 }, WHEEL = { x: -330, y: 350, r: 214 }, TENT = { x: 642, y: 642, w: 206 }, RIDE = { x: 184, y: 606, r: 58 }, TREE = { x: 26, y: 606 };
    const RED = "#D9695F", TEAL = "#4FA3A0", GOLD = "#F2C94C", CREAM = "#FBFAF5", STEEL = "#5F7488";
    const toned = (h, n = 0.45) => mix(hex(h), P.shadow, n * P.night), tone = (h, n) => css(toned(h, n));
    // Cloth with a lamp behind it.
    const cloth = h => css(mix(toned(h, 0.3), LAMP, 0.2 * P.night));

    const farY = x => 552 - 30 * Math.sin((x + 420) / 300) - 8 * Math.sin(x / 97);
    const lineY = x => 588 + 5 * Math.sin((x - 80) / 210) + 2 * Math.sin(x / 61);
    const backY = x => 645 + 5 * Math.sin((x + 200) / 260) + 2 * Math.sin(x / 83);
    const nearY = x => 762 + 9 * Math.sin((x + 260) / 330) + 3 * Math.sin(x / 109);
    // A closed shape that runs smoothly past a list of points.
    const soft = pts => { let d = `M${pts[0].join(" ")}`; for (let i = 1; i < pts.length - 1; i++) d += ` Q${pts[i].join(" ")} ${(pts[i][0] + pts[i + 1][0]) / 2} ${(pts[i][1] + pts[i + 1][1]) / 2}`; return d + ` L${pts[pts.length - 1].join(" ")}`; };

    // ---------- far: the town and its trees ----------
    const clump = (g, list, f, col) => cut(g, list.map(([x, r]) => E(x, f(x) - r * 0.55, r, r * 0.92)).join(" "), css(col), 0, 0);
    function steeple(g, x, y) {
      const c = (d, f) => cut(g, d, f, x, y, 1, 3), wall = css(mix(P.wall, P.sky3, 0.28)), top = css(mix(P.roof, P.sky3, 0.3)); c(R(-7, -44, 14, 48, 1), wall); c("M-10 -42 L0 -84 L10 -42 Z", top); sides((sd, q) => c(R(sd > 0 ? 1.5 : -7, -44, 5.5, 48), shadow(0.14 * q))); c(R(-2, -33, 4, 7, 2), css(P.window));
    }
    function house(g, x, y, z, roof) {
      const c = (d, f) => cut(g, d, f, x, y, z, 3), wall = mix(P.wall, P.sky3, 0.24); c(R(-15, -19, 30, 23), css(wall)); c("M-20 -18 L-12 -34 L12 -34 L20 -18 Z", css(mix(mix(hex(roof), P.sky3, 0.34), P.shadow, 0.5 * P.night))); sides((sd, q) => c(R(sd > 0 ? 3 : -15, -19, 12, 23), shadow(0.12 * q))); c(`${R(-9, -13, 5, 7, 1)} ${R(4, -13, 5, 7, 1)}`, css(mix(mix(P.shadow, wall, 0.5), LAMP, P.night)));
    }
    function paintFar(g, v) {
      cut(g, land(farY, v), css(P.farA)); clump(g, [[-742, 15], [-716, 20], [-688, 14], [356, 14], [380, 19], [408, 15]], farY, mix(P.farB, P.farA, 0.35));
      const y = 588; steeple(g, -46, y - 14);
      for (const [x, z, c, up] of [[-112, 0.94, "#D9695F", 5], [-76, 1.12, "#C8846A", 1], [-14, 1.02, "#6F8FA8", 4], [90, 0.9, "#C8846A", 5]]) house(g, x, y - up, z, c);
      clump(g, beyond(v, 40, 74).map((x, i) => [x, 20 + (i * 7) % 12]).filter(([x]) => Math.abs(x + 20) > 130), x => lineY(x) + 4, mix(P.farB, P.shadow, 0.05)); clump(g, [[-150, 17], [-128, 13], [56, 12], [122, 15], [146, 20]], x => lineY(x) + 5, mix(P.farB, P.leaf2, 0.18));
    }

    // ---------- middle: the wheel's stand, the ride and the tent ----------
    const FOOT = 646, HUB = WHEEL.y;
    function stand(g) {
      const { x } = WHEEL, c = (d, f) => cut(g, d, f, x, 0, 1, 4), back = css(mix(toned("#3F7F86"), P.sky2, 0.34)); c(`M6 ${HUB - 6} L-92 ${FOOT - 12} L-80 ${FOOT - 12} L16 ${HUB + 20} L112 ${FOOT - 12} L124 ${FOOT - 12} L22 ${HUB - 6} Z`, back); pen(g, `M-44 ${HUB + 150} H74`, back, 6, x, 0, 1, 3);
      c(`M-104 ${FOOT - 20} L104 ${FOOT - 20} L118 ${FOOT} L-118 ${FOOT} Z`, tone("#C79F72")); c(`M-118 ${FOOT} L118 ${FOOT} L118 ${FOOT + 10} L-118 ${FOOT + 10} Z`, tone("#8F6B4D"));
      for (let i = -4; i < 5; i++) pen(g, `M${i * 22} ${FOOT - 19} L${i * 25} ${FOOT - 1}`, shadow(0.16), 1.8, x, 0, 1, 2);
    }
    // Where the roof's stripes meet the eave: even steps around a circle, seen from the side.
    const rib = (i, n, w) => -Math.cos(Math.PI * i / n) * w;
    function tent(g) {
      const { x, y, w } = TENT, c = (d, f) => cut(g, d, f, x, y, 1, 5), n = 9, cream = cloth("#FFFBF0"), red = cloth(RED), eave = -66, top = -206;
      if (P.night > 0.05) { halo(g, x, y - 60, 250, LAMP, 0.26 * P.night); }
      c(R(-w + 8, eave, w * 2 - 16, 74), cream); for (let i = 0; i < n * 2; i += 2) { const a = rib(i, n * 2, w - 8), b = rib(i + 1, n * 2, w - 8); c(`M${a} ${eave} L${b} ${eave} L${b} 8 L${a} 8 Z`, red); }
      if (P.night > 0.05) c(R(-w + 8, eave, w * 2 - 16, 74), css(LAMP, 0.2 * P.night)); sides((sd, q) => c(R(sd > 0 ? w * 0.48 : -w + 8, eave, w * 0.52 - 8, 74), shadow(0.16 * q))); c(R(-w + 8, eave, w * 2 - 16, 17), shadow(0.2));
      c(`M-34 8 L-30 -42 Q0 -66 30 -42 L34 8 Z`, css(mix(toned("#5B3E4A"), LAMP, 0.75 * P.night))); c(`M-34 8 L-32 -44 L-6 -56 Q-10 -22 -24 8 Z M34 8 L32 -44 L6 -56 Q10 -22 24 8 Z`, tone(GOLD, 0.4));
      const edge = (i, u) => { const a = rib(i, n, w); return `${a} ${eave} Q${a * 0.42 + u} ${lerp(eave, top, 0.36)} ${a * 0.05} ${top}`; }, back = i => { const a = rib(i, n, w); return `${a * 0.05} ${top} Q${a * 0.42} ${lerp(eave, top, 0.36)} ${a} ${eave}`; };
      for (let i = 0; i < n; i++) c(`M${back(i)} L${edge(i + 1, 0)} Z`, i % 2 ? cream : red);
      sides((sd, q) => { const a = sd * w; c(`M${sd * 5} ${top} Q${a * 0.42} ${lerp(eave, top, 0.36)} ${a} ${eave} L${a * 0.5} ${eave} Q${a * 0.24} ${lerp(eave, top, 0.36)} 0 ${top} Z`, shadow(0.15 * q)); });
      let d = `M${-w - 5} ${eave - 4}`; for (let i = 0; i < 18; i++) { const a = lerp(-w - 5, w + 5, i / 18), b = lerp(-w - 5, w + 5, (i + 1) / 18); d += `${i ? "" : ` L${a} ${eave + 6}`} Q${(a + b) / 2} ${eave + 20} ${b} ${eave + 6}`; } c(`${d} L${w + 5} ${eave - 4} Z`, tone(GOLD, 0.4)); c(R(-w - 5, eave - 6, w * 2 + 10, 5, 2), tone("#E8B75A", 0.4));
      c(R(-3, top - 32, 6, 40, 1), tone("#8A6E52")); c(E(0, top - 34, 5), tone(GOLD)); c(`M-13 ${top + 8} Q0 ${top - 14} 13 ${top + 8} Z`, tone(GOLD, 0.4)); for (const sd of [-1, 1]) { c(R(sd * (w + 4) - 2, eave - 30, 4, 104, 1), tone("#8A6E52")); pen(g, `M${sd * (w + 4)} ${eave - 6} L${sd * (w + 48)} 8`, shadow(0.4), 1.6, x, y, 1, 2); }
      if (P.snowy) c(`M${-w * 0.8} ${eave - 16} Q${-w * 0.36} ${top * 0.6} -8 ${top - 4} L8 ${top - 4} Q${w * 0.36} ${top * 0.6} ${w * 0.8} ${eave - 16} Q${w * 0.6} ${eave - 30} ${w * 0.42} ${eave - 20} Q${w * 0.22} ${eave - 44} 0 ${eave - 28} Q${-w * 0.2} ${eave - 46} ${-w * 0.4} ${eave - 22} Q${-w * 0.6} ${eave - 32} ${-w * 0.8} ${eave - 16} Z`, css(P.cap));
    }
    function paintMiddle(g, v) {
      cut(g, land(lineY, v), css(P.shore)); cut(g, strip(lineY, -1, 4, v), css(P.snowy ? P.cap : mix(P.shore, P.light, 0.24))); drifts(g, [[-560, 628, 100], [-40, 622, 90], [330, 630, 110]]);
      beyond(v, 860, 150).forEach((x, i) => { if (Math.abs(x) > 840) roundTree(g, x, 634 + i % 3 * 4, 0.9 + (i * 3 % 4) * 0.12); }); roundTree(g, TREE.x, TREE.y, 0.62);
      if (P.night > 0.05) { const { x, y } = WHEEL; g.save(); g.globalCompositeOperation = "lighter"; for (const [w, a] of [[170, 0.05], [112, 0.06], [62, 0.08]]) { g.strokeStyle = css([255, 168, 100], a * P.night); g.lineWidth = w; g.beginPath(); g.arc(x, y, 225, 0, TAU); g.stroke(); } g.restore(); halo(g, RIDE.x, RIDE.y - 34, 118, LAMP, 0.42 * P.night); }
      stand(g); tent(g);
      const c = (d, f) => cut(g, d, f, RIDE.x, RIDE.y, 1, 3); c(E(0, 20, 96, 10), shadow(0.15)); c("M-76 0 L-72 14 Q-50 25 0 26 Q50 25 72 14 L76 0 Z", tone("#8F4A44")); for (let i = 0; i < 8; i++) { const a = rib(i + 0.2, 8, 74), b = rib(i + 0.8, 8, 74), low = q => 13 * Math.sqrt(1 - q * q / 5776); c(`M${a} ${low(a) + 2} L${b} ${low(b) + 2} L${b * 0.96} ${low(b) + 9} L${a * 0.96} ${low(a) + 9} Z`, tone(GOLD, 0.4)); } c(E(0, 0, 76, 14.4), tone("#E9CFA6")); c(E(0, 0, 66, 12), tone("#D8B98C"));
    }

    // ---------- the big wheel ----------
    // One round of its timetable: it gathers speed for RAMP seconds, turns, slows for RAMP seconds and stands for STAY, five cabins further on.
    const N = 12, STEP = TAU / N, W = 0.15, RAMP = 4.5, GO = 5 * STEP / W - RAMP, STAY = 6.5, ROUND = GO + 2 * RAMP + STAY, OFFSET = 9;
    const ramp = q => W * RAMP * (q * q * q - q * q * q * q / 2);
    const turnAt = t => { const n = Math.floor((t + OFFSET) / ROUND), u = t + OFFSET - n * ROUND, all = 5 * STEP; return n * all + (u < RAMP ? ramp(u / RAMP) : u < RAMP + GO ? W * (u - RAMP / 2) : u < GO + 2 * RAMP ? all - ramp((GO + 2 * RAMP - u) / RAMP) : all); };
    // Cabins are pendulums: their pivot's own acceleration sets them swinging, most when the wheel stops or starts.
    const swings = Array.from({ length: N }, () => [0, 0]); let swungTo = null;
    function swing(t, v) {
      if (swungTo == null || t < swungTo || t - swungTo > 12) swungTo = t - 6;
      for (; swungTo < t; swungTo += 1 / 60) {
        const h = 0.05, a0 = turnAt(swungTo - h), a1 = turnAt(swungTo), a2 = turnAt(swungTo + h), w = (a2 - a0) / (2 * h), push = (a2 - 2 * a1 + a0) / (h * h), air = 0.05 * (gust(WHEEL.x, swungTo, v.wind) - 1);
        swings.forEach((s, i) => { const a = a1 + i * STEP, ax = -WHEEL.r * (w * w * Math.cos(a) + push * Math.sin(a)); s[1] += (-6 * s[0] - 0.55 * s[1] + 0.062 * ax - air * (1 + 0.3 * Math.sin(i * 2.4))) / 60; s[0] += s[1] / 60; });
      }
    }
    const ring = (r, p = new Path2D()) => { p.moveTo(r, 0); p.arc(0, 0, r, 0, TAU); return p; }, OUT = 225, IN = 201;
    const FRAME = { rim: ring(OUT), inner: ring(IN, ring(104)), spokes: new Path2D(), struts: new Path2D(), star: sprite("M0 -20 L5.6 -7 L19 -6.2 L8.8 2.8 L11.8 16.2 L0 8.8 L-11.8 16.2 L-8.8 2.8 L-19 -6.2 L-5.6 -7 Z", 1, 1) };
    for (let i = 0; i < N; i++) { const a = (i + 0.5) * STEP; FRAME.spokes.moveTo(Math.cos(a) * 22, Math.sin(a) * 22); FRAME.spokes.lineTo(Math.cos(a) * OUT, Math.sin(a) * OUT); }
    for (let i = 0; i < 48; i++) { const a = i * TAU / 48, b = (i + 1) * TAU / 48, [p, q] = i % 2 ? [IN, OUT] : [OUT, IN]; FRAME.struts.moveTo(Math.cos(a) * p, Math.sin(a) * p); FRAME.struts.lineTo(Math.cos(b) * q, Math.sin(b) * q); }
    // Bulbs in groups that light together: five that chase round the rim, five that run out along the spokes.
    const bulbs = (list, r) => { const p = new Path2D(); for (const [x, y] of list) { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); } return p; }, around = (n, r, from) => Array.from({ length: n }, (_, i) => { const a = (i + from) * TAU / n; return [Math.cos(a) * r, Math.sin(a) * r]; });
    const RIM = [0, 1, 2, 3, 4].map(k => around(12, OUT, k / 5)), RAYS = [52, 84, 124, 152, 180].map(r => around(N, r, 0.5)), LAMPS = [...RIM, ...RAYS].map((list, i) => ({ bulb: bulbs(list, 3.4), glow: bulbs(list, i < 5 ? 10 : 8), late: i < 5 ? i / 5 : (i - 5) / 5 + 0.1 }));
    const CAR = {
      roof: sprite("M-28 16 Q-24 3 0 1 Q24 3 28 16 Q21 21 14 16 Q7 21 0 16 Q-7 21 -14 16 Q-21 21 -28 16 Z", 1, 1.2), back: sprite(R(-21, 13, 42, 27), 1, 1), posts: sprite(`${R(-22, 14, 3.4, 26)} ${R(18.6, 14, 3.4, 26)}`, 1, 0.8), tub: sprite("M-25 38 L25 38 Q26 58 12 61 L-12 61 Q-26 58 -25 38 Z", 1, 1.4), rail: sprite(R(-27, 36, 54, 5.4, 2.4), 1, 1), spot: sprite(E(0, 50, 5), 1, 0.6),
      snow: sprite("M-25 10 Q-20 -1 0 -3 Q20 -1 25 10 Q12 5 4 9 Q-8 4 -25 10 Z", 1, 1.4)
    }, COATS = [[RED, CREAM], [GOLD, RED], [TEAL, CREAM], ["#8E83B8", GOLD]], HAIR = ["#6B4B3A", "#3B3A40", "#C98F4C", "#A9543E"];
    function cabin(g, i, x, y, tilt) {
      const [col, trim] = COATS[i % 4], c = tone(col, 0.26); g.save(); g.translate(x, y); g.rotate(tilt); fill(g, CAR.back, css(mix(mix(P.sky2, P.shadow, 0.24), hex("#FFD89A"), 0.9 * P.night)));
      if (i % 3 !== 1) for (const [a, n] of i % 2 ? [[-7, 0], [8, 1]] : [[1, 2]]) { dot(g, a, 38, 7, 5.4, tone(COATS[(i + n + 1) % 4][0], 0.3)); dot(g, a, 25.4, 5.4, 4.6, tone(HAIR[(i + n) % 4], 0.3)); dot(g, a, 28.6, 4.8, 4.8, tone("#F2CDB0", 0.3)); for (const e of [-1.7, 1.7]) dot(g, a + e, 28.4, 0.7, 0.9, "#4A3830"); }
      fill(g, CAR.posts, tone(CREAM, 0.35)); fill(g, CAR.tub, c); fill(g, CAR.rail, tone(trim, 0.35)); fill(g, CAR.spot, tone(trim, 0.35)); fill(g, CAR.roof, c); if (P.snowy) fill(g, CAR.snow, css(P.cap));
      sides((sd, q) => { g.fillStyle = shadow(0.15 * q); g.fillRect(sd > 0 ? 9 : -25, 41, 16, 17); }); dot(g, 0, 0, 4.6, 4.6, tone(STEEL)); g.restore();
    }
    function wheel(g, t, v) {
      swing(t, v); const a = turnAt(t), red = tone(RED, 0.4), steel = tone(STEEL, 0.4), far = css(mix(toned(STEEL, 0.4), P.sky2, 0.46)), { x, y, r } = WHEEL;
      g.save(); g.translate(x, y); g.lineCap = "butt"; g.save(); g.translate(13, -6); g.rotate(a); g.strokeStyle = far; g.lineWidth = 5; g.stroke(FRAME.rim); g.lineWidth = 2.6; g.stroke(FRAME.inner); g.stroke(FRAME.spokes); g.restore();
      for (let i = 0; i < N; i++) cabin(g, i, Math.cos(a + i * STEP) * r + 6, Math.sin(a + i * STEP) * r - 3, swings[i][0]);
      g.rotate(a); if (P.night > 0.05) { g.save(); g.globalCompositeOperation = "lighter"; for (const [w, q] of [[34, 0.1], [17, 0.16]]) { g.strokeStyle = css(LAMP, q * P.night); g.lineWidth = w; g.stroke(FRAME.rim); } g.restore(); }
      g.strokeStyle = steel; g.lineWidth = 2; g.stroke(FRAME.struts); g.lineWidth = 3.2; g.stroke(FRAME.spokes); g.lineWidth = 3; g.stroke(FRAME.inner); g.strokeStyle = red; g.lineWidth = 7; g.stroke(FRAME.rim);
      const lit = LAMPS.map(l => 0.5 + 0.5 * Math.cos(TAU * (l.late - t * 0.32))); LAMPS.forEach((l, i) => { if (P.night > 0.05) { g.fillStyle = css([255, 196, 104], P.night * (0.1 + 0.26 * lit[i])); g.fill(l.glow); } g.fillStyle = css(mix(toned("#F6E7C2", 0.2), [255, 246, 214], P.night * lit[i]), lerp(0.95, 0.55 + 0.45 * lit[i], P.night)); g.fill(l.bulb); });
      dot(g, 0, 0, 27, 27, red); dot(g, 0, 0, 22.5, 22.5, tone(CREAM, 0.25)); fill(g, FRAME.star, tone(GOLD, 0.1)); g.restore();
      const c = (d, f) => cut(g, d, f, x, 0, 1, 4), teal = tone("#2F7C84"); c(`M-7 ${HUB} L-124 ${FOOT} L-106 ${FOOT} L0 ${HUB + 34} L106 ${FOOT} L124 ${FOOT} L7 ${HUB} Z`, teal); c(`M-58 ${HUB + 152} L58 ${HUB + 152} L61 ${HUB + 162} L-61 ${HUB + 162} Z`, teal); sides((sd, q) => c(`M${sd * 7} ${HUB} L${sd * 124} ${FOOT} L${sd * 115} ${FOOT} L0 ${HUB + 16} Z`, shadow(0.2 * q))); dot(g, x, y, 10, 10, teal); dot(g, x, y, 4.6, 4.6, tone(GOLD, 0.2));
    }

    // ---------- the carousel ----------
    const HORSE = {
      body: sprite("M-13 -3 Q-15 -13 -5 -12.4 L5 -12.4 Q8 -19 13 -23 L15.4 -27 L17 -23.4 Q23.6 -20 23 -15.6 L18 -14.6 Q14.6 -7 10 -3 Q0 1 -13 -3 Z", 1, 1), mane: sprite("M4 -12 Q6 -20 14 -25 L10.6 -16 Q9 -11 7 -10 Z M-12 -11 Q-21 -10 -20 0 Q-16 -3 -12.6 -6 Z", 1, 0.8), saddle: sprite("M-6 -13 Q0 -15 5 -13 L4 -5 L-5 -5 Z", 1, 0.6), legs: new Path2D("M-10 -4 L-16 2 L-13 7 M-7 -3 L-4 4 L-7 8 M9 -4 L15 -1 L13 5 M6 -3 L4 4 L7 7")
    }, SKINS = ["#FBFAF5", "#E3B98C", "#F3D9D3", "#B9C7D3"], TACK = [RED, TEAL, GOLD, "#8E83B8"], SPIN = 0.5;
    // Seen a little from above: across is the cosine, near and far the sine. A horse going past the end of the circle is seen from behind or in front, so it looks short.
    function carousel(g, t) {
      const { x, y, r } = RIDE, brass = tone("#E8C86A", 0.3); g.save(); g.translate(x, y);
      const herd = Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8 - t * SPIN; return { i, px: Math.cos(a) * r, near: Math.sin(a) }; }).sort((a, b) => a.near - b.near);
      const horse = ({ i, px, near }) => {
        const z = 1 + 0.15 * near, py = near * 10, up = -17 + 4.5 * Math.sin(t * SPIN * 3 + i * Math.PI / 2 * 1.5), face = (near < 0 ? -1 : 1) * Math.max(0.36, Math.abs(near)); g.strokeStyle = brass; g.lineWidth = 2.2 * z; g.beginPath(); g.moveTo(px, py); g.lineTo(px, -66); g.stroke();
        g.save(); g.translate(px, py + up * z); g.scale(z * face, z); const coat = tone(SKINS[i % 4], 0.35 + (near < 0 ? 0.2 : 0)); g.strokeStyle = coat; g.lineWidth = 3; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(HORSE.legs); fill(g, HORSE.body, coat); fill(g, HORSE.mane, tone(TACK[(i + 1) % 4])); fill(g, HORSE.saddle, tone(TACK[i % 4], 0.35)); if (near < 0) fill(g, HORSE.body, shadow(0.16)); g.restore();
      };
      herd.filter(h => h.near < 0).forEach(horse);
      g.fillStyle = css(mix(toned("#F3E3C4", 0.3), [255, 220, 150], 0.7 * P.night)); g.fillRect(-19, -70, 38, 73); g.fillStyle = tone(RED, 0.35); for (let k = 0; k < 6; k++) { const a = ((k * TAU / 6 - t * SPIN) % TAU + TAU) % TAU; if (a < Math.PI) g.fillRect(Math.cos(a) * 19 - 3 * Math.sin(a), -64, 6 * Math.sin(a), 60); } sides((sd, q) => { g.fillStyle = shadow(0.16 * q); g.fillRect(sd > 0 ? 7 : -19, -70, 12, 73); });
      herd.filter(h => h.near >= 0).forEach(horse);
      // The roof turns with the horses, so its stripes slide across and disappear round the side.
      const w = 82, eave = -70, tip = -116; g.fillStyle = cloth(CREAM); g.beginPath(); g.moveTo(-w, eave); g.quadraticCurveTo(-w * 0.4, eave - 18, -3, tip); g.lineTo(3, tip); g.quadraticCurveTo(w * 0.4, eave - 18, w, eave); g.closePath(); g.fill(); g.fillStyle = cloth(TEAL); g.beginPath();
      const side = a => Math.cos(clamp(a, 0, Math.PI)) * w; for (let k = 0; k < 7; k++) { const a = ((k * TAU / 7 - t * SPIN) % TAU + TAU) % TAU, b = a + TAU / 14; for (const o of [0, -TAU]) { const p = side(a + o), q = side(b + o); if (p - q < 1.4) continue; g.moveTo(p, eave); g.quadraticCurveTo(p * 0.4, eave - 18, p * 0.04, tip); g.lineTo(q * 0.04, tip); g.quadraticCurveTo(q * 0.4, eave - 18, q, eave); } } g.fill();
      g.fillStyle = tone(GOLD, 0.3); g.beginPath(); g.moveTo(-w - 2, eave - 3); g.lineTo(w + 2, eave - 3); g.lineTo(w + 2, eave + 5); for (let i = 0; i < 10; i++) { const a = lerp(w + 2, -w - 2, i / 10), b = lerp(w + 2, -w - 2, (i + 1) / 10); g.quadraticCurveTo((a + b) / 2, eave + 15, b, eave + 5); } g.closePath(); g.fill();
      sides((sd, q) => { g.fillStyle = shadow(0.15 * q); g.beginPath(); g.moveTo(sd * 3, tip); g.quadraticCurveTo(sd * w * 0.4, eave - 18, sd * w, eave); g.lineTo(sd * w * 0.42, eave); g.quadraticCurveTo(sd * w * 0.2, eave - 18, 0, tip); g.fill(); }); dot(g, 0, tip - 3, 4.4, 4.4, tone(RED, 0.3));
      for (const k of [0, 1]) { const on = 0.5 + 0.5 * Math.cos(t * 2.4 + k * Math.PI); g.fillStyle = css([255, 200, 110], P.night * (0.14 + 0.2 * on)); g.beginPath(); for (let i = k; i < 11; i += 2) { const px = lerp(-w, w, i / 10); g.moveTo(px + 8, eave + 1); g.arc(px, eave + 1, 8, 0, TAU); } if (P.night > 0.05) g.fill(); g.fillStyle = css(mix(toned("#FFF6DC", 0.1), [255, 240, 196], P.night), lerp(1, 0.6 + 0.4 * on, P.night)); g.beginPath(); for (let i = k; i < 11; i += 2) { const px = lerp(-w, w, i / 10); g.moveTo(px + 2.6, eave + 1); g.arc(px, eave + 1, 2.6, 0, TAU); } g.fill(); }
      g.restore();
    }
    // A pennant streams further out and flutters faster in more wind.
    function flag(g, x, y, len, high, col, t, v) {
      const w = clamp(gust(x, t, v.wind), 0.2, 2.4), out = Math.min(1, 0.45 + 0.4 * w), at = q => [x + len * q * out, y + len * q * (1 - out) * 0.9 + Math.sin(q * 5 - t * (3 + 1.6 * w) + x) * high * 0.2 * q]; g.fillStyle = tone(col, 0.35); g.beginPath(); for (let i = 0; i <= 6; i++) { const [a, b] = at(i / 6); g.lineTo(a, b - high / 2 * (1 - 0.86 * i / 6)); } for (let i = 6; i >= 0; i--) { const [a, b] = at(i / 6); g.lineTo(a, b + high / 2 * (1 - 0.86 * i / 6)); } g.fill();
    }
    function flags(g, t, v) { const { x, y, w } = TENT; flag(g, x + 3, y - 230, 40, 17, RED, t, v); flag(g, x - w - 2, y - 89, 24, 12, TEAL, t, v); flag(g, x + w + 6, y - 89, 24, 12, GOLD, t, v); }

    // ---------- near: stalls, the path and the lights along it ----------
    const PATH = (() => { const L = [[-172, 660], [-128, 667], [-74, 681], [-30, 702], [-22, 732], [-66, 778], [-160, 838], [-236, 912]], Q = [[-140, 660], [-88, 667], [-20, 681], [50, 702], [90, 734], [84, 780], [56, 838], [40, 912]]; return `${soft(L)} L${soft(Q.reverse()).slice(1)} Z`; })();
    function stall(g, x, y, z, col, goods) {
      const c = (d, f) => cut(g, d, f, x, y, z, 4), a = cloth(col), cream = cloth(CREAM), wood = tone("#A87F58"); fall(g, x, y + 2, 50 * z, 30); if (P.night > 0.05) halo(g, x, y - 48 * z, 74 * z, LAMP, 0.5 * P.night);
      c(R(-40, -66, 80, 68, 1), css(mix(toned("#7D5B50"), LAMP, 0.55 * P.night))); for (const sd of [-1, 1]) c(R(sd * 40 - 2.5, -74, 5, 76, 1), wood);
      if (goods === "toys") for (const [i, p] of [[0, RED], [1, GOLD], [2, TEAL], [3, "#E98AA8"]].entries()) { const u = -27 + i * 18; c(`${E(u, -44, 7, 7.6)} ${E(u - 5, -52, 3)} ${E(u + 5, -52, 3)}`, tone(p[1], 0.3)); c(E(u, -43, 3.2, 2.6), tone(CREAM, 0.3)); }
      else { c("M-22 -30 L-26 -56 L26 -56 L22 -30 Z", css(mix(toned("#CDE9E6"), LAMP, 0.4 * P.night))); c(`${E(-14, -36, 9)} ${E(0, -39, 11)} ${E(14, -36, 9)} ${E(-6, -45, 7)} ${E(8, -46, 7)}`, tone("#F9E7B0", 0.25)); }
      c(R(-44, -31, 88, 7, 2), wood); c(R(-41, -24, 82, 26, 1), cream); for (let i = 0; i < 4; i++) c(R(-41 + i * 20.5, -24, 10.2, 26), a); sides((sd, q) => c(R(sd > 0 ? 16 : -41, -66, 25, 68), shadow(0.14 * q)));
      let d = ""; for (let i = 0; i < 7; i++) { const p = i / 7, q = (i + 1) / 7, f = `M${lerp(-38, 38, p)} -86 L${lerp(-38, 38, q)} -86 L${lerp(-50, 50, q)} -62 Q${lerp(-50, 50, (p + q) / 2)} -52 ${lerp(-50, 50, p)} -62 Z`; if (i % 2) d += f; else c(f, a); } c(d, cream); c(R(-40, -90, 80, 6, 2), tone(col, 0.6)); if (P.snowy) c("M-42 -88 Q-30 -97 0 -95 Q30 -97 42 -88 L45 -76 Q30 -84 14 -77 Q0 -85 -16 -77 Q-32 -84 -45 -76 Z", css(P.cap));
    }
    const BOOTH = { x: -176, y: 664 };
    function booth(g) {
      const { x, y } = BOOTH, c = (d, f) => cut(g, d, f, x, y, 1, 3); fall(g, x, y + 2, 28, 22); if (P.night > 0.05) halo(g, x, y - 46, 56, LAMP, 0.55 * P.night); c("M-23 2 L-21 -62 L21 -62 L23 2 Z", cloth(CREAM)); c("M-23 2 L-22 -26 L22 -26 L23 2 Z", tone(TEAL)); c("M-13 -30 L-13 -50 Q0 -60 13 -50 L13 -30 Z", css(mix(toned("#6B5560"), [255, 214, 140], 0.95 * P.night))); dot(g, x, y - 38, 6, 6.4, tone("#F2CDB0", 0.3)); dot(g, x, y - 42.6, 6.8, 4, tone(RED, 0.3)); c("M-9 -30 Q-8 -34 0 -34 Q8 -34 9 -30 Z", tone(GOLD, 0.3)); c(R(-17, -31, 34, 4, 1), tone("#A87F58"));
      for (const a of [-12, 0, 12]) c(R(a - 2, -22, 4, 20, 1), tone(CREAM, 0.5)); sides((sd, q) => c(`M${sd * 23} 2 L${sd * 21} -62 L${sd * 9} -62 L${sd * 10} 2 Z`, shadow(0.15 * q)));
      for (let i = 0; i < 6; i++) { const p = -29 + i * 9.67; c(`M${p} -62 L${p + 9.67} -62 L${(p + 9.67) * 0.06} -98 L${p * 0.06} -98 Z`, cloth(i % 2 ? CREAM : RED)); } c("M-31 -65 H31 L31 -59 H-31 Z", tone(GOLD, 0.35)); c(E(0, -100, 4), tone(GOLD, 0.35)); if (P.snowy) c("M-24 -70 L0 -103 L24 -70 Q10 -78 0 -72 Q-10 -78 -24 -70 Z", css(P.cap));
    }
    // People no bigger than thumbs: legs, a coat, a head and some hair.
    function person(g, x, y, z, coat, hair, legs = "#4A5568") { const c = (d, f) => cut(g, d, f, x, y, z, 1.5); c(E(0, 0, 8, 2), shadow(0.18)); c("M-4 0 L-3.6 -13 L-0.6 -13 L-0.8 0 Z M0.8 0 L0.6 -13 L3.6 -13 L4 0 Z", tone(legs)); c("M-6.6 -10 Q-7 -25 0 -26 Q7 -25 6.6 -10 Z", tone(coat)); c(E(0, -30, 5.2), tone("#F2CDB0")); c("M-5.8 -29 Q-6 -36.6 0 -36.6 Q6 -36.6 5.8 -30 Q2 -33 -5.8 -29 Z", tone(hair)); }
    const POSTS = [[-96, 662, 100], [-12, 676, 124], [76, 706, 158]], TOPS = [[BOOTH.x, BOOTH.y - 100], ...POSTS.map(([x, y, h]) => [x, y - h])], SAG = [44, 52, 62], BULBS = [RED, GOLD, TEAL, "#E98AA8", GOLD];
    // The bulbs along the path grow as they come nearer.
    const FESTOON = TOPS.slice(1).flatMap(([x1, y1], k) => { const [x0, y0] = TOPS[k], n = 5 + (k > 1), sag = SAG[k]; return Array.from({ length: n }, (_, i) => { const q = (i + 0.5) / n; return { x: lerp(x0, x1, q), y: lerp(y0, y1, q) + sag * q * (1 - q) + 4, r: [2.6, 3, 3.6][k], c: BULBS[(i + k * 2) % 5] }; }); });
    function festoon(g) {
      const wood = tone("#8A6E52"); for (const [x, y, h] of POSTS) { const w = h / 40; cut(g, E(0, 1, w * 2.4, w * 0.7), shadow(0.2), x, y, 1, 1); cut(g, R(-w / 2, -h, w, h + 3, 1), wood, x, y, 1, 3); sides((sd, q) => cut(g, R(sd > 0 ? 0 : -w / 2, -h, w / 2, h + 3), shadow(0.2 * q), x, y, 1, 3)); cut(g, E(0, -h, w * 0.9), tone(GOLD, 0.3), x, y, 1, 2); }
      TOPS.slice(1).forEach(([x1, y1], k) => { const [x0, y0] = TOPS[k], sag = SAG[k]; let d = `M${x0} ${y0}`; for (let i = 1; i <= 12; i++) { const q = i / 12; d += ` L${lerp(x0, x1, q).toFixed(1)} ${(lerp(y0, y1, q) + sag * q * (1 - q)).toFixed(1)}`; } pen(g, d, css(P.trunk), 1.6, 0, 0, 1, 1); });
      for (const b of FESTOON) { if (P.night > 0.05) halo(g, b.x, b.y + 2, b.r * 3.6, hex(b.c), 0.55 * P.night); cut(g, E(0, 0, b.r, b.r * 1.3), tone(b.c, 0.05), b.x, b.y, 1, 0.6); }
    }
    const daisy = (g, x, y, z) => { cut(g, [0, 1, 2, 3, 4].map(i => E(Math.cos(i * TAU / 5) * 4, Math.sin(i * TAU / 5) * 2.9, 2.7, 2)).join(" "), dim("#FBFAF5", 0.5), x, y, z, 0.6); cut(g, E(0, 0, 2.2, 1.7), dim(GOLD, 0.5), x, y, z, 0.6); };
    function paintNear(g, v) {
      cut(g, land(backY, v), css(P.back)); cut(g, strip(backY, -1, 4, v), css(P.snowy ? P.cap : mix(P.back, P.light, 0.26))); drifts(g, [[-640, 716, 120], [-300, 706, 110], [260, 726, 90], [720, 716, 110]]); const r = rng(53); for (let i = 0; i < 4; i++) dry(g, -680 + i * 420 + r() * 60, 704 + r() * 26, 160 + r() * 130, 12, 0.02, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.15 : 0.05), 780 + i);
      cut(g, PATH, css(P.path), 0, 0, 1, 5); if (P.night > 0.05) { cut(g, E(-130, 672, 90, 13), css(LAMP, 0.14 * P.night), 0, 0); cut(g, E(-330, 662, 170, 12), css(LAMP, 0.1 * P.night), 0, 0); cut(g, E(-560, 682, 150, 16), css(LAMP, 0.12 * P.night), 0, 0); }
      stall(g, -486, 656, 1.02, TEAL, "corn"); stall(g, -586, 672, 1.3, RED, "toys"); booth(g);
      for (const [x, y, z, c, h] of [[-120, 676, 1, "#6F8FA8", "#6B4B3A"], [-103, 679, 0.72, GOLD, "#C98F4C"], [-78, 684, 1.06, RED, "#3B3A40"], [-526, 684, 1.1, TEAL, "#A9543E"], [-508, 687, 0.76, RED, "#6B4B3A"]]) person(g, x, y, z, c, h);
      festoon(g);
      cut(g, land(nearY, v), css(P.near)); drifts(g, [[-600, 812, 170], [360, 806, 150], [640, 852, 180], [-700, 880, 150]]); g.save(); g.clip(Paper.shape(land(nearY, v))); cut(g, PATH, css(mix(P.path, P.near, 0.12)), 0, 0, 1, 5); g.restore();
      const q = rng(97); strokes(g, v, q, 792, 800);
      for (let i = 0; i < 60; i++) { const x = Math.round(lerp(v.l, v.r, q())), y = Math.round(778 + q() * 112); if (x < v.ox - v.half + 350 || Math.abs(x - v.ox) < 340 || x > -250 && x < 110) continue; daisy(g, x, y, 1 + (y - 778) / 200); }
    }

    // ---------- a bunch of balloons, held by somebody just out of sight ----------
    const TOY = { skin: sprite("M0 34 C-20 24 -28 6 -27 -8 C-26 -26 -13 -35 0 -35 C13 -35 26 -26 27 -8 C28 6 20 24 0 34 Z", 1, 2), knot: sprite("M-4 40 L0 32 L4 40 Z", 1, 0.6), shine: sprite("M-16 -8 Q-16 -22 -5 -27 Q-9 -18 -10 -7 Q-13 -3 -16 -8 Z", 1, 1) }, BUNCH = [[2, -160, 1, "#8E83B8"], [-58, -138, 1.05, TEAL], [62, -142, 1.1, GOLD], [-22, -112, 1.12, RED], [38, -92, 1.16, "#E98AA8"]];
    function toy(g, col, z) { fill(g, TOY.knot, dim(col)); fill(g, TOY.skin, dim(col)); sides((sd, q) => { g.save(); g.clip(TOY.skin); dot(g, sd * 24, 6, 17, 40, shadow(0.15 * q)); g.restore(); }); fill(g, TOY.shine, css(WHITE, 0.42 - 0.2 * P.night)); }
    function front(g, t, v) {
      if (v.half < 640) return; const hx = v.ox + v.half - 80, hy = 954, w = gust(hx, t, v.wind);
      for (const [a, b, z, col] of BUNCH) { const lean = (4 * w + 3 * Math.sin(t * 0.9 + a * 0.05)) * -b / 120, x = hx + a + lean, y = hy + b + 2 * Math.sin(t * 1.1 + a), k = lean * 0.006 + a * 0.002; g.strokeStyle = css(mix(P.trunk, P.near, 0.3)); g.lineWidth = 1.6; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + a * 0.3, hy + b * 0.4, x - Math.sin(k) * 38 * z, y + 38 * z); g.stroke(); g.save(); g.translate(x, y); g.rotate(k); g.scale(z, z); toy(g, col); g.restore(); }
    }
    function near(g, t) {
      g.save(); g.font = '700 9px Mali, "Segoe UI", sans-serif'; g.textAlign = "center"; g.fillStyle = tone("#4E4038", 0.2); g.fillText("Tickets", BOOTH.x, BOOTH.y - 59.6); g.restore();
      if (P.night > 0.05) for (const k of [0, 1, 2]) { g.fillStyle = css([255, 224, 160], P.night * 0.5 * (0.5 + 0.5 * Math.sin(t * 1.5 + k * 2.1))); g.beginPath(); FESTOON.forEach((b, i) => { if (i % 3 === k) { g.moveTo(b.x + b.r, b.y); g.arc(b.x, b.y, b.r, 0, TAU); } }); g.fill(); }
    }

    // ---------- the cat's party hat, and a prize on the van ----------
    const CONE = { cone: sprite("M-11 -10 L1 -39 L12 -9 Q0 -4 -11 -10 Z", 1, 1), bands: sprite("M-7.6 -18 Q0 -14 8.4 -18 L6.4 -23.4 Q1 -21 -5.4 -23.4 Z M-3.6 -28 Q1 -26 4.6 -28 L2.8 -33 Q1 -32 -1.4 -33 Z", 1, 0.6) };
    function hat(g) { g.save(); g.translate(2, -4); g.rotate(0.1); fill(g, CONE.cone, dim(GOLD, 0.3)); fill(g, CONE.bands, dim(RED, 0.3)); for (const [x, y, r] of [[1, -41, 4.6], [-2.6, -43, 2.6], [4.4, -43.4, 2.8]]) dot(g, x, y, r, r, dim(CREAM, 0.3)); g.restore(); }
    // A very large toy bear, tied down for the drive home.
    function rack(c) {
      const fur = "#C99A6A", dark = "#A97C50", pale = "#EBD3AE"; c("M-52 -64 Q-54 -82 -38 -83 Q-22 -82 -24 -64 Z", fur); c(E(-38, -71, 8.4, 8), pale); c(`${E(-50, -66, 6, 4.6)} ${E(-26, -66, 6, 4.6)}`, dark); c(`${E(-50, -66, 3.2, 2.6)} ${E(-26, -66, 3.2, 2.6)}`, pale); c(`${E(-47, -96, 4.2)} ${E(-29, -96, 4.2)}`, dark); c(E(-38, -89.6, 11.4, 10), fur); c(E(-38, -86.4, 5.6, 4.4), pale); c(E(-38, -88.4, 2, 1.5), "#4A3830"); for (const a of [-42.8, -33.2]) c(E(a, -91.4, 1.4), "#2F3C45"); c("M-38 -79.6 L-45 -83 L-45 -75.6 Z M-38 -79.6 L-31 -83 L-31 -75.6 Z", RED); c(E(-38, -79.4, 2), "#B9503B"); c("M-55 -72 Q-38 -76 -21 -72 L-21 -70.2 Q-38 -74 -55 -70.2 Z", "#5E6E78");
    }

    // ---------- passers-by ----------
    // How far a foot is ahead of the body, d units into the walk: planted, it stays where it is on the ground; lifted, it swings forward.
    const DUCK = { body: sprite("M-22 -20 L-29 -29 Q-20 -27 -10 -26 Q2 -26 5 -32 Q3 -44 13 -46 Q23 -45 23 -36 Q23 -30 19 -26 Q20 -10 3 -8 Q-16 -7 -22 -20 Z", 1, 2), wing: sprite("M-17 -20 Q-8 -27 5 -22 Q2 -12 -8 -12 Q-14 -13 -17 -20 Z", 1, 1.4), beak: sprite("M21 -40 Q30 -40 33 -35 L21 -34 Z", 1, 0.8) };
    // A duck leads her family across the grass. Halfway they all stop to look up at the wheel, and the last one's balloon keeps pulling.
    const FAMILY = [[0, 1.12, "#FBFAF5", "#E7E2D8"], [52, 0.52, "#F5D56E", "#E8BE4F"], [80, 0.5, "#F5D56E", "#E8BE4F"], [106, 0.54, "#EFCB62", "#DDB14A"], [136, 0.52, "#F5D56E", "#E8BE4F"]];
    function duckparade(stage) {
      let x, v, far, act, time, up, first = true; const Y = 776, edge = () => stage.view.ox - stage.view.half, stop = stage.place.cat.x - 172, plan = [["walk", stop - 330], ["look", 2.6], ["walk", stop], ["look", 3.4], ["walk"]];
      return passing("ground", () => { x = first ? Math.max(edge() - 10, stop - 520) : edge() - 40; first = false; v = far = act = time = up = 0; }, dt => { const [what, arg] = plan[act]; time += dt; v = ease(v, what === "walk" ? 44 : 0, 5, dt); x += v * dt; far += v * dt; up = ease(up, what === "look" ? 1 : 0, 4, dt); if (arg != null && (what === "walk" ? x >= arg : time > arg)) { act++; time = 0; } return x > stage.view.ox + stage.view.half + 200; }, (g, t) => {
        const orange = dim("#F2A24C"), go = Math.min(1, v / 36);
        [...FAMILY].reverse().forEach(([back, z, col, wing], n) => {
          const stride = 34 * z, d = far + back, roll = Math.sin(d / stride * TAU) * 0.09 * go, tug = n ? 0 : 1, lift = tug * 2 * Math.max(0, Math.sin(t * 1.7)), px = x - back; g.save(); g.translate(px, Y + (n % 2 ? 0 : 1)); dot(g, 0, 1, 20 * z, 3.6 * z, shadow(0.17)); g.scale(z, z); g.lineCap = "round"; g.strokeStyle = orange; g.lineWidth = 3.4; g.beginPath();
          for (const [hip, off] of [[-3, 0], [3, 0.5]]) { const [dx, high] = foot(d / z, 34, 0.6, off), fx = hip + dx * go, fy = -1.6 - high * 6 * go; g.moveTo(hip, -11 - lift); g.lineTo(fx, fy); g.lineTo(fx + 6, fy); } g.stroke(); g.translate(0, -lift - Math.abs(Math.cos(d / stride * TAU)) * 1.6 * go); g.rotate(roll - 0.15 * up); fill(g, DUCK.beak, orange); fill(g, DUCK.body, dim(col)); fill(g, DUCK.wing, dim(wing)); dot(g, 16.4, -39, 1.9, (t + back) % 3.7 < 0.12 ? 0.5 : 2.3, "#2F3C45"); g.restore();
          if (tug) { const w = gust(px, t, stage.weather.wind), bx = px + 12 + 9 * w - v * 0.5 + 4 * Math.sin(t * 1.3), by = Y - 104 + 3 * Math.sin(t * 1.9); g.strokeStyle = shadow(0.55); g.lineWidth = 1.3; g.beginPath(); g.moveTo(px + 14, Y - 18 - lift); g.quadraticCurveTo(px + 12, Y - 52, bx, by + 27); g.stroke(); g.save(); g.translate(bx, by); g.rotate((bx - px) * 0.006); g.scale(0.7, 0.7); toy(g, RED); g.restore(); }
        });
      });
    }
    const STAR = { skin: sprite("M0 -34 Q7 -17 11 -13 Q18 -12 34 -9 Q23 4 18 9 Q19 17 22 32 Q8 25 0 22 Q-8 25 -22 32 Q-19 17 -18 9 Q-23 4 -34 -9 Q-18 -12 -11 -13 Q-7 -17 0 -34 Z", 1, 1.4), seam: sprite("M0 -26 Q5 -13 9 -9 Q16 -8 25 -6 Q17 2 14 7 Q14 14 16 23 Q7 18 0 16 Q-7 18 -16 23 Q-14 14 -14 7 Q-17 2 -25 -6 Q-16 -8 -9 -9 Q-5 -13 0 -26 Z", 1, 1) };
    // Somebody let go of one. It climbs at a steady speed, goes where the wind goes, and turns: a face on one side, plain silver on the other.
    function freeballoon(stage) {
      let x, y, vx, yaw, first = true;
      return passing("air", () => { x = first ? 40 : rand(-60, 60); y = first ? 480 : 640; first = false; vx = 0; yaw = 0.4; }, (dt, t) => { const go = (stage.wind(x) - 0.55) * 26 + 5 * Math.sin(t * 0.5); vx = ease(vx, go, 1.4, dt); x += vx * dt; y -= 31 * dt; yaw += (0.75 + 0.4 * Math.sin(t * 0.37)) * dt; return y < -190 || Math.abs(x) > stage.view.half + 90; }, (g, t) => {
        const c = Math.cos(yaw), wide = Math.max(0.3, Math.abs(c)), px = x - stage.view.ox; g.strokeStyle = shadow(0.5); g.lineWidth = 1.4; g.beginPath(); g.moveTo(px, y + 24); for (let i = 1; i <= 14; i++) { const q = i / 14; g.lineTo(px - vx * q * q * 0.7 + Math.sin(q * 7 - t * 2.1) * 7 * q, y + 24 + q * 104); } g.stroke();
        g.save(); g.translate(px, y); g.rotate(vx * 0.006 + 0.05 * Math.sin(t * 1.2)); g.scale(1.15 * wide, 1.15); fill(g, STAR.skin, c > 0 ? dim("#F2C94C", 0.3) : dim("#C9D2DA", 0.3)); fill(g, STAR.seam, css(WHITE, 0.22)); if (c > 0) { for (const e of [-7, 7]) dot(g, e, -5, 2.3, 3, "#4A3830"); g.strokeStyle = "#4A3830"; g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.arc(0, 0, 6, 0.3, Math.PI - 0.3); g.stroke(); for (const e of [-13, 13]) dot(g, e, 1, 3, 2, dim("#EE9A62")); } g.save(); g.clip(STAR.skin); sides((sd, q) => dot(g, sd * 24, 6, 15, 44, shadow(0.14 * q))); g.restore(); g.restore();
      });
    }

    return {
      van: VAN, cat: CAT, kite: { x: -30, y: 640 }, water: null, guests: { duckparade, freeballoon }, hat, rack,
      // What the visitor from far away stops above: the lone tree between the wheel and the carousel.
      lure: () => ({ x: TREE.x, foot: TREE.y, top: TREE.y - 68 }),
      tall: v => [{ l: WHEEL.x - 256, r: WHEEL.x + 262, t: 96 }, { l: RIDE.x - 86, r: RIDE.x + 86, t: 526 }, { l: RIDE.x - 36, r: RIDE.x + 36, t: 482 }, { l: TENT.x - TENT.w, r: TENT.x + TENT.w, t: 520 }, { l: TENT.x - 80, r: TENT.x + 80, t: 392 }, { l: v.l, r: v.r, t: 566 }],
      layers: [
        { name: "far", top: 460, bottom: 640, paint: paintFar }, { name: "middle", top: 0, bottom: 700, paint: paintMiddle }, { name: "near", top: 520, bottom: 912, paint: paintNear }
      ],
      after: { middle(g, t, v) { wheel(g, t, v); carousel(g, t); flags(g, t, v); }, near },
      camp(g, t) { lights(g, t, [VAN.x + 60 * VAN.z, VAN.y - 62 * VAN.z], [TENT.x + 92, TENT.y - 58]); fire(g, t, 688, 740); },
      grass: nearY, front
    };
  }
};
