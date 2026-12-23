// The seaside: a lighthouse on a headland, waves that run up the sand, and a beach left as it was at the end of a good day.
(window.Places = window.Places || {}).sea = {
  season: "summer",
  colors: {
    sky1: "- #BFC0E4 #7CC6E6 - -", sky2: "- - #BCE4F0 - -", sky3: "#5A5698 #FFE3CC #F6F0DA #FBE0B8 -",
    sea: "#2B3F80 #8FBFD6 #45AFCB #6DB7C2 #6C74B2", mtnA: "- - #A5CADB - -", mtnB: "- - #8FBBD0 - -",
    shore: "#3C4F7C #A9C49C #8CBD72 #A1B76A #7D8FA2", cliff: "#4B4984 #DDBDB2 #DDB68F #DAA682 #9E82A6",
    wet: "#4C4C8A #CDB2B6 #CFB58A #CBA984 #8F80A6", back: "#5C5794 #EAD0C2 #EDD6A6 #ECCB9A #B99FB6", near: "#6D6699 #F5E0D0 #F7E7C0 #F8E0B4 #CBB2C2",
    grass: "#454C88 #A5B488 #8FAE66 #A6AB66 #7F87A0"
  },
  guests: {
    dawn: ["dolphins", "birds", "crab", "plane"], day: ["kite", "dolphins", "crab", "plane", "birds"], afternoon: ["kite", "dolphins", "crab", "birds"],
    evening: ["dolphins", "lanterns", "crab"], night: ["lanterns", "crab", "owl"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, hex, mix, css, rng, sprite, cut, pen, dry, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, ball, fall } = Palette;
    const { WHITE, land, strip, drifts, pine, cottage, bird, sailboat, glitter, ripples, fire, lights, ease, fill, dot, passing, strokes } = Props;
    const VAN = { x: 440, y: 716, z: 1.75 }, HORIZON = 498, LIGHT = { x: 640, y: 440 }, LAMP_Y = LIGHT.y - 170;

    const topY = x => 470 - 40 * smooth(330, 620, x) - 26 * smooth(700, 1200, x) + 4 * Math.sin(x / 38);
    const shoreY = x => 676 + 7 * Math.sin((x + 90) / 240) + 3 * Math.sin(x / 83);
    const backY = x => shoreY(x) + 24 + 3 * Math.sin(x / 130);
    const nearY = x => 756 + 8 * Math.sin((x - 120) / 280) + 3 * Math.sin(x / 104);

    // ---------- far: the open sea ----------
    function island(g, x, w, h, col) {
      cut(g, `M${-w} 0 Q${-w * 0.8} ${-h * 0.5} ${-w * 0.46} ${-h * 0.62} Q${-w * 0.2} ${-h * 1.1} ${w * 0.1} ${-h} Q${w * 0.34} ${-h * 0.9} ${w * 0.46} ${-h * 0.5} Q${w * 0.8} ${-h * 0.4} ${w} 0 Z`, css(col), x, HORIZON + 2);
      cut(g, `M${-w * 0.9} 0 Q${-w * 0.3} 7 ${w * 0.9} 0 Q${w * 0.2} 15 ${-w * 0.9} 0 Z`, css(col, 0.4), x, HORIZON + 4);
    }
    function paintFar(g, v) {
      island(g, -620, 210, 58, mix(P.mtnA, P.sky3, 0.18)); island(g, -416, 96, 30, P.mtnA); island(g, 130, 130, 26, mix(P.mtnA, P.sky3, 0.35));
      cut(g, land(() => HORIZON, v), css(mix(P.sea, P.shadow, 0.16)), 0, 0, 1, 2);
      cut(g, land(x => 540 + 5 * Math.sin(x / 90) + 3 * Math.sin(x / 31), v), css(P.sea)); cut(g, land(x => 604 + 7 * Math.sin(x / 140 + 2) + 3 * Math.sin(x / 47), v), css(mix(P.sea, P.light, 0.16)));
      cut(g, land(x => 648 + 6 * Math.sin(x / 170) + 3 * Math.sin(x / 52), v), css(mix(P.sea, P.light, 0.34)));
      const r = rng(71); for (let i = 0; i < 6; i++) dry(g, lerp(v.l, v.r, r()), 520 + i * 22, 160 + r() * 240, 7 + r() * 8, 0, css(i % 2 ? P.light : P.shadow, 0.08), 600 + i);
    }

    // ---------- middle: the headland and the sand ----------
    function lighthouse(g, { x, y }) {
      const c = (d, f) => cut(g, d, f, x, y), red = dim("#D9695F"), white = dim("#FBFAF5"), side = h => lerp(23, 14, h / 140);
      c("M-34 6 L-30 -8 L30 -8 L34 6 Z", css(mix(P.cliff, P.shadow, 0.2))); c("M-23 -6 L23 -6 L14 -142 L-14 -142 Z", white);
      for (const h of [34, 92]) c(`M${-side(h) - 0.6} ${-h} L${side(h) + 0.6} ${-h} L${side(h + 28) + 0.6} ${-h - 28} L${-side(h + 28) - 0.6} ${-h - 28} Z`, red);
      sides((sd, q) => c(`M${sd * 23} -6 L${sd * 14} -142 L${sd * 3} -142 L${sd * 5} -6 Z`, shadow(0.2 * q)));
      c("M-7 -6 L-7 -22 Q0 -31 7 -22 L7 -6 Z", dim("#5E4A3A")); for (const [a, h] of [[2, 74], [-2, 132]]) c(R(a - 3.4, -h - 5, 7, 11, 3), css(P.window));
      c(R(-22, -149, 44, 8, 2), dim("#5E6E78")); pen(g, "M-20 -149 V-159 H20 V-149 M-10 -149 V-159 M0 -149 V-159 M10 -149 V-159", dim("#5E6E78"), 2, x, y);
      c(R(-11, -184, 22, 36, 2), css(mix(P.window, WHITE, 0.3))); pen(g, "M0 -184 V-149", dim("#5E6E78"), 2, x, y); c("M-16 -182 Q-12 -201 0 -203 Q12 -201 16 -182 Z", red); c(E(0, -205, 3.4), red);
      if (P.snowy) c("M-15 -186 Q-10 -204 0 -205 Q10 -204 15 -186 Q6 -192 -2 -188 Q-9 -192 -15 -186 Z", css(P.cap));
    }
    function rock(g, x, y, w) {
      cut(g, `M${-w} 4 Q${-w * 0.9} ${-w * 0.5} ${-w * 0.3} ${-w * 0.66} Q${w * 0.4} ${-w * 0.8} ${w * 0.7} ${-w * 0.3} Q${w} ${-w * 0.1} ${w} 4 Z`, css(mix(P.cliff, P.shadow, 0.36)), x, y);
      sides((sd, q) => cut(g, `M${sd * w} 4 Q${sd * w * 0.8} ${-w * 0.4} ${sd * w * 0.3} ${-w * 0.6} Q${sd * w * 0.4} ${-w * 0.2} ${sd * w * 0.1} 4 Z`, shadow(0.2 * q), x, y)); if (P.snowy) cut(g, `M${-w * 0.7} ${-w * 0.42} Q${-w * 0.2} ${-w * 0.9} ${w * 0.6} ${-w * 0.44} Q0 ${-w * 0.4} ${-w * 0.7} ${-w * 0.42} Z`, css(P.cap), x, y);
    }
    function headland(g, v) {
      const up = []; for (let x = 356; x <= v.r + 20; x += 20) up.push(`${x} ${topY(x).toFixed(1)}`);
      const face = `M296 660 L306 618 L300 592 L318 560 L314 534 L334 512 L330 490 L356 ${topY(356)} L${up.join(" L")} L${v.r + 20} 700 L296 700 Z`;
      cut(g, face, css(P.cliff)); const r = rng(23);
      for (let i = 0; i < 8; i++) { const y = 500 + i * 17; cut(g, `M${322 + r() * 60} ${y} Q${460 + r() * 80} ${y - 9 + r() * 14} ${v.r} ${y - 10 + r() * 18} L${v.r} ${y + 5 + r() * 5} Q${450 + r() * 60} ${y + 9} ${322 + r() * 60} ${y} Z`, css(i % 2 ? P.shadow : P.light, i % 2 ? 0.09 : 0.2)); }
      sides((sd, q) => cut(g, sd < 0 ? "M296 660 L306 618 L300 592 L318 560 L314 534 L334 512 L330 490 L362 470 L372 520 L356 566 L366 612 L350 660 Z" : `M372 474 L400 540 L386 600 L402 660 L${v.r + 20} 660 L${v.r + 20} 440 Z`, shadow((sd < 0 ? 0.22 : 0.09) * q)));
      const low = []; for (let x = v.r + 20, i = 0; x > 356; x -= 34, i++) low.push(`Q${x - 8} ${topY(x) + 34 + r() * 16} ${x - 34} ${topY(x - 34) + 14 + r() * 8}`);
      cut(g, `M340 ${topY(356) + 6} L${up.join(" L")} L${v.r + 20} ${topY(v.r) + 16} ${low.join(" ")} Z`, css(P.shore)); cut(g, strip(topY, -1, 5, { l: 360, r: v.r }), css(P.snowy ? P.cap : mix(P.shore, P.light, 0.32)));
      pine(g, 432, topY(432) + 3, 46, P.leaf2); pine(g, 462, topY(462) + 3, 62, P.leaf1);
      cottage(g, 550, topY(550) + 5, 1.15, P.roof); cottage(g, 744, topY(744) + 5, 0.9, mix(hex("#4FA3A0"), P.shadow, 0.55 * P.night)); pine(g, 812, topY(812) + 4, 70, P.leaf2); pine(g, 900, topY(900) + 4, 58, P.leaf1);
      for (let i = 0; i < 9; i++) { const x = 480 + i * 7.4; cut(g, R(-1.6, -14, 3.2, 16, 1), dim("#F4ECDB"), x, topY(x) + 4); } pen(g, `M478 ${topY(478) - 5} L542 ${topY(542) - 5}`, dim("#F4ECDB"), 2.4);
      lighthouse(g, LIGHT);
      for (const [x, y, w] of [[288, 634, 22], [318, 648, 30], [254, 648, 12]]) rock(g, x, y, w);
    }
    function paintMiddle(g, v) {
      headland(g, v);
      cut(g, land(shoreY, v), css(P.wet)); cut(g, land(backY, v), css(P.back)); cut(g, strip(backY, -1, 4, v), css(P.light, 0.35));
      const r = rng(53); for (let i = 0; i < 4; i++) dry(g, -720 + i * 440 + r() * 60, 722 + r() * 18, 170 + r() * 150, 12, 0.02, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.16 : 0.05), 640 + i);
    }

    // ---------- near: this end of the beach ----------
    function hut(g, x, y, z, col) {
      const c = (d, f) => cut(g, d, f, x, y, z), tone = dim(col), cream = dim("#FBFAF5"); fall(g, x, y + 2, 44 * z, 40);
      for (const a of [-26, 22]) c(R(a, -8, 5, 12, 1), dim("#8A6E52")); c("M-31 -6 L-31 -62 L0 -92 L31 -62 L31 -6 Z", cream);
      for (let i = 0; i < 4; i++) { const a = -31 + i * 15.5 + 1, t0 = Math.max(-92, -62 - (31 - Math.abs(a)) * 0.97), b = a + 7.8, t1 = -62 - (31 - Math.abs(b)) * 0.97; c(`M${a} -6 L${a} ${t0} L${b} ${t1} L${b} -6 Z`, tone); }
      c(R(-12, -47, 24, 41, 2), css(mix(hex(col), P.shadow, 0.24 + 0.3 * P.night))); pen(g, "M-9 -36 H9 M-9 -27 H9 M-9 -18 H9", shadow(0.24), 1.8, x, y, z); c(E(8, -24, 1.6), dim("#F2C94C"));
      sides((sd, q) => c(`M${sd * 31} -6 L${sd * 31} -62 L${sd * 12} -80 L${sd * 14} -6 Z`, shadow(0.17 * q)));
      c("M-39 -57 L0 -96 L39 -57 L34 -52 L0 -86 L-34 -52 Z", tone); c(E(0, -66, 5), cream); c(E(0, -66, 2.6), tone); if (P.snowy) c("M-39 -59 L0 -99 L39 -59 Q30 -62 25 -68 Q12 -78 0 -90 Q-14 -76 -24 -69 Q-30 -62 -39 -59 Z", css(P.cap));
      if (P.night > 0.05) halo(g, x, y - 66 * z, 30 * z, LAMP, 0.42 * P.night);
    }
    function board(g, x, y, lean, col, stripe) {
      g.save(); g.translate(x, y); g.rotate(lean); cut(g, "M0 6 C-15 -8 -17 -84 0 -124 C17 -84 15 -8 0 6 Z", dim(col), 0, 0); cut(g, "M-2.4 4 L-2.4 -119 L0 -124 L2.4 -119 L2.4 4 Z", dim(stripe), 0, 0); cut(g, "M-13 -50 Q0 -42 13 -50 L13 -38 Q0 -30 -13 -38 Z", dim(stripe), 0, 0);
      sides((sd, q) => cut(g, `M0 6 C${sd * 15} -8 ${sd * 17} -84 0 -124 C${sd * 7} -84 ${sd * 6} -8 0 6 Z`, shadow(0.16 * q), 0, 0)); g.restore(); cut(g, E(0, 4, 18, 5), css(mix(P.back, P.shadow, 0.14)), x, y);
    }
    function parasol(g, x, y) {
      fall(g, x + 6, y + 6, 74, 46); cut(g, "M-92 4 L-20 -4 L-4 14 L-80 24 Z", dim("#6FB7C2"), x, y); for (const q of [0.22, 0.5, 0.78]) cut(g, `M${lerp(-92, -20, q) - 3} ${lerp(4, -4, q)} L${lerp(-92, -20, q) + 4} ${lerp(4, -4, q) - 0.6} L${lerp(-80, -4, q) + 4} ${lerp(24, 14, q)} L${lerp(-80, -4, q) - 3} ${lerp(24, 14, q) + 0.6} Z`, dim("#FBFAF5"), x, y);
      cut(g, "M-34 -3 Q-24 -15 -10 -8 L-6 3 L-28 7 Z", dim("#F2C94C"), x, y); g.save(); g.translate(x + 14, y + 4); g.rotate(-0.13); const c = (d, f) => cut(g, d, f, 0, 0, 1.18);
      c(R(-2.4, -128, 4.8, 132, 2), dim("#F4ECDB")); const rib = [-86, -56, -20, 20, 56, 86], top = -134, edge = [-86, -90, -93, -93, -90, -86];
      c("M-86 -86 Q-70 -132 0 -138 Q70 -132 86 -86 Q71 -96 56 -88 Q38 -98 20 -91 Q0 -100 -20 -91 Q-38 -98 -56 -88 Q-71 -96 -86 -86 Z", dim("#FBFAF5"));
      for (const [a, b] of [[0, 1], [2, 3], [4, 5]]) { const m = (rib[a] + rib[b]) / 2; c(`M${rib[a]} ${edge[a]} Q${rib[a] * 0.72} ${top + 8} 0 ${top - 4} Q${rib[b] * 0.72} ${top + 8} ${rib[b]} ${edge[b]} Q${m} ${edge[a] - 9} ${rib[a]} ${edge[a]} Z`, dim("#D9695F")); }
      sides((sd, q) => c(`M${sd * 86} -86 Q${sd * 70} -132 0 -138 Q${sd * 34} -122 ${sd * 34} -94 Q${sd * 60} -98 ${sd * 86} -86 Z`, shadow(0.15 * q))); c(E(0, -139, 3.6), dim("#F2C94C")); if (P.snowy) c("M-60 -112 Q-40 -139 0 -141 Q40 -139 60 -112 Q42 -122 26 -116 Q6 -126 -14 -116 Q-34 -124 -60 -112 Z", css(P.cap)); g.restore();
    }
    function castle(g, x, y) {
      const c = (d, f) => cut(g, d, f, x, y, 1.15), body = css(mix(P.back, P.wet, 0.45)), dark = css(mix(P.wet, P.shadow, 0.2)); fall(g, x, y + 2, 46, 20); c("M-46 4 Q-30 -9 0 -8 Q30 -9 46 4 Z", body);
      const tower = (a, w, h) => { c(`M${a - w} 0 L${a - w + 2} ${-h} L${a + w - 2} ${-h} L${a + w} 0 Z`, body); for (const q of [-1, 0, 1]) c(R(a + q * (w - 3.4) - 2.6, -h - 6, 5.2, 8, 1), body); };
      tower(-24, 11, 24); tower(24, 11, 24); tower(0, 14, 40); c("M-5 0 L-5 -11 Q0 -18 5 -11 L5 0 Z", dark); for (const [a, b] of [[-24, -15], [24, -15], [0, -30]]) c(R(a - 1.8, b - 4, 3.6, 7, 1.6), dark);
      sides((sd, q) => { for (const [a, w, h] of [[-24, 11, 24], [24, 11, 24], [0, 14, 40]]) c(`M${a + sd * w} 0 L${a + sd * (w - 2)} ${-h} L${a + sd * w * 0.24} ${-h} L${a + sd * w * 0.3} 0 Z`, shadow(0.15 * q)); });
      pen(g, "M0 -45 V-66", css(P.trunk), 2, x, y, 1.15); c("M1 -66 L17 -61 L1 -55 Z", dim("#D9695F")); c("M54 3 L51 -14 L69 -14 L66 3 Z", dim("#4FA3A0")); pen(g, "M52 -14 Q60 -27 68 -14", dim("#FBFAF5"), 2.2, x, y, 1.15); pen(g, "M-60 3 L-52 -15", dim("#E8B75A"), 3, x, y, 1.15); c("M-66 7 L-62 -2 L-55 1 L-58 10 Z", dim("#D9695F"));
    }
    function ballOn(g, x, y, r) {
      fall(g, x, y + 1, r * 1.05, 14); cut(g, E(0, -r, r), dim("#FBFAF5"), x, y); g.save(); g.clip(Paper.shape(E(0, -r, r), x, y)); cut(g, `M0 ${-r * 2.1} Q${-r * 1.7} ${-r * 1.3} ${-r * 0.86} ${r * 0.1} Q${-r * 0.9} ${-r} 0 ${-r * 2.1} Z`, dim("#D9695F"), x, y); cut(g, `M0 ${-r * 2.1} Q${r * 0.5} ${-r} ${-r * 0.1} ${r * 0.1} L${r * 0.8} ${r * 0.1} Q${r * 1.2} ${-r} 0 ${-r * 2.1} Z`, dim("#4FA3A0"), x, y); g.restore(); ball(g, 0, -r, r, x, y, 1, 0.16);
    }
    function starfish(g, x, y, r, a, col) { let d = ""; for (let i = 0; i < 10; i++) { const q = a + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r; d += `${i ? "L" : "M"}${(Math.cos(q) * k).toFixed(1)} ${(Math.sin(q) * k * 0.62).toFixed(1)} `; } cut(g, d + "Z", dim(col), x, y, 1, 3); }
    function shell(g, x, y, col) { cut(g, "M0 5 L-10 -3 Q-9 -12 0 -13 Q9 -12 10 -3 Z", dim(col), x, y, 1, 2); pen(g, "M0 4 V-10 M0 4 L-6 -7 M0 4 L6 -7", shadow(0.2), 1.3, x, y, 1, 2); }
    const poleX = 660;
    function paintNear(g, v) {
      for (const [x, z, c] of [[-800, 1.3, "#6F8FA8"], [-692, 1.4, "#E8B75A"], [-578, 1.45, "#4FA3A0"], [-462, 1.4, "#D9695F"]]) if (x > v.l - 80) hut(g, x, 724, z, c);
      board(g, -384, 734, -0.12, "#F2C94C", "#FBFAF5"); board(g, -352, 740, 0.1, "#6FB7C2", "#D9695F"); parasol(g, -196, 730); castle(g, -30, 742);
      const y = 730, c = (d, f) => cut(g, d, f, poleX, y); fall(g, poleX, y + 2, 20, 20); c("M-7 6 L-5 -84 L-9 -128 L-1 -134 L6 -84 L8 6 Z", dim("#A89A86")); c("M4 -88 L22 -108 L18 -112 L3 -98 Z", dim("#A89A86")); sides((sd, q) => c(`M${sd * 7} 6 L${sd * 5} -84 L${sd} -84 L${sd} 6 Z`, shadow(0.2 * q))); if (P.snowy) c("M-10 -128 Q-6 -138 -1 -137 L2 -128 Z", css(P.cap));
      bird(g, poleX - 5, y - 133, "#FBFAF5", -1); bird(g, 748, topY(748) - 40, "#FBFAF5", 1);
      cut(g, land(x => 742 - 58 * smooth(640, 860, x) - 8 * Math.sin(x / 60) * smooth(640, 760, x), { l: 620, r: v.r }), css(mix(P.back, P.near, 0.5)));
      for (let i = 0, x = 716; x < v.r; x += 27, i++) { const f = 736 - 52 * smooth(640, 860, x); cut(g, `M-4 8 L-3 ${-44 - i * 7 % 11} L4 ${-46 - i * 5 % 9} L4 8 Z`, dim(i % 3 ? "#B4A28A" : "#A28F78"), x, f); } pen(g, `M712 ${706 - 20} Q800 646 ${v.r} 650 M712 ${724 - 20} Q800 664 ${v.r} 668`, dim("#8A7E70"), 2.2);
      cut(g, land(nearY, v), css(P.near)); drifts(g);
      const q = rng(97); strokes(g, v, q, 786, 660);
      ballOn(g, -318, 776, 21); starfish(g, -430, 800, 17, 0.4, "#E98A6B"); starfish(g, 610, 792, 12, 1.1, "#E9A56B"); shell(g, -372, 832, "#F0B4A8"); shell(g, 520, 846, "#FBFAF5"); shell(g, -474, 868, "#E8C99A");
      for (let i = 0; i < 90; i++) { const x = lerp(v.l, v.r, q()), a = 790 + q() * 120; cut(g, E(0, 0, 1 + q() * 1.4), css(i % 3 ? P.wet : P.light, 0.7), Math.round(x), Math.round(a), 1, 0); }
    }

    // ---------- what moves ----------
    const foam = a => css(mix(WHITE, hex("#79E6E4"), 0.7 * P.night), a);
    // Waves roll in from the open water and run up the sand. At night the foam glows a little, as it does on some summer nights.
    function surf(g, t, v) {
      g.lineCap = "round"; g.lineJoin = "round";
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.055 + i / 3) % 1, y = lerp(596, 668, q * q * 0.5 + q * 0.5), a = Math.sin(Math.PI * q);
        g.strokeStyle = foam(0.75 * a); g.lineWidth = 2 + 4 * q; g.setLineDash([lerp(60, 170, q), 60, lerp(30, 90, q), 84]); g.lineDashOffset = i * 131; g.beginPath();
        for (let x = v.l; x <= v.r; x += 24) g.lineTo(x, y + (shoreY(x) - 676) * q + 3 * Math.sin(x * 0.02 + i * 2 + t * 0.5)); g.stroke();
      }
      g.setLineDash([]); const edge = x => shoreY(x) + 3 + 11 * Math.sin(t * 0.62 + Math.sin(x * 0.004) * 1.3) + 4 * Math.sin(x * 0.021 + t * 0.35) + 2 * Math.sin(x * 0.055 - t * 0.5);
      const line = dy => { for (let x = v.l; x <= v.r + 16; x += 16) g.lineTo(x, edge(x) + dy); };
      g.fillStyle = css(mix(P.sea, P.light, 0.5), 0.72); g.beginPath(); g.moveTo(v.l, 654); line(0); g.lineTo(v.r + 16, 654); g.closePath(); g.fill();
      g.strokeStyle = foam(0.95); g.lineWidth = 5; g.beginPath(); line(0); g.stroke(); g.strokeStyle = foam(0.4); g.lineWidth = 2.4; g.setLineDash([46, 28, 90, 40]); g.beginPath(); line(-11); g.stroke(); g.setLineDash([]);
    }
    // Two beams go round level, high above our eyes, and are drawn in perspective: one coming our way climbs overhead,
    // one going away sinks behind the headland towards the horizon. Light thins out with distance, so a beam has no end to see.
    const GLINT = sprite("M0 -100 Q5 -9 13 -13 Q9 -5 100 0 Q9 5 13 13 Q5 9 0 100 Q-5 9 -13 13 Q-9 5 -100 0 Q-9 -5 -13 -13 Q-5 -9 0 -100 Z", 1, 2), GLASS = sprite(E(0, 0, 13));
    const EYE = 1500, THIN = 950, SPREAD = 0.045, TURN = 0.28, LIT = [255, 226, 160];
    function beams(g, t, v, ours) {
      if (P.night < 0.15) return;
      const x = LIGHT.x, y = LAMP_Y, off = (x - v.ox) / EYE; g.save(); g.globalCompositeOperation = "lighter";
      for (const a of [t * TURN, t * TURN + Math.PI]) {
        const c = Math.cos(a), toUs = Math.sin(a); if (toUs > 0 !== ours) continue;
        const reach = toUs < 0 ? Math.min(3600, EYE / -toUs) : 3600, dx = (c + off * toUs) * reach, dy = -(HORIZON - y) * toUs / EYE * reach, long = Math.hypot(dx, dy) || 1, light = g.createLinearGradient(x, y, x + dx, y + dy);
        for (let i = 0; i <= 12; i++) { const u = (i / 12) ** 1.6 * reach, away = u * EYE / Math.max(1, EYE + u * toUs); light.addColorStop(u / reach, css(LIT, i === 12 ? 0 : P.night * (0.13 + 0.04 * toUs) * Math.exp(-away / THIN))); }
        g.fillStyle = light; for (const k of [1, 0.5]) { const w = reach * SPREAD * k, nx = -dy / long, ny = dx / long; g.beginPath(); g.moveTo(x + nx * 5, y + ny * 5); g.lineTo(x + dx + nx * w, y + dy + ny * w); g.lineTo(x + dx - nx * w, y + dy - ny * w); g.lineTo(x - nx * 5, y - ny * 5); g.closePath(); g.fill(); }
      }
      g.restore();
    }
    function lamp(g, t, v) {
      if (P.night < 0.15) return;
      const x = LIGHT.x, y = LAMP_Y, off = (x - v.ox) / EYE, flash = smooth(0.93, 1, Math.abs(Math.sin(t * TURN) - off * Math.cos(t * TURN)) / Math.hypot(1, off)); halo(g, x, y, 46, LAMP, 0.8 * P.night); if (flash <= 0) return;
      halo(g, x, y, 50 + 95 * flash, [255, 206, 130], 0.62 * P.night * flash); g.save(); g.translate(x, y); g.globalAlpha = P.night * flash; fill(g, GLASS, "#FFF9E6"); g.rotate(0.12); g.scale(0.3 + 0.5 * flash, 0.3 + 0.42 * flash); fill(g, GLINT, "#FFF3CE"); g.restore();
    }
    const BUOY = { body: sprite("M-9 2 L-5 -20 L5 -20 L9 2 Z"), band: sprite("M-7.4 -7 L-6 -14 L6 -14 L7.4 -7 Z"), lamp: sprite(E(0, -24, 4)) };
    // Everything on the water stays off the cliff.
    function water(g, t, v, orbX) {
      g.save(); g.beginPath(); for (const [x, y] of [[v.l, 420], [340, 420], [333, 512], [313, 534], [317, 560], [299, 592], [304, 618], [294, 652], [v.r, 652], [v.r, 800], [v.l, 800]]) g.lineTo(x, y); g.clip();
      glitter(g, t, v, orbX, HORIZON + 14, 9); ripples(g, t, v, [[532, 1.4, 0.022, 0.9], [556, 2, 0.018, 1], [582, 2.4, 0.015, 0.8], [608, 2.8, 0.013, 0.7]]);
      const span = v.r - v.l + 60, sail = (y, z, speed, at, a, b) => sailboat(g, v.l - 30 + (t * speed + span * at) % span, y, z, t + at * 9, a, b);
      sail(516, 0.55, 2.2, 0.62, "#FBFAF5", "#D9695F"); sail(540, 0.9, 3.6, 0.2, "#FBFAF5", "#4FA3A0"); sail(584, 1.5, 5.4, 0.53, "#F2C94C", "#FBFAF5");
      const y = 598 + 3 * Math.sin(t * 1.1); g.save(); g.translate(176, y); g.rotate(0.14 * Math.sin(t * 0.9)); fill(g, BUOY.body, dim("#D9695F")); fill(g, BUOY.band, dim("#FBFAF5")); const on = t % 2.6 < 0.5 ? 1 : 0.25; if (P.night > 0.05) halo(g, 0, -24, 22, [255, 110, 96], P.night * on); fill(g, BUOY.lamp, dim("#F2C94C", 0.1)); g.restore();
      surf(g, t, v); g.restore();
    }
    const THRIFT = [[-86, 66, -20], [-58, 92, -12], [-30, 74, -6], [2, 104, 6], [30, 80, 12], [60, 96, 20], [88, 62, 26]];
    function front(g, t, v) {
      if (v.half < 640) return; const bx = v.ox + v.half - 180, by = 914, r = rng(12); g.lineCap = "round"; g.strokeStyle = css(P.grass); g.lineWidth = 4;
      g.beginPath(); for (let i = 0; i < 22; i++) { const a = -120 + i * 11.6, h = 60 + r() * 70, w = (i - 11) * 3.2 + Math.sin(t * 0.8 + i * 0.4) * 5; g.moveTo(bx + a, by); g.quadraticCurveTo(bx + a + w * 0.2, by - h * 0.6, bx + a + w, by - h); } g.stroke();
      THRIFT.forEach(([a, h, lean], i) => { const x = bx + a + lean + Math.sin(t * 0.8 + i) * 4, y = by - h; g.strokeStyle = css(mix(P.grass, P.shadow, 0.16)); g.lineWidth = 3; g.beginPath(); g.moveTo(bx + a, by); g.quadraticCurveTo(bx + a, by - h * 0.6, x, y); g.stroke(); for (const [p, q, s, c] of [[-6, 2, 7, "#DD7F9E"], [6, 2, 7, "#DD7F9E"], [0, -4, 8.4, "#EFA0B8"]]) dot(g, x + p, y + q, s, s * 0.86, dim(c)); });
    }

    // ---------- the cat's straw hat, and a surfboard on the van ----------
    const HAT = { brim: sprite("M-22 -9 Q0 -18 22 -9 Q14 -3 0 -4 Q-14 -3 -22 -9 Z", 1, 2), top: sprite("M-11 -10 Q-11 -27 0 -27 Q11 -27 11 -10 Q0 -14 -11 -10 Z", 1, 2), band: sprite("M-11.4 -10 L-11 -15 Q0 -19 11 -15 L11.4 -10 Q0 -14 -11.4 -10 Z", 1, 1) };
    function hat(g) { g.save(); g.translate(1, -3); g.rotate(0.06); fill(g, HAT.brim, dim("#E3C27A")); fill(g, HAT.top, dim("#F0D594")); fill(g, HAT.band, dim("#D9695F")); g.restore(); }
    function rack(c) { c("M-70 -71 Q-20 -79 30 -72 Q34 -70 30 -68 Q-20 -64 -70 -69 Q-72 -70 -70 -71 Z", "#F2C94C"); c("M-68 -70.6 Q-20 -73.4 31 -70.6 L31 -69.4 Q-20 -71 -68 -69.4 Z", "#FBFAF5"); for (const a of [-46, 6]) c(R(a, -76, 3, 13, 1), "#5E6E78"); }

    // ---------- passers-by ----------
    const DOLPHIN = { body: sprite("M46 2 Q34 -14 8 -15 Q-22 -14 -44 2 Q-20 6 4 10 Q28 12 40 7 L54 6 Q54 2 46 2 Z", 1, 3), belly: sprite("M44 6 Q28 12 4 10 Q-14 8 -30 3 Q0 3 44 6 Z", 1, 2), fin: sprite("M4 -13 Q-4 -28 -14 -29 Q-9 -19 -13 -12 Z", 1, 2), flipper: sprite("M18 7 Q12 22 2 24 Q6 14 6 7 Z", 1, 2), tail: sprite("M-40 2 Q-54 -10 -62 -8 Q-56 1 -57 12 Q-48 10 -40 4 Z", 1, 2) };
    function dolphins() {
      const LINE = 606, POD = [[0, 0, 1.15], [0.55, -140, 1], [1.35, 16, 0.76]]; let x, dir, age;
      return passing("air", () => { dir = Math.random() < 0.5 ? 1 : -1; x = -dir * 260 - 60; age = 0; }, dt => { age += dt; x += dir * 52 * dt; return age > 9.4; }, g => {
        const back = dim("#6E93AD"), dark = dim("#557A96"), belly = dim("#E4EEF1");
        for (const [late, dx, z] of POD) {
          const u = age - late, leap = Math.floor(u / 2.6), q = (u - leap * 2.6) / 1.35; if (u < 0 || leap > 2) continue;
          const px = x + dx * dir + dir * 78 * (Math.min(q, 1.2) - 0.5), h = q <= 1.15 ? 74 * Math.sin(Math.PI * (q * 0.94 + 0.03)) * z : -99;
          for (const [at, sx] of [[0.04, px - dir * 74 * (Math.min(q, 1.2) - 0.04)], [1, px + dir * 78 * (1 - Math.min(q, 1))]]) { const s = (q - at) * 1.35; if (s > 0 && s < 0.7) { const a = 1 - s / 0.7; for (let i = 0; i < 7; i++) dot(g, sx + (i - 3) * (5 + 16 * s) * z, LINE - Math.max(0, (46 - Math.abs(i - 3) * 9) * z * (s * 3.4 - s * s * 6)), 3.6 * a * z, 3.6 * a * z, foam(0.9)); g.strokeStyle = foam(0.7 * a); g.lineWidth = 2.4; g.beginPath(); g.ellipse(sx, LINE + 2, (14 + 40 * s) * z, (3 + 6 * s) * z, 0, 0, TAU); g.stroke(); } }
          if (q > 1.15) continue;
          g.save(); g.beginPath(); g.rect(px - 120, 380, 240, LINE - 380); g.clip(); g.translate(px, LINE + 8 - h); g.scale(dir * z, z); g.rotate((q - 0.5) * 1.75);
          fill(g, DOLPHIN.tail, dark); fill(g, DOLPHIN.fin, dark); fill(g, DOLPHIN.body, back); fill(g, DOLPHIN.belly, belly); fill(g, DOLPHIN.flipper, dark); dot(g, 34, 0, 1.9, 1.9, "#2F3C45"); g.restore();
        }
      });
    }
    const CRAB = { body: sprite("M-21 -6 Q-20 -23 0 -23 Q20 -23 21 -6 Q12 2 0 2 Q-12 2 -21 -6 Z", 1, 2), claw: sprite("M0 0 Q-13 -3 -13 -14 Q-12 -24 -2 -26 L-3 -15 L4 -25 Q13 -21 11 -11 Q9 -2 0 0 Z", 1, 2) };
    // It scuttles in, notices the cat, waves its claws, thinks better of it and leaves.
    function crab(stage) {
      let x, act, time, ph, up; const stop = 14, edge = () => stage.view.ox - stage.view.half, plan = [["run", -150], ["wait", 1.4], ["run", stop], ["wave", 3.4], ["wait", 0.7], ["back"]];
      return passing("ground", () => { x = edge() - 40; act = time = ph = up = 0; }, dt => {
        const [kind, arg] = plan[act]; time += dt; const run = kind === "run" ? (x < -420 ? 170 : 88) : kind === "back" ? -132 : 0; x += run * dt; ph += Math.abs(run) * dt * 0.2; up = ease(up, kind === "wave" ? 1 : 0, 6, dt);
        if (kind === "run" ? x >= arg : arg != null && time > arg) { act++; time = 0; } return kind === "back" && x < edge() - 60;
      }, (g, t) => {
        const red = dim("#DD6A4E"), dark = dim("#B9503B"), run = plan[act][0] === "run" || plan[act][0] === "back", y = 762 + (run ? Math.abs(Math.sin(ph)) * -2.4 : 0); dot(g, x, 764, 30, 4.6, shadow(0.17)); g.translate(x, y); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = dark; g.lineWidth = 4.4;
        for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const s = run ? Math.sin(ph * 1.6 + i * 2.1 + sd) * 4 : 0, a = 13 + i * 3, b = 27 + i * 5 - i * i * 3; g.beginPath(); g.moveTo(sd * a, -7 + i * 2.6); g.lineTo(sd * (b - 2), -13 + i * 5 - Math.max(0, s)); g.lineTo(sd * (b + 5) + s, 1.5 - Math.max(0, s)); g.stroke(); }
        for (const sd of [-1, 1]) { const w = up * Math.sin(t * 7 + sd) * 0.34; g.save(); g.translate(sd * 20, -14); g.rotate(sd * (0.95 - up * 0.75) + w); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -10); g.stroke(); g.translate(0, -9); g.scale(sd * 0.92, 0.92); fill(g, CRAB.claw, red); g.restore(); }
        g.lineWidth = 3; g.beginPath(); for (const e of [-7, 7]) { g.moveTo(e, -20); g.lineTo(e * 1.1, -31); } g.stroke(); fill(g, CRAB.body, red); dot(g, 0, -4, 15, 4, dim("#F0A184")); const blink = t % 3.3 < 0.12, look = clamp((stage.place.cat.x - x) / 90, -1, 1); for (const e of [-7.7, 7.7]) { dot(g, e, -33, 4.6, blink ? 1 : 4.8, "#FBFAF5"); if (!blink) dot(g, e + look * 1.5, -33.4, 2.3, 2.7, "#2F3C45"); }
        g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.arc(0, -14, 5, 0.35, Math.PI - 0.35); g.stroke();
      });
    }

    return {
      van: VAN, cat: { x: 108, y: 731 }, kite: { x: 48, y: 704 }, water: { top: 508, bottom: 652 }, guests: { dolphins, crab }, hat, rack,
      // What the visitor from far away stops above: the pine behind the cottage.
      lure: () => ({ x: 462, foot: topY(462) + 3, top: topY(462) - 59 }),
      tall: v => [{ l: LIGHT.x - 44, r: LIGHT.x + 44, t: 226 }, { l: 200, r: 560, t: 560 }, { l: 400, r: 800, t: 385 }, { l: -310, r: -80, t: 556 }, { l: v.l, r: -400, t: 580 }],
      layers: [
        { name: "far", top: 420, bottom: 740, paint: paintFar }, { name: "middle", top: 220, bottom: 790, paint: paintMiddle }, { name: "near", top: 380, bottom: 912, paint: paintNear }
      ],
      after: { far(g, t, v) { beams(g, t, v, false); }, middle(g, t, v, orbX) { water(g, t, v, orbX); beams(g, t, v, true); lamp(g, t, v); } },
      camp(g, t) { lights(g, t, [546, 606], [poleX - 4, 604]); fire(g, t, 196, 732); },
      front
    };
  }
};
