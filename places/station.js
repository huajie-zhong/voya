// The country station: a little train that keeps its own timetable and leaves for the hills, and a clock that tells the real time.
(window.Places = window.Places || {}).station = {
  season: "autumn",
  colors: {
    sky1: "- #C6B8DC #9ACBE0 - -", sky2: "- - #D2E7E8 - -", sky3: "- - #F8ECD2 #FBE3BC -",
    hillA: "#413F7E #D2C0CC #CBC9B6 #D9C6A8 #A98CAA", hillB: "#3A3E74 #D0BFA4 #C6BC84 #D0B878 #93809A", hillC: "#353B6C #BDB48C #B2B06C #BFA95F #7F7690",
    amber: "#5B4468 #E2A47C #E2914A #E4924A #B9746C", rust: "#533562 #CB8274 #CB6046 #CE6242 #9C5468", gold: "#665676 #EBC88C #EABC55 #EEBB57 #C79C80", moss: "#39426F #9CAA88 #8BA264 #979E5C #6E7888",
    shore: "#3F4676 #B9B78E #ABB169 #B5A75C #7E7B8E", back: "#474C7C #CDC29C #C2B974 #CDB468 #9C8A94", near: "#545884 #E2D5B2 #D9CC90 #E2C88A #C6AE9E", grass: "#3E4676 #A3A26E #9A9C50 #A99A4C #857E86",
    ballast: "#4C4876 #CDBDB6 #C9BCA8 #CDB69A #97869C", steel: "#7B7CAA #8F9098 #7A848C #8A8682 #6C6A88", flags: "#625F90 #E0D2C8 #E4D9C4 #E8D6B8 #B6A5B0",
    roof: "#5B4262 #CC8068 #C16E4A #C77049 #A25C54", fern: "#4F4270 #C9A07C #C98C4C #CB8A46 #A07070"
  },
  guests: {
    dawn: ["hedgehog", "birds", "squirrel", "fox"], day: ["squirrel", "birds", "hedgehog", "kite", "plane"], afternoon: ["squirrel", "kite", "birds", "plane"],
    evening: ["hedgehog", "fox", "lanterns"], night: ["owl", "hedgehog", "fox"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, hex, mix, css, rng, vnoise, sprite, cut, pen, dry, curve, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, ball, fall } = Palette;
    const { WHITE, land, strip, drifts, pine, cottage, fire, lights, smoke, hands, ease, fill, dot, foot, passing, strokes } = Props;
    const VAN = { x: 440, y: 716, z: 1.75 }, HOUSE = { x: -596, y: 618, z: 1.3 }, SIGNAL = { x: -84, y: 632, z: 1.2 }, SAPLING = { x: 10, y: 610, z: 0.96 };
    // The big trees stand at the edges of the window, wherever those are.
    const mapleX = v => clamp(v.ox + v.half - 92, 690, 880), birchX = v => Math.max(v.ox - v.half + 26, -940);

    const farY = x => 470 - 30 * Math.sin(x / 270 + 0.7) - 12 * Math.sin(x / 96);
    const midY = x => 514 - 22 * Math.sin(x / 330 + 2.4) - 8 * Math.sin(x / 118);
    const lowY = x => 560 - 70 * smooth(300, 760, x) - 8 * Math.sin(x / 210 - 0.6) - 4 * Math.sin(x / 90);
    const lineY = x => 606 - 66 * smooth(-160, 520, x) + 2 * Math.sin(x / 80);
    const backY = x => 680 - 58 * smooth(120, 760, x) + 4 * Math.sin(x / 190) + 2.5 * Math.sin(x / 70);
    const nearY = x => 754 + 8 * Math.sin((x - 60) / 290) + 3 * Math.sin(x / 108);

    // ---------- the way the line runs ----------
    // The ground is flat: seen from a point 112 above it, a thing at height y on the screen is size(y) as big as on the ground plan.
    // The line is laid out on that plan, [across, away], passes the platform, and curves off to a tunnel.
    const HORIZON = 520, FOCAL = 1300, size = y => (y - HORIZON) / 112, seen = (a, z) => [a * FOCAL / z, HORIZON + 112 * FOCAL / z, FOCAL / z], STEP = 10;
    const WAY = (() => {
      const plan = [[-2800 * size(650), 650], [-420, 650], [-230, 650], [-40, 644], [150, 618], [280, 591], [400, 567], [520, 553.5], [650, 547], [830, 543]].map(([x, y]) => [x / size(y), FOCAL / size(y)]), fine = [plan[0], ...curve(plan.slice(1), 60)], even = [];
      let left = 0; for (let i = 1; i < fine.length; i++) { const [a, b] = [fine[i - 1], fine[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let at = left; for (; at < l; at += STEP) even.push([lerp(a[0], b[0], at / l), lerp(a[1], b[1], at / l)]); left = at - l; }
      // Evened out, so that no bend is too tight for a train.
      return even.map((p, i) => { const near = even.slice(Math.max(0, i - 22), i + 23); return near.length < 45 ? p : [0, 1].map(j => near.reduce((n, q) => n + q[j], 0) / 45); });
    })();
    // Where the line is after u units, `off` to our side of its middle: [x, y, how big things are there].
    function along(u, off = 0) { const q = clamp(u / STEP, 0, WAY.length - 1.001), i = q | 0, [a, b] = [WAY[i], WAY[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return seen(lerp(a[0], b[0], q - i) + (b[1] - a[1]) / l * off, lerp(a[1], b[1], q - i) - (b[0] - a[0]) / l * off); }
    const reach = x => STEP * WAY.findIndex(([a, z]) => a * FOCAL / z >= x), TUNNEL = { u: reach(650) }; [TUNNEL.x, TUNNEL.y, TUNNEL.z] = along(TUNNEL.u);
    const ribbon = (from, to, a, b) => { const up = [], down = [], pt = q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`; for (let u = from; u <= to; u += 40) { up.push(pt(along(u, a))); down.unshift(pt(along(u, b))); } return `M${up.join(" L")} L${down.join(" L")} Z`; };

    // ---------- far: wooded hills and a village ----------
    const LEAVES = ["amber", "gold", "rust", "moss"], kind = q => q < 0.35 ? "amber" : q < 0.64 ? "gold" : q < 0.85 ? "rust" : "moss";
    // Woods grow in patches, so the ground shows between them.
    function woods(g, v, line, seed, step, size, depth, haze, thin = 0.34) {
      const r = rng(seed), list = [];
      for (let x = -1900; x < 1900; x += step * (0.6 + 0.8 * r())) {
        const a = r(), b = r(), c = r(), k = kind(r()); if (a > smooth(thin, 0.62, vnoise(x * 0.0052 + seed, 7, seed)) || x < v.l - 40 || x > v.r + 40) continue;
        list.push([x, line(x) + 3 + b * b * depth, size * (0.72 + 0.56 * c), k]);
      }
      const wood = (part, d, tone) => { for (const c of LEAVES) { const p = part.filter(q => q[3] === c).map(d).join(" "); if (p) cut(g, p, css(mix(tone(P[c]), P.sky3, haze)), 0, 0, 1, 4); } };
      list.sort((a, b) => a[1] - b[1]); const per = Math.ceil(list.length / 3);
      for (let i = 0; i < 3; i++) {
        const part = list.slice(i * per, (i + 1) * per); if (!part.length) continue;
        wood(part, ([x, y, s]) => E(x, y - s * 0.8, s, s * 1.06), c => mix(c, P.shadow, 0.13)); wood(part, ([x, y, s]) => E(x - s * 0.1, y - s * 1.02, s * 0.76, s * 0.74), c => mix(c, P.light, 0.08));
        if (P.snowy) cut(g, part.map(([x, y, s]) => E(x, y - s * 1.58, s * 0.6, s * 0.26)).join(" "), css(P.cap, 0.9), 0, 0, 1, 4);
      }
    }
    function church(g, x, y) {
      const c = (d, f) => cut(g, d, f, x, y, 1, 4), wall = css(mix(P.wall, P.sky3, 0.15)), roof = css(mix(P.roof, P.shadow, 0.16)); if (P.night > 0.1) halo(g, x + 8, y - 16, 44, LAMP, 0.3 * P.night);
      c(R(4, -28, 42, 32, 1), wall); c("M1 -27 L8 -46 L43 -46 L49 -27 Z", roof); c(R(-11, -58, 21, 62, 1), wall); c("M-15 -56 L-0.5 -108 L14 -56 Z", roof); pen(g, "M-0.5 -108 V-120 M-4.5 -115 H3.5", css(mix(P.trunk, P.shadow, 0.2)), 1.8, x, y, 1, 2);
      sides((sd, q) => { c(R(sd > 0 ? 3 : -11, -58, 7, 62, 1), shadow(0.17 * q)); c(sd > 0 ? "M3 -56 L-0.5 -108 L14 -56 Z" : "M-4 -56 L-0.5 -108 L-15 -56 Z", shadow(0.14 * q)); });
      for (const a of [14, 25, 36]) c(`M${a} -8 L${a} -17 Q${a + 2.5} -21 ${a + 5} -17 L${a + 5} -8 Z`, css(P.window)); c("M-3.5 -36 L-3.5 -45 Q-0.5 -50 2.5 -45 L2.5 -36 Z", css(P.window));
      if (P.snowy) c("M0 -30 L8 -48 L43 -48 L50 -30 Q34 -36 0 -30 Z M-7 -84 L-0.5 -109 L6 -84 Q0 -90 -7 -84 Z", css(P.cap));
    }
    const bales = g => { for (const [x, r] of [[146, 9], [170, 11], [216, 8]]) { const y = lineY(x) + 9; cut(g, E(0, -r * 0.8, r * 1.15, r), css(mix(P.gold, P.shadow, 0.14)), x, y, 1, 3); cut(g, E(0, -r * 0.8, r * 0.86, r * 0.76), css(mix(P.gold, P.light, 0.2)), x - r * 0.24, y, 1, 3); cut(g, E(0, -r * 0.8, r * 0.36, r * 0.32), css(mix(P.gold, P.shadow, 0.2)), x - r * 0.24, y, 1, 2); } };
    function paintFar(g, v) {
      cut(g, land(farY, v), css(P.hillA)); woods(g, v, farY, 11, 6, 7.5, 17, 0.5, 0.52);
      cut(g, land(midY, v), css(P.hillB)); cut(g, `M-60 ${midY(-60) + 12} Q40 ${midY(40) - 1} 170 ${midY(170) + 9} Q220 ${midY(210) + 26} 170 ${midY(170) + 44} Q40 ${midY(40) + 34} -80 ${midY(-80) + 44} Z`, css(mix(P.gold, P.sky3, 0.34)));
      for (let i = 0; i < 6; i++) pen(g, `M${-50 + i * 40} ${midY(-50 + i * 40) + 13} Q${-54 + i * 42} ${midY(-50 + i * 40) + 24} ${-68 + i * 46} ${midY(-50 + i * 40) + 38}`, css(mix(P.gold, P.shadow, 0.24), 0.6), 2);
      woods(g, v, midY, 29, 10, 11, 22, 0.26, 0.48); cut(g, land(lowY, v), css(P.hillC)); woods(g, { ...v, l: 480 }, lowY, 67, 12, 13, 36, 0.1, 0.4);
      cottage(g, 172, lowY(172) + 9, 0.6, P.roof); cottage(g, 212, lowY(212) + 5, 0.5, mix(hex("#4FA3A0"), P.shadow, 0.55 * P.night)); church(g, 246, lowY(246) + 8); cottage(g, 320, lowY(320) + 11, 0.64, mix(hex("#C8846A"), P.shadow, 0.55 * P.night));
    }

    // ---------- trees near enough to have a trunk ----------
    function tree(g, x, y, z, hi, lo) {
      cut(g, E(2, 0, 26, 4), shadow(0.16), x, y + 2, z); cut(g, "M-5 3 L-4 -44 L-14 -62 L-9 -65 L0 -52 L10 -66 L14 -62 L5 -42 L6 3 Z", css(P.trunk), x, y, z);
      for (const [a, b, r, c] of [[-20, -62, 20, lo], [21, -64, 21, lo], [0, -78, 28, hi], [4, -98, 17, hi]]) { cut(g, E(a, b, r), css(c), x, y, z); ball(g, a, b, r, x, y, z, 0.17); }
      cut(g, `${E(-9, -88, 12, 9)} ${E(-24, -69, 9, 7)} ${E(14, -74, 8, 6)}`, css(mix(hi, P.light, 0.2 - 0.12 * P.night)), x, y, z); if (P.snowy) cut(g, "M-28 -88 Q-24 -114 3 -117 Q28 -112 31 -88 Q20 -98 11 -91 Q0 -99 -10 -90 Q-20 -98 -28 -88 Z", css(P.cap), x, y, z);
    }
    function birch(g, x, y, z, lean) {
      fall(g, x, y + 3, 38, 22); const bark = css(mix(P.wall, WHITE, 0.4 - 0.3 * P.night)), t = lean * 24;
      cut(g, `M-6 4 Q-4 -60 ${t - 4} -128 L${t + 2} -128 Q4 -60 7 4 Z`, bark, x, y, z); pen(g, `M${t * 0.62 - 1} -78 Q${t - 14} -96 ${t - 26} -104 M${t * 0.7} -88 Q${t + 14} -104 ${t + 24} -110`, bark, 5 * z, x, y, z);
      for (const [h, w] of [[14, 6], [33, 4], [48, 6], [66, 4], [82, 5]]) cut(g, `M${t * h / 128 - 4.6} ${-h} L${t * h / 128 - 4.6 + w} ${-h - 1.4} L${t * h / 128 - 4.6} ${-h - 3.6} Z`, css(mix(P.trunk, P.shadow, 0.3)), x, y, z, 2);
      for (const [a, b, r, c] of [[-26, -108, 21, P.gold], [26, -112, 22, mix(P.gold, P.amber, 0.45)], [0, -132, 27, P.gold], [-8, -158, 18, P.gold], [16, -146, 17, mix(P.gold, P.amber, 0.3)]]) { cut(g, E(t + a, b, r), css(c), x, y, z); ball(g, t + a, b, r, x, y, z, 0.15); }
      cut(g, `${E(t - 12, -142, 10, 8)} ${E(t - 30, -114, 9, 7)} ${E(t + 20, -120, 9, 7)} ${E(t - 12, -164, 8, 6)}`, css(mix(P.gold, P.light, 0.36 - 0.26 * P.night)), x, y, z); if (P.snowy) cut(g, `M${t - 26} -152 Q${t - 22} -178 ${t - 6} -178 Q${t + 24} -174 ${t + 32} -146 Q${t + 16} -158 ${t + 4} -150 Q${t - 12} -160 ${t - 26} -152 Z`, css(P.cap), x, y, z);
    }

    // ---------- middle: the line and the station ----------
    // The poles follow the line on its far side, from the end of the platform to the tunnel.
    function telegraph(g) {
      const poles = []; for (let u = reach(84); u < TUNNEL.u - 200; u += 720) { const [x, y, q] = along(u, -120); poles.push([x, y, q * 1.32]); } let d = "";
      poles.forEach(([x, y, z], i) => { const [a, b, c] = poles[i + 1] || [TUNNEL.x, TUNNEL.y - 6, 0.1]; for (const h of [128, 116]) d += `M${x.toFixed(1)} ${(y - h * z).toFixed(1)} Q${((x + a) / 2).toFixed(1)} ${((y - h * z + b - h * c) / 2 + 26 * c).toFixed(1)} ${a.toFixed(1)} ${(b - h * c).toFixed(1)} `; }); pen(g, d, css(mix(P.pole, P.shadow, 0.3), 0.7), 1.5, 0, 0, 1, 2);
      for (const [x, y, z] of poles) { cut(g, R(-3, -136, 6, 140, 2), css(P.pole), x, y, z); pen(g, "M-14 -128 H14 M-11 -116 H11", css(mix(P.pole, P.trunk, 0.5)), 3.6 * z, x, y, z, 3); sides((sd, q) => cut(g, R(sd > 0 ? 0.5 : -3, -136, 2.5, 140, 1), shadow(0.2 * q), x, y, z)); if (P.snowy) cut(g, "M-15 -130 Q0 -135 15 -130 L15 -128 L-15 -128 Z", css(P.cap), x, y, z, 2); }
    }
    function lampPost(g, x, y) {
      const z = 1.25, c = (d, f) => cut(g, d, f, x, y, z, 3), iron = css(mix(hex("#4B5A62"), P.shadow, 0.4 * P.night)); if (P.night > 0.05) halo(g, x, y - 78 * z, 48, LAMP, 0.62 * P.night);
      c(R(-2.4, -68, 4.8, 70, 1), iron); c(R(-6, -4, 12, 6, 1), iron); c("M-7 -70 L-9 -86 L9 -86 L7 -70 Z", css(mix(P.window, WHITE, 0.25))); c("M-12 -85 L0 -97 L12 -85 Z", iron); c(R(-8, -71, 16, 4, 1), iron); if (P.snowy) c("M-12 -87 L0 -99 L12 -87 Q0 -91 -12 -87 Z", css(P.cap));
    }
    function house(g) {
      const { x, y, z } = HOUSE, c = (d, f) => cut(g, d, f, x, y, z, 5), line = (d, f, w) => pen(g, d, f, w * z, x, y, z, 4), trim = css(mix(P.roof, P.wall, 0.25)), wall = css(P.wall), dark = css(mix(P.roof, P.trunk, 0.6)), glass = css(P.window), lit = P.night > 0.1 ? css(mix(P.wall, P.window, 0.25 + 0.6 * P.night)) : css(mix(P.wall, WHITE, 0.45)), cream = css(mix(P.wall, WHITE, 0.45 * (1 - P.night)));
      if (P.night > 0.05) { halo(g, x, y - 34 * z, 160, LAMP, 0.26 * P.night); halo(g, x + 210 * z, y - 40 * z, 104, LAMP, 0.3 * P.night); }
      c(R(-76, -160, 15, 34, 1), css(mix(P.roof, P.shadow, 0.2))); c(R(-79, -163, 21, 6, 1), dark);
      c(R(-95, -90, 190, 92, 1), wall); c(R(-97, -11, 194, 13, 1), css(mix(P.wall, P.shadow, 0.16))); for (const a of [-95, 86]) c(R(a, -88, 9, 78, 1), trim);
      sides((sd, q) => c(R(sd > 0 ? 40 : -95, -88, 55, 90, 1), shadow(0.1 * q))); c(R(-95, -88, 190, 9), shadow(0.2));
      c("M-112 -84 L-86 -136 L86 -136 L112 -84 Z", css(P.roof)); for (const [h, w] of [[97, 104], [110, 98], [123, 92]]) line(`M${-w} ${-h} H${w}`, shadow(0.12), 2); c("M-112 -84 L-109 -90 L109 -90 L112 -84 Z", css(mix(P.roof, P.light, 0.25)));
      sides((sd, q) => c(`M${sd * 112} -84 L${sd * 86} -136 L${sd * 34} -136 L${sd * 44} -84 Z`, shadow(0.12 * q))); if (P.snowy) c("M-114 -88 L-88 -140 L88 -140 L114 -88 Q92 -98 70 -90 Q46 -100 20 -91 Q-4 -100 -30 -91 Q-58 -100 -80 -90 Q-98 -98 -114 -88 Z", css(P.cap));
      c(R(-24, -188, 48, 60, 1), wall); c(R(-24, -188, 48, 7), shadow(0.2)); sides((sd, q) => c(R(sd > 0 ? 9 : -24, -188, 15, 60), shadow(0.13 * q))); c("M-33 -185 L0 -224 L33 -185 Z", css(P.roof)); sides((sd, q) => c(`M${sd * 33} -185 L0 -224 L${sd * 4} -185 Z`, shadow(0.15 * q))); line("M0 -224 V-240", dark, 2.4); c("M0 -240 L15 -235 L0 -230 Z", css(P.gold));
      if (P.snowy) c("M-34 -188 L0 -228 L34 -188 Q18 -196 8 -190 Q-8 -198 -16 -190 Q-26 -194 -34 -188 Z", css(P.cap));
      if (P.night > 0.05) halo(g, x, y - 159 * z, 50, LAMP, 0.5 * P.night); c(E(0, -159, 20.5), dark); c(E(0, -159, 17.6), lit);
      for (const a of [-67, -39, 39, 67]) { c(`M${a - 10.5} -29 L${a - 10.5} -56 Q${a} -71 ${a + 10.5} -56 L${a + 10.5} -29 Z`, trim); c(`M${a - 7.5} -32 L${a - 7.5} -55 Q${a} -66 ${a + 7.5} -55 L${a + 7.5} -32 Z`, glass); line(`M${a} -63 V-32 M${a - 7.5} -47 H${a + 7.5}`, cream, 1.8); c(R(a - 12, -30, 24, 4, 1), cream); }
      c("M-17 1 L-17 -54 Q0 -74 17 -54 L17 1 Z", trim); c("M-13 1 L-13 -52 Q0 -68 13 -52 L13 1 Z", dark); c("M-10 -26 L-10 -50 Q0 -62 10 -50 L10 -26 Z", glass); line("M0 -60 V0", trim, 2); c(E(4, -20, 1.7), css(P.gold));
      // The canopy reaches along the platform.
      c("M94 -84 L314 -78 L314 0 L94 0 Z", shadow(0.05)); for (const a of [142, 226, 306]) { c(R(a - 2.6, -80, 5.2, 82, 1), dark); line(`M${a - 15} -78 Q${a - 3} -76 ${a} -60 M${a + 15} -78 Q${a + 3} -76 ${a} -60`, dark, 2.6); }
      c("M90 -100 L320 -92 L324 -80 L90 -84 Z", css(P.roof)); c("M90 -100 L320 -92 L321 -89 L90 -96 Z", css(mix(P.roof, P.light, 0.28))); let d = "M90 -85"; for (let i = 0; i < 18; i++) { const a = 90 + i * 13, b = -85 + i * 0.24; d += ` L${a} ${b + 8} Q${a + 6.5} ${b + 14} ${a + 13} ${b + 8}`; } c(d + " L324 -81 Z", cream); if (P.snowy) c("M88 -101 Q200 -106 322 -93 L322 -90 Q200 -96 88 -94 Z", css(P.cap));
      for (const a of [184, 266]) c(E(a, -66, 4, 5), css(mix(P.window, WHITE, 0.25)));
      for (const h of [-34, -27, -20]) c(R(166, h, 44, 4, 1), css(P.wood)); line("M171 -34 V0 M205 -34 V0", dark, 2.6); c(R(240, -20, 30, 20, 2), dim("#8A6E52")); c(R(240, -13, 30, 3), dim("#E8C86A")); c(R(246, -34, 20, 14, 2), dim("#4FA3A0")); line("M251 -34 Q256 -40 261 -34", dim("#3B4A55"), 2);
      for (const a of [104, 124]) { c(`M${a - 8} -13 L${a + 8} -13 L${a + 6} 0 L${a - 6} 0 Z`, dim("#C8846A")); c(`${E(a - 5, -16, 5)} ${E(a + 5, -16, 5)} ${E(a, -20, 6)}`, css(a > 110 ? P.gold : P.rust)); }
      for (const a of [158, 252]) line(`M${a} -110 V-94`, dark, 2.6); if (P.night > 0.05) halo(g, x + 205 * z, y - 116 * z, 80, LAMP, 0.34 * P.night); c(R(143, -128, 124, 25, 3), dark); c(R(146, -125, 118, 19, 2), lit);
    }
    function platform(g, v) {
      const left = Math.min(v.l - 20, -900), c = (d, f) => cut(g, d, f, 0, 0, 1, 4); c(`M${left} 634 L-118 634 L-102 650 L${left} 650 Z`, css(mix(P.flags, P.shadow, 0.34))); c(`M${left} 612 L-148 612 L-118 636 L${left} 636 Z`, css(P.flags)); c(`M${left} 630 L-124 630 L-118 636 L${left} 636 Z`, css(mix(P.flags, WHITE, 0.55 - 0.35 * P.night)));
      let d = ""; for (let x = Math.ceil(left / 58) * 58; x < -152; x += 58) d += `M${x} 613 L${x + 13} 630 `; pen(g, d, shadow(0.12), 1.8, 0, 0, 1, 2); if (P.snowy) c(`M${left} 610 L-148 610 L-136 618 Q-420 622 ${left} 618 Z`, css(P.cap));
    }
    function track(g, v) {
      const from = Math.max(0, reach(Math.max(v.l - 40, -2600))), r = rng(37), at = (a, b) => ribbon(from, TUNNEL.u, a, b); cut(g, at(-96, 100), css(mix(P.shore, P.shadow, 0.1)), 0, 0, 1, 3); cut(g, at(-78, 78), css(P.ballast), 0, 0, 1, 3);
      let stones = "", ties = ""; for (let i = 0; i < 220; i++) { const [x, y, q] = along(lerp(from, TUNNEL.u, r() ** 1.6), r() * 140 - 70); stones += E(x, y, (1.4 + r() * 1.5) * q, (1 + r()) * q) + " "; } cut(g, stones, css(mix(P.ballast, P.shadow, 0.24)), 0, 0, 1, 0);
      for (let u = from; u < TUNNEL.u - 20; u += 30) { const q = [[u, 46], [u + 13, 46], [u + 13, -46], [u, -46]].map(([a, b]) => along(a, b)); ties += `M${q.map(c => `${c[0].toFixed(1)} ${c[1].toFixed(1)}`).join(" L")} Z `; } cut(g, ties, css(mix(P.wood, P.shadow, 0.24)), 0, 0, 1, 1);
      for (const a of [-27, 23]) { cut(g, at(a - 5, a + 7), css(mix(P.steel, P.shadow, 0.22)), 0, 0, 1, 1); cut(g, at(a - 5, a), css(mix(P.steel, WHITE, 0.45)), 0, 0, 1, 1); }
    }
    function tunnel(g) {
      const { x, y } = TUNNEL, z = TUNNEL.z * 1.5, c = (d, f) => cut(g, d, f, x, y, z, 6); c("M-150 6 Q-120 -150 -20 -208 Q90 -230 210 -170 L260 6 Z", css(mix(P.hillC, P.moss, 0.55))); c("M-74 6 L-74 -112 Q0 -186 78 -112 L78 6 Z", css(mix(P.flags, P.shadow, 0.12))); c("M-52 6 L-52 -96 Q0 -146 56 -96 L56 6 Z", css(mix(P.shadow, P.trunk, 0.35))); if (P.snowy) c("M-80 -108 Q0 -192 84 -108 Q0 -170 -80 -108 Z", css(P.cap));
    }
    function paintMiddle(g, v) {
      cut(g, land(lineY, v), css(P.shore)); cut(g, strip(lineY, -1, P.snowy ? 7 : 4, v), P.snowy ? css(P.cap) : css(P.light, 0.22)); const r = rng(61); for (let i = 0; i < 5; i++) dry(g, 40 + i * 170 + r() * 60, 640 - i * 14 + r() * 10, 180 + r() * 160, 9 + r() * 7, -0.03, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.16 : 0.06), 700 + i);
      tunnel(g); bales(g); for (const [x, z, a, b] of [[388, 0.42, P.gold, P.amber], [424, 0.5, P.rust, mix(P.rust, P.shadow, 0.14)], [566, 0.46, P.amber, P.rust], [742, 0.56, P.rust, P.amber], [800, 0.62, P.gold, P.amber], [880, 0.6, P.moss, mix(P.moss, P.shadow, 0.12)], [980, 0.66, P.amber, P.rust], [1100, 0.66, P.gold, P.amber]]) tree(g, x, lineY(x) + 6, z, a, b); pine(g, 462, lineY(462) + 5, 62, P.leaf1);
      pine(g, -178, 614, 84, P.leaf2); tree(g, -132, 616, 0.95, P.amber, P.rust); for (const [x, z, a, b] of [[-800, 1.5, P.moss, P.gold], [-890, 1.3, P.rust, P.amber], [-1000, 1.5, P.gold, P.amber], [-1120, 1.3, P.moss, P.gold], [-1220, 1.5, P.rust, P.amber]]) tree(g, x, 618, z, a, b);
      telegraph(g); tree(g, SAPLING.x, SAPLING.y, SAPLING.z, P.gold, P.amber); platform(g, v); house(g); lampPost(g, -146, 618); track(g, v);
      const { x, y, z } = SIGNAL, c = (d, f) => cut(g, d, f, x, y, z, 3); pen(g, "M8 2 V-104 M14 2 V-104 M8 -14 H14 M8 -30 H14 M8 -46 H14 M8 -62 H14 M8 -78 H14 M8 -94 H14", css(mix(P.steel, P.shadow, 0.2)), 1.8, x, y, z, 2); c(R(-3.4, -134, 6.8, 138, 1), dim("#F4ECDB")); c(R(-7, -4, 14, 8, 1), css(mix(P.steel, P.shadow, 0.3))); c("M-5 -133 L0 -144 L5 -133 Z", dim("#D9695F")); sides((sd, q) => c(R(sd > 0 ? 0.6 : -3.4, -134, 2.8, 138), shadow(0.2 * q)));
    }

    // ---------- the train ----------
    // One round of the timetable is ROUND seconds. `late` is how long ago the train came to a stand; it is negative while still on its way.
    // Distances are along the line, in units of the ground plan; the train's own drawings are BIG times smaller.
    const ROUND = 56, STAND = 7, STOP = reach(-138), BIG = 1.25, SIDE = 40, IN = { v: 150, s: 5 }, OUT = { v: 235, s: 8 };
    // Distance covered in u seconds: speeding up smoothly from nothing for `s` seconds, then going on at speed v. Braking is the same thing backwards.
    const run = ({ v, s }, u) => { if (u <= 0) return 0; const y = Math.min(1, u / s); return v * s * (y * y * y - y * y * y * y / 2) + v * Math.max(0, u - s); };
    const lateAt = t => (t + 5.4) % ROUND - 13, frontAt = late => STOP - run(IN, -late) + run(OUT, late - STAND), speedAt = late => (frontAt(late + 0.05) - frontAt(late - 0.05)) / 0.1;
    const s3 = d => sprite(d, 1, 3), row = (n, f) => Array.from({ length: n }, (_, i) => f(i * 29.4)).join(" ");
    const COACH = {
      frame: s3(`${R(-157, -22, 154, 8, 1)} ${R(-146, -16, 48, 7, 2)} ${R(-62, -16, 48, 7, 2)}`), low: s3(R(-159, -52, 158, 33, 3)), top: s3(R(-159, -83, 158, 33, 3)), belt: s3(R(-159, -53, 158, 3.4)), roof: s3("M-164 -80 Q-162 -96 -144 -97 L-16 -97 Q2 -96 4 -80 Z"), gleam: s3("M-152 -88 Q-148 -93 -140 -93 L-20 -93 Q-12 -93 -8 -88 Z"), vents: s3(`${R(-122, -101, 14, 6, 2)} ${R(-54, -101, 14, 6, 2)}`), snow: s3("M-165 -84 Q-162 -99 -144 -100 L-16 -100 Q2 -99 5 -84 Q-10 -90 -26 -86 Q-50 -92 -76 -86 Q-104 -92 -130 -86 Q-150 -91 -165 -84 Z"),
      panes: s3(row(5, a => R(-149 + a, -77, 20.5, 21, 3))), shine: s3(row(5, a => `M${-146 + a} -58 L${-139 + a} -76 L${-135 + a} -76 L${-142 + a} -58 Z`)), line: s3(row(5, a => R(-149 + a, -46, 20.5, 20, 2))), wheels: [[-134, 9], [-108, 9], [-50, 9], [-24, 9]]
    };
    const ENGINE = {
      frame: s3(`${R(-150, -27, 146, 9, 1)} ${R(-36, -24, 24, 13, 3)}`), boiler: s3(R(-104, -66, 90, 40, 9)), box: s3(R(-32, -69, 24, 43, 5)), door: s3("M-9 -63 Q-3 -60 -3 -47 Q-3 -34 -9 -31 Z"), stack: s3("M-27 -66 L-29 -88 L-32 -98 L-10 -98 L-13 -88 L-15 -66 Z"), lip: s3(R(-34, -102, 26, 7, 2)), dome: s3("M-73 -64 Q-73 -83 -61 -83 Q-49 -83 -49 -64 Z M-91 -64 Q-91 -74 -85 -74 Q-79 -74 -79 -64 Z"),
      cab: s3("M-150 -24 L-150 -92 L-100 -92 L-100 -62 L-96 -56 L-96 -24 Z"), roof: s3("M-158 -90 Q-126 -106 -92 -92 L-92 -87 Q-126 -96 -158 -85 Z"), pane: s3(`${R(-143, -84, 16, 22, 3)} ${R(-123, -84, 16, 22, 3)}`), tank: s3(R(-96, -50, 58, 25, 3)), beam: s3(`${R(-9, -31, 6, 18, 1)} ${E(-1, -24, 3, 5)}`), lamp: s3(E(-9, -72, 5, 5.6)), snow: s3("M-159 -90 Q-126 -110 -91 -92 Q-108 -92 -126 -97 Q-144 -96 -159 -90 Z M-74 -76 Q-61 -90 -48 -76 Q-61 -81 -74 -76 Z"), wheels: [[-122, 14], [-88, 14], [-54, 14], [-22, 8]]
    };
    // The back of the last coach, which we see once the line has turned away from us. It runs from our side, at 0, to the far side.
    const TAIL = { low: s3(R(0, -52, 64, 33, 2)), top: s3(R(0, -83, 64, 33, 2)), belt: s3(R(0, -53, 64, 3.4)), roof: s3("M-3 -80 Q2 -96 32 -99 Q62 -96 67 -80 Z"), door: s3(R(22, -80, 20, 58, 2)), panes: s3(`${R(5, -77, 13, 20, 2)} ${R(46, -77, 13, 20, 2)} ${R(26, -75, 12, 18, 2)}`), under: s3(`${R(4, -22, 56, 9, 1)} ${E(12, -20, 5)} ${E(52, -20, 5)}`) };
    function rolling(g, wheels, far, tone) {
      for (const [x, r] of wheels) { g.save(); g.translate(x, -r); dot(g, 0, 0, r, r, tone); dot(g, 0, 0, r * 0.74, r * 0.74, dim("#D9695F")); g.rotate(far / r); g.strokeStyle = tone; g.lineWidth = r * 0.2; g.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a) * r * 0.8, s = Math.sin(a) * r * 0.8; g.moveTo(-c, -s); g.lineTo(c, s); } g.stroke(); dot(g, 0, 0, r * 0.26, r * 0.26, dim("#E8C86A")); g.restore(); }
    }
    // Light ahead of the engine that thins out with distance, so it has no end to see.
    const REACH = 520;
    function headlight(g) {
      halo(g, -7, -72, 46, LAMP, 0.7 * P.night); g.save(); g.globalCompositeOperation = "lighter"; const light = g.createLinearGradient(-6, 0, REACH, 0); for (let i = 0; i <= 8; i++) light.addColorStop(i / 8, css([255, 214, 140], i === 8 ? 0 : 0.2 * P.night * Math.exp(-i * 0.46)));
      g.fillStyle = light; for (const k of [1, 0.5]) { g.beginPath(); g.moveTo(-6, -75); g.lineTo(REACH, -66 - 92 * k); g.lineTo(REACH, -44 + 62 * k); g.lineTo(-6, -69); g.closePath(); g.fill(); } g.restore();
    }
    // Each car is drawn from its side, then laid along the line between its two ends, so it narrows and slants as the line turns away.
    function train(g, t, v) {
      const late = lateAt(t), front = frontAt(late); steam(g, t, 0); if (front - 492 * BIG > TUNNEL.u || along(front)[0] < v.l - REACH) { steam(g, t, 1); return; }
      const slate = dim("#46555E"), red = dim("#CF5F50"), deep = dim("#A9483F"), cream = dim("#F7EFDD"), brass = dim("#E8C86A"), roof = dim("#6B7C86"), pane = css(mix(P.window, WHITE, 0.12)), far = (front - STOP) / BIG, bob = Math.sin(far / 17) * 0.7 * Math.min(1, speedAt(late) / 60);
      const car = (back, long, draw) => { const a = along(front - back * BIG, SIDE), b = along(front - (back + long) * BIG, SIDE), tall = BIG * (a[2] + b[2]) / 2; g.save(); g.transform((a[0] - b[0]) / long, (a[1] - b[1]) / long, 0, tall, a[0], a[1]); draw(tall); g.restore(); return [b, tall]; };
      g.save(); g.beginPath(); g.rect(v.l - 60, 200, TUNNEL.x - v.l + 60, 500); g.clip();
      car(0, 160, () => {
        g.lineCap = "round"; g.fillStyle = shadow(0.3); g.fillRect(-158, -5, 152, 7); fill(g, ENGINE.frame, slate); fill(g, ENGINE.stack, slate); fill(g, ENGINE.lip, brass); fill(g, ENGINE.dome, brass); fill(g, ENGINE.boiler, red); g.fillStyle = css(P.light, 0.2); g.beginPath(); g.roundRect(-98, -62, 66, 6, 3); g.fill(); g.fillStyle = cream; for (const a of [-78, -44]) g.fillRect(a, -65, 3, 38);
        fill(g, ENGINE.box, slate); fill(g, ENGINE.door, roof); fill(g, ENGINE.tank, deep); g.strokeStyle = cream; g.lineWidth = 1.6; g.strokeRect(-92, -46, 50, 17); fill(g, ENGINE.cab, red); g.strokeRect(-145, -54, 44, 24); fill(g, ENGINE.pane, pane); fill(g, ENGINE.roof, roof); if (P.snowy) fill(g, ENGINE.snow, css(P.cap)); g.fillStyle = shadow(0.12); g.fillRect(-102, -36, 92, 10);
        fill(g, ENGINE.beam, dim("#D9695F")); rolling(g, ENGINE.wheels, far, slate); const a = far / 14, px = Math.cos(a) * 7, py = Math.sin(a) * 7; g.strokeStyle = dim("#C3CDD6"); g.lineWidth = 4; g.beginPath(); g.moveTo(-122 + px, -14 + py); g.lineTo(-54 + px, -14 + py); g.lineTo(-31 + px, -17); g.stroke();
        if (P.night > 0.05) headlight(g); fill(g, ENGINE.lamp, dim("#FFE7A8", 0.05));
      });
      let end; for (const back of [164, 332]) end = car(back, 160, () => {
        const up = bob * (back > 200 ? 1 : -1); g.fillStyle = shadow(0.3); g.fillRect(-158, -5, 168, 7); g.translate(0, up); if (P.night > 0.05) halo(g, -80, -62, 104, LAMP, 0.34 * P.night); g.strokeStyle = slate; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -18); g.lineTo(12, -18); g.stroke();
        fill(g, COACH.frame, slate); fill(g, COACH.top, cream); fill(g, COACH.low, red); fill(g, COACH.line, deep); fill(g, COACH.belt, brass); fill(g, COACH.vents, slate); fill(g, COACH.roof, roof); fill(g, COACH.gleam, css(P.light, 0.16)); fill(g, COACH.panes, pane); if (P.night < 0.9) fill(g, COACH.shine, css(WHITE, 0.4 * (1 - P.night)));
        sides((sd, q) => { g.fillStyle = shadow(0.15 * q); g.fillRect(sd > 0 ? -20 : -158, -82, 18, 62); }); g.fillStyle = shadow(0.16); g.fillRect(-158, -80, 156, 4); if (P.snowy) fill(g, COACH.snow, css(P.cap)); g.translate(0, -up); rolling(g, COACH.wheels, far, slate);
      });
      const [b, tall] = end, c = along(front - 492 * BIG, -SIDE); if (c[0] < b[0] - 0.5) {
        g.save(); g.transform((c[0] - b[0]) / 64, (c[1] - b[1]) / 64, 0, tall, b[0], b[1] + bob * tall); fill(g, TAIL.under, slate); fill(g, TAIL.top, cream); fill(g, TAIL.low, red); fill(g, TAIL.belt, brass); fill(g, TAIL.door, deep); fill(g, TAIL.panes, pane); g.fillStyle = shadow(0.14); g.fillRect(0, -83, 64, 64); fill(g, TAIL.roof, roof); if (P.snowy) { g.save(); g.translate(0, -3); fill(g, TAIL.roof, css(P.cap)); g.restore(); } g.restore();
        const x = lerp(b[0], c[0], 0.5), y = lerp(b[1], c[1], 0.5) - 30 * tall; halo(g, x, y, 20 * tall, [240, 96, 84], 0.25 + 0.6 * P.night); dot(g, x, y, 3.6 * tall, 4 * tall, "#F0605A");
      }
      g.restore(); steam(g, t, 1);
    }
    // Each puff stays where it left the chimney and only rises and drifts, so a moving train trails its steam and a standing one sends it straight up.
    function steam(g, t, half) {
      const EVERY = 0.27, LIFE = 3.6; g.fillStyle = css(mix(P.cloud, WHITE, 0.55 * (1 - P.night)));
      for (let n = Math.ceil((t - LIFE) / EVERY); n * EVERY <= t; n++) {
        const born = n * EVERY, late = lateAt(born), age = t - born, q = age / LIFE, u = frontAt(late) - 21 * BIG; if (n % 2 !== half || lateAt(t) < late || u > TUNNEL.u) continue;
        const power = 0.36 + 0.64 * Math.min(1, speedAt(late) / 90), r = (5 + 25 * Math.sqrt(q)) * power, [x, y, near] = along(u), z = near * BIG; g.globalAlpha = 0.72 * Math.min(1, age * 5) * Math.pow(1 - q, 1.4); g.beginPath(); g.arc(x + (age * 7 + Math.sin(n * 2.3 + age) * 5 * q) * z, y - (100 + age * 27 * (0.6 + 0.4 * power) + r * 0.6) * z, r * z, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    }
    const ARM = sprite("M4 -5 L-34 -6 L-34 6 L4 5 Z", 1, 2), BAR = sprite(R(-29, -6, 5, 12), 1, 1);
    // The arm drops a few seconds before the train is due and goes back up once the engine has passed it.
    function signal(g, t) {
      const late = lateAt(t), gone = STAND + 3.6, go = smooth(-9.6, -8.8, late) * (1 - smooth(gone, gone + 0.8, late)), { x, y, z } = SIGNAL, col = go > 0.5 ? [112, 206, 140] : [240, 96, 84]; g.save(); g.translate(x, y - 121 * z); g.scale(z, z); if (P.night > 0.05) halo(g, 7, 0, 20, col, 0.85 * P.night); dot(g, 7, 0, 4.6, 5.4, css(col)); g.rotate(-0.85 * go); fill(g, ARM, dim("#D9695F")); fill(g, BAR, dim("#FBFAF5")); g.restore();
    }
    function timepiece(g) {
      const { x, y, z } = HOUSE; g.save(); g.translate(x, y); g.scale(z, z); g.save(); g.translate(0, -159); g.strokeStyle = "#3B3A46"; g.lineCap = "round"; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = i % 3 ? 13.8 : 12.2; g.moveTo(Math.sin(a) * r, -Math.cos(a) * r); g.lineTo(Math.sin(a) * 15, -Math.cos(a) * 15); } g.stroke();
      hands(g, 0, 0, 12); dot(g, 0, 0, 2.2, 2.2, "#D9695F"); g.restore();
      g.font = '700 14.5px Mali, "Segoe UI", sans-serif'; g.textAlign = "center"; g.fillStyle = "#4E4038"; g.fillText("Maple Halt", 205, -110.5); g.restore();
    }

    // ---------- near: this side of the line ----------
    const LEAF = sprite("M0 9 L-0.8 3.6 L-6.6 5 L-5.4 1 L-9 -2.4 L-4.4 -3.2 L-4.6 -7 L-1.6 -5.4 L0 -10 L1.6 -5.4 L4.6 -7 L4.4 -3.2 L9 -2.4 L5.4 1 L6.6 5 L0.8 3.6 Z", 1, 1.5), FLAT = 0.62;
    const lying = (g, x, y, z, a, c) => { g.save(); g.translate(x, y); g.scale(z, z * FLAT); g.rotate(a); fill(g, LEAF, css(c)); g.restore(); };
    const MAPLE = { y: 732, z: 1.36 };
    function maple(g, x) {
      const { y, z } = MAPLE; fall(g, x, y + 4, 120, 48); const c = (d, f) => cut(g, d, f, x, y, z), deep = mix(P.rust, P.shadow, 0.12);
      for (const [a, b, r] of [[-66, -176, 50], [70, -174, 52], [2, -150, 46]]) { c(E(a, b, r), css(deep)); ball(g, a, b, r, x, y, z, 0.16); }
      c("M-22 6 Q-10 -14 -12 -84 L-52 -142 L-43 -148 L-4 -104 L4 -166 L14 -166 L12 -104 L54 -150 L62 -143 L16 -78 Q14 -14 26 6 Q0 0 -22 6 Z", css(P.trunk)); sides((sd, q) => c(sd > 0 ? "M8 -100 L12 -104 L16 -78 Q14 -14 26 6 L8 2 Q4 -40 8 -100 Z" : "M-12 -84 Q-10 -14 -22 6 L-6 2 Q-4 -40 -8 -90 Z", shadow(0.2 * q)));
      for (const [a, b, r, k] of [[-40, -214, 50, 0.3], [46, -216, 50, 0.5], [4, -246, 54, 0.15], [-88, -190, 30, 0.4], [94, -188, 30, 0.1], [2, -198, 44, 0.35]]) { c(E(a, b, r), css(mix(P.rust, P.amber, k))); ball(g, a, b, r, x, y, z, 0.15); }
      const r = rng(77); for (let i = 0; i < 60; i++) { const a = r() * TAU, q = Math.sqrt(r()), s = 0.9 + r() * 0.8, turn = r() * TAU, k = r(); lying(g, x + Math.cos(a) * 108 * q * z, y + (-206 + Math.sin(a) * 74 * q) * z, s, turn, k < 0.4 ? mix(P.rust, P.amber, 0.75) : k < 0.75 ? mix(P.amber, P.gold, 0.5) : mix(P.rust, P.shadow, 0.2)); }
      if (P.snowy) c("M-92 -230 Q-84 -266 -50 -270 Q-36 -304 4 -306 Q46 -304 58 -270 Q92 -264 100 -228 Q80 -246 60 -232 Q42 -262 20 -250 Q-6 -268 -26 -248 Q-46 -236 -58 -246 Q-76 -246 -92 -230 Z", css(P.cap));
    }
    function pumpkin(g, x, y, z) {
      const c = (d, f) => cut(g, d, f, x, y, z, 3); fall(g, x, y + 1, 25 * z, 12); c(`${E(-14, -13, 11, 13)} ${E(14, -13, 11, 13)}`, dim("#CB7433")); c(`${E(-7, -14, 11, 15)} ${E(7, -14, 11, 15)}`, dim("#E08A3E")); c(E(0, -14, 8, 15.6), dim("#EFA04F")); c(E(-3, -20, 2.4, 6), dim("#F8C078")); sides((sd, q) => c(E(sd * 15, -12, 9, 11), shadow(0.17 * q)));
      c("M-3 -27 Q-2 -35 -7 -39 L-1 -41 Q4 -36 3 -27 Z", dim("#7E8A52")); pen(g, "M3 -30 Q12 -36 14 -29 Q15 -24 11 -25", dim("#7E8A52"), 1.7, x, y, z, 2); if (P.snowy) c("M-17 -23 Q-12 -32 0 -31 Q13 -32 17 -23 Q9 -27 1 -23 Q-8 -27 -17 -23 Z", css(P.cap));
    }
    function luggage(g, x, y) {
      const c = (d, f) => cut(g, d, f, x, y, 1, 4), line = (d, f, w) => pen(g, d, f, w, x, y, 1, 3), strap = dim("#7A5638"); fall(g, x, y + 2, 44, 16); c(R(-37, -46, 74, 48, 5), dim("#A8774C")); c(R(-37, -46, 74, 13, 5), dim("#BC8A5C")); line("M-37 -33 H37", strap, 2.2); for (const a of [-23, 15]) { c(R(a, -46, 8, 48, 1), strap); c(R(a + 1, -36, 6, 7, 1), dim("#E8C86A")); } line("M-10 -46 Q-10 -57 0 -57 Q10 -57 10 -46", strap, 4); for (const [a, b] of [[-37, -9], [28, -9], [-37, -46], [28, -46]]) c(R(a, b, 9, 11, 3), dim("#8A6040"));
      c(R(-12, -26, 20, 14, 1), dim("#FBFAF5")); c("M-9 -14 L-3 -22 L1 -17 L3 -19 L6 -14 Z", dim("#4FA3A0")); c(E(30, -20, 5.4), dim("#D9695F")); c(E(30, -20, 2.6), dim("#F2C94C")); sides((sd, q) => c(R(sd > 0 ? 18 : -37, -46, 19, 48, 4), shadow(0.15 * q))); line("M46 4 L40 -58", dim("#5E4A3A"), 3.4); line("M40 -58 Q39 -69 47 -68 Q52 -66 51 -61", dim("#8A6E52"), 3.6); c("M46 2 L50 -46 L37 -45 Q39 -20 46 2 Z", dim("#6F8FA8")); if (P.snowy) c("M-38 -45 Q-24 -53 0 -50 Q24 -54 38 -45 Q20 -48 0 -44 Q-20 -48 -38 -45 Z", css(P.cap));
    }
    function paintNear(g, v) {
      cut(g, land(backY, v), css(P.back)); cut(g, strip(backY, -2, P.snowy ? 9 : 4, v), P.snowy ? css(P.cap) : css(P.light, 0.24)); const r = rng(43); for (let i = 0; i < 5; i++) dry(g, -760 + i * 390 + r() * 60, 704 + r() * 26, 170 + r() * 150, 12, 0.02, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.16 : 0.05), 740 + i);
      const tufts = []; for (let i = 0; i < 46; i++) { const x = Math.round(lerp(v.l, v.r, r())), y = backY(x) + 3 + r() * 6, h = 7 + r() * 9; tufts.push(`M${x} ${y} L${x - 4} ${y - h} M${x + 3} ${y} L${x + 4} ${y - h * 1.2} M${x + 6} ${y} L${x + 11} ${y - h * 0.8}`); } pen(g, tufts.join(" "), css(P.grass), 2.2, 0, 0, 1, 2);
      const m = mapleX(v); birch(g, birchX(v), 732, 1.7, 0.4); maple(g, m); luggage(g, 24, 738); pumpkin(g, m + 62, 744, 1.1); pumpkin(g, m - 92, 742, 1.35); pumpkin(g, m - 50, 752, 0.95);
      cut(g, land(nearY, v), css(P.near)); drifts(g); const q = rng(97); strokes(g, v, q, 784, 760);
      // Most leaves lie under the maple; none where the time and the shortcut names are written.
      for (let i = 0; i < 170; i++) { const under = q() < 0.45, x = under ? m + (q() + q() - 1) * 270 : lerp(v.l, v.r, q()), y = 700 + Math.pow(q(), 0.8) * 200, a = q() * TAU, c = P[kind(q() * 0.86)]; if (x < v.ox - v.half + 330 && y > 758 || Math.abs(x - v.ox) < 290 && y > 770 || x > 330 && x < 566 && y < 728) continue; lying(g, x, y, 0.7 + (y - 700) / 380, a, mix(c, P.near, 0.12)); }
    }

    // ---------- leaves that come down while you watch ----------
    const HANG = 3, BLOWN = 13, LF = rng(5), DROPS = Array.from({ length: 16 }, (_, i) => ({ maple: i < 12, x: i < 12 ? -130 + LF() * 230 : -30 + LF() * 90, y: i < 12 ? 430 + LF() * 120 : 500 + LF() * 50, to: 742 + LF() * (i < 12 ? 60 : 14), drift: -60 + LF() * 80, falls: 6.5 + LF() * 3, rests: 15 + LF() * 16, swings: 2 + (LF() * 2 | 0), wide: 26 + LF() * 20, c: LEAVES[LF() * 3 | 0], z: 1 + LF() * 0.35, at: LF() }));
    // A leaf loosens in the tree and swings down: fastest in the middle of a swing, all but hanging at the ends.
    // It lies where it lands until a gust rolls it along the ground and out of the window.
    function falling(g, t, v) {
      for (const d of DROPS) {
        const round = HANG + d.falls + d.rests + BLOWN, u = (t + d.at * round) % round, q = Math.min(1, Math.max(0, u - HANG) / d.falls), a = q * d.swings * TAU, calm = 1 - smooth(0.86, 1, q), gust = u - HANG - d.falls - d.rests;
        let x = (d.maple ? mapleX(v) : birchX(v)) + d.x + d.drift * q + Math.sin(a) * d.wide * smooth(0, 0.12, q) * calm, y = d.y + (d.to - d.y) * (q + 0.8 * Math.sin(2 * a) / (2 * d.swings * TAU)), turn = d.at * TAU + q * 1.6 + (q > 0 ? 0 : 0.16 * Math.sin(u * 7)), flat = lerp(FLAT, 0.55 + 0.4 * Math.abs(Math.sin(a + 0.6)), calm);
        if (gust > 0) { const speed = Math.max(130, (v.r + 60 - x) / (BLOWN - 2.4)), gone = run({ v: speed, s: 3 }, gust), up = Math.min(1, gust / 1.6); x += gone; y -= Math.abs(Math.sin(gone / 27)) * 11 * up; turn += gone / 13; flat = lerp(FLAT, 0.95, up); if (x > v.r + 20) continue; }
        const z = d.z * smooth(0, 1.6, u); g.save(); g.translate(x, y); g.rotate(q > 0 && q < 1 ? Math.cos(a) * 0.95 * calm * smooth(0, 0.08, q) : 0); g.scale(z, z * flat); g.rotate(turn); fill(g, LEAF, css(P[d.c])); g.restore();
      }
    }
    const FRONDS = [[-104, 92, -46], [-70, 118, -30], [-34, 104, -10], [4, 128, 8], [42, 104, 26], [76, 88, 46]], HEADS = [[-88, 124, -12], [-14, 150, 6], [26, 132, 12], [62, 120, 28]];
    function ferns(g, t, v) {
      if (v.half < 640) return; const bx = v.ox + v.half - 176, by = 918; g.lineCap = "round";
      HEADS.forEach(([a, h, lean], i) => {
        const x = bx + a + lean + Math.sin(t * 0.75 + i * 1.3) * 5, y = by - h, rays = f => { for (let k = 0; k < 11; k++) { const q = k * TAU / 11; f(x + Math.cos(q) * 13, y + Math.sin(q) * 13); } }; g.strokeStyle = css(mix(P.fern, P.shadow, 0.3)); g.lineWidth = 2.8; g.beginPath(); g.moveTo(bx + a, by); g.quadraticCurveTo(bx + a, by - h * 0.6, x, y); g.stroke();
        g.lineWidth = 1.7; g.beginPath(); rays((p, s) => { g.moveTo(x, y); g.lineTo(p, s); }); g.stroke(); dot(g, x, y, 7.5, 7.5, css(mix(P.fern, P.shadow, 0.16))); g.fillStyle = css(mix(P.gold, P.light, 0.25)); g.beginPath(); rays((p, s) => { g.moveTo(p + 2.1, s); g.arc(p, s, 2.1, 0, TAU); }); g.fill();
      });
      FRONDS.forEach(([a, h, lean], i) => {
        const x0 = bx + a * 0.55, x1 = bx + a * 0.7, y1 = by - h * 0.75, x2 = bx + a + lean + Math.sin(t * 0.7 + i) * 5, y2 = by - h * 0.94, at = q => [(1 - q) * (1 - q) * x0 + 2 * q * (1 - q) * x1 + q * q * x2, (1 - q) * (1 - q) * by + 2 * q * (1 - q) * y1 + q * q * y2]; g.strokeStyle = css(mix(P.fern, i % 2 ? P.gold : P.rust, 0.28)); g.lineWidth = 3.2; g.beginPath(); g.moveTo(x0, by); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); g.lineWidth = 5; g.beginPath();
        for (let j = 0; j < 9; j++) { const q = 0.26 + j * 0.082, [x, y] = at(q), [nx, ny] = at(q + 0.03), l = Math.hypot(nx - x, ny - y), ux = (nx - x) / l, uy = (ny - y) / l, s = 23 * (1 - Math.pow(Math.abs(q - 0.4) / 0.62, 1.6)); for (const sd of [-1, 1]) { g.moveTo(x, y); g.lineTo(x + ux * s * 0.5 - uy * sd * s, y + uy * s * 0.5 + ux * sd * s); } } g.stroke();
      });
    }

    // ---------- the cat's cap, and the cases on the van ----------
    const CAP = { top: sprite("M-17 -18 Q-23 -31 0 -32 Q23 -31 17 -18 Z", 1, 2), band: sprite("M-15.6 -10.6 L-17 -19 Q0 -15 17 -19 L15.6 -10.6 Q0 -6.6 -15.6 -10.6 Z", 1, 1), peak: sprite("M-14 -10.4 Q0 -6.4 14 -10.4 Q11 -3.4 0 -3.2 Q-11 -3.4 -14 -10.4 Z", 1, 1) };
    function hat(g) { g.save(); g.translate(0.5, -2.5); g.rotate(-0.05); fill(g, CAP.top, dim("#3F5C86")); fill(g, CAP.band, dim("#D9695F")); fill(g, CAP.peak, "#2B2A30"); dot(g, 0, -20, 3.6, 3.6, dim("#F2C94C")); dot(g, 0, -20, 1.5, 1.5, dim("#C9564D")); g.restore(); }
    function rack(c) { c(R(-57, -82, 32, 16, 2), "#A8774C"); c(R(-57, -82, 32, 5, 2), "#BC8A5C"); c(R(-23, -78, 21, 12, 2), "#8E6F9E"); c(R(-51, -91, 21, 9.5, 2), "#E8B75A"); for (const [a, h] of [[-50, 16], [-35, 25], [-17, 12], [-9, 12]]) c(R(a, -66 - h, 2.4, h), "#5E4A3A"); c("M-45 -91 Q-45 -95 -41.5 -95 Q-38 -95 -38 -91 L-39.6 -91 Q-39.6 -93.4 -41.5 -93.4 Q-43.4 -93.4 -43.4 -91 Z", "#5E4A3A"); }

    // ---------- passers-by ----------
    const spiky = (rx, ry, n, from, to) => { let d = ""; for (let i = 0; i <= n * 2; i++) { const a = lerp(from, to, i / (n * 2)), k = i % 2 ? 1.17 : 1; d += `${i ? "L" : "M"}${(Math.cos(a) * rx * k).toFixed(1)} ${(-Math.sin(a) * ry * k).toFixed(1)} `; } return d + "Z"; };
    const HOG = { spines: sprite(spiky(29, 33, 11, -0.05, Math.PI + 0.1), 1, 2), inner: sprite(spiky(21, 24, 8, 0.1, Math.PI), 1, 2), belly: sprite("M-28 -4 Q-26 -15 0 -16 Q18 -16 21 -8 Q22 0 14 1 L-20 1 Q-27 1 -28 -4 Z", 1, 2), face: sprite("M13 -28 Q26 -28 33 -18 Q41 -13 47 -9 Q48 -4 42 -2 Q28 2 13 1 Q5 -13 13 -28 Z", 1, 2), ear: sprite(E(18, -24, 4.4, 5.2), 1, 1), ball: sprite(spiky(25, 25, 14, 0, TAU - 0.22), 1, 2), core: sprite(spiky(17, 17, 10, 0, TAU - 0.3), 1, 2) };
    // It trundles by with a leaf on its back, sniffs towards the cat, rolls up for a moment to be safe, then goes on its way.
    function hedgehog(stage) {
      const Y = 764, Z = 1.08, edge = () => stage.view.ox - stage.view.half, stop = stage.place.cat.x - 178, plan = [["walk", stop - 150], ["sniff", 1.6], ["walk", stop], ["sniff", 2.4], ["curl", 2.6], ["wait", 0.9], ["walk"]]; let x, act, time, far, v, sniff, curl, first = true;
      return passing("ground", () => { x = first ? Math.max(edge() - 20, stop - 290) : edge() - 60; first = false; act = time = far = v = sniff = curl = 0; }, dt => {
        const [what, arg] = plan[act]; time += dt; v = ease(v, what === "walk" && curl < 0.05 ? 46 : 0, 7, dt); x += v * dt; far += v * dt / Z; sniff = ease(sniff, what === "sniff" ? 1 : 0, 5, dt); curl = ease(curl, what === "curl" ? 1 : 0, 8, dt); if (arg != null && (what === "walk" ? x >= arg : time > arg)) { act++; time = 0; } return x > stage.view.ox + stage.view.half + 60;
      }, (g, t) => {
        const brown = dim("#8A6A50"), light = dim("#B08C68"), skin = dim("#EBD2AC"), dark = dim("#5A4238"), go = Math.min(1, v / 40), bob = (0.5 - 0.5 * Math.cos(far / 15 * 2 * TAU)) * 1.8 * go, leaf = (a, b, turn) => { g.save(); g.translate(a, b); g.rotate(turn); g.scale(1.25, 1.1); fill(g, LEAF, css(P.amber)); g.restore(); };
        g.translate(x, Y); dot(g, 2, 1, 36 - 8 * curl, 5, shadow(0.18)); g.scale(Z, Z); g.lineCap = "round";
        if (curl > 0.55) { const s = 0.86 + 0.14 * smooth(0.55, 1, curl) + 0.015 * Math.sin(t * 3); g.translate(2, -23); g.rotate(Math.sin(time * 2.6) * 0.09 * smooth(0.6, 1, curl)); g.scale(s, s); fill(g, HOG.ball, brown); fill(g, HOG.core, light); dot(g, 13, 7, 5.4, 4.4, skin); dot(g, 16.5, 4, 2.5, 2.2, "#2F3C45"); leaf(-4, -25, -0.2); return; }
        const tuck = curl / 0.55, blink = t % 3.9 < 0.13; g.strokeStyle = dark; g.lineWidth = 5.6; g.beginPath(); for (const [a, off] of [[-19, 0], [-10, 0.5], [9, 0.55], [18, 0.05]]) { const [dx, up] = foot(far, 15, 0.62, off); g.moveTo(a, -9 - bob); g.lineTo(a + dx, -1.6 - up * 3.4 * go); } g.stroke();
        g.translate(0, -bob - 5); fill(g, HOG.belly, dim("#CDAE86")); g.save(); g.translate(-7, -2); g.rotate(-0.05); fill(g, HOG.spines, brown); fill(g, HOG.inner, light); g.restore(); leaf(-12, -36, 0.25);
        g.translate(14 - tuck * 16, -10); g.scale(1 - tuck * 0.5, 1 - tuck * 0.4); g.rotate(-0.3 * sniff + 0.05 * Math.sin(t * 13) * sniff); g.translate(-14, 10); fill(g, HOG.face, skin); fill(g, HOG.ear, dim("#D9B48A")); dot(g, 45.5, -8, 3.7, 3.3, "#2F3C45"); dot(g, 30, -15, 2.5, blink ? 0.6 : 3, "#2F3C45"); if (!blink) dot(g, 30.9, -16, 0.9, 0.9, "#FFF6C8"); dot(g, 26, -7.5, 3.6, 2.4, dim("#E9A88E")); g.strokeStyle = dark; g.lineWidth = 1.5; g.beginPath(); g.arc(36, -7, 4, 0.5, 1.9); g.stroke();
      });
    }
    const SQ = {
      tail: sprite("M-20 -10 Q-46 -14 -50 -36 Q-54 -62 -34 -66 Q-18 -67 -17 -54 Q-18 -46 -26 -47 Q-30 -40 -22 -34 Q-12 -28 -8 -16 Z", 1, 3), tailIn: sprite("M-24 -15 Q-42 -20 -44 -38 Q-46 -57 -34 -60 Q-26 -61 -24 -55 Q-34 -54 -35 -42 Q-34 -30 -20 -20 Z", 1, 2), sit: sprite("M-20 0 Q-26 -18 -12 -32 Q-4 -40 6 -38 Q14 -30 12 -14 Q14 -4 8 0 Z", 1, 3), bib: sprite("M4 -34 Q15 -28 12 -13 Q12 -5 6 -4 Q-2 -14 4 -34 Z", 1, 2), haunch: sprite("M-20 0 Q-22 -17 -8 -18 Q4 -17 5 -4 L10 -3 Q13 0 9 1 L-14 1 Z", 1, 2),
      body: sprite("M-30 -12 Q-26 -26 -6 -25 Q14 -27 22 -20 Q24 -10 14 -8 Q-8 -4 -24 -6 Q-31 -7 -30 -12 Z", 1, 3), brush: sprite("M-24 -17 Q-40 -30 -58 -27 Q-78 -26 -82 -14 Q-74 -18 -66 -13 Q-50 -6 -26 -10 Z", 1, 3), brushIn: sprite("M-30 -17 Q-44 -25 -58 -23 Q-68 -22 -74 -18 Q-62 -20 -52 -14 Q-42 -11 -28 -13 Z", 1, 2), head: sprite("M-10 -2 Q-13 -18 1 -20 Q14 -19 20 -8 Q21 -2 14 1 Q0 5 -10 -2 Z", 1, 2), ears: sprite("M-7 -15 L-8 -29 L0 -19 Z M1 -18 L4 -31 L8 -17 Z", 1, 2), cheek: sprite("M4 0 Q8 -7 18 -6 Q20 -1 14 1 Q8 3 4 0 Z", 1, 1), nut: sprite("M-5.5 -1 Q-5 8 0 11 Q5 8 5.5 -1 Z", 1, 1), cup: sprite("M-7 0 Q-6 -7 0 -7 Q6 -7 7 0 Q0 3 -7 0 Z M-1 -7 L1 -7 L1.6 -10.6 L-0.6 -10.6 Z", 1, 1)
    };
    // Short dashes with an acorn, a sudden stop to look about, a nibble in front of the cat, and off again.
    function squirrel(stage) {
      const Y = 765, Z = 1.12, BOUND = 88, edge = () => stage.view.ox + stage.view.half, home = stage.place.cat.x + 236, plan = [["dash", 640], ["look", 0.9], ["dash", 520], ["look", 0.6], ["dash", home], ["nibble", 4.6], ["look", 0.7], ["away"]]; let x, act, time, far, v, up, dir, first = true;
      return passing("ground", () => { x = first ? Math.min(edge() + 60, 960) : edge() + 60; first = false; act = time = far = v = up = 0; dir = -1; }, dt => {
        const [what, arg] = plan[act], go = what === "dash" || what === "away"; time += dt; if (what === "away" && up < 0.5) dir = 1; v = ease(v, go && up < 0.5 ? 330 : 0, go ? 9 : 14, dt); x += v * dir * dt; far += v * dt / Z; up = ease(up, !go && v < 30 ? 1 : 0, go ? 20 : 12, dt); if (arg != null && (what === "dash" ? x <= arg + 22 : time > arg)) { act++; time = 0; } return dir > 0 && x > edge() + 110;
      }, (g, t) => {
        const fur = dim("#C46A3C"), dark = dim("#94492E"), lite = dim("#DE8C54"), white = dim("#FBF0DC"), ink = "#2F3C45", what = plan[act][0], nut = (a, b, turn) => { g.save(); g.translate(a, b); g.rotate(turn); g.scale(0.92, 0.92); fill(g, SQ.nut, dim("#C98F4C")); fill(g, SQ.cup, dim("#7A5638")); g.restore(); };
        const head = (a, b, turn) => { g.save(); g.translate(a, b); g.rotate(turn); fill(g, SQ.ears, dark); fill(g, SQ.head, fur); fill(g, SQ.cheek, white); const blink = t % 2.9 < 0.1; dot(g, 6, -9, 2.4, blink ? 0.5 : 3, ink); if (!blink) dot(g, 6.9, -10.2, 0.9, 0.9, "#FFF6C8"); dot(g, 20, -6.6, 2.1, 1.8, ink); g.restore(); };
        g.translate(x, Y); g.scale(dir * Z, Z); g.lineCap = "round"; g.lineJoin = "round";
        if (up > 0.5) {
          const s = 0.84 + 0.16 * smooth(0.5, 1, up), flick = Math.max(0, Math.sin(t * 2.2)) ** 8, chew = what === "nibble" ? Math.sin(t * 17) : 0; dot(g, -10, 1, 32, 4.4, shadow(0.17)); g.scale(2 - s, s); g.save(); g.translate(-12, -8); g.rotate(-0.2 * flick + 0.03 * Math.sin(t * 1.7)); g.translate(12, 8); fill(g, SQ.tail, fur); fill(g, SQ.tailIn, lite); g.restore(); fill(g, SQ.sit, fur); fill(g, SQ.bib, white); fill(g, SQ.haunch, dark); head(4, -36 + chew * 0.7, what === "look" ? Math.sin(time * 5) * 0.12 : 0.1); nut(20, -27 + chew * 0.6, 0.5); g.strokeStyle = fur; g.lineWidth = 4.6; g.beginPath(); g.moveTo(5, -26); g.lineTo(15, -22 + chew * 0.6); g.stroke(); return;
        }
        // Each bound: front feet down, back feet down, then nothing touches the ground.
        const p = far / BOUND % 1, go = Math.min(1, v / 120), lift = p > 0.6 ? 13 * go * Math.sin(Math.PI * (p - 0.6) / 0.4) : 0; dot(g, -10, 1, 34 - lift * 0.8, 4.2, shadow(0.17)); g.translate(0, -lift);
        g.strokeStyle = dark; g.lineWidth = 5; g.beginPath(); for (const [a, hip, off] of [[-20, -10, 0.7], [-15, -9, 0.66], [13, -10, 0], [9, -9, -0.05]]) { const [dx, high] = foot(far, BOUND, 0.3, off); g.moveTo(a, hip); g.lineTo(a + dx, -1 - high * 5 * go); } g.stroke();
        g.rotate(-0.15 * go * Math.cos(TAU * (p - 0.6))); fill(g, SQ.brush, fur); fill(g, SQ.brushIn, lite); fill(g, SQ.body, fur); head(20, -20, 0.06); nut(43, -21, 1.3);
      });
    }

    return {
      van: VAN, cat: { x: 108, y: 731 }, kite: { x: -40, y: 684 }, water: null, guests: { hedgehog, squirrel }, hat, rack,
      // What the visitor from far away stops above: the little gold tree in the bend of the line.
      lure: () => ({ x: SAPLING.x, foot: SAPLING.y, top: SAPLING.y - 116 * SAPLING.z }),
      tall: v => [{ l: v.l, r: -170, t: 420 }, { l: HOUSE.x - 48, r: HOUSE.x + 48, t: 304 }, { l: -190, r: -100, t: 470 }, { l: SIGNAL.x - 46, r: SIGNAL.x + 22, t: 456 }, { l: -50, r: 90, t: 440 }, { l: 90, r: 560, t: 450 }, { l: mapleX(v) - 172, r: v.r, t: 318 }],
      layers: [
        { name: "far", top: 400, bottom: 680, paint: paintFar }, { name: "middle", top: 296, bottom: 720, paint: paintMiddle }, { name: "near", top: 306, bottom: 912, paint: paintNear }
      ],
      after: { far(g, t) { smoke(g, 176, lowY(172) - 28, t, 5, 0.5); smoke(g, 324, lowY(320) - 28, t + 4, 5, 0.5); }, middle(g, t, v) { timepiece(g); signal(g, t); train(g, t, v); } },
      camp(g, t, v) { lights(g, t, [546, 606], [mapleX(v) - 16, 596]); fire(g, t, 196, 732); },
      grass: nearY, front(g, t, v) { falling(g, t, v); ferns(g, t, v); }
    };
  }
};
