// The mountain pass: a grassy ledge high above a sea of clouds, and a cable car that crosses the empty air to the big summit.
(window.Places = window.Places || {}).pass = {
  season: "autumn",
  colors: {
    sky1: "- #BDB6E2 #78B4DE #E9CDBE -", sky2: "- #F3CBCB #B9DCEF #F6E0CB -", sky3: "#54549A #FFE6D3 #F1F1E4 #FCE8C8 #F6BE98",
    peak: "#34387A #A79FC6 #7F9FBC #9A9AB4 #6A69A2", peakLit: "#4A4E92 #D9C0CC #A3BCCB #C7B4AE #A98AAC", haze: "#4A4C92 #D8C4D8 #B7D0DF #DDCFCB #A690BC",
    deck: "#6F75BA #FFEDE2 #FFFDF6 #FFF6E4 #F2CFCB", deckLow: "#434A8E #E3B4C6 #B4CFE4 #DEC2B8 #A088B6",
    back: "#4D4778 #DDB794 #CB9B58 #D49C54 #9A7488", near: "#625D90 #EDD3B6 #E2C184 #E8C484 #C6A69E", turf: "#584A74 #CF9C7C #B97F42 #C07E40 #8A6078", path: "#66628E #EBDCCB #E6D6B4 #EBD5AE #BBA2AC",
    stone: "#565A8E #CDC1C8 #B7B7B4 #C2B5AA #8D86A6", larch1: "#5C5078 #E6B67C #E9B04A #ECAA46 #C39172", larch2: "#4C446E #D29A6A #D28F38 #D48A38 #A5735F", grass: "#443F6C #B5906C #A5783A #AC7638 #7C627A"
  },
  guests: {
    dawn: ["marmot", "ibex", "birds", "fox"], day: ["marmot", "ibex", "plane", "birds"], afternoon: ["ibex", "marmot", "birds", "plane"],
    evening: ["ibex", "lanterns", "fox"], night: ["lanterns", "owl", "fox"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, hex, mix, css, rng, sprite, cut, pen, dry, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, fall } = Palette;
    const { WHITE, land, strip, beyond, drifts, fire, lights, smoke, ease, fill, dot, passing, strokes, timeline } = Props;
    const VAN = { x: -405, y: 678, z: 1.5 }, CAT = { x: -136, y: 730 }, POST = { x: -218, y: 706 }, HALL = { x: -665, y: 608 }, LONE = { x: 152, h: 74 }, HOLE = { x: -14, y: 744 };

    // The far edge of the ledge runs down to the right; past it there is only air.
    const edgeY = x => 744 - 176 * smooth(330, -900, x) + 70 * smooth(372, 470, x) + 2.6 * Math.sin(x / 41) + 1.6 * Math.sin(x / 17);
    const nearY = x => 752 + 0.013 * x + 22 * smooth(330, 480, x) - 42 * smooth(540, 760, x) + 3 * Math.sin(x / 104);

    // ---------- far: pale peaks on the horizon of the clouds ----------
    const EYE = 470;
    // [across, up] from the middle of the foot, clockwise from the left; the ridge splits the light side from the dark one.
    const PEAKS = [
      { x: 640, top: 300, w: 250, tone: 0.12, line: "-1 0 L-0.66 -0.3 L-0.5 -0.36 L-0.24 -0.76 L-0.14 -0.8 L0 -1", right: "L0.12 -0.86 L0.3 -0.62 L0.42 -0.6 L0.66 -0.26 L1 0", ridge: "L0.05 -0.74 L-0.05 -0.5 L0.12 -0.24 L0.04 0" },
      { x: 118, top: 388, w: 150, tone: 0.3, line: "-1 0 L-0.6 -0.36 L-0.44 -0.42 L-0.12 -0.94 L0 -1", right: "L0.2 -0.72 L0.36 -0.66 L0.7 -0.24 L1 0", ridge: "L0.08 -0.7 L-0.02 -0.44 L0.1 0" },
      { x: 8, top: 426, w: 104, tone: 0.46, line: "-1 0 L-0.5 -0.5 L-0.3 -0.54 L0 -1", right: "L0.34 -0.6 L0.52 -0.52 L1 0", ridge: "L0.06 -0.6 L-0.04 0" }
    ];
    const at = (d, w, h) => { let odd = true; return d.replace(/-?\d*\.?\d+/g, n => { const q = odd ? n * w : n * h; odd = !odd; return q.toFixed(1); }); };
    function peak(g, { x, top, w, tone, line, right, ridge }) {
      const b = 520, h = b - top, d = s => at(s, w, h), base = mix(P.haze, P.sky3, tone), summit = "0 -1";
      cut(g, `M${d(line)} ${d(right)} Z`, css(base), x, b);
      cut(g, d(`M-0.3 -0.68 L-0.24 -0.76 L-0.14 -0.8 L0 -1 L0.12 -0.86 L0.27 -0.66 L0.17 -0.7 L0.13 -0.56 L0.04 -0.72 L-0.03 -0.5 L-0.1 -0.68 L-0.18 -0.58 L-0.21 -0.7 Z`), css(mix(P.cap, base, 0.3)), x, b);
      sides((sd, q) => cut(g, sd > 0 ? `M${d(summit)} ${d(right)} L${d("0.04 0")} ${d(ridge.split(" L").reverse().map(s => "L" + s.replace(/^L/, "")).join(" "))} Z` : `M${d(line)} ${d(ridge)} Z`, shadow(0.13 * (1 - tone) * q), x, b));
    }
    function paintFar(g, v) {
      for (const [i, x] of beyond(v, 1180, 380).entries()) peak(g, { ...PEAKS[i % 3], x, top: 350 + i * 47 % 80, w: 170 + i * 31 % 70, tone: 0.3 });
      for (const p of PEAKS) peak(g, p);
      cut(g, land(() => EYE + 26, v), css(mix(P.sky3, P.deck, 0.4)), 0, 0, 1, 2);
    }

    // ---------- the sea of clouds ----------
    // Banks from the horizon to the edge at our feet. Each drifts as fast as its distance makes it look: twice as far below eye level is twice as near.
    const BANKS = [[486, 17], [504, 29], [532, 47], [572, 68], [628, 98], [700, 132]].map(([y, size], i, all) => {
      const r = rng(71 + i * 13), puffs = [], add = (w, high, up) => { puffs.push({ x, w, high: size * high, up: w * up, p: r() * TAU }); x += w; }; let x = 0;
      // Heaps, highest and with the biggest puffs in the middle, and long low stretches between them.
      while (x < 1900) {
        for (let k = 1 + r() * 2 | 0; k > 0; k--) add(size * (1.2 + 1.3 * r()), 0.06 * r(), 0.12 + 0.05 * r());
        const n = 4 + r() * 4 | 0, big = 0.6 + 0.5 * r(); for (let j = 0; j < n; j++) add(size * big * (0.6 + 0.75 * Math.sin(Math.PI * (j + 0.5) / n)) * (0.85 + 0.3 * r()), big * 0.72 * Math.sin(Math.PI * j / n), 0.32 + 0.1 * r());
      }
      return { y, size, puffs, span: x, speed: (y - EYE) * 0.075, low: (all[i + 1] ? all[i + 1][0] : 860) + size * 0.9, near: i / (all.length - 1), i };
    });
    function bank(g, b, t, v) {
      const from = v.l - 30, to = v.r + 30, path = new Path2D(), lift = 3 + (1 - v.shine) * b.size * 0.16; let on = false, x = (t * b.speed + b.i * 397) % b.span; while (x > from) x -= b.span;
      const top = (X, p) => b.y - lift - p.high - b.size * 0.075 * Math.sin(X * 1.9 / b.size - t * 0.42 + b.i) - b.size * 0.05 * Math.sin(X * 0.7 / b.size + t * 0.27);
      for (let i = 0; x < to; i++) {
        const n = b.puffs.length, p = b.puffs[i % n], next = b.puffs[(i + 1) % n]; if (x + p.w < from) { x += p.w; continue; }
        const y = top(x, p), y1 = top(x + p.w, next), up = p.up * (1 + 0.14 * Math.sin(t * 0.36 + p.p)); if (!on) { on = true; path.moveTo(x, b.low); path.lineTo(x, y); }
        path.bezierCurveTo(x - p.w * 0.07, y - up * 1.28, x + p.w * 1.07, y1 - up * 1.28, x + p.w, y1); x += p.w;
      }
      path.lineTo(x, b.low); path.closePath();
      const lip = mix(P.sky3, P.deck, 0.5 + 0.5 * b.near), body = mix(P.sky3, mix(P.deck, P.deckLow, 0.36), 0.42 + 0.58 * b.near), low = mix(P.sky3, mix(P.deck, P.deckLow, 0.8), 0.46 + 0.54 * b.near), shade = g.createLinearGradient(0, b.y - b.size * 0.6, 0, b.y + b.size * 1.1);
      shade.addColorStop(0, css(body)); shade.addColorStop(1, css(low)); fill(g, path, css(lip)); g.save(); g.translate((1 - 2 * P.right) * b.size * -0.05, b.size * 0.1); fill(g, path, shade); g.restore();
    }

    // ---------- middle: the summit ----------
    const TOP = "424 176", LEFT = "M150 650 L182 584 L204 560 L214 516 L236 494 L246 446 L264 424 L268 386 L284 356 L288 330 L346 326 L358 300 L374 282 L384 240 L402 216 L412 186 L424 176";
    const RIGHT = "L436 194 L444 230 L462 252 L472 292 L492 312 L502 352 L516 340 L528 304 L542 336 L548 384 L572 412 L582 456 L612 488 L630 540 L668 592 L700 650", RIDGE = "480 650 L450 548 L466 488 L432 430 L448 366 L420 318 L436 262 L416 222";
    const upRidge = RIDGE.split(" L"), downRidge = [...upRidge].reverse().join(" L"), PIER = { x: 308, y: 327 };
    function summit(g) {
      const c = (d, f) => cut(g, d, f, 0, 0), rock = css(P.peak), snow = css(P.cap); c(`${LEFT} ${RIGHT} Z`, rock);
      c(`${LEFT} L${downRidge} Z`, css(P.peakLit, 0.34));
      // Big blocks of rock, then the snow that lies between them.
      for (const [d, a] of [["M268 386 L300 372 L330 402 L306 452 L330 512 L286 590 L204 560 L214 516 L236 494 L246 446 L264 424 Z", 0.1], ["M346 326 L372 352 L360 412 L392 470 L372 560 L340 640 L300 640 L346 540 L326 470 L340 410 L322 366 Z", 0.12], ["M492 312 L486 372 L512 420 L496 500 L540 560 L560 640 L500 640 L486 560 L460 520 L480 440 L462 390 Z", 0.12], ["M548 384 L540 440 L572 500 L584 580 L640 640 L668 592 L630 540 L612 488 L582 456 L572 412 Z", 0.1]]) c(d, shadow(a));
      c(`M${TOP} L436 194 L444 230 L462 252 L470 284 L462 276 L456 302 L446 280 L438 330 L428 292 L420 318 L412 286 L404 330 L396 288 L386 312 L380 280 L366 296 L374 282 L384 240 L402 216 L412 186 Z`, snow);
      for (const d of ["M398 330 L410 316 L402 372 L388 408 L392 442 L376 482 L380 438 L374 414 L390 370 Z", "M474 322 L488 330 L480 368 L492 398 L486 440 L474 402 L464 372 Z", "M288 352 L322 344 L340 352 L316 364 L296 392 L300 420 L282 446 L284 404 L272 392 Z", "M528 306 L538 336 L532 330 L526 352 L518 340 Z", "M440 452 L452 474 L436 516 L446 552 L424 586 L426 540 L416 510 Z", "M556 430 L574 452 L580 486 L566 474 L560 500 L550 462 Z", "M340 520 L356 506 L350 546 L330 582 Z", "M508 512 L526 536 L534 574 L518 556 Z"]) c(d, snow);
      sides((sd, q) => {
        c(sd > 0 ? `M${TOP} ${RIGHT} L${RIDGE} Z` : `${LEFT} L${downRidge} Z`, shadow(0.3 * q));
        // A warm rim of light down the side the sun is on.
        c(sd > 0 ? "M424 176 L412 186 L402 216 L384 240 L374 282 L358 300 L364 304 L382 288 L392 246 L408 222 L418 194 Z M288 330 L284 356 L268 386 L264 424 L246 446 L252 448 L271 428 L275 389 L290 359 L294 333 Z" : "M424 176 L436 194 L444 230 L462 252 L472 292 L492 312 L502 352 L494 350 L484 318 L465 296 L455 257 L438 234 L431 200 Z M528 304 L542 336 L548 384 L572 412 L582 456 L576 458 L565 417 L542 389 L536 340 Z", css(mix(P.light, hex("#FFC98A"), 0.45), (0.62 - 0.3 * P.night) * q));
      });
      hut(g);
    }
    // The upper station: the same hall as ours, as small as the distance makes it.
    function hut(g) {
      const { x, y } = PIER, c = (d, f) => cut(g, d, f, x, y, 1, 2); if (P.night > 0.05) halo(g, x + 16, y - 12, 34, LAMP, 0.7 * P.night);
      c("M4 4 L4 -20 L32 -20 L32 4 Z", css(P.wall)); c("M-8 -18 L18 -34 L40 -18 L36 -15 L-6 -15 Z", css(P.roof)); c(R(4, -5, 28, 8), css(P.stone)); for (const a of [9, 21]) c(R(a, -14, 6, 6, 1), css(mix(P.window, WHITE, 0.15)));
      sides((sd, q) => c(R(sd > 0 ? 22 : 4, -20, 10, 23), shadow(0.16 * q))); c("M-10 3 L6 3 L6 7 L-6 7 Z", css(P.stone)); pen(g, "M34 -18 V-46", css(P.trunk), 1.6, x, y, 1, 1); if (P.snowy) c("M-6 -20 L18 -37 L39 -20 Q28 -24 18 -22 Q6 -24 -6 -20 Z", css(P.cap));
    }

    // ---------- the cable car ----------
    // A straight line across the valley as seen from here, FAR times as far away at the summit, and hanging down by SAG in the middle.
    const FAR = 3.6, SAG = 165, FROM = { x: HALL.x + 64, y: HALL.y - 160 }, TO = { x: PIER.x - 3, y: PIER.y - 17 }, LANE = 12, GO = 34, WAIT = 7;
    const cable = (u, lane) => { const z = 1 + u * (FAR - 1); return [lerp(FROM.x, TO.x * FAR, u) / z, EYE + (lerp(FROM.y - EYE, (TO.y - EYE) * FAR, u) + SAG * 4 * u * (1 - u) - lane * LANE) / z, 1 / z]; };
    const ROPES = [1, 0].map(lane => { const up = [], down = []; for (let i = 0; i <= 60; i++) { const [x, y, z] = cable((i / 60) ** 1.4, lane); up.push(`${x.toFixed(2)} ${(y - 1.35 * z).toFixed(2)}`); down.unshift(`${x.toFixed(2)} ${(y + 1.35 * z).toFixed(2)}`); } return new Path2D(`M${up.join(" L")} L${down.join(" L")} Z`); });
    // Speeds up from nothing, goes on evenly, and slows down again: distance 0 to 1 over time 0 to 1.
    const RAMP = 0.16, glide = q => { const go = 1 / (1 - RAMP), f = y => go * RAMP * (y * y * y - y * y * y * y / 2); return q < RAMP ? f(q / RAMP) : q > 1 - RAMP ? 1 - f((1 - q) / RAMP) : go * (q - RAMP / 2); };
    const pull = q => q < RAMP ? 6 * (q / RAMP) * (1 - q / RAMP) : q > 1 - RAMP ? -6 * ((1 - q) / RAMP) * (1 - (1 - q) / RAMP) : 0;
    const trip = t => { const k = t + 14, n = Math.floor(k / (GO + WAIT)), q = Math.min(1, (k - n * (GO + WAIT)) / GO); return { u: n % 2 ? 1 - glide(q) : glide(q), push: (n % 2 ? -1 : 1) * pull(q) }; };
    const CABIN = { box: sprite(R(-23, 24, 46, 35, 8), 1, 2), roof: sprite("M-22 28 Q-20 21 -12 21 L12 21 Q20 21 22 28 Z", 1, 1), wins: sprite(`${R(-19, 30, 11, 13, 2.5)} ${R(-5.5, 30, 11, 13, 2.5)} ${R(8, 30, 11, 13, 2.5)}`, 1, 1), stripe: sprite(R(-23, 47, 46, 4), 1, 1), arm: sprite("M-2 0 L2 0 L2 14 L10 22 L6 24 L0 17 L-6 24 L-10 22 L-2 14 Z", 1, 1), truck: sprite(`${R(-13, -5, 26, 5, 2)} ${E(-9, -3, 3.4)} ${E(9, -3, 3.4)}`, 1, 1) };
    function cabin(g, t, u, push, lane) {
      const [x, y, z] = cable(u, lane), [a, b] = cable(Math.min(1, u + 0.004), lane), [c, d] = cable(Math.max(0, u - 0.004), lane), iron = css(mix(hex("#4B5A62"), P.haze, 0.5 * u)), body = mix(mix(hex(lane ? "#F2C94C" : "#D9695F"), P.shadow, 0.35 * P.night), P.haze, 0.3 * u);
      g.save(); g.translate(x, y); g.scale(z, z); if (P.night > 0.05) halo(g, 0, 38, 44, LAMP, 0.55 * P.night);
      g.save(); g.rotate(Math.atan2(b - d, a - c)); fill(g, CABIN.truck, iron); g.restore();
      // It hangs from the cable: level when it runs evenly, left behind a little when it is pulled away.
      g.rotate(0.05 * push + 0.018 * Math.sin(t * 1.25 + lane * 2)); fill(g, CABIN.arm, iron); fill(g, CABIN.roof, iron); fill(g, CABIN.box, css(body)); fill(g, CABIN.stripe, css(mix(mix(hex("#FBFAF5"), P.shadow, 0.35 * P.night), P.haze, 0.3 * u))); fill(g, CABIN.wins, css(mix(P.window, WHITE, 0.2)));
      sides((sd, q) => { g.save(); g.clip(CABIN.box); g.fillStyle = shadow(0.17 * q); g.fillRect(sd > 0 ? 9 : -24, 22, 15, 40); g.restore(); }); g.restore();
    }
    function cableCar(g, t) {
      const { u, push } = trip(t), wire = css(mix(P.trunk, P.shadow, 0.3), 0.9); cabin(g, t, 1 - u, -push, 1); fill(g, ROPES[0], wire); cabin(g, t, u, push, 0); fill(g, ROPES[1], wire);
    }

    // ---------- an eagle on the rising air ----------
    // It circles level, well above our eyes, leaning into the turn. Worked out in space first, then seen in perspective.
    const WINGS = [[0.24, 0.05], [0.34, 0.42], [0.22, 0.78], [0.08, 1], [0, 0.96], [-0.03, 0.9], [-0.08, 0.88], [-0.12, 0.66], [-0.22, 0.4], [-0.2, 0.05]], BODY = [[0.5, 0], [0.4, 0.06], [0.1, 0.085], [-0.3, 0.05], [-0.52, 0.13], [-0.54, -0.13], [-0.3, -0.05], [0.1, -0.085], [0.4, -0.06]];
    function eagle(g, t) {
      const a = t * 0.27, day = 1 - smooth(0.35, 0.7, P.night); if (day <= 0 || P.snowy) return;
      const lean = 0.62, size = 27, high = 116 + 10 * Math.sin(t * 0.09), k = 430, cx = -84 + 60 * Math.sin(t * 0.031), beat = Math.max(0, Math.sin(t * 0.21) - 0.86) * 7 * Math.sin(t * 9), fx = -Math.sin(a), fz = Math.cos(a), ix = -Math.cos(a), iz = -Math.sin(a), c = Math.cos(lean), s = Math.sin(lean);
      const see = (f, w, up) => { const X = cx * 0.8 + 112 * Math.cos(a) + size * (fx * f + (ix * c) * w + ix * s * up), H = high + size * (-s * w + c * up), Z = k + 112 * Math.sin(a) + size * (fz * f + iz * c * w + iz * s * up); return [X * k / Z, EYE - H * k / Z]; };
      g.save(); g.globalAlpha = day; g.fillStyle = css(mix(hex("#6B5142"), P.haze, 0.22));
      for (const sd of [-1, 1]) { g.beginPath(); for (const [f, w] of WINGS) g.lineTo(...see(f, sd * w, w * (0.13 + beat * w))); g.closePath(); g.fill(); }
      g.beginPath(); for (const [f, w] of BODY) g.lineTo(...see(f, w, 0)); g.closePath(); g.fill(); dot(g, ...see(0.47, 0, 0.02), 2.6, 2.4, css(mix(hex("#E8C48A"), P.haze, 0.15))); g.restore();
    }

    // ---------- near: the ledge ----------
    function larch(g, x, y, h, col, seed = 1, tiers = h > 240 ? 9 : h > 100 ? 7 : 5) {
      const r = rng(seed), step = h * 0.86 / tiers; if (h > 60) fall(g, x, y + 3, h * 0.17, h * 0.12); cut(g, `M${-h * 0.028} ${h * 0.02} L${-h * 0.012} ${-h * 0.8} L${h * 0.012} ${-h * 0.8} L${h * 0.03} ${h * 0.02} Z`, css(P.trunk), x, y);
      for (let i = tiers - 1; i >= 0; i--) {
        const w = h * (0.045 + 0.185 * (i + 1) / tiers), a = w * (0.86 + 0.24 * r()), b = w * (0.86 + 0.24 * r()), top = -h + i * step, low = top + step * 1.72, dip = step * 0.3, tone = i % 2 ? mix(col, P.shadow, 0.07) : col;
        const half = (sd, q) => `Q${sd * q * 0.3} ${top + step * 0.7} ${sd * q} ${low} Q${sd * q * 0.8} ${low - dip * 0.5} ${sd * q * 0.62} ${low + dip * 0.7} Q${sd * q * 0.4} ${low - dip * 0.4} ${sd * q * 0.22} ${low + dip} L0 ${low + dip * 0.4}`; cut(g, `M0 ${top} ${half(1, a)} L0 ${top} ${half(-1, b)} Z`, css(tone), x, y);
        if (P.snowy) cut(g, `M0 ${top - 1} Q${a * 0.24} ${top + step * 0.6} ${a * 0.6} ${top + step * 1.12} Q${a * 0.3} ${top + step * 0.86} 0 ${top + step * 1.1} Q${-b * 0.3} ${top + step * 0.86} ${-b * 0.6} ${top + step * 1.12} Q${-b * 0.24} ${top + step * 0.6} 0 ${top - 1} Z`, css(P.cap), x, y);
        else if (h > 100) pen(g, `M${-b * 0.5} ${low - step * 0.36} L${-b * 0.66} ${low - step * 0.12} M${a * 0.2} ${low - step * 0.5} L${a * 0.34} ${low - step * 0.18}`, css(mix(col, P.light, 0.32)), h * 0.009, x, y);
        sides((sd, q) => cut(g, `M0 ${top} ${half(sd, sd > 0 ? a : b)} Z`, shadow(0.17 * q), x, y));
      }
    }
    // A slab of rock, taller than wide, with a top a goat could stand on.
    function tooth(g, x, y, w, h, lean) {
      const c = (d, f) => cut(g, d, f, x, y), L = lean * h; c(`M${-w} 30 L${-w * 0.8 + L * 0.5} ${-h * 0.5} L${-w * 0.5 + L} ${-h} L${w * 0.44 + L} ${-h * 0.95} L${w * 0.7 + L * 0.5} ${-h * 0.46} L${w} 30 Z`, css(P.stone));
      sides((sd, q) => c(sd > 0 ? `M${w * 0.1 + L} ${-h * 0.97} L${w * 0.44 + L} ${-h * 0.95} L${w * 0.7 + L * 0.5} ${-h * 0.46} L${w} 30 L${w * 0.1} 30 L${w * 0.26 + L * 0.5} ${-h * 0.4} Z` : `M${-w} 30 L${-w * 0.8 + L * 0.5} ${-h * 0.5} L${-w * 0.5 + L} ${-h} L${-w * 0.1 + L} ${-h * 0.98} L${-w * 0.3 + L * 0.5} ${-h * 0.4} L${-w * 0.2} 30 Z`, shadow(0.24 * q)));
      pen(g, `M${-w * 0.4 + L * 0.7} ${-h * 0.7} L${w * 0.1 + L * 0.6} ${-h * 0.6} M${-w * 0.2 + L * 0.3} ${-h * 0.3} L${w * 0.4 + L * 0.2} ${-h * 0.22}`, shadow(0.16), 2, x, y); if (P.snowy) c(`M${-w * 0.56 + L} ${-h + 3} Q${L} ${-h - 9} ${w * 0.5 + L} ${-h * 0.95 + 3} Q${w * 0.1 + L} ${-h + 6} ${-w * 0.56 + L} ${-h + 3} Z`, css(P.cap));
    }
    const PERCH = { x: 268, y: 690 };
    function teeth(g) { tooth(g, 348, 746, 25, 44, 0.16); tooth(g, PERCH.x - 4, 748, 34, 58, 0.06); tooth(g, 316, 752, 26, 84, 0.1); tooth(g, 226, 750, 20, 26, -0.1); }
    function hall(g) {
      const { x, y } = HALL, c = (d, f) => cut(g, d, f, x, y, 1, 5), wood = css(mix(P.wood, P.wall, 0.12)), dark = css(mix(P.trunk, P.shadow, 0.14)), glass = css(P.window), r = rng(9); fall(g, x, y + 2, 76, 34);
      if (P.night > 0.05) { halo(g, x, y - 106, 90, LAMP, 0.3 * P.night); halo(g, x + 64, y - 120, 60, LAMP, 0.4 * P.night); }
      c("M-64 10 L-60 -58 L52 -58 L56 10 Z", css(P.stone)); for (let i = 0; i < 18; i++) c(R(-58 + r() * 96, -54 + Math.floor(r() * 5) * 11.4, 14 + r() * 8, 8, 2), i % 3 ? shadow(0.08) : css(P.light, 0.22));
      c(R(-60, -166, 112, 108, 1), wood); pen(g, "M-58 -150 H50 M-58 -134 H50 M-58 -118 H50 M-58 -102 H50 M-58 -86 H50 M-58 -70 H50", shadow(0.12), 2, x, y); c("M-60 -164 L-4 -200 L52 -164 Z", wood);
      sides((sd, q) => { c(R(sd > 0 ? 18 : -60, -166, 34, 108), shadow(0.14 * q)); c(sd > 0 ? "M22 10 L22 -58 L52 -58 L56 10 Z" : "M-64 10 L-60 -58 L-32 -58 L-32 10 Z", shadow(0.16 * q)); });
      for (const a of [-46, -14, 18]) { c(R(a - 2, -128, 26, 30, 2), css(mix(P.wall, WHITE, 0.3))); c(R(a, -126, 22, 26, 1), glass); pen(g, `M${a + 11} -126 V-100 M${a} -114 H${a + 22}`, css(mix(P.wall, WHITE, 0.3)), 1.8, x, y); } c(R(-46, -92, 88, 5, 1), dark); for (let i = 0; i < 6; i++) c(`${E(-40 + i * 15, -94, 6, 5)}`, dim(i % 2 ? "#D9695F" : "#E98AA8"));
      c("M-40 8 L-40 -28 Q-26 -44 -12 -28 L-12 8 Z", dark); c(E(-17, -10, 2), css(P.window)); c("M10 -20 L10 -36 Q21 -46 32 -36 L32 -20 Z", glass); pen(g, "M21 -42 V-20", dark, 2, x, y);
      // The landing where the cabins stop, half inside, under the end of the roof.
      c("M50 -62 L58 -62 L98 -86 L88 -88 Z M50 -34 L57 -34 L76 -88 L68 -88 Z", dark); c("M48 -94 L110 -94 L110 -84 L48 -84 Z", css(mix(P.wood, P.shadow, 0.2))); c("M48 -94 L110 -94 L110 -91 L48 -91 Z", css(mix(P.wood, P.light, 0.3))); c("M48 -174 L112 -168 L112 -162 L48 -164 Z", dark);
      c("M-82 -156 L-4 -212 L118 -172 L113 -160 L-4 -198 L-75 -146 Z", css(P.roof)); c("M-82 -156 L-4 -212 L118 -172 L117 -168 L-4 -207 L-80 -152 Z", css(mix(P.roof, P.light, 0.24)));
      if (P.snowy) c("M-84 -158 L-4 -217 L114 -172 Q90 -176 66 -184 Q40 -190 18 -198 Q-4 -206 -20 -196 Q-40 -180 -56 -172 Q-70 -160 -84 -158 Z", css(P.cap)); pen(g, "M-4 -210 V-240", dark, 2.6, x, y);
    }
    function signpost(g) {
      const { x, y } = POST, c = (d, f) => cut(g, d, f, x, y, 1, 3), wood = css(P.wood); fall(g, x, y + 2, 14, 12); c("M-5 6 L-3 -104 L4 -105 L5 6 Z", css(mix(P.wood, P.shadow, 0.2)));
      for (const [d, f] of [["M-10 -98 L40 -101 L50 -92 L41 -83 L-10 -82 Z", dim("#F4ECDB")], ["M10 -78 L-34 -76 L-44 -68 L-34 -60 L10 -61 Z", dim("#D9695F")], ["M-8 -56 L34 -58 L42 -50 L34 -42 L-8 -41 Z", wood]]) c(d, f); pen(g, "M0 -91 H32 M-28 -68 H2 M0 -49 H26", css(P.trunk, 0.5), 2.2, x, y, 1, 1); if (P.snowy) c("M-7 -104 Q0 -113 7 -104 Z M-10 -98 Q14 -106 41 -101 L40 -98 Z M10 -78 Q-12 -83 -34 -76 L-32 -74 Z", css(P.cap));
    }
    const boulder = (g, x, y, w) => { fall(g, x, y + 2, w * 1.05, w * 0.3); cut(g, `M${-w} 3 L${-w * 0.86} ${-w * 0.4} L${-w * 0.3} ${-w * 0.7} L${w * 0.4} ${-w * 0.62} L${w * 0.9} ${-w * 0.22} L${w} 3 Z`, css(P.stone), x, y); sides((sd, q) => cut(g, sd > 0 ? `M${w} 3 L${w * 0.9} ${-w * 0.22} L${w * 0.4} ${-w * 0.62} L${w * 0.2} ${-w * 0.2} L${w * 0.3} 3 Z` : `M${-w} 3 L${-w * 0.86} ${-w * 0.4} L${-w * 0.3} ${-w * 0.7} L${-w * 0.24} ${-w * 0.2} L${-w * 0.4} 3 Z`, shadow(0.2 * q), x, y)); if (P.snowy) cut(g, `M${-w * 0.84} ${-w * 0.42} Q${-w * 0.2} ${-w * 0.94} ${w * 0.7} ${-w * 0.42} Q0 ${-w * 0.5} ${-w * 0.84} ${-w * 0.42} Z`, css(P.cap), x, y); };
    let rocks = Infinity;
    function paintNear(g, v) {
      rocks = v.half >= 640 ? v.ox + v.half - 200 : Infinity;
      teeth(g); cut(g, land(edgeY, v), css(P.back)); cut(g, strip(edgeY, -1, 5, v), css(P.snowy ? P.cap : mix(P.back, P.light, 0.36)));
      const r = rng(47); for (let i = 0; i < 34; i++) { const x = Math.round(lerp(v.l, 330, r())), y = edgeY(x) + 14 + r() * (nearY(x) - edgeY(x)), w = 16 + r() * 30; if (x > -640 && x < -300 && y < 690 || y > nearY(x)) continue; cut(g, `M${-w} 0 Q${-w * 0.6} ${-w * 0.3} 0 ${-w * 0.26} Q${w * 0.7} ${-w * 0.28} ${w} 0 Q0 ${w * 0.2} ${-w} 0 Z`, css(i % 3 ? P.turf : mix(P.back, P.light, 0.3), i % 3 ? 0.55 : 0.6), x, Math.round(y)); }
      for (let i = 0; i < 4; i++) dry(g, -760 + i * 260, 660 + i * 22, 190 + r() * 90, 12, 0.13 - i * 0.02, css(i % 2 ? P.light : P.shadow, i % 2 ? 0.15 : 0.06), 740 + i);
      for (const [i, x] of beyond(v, 960, 96).entries()) if (x < 0) larch(g, x, edgeY(x) + 12 + i % 3 * 9, 120 + i * 37 % 90, i % 2 ? P.larch1 : P.larch2, 60 + i);
      hall(g); larch(g, -548, 632, 104, P.larch2, 5); larch(g, -510, 640, 138, P.larch1, 4);
      cut(g, `M${v.l} 700 Q-640 674 -450 667 Q-306 661 -279 678 Q-275 694 -325 698 Q-545 708 ${v.l} 746 Z`, css(P.path)); cut(g, `M${v.l} 714 Q-640 688 -460 681 Q-545 696 ${v.l} 724 Z`, shadow(0.07));
      { const { x, y } = HALL; pen(g, "M58 -94 V-112 M74 -94 V-112 M91 -94 V-112 M107 -94 V-113 M56 -112 H109", css(mix(P.trunk, P.shadow, 0.14)), 2.6, x, y, 1, 3); }
      signpost(g); larch(g, LONE.x, edgeY(LONE.x) + 5, LONE.h, P.larch2, 8); boulder(g, 66, 741, 15); boulder(g, 88, 744, 9); boulder(g, -338, 722, 12);
      cut(g, "M-30 4 Q-26 -14 0 -15 Q26 -13 32 4 Z", css(mix(P.back, P.shadow, 0.16)), HOLE.x, HOLE.y); cut(g, E(0, -3, 17, 9), css(mix(P.trunk, P.shadow, 0.45)), HOLE.x, HOLE.y);
      cut(g, land(nearY, v), css(P.near)); cut(g, strip(nearY, -1, 4, { l: 380, r: v.r }), css(P.snowy ? P.cap : mix(P.near, P.light, 0.4))); drifts(g);
      strokes(g, v, rng(97), 786, 760);
      if (v.half >= 640) crag(g, v.ox + v.half); if (v.half >= 740) larch(g, v.ox - v.half + 4, 744, 372, P.larch1, 21);
    }
    function crag(g, x) {
      const c = (d, f) => cut(g, d, f, x, 0); c("M-268 930 L-246 868 L-206 852 L-188 806 L-140 790 L-122 742 L-84 728 L-62 690 L-20 676 L70 660 L70 930 Z", css(P.stone));
      for (const [d, a] of [["M-206 852 L-176 860 L-150 930 L-268 930 L-246 868 Z", 0.1], ["M-140 790 L-106 812 L-96 870 L-120 930 L-60 930 L-52 850 L-80 790 L-122 742 Z", 0.12], ["M-62 690 L-30 720 L-24 800 L10 930 L70 930 L70 760 L10 700 L-20 676 Z", 0.1]]) c(d, shadow(a));
      sides((sd, q) => c(sd > 0 ? "M-188 806 L-140 790 L-150 832 L-196 846 L-206 852 Z M-122 742 L-84 728 L-92 772 L-136 786 Z M-20 676 L70 660 L70 930 L20 930 L0 780 Z" : "M-268 930 L-246 868 L-206 852 L-188 806 L-140 790 L-122 742 L-84 728 L-62 690 L-46 700 L-66 744 L-104 758 L-122 806 L-170 822 L-190 870 L-226 884 L-240 930 Z", shadow(0.17 * q)));
      for (const d of ["M-250 870 Q-226 850 -204 852 L-190 858 Q-220 862 -250 876 Z", "M-192 808 Q-166 788 -138 790 L-128 798 Q-160 800 -192 814 Z", "M-126 744 Q-104 726 -82 728 L-72 736 Q-100 738 -126 750 Z", "M-66 692 Q-30 670 70 658 L70 674 Q0 680 -66 700 Z"]) c(d, css(P.snowy ? P.cap : mix(P.turf, P.back, 0.4)));
    }

    // ---------- what moves on the ledge ----------
    function wheel(g, t) {
      const x = FROM.x - 22, y = FROM.y + 2, a = trip(t).u * 90; g.save(); g.translate(x, y); dot(g, 0, 0, 11, 11, css(mix(P.trunk, P.shadow, 0.3))); dot(g, 0, 0, 8, 8, dim("#D9A04C")); g.rotate(a); g.strokeStyle = css(mix(P.trunk, P.shadow, 0.3)); g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 3; i++) { const q = i * Math.PI / 3; g.moveTo(-Math.cos(q) * 8, -Math.sin(q) * 8); g.lineTo(Math.cos(q) * 8, Math.sin(q) * 8); } g.stroke(); g.restore();
    }
    // Now and then the clouds reach the edge and a wisp runs over the grass before it thins out.
    const WISP = sprite(`${E(-70, 0, 66, 12)} ${E(-20, -8, 54, 17)} ${E(46, -3, 70, 14)} ${E(96, 2, 48, 8)}`, 1, 10);
    function wisp(g, t) {
      const q = (t + 12) % 27 / 15; if (q > 1) return; const x = lerp(-10, 240, q); g.save(); g.translate(x, edgeY(x) + lerp(6, 0, q)); g.rotate(0.08 * (1 - q)); g.scale(0.7 + 0.8 * q, 0.6 + 0.7 * q); fill(g, WISP, css(P.deck, 0.62 * Math.sin(Math.PI * Math.pow(q, 0.7)))); g.restore();
    }
    const nr = rng(15), NEEDLES = Array.from({ length: 15 }, (_, i) => ({ x: i < 8 ? 40 + nr() * 60 : 260 + nr() * 70, own: i < 8, y: i < 8 ? 420 + nr() * 200 : 520 + nr() * 60, d: 7 + nr() * 5, p: nr() * TAU, at: nr() }));
    // Needles are light: they sink slowly and go a long way with the wind.
    function needles(g, t, v) {
      g.strokeStyle = css(P.larch1); g.lineWidth = 2; g.lineCap = "round"; g.beginPath();
      for (const n of NEEDLES) { if (n.own && v.half < 740) continue; const q = (t / n.d + n.at) % 1, from = n.own ? v.ox - v.half + n.x : -840 + n.x, x = from + q * (150 + 5 * (v.wind || 0)) + Math.sin(t * 1.3 + n.p) * 9, y = lerp(n.y, 748, q), a = Math.sin(t * 1.7 + n.p) * 1.1, s = 4.6 * Math.min(1, q * 9, (1 - q) * 9); g.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.stroke();
    }
    const STAR = sprite(Array.from({ length: 7 }, (_, i) => { const a = i * TAU / 7, c = Math.cos(a), s = Math.sin(a); return `M0 0 Q${(c * 7 - s * 4.4).toFixed(1)} ${(s * 5 + c * 3.2).toFixed(1)} ${(c * 14).toFixed(1)} ${(s * 10).toFixed(1)} Q${(c * 7 + s * 4.4).toFixed(1)} ${(s * 5 - c * 3.2).toFixed(1)} 0 0 Z`; }).join(" "), 1, 1), BELL = sprite("M-5 4 Q-7 -8 -13 -15 L-6 -13 L0 -19 L6 -13 L13 -15 Q7 -8 5 4 Z", 1, 1);
    const FLOWERS = [[-232, 858, 26, -8, 0], [-216, 852, 38, 2, 0], [-168, 796, 24, -10, 1], [-150, 792, 34, 0, 1], [-134, 792, 22, 9, 1], [-104, 732, 30, -9, 0], [-86, 730, 42, 3, 0], [-44, 684, 24, -6, 1], [-26, 680, 32, 5, 1], [-190, 850, 24, 12, 0]];
    function front(g, t, v) {
      needles(g, t, v); if (v.half < 640) return; const bx = v.ox + v.half; g.lineCap = "round";
      FLOWERS.forEach(([a, y, h, lean, kind], i) => {
        const x0 = bx + a, x = x0 + lean + Math.sin(t * 1.1 + i * 1.3) * h * 0.06, y1 = y - h; g.strokeStyle = css(mix(P.grass, P.leaf1, 0.5)); g.lineWidth = 2.8; g.beginPath(); g.moveTo(x0, y + 3); g.quadraticCurveTo(x0, y - h * 0.6, x, y1); g.moveTo(x0, y + 2); g.quadraticCurveTo(x0 - 6, y - 6, x0 - 12, y - 11); g.moveTo(x0, y + 2); g.quadraticCurveTo(x0 + 6, y - 5, x0 + 11, y - 9); g.stroke();
        g.save(); g.translate(x, y1); g.rotate(lean * 0.02); if (kind) { fill(g, BELL, dim("#4F6FC4", 0.4)); dot(g, 0, -13, 3.6, 2, dim("#BFD2F4", 0.4)); } else { fill(g, STAR, dim("#FBFAF5")); dot(g, 0, 0, 4.4, 3.4, dim("#F2C94C")); } g.restore();
      });
    }

    // ---------- the cat's felt hat, and what is on the van ----------
    const HAT = { brim: sprite("M-21 -9 Q0 -17 21 -9 Q13 -4 0 -5 Q-13 -4 -21 -9 Z", 1, 1.5), top: sprite("M-12 -10 Q-13 -26 -6 -27 Q0 -23 6 -27 Q13 -26 12 -10 Q0 -14 -12 -10 Z", 1, 1.5), band: sprite("M-12.4 -10 L-12.2 -15 Q0 -19 12.2 -15 L12.4 -10 Q0 -14 -12.4 -10 Z", 1, 1), feather: sprite("M9 -13 Q12 -28 24 -37 Q25 -24 12 -12 Z", 1, 1) };
    function hat(g) { g.save(); g.translate(0.5, -3); g.rotate(-0.07); fill(g, HAT.feather, dim("#FBFAF5")); g.strokeStyle = dim("#B9B8C2"); g.lineWidth = 1.2; g.beginPath(); g.moveTo(11, -14); g.lineTo(21, -32); g.stroke(); fill(g, HAT.brim, dim("#5C7A58")); fill(g, HAT.top, dim("#6F8F66")); fill(g, HAT.band, dim("#D9695F")); g.restore(); }
    function rack(c) {
      c(R(-60, -87, 23, 22, 6), "#D9695F"); c(R(-57, -80, 17, 11, 3), "#E88A80"); c("M-56 -87 Q-48 -93 -41 -87 Z", "#8A4A40"); for (const [y, w, f] of [[-68.4, 12, "#E8B75A"], [-71.6, 11.4, "#C99544"], [-74.8, 10.4, "#E8B75A"]]) c(E(-20, y, w, 2.8), f);
      for (const [y, f] of [[-67.6, "#4FA3A0"], [-64.8, "#F2C94C"]]) c(`M-68 ${y} L34 ${y} Q43 ${y} 47 ${y - 7} L49 ${y - 6} Q45 ${y + 2.4} 34 ${y + 2.4} L-68 ${y + 2.4} Z`, f);
    }

    // ---------- passers-by ----------
    const MARMOT = {
      run: sprite("M-27 -6 Q-28 -20 -10 -23 Q10 -25 20 -17 Q26 -10 18 -4 Q0 1 -18 0 Q-26 0 -27 -6 Z", 1, 2), under: sprite("M-16 -3 Q0 -8 17 -7 Q14 -1 0 0 Q-10 1 -16 -3 Z", 1, 1), tail: sprite("M0 0 Q-10 -8 -22 -4 Q-24 1 -16 3 Q-6 5 0 4 Z", 1, 1.5),
      sit: sprite("M-15 0 Q-20 -20 -11 -36 Q-4 -45 6 -41 Q14 -32 14 -16 Q15 -4 10 0 Z", 1, 2), bib: sprite("M3 -37 Q14 -30 12 -12 Q11 -3 5 -2 Q-3 -16 3 -37 Z", 1, 1), haunch: sprite("M-15 0 Q-17 -14 -4 -15 Q7 -13 7 -3 L13 -1 Q13 2 9 2 L-9 2 Z", 1, 1.5),
      head: sprite("M-11 2 Q-14 -13 0 -16 Q12 -16 19 -6 Q21 0 14 3 Q2 7 -11 2 Z", 1, 1.5), cheek: sprite("M7 1 Q10 -6 18 -5 Q20 -1 14 3 Q9 4 7 1 Z", 1, 1), ear: sprite(E(-5, -13, 3.6, 3.4), 1, 0.6)
    };
    // It looks out of its hole, runs to its stone, stands up to look around, whistles twice at whatever it has seen, and dives back in.
    function marmot() {
      const X = HOLE.x, Y = HOLE.y + 9, OUT = 58, plan = [["peek", 2.2], ["run", OUT], ["watch", 4.4], ["whistle", 2.6], ["home", 0], ["dive", 0.62]]; let x, act, time, v, far, up, dir, out;
      return passing("ground", () => { x = act = time = v = far = up = out = 0; dir = 1; }, dt => {
        const [what, arg] = plan[act]; time += dt; out = ease(out, what === "dive" ? 0 : what === "peek" ? 0.45 : 1, 7, dt); up = ease(up, what === "watch" || what === "whistle" ? 1 : 0, what === "home" ? 12 : 6, dt);
        const go = what === "run" ? 78 : what === "home" && up < 0.4 ? -150 : 0; if (what === "home" && up < 0.5) dir = -1; v = ease(v, go, 9, dt); if (what === "dive" || what === "peek") v = 0; x += v * dt; far += Math.abs(v) * dt;
        if (what === "run" ? x >= arg : what === "home" ? x <= 3 : time > arg) { act++; time = 0; } return act >= plan.length;
      }, (g, t) => {
        const fur = dim("#A8764C"), dark = dim("#7A5238"), pale = dim("#E2BE8E"), ink = "#2F3C45", [what, arg] = plan[act], call = what === "whistle" ? Math.max(0, Math.sin(Math.PI * clamp((time % 1.3 - 0.15) / 0.5, 0, 1))) : 0;
        const head = (a, b, turn) => { g.save(); g.translate(a, b); g.rotate(turn); fill(g, MARMOT.ear, dark); fill(g, MARMOT.head, fur); fill(g, MARMOT.cheek, pale); if (call > 0.05) dot(g, 16, 1, 2.6 * call, 3.4 * call, dim("#6B3A36")); const blink = t % 3.3 < 0.12; dot(g, 5, -7, 2.3, blink ? 0.5 : 2.8, ink); if (!blink) dot(g, 5.8, -8, 0.8, 0.8, "#FFF6C8"); dot(g, 19, -4, 2.3, 2, ink); g.restore(); };
        g.lineCap = "round"; g.lineJoin = "round"; const climb = what === "run" ? 1 - smooth(0, 30, x) : 0;
        // What is still in the hole is hidden behind its front rim.
        if (what === "peek" || what === "dive" || climb > 0) { g.beginPath(); g.rect(X - 70, Y - 90, 140, 83); if (climb > 0) g.rect(X + 17, Y - 90, 80, 100); g.clip(); }
        if (what === "peek") { g.translate(X, Y + 40 * (1 - out)); fill(g, MARMOT.sit, fur); fill(g, MARMOT.bib, pale); head(4, -40, Math.sin(time * 2.4) * 0.12); return; }
        if (what === "dive") { const q = Math.min(1, time / arg); g.translate(X + lerp(3, 9, q), Y - 12 + 46 * q * q); g.scale(-1, 1); g.rotate(1.05 * smooth(0, 0.45, q)); g.translate(0, 9); g.save(); g.translate(-23, -9); g.rotate(0.35 * Math.sin(time * 26)); fill(g, MARMOT.tail, dark); g.restore(); fill(g, MARMOT.run, fur); fill(g, MARMOT.under, pale); head(20, -17, 0.1); return; }
        if (!climb && x > 22) dot(g, X + x, Y + 1, 26 - 8 * up, 4, shadow(0.17)); g.translate(X + x, Y + 8 * climb); g.scale(dir, 1); g.rotate(-0.55 * climb);
        if (up > 0.5) {
          const s = 0.8 + 0.2 * smooth(0.5, 1, up); g.scale(2 - s, s); g.save(); g.translate(-12, -2); fill(g, MARMOT.tail, dark); g.restore(); fill(g, MARMOT.sit, fur); fill(g, MARMOT.bib, pale); fill(g, MARMOT.haunch, dark); g.strokeStyle = fur; g.lineWidth = 5; g.beginPath(); g.moveTo(5, -27); g.quadraticCurveTo(13, -24, 14, -18); g.stroke();
          head(4, -42, what === "watch" ? Math.sin(time * 1.7) * 0.14 : -0.22 * call); if (call > 0.1) { g.strokeStyle = css(mix(P.light, P.near, 0.1), call); g.lineWidth = 2.4; g.beginPath(); for (const a of [-0.5, 0, 0.5]) { g.moveTo(30 + Math.cos(a) * 6, -46 + Math.sin(a) * 12); g.lineTo(30 + Math.cos(a) * 16, -46 + Math.sin(a) * 24); } g.stroke(); } return;
        }
        const go = Math.min(1, Math.abs(v) / 60), p = far / 40 % 1, hop = Math.sin(p * TAU) * 1.8 * go; g.strokeStyle = dark; g.lineWidth = 5.4; g.beginPath(); if (climb < 0.45) for (const [a, off] of [[-16, 0], [-11, 0.12], [11, 0.5], [15, 0.62]]) { const q = (p + off) % 1, dx = q < 0.5 ? lerp(10, -10, q * 2) : lerp(-10, 10, q * 2 - 1), h = q < 0.5 ? 0 : 5 * Math.sin(Math.PI * (q * 2 - 1)); g.moveTo(a, -7 - hop); g.lineTo(a + dx * go, -1.5 - h * go); } g.stroke();
        g.translate(0, -hop - 3); g.save(); g.translate(-23, -8); g.rotate(0.2 * Math.sin(p * TAU)); fill(g, MARMOT.tail, dark); g.restore(); fill(g, MARMOT.run, fur); fill(g, MARMOT.under, pale); head(20, -17, 0.05);
      });
    }
    const IBEX = {
      body: sprite("M-34 -34 Q-38 -52 -22 -55 Q2 -58 22 -56 Q36 -54 34 -40 Q30 -30 16 -30 Q-8 -26 -24 -28 Q-32 -28 -34 -34 Z", 1, 2), under: sprite("M-24 -29 Q-4 -36 18 -33 Q22 -31 16 -30 Q-8 -26 -24 -29 Z", 1, 1), neck: sprite("M14 -52 Q24 -72 34 -80 L46 -74 Q42 -56 32 -42 Q20 -42 14 -52 Z", 1, 1.5), tail: sprite("M-33 -52 Q-42 -50 -40 -43 Q-36 -44 -32 -47 Z", 1, 1),
      head: sprite("M-8 -6 Q-6 -15 5 -14 Q14 -12 24 0 Q25 6 18 6 Q6 7 -3 5 Q-9 2 -8 -6 Z", 1, 1.5), beard: sprite("M9 6 Q13 14 11 18 Q17 13 17 6 Z", 1, 1), ear: sprite("M-3 -9 Q-14 -13 -17 -8 Q-10 -4 -3 -6 Z", 1, 1), horn: sprite("M-3 -12 Q-2 -40 -24 -52 Q-40 -56 -48 -44 Q-36 -48 -26 -42 Q-12 -32 -12 -12 Z", 1, 1.5), rings: "M-3 -22 L-12 -20 M-5 -30 L-14 -26 M-10 -38 L-18 -33 M-17 -45 L-24 -39 M-26 -50 L-31 -43"
    };
    const RINGS = new Path2D(IBEX.rings), G = 760;
    // It climbs up from below the edge, one leap at a time, stands on the rock to look over the clouds, and leaps back down.
    function ibex(stage) {
      const LOW = [404, 800], SPOTS = [LOW, [327, 664], [PERCH.x, PERCH.y]], leap = (a, b, high) => { const top = Math.min(a[1], b[1]) - high, up = Math.sqrt(2 * (a[1] - top) / G), down = Math.sqrt(2 * (b[1] - top) / G); return { a, b, top, up, last: up + down }; };
      const plan = [leap(SPOTS[0], SPOTS[1], 16), { last: 2.6 }, leap(SPOTS[1], SPOTS[2], 22), { last: 8.5 }, leap(SPOTS[2], SPOTS[1], 18), { last: 1.6 }, leap(SPOTS[1], SPOTS[0], 14)], show = timeline();
      return passing("air", () => show.start(plan), dt => show.step(dt), (g, t) => {
        const { act, time } = show, step = plan[act], fur = dim("#9C7355"), dark = dim("#6B4C3A"), pale = dim("#E9D3B0"), bone = dim("#75614F"), flying = !!step.a, u = flying ? time / step.last : 0; let x, y, tilt = 0, tuck = 0, dir = act < 4 ? -1 : 1, squash = 0;
        if (flying) { const { a, b, top, up } = step, s = time - up; x = lerp(a[0], b[0], u); y = top + G * s * s / 2; tilt = clamp(Math.atan2(G * s, Math.abs(b[0] - a[0]) / step.last) * 0.4, -0.55, 0.5); tuck = Math.sin(Math.PI * u); }
        else { const spot = act === 3 ? SPOTS[2] : SPOTS[1], turn = act === 3 ? 1 : 0; [x, y] = spot; squash = Math.exp(-9 * time) * Math.cos(15 * time) * 0.13 + 0.12 * smooth(step.last - 0.28, step.last, time); if (turn) { const q = smooth(5.6, 6, time); dir = -Math.cos(Math.PI * q); } }
        g.translate(x - stage.view.ox, y); g.scale((dir < 0 ? -1 : 1) * Math.max(0.35, Math.abs(dir)) * 0.76, 0.76 * (1 - squash)); g.lineCap = "round"; g.lineJoin = "round"; g.translate(0, -34 * tuck * 0.2); g.translate(0, -42); g.rotate(tilt); g.translate(0, 42);
        const leg = (hx, hy, back, col) => { const sd = back ? -1 : 1, kx = hx + (back ? -5 : 2) + sd * 7 * tuck, ky = -17 - 6 * tuck, fx = hx + (back ? -2 : 1) + sd * lerp(0, back ? 20 : -8, tuck), fy = -2 - (back ? 8 : 15) * tuck + 5 * squash * 8; g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(hx, hy); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke(); g.lineWidth = 6.6; g.strokeStyle = dark; g.beginPath(); g.moveTo(fx, fy - 1); g.lineTo(fx + 2, fy); g.stroke(); };
        leg(-20, -34, true, dark); leg(22, -36, false, dark); fill(g, IBEX.tail, dark); fill(g, IBEX.body, fur); fill(g, IBEX.under, pale); leg(-27, -36, true, fur); leg(16, -36, false, fur); fill(g, IBEX.neck, fur);
        const look = act === 3 ? 0.16 * Math.sin(time * 0.9) + 0.4 * smooth(2.2, 2.7, time) * (1 - smooth(3.9, 4.4, time)) : 0.1 * Math.sin(t * 1.1); g.translate(39, -78); g.rotate(look - tilt * 0.6);
        for (const [a, col] of [[-3, mix(hex("#75614F"), P.shadow, 0.3)], [2, null]]) { g.save(); g.translate(a, 0); fill(g, IBEX.horn, col ? css(col) : bone); if (!col) { g.strokeStyle = shadow(0.3); g.lineWidth = 1.7; g.stroke(RINGS); } g.restore(); }
        fill(g, IBEX.beard, dark); g.save(); g.translate(-3, -7); g.rotate(t % 5 < 0.4 ? Math.sin(t % 5 * 31) * 0.3 : 0); g.translate(3, 7); fill(g, IBEX.ear, dark); g.restore(); fill(g, IBEX.head, fur); dot(g, 19, 2.6, 5, 3.6, pale); dot(g, 22, 0, 1.8, 1.5, "#2F3C45"); dot(g, 5, -6, 2.1, t % 4.1 < 0.12 ? 0.5 : 2.4, "#2F3C45");
      });
    }

    return {
      van: VAN, cat: CAT, kite: { x: 20, y: 744 }, water: null, guests: { marmot, ibex }, hat, rack,
      // What the visitor from far away stops above: the small larch at the edge, or in a narrow window the one behind the van.
      lure(v) { const open = LONE.x + 60 < v.ox + v.half, x = open ? LONE.x : -510, foot = open ? edgeY(x) + 5 : 640; return { x, foot, top: foot - (open ? LONE.h : 138) }; },
      tall: v => [{ l: 236, r: 566, t: 168 }, { l: HALL.x - 84, r: HALL.x + 114, t: 366 }, { l: -600, r: -80, t: 436 }, { l: -80, r: 120, t: 416 }, { l: 120, r: 240, t: 376 }, { l: v.ox - v.half, r: v.ox - v.half + (v.half >= 740 ? 90 : 0), t: 370 }],
      layers: [
        { name: "far", top: 280, bottom: 640, paint: paintFar }, { name: "middle", top: 160, bottom: 660, paint: summit }, { name: "near", top: 340, bottom: 912, paint: paintNear }
      ],
      after: {
        far(g, t, v) { for (const b of BANKS.slice(0, 3)) bank(g, b, t, v); },
        middle(g, t, v) { for (const b of BANKS.slice(3)) bank(g, b, t, v); cableCar(g, t); eagle(g, t); },
        near(g, t) { wheel(g, t); wisp(g, t); }
      },
      camp(g, t) { smoke(g, VAN.x + 29 * VAN.z, VAN.y - 83.4 * VAN.z, t, 8, 0.86); lights(g, t, [VAN.x + 60 * VAN.z, VAN.y - 63 * VAN.z], [POST.x, POST.y - 102]); fire(g, t, -278, 724); },
      // No grass grows out of the crag.
      grass: x => x > rocks ? 2000 : nearY(x), front
    };
  }
};
