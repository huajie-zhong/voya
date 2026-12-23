// The red canyon: a stone arch as tall as a church, a dusty road that winds away under it, and a camp on a shelf of rock.
(window.Places = window.Places || {}).canyon = {
  season: "any",
  colors: {
    sky1: "#231C54 #B9A9DA #6FC4D8 #A9CDC9 #5A4E9A", sky2: "#392C6B #EFC3BE #BFE5E0 #F2DDBE #C97F9C", sky3: "#64508F #FFDFC4 #FBEDD0 #FCD9A6 #F7AE7C", shadow: "#17123A #7D5C98 #74508C #7C4C80 #3A2A68",
    mesaA: "#51417F #EBC9C0 #EFD5C0 #F1CBA4 #CB90A0", mesaB: "#493A77 #DFB1A9 #E4BC9F #E8B38A #B2788F", mesaC: "#41326C #CF9A92 #D6A080 #DC9871 #996382",
    plain: "#54427C #EDCDB8 #F0D2AC #F2C999 #C2919C", floor: "#4D3C74 #E0B29C #E6B184 #E9A974 #B07C8D", road: "#6C5990 #F5DECB #F7DEB9 #F8D7A8 #D6AAA9",
    rock: "#211849 #CE8878 #D27B55 #D3744B #A0586B", rockHi: "#2C2157 #E2A892 #E69F72 #E8965F #C0757A", rockLo: "#17113A #B06C6E #B25D47 #B4573F #7F4668",
    back: "#523F78 #E0AC98 #E3A47B #E69D6C #AF7989", near: "#5E4B80 #F2D5C1 #F3D2AC #F5CC9C #CBA0A3",
    sage: "#3C4570 #A8B39C #9FB189 #ABAE79 #7D7F8A", cactus: "#2B3F64 #82A28A #6A9B78 #7C9A68 #5F747F", grass: "#4B4175 #BFA184 #BF9F66 #CB9E5A #94788A"
  },
  guests: {
    dawn: ["roadrunner", "armadillo", "birds", "fox"], day: ["roadrunner", "birds", "plane"], afternoon: ["roadrunner", "armadillo", "birds", "plane"],
    evening: ["armadillo", "fox", "lanterns"], night: ["armadillo", "owl", "fox", "lanterns"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, mix, css, rng, shape, sprite, cut, pen, dry, curve, E, R } = Paper;
    const { P, shadow, dim, sides, fall } = Palette;
    const { land, strip, beyond, drifts, fire, lights, ease, fill, dot, foot, passing, strokes } = Props;
    const VAN = { x: 548, y: 702, z: 1.5 }, CAT = { x: 236, y: 737 }, FIRE = { x: 322, y: 731 };
    // The ground is flat: at height y on the screen a thing is (y - HORIZON) / NEAREST as big as on the shelf, and VIEW / that far away.
    const HORIZON = 556, NEAREST = 175, VIEW = 1500, size = y => (y - HORIZON) / NEAREST;

    // The arch stands on a line that runs away to the right, to this point on the horizon.
    const AWAY = 1107, baseY = x => HORIZON + (AWAY - Math.min(x, 880)) * 0.0893 + 2 * Math.sin(x / 57);
    const nearY = x => 754 + 6 * Math.sin((x + 40) / 270) + 3 * Math.sin(x / 101);

    // ---------- the road ----------
    // A smooth line on the flat ground, widened there and only then put into perspective.
    const BENDS = [[-60, 940], [36, 860], [98, 800], [92, 758], [10, 722], [-150, 692], [-282, 666], [-346, 644], [-374, 622], [-366, 602], [-336, 586], [-300, 574], [-270, 566], [-252, 561], [-244, 558]], WIDE = 150;
    const ROAD = (() => {
      const mid = curve(BENDS, 8);
      const flat = mid.map(([x, y]) => [x / size(y), VIEW / size(y)]), edge = (i, w) => { const [a, b] = [flat[Math.max(0, i - 1)], flat[Math.min(flat.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = flat[i][0] - (b[1] - a[1]) / l * w, z = Math.max(600, flat[i][1] + (b[0] - a[0]) / l * w); return `${(x * VIEW / z).toFixed(1)} ${(HORIZON + NEAREST * VIEW / z).toFixed(1)}`; };
      return (from, to) => { const left = [], right = []; for (let i = 0; i < flat.length; i++) { left.push(edge(i, from * WIDE)); right.unshift(edge(i, to * WIDE)); } return `M${left.join(" L")} L${right.join(" L")} Z`; };
    })();
    const BED = ROAD(-0.5, 0.5), RUTS = [ROAD(-0.31, -0.2), ROAD(0.2, 0.31)];
    function road(g, f, v, col) { g.save(); g.clip(shape(land(f, v))); cut(g, BED, css(col), 0, 0, 1, 3); for (const d of RUTS) cut(g, d, css(mix(col, P.floor, 0.4)), 0, 0, 1, 3); g.restore(); }

    // ---------- far: pale tables of rock on the plain ----------
    function mesa(g, x, w, h, col, y = HORIZON + 4) {
      const c = (d, f) => cut(g, d, f, x, y, 1, 5); c(`M${-w * 1.3} 0 Q${-w * 0.9} ${-h * 0.2} ${-w * 0.72} ${-h * 0.46} L${-w * 0.62} ${-h} L${w * 0.5} ${-h} L${w * 0.56} ${-h * 0.86} L${w * 0.66} ${-h * 0.84} L${w * 0.74} ${-h * 0.42} Q${w} ${-h * 0.16} ${w * 1.4} 0 Z`, css(col));
      sides((sd, q) => c(sd > 0 ? `M${w * 0.22} ${-h} L${w * 0.5} ${-h} L${w * 0.56} ${-h * 0.86} L${w * 0.66} ${-h * 0.84} L${w * 0.74} ${-h * 0.42} Q${w} ${-h * 0.16} ${w * 1.4} 0 L${w * 0.4} 0 L${w * 0.3} ${-h * 0.5} Z` : `M${-w * 1.3} 0 Q${-w * 0.9} ${-h * 0.2} ${-w * 0.72} ${-h * 0.46} L${-w * 0.62} ${-h} L${-w * 0.34} ${-h} L${-w * 0.42} ${-h * 0.4} L${-w * 0.7} 0 Z`, shadow(0.13 * q)));
    }
    function paintFar(g, v) {
      for (const [i, x] of beyond(v, 1040, 250).entries()) mesa(g, x, 70 + i % 3 * 24, 40 + i % 2 * 18, i % 2 ? P.mesaB : P.mesaA);
      mesa(g, -478, 82, 62, P.mesaA); mesa(g, -258, 38, 82, P.mesaB); mesa(g, -205, 17, 58, P.mesaC); mesa(g, 196, 104, 40, P.mesaA); mesa(g, 92, 30, 56, P.mesaB); mesa(g, 742, 96, 60, P.mesaA);
      cut(g, land(() => HORIZON, v), css(P.plain), 0, 0, 1, 2); cut(g, land(x => 584 + 3 * Math.sin(x / 90), v), css(mix(P.plain, P.floor, 0.5))); cut(g, land(x => 616 + 4 * Math.sin(x / 120), v), css(P.floor)); if (P.snowy) { cut(g, strip(x => 584 + 3 * Math.sin(x / 90), -1, 2, v), css(P.cap)); cut(g, strip(x => 616 + 4 * Math.sin(x / 120), -1, 3, v), css(P.cap)); }
      const r = rng(47); for (let i = 0; i < 5; i++) dry(g, lerp(v.l, v.r, r()), 572 + i * 15, 200 + r() * 220, 7 + r() * 5, 0, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.16 : 0.07), 800 + i);
      for (const [x, y, z] of [[84, 588, 0.24], [104, 592, 0.17], [330, 598, 0.26], [352, 603, 0.3], [-436, 606, 0.3], [-540, 640, 0.5], [-512, 648, 0.4]]) sage(g, x, y, z);
      road(g, () => HORIZON, v, P.road);
    }

    // ---------- middle: the arch ----------
    const TOP = "Q-900 322 -846 318 L-812 300 Q-796 258 -730 240 L-700 214 Q-620 176 -520 172 L-482 160 Q-400 156 -330 178 L-300 200 Q-226 232 -188 288 L-164 298 Q-122 352 -104 416 L-84 430 Q-62 484 -52 546 L-34 566 Q-22 630 -2 720";
    const HOLE = "C-152 640 -160 592 -172 552 L-186 534 C-194 482 -216 424 -250 386 L-270 374 C-306 332 -352 314 -402 313 C-480 312 -540 356 -566 418 L-586 440 C-606 502 -606 610 -640 740";
    const outline = v => { const l = Math.min(v.l - 20, -880); return `M${l} 820 L${l} ${330 - (l + 880) * 0.12} ${TOP} L-150 720 ${HOLE} L-640 820 Z`; };
    function arch(g, v) {
      const l = Math.min(v.l - 20, -880), d = outline(v), c = (q, f) => cut(g, q, f), layer = (f, a, b, f2) => c(strip(f, a, b, { l, r: 40 }), f2); c(d, css(P.rock)); g.save(); g.clip(shape(d));
      // The beds lie level all the way through the rock, so they meet again on the other side of the opening.
      layer(x => 246 + 10 * Math.sin(x / 170 + 2), 0, 34, css(mix(P.rockHi, P.rock, 0.45))); layer(x => 376 + 13 * Math.sin(x / 210), 0, 50, css(P.rockLo)); layer(x => 424 + 13 * Math.sin(x / 210), 0, 15, css(mix(P.rockLo, P.rock, 0.5))); layer(x => 506 + 11 * Math.sin(x / 190 + 1), 0, 78, css(P.rockHi)); layer(x => 640 + 8 * Math.sin(x / 160), 0, 90, css(mix(P.rock, P.rockLo, 0.55)));
      const r = rng(15); for (const [x, y, w, a] of [[-760, 300, 190, -0.3], [-560, 214, 240, -0.12], [-330, 226, 210, 0.3], [-740, 470, 180, 0.04], [-735, 610, 200, 0]]) dry(g, x, y, w, 15 + r() * 8, a, css(x % 20 ? P.shadow : P.light, x % 20 ? 0.09 : 0.14 * (1 - 0.6 * P.night)), 820 + Math.round(-x));
      for (const [x, y, h, w] of [[-768, 306, 120, 9], [-690, 420, 150, 7], [-642, 224, 62, 8], [-398, 160, 54, 8], [-236, 252, 60, 8], [-128, 380, 74, 7], [-92, 540, 90, 7]]) c(`M${x - w} ${y} Q${x + 3} ${y + h * 0.4} ${x + w * 0.4} ${y + h} Q${x + w * 0.5} ${y + h * 0.4} ${x + w * 0.7} ${y} Z`, shadow(0.17));
      for (const [x, y, w, h] of [[-708, 344, 22, 13], [-664, 356, 12, 8], [-742, 356, 9, 6]]) c(`M${x - w} ${y + h} Q${x - w} ${y - h} ${x} ${y - h} Q${x + w} ${y - h * 0.8} ${x + w} ${y + h} Q${x} ${y + h * 0.7} ${x - w} ${y + h} Z`, css(mix(P.rockLo, P.shadow, 0.45)));
      sides((sd, q) => {
        c(sd > 0 ? "M-338 160 C-232 236 -182 306 -152 392 C-122 480 -104 580 -84 740 L60 740 L60 150 Z" : `M${l} 250 L-846 316 L-826 372 Q-792 420 -806 470 L-778 540 Q-796 610 -770 660 L-748 820 L${l} 820 Z`, shadow((sd > 0 ? 0.2 : 0.13) * q)); if (sd < 0) c("M-250 372 L-222 380 C-180 440 -150 560 -118 740 L-170 740 L-190 534 Z", shadow(0.16 * q));
      });
      // The near leg shows its inner face, and overhead we see the underside.
      const under = "M-196 470 C-226 392 -300 288 -404 281 C-508 276 -590 336 -618 420 L-636 446 C-656 520 -652 640 -694 820 L-640 820 L-640 740 C-606 610 -606 502 -586 440 L-566 418 C-540 356 -480 312 -402 313 C-352 314 -306 332 -270 374 L-250 386 C-228 412 -208 440 -196 470 Z";
      c(under, css(mix(P.rockLo, P.shadow, 0.2))); g.save(); g.clip(shape(under)); layer(x => 506, 0, 78, css(P.rockHi, 0.28)); sides((sd, q) => c("M-720 392 L-560 450 L-560 840 L-720 840 Z", sd > 0 ? shadow(0.16 * q) : css(P.light, 0.16 * q))); g.restore();
      c(`M${l} ${330 - (l + 880) * 0.12} ${TOP.slice(0, TOP.indexOf("L-164"))} Q-232 246 -304 212 L-334 190 Q-402 168 -480 172 L-520 184 Q-616 188 -693 226 L-724 252 Q-788 270 -804 312 L-846 330 L${l} ${342 - (l + 880) * 0.12} Z`, css(P.light, 0.26 - 0.16 * P.night)); sides((sd, q) => { if (sd < 0) c("M-188 288 L-164 298 Q-122 352 -104 416 L-84 430 Q-62 484 -52 546 L-34 566 L-61 552 Q-72 490 -94 440 L-114 424 Q-132 364 -172 312 Z", css(P.light, 0.22 * q)); });
      if (P.snowy) c("M-850 312 L-812 296 Q-796 254 -730 236 L-700 210 Q-620 172 -520 168 L-482 156 Q-400 152 -330 174 L-300 196 Q-226 228 -188 284 L-164 294 L-150 330 Q-172 316 -186 324 Q-214 270 -256 258 Q-280 262 -292 236 Q-330 206 -372 214 Q-410 186 -452 200 Q-500 188 -540 208 Q-590 196 -626 222 Q-670 220 -694 250 Q-740 256 -768 292 Q-790 300 -806 330 Q-830 322 -850 334 Z", css(P.cap));
      g.restore();
    }
    function rock(g, x, y, w, h = w * 0.62, lean = 0) {
      const c = (d, f) => cut(g, d, f, x, y), top = `M${-w * 0.86} ${-h * 0.5} L${-w * 0.42 + lean} ${-h} L${w * 0.36 + lean} ${-h * 0.94} L${w * 0.84} ${-h * 0.44}`; c(`M${-w} 3 ${top.replace("M", "L")} L${w} 3 Z`, css(P.rock)); c(`${top} L${w * 0.3} ${-h * 0.5} L${-w * 0.3} ${-h * 0.58} Z`, css(mix(P.rockHi, P.light, 0.12)));
      sides((sd, q) => c(sd > 0 ? `M${w} 3 L${w * 0.84} ${-h * 0.44} L${w * 0.3} ${-h * 0.5} L${w * 0.36} 3 Z` : `M${-w} 3 L${-w * 0.86} ${-h * 0.5} L${-w * 0.3} ${-h * 0.58} L${-w * 0.36} 3 Z`, shadow(0.2 * q))); if (P.snowy) c(`${top} Q${w * 0.4} ${-h * 0.62} 0 ${-h * 0.72} Q${-w * 0.4} ${-h * 0.56} ${-w * 0.86} ${-h * 0.5} Z`, css(P.cap));
    }
    function sage(g, x, y, z) {
      cut(g, E(0, 1, 30, 4), shadow(0.13), x, y, z); for (const [a, b, r, k] of [[-15, -9, 13, 0.16], [14, -9, 14, 0.1], [0, -15, 15, 0], [-8, -20, 9, -1], [10, -19, 8, -1]]) cut(g, `M${a - r} ${b + r * 0.7} Q${a - r * 1.1} ${b - r} ${a} ${b - r} Q${a + r * 1.1} ${b - r} ${a + r} ${b + r * 0.7} Z`, css(k < 0 ? mix(P.sage, P.light, 0.24) : mix(P.sage, P.shadow, k)), x, y, z); if (P.snowy) cut(g, "M-18 -20 Q-10 -31 2 -31 Q15 -30 19 -18 Q8 -24 0 -21 Q-9 -25 -18 -20 Z", css(P.cap), x, y, z);
    }
    function saguaro(g, x, y, z) {
      const c = (d, f) => cut(g, d, f, x, y, z), body = "M-19 6 L-21 -240 Q-20 -270 0 -271 Q20 -270 21 -240 L19 6 Z", left = "M-14 -92 Q-60 -90 -61 -128 L-61 -168 Q-60 -184 -49 -184 Q-37 -184 -37 -168 L-37 -132 Q-36 -118 -14 -120 Z", right = "M14 -132 Q68 -130 69 -172 L69 -222 Q68 -238 56 -238 Q43 -238 43 -222 L43 -178 Q42 -162 14 -164 Z", big = z > 0.6;
      cut(g, E(0, 3, 40, 6), shadow(0.16), x, y, z); for (const d of [left, right, body]) c(d, css(P.cactus)); sides((sd, q) => { c(sd > 0 ? "M5 6 L6 -270 Q20 -268 21 -240 L19 6 Z" : "M-5 6 L-6 -270 Q-20 -268 -21 -240 L-19 6 Z", shadow(0.2 * q)); if (big) for (const a of [-49, 56]) c(R(sd > 0 ? a + 2 : a - 12, a < 0 ? -182 : -236, 10, a < 0 ? 60 : 70, 5), shadow(0.18 * q)); });
      if (big) { pen(g, "M-10 0 L-11 -254 M0 0 V-262 M10 0 L11 -254 M-49 -176 V-130 Q-48 -106 -24 -105 M56 -230 V-176 Q55 -149 24 -147", css(mix(P.cactus, P.light, 0.22)), 1.8 * z, x, y, z); if (!P.snowy) for (const [a, b] of [[-6, -272], [7, -271], [56, -239]]) { c(`${E(a - 4, b, 4, 5)} ${E(a + 4, b, 4, 5)} ${E(a, b - 4, 4.4, 5)}`, dim("#FBFAF5")); c(E(a, b - 1, 2.2), dim("#F2C94C")); } }
      if (P.snowy) for (const [a, b, w] of [[0, -272, 21], [-49, -185, 12], [56, -239, 13]]) c(`M${a - w} ${b + w * 0.9} Q${a - w} ${b - 4} ${a} ${b - 5} Q${a + w} ${b - 4} ${a + w} ${b + w * 0.9} Q${a + w * 0.4} ${b + w * 0.4} ${a} ${b + w * 0.7} Q${a - w * 0.5} ${b + w * 0.4} ${a - w} ${b + w * 0.9} Z`, css(P.cap));
    }
    const FAR_CACTUS = { x: 66, y: 684, z: 0.34 };
    function paintMiddle(g, v) {
      arch(g, v); cut(g, land(baseY, v), css(P.floor));
      sides((sd, q) => cut(g, sd > 0 ? "M-150 664 L-10 652 L230 676 L300 690 L120 694 L-60 684 Z" : "M-140 664 L0 654 L-20 672 L-300 706 L-420 704 Z", shadow(0.13 * q))); for (const [x, y, w] of [[-700, 736, 130], [-420, 722, 120], [60, 706, 150]]) cut(g, `M${-w} 0 Q0 -8 ${w} 0 Q0 7 ${-w} 0 Z`, css(mix(P.floor, P.light, 0.3), 0.6), x, y);
      road(g, baseY, v, P.road);
      cut(g, "M-690 730 Q-668 704 -640 692 L-618 680 Q-600 694 -576 716 L-560 730 Z", css(mix(P.rock, P.rockLo, 0.4))); cut(g, "M-176 674 Q-160 650 -128 640 L-30 634 Q14 646 48 676 Z", css(mix(P.rock, P.rockLo, 0.3))); sides((sd, q) => cut(g, sd > 0 ? "M-60 636 L-30 634 Q14 646 48 676 L-30 676 Z" : "M-176 674 Q-160 650 -128 640 L-100 638 L-110 674 Z", shadow(0.16 * q)));
      rock(g, 26, 684, 34, 30, -4); rock(g, -22, 684, 20, 15); rock(g, 58, 690, 13, 9, 2); rock(g, -148, 684, 15, 11, 3); rock(g, -606, 730, 26, 20, 5); rock(g, -572, 733, 12, 8);
      saguaro(g, FAR_CACTUS.x + 44, FAR_CACTUS.y - 22, 0.21); saguaro(g, FAR_CACTUS.x + 26, FAR_CACTUS.y - 8, FAR_CACTUS.z); sage(g, 126, 690, 0.62); sage(g, 104, 694, 0.44); sage(g, -470, 716, 0.72); sage(g, -442, 722, 0.52);
    }

    // ---------- near: the shelf of rock and the camp ----------
    const SAGUARO = 756;
    function shelf(g, v) {
      const r = v.r + 20; cut(g, `M150 756 Q300 782 560 782 L${r} 776 L${r} 750 L200 744 Z`, shadow(0.12)); cut(g, `M174 734 L186 752 L230 762 L340 769 L560 771 L${r} 762 L${r} 700 L200 720 Z`, css(P.rockLo));
      cut(g, `M174 734 L192 719 L262 703 L346 696 L380 688 L${r} 672 L${r} 746 L700 750 L560 756 L340 754 L226 748 Z`, css(P.back)); pen(g, `M176 735 L226 748 L340 754 L560 756 L700 750 L${r} 746`, css(mix(P.back, P.light, 0.42)), 4);
      for (const d of ["M286 756 L294 768", "M452 758 L448 770", "M664 754 L672 768", "M676 726 Q704 730 716 748"]) pen(g, d, shadow(0.2), 2.4); const q = rng(66); for (let i = 0; i < 4; i++) dry(g, 330 + i * 130 + q() * 40, 712 + q() * 26, 130 + q() * 90, 11, -0.02, css(i % 2 ? P.shadow : P.light, i % 2 ? 0.06 : 0.17), 840 + i);
      if (P.snowy) cut(g, `M176 733 L192 716 L262 700 L346 693 L380 685 L${r} 669 L${r} 684 Q600 688 400 704 Q280 712 176 733 Z`, css(P.cap));
    }
    function guitar(g, x, y) {
      g.save(); g.translate(x, y); g.rotate(0.2); const c = (d, f) => cut(g, d, f, 0, 0); c(R(-2.6, -64, 5.2, 34, 1), dim("#6B4E37")); c("M-4.6 -75 L4.6 -75 L3.4 -62 L-3.4 -62 Z", dim("#5A4238")); c("M0 0 Q-16 0 -16 -14 Q-16 -21 -11 -24 Q-12 -38 0 -38 Q12 -38 11 -24 Q16 -21 16 -14 Q16 0 0 0 Z", dim("#D08A45")); c("M0 0 Q16 0 16 -14 Q16 -21 11 -24 Q12 -38 0 -38 Q6 -26 5 -20 Q8 -8 0 0 Z", shadow(0.15)); c(E(0, -20, 4.6), dim("#5A4238")); c(R(-6, -9, 12, 3, 1), dim("#5A4238")); g.restore();
    }
    function pot(g, x, y) { cut(g, E(0, 0, 9, 3), shadow(0.16), x, y); cut(g, "M-8 0 L-9 -13 Q-7 -17 0 -17 Q7 -17 9 -13 L8 0 Z M8 -13 L15 -15 L9 -7 Z", dim("#5E7E98"), x, y); pen(g, "M-9 -12 Q-17 -11 -9 -3", dim("#4A6478"), 2, x, y); }
    function sign(g, x, y) {
      const c = (d, f) => cut(g, d, f, x, y); fall(g, x, y + 1, 12, 10); c("M-3.4 4 L-3 -58 L3 -60 L3.6 4 Z", css(P.wood)); c("M20 -54 L-20 -57 L-32 -47 L-20 -37 L20 -38 Z", css(mix(P.wood, P.light, 0.26))); c("M-16 -33 L18 -32 L26 -25 L18 -18 L-16 -20 Z", css(mix(P.wood, P.light, 0.12))); pen(g, "M-18 -48 H14 M-12 -43 H8 M-10 -27 H12", css(mix(P.wood, P.shadow, 0.5), 0.6), 2, x, y); if (P.snowy) c("M-24 -55 Q-4 -64 21 -55 L20 -52 L-20 -54 Z", css(P.cap));
    }
    // Round pads that grow out of each other's edges, the lower ones in front. It never moves, so it is a picture of its own: [left, top, width, height] around its root.
    const PEAR = [-125, -262, 245, 236]; let pearPicture = null;
    function pear(g, x, y) {
      const pads = [[58, -190, 30, 38, 0.3, 1], [-34, -168, 30, 40, -0.42, 1], [14, -196, 26, 34, 0.05, 2], [92, -118, 42, 52, 0.42, 1], [-62, -96, 36, 45, -0.6, 2], [22, -118, 41, 54, 0.02, 0], [64, -44, 46, 54, 0.3, 0], [-22, -40, 46, 54, -0.22, 0]];
      for (const [a, b, w, h, turn, k] of pads) {
        g.save(); g.translate(x + a, y + b); g.rotate(turn); const c = (d, f) => cut(g, d, f, 0, 0), pad = `M0 ${h} C${-w * 0.7} ${h} ${-w} ${h * 0.2} ${-w} ${-h * 0.2} C${-w} ${-h * 0.8} ${-w * 0.5} ${-h} 0 ${-h} C${w * 0.5} ${-h} ${w} ${-h * 0.8} ${w} ${-h * 0.2} C${w} ${h * 0.2} ${w * 0.7} ${h} 0 ${h} Z`;
        c(pad, css(k === 1 ? mix(P.cactus, P.shadow, 0.13) : k ? mix(P.cactus, P.light, 0.08) : P.cactus)); g.save(); g.clip(shape(pad)); sides((sd, q) => c(`M${sd * w * 0.3} ${-h * 1.1} Q${sd * w * 0.8} 0 ${sd * w * 0.1} ${h * 1.1} L${sd * w * 1.2} ${h * 1.1} L${sd * w * 1.2} ${-h * 1.1} Z`, shadow(0.15 * q))); g.restore();
        let d = ""; for (let i = 0; i < 10; i++) { const u = (i % 3 - 1) * 0.5 + (i > 8 ? 0.5 : 0), n = -0.62 + Math.floor(i / 3) * 0.42; d += `M${(u * w - 2).toFixed(1)} ${(n * h - 4).toFixed(1)} L${(u * w).toFixed(1)} ${(n * h).toFixed(1)} L${(u * w + 3).toFixed(1)} ${(n * h - 4).toFixed(1)} `; } pen(g, d, css(mix(P.cactus, P.light, 0.5)), 1.5, 0, 0, 1, 1);
        if (P.snowy) c(`M${-w * 0.86} ${-h * 0.56} Q${-w * 0.5} ${-h * 1.1} 0 ${-h * 1.08} Q${w * 0.5} ${-h * 1.1} ${w * 0.86} ${-h * 0.56} Q${w * 0.4} ${-h * 0.8} 0 ${-h * 0.72} Q${-w * 0.4} ${-h * 0.82} ${-w * 0.86} ${-h * 0.56} Z`, css(P.cap));
        else if (k) for (const u of k === 2 ? [-0.4, 0.34] : [0.05]) { const fx = u * w, fy = -h * (1 - u * u * 0.6) - 5; if (k === 2) { c(`M${fx - 6} ${fy + 7} Q${fx - 8} ${fy - 6} ${fx} ${fy - 7} Q${fx + 8} ${fy - 6} ${fx + 6} ${fy + 7} Z`, dim("#C9486A", 0.42)); } else { for (const q of [-9, 9, 0]) c(E(fx + q, fy - (q ? 1 : 6), 7, 8), dim(q ? "#EE9A5E" : "#F6BE6A", 0.42)); c(E(fx, fy - 1, 4, 3.4), dim("#F7DE86", 0.42)); } }
        g.restore();
      }
    }
    function paintNear(g, v) {
      for (const x of beyond(v, 1010, 260)) if (x > 0) { saguaro(g, x, 700, 0.7 + x % 7 * 0.05); sage(g, x + 60, 712, 1); }
      shelf(g, v); rock(g, 884, 706, 60, 46, -8); saguaro(g, SAGUARO, 706, 1.05); sage(g, 702, 712, 0.86); rock(g, 800, 716, 26, 20, 4);
      sign(g, -336, 728); sage(g, -368, 731, 0.8); sage(g, -311, 733, 0.46);
      cut(g, land(nearY, v), css(P.near)); if (P.snowy) cut(g, strip(nearY, -1, 5, v), css(P.cap)); drifts(g, [[-600, 806, 170], [-150, 798, 110], [380, 806, 150], [640, 850, 180], [-420, 876, 150]]); road(g, nearY, v, mix(P.road, P.near, 0.45));
      const q = rng(97); strokes(g, v, q, 790, 860);
      for (let i = 0; i < 46; i++) { const x = Math.round(lerp(v.l, v.r, q())), y = Math.round(776 + q() * 124); cut(g, E(0, 0, 1.4 + q() * 1.8, 1 + q()), css(i % 3 ? P.rock : P.light, 0.55), x, y, 1, 0); }
      for (const [x, y, w] of [[452, 800, 13], [474, 803, 7]]) rock(g, x, y, w);
      if (v.half < 640) { pearPicture = null; return; }
      const k = g.getTransform().a, [l, t, w, h] = PEAR, c = Object.assign(document.createElement("canvas"), { width: Math.ceil(w * k), height: Math.ceil(h * k) }), m = c.getContext("2d"); m.setTransform(k, 0, 0, k, -l * k, -t * k); pear(m, 0, 0); pearPicture = { c, w: c.width / k, h: c.height / k };
    }

    // ---------- what moves ----------
    // A tumbleweed crosses in front of the arch and away over the plain. It rolls exactly as far as it travels, and hops when it hits a bump.
    const WEED = { r: 19, fill: sprite(E(0, 0, 18), 1, 5), twigs: sprite("M-18 2 Q-8 -20 12 -14 M-12 -14 Q14 -12 16 8 M-16 -6 Q-2 18 17 4 M-6 18 Q-14 0 2 -19 M8 17 Q16 -2 -4 -12 M-13 12 Q4 4 14 -11 M-10 4 Q0 -6 10 2 Q4 10 -10 4", 1, 3), rim: sprite(E(0, 0, 18.4), 1, 6) };
    function tumbleweed(g, t, v) {
      const goal = 1759, slope = 0.082, at = x => (goal - x) * slope / NEAREST, near = at(Math.min(v.l - 50, -900)), turn = VIEW / near / 0.649, far = (near / Math.max(0.12, at(v.r)) - 1) * turn, speed = 130 + 6 * Math.min(60, v.wind || 0), round = far / speed + 13, n = Math.floor((t + 2) / round), u = t + 2 - n * round, d = speed * (u + 0.9 * Math.sin(u * 0.7) * smooth(0, 2, u)); if (d > far || d < 0) return;
      const s = near / (1 + d / turn), x = goal - s * NEAREST / slope, y = HORIZON + s * NEAREST, stride = 128, hop = Math.floor(d / stride), q = d / stride - hop, high = (6 + 34 * rng(hop * 31 + n * 7)() ** 2) * 4 * q * (1 - q);
      dot(g, x, y + s, (17 - high * 0.14) * s, 3.6 * s, shadow(0.17 - high * 0.002)); g.save(); g.translate(x, y - (WEED.r - 1 + high) * s); g.scale(s, s); g.rotate(d / WEED.r); fill(g, WEED.fill, css(mix(P.grass, P.floor, 0.2), 0.75)); g.lineCap = "round"; g.lineWidth = 2.6; g.strokeStyle = css(mix(P.grass, P.trunk, 0.55)); g.stroke(WEED.rim); g.stroke(WEED.twigs); g.restore();
    }
    // A hawk circles in rising air. The circle is level and high above us, so its near side is higher up in the window, and the bird is larger there.
    // Each wing is a flat shape put into perspective from its own two directions: along the body, and out along the wing.
    const HAWK = { body: sprite("M25 0 Q21 -5 12 -5 Q-4 -5 -14 -3 L-33 -9 Q-36 0 -33 9 L-14 3 Q-4 5 12 5 Q21 5 25 0 Z", 1, 1), wing: sprite("M11 0 Q17 26 9 47 L4 53 L2 46 L-3 51 L-3.6 43 L-8.6 46 Q-8 22 -12 0 Z", 1, 1), pale: sprite("M7 6 Q11 24 5 38 L-3 37 Q-4 20 -7 6 Z", 1, 1) };
    function hawk(g, t) {
      const day = 1 - smooth(0.25, 0.6, P.night); if (day <= 0) return; const RING = 0.13, UP = 300, a = t * 0.44, ca = Math.cos(a), sa = Math.sin(a), s = 1 / (1 + RING * sa), look = 0.5, cl = Math.cos(look), sl = Math.sin(look), bank = 0.42, beat = smooth(0.82, 1, Math.sin(t * 0.37)) * Math.sin(t * 13) * 0.42;
      // Directions are [right, up, away]; the last step looks up at them.
      const seen = ([x, y, z]) => [x, z * sl - y * cl], along = seen([-sa, 0, ca]), x = 262 + 46 * Math.sin(t * 0.05) + RING * VIEW * ca * s, y = HORIZON - UP * s + 8 * Math.sin(t * 0.21);
      g.save(); g.globalAlpha = day; g.translate(x, y); g.scale(0.68 * s, 0.68 * s); const dark = dim("#7A4F3E"), mid = dim("#93614A");
      for (const [sd, lift] of [[1, bank + 0.16 + beat], [-1, -bank + 0.16 + beat]]) { const out = seen([sd * ca * Math.cos(lift), Math.sin(lift), sd * sa * Math.cos(lift)]); g.save(); g.transform(along[0], along[1], out[0], out[1], 0, 0); fill(g, HAWK.wing, sd > 0 ? dark : mid); fill(g, HAWK.pale, dim("#E9CDA8")); g.restore(); }
      const side = seen([ca * Math.cos(bank), Math.sin(bank), sa * Math.cos(bank)]), flat = Math.abs(along[0] * side[1] - along[1] * side[0]), k = Math.max(1, 0.5 / Math.max(0.05, flat)); g.transform(along[0], along[1], side[0] * Math.min(k, 2), side[1] * Math.min(k, 2), 0, 0); fill(g, HAWK.body, mid); g.restore();
    }
    // Hot air picks up dust, far off on the plain. Only on warm, clear days.
    function dustDevil(g, t, v) {
      const warm = P.snowy ? 0 : (1 - smooth(0.05, 0.4, P.night)) * smooth(0.4, 0.7, v.shine), round = 34, n = Math.floor((t + 14) / round), q = (t + 14) / round - n, a = warm * smooth(0.1, 0.24, q) * (1 - smooth(0.7, 0.86, q)); if (a < 0.01) return; const x = 30 + 200 * rng(n + 5)() + q * 150, y = 596;
      dot(g, x, y, 20, 3.4, css(P.light, 0.3 * a)); for (let i = 0; i < 17; i++) { const h = i / 16, r = 3 + 13 * Math.pow(h, 1.3); dot(g, x + Math.sin(t * 2.1 - h * 3.4) * (2 + 7 * h) + 13 * h * h, y - 3 - h * 74, r, 3.4 + 2.4 * h, css(mix(P.plain, P.rockHi, 0.5), 0.36 * a * (1 - 0.7 * h))); }
      g.strokeStyle = css(mix(P.plain, P.light, 0.7), 0.6 * a); g.lineWidth = 1.8; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < 6; i++) { const h = (i / 6 + t * 0.12) % 1, r = 3 + 13 * Math.pow(h, 1.3), w = t * 7 + i * 2.4, cx = x + Math.sin(t * 2.1 - h * 3.4) * (2 + 7 * h) + 13 * h * h, cy = y - 3 - h * 74; g.moveTo(cx + r * Math.cos(w), cy + 3 * Math.sin(w)); g.ellipse(cx, cy, r, 3, 0, w, w + 1.5); } g.stroke();
    }
    const SPARKS = [[-548, 402, 1.5], [-512, 350, 1.2], [-468, 418, 1.1], [-446, 336, 1.8], [-398, 372, 1.3], [-356, 336, 1.4], [-330, 412, 1.9], [-288, 390, 1.2], [-402, 452, 1.2], [-236, 440, 1.5], [-520, 462, 1.3]];
    function starsInside(g, t, v, orbX) { const a = P.night * v.shine; if (a > 0.05) for (const [x, y, r] of SPARKS) if (Math.abs(x - orbX) > 74) dot(g, x, y, r, r, `rgba(255,246,226,${(a * (0.66 + 0.34 * Math.sin(t * 1.3 + x))).toFixed(3)})`); }

    // Dry grass in a few clumps, bending with the wind, each blade a little later than the one before.
    const CLUMPS = [[-566, 760, 7, 26], [-548, 764, 5, 18], [-206, 766, 6, 22], [420, 792, 6, 24], [438, 796, 4, 16], [178, 764, 4, 17]];
    function grasses(g, t, v) {
      g.strokeStyle = css(P.grass); g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath(); for (const [x, y, n, h] of CLUMPS) for (let i = 0; i < n; i++) { const lean = (i - (n - 1) / 2) * 4.6, w = Props.gust(x, t, v.wind) * (1.6 + 1.2 * Math.sin(t * 1.7 - i * 0.5 + x)), up = h * (0.7 + 0.3 * Math.sin(i * 2.7 + x)); g.moveTo(x + lean * 0.5, y); g.quadraticCurveTo(x + lean * 0.7 + w * 0.2, y - up * 0.6, x + lean * 1.5 + w * up * 0.09, y - up); } g.stroke();
    }

    // ---------- the cat's cowboy hat, and what the van carries into the desert ----------
    const HAT = { brim: sprite("M-27 -13 Q-21 -9 -11 -10 Q0 -12 11 -10 Q21 -9 27 -13 Q21 -2 0 -3.4 Q-21 -2 -27 -13 Z", 1, 1.4), top: sprite("M-12.6 -9.6 Q-14 -28 -7 -31 Q-3 -31.6 0 -28.4 Q3 -31.6 7 -31 Q14 -28 12.6 -9.6 Q0 -6.4 -12.6 -9.6 Z", 1, 1.4), band: sprite("M-13 -10 L-13.4 -15.4 Q0 -12 13.4 -15.4 L13 -10 Q0 -6.6 -13 -10 Z", 1, 1) };
    function hat(g) { g.save(); g.translate(0.6, -2); g.rotate(0.07); fill(g, HAT.top, dim("#B98352")); fill(g, HAT.band, dim("#4FA3A0")); fill(g, HAT.brim, dim("#CB9763")); dot(g, 0, -11.6, 1.9, 1.9, dim("#F2C94C")); g.restore(); }
    function rack(c) {
      for (const [a, f] of [[-19, "#D9695F"], [-3, "#5E8C61"]]) { c(R(a, -82, 14, 17, 2), f); c(`M${a + 2.4} -79 L${a + 11.6} -68 M${a} 0 Z`, f); c(`M${a + 2} -78.6 L${a + 3.6} -79.6 L${a + 12} -68.6 L${a + 10.4} -67.6 Z M${a + 10.4} -79.6 L${a + 12} -78.6 L${a + 3.6} -67.6 L${a + 2} -68.6 Z`, "rgba(38,58,92,.22)"); c(R(a + 2, -85, 6, 3, 1), "#5E6E78"); }
      c(R(-60, -80, 36, 14, 7), "#E8B75A"); for (const a of [-52, -40, -32]) c(R(a, -80, 3.4, 14), a === -40 ? "#4FA3A0" : "#D9695F"); c(E(-59, -73, 4.6, 7), "#C99A5E"); c(E(-59, -73, 2.2, 3.6), "#8A6E52"); for (const a of [-46, -27]) c(R(a, -81, 1.8, 16, 0.6), "#5E4A3A");
    }

    // ---------- passers-by ----------
    const puffs = list => ({ kick(x, y, dir) { for (let i = 0; i < 4; i++) list.push([x - dir * i * 7, y - 2 - i, 0, dir * (34 + i * 16), 4 + i * 1.6]); }, step(dt) { for (const p of list) { p[2] += dt; p[0] += p[3] * dt * Math.exp(-3 * p[2]); } while (list.length && list[0][2] > 0.9) list.shift(); }, draw(g) { for (const [x, y, a, , r] of list) dot(g, x, y - a * 11, r + a * 12, (r + a * 12) * 0.7, css(mix(P.near, P.light, 0.4), 0.7 * Math.max(0, 1 - a / 0.9))); } });
    const BIRD = {
      body: sprite("M-22 -27 Q-14 -39 4 -38 Q18 -37 21 -29 Q19 -17 4 -15 Q-14 -15 -22 -27 Z", 1, 2), belly: sprite("M20 -30 Q19 -17 4 -15 Q-8 -15 -15 -20 Q6 -20 20 -30 Z", 1, 1), wing: sprite("M10 -34 Q2 -38 -12 -33 L-25 -23 Q-8 -20 4 -24 Q10 -28 10 -34 Z", 1, 1.4), bars: sprite("M-4 -33 L-16 -25 L-13 -24 L0 -32 Z M4 -32 L-7 -23 L-4 -22.6 L7 -30 Z", 1, 0.8),
      tail: sprite("M2 -4 L-46 -6 Q-51 -2 -46 3 L2 5 Z", 1, 1.4), tip: sprite("M-38 -5.6 L-46 -6 Q-51 -2 -46 3 L-38 3.2 Z", 1, 1), neck: sprite("M-8 6 Q-4 -10 2 -22 L13 -20 Q13 -4 8 8 Q0 12 -8 6 Z", 1, 1.4), head: sprite("M-3 -23 Q-3 -34 8 -34 Q17 -33 18 -26 L17 -20 Q8 -15 -1 -18 Z", 1, 1.2), beak: sprite("M16 -29 L37 -24 L36 -21.6 L16 -21.4 Z", 1, 0.8), crest: sprite("M10 -33 L-3 -44 L-2 -37 L-11 -38 L-2 -27 Z", 1, 1)
    };
    // It tears in, stops dead, lets its tail swing up and sink again, runs up to the cat for a good look, and tears off past the van.
    function roadrunner(stage) {
      const Y = CAT.y + 36, Z = 1.06, edge = () => stage.view.ox - stage.view.half, stop = CAT.x - 118, first = () => Math.max(edge() + 110, stop - 330), dust = puffs([]); let x, v, act, time, far, low, tail, crest, plan;
      return passing("ground", () => { x = edge() - 60; v = act = time = far = 0; low = 1; tail = crest = 0; plan = [["dash", first()], ["perk", 1.9], ["dash", stop], ["look", 3.6], ["perk", 1], ["off"]]; }, dt => {
        const [what, arg] = plan[act], go = what === "dash" || what === "off"; time += dt; const left = arg - x;
        // It brakes evenly over the last stretch, so it stops where it means to.
        v = what === "dash" ? Math.min(ease(v, 430, 5, dt), Math.sqrt(Math.max(0, 2 * 1500 * left)) + 12) : what === "off" && time > 0.16 ? ease(v, 520, 4, dt) : 0; x += v * dt; far += v * dt / Z; low = ease(low, go ? 1 : 0, go ? 14 : 9, dt); tail = ease(tail, what === "perk" ? (time < 0.7 ? 1 : 0.1) : what === "look" ? 0.22 : 0, what === "perk" && time < 0.7 ? 12 : 3, dt); crest = ease(crest, what === "perk" || what === "look" && time > 1.4 ? 1 : 0, 9, dt); dust.step(dt);
        if (what === "dash" ? left < 2 : arg != null && time > arg) { act++; time = 0; if (what === "dash") dust.kick(x + 14, Y, 1); else if (plan[act][0] !== "perk" && plan[act][0] !== "look") dust.kick(x - 8, Y, -1); } return what === "off" && x > stage.view.ox + stage.view.half + 90;
      }, (g, t) => {
        dust.draw(g); const brown = dim("#94785E"), dark = dim("#5B4A48"), pale = dim("#F4E6CC"), leg = dim("#7E8CA0"), fast = clamp(v / 300, 0, 1), what = plan[act][0], stride = lerp(34, 92, fast), bob = fast * 3 * Math.sin(far / stride * TAU * 2); g.translate(x, Y); dot(g, 0, 1, 27, 4, shadow(0.17)); g.scale(Z, Z); g.lineCap = "round"; g.lineJoin = "round";
        const step = (hip, off, col) => { const [dx, up] = v > 4 ? foot(far, stride, lerp(0.6, 0.36, fast), off) : [off ? 5 : -4, 0], fx = hip + dx, fy = -1.6 - up * 13 * fast, kx = (hip + fx) / 2 - 5 - up * 4 * fast, ky = (-19 + fy) / 2 - 1; g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(hip, -20 + bob * 0.5); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.moveTo(fx - 3, fy + 0.6); g.lineTo(fx + 7, fy + 0.6 - up * 2); g.stroke(); };
        step(1, 0.5, dim("#5F6B80")); g.save(); g.translate(0, bob); g.rotate(low * 0.1 - 0.12 * (1 - low));
        g.save(); g.translate(-18, -28); g.rotate(0.24 * (1 - low) + tail * 1.12 + (what === "look" ? 0.05 * Math.sin(t * 2.6) : 0)); fill(g, BIRD.tail, dark); fill(g, BIRD.tip, pale); g.restore();
        fill(g, BIRD.body, brown); fill(g, BIRD.belly, pale); fill(g, BIRD.wing, dark); fill(g, BIRD.bars, dim("#C7AE8C"));
        const tilt = what === "look" ? 0.3 * smooth(1.4, 1.6, time) * (1 - smooth(2.3, 2.5, time)) - 0.16 * smooth(2.5, 2.7, time) : what === "perk" ? 0.1 * Math.sin(Math.floor(time * 3) * 2) : 0; g.translate(14, -31); g.rotate(low * 0.86); fill(g, BIRD.neck, brown); for (const [a, b] of [[2, -4], [6, -10], [0, -12], [5, 0]]) dot(g, a, b, 1.3, 2.4, dark);
        g.translate(6, -20); g.rotate(-low * 0.86 + tilt); g.translate(-6, 20); g.save(); g.translate(8, -32); g.rotate(-0.5 * (1 - crest)); g.scale(1, 0.55 + 0.45 * crest); g.translate(-8, 32); fill(g, BIRD.crest, dark); g.restore(); fill(g, BIRD.head, brown); fill(g, BIRD.beak, dim("#5E6472"));
        dot(g, 3, -25, 4, 2, dim("#D9695F")); dot(g, 8, -26.4, 4.4, 3.4, dim("#8CC4D6")); const blink = t % 3.3 < 0.1; dot(g, 10, -26.4, 2.7, blink ? 0.6 : 2.7, dim("#F7DE86", 0.2)); if (!blink) dot(g, 10.6, -26.4, 1.4, 1.5, "#2F2A30"); g.restore(); step(4, 0, leg);
      });
    }
    const DILLO = {
      shell: sprite("M-31 -7 Q-36 -30 -12 -38 Q14 -43 27 -25 Q33 -14 28 -6 Q0 -2 -31 -7 Z", 1, 2), bands: sprite("M-13 -37 Q-20 -22 -16 -6 M-5 -39 Q-11 -22 -8 -5 M3 -39.6 Q-2 -22 0 -5 M11 -38 Q7 -22 8 -5", 1, 1.4), rump: sprite("M-31 -7 Q-36 -30 -12 -38 Q-21 -22 -17 -6 Q-25 -6 -31 -7 Z", 1, 1.4), lip: sprite("M-32 -8 Q0 -3 29 -7 L28 -3.6 Q0 0 -30 -4.6 Z", 1, 1),
      head: sprite("M-5 -8 Q0 -16 11 -13 Q22 -9 34 1 Q36 5 31 6 Q14 9 0 6 Q-7 0 -5 -8 Z", 1, 1.6), ear: sprite("M2 -10 Q-7 -20 -4 -28 Q4 -27 8 -12 Z", 1, 1), tail: sprite("M3 -4 Q-14 -3 -34 9 Q-37 11 -35 12 Q-14 8 2 4 Z", 1, 1.2), rings: sprite("M-7 -3.4 L-6 4 M-14 -1.4 L-12.4 6.6 M-21 1.6 L-19.4 8.4", 1, 0.8)
    };
    // It trundles along nose to the ground, bumps into the cat's stare, jumps straight up as armadillos do, and hurries off.
    function armadillo(stage) {
      const Y = CAT.y + 37, Z = 1.1, edge = () => stage.view.ox + stage.view.half, stop = CAT.x + 172, AIR = 0.62, HIGH = 58, dust = puffs([]), plan = [["walk", stop + 130], ["sniff", 1.7], ["walk", stop], ["sniff", 1.5], ["stare", 1.1], ["jump", AIR], ["shock", 0.55], ["flee"]]; let x, dir, v, act, time, far, nose, squash, first = true;
      return passing("ground", () => { x = first ? Math.min(edge() + 40, 760) : edge() + 60; first = false; dir = -1; v = act = time = far = squash = 0; nose = 1; }, dt => {
        const [what, arg] = plan[act]; time += dt; v = ease(v, what === "walk" ? 62 : what === "flee" ? 230 : 0, what === "flee" ? 5 : 8, dt); x += v * dir * dt; far += v * dt / Z; nose = ease(nose, what === "walk" || what === "sniff" ? 1 : 0, 7, dt); squash = what === "jump" ? 0 : what === "stare" ? ease(squash, time > 0.85 ? 1 : 0, 12, dt) : ease(squash, 0, 8, dt); dust.step(dt);
        if (what === "walk" ? x <= arg : arg != null && time > arg) { act++; time = 0; if (what === "jump") { dir = 1; squash = 1; dust.kick(x, Y, 1); dust.kick(x, Y, -1); } } return what === "flee" && x > edge() + 80;
      }, (g, t) => {
        dust.draw(g); const what = plan[act][0], q = what === "jump" ? time / AIR : 0, high = 4 * HIGH * q * (1 - q), turn = what === "jump" ? -Math.cos(Math.PI * smooth(0.2, 0.85, q)) : dir, shell = dim("#B59A8C"), dark = dim("#8C7168"), skin = dim("#D9BBA2"), fast = clamp(v / 200, 0, 1), stride = lerp(22, 48, fast), bob = Math.abs(Math.sin(far / stride * TAU)) * 1.6 * Math.min(1, v / 50);
        dot(g, x, Y + 1, 34 - high * 0.2, 5 - high * 0.03, shadow(0.17)); g.translate(x, Y - high); g.scale(Z * Math.sign(turn) * Math.max(0.42, Math.abs(turn)) * (1 + squash * 0.1), Z * (1 - squash * 0.17)); g.lineCap = "round";
        const leg = (hip, off, col) => { const [dx, up] = v > 3 ? foot(far, stride, 0.6, off) : [0, 0], out = what === "jump" ? Math.sin(Math.PI * q) * (hip < 0 ? -7 : 7) : 0; g.strokeStyle = col; g.lineWidth = 6.4; g.beginPath(); g.moveTo(hip, -10 - bob); g.lineTo(hip + dx + out, -2.4 - up * 4 + Math.abs(out) * 0.5); g.stroke(); }; for (const [h, o] of [[-15, 0.5], [18, 0.05]]) leg(h, o, dark);
        g.save(); g.translate(0, -bob); g.save(); g.translate(-28, -11); g.rotate((what === "jump" || what === "shock" ? 0.6 : 0) + 0.05 * Math.sin(t * 3)); fill(g, DILLO.tail, skin); g.strokeStyle = dark; g.lineWidth = 1.6; g.stroke(DILLO.rings); g.restore();
        g.save(); g.translate(26, -17); const sniff = what === "sniff" ? 0.06 * Math.sin(t * 15) : 0; g.rotate(0.5 * nose - 0.34 * (1 - nose) + sniff); fill(g, DILLO.ear, dim("#C49C88")); fill(g, DILLO.head, skin); dot(g, 34, 2.6, 2.6, 2.4, "#3B2F2C"); const wide = what === "jump" || what === "shock" || what === "stare" && time > 0.4, blink = !wide && t % 3.7 < 0.12; dot(g, 13, -5, wide ? 3.6 : 2.5, blink ? 0.6 : wide ? 3.9 : 2.9, wide ? "#FBFAF5" : "#2F2A30"); if (wide) dot(g, 13.6, -5, 1.6, 1.8, "#2F2A30"); else if (!blink) dot(g, 13.8, -6, 0.9, 0.9, "#FBFAF5"); g.restore();
        fill(g, DILLO.shell, shell); fill(g, DILLO.rump, dim("#A48A7E")); g.strokeStyle = dark; g.lineWidth = 1.9; g.stroke(DILLO.bands); g.save(); g.clip(DILLO.shell); sides((sd, k) => dot(g, sd * dir * 26, -10, 18, 26, shadow(0.17 * k))); g.restore(); fill(g, DILLO.lip, dark); g.restore(); for (const [h, o] of [[-22, 0], [11, 0.55]]) leg(h, o, skin);
      });
    }

    return {
      van: VAN, cat: CAT, kite: { x: 60, y: 690 }, water: null, guests: { roadrunner, armadillo }, hat, rack,
      lure: () => ({ x: FAR_CACTUS.x + 26, foot: FAR_CACTUS.y - 8, top: FAR_CACTUS.y - 100 }),
      tall: v => [{ l: v.l, r: 10, t: 150 }, { l: 690, r: 840, t: 400 }, { l: 320, r: 660, t: 580 }],
      layers: [{ name: "far", top: 440, bottom: 780, paint: paintFar }, { name: "middle", top: 140, bottom: 800, paint: paintMiddle }, { name: "near", top: 390, bottom: 912, paint: paintNear }],
      after: { far(g, t, v, orbX) { starsInside(g, t, v, orbX); dustDevil(g, t, v); }, middle(g, t, v) { hawk(g, t); tumbleweed(g, t, v); } },
      camp(g, t) { lights(g, t, [VAN.x + 60 * VAN.z, VAN.y - 63 * VAN.z], [SAGUARO - 24, 588]); guitar(g, 436, 706); pot(g, 374, 735); fire(g, t, FIRE.x, FIRE.y); },
      front(g, t, v) { grasses(g, t, v); if (pearPicture) g.drawImage(pearPicture.c, v.ox + v.half - 118 + PEAR[0], 938 + PEAR[1], pearPicture.w, pearPicture.h); }
    };
  }
};
