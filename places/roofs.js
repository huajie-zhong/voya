// The city rooftops: the top deck of an old car park that somebody turned into a garden, with the whole town around it.
(window.Places = window.Places || {}).roofs = {
  season: "any",
  colors: {
    sky1: "- - #96CDE0 - #54549F", sky2: "- - #CDE7EC - #D08DA6", sky3: "- #FCE2CC #F3EFE0 #FBE3C0 #FABD8C",
    cityA: "#3E3D7E #DDCCDD #C6D8DF #DED3CD #A88FB9", cityB: "#353470 #C8B6D1 #ABC3D1 #CABCBF #8677AC", cityC: "#2C2B60 #AD9DC0 #8FAABF #AFA5B5 #6A629B", cityD: "#3A3263 #DBB8B6 #D5B7A8 #DFB99E #90709A",
    brick: "#4B447C #DAB0A5 #D69E82 #D99F7A #94779C", cope: "#706CA8 #F2DFD9 #F3E6D3 #F5E2C7 #C5B1C6",
    back: "#57548F #E7D1CB #E2CCB3 #E6C9A8 #AE97B4", near: "#65629C #F1DFD8 #ECDAC4 #F0D8BA #C2ABC1",
    leaf1: "#30506B - - - #4F6E74", leaf2: "#3B6072 - - - #62837F"
  },
  guests: {
    dawn: ["pigeons", "tabby", "birds", "plane"], day: ["kite", "pigeons", "tabby", "plane", "birds"], afternoon: ["kite", "tabby", "pigeons", "plane"],
    evening: ["tabby", "lanterns", "birds"], night: ["owl", "tabby", "lanterns"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, hex, mix, css, rng, shape, sprite, cut, pen, dry, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, fall } = Palette;
    const { WHITE, DEEP, beyond, fire, lights, smoke, ease, fill, dot, passing, gust, hands } = Props;
    const VAN = { x: 440, y: 716, z: 1.75 }, GROUND = 650, RAIL = 486, LEDGE = 632, DECK = 668;
    const toned = (h, n = 0.6) => mix(hex(h), P.shadow, n * P.night), tone = (h, n) => css(toned(h, n));
    const band = (v, a, b) => `M${v.l} ${a} L${v.r + 20} ${a} L${v.r + 20} ${b} L${v.l} ${b} Z`;

    // ---------- far: the town ----------
    // [x, width, height of its top, what is on top], back to front
    const TOWN = [
      { step: [11, 15], tops: 404, list: [[-880, 70, 420, "flat"], [-800, 54, 384, "step"], [-690, 80, 430, "dome"], [-600, 50, 382, "spire"], [-505, 70, 408, "flat"], [-392, 60, 392, "gable"], [-250, 64, 412, "aerial"], [-160, 52, 386, "step"], [-62, 74, 428, "slant"], [48, 56, 404, "flat"], [140, 58, 398, "spire"], [242, 80, 424, "flat"], [352, 54, 384, "step"], [452, 70, 416, "dome"], [548, 56, 388, "aerial"], [640, 60, 408, "gable"], [735, 64, 384, "flat"], [822, 74, 418, "slant"], [900, 56, 394, "step"]] },
      { step: [13, 18], tops: 432, list: [[-842, 74, 442, "aerial"], [-748, 60, 402, "gable"], [-642, 82, 450, "flat"], [-560, 58, 424, "slant"], [-448, 66, 372, "step"], [-328, 60, 338, "spire"], [-214, 78, 442, "flat"], [-112, 56, 430, "dome"], [0, 80, 454, "aerial"], [96, 50, 424, "gable"], [196, 74, 410, "flat"], [300, 60, 372, "slant"], [402, 84, 440, "aerial"], [502, 58, 364, "step"], [592, 78, 432, "flat"], [692, 62, 392, "dome"], [782, 80, 440, "step"], [872, 64, 404, "aerial"]] },
      { step: [15, 20], tops: 462, list: [[-902, 90, 470, "flat"], [-784, 84, 456, "step"], [-402, 72, 462, "aerial"], [-292, 60, 470, "gable"], [-166, 62, 420, "clock"], [-66, 90, 482, "flat"], [58, 78, 466, "dome"], [150, 58, 478, "flat"], [264, 86, 460, "aerial"], [382, 64, 472, "gable"], [498, 92, 466, "flat"], [722, 88, 470, "aerial"], [834, 72, 450, "step"]] }
    ];
    const lean = x => 5 * Math.sin(x * 1.7), BEACON = { x: -328 + lean(-328), y: 235 }, CLOCK = { x: -166 + lean(-166) * 0.9, y: 448 };
    const cityCol = (layer, x) => layer === 2 ? (Math.abs(Math.round(x / 7)) % 2 ? P.cityD : P.cityC) : layer ? P.cityB : P.cityA;
    const covered = (c, layer, k) => [...TOWN[layer].list.slice(k + 1), ...TOWN.slice(layer + 1).flatMap(q => q.list)].some(([x, w, top]) => Math.abs(c.x - x) < w / 2 + 12 && c.y + c.h > top - w * 0.75);
    // Every window has its moment: it comes on around the time P.night reaches `on`, and some people go to bed after eleven.
    const panes = new Map();
    function windowsOf([x, w, top, kind], layer, k = -1) {
      const key = `${layer}|${x}|${w}|${top}`; if (panes.has(key)) return panes.get(key);
      const r = rng(Math.round(x * 7 + top)), [sx, sy] = TOWN[layer].step, n = Math.floor((w - 8) / sx), list = [];
      for (let y = top + (kind === "clock" ? 52 : 13); y < 600; y += sy) for (let i = 0; i < n; i++) {
        const c = { x: x + (i - (n - 1) / 2) * sx + lean(x) * (GROUND - y) / (GROUND - top), y, w: sx * 0.46, h: sy * 0.5, on: 0.03 + r() * 1.5, bed: r(), hue: r(), layer, from: x, live: r() < 0.16 }, gap = r() < 0.07;
        c.live = c.live && layer > 0 && k >= 0 && c.y + c.h < RAIL - 2 && !covered(c, layer, k); if (!gap) list.push(c);
      }
      panes.set(key, list); return list;
    }
    const LIVE = [1, 2].flatMap(layer => TOWN[layer].list.flatMap((T, k) => windowsOf(T, layer, k).filter(c => c.live)));
    const bedtime = () => { const h = Sun.hour(Sun.now()); return 0.62 * smooth(22.8, 26, h < 12 ? h + 24 : h); };
    const lit = (c, asleep) => smooth(c.on, c.on + 0.09, P.night) * smooth(asleep - 0.05, asleep + 0.02, c.bed + (asleep ? 0 : 1));
    const glassOff = col => mix(mix(col, P.light, 0.34), mix(col, P.shadow, 0.34), P.night);
    const WARM = ["#FFD58A", "#FFE6B4", "#F9BC74"].map(hex), warm = c => c.hue < 0.6 ? 0 : c.hue < 0.85 ? 1 : 2, HAZE = [0.42, 0.2, 0.06];
    const pane = c => `M${(c.x - c.w / 2).toFixed(1)} ${c.y} h${c.w.toFixed(1)} v${c.h.toFixed(1)} h${(-c.w).toFixed(1)} Z`;
    function tower(g, [x, w, top, kind], layer) {
      const near = [0, 0.22, 0.4][layer], col = cityCol(layer, x), q = lean(x), a = w / 2, body = css(col), c = (d, f) => cut(g, d, f, x + q, top);
      const accent = hue => css(mix(col, hex(hue), near * (1 - 0.72 * P.night))), rod = (u, len) => pen(g, `M${u} 0 V${-len}`, body, 2.6, x + q, top);
      if (kind === "step") { c(R(-a * 0.7, -26, w * 0.7, 30), body); c(R(-a * 0.42, -46, w * 0.42, 24), body); rod(0, 62); }
      if (kind === "dome") { c(`M${-a * 0.8} 2 C${-a * 0.8} ${-a * 1.2} ${a * 0.8} ${-a * 1.2} ${a * 0.8} 2 Z`, accent("#4FA3A0")); c(R(-3, -a * 0.94 - 9, 6, 12, 2), accent("#4FA3A0")); }
      if (kind === "spire") { c(R(-a * 0.72, -20, w * 0.72, 24), body); c(R(-a * 0.44, -38, w * 0.44, 22), body); c(`M${-a * 0.2} -36 L0 -102 L${a * 0.2} -36 Z`, accent("#E8B75A")); }
      if (kind === "slant") c(`M${-a} 4 L${-a} ${-w * 0.42} L${a} 4 Z`, body);
      if (kind === "gable" || kind === "clock") c(`M${-a - 4} 2 L0 ${-w * 0.62} L${a + 4} 2 Z`, accent("#D9695F"));
      if (kind === "aerial") { rod(-a * 0.4, 34); rod(a * 0.1, 22); pen(g, `M${-a * 0.4 - 6} -26 H${-a * 0.4 + 6} M${-a * 0.4 - 4} -19 H${-a * 0.4 + 4}`, body, 2, x + q, top); }
      cut(g, `M${x - a} ${GROUND} L${x - a + q} ${top} L${x + a + q} ${top} L${x + a} ${GROUND} Z`, body);
      if (kind === "flat" || kind === "aerial") c(R(-a - 3, -4, w + 6, 8, 1), css(mix(col, P.light, 0.24)));
      if (P.snowy && kind !== "spire" && kind !== "slant") c(kind === "gable" || kind === "clock" ? `M${-a * 0.72} ${-w * 0.17} L0 ${-w * 0.65} L${a * 0.72} ${-w * 0.17} Q${a * 0.3} ${-w * 0.24} 0 ${-w * 0.2} Q${-a * 0.3} ${-w * 0.26} ${-a * 0.72} ${-w * 0.17} Z` : kind === "dome" ? `M${-a * 0.6} ${-a * 0.62} Q0 ${-a * 1.24} ${a * 0.6} ${-a * 0.62} Q0 ${-a * 0.7} ${-a * 0.6} ${-a * 0.62} Z` : kind === "step" ? `${R(-a - 1, -4, a * 0.34, 5, 2)} ${R(a * 0.68, -4, a * 0.34, 5, 2)} ${R(-a * 0.44, -49, w * 0.44, 5, 2)}` : R(-a - 4, -8, w + 8, 7, 3), css(P.cap));
      sides((sd, k) => cut(g, `M${x + sd * a} ${GROUND} L${x + sd * a + q} ${top} L${x + sd * a * 0.46 + q} ${top} L${x + sd * a * 0.46} ${GROUND} Z`, shadow((layer ? 0.15 : 0.08) * k)));
    }
    function paintFar(g, v) {
      const asleep = bedtime();
      TOWN.forEach(({ tops, list }, layer) => {
        const more = beyond(v, 975 + layer * 12, 118).map((x, i) => [Math.round(x), 60 + i * 13 % 26, tops + (i * 37) % 34, ["flat", "gable", "aerial", "step"][(i + layer) % 4]]);
        [...more, ...list].forEach((T, i) => {
          tower(g, T, layer); const off = glassOff(cityCol(layer, T[0])), groups = {};
          for (const c of windowsOf(T, layer, i - more.length)) if (!c.live) { const on = Math.round(lit(c, asleep) * 4); (groups[on ? `${warm(c)} ${on}` : "0 0"] ??= []).push(pane(c)); }
          for (const key in groups) { const [k, on] = key.split(" ").map(Number); cut(g, groups[key].join(" "), css(mix(off, mix(WARM[k], cityCol(layer, T[0]), HAZE[layer]), on / 4))); }
        });
      });
      cut(g, E(CLOCK.x, CLOCK.y, 21), css(mix(P.cityC, P.shadow, 0.22))); cut(g, E(CLOCK.x, CLOCK.y, 17.5), css(mix(hex("#FBFAF5"), hex("#FFE3A6"), P.night)));
      const steel = css(mix(P.cityC, P.shadow, 0.3)), pale = css(mix(P.cityC, P.shadow, 0.12));
      for (let x = Math.floor(v.l / 156) * 156 + 40; x < v.r + 40; x += 156) { cut(g, `M${x - 7} ${GROUND} L${x - 5} ${RAIL + 10} L${x + 5} ${RAIL + 10} L${x + 7} ${GROUND} Z`, steel); pen(g, `M${x} ${RAIL + 46} Q${x + 6} ${RAIL + 18} ${x + 40} ${RAIL + 15} M${x} ${RAIL + 46} Q${x - 6} ${RAIL + 18} ${x - 40} ${RAIL + 15}`, steel, 3.4); }
      cut(g, band(v, RAIL + 2, RAIL + 15), steel); cut(g, band(v, RAIL, RAIL + 4), pale); for (let x = Math.round(v.l); x < v.r; x += 26) cut(g, R(x, RAIL + 6, 13, 5, 1), pale);
    }

    // ---------- middle: the roofs next door, and our own ledge ----------
    const glassAt = on => css(mix(toned("#A9D8E8", 0.62), WARM[0], smooth(on, on + 0.09, P.night) * (1 - smooth(on * 0.7 + 0.3, on * 0.7 + 0.36, bedtime()))));
    function sash(g, x, y, w, h, on) {
      cut(g, R(x - w / 2 - 2.4, y - 2.4, w + 4.8, h + 4.8, 1), tone("#FBFAF5")); cut(g, R(x - w / 2, y, w, h, 1), glassAt(on)); pen(g, `M${x} ${y} V${y + h} M${x - w / 2} ${y + h * 0.46} H${x + w / 2}`, tone("#FBFAF5"), 1.8);
    }
    // A flat roof with a lip, and its wall going down behind our ledge.
    function block(g, l, r, top, col, wins = []) {
      const e = (r - l) * 0.2; cut(g, `M${l} 700 L${l + 1} ${top} L${r - 1} ${top} L${r} 700 Z`, tone(col)); sides((sd, q) => cut(g, sd > 0 ? `M${r} 700 L${r - 1} ${top} L${r - e} ${top} L${r - e} 700 Z` : `M${l} 700 L${l + 1} ${top} L${l + e} ${top} L${l + e} 700 Z`, shadow(0.15 * q)));
      for (const [x, y, on] of wins) sash(g, x, y, 17, 23, on);
      cut(g, R(l - 5, top - 7, r - l + 10, 12, 2), css(mix(toned(col), P.light, 0.36))); cut(g, `M${l} ${top + 5} L${r} ${top + 5} L${r} ${top + 10} L${l} ${top + 10} Z`, shadow(0.16)); if (P.snowy) cut(g, R(l - 6, top - 12, r - l + 12, 9, 4), css(P.cap));
    }
    function stack(g, x, y, w, h, col) {
      const c = (d, f) => cut(g, d, f, x, y); c(R(-w / 2, -h, w, h + 6, 1), tone(col)); sides((sd, q) => c(R(sd > 0 ? w * 0.12 : -w / 2, -h, w * 0.38, h + 6), shadow(0.18 * q)));
      c(R(-w / 2 - 3, -h - 5, w + 6, 7, 1), tone("#8A6E62")); for (const u of w > 24 ? [-0.24, 0.24] : [0]) c(`M${u * w - 4} ${-h - 4} L${u * w - 3} ${-h - 15} L${u * w + 3} ${-h - 15} L${u * w + 4} ${-h - 4} Z`, tone("#C8846A")); if (P.snowy) c(R(-w / 2 - 4, -h - 9, w + 8, 6, 3), css(P.cap));
    }
    // Overlapping rows of tiles on a pitched roof.
    function pitched(g, l, r, ridge, eave, col) {
      const w = r - l, d = `M${l - 8} ${eave} L${l + w * 0.16} ${ridge} L${r - w * 0.16} ${ridge} L${r + 8} ${eave} Z`; cut(g, d, tone(col)); g.save(); g.clip(shape(d));
      for (let y = ridge + 13, i = 0; y < eave; y += 13, i++) { let s = `M${l - 20} ${y}`; for (let x = l - 20 - i % 2 * 9; x < r + 20; x += 18) s += ` Q${x + 9} ${y + 7} ${x + 18} ${y}`; pen(g, s, shadow(0.17), 2.2); }
      sides((sd, q) => cut(g, sd > 0 ? `M${r + 20} ${eave} L${r - w * 0.1} ${ridge - 4} L${r - w * 0.34} ${ridge - 4} L${r - w * 0.26} ${eave + 2} Z` : `M${l - 20} ${eave} L${l + w * 0.1} ${ridge - 4} L${l + w * 0.34} ${ridge - 4} L${l + w * 0.26} ${eave + 2} Z`, shadow(0.15 * q))); g.restore();
      cut(g, R(l + w * 0.15, ridge - 4, w * 0.7, 7, 3), css(mix(toned(col), P.light, 0.26))); if (P.snowy) cut(g, `M${l + w * 0.06} ${ridge + 16} L${l + w * 0.15} ${ridge - 8} L${r - w * 0.15} ${ridge - 8} L${r - w * 0.06} ${ridge + 16} Q${r - w * 0.2} ${ridge + 9} ${r - w * 0.32} ${ridge + 17} Q${l + w * 0.5} ${ridge + 7} ${l + w * 0.34} ${ridge + 18} Q${l + w * 0.2} ${ridge + 8} ${l + w * 0.06} ${ridge + 16} Z`, css(P.cap));
    }
    function waterTower(g, x, y) {
      const c = (d, f) => cut(g, d, f, x, y), leg = tone("#6F5B52");
      for (const [a, b] of [[-34, -27], [34, 27], [-12, -9], [12, 9]]) pen(g, `M${a} 0 L${b} -58`, leg, 5, x, y); pen(g, "M-32 -8 L27 -52 M32 -8 L-27 -52", leg, 2.6, x, y); c(R(-40, -62, 80, 7, 2), leg);
      c("M-34 -60 L-35 -124 L35 -124 L34 -60 Z", tone("#B98560")); for (const a of [-24, -13, -2, 9, 20]) pen(g, `M${a} -122 V-62`, shadow(0.16), 1.8, x, y); for (const h of [-74, -92, -110]) c(`M-35.4 ${h} Q0 ${h + 7} 35.4 ${h} L35.4 ${h + 4} Q0 ${h + 11} -35.4 ${h + 4} Z`, tone("#7E6256"));
      sides((sd, q) => c(`M${sd * 34} -60 L${sd * 35} -124 L${sd * 13} -124 L${sd * 13} -60 Z`, shadow(0.2 * q))); c("M-43 -122 Q-20 -140 0 -160 Q20 -140 43 -122 Q0 -112 -43 -122 Z", tone("#8A6457")); sides((sd, q) => c(`M${sd * 43} -122 Q${sd * 20} -140 0 -160 Q${sd * 8} -138 ${sd * 12} -117 Q${sd * 28} -118 ${sd * 43} -122 Z`, shadow(0.18 * q))); c(E(0, -161, 3.6), leg);
      pen(g, `M-20 0 V-122 M-28 0 V-122${[14, 28, 42, 56, 70, 84, 98, 112].map(h => ` M-28 ${-h} H-20`).join("")}`, tone("#5B4C48"), 1.8, x, y); if (P.snowy) c("M-41 -123 Q-20 -142 0 -164 Q20 -142 41 -123 Q26 -130 14 -124 Q0 -132 -14 -124 Q-28 -131 -41 -123 Z", css(P.cap));
    }
    const NEON = { x: 628, y: 530, z: 1.06 }, VENT = { x: -96, y: 562 };
    function paintMiddle(g, v) {
      const iron = tone("#5E6E78"), cream = tone("#F4ECDB");
      for (const x of beyond(v, 1010, 230)) block(g, x - 112, x + 112, 556 - Math.abs(x) % 5 * 8, Math.abs(x) % 2 ? "#C9A08C" : "#8FA7A8", [[x - 60, 582, 0.3], [x + 10, 582, 0.6], [x + 66, 582, 0.4]]);
      block(g, -900, -652, 536, "#A9B4AE", [[-860, 560, 0.4], [-814, 560, 0.7], [-768, 560, 0.2]]); stack(g, -850, 530, 34, 30, "#B9725F"); pen(g, "M-760 530 V486 M-774 494 H-746 M-770 502 H-750", iron, 2.6);
      block(g, -152, 26, 588, "#D8C3A2", [[-120, 604, 0.35], [-70, 604, 0.55]]); block(g, 20, 156, 600, "#9FB3B4"); cut(g, "M34 594 L44 578 L92 578 L102 594 Z", tone("#7F9494")); cut(g, "M44 591 L50 581 L66 581 L66 591 Z M70 591 L70 581 L86 581 L92 591 Z", glassAt(0.4));
      cut(g, `M${VENT.x - 12} 584 L${VENT.x - 10} ${VENT.y + 8} L${VENT.x + 10} ${VENT.y + 8} L${VENT.x + 12} 584 Z`, tone("#9AA6AC")); cut(g, `M${VENT.x - 17} ${VENT.y + 10} Q${VENT.x} ${VENT.y - 9} ${VENT.x + 17} ${VENT.y + 10} Z`, tone("#7E8C94"));
      block(g, -654, -424, 556, "#C98D74", [[-610, 580, 0.25], [-470, 580, 0.5]]); waterTower(g, -522, 552); stack(g, -444, 550, 18, 22, "#A8685A");
      block(g, -424, -150, 566, "#EAD9BC", [[-380, 582, 0.15], [-330, 582, 0.6], [-240, 582, 0.42], [-192, 582, 0.75]]); stack(g, -368, 520, 28, 26, "#B9725F"); stack(g, -208, 528, 18, 22, "#B9725F"); pitched(g, -424, -150, 510, 568, "#C96F5C");
      for (const [x, on] of [[-322, 0.3], [-262, 0.8]]) { cut(g, `M${x - 15} 550 L${x - 11} 524 L${x + 15} 524 L${x + 19} 550 Z`, iron); cut(g, `M${x - 10} 546 L${x - 7} 528 L${x + 11} 528 L${x + 14} 546 Z`, glassAt(on)); }
      block(g, 150, 338, 562, "#E3C3B4", [[196, 584, 0.2], [246, 584, 0.65], [296, 584, 0.45]]); stack(g, 184, 520, 20, 24, "#B9725F"); stack(g, 296, 518, 28, 30, "#A8685A"); pitched(g, 150, 338, 506, 564, "#4F8F92");
      cut(g, "M220 556 L220 530 L244 514 L268 530 L268 556 Z", cream); cut(g, "M214 533 L244 511 L274 533 L270 538 L244 519 L218 538 Z", tone("#3F787C")); sash(g, 244, 532, 16, 20, 0.12);
      block(g, 330, 566, 548, "#B7A7B4", [[372, 566, 0.5], [520, 566, 0.3]]); block(g, 556, 716, 536, "#C98D74", [[590, 556, 0.3], [640, 556, 0.55]]);
      pen(g, `M${NEON.x - 34} 532 V446 M${NEON.x + 36} 532 V446 M${NEON.x - 42} 462 H${NEON.x + 48} M${NEON.x - 42} 506 H${NEON.x + 48} M${NEON.x + 36} 506 L${NEON.x + 58} 532`, iron, 3.4);
      block(g, 706, 912, 512, "#8FA7A8", [[748, 536, 0.35], [800, 536, 0.18], [852, 536, 0.6]]); stack(g, 752, 506, 34, 26, "#B9725F"); pen(g, "M822 506 V484", iron, 3); cut(g, "M806 470 Q810 492 834 490 Q826 474 806 470 Z", cream); pen(g, "M820 480 L810 466", iron, 2);

      cut(g, band(v, LEDGE + 2, DECK + 8), css(P.brick)); const r = rng(41); for (let i = 0; i < 46; i++) { const x = Math.round(lerp(v.l, v.r, r())), y = LEDGE + 8 + (i % 3) * 9; cut(g, R(x, y, 17 + r() * 8, 6, 1), css(i % 2 ? P.shadow : P.light, i % 2 ? 0.1 : 0.16)); }
      cut(g, band(v, LEDGE + 5, LEDGE + 10), shadow(0.2)); cut(g, band(v, LEDGE - 6, LEDGE + 6), css(P.cope)); cut(g, band(v, LEDGE + 2, LEDGE + 6), css(mix(P.cope, P.brick, 0.4))); if (P.snowy) cut(g, band(v, LEDGE - 9, LEDGE - 1), css(P.cap)); for (let x = Math.ceil(v.l / 120) * 120 + 30; x < v.r; x += 120) pen(g, `M${x} ${LEDGE - 5} V${LEDGE + 5}`, shadow(0.2), 1.8);
    }

    // ---------- near: the garden on the deck ----------
    const leaf = i => css(mix(i % 2 ? P.leaf1 : P.leaf2, P.light, 0.1));
    function bed(g, l, r, y, h) {
      fall(g, (l + r) / 2, y + 2, (r - l) * 0.5, 14); cut(g, R(l + 4, y - h - 4, r - l - 8, 12, 4), css(mix(P.trunk, P.shadow, 0.16))); cut(g, R(l, y - h, r - l, h, 2), css(P.wood)); pen(g, `M${l + 3} ${y - h / 2} H${r - 3}`, shadow(0.24), 2); for (const x of [l + 5, r - 5]) cut(g, R(x - 4, y - h - 3, 8, h + 5, 1), css(mix(P.wood, P.shadow, 0.2)));
      sides((sd, q) => cut(g, R(sd > 0 ? r - (r - l) * 0.3 : l, y - h, (r - l) * 0.3, h), shadow(0.12 * q)));
    }
    function lettuce(g, x, y, z, col) { const c = (d, f) => cut(g, d, f, x, y, z); c("M-13 2 Q-20 -8 -11 -11 Q-9 -19 0 -17 Q9 -20 12 -11 Q20 -7 13 2 Z", col); c("M-6 1 Q-9 -8 0 -11 Q9 -8 6 1 Z", css(P.light, 0.24)); pen(g, "M0 0 V-10 M-3 -1 L-10 -7 M3 -1 L10 -7", css(P.light, 0.3), 1.5, x, y, z); }
    function tomatoes(g, x, y) {
      pen(g, "M0 2 V-54", css(P.wood), 3, x, y); for (const [a, b, r, i] of [[-8, -12, 11, 0], [9, -20, 11, 1], [-7, -32, 10, 1], [6, -42, 9, 0]]) cut(g, E(a, b, r, r * 0.8), leaf(i), x, y);
      for (const [a, b] of [[-13, -8], [13, -14], [-2, -24], [-12, -28], [9, -36]]) { cut(g, E(a, b, 4.6), dim("#D9493F", 0.45), x, y); cut(g, E(a - 1.4, b - 1.6, 1.3), css(WHITE, 0.45 - 0.3 * P.night), x, y); }
    }
    function greenhouse(g, x, y) {
      const c = (d, f) => cut(g, d, f, x, y), frame = tone("#F4ECDB", 0.45); fall(g, x, y + 2, 104, 26); if (P.night > 0.05) halo(g, x, y - 62, 104, LAMP, 0.4 * P.night);
      c("M-92 0 L-92 -84 L0 -138 L92 -84 L92 0 Z", css(mix(toned("#CDE9E6", 0.5), LAMP, 0.22 * P.night), 0.72)); c(R(-86, -40, 172, 7, 1), css(P.wood));
      for (const [a, i] of [[-66, 0], [-36, 1], [34, 0], [64, 1]]) { c(`M${a - 10} -40 L${a - 8} -55 L${a + 8} -55 L${a + 10} -40 Z`, tone("#C8846A", 0.45)); c(E(a, -66, 14, 13), leaf(i)); c(E(a + (i ? 7 : -7), -75, 8), leaf(i + 1)); } for (const [a, b] of [[-70, -70], [-40, -74], [30, -70], [68, -76]]) c(E(a, b, 3.2), dim(b % 4 ? "#F2C94C" : "#E98AA8"));
      for (const [a, s] of [[-58, 1], [56, 1.15]]) { c(`M${a - 15} 0 Q${a - 26} ${-22 * s} ${a - 5} ${-31 * s} Q${a + 20} ${-26 * s} ${a + 15} 0 Z`, leaf(1)); c(`M${a - 3} 0 Q${a - 6} ${-18 * s} ${a + 3} ${-24 * s} Q${a + 12} ${-14 * s} ${a + 7} 0 Z`, leaf(0)); }
      for (const a of [-46, 40]) c(`M${a} -8 L${a + 26} -82 L${a + 36} -82 L${a + 10} -8 Z`, css(WHITE, 0.26 * (1 - 0.75 * P.night)));
      sides((sd, q) => c(`M${sd * 92} 0 L${sd * 92} -84 L${sd * 46} -111 L${sd * 46} 0 Z`, shadow(0.1 * q))); pen(g, "M-92 0 V-84 L0 -138 L92 -84 V0 Z M-92 -84 H92 M-46 0 V-111 M46 0 V-111 M0 -138 V-84", frame, 5, x, y); c(R(-19, -76, 38, 77, 2), css(mix(toned("#DDF0EC", 0.45), LAMP, 0.2 * P.night))); pen(g, "M-19 0 V-76 H19 V0 M-19 -40 H19", frame, 4.4, x, y); c(E(12, -34, 2.6), tone("#5E6E78"));
      if (P.snowy) c("M-98 -84 L0 -143 L98 -84 Q84 -86 74 -95 Q48 -104 32 -117 Q14 -122 0 -130 Q-16 -120 -34 -116 Q-52 -102 -72 -96 Q-84 -86 -98 -84 Z", css(P.cap));
    }
    function chair(g, x, y, sd, col) {
      const p = (d, f, w) => pen(g, d, f, w, x, y); fall(g, x, y + 2, 28, 10); p(`M${-sd * 20} 0 L${sd * 14} -34 M${sd * 18} 0 L${-sd * 22} -62`, tone("#C49A6C", 0.45), 4.4); cut(g, `M${-sd * 25} -62 L${-sd * 15} -63 Q${-sd * 7} -30 ${sd * 17} -27 L${sd * 15} -19 Q${-sd * 15} -21 ${-sd * 25} -62 Z`, tone(col, 0.45), x, y);
      cut(g, `M${-sd * 22} -48 L${-sd * 11} -50 L${-sd * 8} -42 L${-sd * 19} -39 Z M${-sd * 6} -31 L${sd * 1} -29 L${-sd * 3} -21 L${-sd * 11} -25 Z`, tone("#FBFAF5", 0.45), x, y);
    }
    const POSTS = [-548, -300], LINE_Y = 590, POLE_X = 664;
    function pergola(g) {
      const wood = css(P.wood), dark = css(mix(P.wood, P.shadow, 0.22)); for (const x of [POLE_X, 838]) { fall(g, x, 730, 16, 18); cut(g, R(x - 6, 588, 12, 142, 1), wood); sides((sd, q) => cut(g, R(sd > 0 ? x : x - 6, 588, 6, 142), shadow(0.2 * q))); pen(g, `M${x} 622 L${x + (x > 700 ? -28 : 28)} 594`, dark, 5); }
      for (let x = POLE_X - 14; x < 858; x += 27) cut(g, R(x, 573, 8, 13, 1), dark); cut(g, R(POLE_X - 26, 582, 226, 11, 2), wood); if (P.snowy) cut(g, R(POLE_X - 26, 568, 226, 8, 4), css(P.cap));
      const r = rng(64); for (let i = 0; i < 30; i++) { const late = Math.max(0, i - 21); cut(g, E(0, 0, 8 + r() * 5, 6.4 + r() * 3), leaf(i), Math.round(POLE_X + 10 + i * 6.2 - late * 2), Math.round(578 + r() * 14 + late * 6.4)); }
      for (let i = 0; i < 13; i++) cut(g, `${E(0, 0, 4.4)} ${E(5, 3, 3.8)} ${E(-3, 5, 3.6)}`, dim(i % 3 ? "#E07FA0" : "#F2A9BE"), POLE_X + 18 + i * 13, 588 + (i * 7) % 15);
    }
    function paintNear(g, v) {
      cut(g, band(v, DECK, DEEP), css(P.back)); cut(g, band(v, DECK - 1, DECK + 5), shadow(0.15)); const r = rng(29); for (let i = 0; i < 4; i++) dry(g, -700 + i * 440 + r() * 60, 700 + r() * 26, 190 + r() * 140, 12, 0.005, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.17 : 0.045), 720 + i);
      cut(g, band(v, 754, DEEP), css(P.near)); cut(g, band(v, 751, 757), css(mix(P.back, P.shadow, 0.13)));
      // Parking bays, seen from a little above, so the lines spread towards us; worn away where the clock is written.
      const paint = css(mix(P.near, P.light, 0.75), 0.85); for (let i = -7; i <= 7; i++) { const x = i * 148 + 60, X = y => x * (1 + (y - 690) * 0.0016), d = (a, b) => `M${X(a) - 4} ${a} L${X(a) + 4} ${a} L${X(b) + 6} ${b} L${X(b) - 5} ${b} Z`; cut(g, v.half >= 640 && X(806) < v.ox - v.half + 330 ? d(694, 742) : `${d(694, 728)} ${d(736, 806)} ${d(815, 868)} ${d(880, 930)}`, paint); }
      const q = rng(97); for (let i = 0; i < 5; i++) dry(g, lerp(v.l, v.r, q()), 784 + i * 25, 200 + q() * 220, 13 + q() * 8, 0, i % 2 ? css(P.light, 0.2) : shadow(0.035), 740 + i); pen(g, "M-452 846 L-438 858 L-446 872 L-428 888 M560 806 L578 816 L572 832", shadow(0.12), 2);
      if (v.l < -590) greenhouse(g, -690, 726);
      for (const x of POSTS) { fall(g, x, 730, 14, 18); cut(g, R(x - 4.5, 574, 9, 156, 2), css(P.wood)); cut(g, R(x - 17, 584, 34, 7, 2), css(P.wood)); sides((sd, k) => cut(g, R(sd > 0 ? x : x - 4.5, 574, 4.5, 156), shadow(0.2 * k))); if (P.snowy) cut(g, R(x - 17, 579, 34, 6, 3), css(P.cap)); }
      cut(g, "M-460 710 Q-452 694 -438 700 Q-428 690 -416 700 Q-402 696 -398 710 Z", tone("#6FB7C2", 0.45)); cut(g, "M-456 731 L-462 706 L-396 706 L-402 731 Z", tone("#C49A6C", 0.45)); pen(g, "M-460 714 H-398 M-458 723 H-400", shadow(0.2), 2);
      bed(g, -254, -96, 736, 30); for (const [x, i] of [[-238, 1], [-216, 0]]) lettuce(g, x, 706, 0.9, leaf(i)); tomatoes(g, -186, 706);
      const can = tone("#4FA3A0", 0.45); fall(g, -66, 742, 18, 8); cut(g, "M-80 742 L-78 718 L-54 718 L-52 742 Z M-55 736 L-34 716 L-31 720 L-54 742 Z M-38 718 L-32 710 L-26 718 L-32 724 Z", can); pen(g, "M-76 719 Q-66 702 -56 719 M-79 724 Q-92 728 -80 738", can, 3.4);
      chair(g, 28, 734, 1, "#E8B75A");
      pergola(g); bed(g, 694, 822, 734, 30); for (const [x, z, i] of [[712, 1, 0], [736, 0.86, 1]]) lettuce(g, x, 704, z, leaf(i)); tomatoes(g, 768, 704); lettuce(g, 802, 704, 0.95, tone("#9A6C94", 0.45)); for (const [a, b, s, i] of [[-9, -10, 11, 0], [9, -12, 11, 1], [0, -22, 12, 0]]) cut(g, E(a, b, s), leaf(i), -574, 716); for (const [a, b] of [[-10, -14], [8, -18], [0, -27], [13, -8]]) cut(g, E(a, b, 3.2), dim("#F4ECDB"), -574, 716); fall(g, -574, 739, 14, 7); cut(g, "M-585 738 L-591 716 L-557 716 L-563 738 Z", tone("#C8846A", 0.45));
    }

    // ---------- what moves ----------
    // A few people in town come home, go out or change rooms while you watch.
    function townLife(g, t) {
      const asleep = bedtime(), home = (at, i) => rng(at * 131 + i * 97)() > 0.4 ? 1 : 0;
      LIVE.forEach((c, i) => {
        const every = 11 + c.hue * 16, n = (t + c.bed * 40) / every, at = Math.floor(n), on = lit(c, asleep * 0.8) * lerp(home(at, i), home(at + 1, i), smooth(0, 0.7, (n - at) * every)), col = cityCol(c.layer, c.from);
        g.fillStyle = css(mix(glassOff(col), mix(WARM[warm(c)], col, HAZE[c.layer]), on)); g.fillRect(c.x - c.w / 2, c.y, c.w, c.h);
      });
      const a = Math.pow(0.5 + 0.5 * Math.sin(t * 1.25), 3); if (P.night > 0.05) halo(g, BEACON.x, BEACON.y, 24, [255, 96, 84], P.night * a); dot(g, BEACON.x, BEACON.y, 3.4, 3.4, css(mix(mix(P.cityB, hex("#D9493F"), 0.7), [255, 120, 104], a * Math.min(1, P.night * 2))));
      hands(g, CLOCK.x, CLOCK.y, 13);
    }
    const CAR = { body: sprite(R(-39, -31, 78, 27, 6), 1, 2), roof: sprite("M-36 -30 Q-34 -35 -28 -35 L28 -35 Q34 -35 36 -30 Z", 1, 2), stripe: sprite(R(-39, -12, 78, 5), 1, 2), wins: sprite([-29, -11, 7, 25].map(x => R(x - 6.5, -26, 13, 10, 2)).join(" "), 1, 1), under: sprite(R(-34, -5, 68, 4, 1), 1, 1) };
    // The city train runs right across, from one edge of the window to the other, then comes back after a quiet while.
    function train(g, t, v) {
      const cars = 4, gap = 82, off = 50, span = v.r - v.l + cars * gap + off * 2, speed = 118, turn = span / speed + 16, k = t + 7, n = Math.floor(k / turn), q = (k - n * turn) * speed; if (q > span) return;
      const dir = n % 2 ? -1 : 1, head = dir > 0 ? v.l - off + q : v.r + off - q;
      for (let i = 0; i < cars; i++) {
        const x = head - dir * i * gap; if (x < v.l - off || x > v.r + off) continue; g.save(); g.translate(x, RAIL); if (i < cars - 1) { g.fillStyle = tone("#4A5560"); g.fillRect(-dir * 41 - 4, -13, 8, 5); }
        fill(g, CAR.under, tone("#4A5560")); for (const w of [-25, -15, 15, 25]) dot(g, w, -2.6, 3.4, 3.4, tone("#3B4A55")); fill(g, CAR.roof, tone("#8C99A0")); fill(g, CAR.body, tone("#F4ECDB", 0.5)); fill(g, CAR.stripe, tone("#D9695F", 0.45)); fill(g, CAR.wins, css(mix(toned("#8FBCCB"), hex("#FFDF9E"), smooth(0.02, 0.2, P.night))));
        if (i === 0) { if (P.night > 0.1) halo(g, dir * 40, -12, 20, LAMP, P.night); dot(g, dir * 37, -12, 2.6, 2.6, "#FFF0C0"); } g.restore();
      }
    }
    const SIGN = {
      head: sprite("M-17 -74 L-20 -98 L-7 -87 Q0 -90 7 -87 L20 -98 L17 -74 Q21 -58 9 -51 Q0 -47 -9 -51 Q-21 -58 -17 -74 Z", NEON.z, 1), body: sprite("M-11 -49 Q-26 -28 -22 -4 L20 -4 Q25 -28 11 -49 M-6 -4 Q-6 -16 -2 -16 M8 -4 Q8 -16 4 -16", NEON.z, 1),
      up: sprite("M20 -5 Q47 -3 43 -30 Q41 -47 54 -52", NEON.z, 1), down: sprite("M20 -5 Q49 2 57 -15 Q61 -28 50 -33", NEON.z, 1), face: sprite("M-11 -70 Q-7.5 -75 -4 -70 M4 -70 Q7.5 -75 11 -70 M-3 -62 Q0 -58 3 -62 M-14 -63 L-31 -67 M-14 -58 L-31 -57 M14 -63 L31 -67 M14 -58 L31 -57", NEON.z, 1)
    };
    // The tail has two tubes that take turns, as old signs do.
    function neon(g, t) {
      const on = smooth(0.12, 0.5, P.night), f = (t + 6) % 23, dip = f < 1.1 ? 0.5 * Math.sin(Math.PI * f / 1.1) * (0.75 + 0.25 * Math.cos(f * 9)) : 0, power = on * (1 - dip), wag = smooth(-0.35, 0.35, Math.sin(t * 1.1)), glass = toned("#D9B9C2");
      if (on > 0) halo(g, NEON.x, NEON.y - 54, 80, [255, 112, 160], 0.46 * power); g.save(); g.translate(NEON.x, NEON.y); g.lineCap = "round"; g.lineJoin = "round";
      for (const [p, c, a] of [[SIGN.body, "#FF7FA8", 1], [SIGN.up, "#FF7FA8", wag], [SIGN.down, "#FF7FA8", 1 - wag], [SIGN.head, "#FF7FA8", 1], [SIGN.face, "#6FE0E0", 1]]) { const lamp = power * a; if (lamp > 0.01) { g.strokeStyle = css(hex(c), 0.34 * lamp); g.lineWidth = 9.5; g.stroke(p); } g.strokeStyle = css(mix(glass, mix(hex(c), WHITE, 0.32), lamp), 0.35 + 0.65 * Math.max(a, 1 - on)); g.lineWidth = 3.8; g.stroke(p); }
      g.restore();
    }
    const lineAt = x => { const q = (x - POSTS[0]) / (POSTS[1] - POSTS[0]); return LINE_Y + 62 * q * (1 - q); };
    // Each piece is an outline of [across, down] points from its left peg.
    const box = (l, a, r, b) => [[l, a], [r, a], [r, b], [l, b]], SOCK = [["#D9695F", [[0, 0], [9, 0], [9, 17], [17, 22], [16, 29], [6, 29], [0, 23]]], ["#FBFAF5", box(0, 4, 9, 8)]];
    const WASHING = [
      { x: -534, h: 62, ph: 0, pegs: [2, 40], parts: [["#6FB7C2", box(0, 0, 42, 62)], ["#FBFAF5", box(0, 40, 42, 46)], ["#FBFAF5", box(0, 51, 42, 55)]] },
      { x: -478, h: 50, ph: 1.7, pegs: [12, 36], parts: [["#F2C94C", [[11, 0], [18, 5], [30, 5], [37, 0], [51, 12], [44, 22], [38, 17], [38, 50], [10, 50], [10, 17], [4, 22], [-3, 12]]], ["#FBFAF5", box(10, 24, 38, 29)], ["#FBFAF5", box(10, 34, 38, 39)]] },
      { x: -418, h: 30, ph: 3.1, pegs: [4.5], parts: SOCK }, { x: -394, h: 30, ph: 3.6, pegs: [4.5], parts: SOCK },
      { x: -372, h: 64, ph: 4.4, pegs: [11, 28], parts: [["#E98A84", [[10, 0], [14, 9], [25, 9], [29, 0], [32, 15], [27, 26], [43, 64], [-4, 64], [12, 26], [7, 15]]], ["#FBFAF5", [[11.6, 26], [27.4, 26], [28.6, 30], [10.4, 30]]], ["#F2B8AE", [[39, 55], [43, 64], [-4, 64], [0, 55]]]] }
    ];
    // The wind holds the washing at an angle; ripples run down it late, and the hem, with nothing below to hold it, moves most.
    function washing(g, t, v) {
      g.strokeStyle = tone("#6F5B52"); g.lineWidth = 2; g.beginPath(); for (let x = POSTS[0]; x <= POSTS[1]; x += 12.4) g.lineTo(x, lineAt(x)); g.stroke();
      for (const c of WASHING) {
        const w = clamp(gust(c.x, t, v.wind), 0.1, 2.2), tilt = Math.min(0.5, 0.075 * w * w * 45 / c.h + 0.03 * w), beat = Math.sqrt(230 / c.h);
        const place = (u, d) => { const q = d / c.h, a = tilt * (0.5 + 0.5 * q) + 0.055 * w * q * Math.sin(t * beat - q * 1.1 + c.ph); return [c.x + u + d * Math.sin(a) + Math.sin(t * 2.7 - q * 2.6 + c.ph) * 1.2 * w * q * q, lineAt(c.x + u) + d * Math.cos(a) + Math.sin(t * 2.1 - q * 2 + u * 0.12 + c.ph) * 0.7 * w * q]; };
        for (const [col, pts] of c.parts) { g.fillStyle = tone(col, 0.42); g.beginPath(); pts.forEach(([a, b], i) => { const [e, f] = pts[(i + 1) % pts.length]; for (let j = 0; j < 4; j++) g.lineTo(...place(lerp(a, e, j / 4), lerp(b, f, j / 4))); }); g.closePath(); g.fill(); }
        g.fillStyle = tone("#C49A6C", 0.42); for (const u of c.pegs) g.fillRect(c.x + u - 1.6, lineAt(c.x + u) - 5, 3.2, 10);
      }
    }
    const spin = (a, r) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    const PETALS = sprite(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU; return `M${spin(a - 0.3, 7)} Q${spin(a - 0.24, 16)} ${spin(a, 19)} Q${spin(a + 0.24, 16)} ${spin(a + 0.3, 7)} Z`; }).join(" "), 1, 1.4), LEAF = sprite("M0 0 Q10 -13 25 -5 Q14 6 0 0 Z", 1, 1.4);
    const SUNFLOWERS = [[-160, 706, 84, 1], [-136, 706, 112, 1.16], [-112, 706, 70, 0.9], [788, 704, 92, 1.05]];
    function sunflowers(g, t, v) {
      for (const [x, y, h, z] of SUNFLOWERS) {
        const w = gust(x, t, v.wind), top = [x + 3 * w + Math.sin(t * 1.3 + x) * 1.6 * w, y - h], mid = [x - 3, y - h * 0.55]; g.strokeStyle = css(mix(P.leaf2, P.light, 0.08)); g.lineWidth = 4.4; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(...mid, ...top); g.stroke();
        for (const [q, sd] of [[0.34, 1], [0.56, -1]]) { const k = 1 - q, on = i => k * k * [x, y][i] + 2 * q * k * mid[i] + q * q * top[i]; g.save(); g.translate(on(0), on(1)); g.scale(sd * z, z); g.rotate(Math.sin(t * 1.5 + x + q * 9) * 0.07 * w); fill(g, LEAF, leaf(sd > 0 ? 1 : 0)); g.restore(); }
        g.save(); g.translate(...top); g.rotate(0.05 * w - 0.05); g.scale(z, z); fill(g, PETALS, dim("#F2C24C", 0.42)); dot(g, 0, 0, 8.6, 8.6, dim("#7A5238")); dot(g, -1, -1, 5, 5, dim("#93674A")); g.restore();
      }
    }
    const BOWL = { legs: sprite("M-20 0 L-15 -16 M20 0 L15 -16 M0 3 V-12", 1, 1), dish: sprite("M-33 -19 Q-25 1 0 1 Q25 1 33 -19 Q0 -9 -33 -19 Z", 1, 1.5), rim: sprite("M-35 -19 Q0 -7 35 -19 L34 -15 Q0 -3 -34 -15 Z", 1, 1.2) };
    function fireBowl(g, t) {
      const x = 196, y = 736; g.save(); g.translate(x, y); dot(g, 0, 1, 34, 6, shadow(0.17)); g.strokeStyle = tone("#3F474F", 0.4); g.lineWidth = 4; g.lineCap = "round"; g.stroke(BOWL.legs); dot(g, 0, -19, 33, 7.4, tone("#39414A", 0.4)); g.restore();
      fire(g, t, x, y - 19); g.save(); g.translate(x, y); fill(g, BOWL.dish, tone("#5E6E78", 0.4)); sides((sd, q) => { g.save(); g.clip(BOWL.dish); dot(g, sd * 28, -8, 20, 14, shadow(0.24 * q)); g.restore(); }); fill(g, BOWL.rim, tone("#7E8C94", 0.4)); g.restore();
    }
    const FROND = sprite("M0 4 C-20 -26 -36 -72 -25 -112 Q-14 -148 2 -168 Q17 -146 27 -110 C36 -70 21 -26 0 4 Z", 1, 5), FRONDS = [[-0.98, 0.74, 0], [0.94, 0.8, 1], [-0.62, 0.98, 1], [0.56, 0.98, 0], [-0.24, 1.1, 0], [0.2, 0.92, 1]];
    function front(g, t, v) {
      if (v.half < 640) return; const x = v.ox + v.half - 134, y = 868, w = gust(x, t, v.wind);
      FRONDS.forEach(([a, z, i], n) => {
        g.save(); g.translate(x + a * 16, y); g.rotate(a + 0.018 * w + Math.sin(t * 0.8 + n * 1.7) * 0.016 * w); g.scale(z * 0.94, z * 0.94); const col = mix(i ? P.leaf1 : P.leaf2, P.light, 0.05 + (n % 3) * 0.05); fill(g, FROND, css(col)); g.save(); g.clip(FROND); sides((sd, q) => { g.fillStyle = shadow(0.15 * q); g.fillRect(sd > 0 ? 1 : -40, -180, 39, 190); }); g.restore();
        g.strokeStyle = css(mix(col, P.light, 0.26)); g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(2, -80, 1, -150); for (const [b, s] of [[-34, 18], [-62, 24], [-92, 22], [-120, 14]]) for (const sd of [-1, 1]) { g.moveTo(1, b); g.lineTo(sd * s, b - 14); } g.stroke(); g.restore();
      });
      const c = (d, f) => cut(g, d, f, 0, 0); g.save(); g.translate(x, 0); c("M-48 862 L48 862 L38 940 L-38 940 Z", tone("#C8846A", 0.45)); c(R(-54, 852, 108, 18, 4), tone("#D9957A", 0.45)); sides((sd, q) => c(`M${sd * 48} 870 L${sd * 38} 940 L${sd * 12} 940 L${sd * 16} 870 Z`, shadow(0.17 * q))); g.restore();
    }

    // ---------- the cat's headphones, and a bicycle on the van ----------
    function hat(g) {
      g.lineCap = "round"; g.strokeStyle = dim("#4FA3A0", 0.25); g.lineWidth = 4.6; g.beginPath(); g.moveTo(-17, -1); g.bezierCurveTo(-17, -27, 17, -27, 17, -1); g.stroke();
      for (const sd of [-1, 1]) { dot(g, sd * 16.6, 1, 4.6, 8, dim("#F2C94C", 0.25)); dot(g, sd * 18.6, 1, 3.4, 6.4, dim("#4FA3A0", 0.25)); }
    }
    function rack(c, g) {
      const p = (d, f, w) => pen(g, d, f, w, VAN.x, VAN.y, VAN.z, 2); for (const a of [-48, -16]) { p(E(a, -75.5, 9), "#3B4A55", 3.2); p(`M${a - 6} -75.5 H${a + 6} M${a} -81.5 V-69.5`, "#C9CED2", 1.1); }
      p("M-48 -75.5 L-39 -86 L-24 -86.5 L-34 -75 L-48 -75.5 M-39 -86 L-34 -75 M-16 -75.5 L-24.6 -89 L-19 -90.4", "#D9695F", 3.4); p("M-42 -88.5 H-36", "#3B4A55", 4); c(E(-34, -75, 2.6), "#5E6E78");
    }

    // ---------- passers-by ----------
    const TAB = {
      side: sprite("M-28 -18 Q-31 -36 -14 -37 Q4 -35 18 -38 Q30 -37 29 -24 Q28 -14 17 -14 Q-2 -12 -18 -13 Q-27 -13 -28 -18 Z", 1, 3), tummy: sprite("M-16 -14 Q2 -20 18 -15 Q6 -11 -16 -14 Z", 1, 1.5), back: sprite("M-19 -38 L-16 -26 L-13 -37 Z M-7 -37 L-4 -25 L-1 -36 Z M5 -37 L8 -26 L11 -38 Z", 1, 1),
      sit: sprite("M-9 0 C -11 -9 -8 -19 0 -19 C 8 -19 11 -9 9 0 Z", 2), chest: sprite("M-4 -1 C-5 -7 -4 -13 0 -14 C4 -13 5 -7 4 -1 Z", 2, 2), ribs: sprite("M-18 -10 L-9 -12 L-18 -15 Z M-17 -20 L-9 -21 L-16 -25 Z M18 -10 L9 -12 L18 -15 Z M17 -20 L9 -21 L16 -25 Z", 1, 1), feet: sprite("M-6 0 C -6 -3 -3 -3 -3 0 M3 0 C 3 -3 6 -3 6 0", 2),
      head: sprite(E(0, 0, 8), 2), ears: sprite("M-7 -3 L-6 -12 L-1.5 -6 Z M7 -3 L6 -12 L1.5 -6 Z", 2), inner: sprite("M-5.8 -5 L-5.4 -9.6 L-2.9 -6.8 Z M5.8 -5 L5.4 -9.6 L2.9 -6.8 Z", 2), marks: sprite("M-2 -15.6 L0 -7 L2 -15.6 Z M-7.6 -14.4 L-4.6 -8 L-3.4 -15.4 Z M7.6 -14.4 L4.6 -8 L3.4 -15.4 Z", 1, 1), muzzle: sprite(`${E(-3.4, 7, 5, 4)} ${E(3.4, 7, 5, 4)}`, 1, 1), nose: sprite("M-2 4.4 L2 4.4 L0 6.6 Z", 1, 0.6)
    };
    function tabbyHead(g, t, gx, gy) {
      const fur = dim("#E59A52"), blink = t % 4.1 < 0.13; fill(g, TAB.ears, fur); fill(g, TAB.inner, dim("#F0B4A8")); fill(g, TAB.head, fur); g.translate(gx * 3, gy * 1.6); fill(g, TAB.marks, dim("#C97733")); fill(g, TAB.muzzle, dim("#FBF3E0")); fill(g, TAB.nose, dim("#D9695F"));
      g.strokeStyle = "rgba(251,250,245,.6)"; g.lineWidth = 1.1; g.beginPath(); for (const sd of [-1, 1]) for (const q of [-1, 2]) { g.moveTo(sd * 9, 6 + q); g.lineTo(sd * 21, 4 + q * 2.4); } g.stroke();
      for (const e of [-6, 6]) { dot(g, e, -1, 3, blink ? 0.5 : 3.3, dim("#8FBF6A", 0.15)); if (!blink) dot(g, e + gx * 1.2, -1 + gy * 0.9, 1.2, 2.5, "#2B2A30"); }
    }
    // A stride covers STRIDE units, and each paw stays put on the ledge for the part of it called HOLD.
    const STRIDE = 46, HOLD = 0.62, LEAP = 0.62, UP = 340, FROM = 64, PULL = 2 * (UP * LEAP - FROM) / (LEAP * LEAP);
    // It jumps up from the roof behind, strolls along the ledge, sits down to look at our cat, and strolls on.
    function tabby(stage) {
      let x, y, act, time, dist, v, plan, sit, blend, land; const near = stage.place.cat.x - 78;
      return passing("air", () => { x = Math.max(stage.view.ox - stage.view.half + 40, near - 236); y = FROM; dist = v = act = time = sit = land = 0; blend = 1; plan = [["leap", LEAP], ["walk", near], ["sit", 6.4], ["leave"]]; }, dt => {
        const [kind, arg] = plan[act]; time += dt; v = kind === "leap" ? 62 : ease(v, kind === "walk" || kind === "leave" && time > 0.45 ? 54 : 0, 7, dt); x += v * dt; if (kind !== "leap") { dist += v * dt; land = Math.min(1, land + dt / 0.18); } blend = ease(blend, v / 54, 9, dt);
        y = kind === "leap" ? Math.min(FROM, FROM - UP * time + PULL * time * time / 2) : 0; sit = clamp(sit + (kind === "sit" && time > 0.4 ? dt : -dt) / 0.4, 0, 1);
        if (kind === "walk" ? x >= arg - 6 : arg != null && time >= arg) { act++; time = y = 0; }
        return kind === "leave" && x > stage.view.r + 60;
      }, (g, t) => {
        const fur = dim("#E59A52"), dark = dim("#C97733"), far = dim("#CF8440"), cream = dim("#FBF3E0"), leaping = plan[act][0] === "leap"; g.translate(x - stage.view.ox, 0);
        if (leaping && time < UP / PULL) { g.beginPath(); g.rect(-120, 300, 240, LEDGE - 6 - 300); g.clip(); } else dot(g, 0, LEDGE + 1, 30, 3.4, shadow(0.2));
        g.translate(0, LEDGE + y); g.lineCap = "round"; g.lineJoin = "round"; g.scale(sit < 0.5 ? 1 - sit * 0.7 : 0.65 + (sit - 0.5) * 0.7, 1 - 0.09 * Math.sin(Math.PI * sit));
        if (sit < 0.5) {
          const leg = (hx, off, col) => {
            const p = (dist / STRIDE + off) % 1, s = HOLD * STRIDE / 2, r = clamp((p - HOLD) / (1 - HOLD), 0, 1), fx = lerp(Math.sign(hx) * 13, p < HOLD ? s - p / HOLD * 2 * s : -s + smooth(0, 1, r) * 2 * s, land), up = 7 * Math.sin(Math.PI * r) * land;
            g.strokeStyle = col; g.lineWidth = 8.6; g.beginPath(); g.moveTo(hx, -20); g.quadraticCurveTo(hx + fx * 0.3 + (hx < 0 ? -4 : 3), -11 - up * 0.7, hx + fx, -4 - up); g.stroke(); dot(g, hx + fx + 2, -2.8 - up, 5.6, 3.2, col === far ? far : cream);
          };
          const stride = dist / STRIDE * TAU * 2, bob = Math.cos(stride) * 0.9 * blend, a = Math.sin(t * 1.9), b = Math.sin(t * 1.9 - 0.9); leg(-17, 0.5, far); leg(17, 0.75, far);
          g.save(); g.translate(0, bob); g.strokeStyle = fur; g.lineWidth = 7; g.beginPath(); g.moveTo(-25, -29); g.bezierCurveTo(-43, -30, -46 + a * 3, -48, -40 + b * 7, -64); g.stroke(); g.strokeStyle = dark; g.beginPath(); g.moveTo(-41 + b * 6, -58); g.lineTo(-40 + b * 7, -64); g.stroke(); g.restore();
          leg(-17, 0, fur); leg(17, 0.25, fur); g.translate(0, bob); fill(g, TAB.side, fur); fill(g, TAB.back, dark); fill(g, TAB.tummy, cream); g.translate(30, -45 + Math.sin(stride + 0.8) * 1.1 * blend); tabbyHead(g, t, 1, 0.2); return;
        }
        const s = Math.sin(t * 1.5), u = Math.sin(t * 1.5 - 1); g.strokeStyle = fur; g.lineWidth = 7; g.beginPath(); g.moveTo(14, -5); g.bezierCurveTo(27, -5, 27 + s * 2, 8, 27 + s * 5, 18); g.quadraticCurveTo(28 + s * 7, 26, 33 + u * 9, 30); g.stroke(); g.strokeStyle = dark; g.beginPath(); g.moveTo(31 + u * 8.2, 28.8); g.lineTo(33 + u * 9, 30); g.stroke();
        const look = plan[act][0] === "sit" ? smooth(0.9, 1.5, time) * (1 - smooth(5.4, 5.9, time)) : 0; g.save(); g.scale(1, 1 + 0.02 * Math.sin(t * 2)); fill(g, TAB.sit, fur); fill(g, TAB.ribs, dark); fill(g, TAB.chest, cream); g.strokeStyle = dark; g.lineWidth = 2; g.stroke(TAB.feet); g.restore(); g.translate(look * 3, -46 + look * 1.5); g.rotate(look * 0.2 + Math.sin(t * 0.9) * 0.02); tabbyHead(g, t, look, look);
      });
    }
    const PIG = { body: sprite("M-20 -13 L-35 -8 L-33 -3.6 Q-18 -4 -8 -3 Q8 -1 13 -9 Q17 -18 11 -24 Q2 -27 -8 -22 Q-16 -18 -20 -13 Z", 1, 1.6), wing: sprite("M8 -20 Q-4 -24 -14 -17 L-27 -8 Q-10 -5 2 -9 Q9 -13 8 -20 Z", 1, 1.6), bars: sprite("M-9 -19 L-13 -7.5 L-10.4 -7.2 L-5.6 -19.6 Z M-15 -15.6 L-18.4 -7.6 L-16 -7.4 L-12.4 -17 Z", 1, 0.8), neck: sprite("M2 -18 Q6 -30 10 -34 L19 -31 Q18 -22 13 -12 Z", 1, 1.2), beak: sprite("M20.6 -33 L27 -30.4 L20.4 -29.4 Z", 1, 0.6), wave: sprite("M9 0 Q-2 -8 -16 -31 Q-19 -39 -25 -42 Q-25 -26 -17 -10 Q-13 -2 -9 1 Z", 1, 1.4) };
    // [how far from the first, along and towards us, how late, colours]
    const FLOCK = [[0, 4, 0, "#93A0B4", "#7485A0", "#5E9A8E"], [86, -3, 0.35, "#C9B3A0", "#A98F7C", "#B98A72"], [-80, -6, 0.7, "#E9E7E0", "#C9CBCB", "#A9B8B4"]], STAY = 13, DOWN = 3;
    // Three pigeons glide in from above, brake and land, look for crumbs, then push off together. Where the window is too narrow for the clothes line, they come down in front of the van.
    function pigeons(stage) {
      let base, age; const mood = (n, i) => rng(n * 71 + i * 13)();
      return passing("ground", () => { base = stage.view.ox - stage.view.half < -482 ? -352 : 400; age = 0; }, dt => (age += dt) > STAY + 3, (g, t) => FLOCK.forEach(([dx, dy, late, ...cols], i) => {
        if (age < late) return; const [col, dark, sheen] = cols.map(c => dim(c)), u = clamp((age - late) / DOWN, 0, 1), up = Math.max(0, age - STAY - late * 0.3), here = 758 + dy, clock = (age + i * 0.7) / 1.7, n = Math.floor(clock), q = clock - n;
        let steps = 0; for (let k = 0; k < n; k++) if (mood(k, i) > 0.68) steps++; const walking = u === 1 && mood(n, i) > 0.68, hop = walking && !up ? smooth(0.1, 0.8, q) : 0, air = u < 1 || up > 0.12;
        let x = base + dx + (steps + hop) * 9, y = here, pitch = 0; const peck = !air && !walking && !up && age > late + DOWN + 0.3 && q < 0.67 ? Math.pow(Math.abs(Math.sin(q / 0.67 * TAU)), 0.8) : 0, gait = hop > 0 && hop < 1 ? hop * TAU * 1.5 : 0, crouch = up > 0 && up <= 0.12 ? 0.8 : 1;
        if (u < 1) { x -= 560 * (1 - u) * (1 - u); y -= 860 * Math.pow(1 - u, 1.8); pitch = 0.34 * (1 - smooth(0.2, 0.55, u)) - 0.62 * smooth(0.5, 0.85, u) * (1 - smooth(0.93, 1, u)); }
        else if (up > 0.12) { const f = up - 0.12; x += 70 * f + 150 * f * f; y -= 190 * f + 110 * f * f; pitch = -0.55 * (1 - smooth(0.5, 1.6, f)); }
        dot(g, x, here + 1, 20, 3.4, shadow(0.17 * clamp(1 - (here - y) / 130, 0, 1))); g.save(); g.translate(x, y); g.scale(1.05, 1.05 * crouch); g.rotate(pitch); g.lineCap = "round";
        const gliding = u < 1 ? 1 - smooth(0.42, 0.6, u) : 0, flap = Math.sin(age * 24 + i * 2), wing = (dy2, c) => { g.save(); g.translate(-2, -19 + dy2); g.scale(1, lerp(lerp(-0.62, 1, 0.5 + 0.5 * flap), 0.5 + 0.06 * Math.sin(age * 5 + i), gliding)); fill(g, PIG.wave, c); g.restore(); };
        const tucked = u < 1 ? 1 - smooth(0.6, 0.9, u) : smooth(0.2, 0.7, up); if (tucked < 1) { g.strokeStyle = dim("#D9695F"); g.lineWidth = 2.4; for (const f of [0, 1]) { const s = gait ? Math.sin(gait + f * Math.PI) : 0, a = (f ? 2.5 : -3) + s * 3.4, l = (gait ? Math.max(0, Math.cos(gait + f * Math.PI)) * 2.4 : 0) + tucked * 7; g.beginPath(); g.moveTo(f ? 1.5 : -2, -8); g.lineTo(a, -l); g.lineTo(a + 5, -l); g.stroke(); } }
        if (air) wing(-1, dark); g.save(); g.translate(0, -9); g.rotate(0.3 * peck); g.translate(0, 9); fill(g, PIG.body, col); g.save(); g.translate(7, -17); g.rotate(peck * 1.62 + (air ? 0.4 : 0)); g.translate(-7 + Math.sin(gait * 2) * 1.6, 17); fill(g, PIG.neck, sheen); dot(g, 15.4, -33, 6.4, 6, col); fill(g, PIG.beak, dim("#E8B75A")); dot(g, 17, -34, 1.7, 1.7, "#2F3C45"); g.restore(); if (!air) { fill(g, PIG.wing, dark); fill(g, PIG.bars, dim("#4E5A6E")); } g.restore(); if (air) wing(1, dark); g.restore();
      }));
    }

    return {
      van: VAN, cat: { x: 108, y: 731 }, kite: { x: -36, y: 583 }, water: null, guests: { tabby, pigeons }, hat, rack,
      // What the visitor from far away stops above: the chimney next door.
      lure: () => ({ x: 296, foot: 556, top: 470 }),
      // The dates stay up in the sky, so the town, its clock and its train can be seen.
      tall: v => [{ l: v.l, r: v.r, t: 462 }, { l: -566, r: -478, t: 385 }, { l: 572, r: 694, t: 415 }],
      layers: [
        { name: "far", top: 220, bottom: 660, paint: paintFar }, { name: "middle", top: 376, bottom: 690, paint: paintMiddle }, { name: "near", top: 556, bottom: 912, paint: paintNear }
      ],
      after: {
        far(g, t, v) { townLife(g, t); train(g, t, v); }, middle(g, t) { smoke(g, VENT.x, VENT.y - 4, t, 7, 0.9); neon(g, t); }, near(g, t, v) { sunflowers(g, t, v); washing(g, t, v); }
      },
      camp(g, t) { lights(g, t, [546, 606], [POLE_X - 4, 600]); fireBowl(g, t); },
      front
    };
  }
};
