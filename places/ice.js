// The polar coast: a giant iceberg with an arch through it, and a colony of penguins on the shore ice.
(window.Places = window.Places || {}).ice = {
  season: "winter",
  colors: {
    sky1: "#141B47 #B9B4E2 #74C3DA #A3CFDB #4E559F", sky2: "#22346E #F0CCD0 #BCE5EC #F4E2CF #B286B4", sky3: "#3A5E98 #FBE3D4 #EDF3EA #FBE6CB #F2B394",
    sea: "#15345C #4A88A2 #23788A #2F7F8E #35528A", shadow: "#101638 #6A66A8 #5468A6 #6A68A0 #302F6C", back: "#4E62A4 #E3DCEC #DCE9F2 #E6E3EC #A5A3D0", near: "#5A6AAC #F7F0F3 #F6FAFA #FAF5EE #C4BEDF", cap: "#8A9AD6 #FFF6F2 #FBFCFA #FFF8EE #E4D2E8",
    ice1: "#5C79BB #D3E0EE #C6EAEF #DCECEB #AFB2DA", ice2: "#3B69AE #96CBDA #74CBD3 #8ACBCE #7C94CA", ice3: "#264C90 #5C9AC4 #3694BC #4798BA #4F6CAE", ice4: "#1A326B #44719F #226A9A #356F9A #37478A", coast: "#3A558F #D9CFE2 #BFDCE6 #DAD8DC #9A8FC0"
  },
  guests: {
    dawn: ["parade", "seal", "birds"], day: ["parade", "seal", "birds", "plane"], afternoon: ["parade", "seal", "birds"],
    evening: ["parade", "seal", "lanterns"], night: ["parade", "seal", "lanterns"]
  },
  build() {
    const { TAU, clamp, lerp, smooth, mix, css, rng, shape, sprite, cut, pen, dry, curve, E, R } = Paper;
    const { P, LAMP, shadow, dim, sides, halo, fall } = Palette;
    const { WHITE, land, strip, beyond, drifts, glitter, ripples, fire, lights, smoke, gust, fill, dot, passing, strokes, reflection } = Props;
    // The sea and the ice are flat: at height y on the screen a thing is size(y) as big as at 112 below eye level,
    // and a circle lying on them is flat(y) as high as it is wide.
    const HORIZON = 506, size = y => (y - HORIZON) / 112, flat = y => (y - HORIZON) / 900;
    // A metre is about 30 units, so this is how fast things fall at that distance.
    const gravity = y => 300 * size(y);
    const VAN = { x: 520, y: 714, z: 1.65 }, CAT = { x: 196, y: 744 }, WL = 610, DEPTH = 236;
    const line = pts => pts.map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L");
    // The edge of the shore ice: along the bottom, round the bay, and out behind the berg. BACK is its far side.
    const EDGE = curve([[-1000, 739], [-700, 731], [-450, 736], [-240, 729], [-80, 716], [30, 693], [98, 663], [118, 632], [84, 604], [10, 582], [-60, 569], [-128, 562]], 6), BACK = curve([[-128, 562], [-60, 552], [60, 543], [240, 536], [520, 530], [1000, 527]], 6);
    const nearY = x => 758 + 8 * Math.sin((x - 60) / 270) + 3 * Math.sin(x / 101);

    // ---------- far: the coast and the bergs out at sea ----------
    const coastY = x => 492 - 5 * Math.sin(x / 90) - 3 * Math.sin(x / 31) - 60 * smooth(330, 900, x);
    const BERGS = [[96, 528, "M-64 0 L-58 -38 L-26 -74 L2 -80 L18 -54 L46 -42 L58 0 Z", "M2 -80 L18 -54 L46 -42 L58 0 L10 0 L-4 -40 Z", "M-64 0 L-58 -38 L-26 -74 L-30 -30 L-20 0 Z"], [268, 520, "M-50 0 L-46 -25 L16 -32 L46 -23 L50 0 Z", "M16 -32 L46 -23 L50 0 L12 0 Z", "M-50 0 L-46 -25 L-20 -28 L-24 0 Z"], [-236, 522, "M-32 0 L-24 -26 L-6 -38 L10 -22 L28 0 Z", "M-6 -38 L10 -22 L28 0 L-2 0 Z", "M-32 0 L-24 -26 L-6 -38 L-12 0 Z"], [-872, 546, "M-92 0 L-84 -58 L-44 -132 L-14 -122 L22 -70 L72 -50 L88 0 Z", "M-14 -122 L22 -70 L72 -50 L88 0 L20 0 L-4 -56 Z", "M-92 0 L-84 -58 L-44 -132 L-46 -60 L-60 0 Z"]];
    function far(g, v) {
      cut(g, land(coastY, v), css(P.coast)); cut(g, strip(x => 503, -5, 40, v), css(mix(P.coast, P.ice3, 0.24)));
      const r = rng(23); let d = ""; for (let x = v.l; x < v.r; x += 16 + r() * 40) d += `M${x.toFixed(1)} ${(499 - r() * 3).toFixed(1)} L${(x + 2 + r() * 5).toFixed(1)} 509 `; pen(g, d, css(P.coast), 2.6, 0, 0, 1, 2);
      for (const [x, y, len] of [[560, 474, 200], [760, 466, 240], [900, 492, 200]]) dry(g, x, y, len, 11, -0.09, css(P.cap, 0.3), x);
      for (const [x, y, d, right, left] of [...BERGS, ...beyond(v, 1230, 330).filter(x => x < 0).map((x, i) => [x, 538 - i * 6, ...BERGS[i % 2].slice(2)])]) { cut(g, d, css(mix(P.cap, P.ice1, 0.4)), x, y, 1, 4); sides((sd, q) => cut(g, sd > 0 ? right : left, css(mix(P.ice2, P.shadow, 0.12), 0.72 * q), x, y, 1, 4)); }
    }

    // ---------- the giant ----------
    const HOLE = "M-324 612 L-330 548 L-312 484 L-272 438 L-222 428 L-184 462 L-164 530 L-158 612 Z";
    const BERG = "M-716 612 L-706 556 L-672 486 L-660 404 L-618 336 L-606 262 L-566 214 L-548 150 L-500 118 L-470 126 L-446 182 L-424 196 L-412 262 L-372 284 L-352 336 L-300 352 L-236 340 L-198 300 L-160 292 L-132 330 L-112 410 L-90 520 L-66 612 Z";
    const FLANK = "M-716 612 L-706 556 L-672 486 L-660 404 L-618 336 L-606 262 L-566 214 L-584 290 L-572 352 L-604 440 L-588 520 L-606 612 Z", RECESS = "M-470 126 L-446 182 L-424 196 L-412 262 L-372 284 L-352 336 L-300 352 L-236 340 L-240 440 L-324 612 L-420 612 L-404 484 L-436 392 L-420 304 L-456 222 Z", TURRET = "M-160 292 L-132 330 L-112 410 L-90 520 L-66 612 L-116 612 L-126 520 L-152 430 L-146 366 Z";
    function giant(g) {
      const c = (d, f) => cut(g, d, f, 0, 0, 1, 5), pale = mix(P.ice1, P.ice2, 0.3);
      g.save(); g.clip(shape(`${BERG} ${HOLE}`, 0, 0, 1, 5), "evenodd"); c("M-800 0 L0 0 L0 620 L-800 620 Z", css(P.ice1));
      c(FLANK, css(pale)); c(RECESS, css(mix(P.ice1, P.ice2, 0.44))); c(TURRET, css(pale));
      // Thin ice lets more light through, so it is bluer round the arch.
      c("M-358 612 L-366 544 L-342 466 L-288 408 L-216 396 L-162 440 L-136 522 L-128 612 Z", css(mix(P.ice1, P.ice2, 0.8))); c("M-341 612 L-348 546 L-327 475 L-280 423 L-219 412 L-173 451 L-150 526 L-143 612 Z", css(mix(P.ice2, P.ice3, 0.34)));
      c("M-468 190 L-440 300 L-456 390 L-424 482 L-444 612 L-396 612 L-392 488 L-428 390 L-412 304 L-452 214 Z", css(P.ice3)); c("M-446 270 L-436 304 L-452 390 L-420 484 L-432 612 L-418 612 L-406 486 L-440 390 L-426 304 Z", css(P.ice4));
      c("M-560 268 L-536 356 L-552 452 L-522 368 L-538 280 Z", css(P.ice2)); c("M-640 612 L-630 540 L-610 508 L-598 560 L-590 612 Z", css(P.ice3)); c("M-628 612 L-620 556 L-610 536 L-604 612 Z", css(P.ice4)); c("M-520 612 L-506 520 L-488 470 L-494 540 L-486 612 Z", css(P.ice2)); c("M-196 330 L-180 392 L-188 416 L-206 372 Z", css(P.ice2));
      for (const [d, w] of [["M-720 566 L-600 548 L-450 540", 6], ["M-720 582 L-590 566 L-440 556", 3.4], ["M-400 548 L-346 538", 5], ["M-140 540 L-70 552", 4.4]]) pen(g, d, css(P.ice2, 0.85), w, 0, 0, 1, 5);
      for (const [x, y, len, a] of [[-520, 330, 130, 1.4], [-498, 420, 110, 1.5], [-560, 520, 90, 1.35], [-360, 400, 84, 1.25], [-650, 500, 80, 1.2]]) dry(g, x, y, len, 10, a, css(P.cap, 0.3), 40 - x);
      sides((sd, q) => { for (const d of sd > 0 ? [RECESS, TURRET, "M-500 118 L-470 126 L-456 222 L-420 304 L-436 392 L-452 392 L-470 280 L-482 190 Z"] : [FLANK, "M-198 300 L-236 340 L-240 372 L-208 352 Z", "M-548 150 L-566 214 L-584 290 L-572 352 L-556 300 L-546 220 Z"]) c(d, shadow(0.15 * q)); });
      c("M-608 262 L-566 214 L-548 150 L-500 112 L-466 122 L-446 182 L-420 192 L-424 214 L-452 206 L-474 164 L-490 194 L-506 160 L-526 214 L-550 226 L-566 262 L-590 272 L-612 330 L-622 306 Z M-346 332 L-300 350 L-236 340 L-198 296 L-158 288 L-128 328 L-136 352 L-160 322 L-182 334 L-204 344 L-222 372 L-252 360 L-290 378 L-326 360 L-360 372 L-376 316 L-416 292 L-416 256 L-366 280 Z M-676 486 L-664 404 L-618 330 L-616 360 L-640 400 L-644 448 Z", css(P.cap));
      c("M-720 596 L-600 600 L-440 595 L-320 600 L-320 616 L-720 616 Z M-170 600 L-60 596 L-60 616 L-170 616 Z", css(mix(P.ice3, P.ice4, 0.4))); pen(g, "M-720 594 L-600 598 L-440 593 L-324 598 M-160 598 L-62 594", css(P.cap, 0.75), 2.6, 0, 0, 1, 5); g.restore();
      // We look from the right, so the left wall of the arch and a little of its roof show. The far opening is smaller.
      g.save(); g.clip(shape(HOLE, 0, 0, 1, 5)); g.fillStyle = css(P.ice4); g.fill(shape("M-400 300 L-100 300 L-100 599 L-285 599 L-324 612 L-400 612 Z M-285 599 L-290 543 L-275 487 L-239 446 L-195 438 L-162 468 L-144 527 L-139 599 Z", 0, 0, 1, 5), "evenodd"); c("M-324 612 L-330 548 L-312 484 L-272 438 L-222 428 L-196 446 L-242 442 L-284 482 L-304 546 L-304 604 Z", css(P.ice3)); g.restore();
    }

    // ---------- the water ----------
    let mirror = null;
    // What stands in the water again, upside down, each thing about its own waterline, kept in a picture of its own so the water can bend it row by row.
    function paintMirror(k, v) {
      const c = Object.assign(document.createElement("canvas"), { width: Math.ceil((v.r - v.l) * k), height: Math.ceil(DEPTH * k) }), g = c.getContext("2d");
      const about = l => g.setTransform(k, 0, 0, -k, -v.l * k, (2 * l - HORIZON) * k), upright = () => g.setTransform(k, 0, 0, k, -v.l * k, -HORIZON * k);
      const deep = g.createLinearGradient(0, HORIZON, 0, HORIZON + DEPTH); for (const [at, col] of [[0, mix(P.sea, P.sky3, 0.55)], [0.28, mix(P.sea, P.sky2, 0.2)], [1, mix(P.sea, P.shadow, 0.16)]]) deep.addColorStop(at, css(col));
      const wash = a => { upright(); g.globalAlpha = a; g.fillStyle = deep; g.fillRect(v.l, HORIZON, v.r - v.l, DEPTH); g.globalAlpha = 1; };
      wash(1); about(511); far(g, v); wash(0.5); about(WL); giant(g); wash(0.36);
      // The ice under the water shows as a green glow close to it.
      cut(g, "M-728 610 L-320 610 L-330 628 L-430 640 L-590 636 L-700 626 Z M-166 610 L-54 610 L-70 624 L-120 630 L-158 622 Z", css(P.ice2, 0.34)); cut(g, `M${line(EDGE.slice(30))} L${line(EDGE.slice(30).reverse().map(([x, y]) => [x - 6, y + 46 * size(y)]))} Z`, css(P.ice2, 0.3)); mirror = c;
    }
    function water(g, t, v, orbX) {
      reflection(g, mirror, t, { x: v.l, y: HORIZON, w: v.r - v.l, h: DEPTH }, { bend: [0.2 + 2.6 * trouble(t, 60), 3], pace: 1 });
      glitter(g, t, v, orbX, 522, 11); ripples(g, -t * 0.6, v, [[546, 0.3, 0.03, 0.7], [578, 0.5, 0.022, 0.6], [636, 0.8, 0.016, 0.55], [684, 1.1, 0.012, 0.5]]); for (const f of FAR_FLOES) floe(g, f, t);
    }

    // ---------- floes ----------
    function makeFloe(x, y, w, seed, sway = 24) {
      const r = rng(seed), d = Math.max(3, w * flat(y) * 1.1), h = 7 * size(y), top = [], n = 11;
      for (let i = 0; i < n; i++) { const a = i / n * TAU, q = 0.84 + r() * 0.2; top.push([Math.cos(a) * w * q, Math.sin(a) * d * q]); }
      const low = top.filter(q => q[1] >= -d * 0.15).sort((a, b) => b[0] - a[0]), side = (a, b) => `M${line(low.map(([p, q]) => [p, q + a]))} L${line([...low].reverse().map(([p, q]) => [p, q + b]))} Z`;
      return { x, y, sway, p: r() * TAU, top: sprite(`M${line(top)} Z`, 1, 3), wall: sprite(side(0, h), 1, 3), under: sprite(side(h, h * 2.4), 1, 3), dip: 0, tip: 0 };
    }
    const floeX = (f, t) => f.x + f.sway * Math.sin(t * 0.045 + f.p), floeY = (f, t) => f.y + (0.9 * Math.sin(t * 0.8 + f.p) + 3 * trouble(t, Math.abs(f.x + 240)) * Math.sin(t * 2.4 - f.x * 0.02)) * size(f.y) + f.dip;
    function floe(g, f, t, more) {
      g.save(); g.translate(floeX(f, t), floeY(f, t)); fill(g, f.under, css(mix(P.sea, P.ice2, 0.55), 0.6)); g.rotate(0.006 * Math.sin(t * 0.6 + f.p * 2) + f.tip); fill(g, f.wall, css(mix(P.ice2, P.ice3, 0.25))); fill(g, f.top, css(mix(P.back, P.cap, 0.6))); if (more) more(g); g.restore();
    }
    const FAR_FLOES = [makeFloe(-196, 566, 30, 3, 8), makeFloe(-262, 585, 17, 4, 8), makeFloe(-20, 545, 22, 5, 10), makeFloe(-800, 584, 44, 6, 12), makeFloe(-884, 606, 26, 7, 12)];
    const RAFT = makeFloe(-58, 648, 74, 8, 5), BED = makeFloe(-462, 690, 138, 9, 5), FLOES = [makeFloe(-764, 646, 58, 10, 14), makeFloe(-150, 634, 15, 11, 5), makeFloe(-700, 668, 22, 12, 14), RAFT, makeFloe(-128, 678, 24, 13, 9), BED, makeFloe(-292, 704, 20, 14, 8), makeFloe(-880, 700, 70, 15, 14)];

    // ---------- rings, splashes and falling ice ----------
    function ring(g, x, y, age, life, r) { const q = age / life; if (q < 0 || q > 1) return; g.strokeStyle = css(mix(P.sea, WHITE, 0.7), 0.85 * smooth(0, 0.06, q) * (1 - q)); g.lineWidth = 2.4; g.beginPath(); g.ellipse(x, y, 4 + r * Math.sqrt(q), (4 + r * Math.sqrt(q)) * flat(y) * 1.4, 0, 0, TAU); g.stroke(); }
    // A crown of water rises and sinks back; drops fly out of it. Both only have gravity to bring them down. z is how big the thing was.
    function splash(g, x, y, age, z) {
      if (age < 0 || age > 4) return; for (let i = 0; i < 3; i++) ring(g, x, y, age - i * 0.34, 2.8, (90 - i * 18) * z); const a = gravity(y), v = Math.sqrt(2 * a * 34 * z), tall = (u, late) => (1 - 0.6 * Math.abs(u)) * (0.75 + 0.25 * Math.sin(u * 21 + 2)) * (v * late - a * late * late / 2); g.fillStyle = css(mix(P.sea, WHITE, 0.82), 0.94);
      if (age < 2 * v / a) { g.beginPath(); g.moveTo(x - 13 * z - 9 * z * age, y); for (let i = 0; i <= 8; i++) { const u = i / 4 - 1, w = (12 + 14 * age) * z; g.lineTo(x + u * w * (1 + 0.25 * age), y - Math.max(0, tall(u, age) * (i % 2 ? 1 : 0.42))); } g.lineTo(x + 13 * z + 9 * z * age, y); g.quadraticCurveTo(x, y + 5 * z, x - 13 * z - 9 * z * age, y); g.fill(); }
      g.beginPath(); for (let i = 0; i < 14; i++) { const u = (i - 6.5) / 6.5, up = v * 1.24 * (1 - 0.5 * Math.abs(u)) * (0.72 + 0.28 * Math.sin(i * 5.3)), h = up * age - a * age * age / 2; if (h <= 0) continue; const px = x + u * z * (9 + 46 * age), r = (1.3 + i % 3 * 0.8) * Math.sqrt(z); g.moveTo(px + r, y - h); g.ellipse(px, y - h, r, r * 1.4, 0, 0, TAU); } g.fill();
    }
    // Loose blocks under the arch. Each falls once: seconds after the tab opened, where it hangs, how far below the roof its middle is.
    const BLOCKS = [[15, -246, 444, "M-24 -16 L22 -18 L15 6 L-2 15 L-16 5 Z"], [165, -206, 452, "M-15 -22 L14 -8 L8 13 L-5 18 L-13 2 Z"], [330, -288, 476, "M-9 -18 L18 -26 L12 4 L-1 12 L-8 2 Z"]].map(([at, x, y, d]) => ({ at, x, y, p: sprite(d, 1, 3), hit: at + Math.sqrt(2 * (606 - y) / gravity(WL)) }));
    // How much the sea is still moving, so far from the last splash.
    const trouble = (t, away) => { let s = 0; for (const b of BLOCKS) { const age = t - b.hit - away / 90; if (age > 0) s = Math.max(s, smooth(0, 1, age) * Math.exp(-age / 5)); } return s; };
    function blocks(g, t) {
      for (const b of BLOCKS) {
        const age = t - b.at, wet = t - b.hit, a = gravity(WL); let { x, y } = b, turn = 0;
        if (wet > 0) { const v = a * (b.hit - b.at); y = 611 + v / 5 * Math.exp(-1.5 * wet) * Math.sin(4 * wet) * 0.6 + 1.2 * Math.sin(t * 0.9) * smooth(1, 4, wet); x += 14 * (1 - Math.exp(-wet / 20)); turn = 0.5 * (b.hit - b.at) + 0.5 * (1 - Math.exp(-2 * wet)) + 0.05 * Math.sin(t * 1.1); } else if (age > 0) { y += a * age * age / 2; turn = 0.5 * age; }
        if (age > -0.5 && age < 0) x += 0.8 * Math.sin(age * 60);
        g.save(); if (wet > -0.2) { g.beginPath(); g.rect(x - 60, 300, 120, 309); g.clip(); } g.translate(x, y); g.rotate(turn); fill(g, b.p, css(mix(P.ice2, P.ice3, 0.3))); g.restore();
        if (age > 0 && age < 1.6) { g.fillStyle = css(P.cap); for (let i = 0; i < 6; i++) { const s = age - i * 0.06, h = b.y + a * s * s / 2; if (s > 0 && h < 606) dot(g, b.x + (i - 2.5) * (5 + 6 * s), h, 2, 2, css(P.cap)); } }
        splash(g, b.x, 609, wet, 1.7);
      }
    }

    // ---------- penguins ----------
    const BIRD = {
      body: sprite("M-7 -47 C-14 -39 -18 -28 -17 -16 C-16 -5 -9 0 1 0 C11 0 17 -8 17 -20 C17 -32 14 -42 9 -48 Z", 1, 2), tail: sprite("M-12 -9 L-23 0 L-7 -2 Z", 1, 1), belly: sprite("M8 -46 C14 -38 17 -30 17 -20 C17 -8 11 -1 2 -1 C-5 -4 -7 -16 -4 -28 C-2 -38 3 -45 8 -46 Z", 1, 2), wing: sprite("M-4 0 C1 7 0 21 -5 31 C-12 27 -13 9 -4 0 Z", 1, 1),
      head: sprite("M-10 5 C-13 -8 -6 -16 2 -16 C10 -16 14 -10 13 -4 C12 2 8 4 5 6 C0 9 -8 9 -10 5 Z", 1, 2), patch: sprite("M-3 -4 C3 -6 7 -1 5 5 C3 9 -4 8 -5 4 C-6 0 -5 -3 -3 -4 Z", 1, 1), beak: sprite("M11 -10 C17 -10 22 -7 24 -4 L11 -3 Z", 1, 1), lip: sprite("M12 -5.4 L23 -4 L12 -2.6 Z", 1, 0.5),
      facing: sprite("M-9 -48 C-17 -38 -19 -26 -17 -14 C-15 -4 -9 0 0 0 C9 0 15 -4 17 -14 C19 -26 17 -38 9 -48 Z", 1, 2), front: sprite("M-7 -44 C-13 -34 -14 -22 -12 -13 C-10 -4 -6 -1 0 -1 C6 -1 10 -4 12 -13 C14 -22 13 -34 7 -44 Q0 -48 -7 -44 Z", 1, 2),
      lying: sprite("M-32 -7 C-26 -19 -6 -23 13 -20 C20 -28 33 -28 35 -18 C36 -10 29 -5 22 -3 C8 2 -22 2 -32 -7 Z", 1, 2), under: sprite("M-30 -6 C-12 -5 10 -8 20 -16 C28 -16 29 -6 22 -3 C8 2 -20 2 -30 -6 Z", 1, 1), back: sprite("M7 -15 C-4 -22 -17 -20 -24 -12 C-13 -9 -2 -8 7 -15 Z", 1, 1), toes: sprite("M-28 -8 L-42 -9 L-40 -3 L-28 -3 Z", 1, 1),
      fluff: sprite("M-7 -29 C-15 -23 -17 -14 -15 -7 C-13 -1 -7 0 0 0 C8 0 14 -2 15 -8 C16 -16 13 -25 7 -29 Z", 1, 2), down: sprite("M5 -27 C11 -22 14 -14 12 -7 C9 -2 2 -2 -1 -5 C-3 -12 -1 -23 5 -27 Z", 1, 1), cap: sprite("M-10 3 C-13 -8 -6 -14 1 -14 C9 -14 13 -8 11 0 C9 7 -7 9 -10 3 Z", 1, 1), face: sprite("M-3 0 C-5 -7 1 -10 6 -9 C11 -8 12 -3 10 1 C7 5 -1 5 -3 0 Z", 1, 1), nib: sprite("M10 -5 L17 -2.6 L10 -0.6 Z", 1, 0.5)
    };
    const SLATE = "#2F3A55", FOOT = "#6B5560";
    const feet = (g, step, much, w) => { g.fillStyle = dim(FOOT); for (const sd of [0, 1]) { const a = step + sd * Math.PI, x = (sd ? 5 : -4) + Math.sin(a) * 6 * much, y = -1 - Math.max(0, Math.cos(a)) * 4 * much; g.beginPath(); g.ellipse(x + 2, y, w, 2.6, 0, 0, TAU); g.fill(); } };
    // k is the scale: 0.5 * size(y) for a grown one. step is where it is in its waddle and much how far it swings; look turns the head up or down.
    function penguin(g, x, y, k, dir, { step = 0, much = 0, look = 0, flap = 0, lean = 0, front = false } = {}) {
      const dark = dim(SLATE), pale = dim("#FBFAF5"), light = dim("#4B5A78"); g.save(); g.translate(x, y); dot(g, 0, 0, 19 * k, 19 * k * Math.max(0.16, flat(y)), shadow(0.2)); g.scale(dir * k, k); feet(g, step, much, 7); g.rotate(0.13 * much * Math.sin(step) + lean); g.translate(0, -1.5 * much * Math.abs(Math.cos(step)));
      if (front) { fill(g, BIRD.facing, dark); fill(g, BIRD.front, pale); for (const sd of [-1, 1]) { g.save(); g.scale(sd, 1); g.translate(11, -42); g.rotate(-0.1 - flap); fill(g, BIRD.wing, light); g.restore(); } g.translate(0, -46); g.rotate(look * 0.4); dot(g, 0, -3, 11.4, 12, dark); for (const sd of [-1, 1]) dot(g, sd * 8, 2, 3.2, 5, dim("#F2B04C")); for (const sd of [-1, 1]) dot(g, sd * 5 + look * 3, -6, 1.5, 1.7, pale); dot(g, look * 5, -1, 2.6, 3.6, dim("#8C7488")); g.restore(); return; }
      fill(g, BIRD.tail, dark); fill(g, BIRD.body, dark); fill(g, BIRD.belly, pale); g.save(); g.translate(-2, -43); g.rotate(flap * 1.4 + 0.06 * much * Math.sin(step)); fill(g, BIRD.wing, light); g.restore();
      g.translate(0, -45); g.rotate(look); fill(g, BIRD.head, dark); fill(g, BIRD.patch, dim("#F2B04C")); fill(g, BIRD.beak, dark); fill(g, BIRD.lip, dim("#EE8A4E")); dot(g, 6, -9, 1.7, 1.7, pale); g.restore();
    }
    function chick(g, x, y, k, dir, { step = 0, much = 0, look = 0, flap = 0, lean = 0, ground = true } = {}) {
      const ink = dim("#2F3A55"), grey = dim("#A3AEBF"); g.save(); g.translate(x, y); if (ground) dot(g, 0, 0, 17 * k, 17 * k * Math.max(0.16, flat(y)), shadow(0.2)); g.scale(dir * k, k); feet(g, step, much, 5.4); g.rotate(0.15 * much * Math.sin(step) + lean); fill(g, BIRD.fluff, grey); fill(g, BIRD.down, dim("#D5DBE3"));
      g.save(); g.translate(-3, -25); g.scale(0.6, 0.6); g.rotate(flap * 1.6); fill(g, BIRD.wing, dim("#8793A8")); g.restore(); g.translate(0, -30); g.rotate(look); fill(g, BIRD.cap, ink); fill(g, BIRD.face, dim("#FBFAF5")); fill(g, BIRD.nib, ink); dot(g, 5, -3.6, 1.7, 1.9, "#2B2A36"); g.restore();
    }
    // On its belly, or in the air. a is how far it is turned: nose down is more than 0.
    function lying(g, x, y, k, dir, a, flap = 0, young = false) { g.save(); g.translate(x, y); g.scale(dir * k, k); g.translate(0, -9); g.rotate(a); g.translate(0, 9); fill(g, BIRD.toes, dim(FOOT)); fill(g, BIRD.lying, dim(young ? "#A3AEBF" : SLATE)); fill(g, BIRD.under, dim(young ? "#D5DBE3" : "#FBFAF5")); g.save(); g.translate(7, -15); g.rotate(-flap); g.translate(-7, 15); fill(g, BIRD.back, dim(young ? "#8793A8" : "#4B5A78")); g.restore(); if (young) { dot(g, 27, -18, 9, 9, dim(SLATE)); dot(g, 30, -17, 6, 6, dim("#FBFAF5")); } else dot(g, 21, -15, 4, 5, dim("#F2B04C")); g.save(); g.translate(22, -12); fill(g, young ? BIRD.nib : BIRD.beak, dim(SLATE)); g.restore(); dot(g, 29, -20, 1.6, 1.6, young ? "#2B2A36" : dim("#FBFAF5")); g.restore(); }
    // A way over the ice, measured along the ground and not on the screen, so that whatever takes it slows down as it gets further off.
    function track(pts) {
      const way = curve(pts, 8), ground = ([x, y]) => [x / size(y), 900 / size(y)], dist = [0]; for (let i = 1; i < way.length; i++) { const [a, b] = [ground(way[i - 1]), ground(way[i])]; dist.push(dist[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])); }
      const all = dist[dist.length - 1]; return { all, at(d) { d = clamp(d, 0, all); let i = 1; while (i < dist.length - 1 && dist[i] < d) i++; const u = (d - dist[i - 1]) / (dist[i] - dist[i - 1]), a = way[i - 1], b = way[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.sign(b[0] - a[0]) || 1]; } };
    }
    // Everyone in the colony: x, y, which way, what kind (0 from the side, 1 from the front, 2 a chick).
    const CROWD = [[168, 582, 1, 0], [186, 580, -1, 0], [226, 584, 1, 1], [206, 590, -1, 1], [154, 598, 1, 0], [178, 602, -1, 0], [240, 601, -1, 0], [218, 608, 1, 0], [262, 594, -1, 1], [288, 604, -1, 0], [196, 621, 1, 0], [212, 624, -1, 2], [252, 628, -1, 0], [846, 634, 1, 0], [866, 640, -1, 0], [882, 630, -1, 1], [918, 652, -1, 0], [-706, 742, 1, 0], [-662, 744, -1, 2], [-771, 740, 1, 0]];
    const FAR_OFF = [[404, 556, 1], [412, 554, -1], [421, 558, 1], [428, 555, -1], [397, 559, -1], [386, 556, 1], [350, 561, 1], [812, 570, -1], [824, 567, 1], [833, 571, -1], [866, 566, 1]];
    // Now and then one takes a few small steps, looks about, or stretches its wings.
    function colony(g, t) {
      CROWD.forEach(([x, y, dir, kind], i) => {
        const T = 9 + i * 5 % 7, u = (t / T + i * 0.37) % 1, away = smooth(0.08, 0.2, u) - smooth(0.62, 0.74, u), much = (smooth(0.07, 0.1, u) * (1 - smooth(0.18, 0.21, u)) + smooth(0.61, 0.64, u) * (1 - smooth(0.72, 0.75, u))) * (kind === 1 ? 0.6 : 1), k = 0.5 * size(y), face = i % 3 === 1 && u > 0.6 && u < 0.98 ? -dir : dir;
        const o = { step: away * 16, much: i % 3 ? much : 0, flap: i % 4 === 2 ? 0.7 * smooth(0.36, 0.4, u) * (1 - smooth(0.5, 0.56, u)) * (0.6 + 0.4 * Math.sin(t * 13)) : 0.03 * Math.sin(t + i), look: kind === 1 ? Math.sin(t * 0.5 + i * 2) : 0.12 * Math.sin(t * 0.6 + i * 1.7) + (i === 17 ? 0.75 * smooth(0.3, 0.36, u) * (1 - smooth(0.52, 0.58, u)) : 0), front: kind === 1 }; (kind === 2 ? chick : penguin)(g, x + (i % 3 ? away * 11 * k : 0) * dir, y, k, face, o);
      });
    }
    // One of them runs, throws itself on its belly and slides round the bay. Ice slows it evenly until it stops; then it walks home.
    const SLIDE = track([[188, 648], [128, 692], [20, 724], [-140, 744], [-330, 752]]), ON = track([[-330, 752], [-420, 752], [-540, 750]]), HOME = track([[-540, 750], [-330, 750], [-120, 738], [30, 716], [122, 684], [190, 650], [188, 648]]), RUN = 34, WALK = 19, GLIDE = 6.4, ROUND = 96;
    function slider(g, t) {
      let u = (t + ROUND - 6) % ROUND; const go = (way, d, v, dir) => { const [x, y, to] = way.at(d); penguin(g, x, y, 0.5 * size(y), dir || to, { step: d * 0.36, much: v, flap: v > 1 ? 0.5 + 0.3 * Math.sin(t * 16) : 0 }); };
      const drop = 0.32, start = RUN * 1.1; if (u < 1.1) return go(SLIDE, u * RUN, 1.2); u -= 1.1;
      if (u < drop + GLIDE) { const v0 = 2 * (SLIDE.all - start - RUN * drop) / GLIDE, s = u - drop, d = start + (s < 0 ? RUN * u : RUN * drop + v0 * s - v0 / GLIDE * s * s / 2), [x, y] = SLIDE.at(d), k = 0.5 * size(y); dot(g, x, y, 32 * k, 5 * k, shadow(0.18)); if (s < 0) { const q = u / drop; penguin(g, x, y, k, -1, { lean: 1.25 * q * q, flap: 0.8 }); } else lying(g, x, y, k, -1, -0.05 * Math.sin(s * 5) * (1 - s / GLIDE), s < 1.8 ? 0.4 * Math.abs(Math.sin(s * 7)) : 0); if (s > 0 && s < 4) for (let i = 0; i < 5; i++) { const q = (s * 2.4 + i / 5) % 1; dot(g, x + (34 + q * 26) * k, y - (4 + 26 * q * (1 - q) * 2 + i) * k, 2.6 * k * (1 - q), 2.6 * k * (1 - q), css(P.cap, (1 - s / 4) * (1 - q))); } return; } u -= drop + GLIDE;
      if (u < 0.8) { const [x, y] = ON.at(0); return penguin(g, x, y, 0.5 * size(y), -1, { lean: 1.25 * (1 - smooth(0, 0.8, u)), flap: 0.6 * (1 - u) }); } u -= 0.8; if (u < 1.2) { const [x, y] = ON.at(0); return penguin(g, x, y, 0.5 * size(y), -1, { lean: 0.07 * Math.sin(u * 30) * (1 - u / 1.2), flap: 0.4 * Math.abs(Math.sin(u * 15)) }); } u -= 1.2;
      const there = ON.all / WALK, back = HOME.all / WALK; if (u < there) return go(ON, u * WALK, 1); u -= there; if (u < 14) { const [x, y] = ON.at(ON.all); return penguin(g, x, y, 0.5 * size(y), u < 9 ? -1 : 1, { look: 0.16 * Math.sin(u * 0.9) }); } u -= 14; if (u < back) return go(HOME, u * WALK, 1); const [x, y] = SLIDE.at(0); penguin(g, x, y, 0.5 * size(y), u - back > 5 ? -1 : 1, { look: 0.12 * Math.sin(t * 0.7) });
    }
    // Three shoot out of the sea on to the raft, stand about, and go back in on the other side. They fly plain parabolas.
    const LEAPS = [[2.4, -28, 2, 18.6], [1.6, -38, 15, 21], [3.7, 30, 10, 17.4]], TURN = 38, SEA_IN = [-104, 652], SEA_OUT = [92, 660];
    function flight(g, from, to, high, q, k) { const y0 = from[1], x = lerp(from[0], to[0], q), y = lerp(y0, to[1], q) - 4 * high * q * (1 - q), vy = to[1] - y0 - 4 * high * (1 - 2 * q); lying(g, x, y, k, 1, Math.atan2(vy, Math.abs(to[0] - from[0])) * 0.9 * (1 - smooth(0.72, 1, q)), 0.2); }
    function leapers(g, t) {
      const u = t % TURN, x0 = floeX(RAFT, t), y0 = floeY(RAFT, t), k = 0.5 * size(RAFT.y), a = gravity(RAFT.y), high = 46, up = 2 * Math.sqrt(2 * high / a), hop = 15, down = Math.sqrt(2 * hop / a) + Math.sqrt(2 * (hop + 12) / a);
      for (const [at, dx, dy, off] of LEAPS) {
        const spot = [x0 + dx, y0 + dy * 0.4 - 3], s = u - at, e = u - off, wet = [x0 + SEA_IN[0] + dx * 0.3, SEA_IN[1]], out = [x0 + SEA_OUT[0] + dx * 0.2, SEA_OUT[1]];
        splash(g, wet[0], wet[1], s + 0.03, 0.55); splash(g, out[0], out[1], e - down * 0.96, 0.45); if (s < 0 || e > down) continue; g.save(); g.beginPath(); g.rect(x0 - 200, 480, 400, (s < up / 2 ? wet[1] : e > down / 2 ? out[1] : 700) - 480); g.clip();
        if (s < up) flight(g, wet, spot, high, s / up, k); else if (s < up + 0.7) { dot(g, ...spot, 26 * k, 4 * k, shadow(0.18)); lying(g, spot[0] + 5 * (1 - Math.exp(-6 * (s - up))), spot[1], k, 1, 0); } else if (s < up + 1.3) penguin(g, spot[0] + 5, spot[1], k, 1, { lean: 1.2 * (1 - smooth(up + 0.7, up + 1.3, s)), flap: 0.6 }); else if (e < 0) penguin(g, spot[0] + 5, spot[1], k, 1, { look: 0.14 * Math.sin(t + dx), lean: 0.4 * smooth(-0.35, 0, e), flap: 0.5 * smooth(-0.5, -0.1, e) }); else { const q = e / down, y1 = spot[1], top = hop + 6, x = lerp(spot[0] + 5, out[0], q), y = lerp(y1, out[1], q) - 4 * top * q * (1 - q) * 0.8; lying(g, x, y, k, 1, lerp(-0.4, 1.05, q), 0.1); }
        g.restore();
      }
    }

    // ---------- the shore ----------
    const wall = (a, b) => `M${line(EDGE.map(([x, y]) => [x, y + a * size(y)]))} L${line([...EDGE].reverse().map(([x, y]) => [x, y + b * size(y)]))} Z`;
    function shore(g, v) {
      cut(g, wall(0, 20), css(P.ice2), 0, 0, 1, 4); cut(g, wall(13, 20), css(P.ice3), 0, 0, 1, 4); const r = rng(71); for (let i = 34; i < EDGE.length - 1; i += 2) { const [x, y] = EDGE[i], z = size(y); cut(g, `M${-3 * z} 0 L${4 * z} 0 L${(1 + r() * 3) * z} ${(9 + r() * 9) * z} Z`, css(P.ice3, 0.8), x, y, 1, 2); }
      cut(g, `M${v.l} 960 L${v.l} 739 L${line(EDGE)} L${line(BACK)} L${v.r} 527 L${v.r} 960 Z`, css(P.back), 0, 0, 1, 4); pen(g, `M${v.l} 740 L${line(EDGE)}`, css(P.cap), 3.4, 0, 1, 1, 4);
    }
    const HUT = { x: 668, y: 557, z: 0.84 };
    function hut(g) {
      const { x, y, z } = HUT, c = (d, f) => cut(g, d, f, x, y, z, 2), red = "#C9503F"; if (P.night > 0.05) halo(g, x - 8, y - 22, 50, LAMP, 0.5 * P.night); c("M-46 0 L30 0 L42 4 L-34 5 Z", shadow(0.16));
      for (const a of [-34, -12, 10, 30]) c(R(a, -14, 3, 15), dim("#4B5560")); c(R(-40, -40, 78, 28, 1), dim(red)); sides((sd, q) => c(sd > 0 ? R(20, -40, 18, 28, 1) : R(-40, -40, 18, 28, 1), shadow(0.22 * q))); for (const a of [-30, 0]) { c(R(a - 1.5, -34.5, 15, 13, 1), dim("#FBFAF5")); c(R(a, -33, 12, 10, 1), css(P.window)); } c(R(20, -34, 11, 22, 1), dim("#FBFAF5")); c(R(21.6, -32, 7.8, 20, 1), dim("#8E3A33"));
      pen(g, "M25 -12 L38 1", dim("#4B5560"), 2.2, x, y, z, 2); c("M-45 -39 L-34 -51 L32 -51 L43 -39 Z", css(P.cap)); c(R(-26, -60, 5, 11), dim("#4B5560")); pen(g, "M45 0 V-74", dim("#5E6E78"), 2, x, y, z, 2);
    }
    function paintMiddle(g, v) {
      shore(g, v); drifts(g, [[330, 552, 60], [560, 560, 80], [860, 556, 70], [30, 560, 30]]); for (const [x, y, len, up] of [[380, 545, 240, 1], [700, 549, 300, 0], [900, 566, 200, 1], [220, 566, 150, 0]]) dry(g, x, y, len, 8, -0.01, up ? css(P.cap, 0.4) : shadow(0.05), 30 + x);
      hut(g); for (const [x, y, dir] of FAR_OFF) penguin(g, x, y, 0.5 * size(y), dir); giant(g);
    }
    // ---------- near: this side ----------
    const skiX = v => clamp(v.ox + v.half - 60, 736, 790); let skis = 736;
    function block(g, x) {
      const c = (d, f) => cut(g, d, f, x, 910, 1, 5), top = "M-236 10 L-214 -64 L-168 -92 L-108 -118 L-52 -152 L6 -166 L80 -156 L80 10 Z"; c("M-262 14 L-236 -8 L-100 -20 L80 -30 L80 14 Z", shadow(0.14)); c(top, css(mix(P.ice1, P.ice2, 0.5))); g.save(); g.clip(shape(top, x, 910, 1, 5));
      c("M-168 -92 L-150 -40 L-176 20 L-60 20 L-84 -46 L-108 -118 Z", css(P.ice2)); c("M-52 -152 L-34 -96 L-52 -30 L-40 20 L100 20 L100 -170 L6 -166 Z", css(mix(P.ice2, P.ice3, 0.45))); c("M-34 -96 L-52 -30 L-40 20 L-14 20 L-24 -34 L-6 -92 Z", css(P.ice3)); c("M-128 -70 L-112 -30 L-124 20 L-104 20 L-96 -34 L-112 -74 Z", css(mix(P.ice2, P.ice3, 0.6))); c("M22 -110 L44 -60 L34 20 L52 20 L58 -64 Z", css(mix(P.ice2, P.ice3, 0.8)));
      sides((sd, q) => c(sd > 0 ? "M6 -166 L18 -90 L4 20 L100 20 L100 -170 Z" : "M-240 20 L-214 -64 L-168 -92 L-150 -40 L-176 20 Z", shadow(0.14 * q))); c("M-222 -60 L-168 -96 L-108 -122 L-52 -156 L6 -172 L90 -164 L90 -140 L52 -148 L30 -132 L4 -146 L-24 -128 L-50 -136 L-74 -108 L-104 -104 L-130 -84 L-166 -80 L-196 -58 Z", css(P.cap)); g.restore();
    }
    function paintNear(g, v) {
      g.save(); g.beginPath(); g.rect(v.l, 624, v.r - v.l, 400); g.clip(); shore(g, v); g.restore(); drifts(g, [[330, 660, 70], [700, 690, 90], [60, 736, 60], [880, 670, 90], [-420, 750, 80]]); const r = rng(83);
      for (let i = 0; i < 7; i++) dry(g, 170 + i * 130 + r() * 60, 640 + r() * 90, 130 + r() * 120, 11, -0.01, i % 2 ? css(P.cap, 0.34) : shadow(0.045), 400 + i);
      const ink = css(mix(P.back, P.shadow, 0.24)), way = curve([[182, 668], [150, 690], [118, 712], [84, 732]], 5); way.forEach(([x, y], i) => { const z = size(y); cut(g, E(x + (i % 2 ? 5 : -5) * z, y, 3 * z, 1.4 * z), ink, 0, 0, 1, 1); });
      skis = skiX(v); fall(g, skis, 716, 24, 16); for (const [a, b, col] of [[-9, -0.02, "#D9695F"], [7, 0.05, "#D9695F"]]) { const top = b * 118; cut(g, `M${a - 4} 0 L${a - 4 + top} -104 Q${a + top} -122 ${a + 5 + top} -104 L${a + 4} 0 Z`, dim(col), skis, 716, 1, 2); cut(g, `M${a - 3 + top * 0.3} -34 L${a - 3 + top * 0.46} -52 L${a + 4 + top * 0.46} -52 L${a + 4 + top * 0.3} -34 Z`, dim("#FBFAF5"), skis, 716, 1, 2); } cut(g, "M-26 4 Q-10 -10 2 -7 Q18 -12 28 4 Z", css(P.cap), skis, 716);
      cut(g, land(nearY, v), css(P.near)); drifts(g, [[-560, 806, 170], [-140, 800, 120], [330, 796, 150], [560, 850, 160], [-380, 876, 150]]); strokes(g, v, rng(97), 786, 720, P.cap);
      if (v.half > 500) block(g, v.ox + v.half);
    }
    const FLAG = 5;
    function flag(g, t, v) { const x = HUT.x + 45 * HUT.z, y = HUT.y - 74 * HUT.z, w = clamp(gust(x, t, v.wind), 0.3, 2.4), wave = i => 2.4 * i / FLAG * Math.sin(t * (3 + w) - i * 1.3), low = (2.4 - w) * 3; g.fillStyle = dim("#F2A24C"); g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= FLAG; i++) g.lineTo(x + i * 4.4, y + wave(i) + low * i / FLAG); for (let i = FLAG; i >= 0; i--) g.lineTo(x + i * 4.4, y + 13 + wave(i) + low * i / FLAG); g.fill(); }

    // ---------- the cat's hat is alive ----------
    let now = 0;
    function hat(g) { const u = now % 7; g.save(); chick(g, 0, -13, 0.72, u > 4.4 ? -1 : 1, { look: 0.14 * Math.sin(now * 0.9), flap: u > 2.4 && u < 3.1 ? 0.5 * Math.abs(Math.sin(now * 14)) : 0, lean: 0.04 * Math.sin(now * 1.7), ground: false }); g.restore(); }

    // ---------- passers-by ----------
    let marching = null, hauling = null;
    // A line of penguins goes by behind the van and round the cat. The last one stops to stare at the chick on its head, then has to slide after the others.
    function parade(stage) {
      const way = track([[500, 676], [330, 672], [196, 676], [122, 698], [84, 726], [-20, 746], [-200, 757], [-600, 759], [-1100, 760], [-1900, 760]]), PACE = 26, GAP = 30, N = 6, STOP = 296, STARE = 6.4; let lead, last, held, slide;
      const draw = (g, t) => {
        for (let i = N - 1; i >= 0; i--) { const d = lead - i * GAP; if (d <= 0) continue; const [x, y, dir] = way.at(d); penguin(g, x, y, 0.5 * size(y) * (1 - 0.05 * (i % 3)), dir, { step: d * 0.34 + i, much: 1, look: 0.08 * Math.sin(t * 0.8 + i * 2) }); }
        if (last <= 0) return; const [x, y, dir] = way.at(last), k = 0.5 * size(y), staring = held > 0 && held < STARE;
        if (slide > 20.5) { dot(g, x, y, 24 * k, 4 * k, shadow(0.18)); lying(g, x, y, k * 0.72, dir, 0.04 * Math.sin(t * 6), 0.3 * Math.abs(Math.sin(t * 5)), true); return; }
        const s = held, hop = staring && s > 2.6 && s < 3.6 ? 12 * k * Math.abs(Math.sin((s - 2.6) * TAU)) : 0, back = staring && s > 5 ? dir : 1; chick(g, x, y - hop, k * 1.05, staring ? back : dir, { step: last * 0.5, much: staring ? 0 : 1, look: staring ? s < 5 ? -0.16 + 0.24 * Math.sin(s * 1.9) : 0.1 : 0, flap: hop ? 0.9 : 0, lean: staring && s < 5 ? 0.1 * smooth(0.3, 1, s) : 0 });
      };
      return passing("air", () => { lead = 36; last = lead - N * GAP - 8; held = 0; slide = 0; }, dt => {
        if (!stage.parked) return false; marching = draw; lead += PACE * dt;
        // It pushes off at 80 and the ice slows it down to walking pace.
        if (last < STOP || held >= STARE) { if (held >= STARE && !slide) slide = 80; if (slide) slide = Math.max(0.01, slide - 11.5 * dt); last = Math.min(lead - N * GAP, last + Math.max(PACE, slide) * dt); } else held += dt;
        const over = way.at(last)[0] < stage.view.ox - stage.view.half - 50; if (over) marching = null; return over;
      }, () => {});
    }

    const SEAL = {
      body: sprite("M-66 -6 C-58 -22 -30 -36 4 -37 C30 -38 46 -34 56 -28 C62 -20 60 -8 52 -3 C30 2 -40 2 -66 -6 Z", 1, 3), belly: sprite("M-60 -6 C-40 -12 0 -10 30 -16 C46 -20 58 -18 58 -12 C56 -4 40 0 10 0 C-20 1 -50 0 -60 -6 Z", 1, 2), spots: sprite(`${E(-24, -26, 4, 2.6)} ${E(-8, -31, 5, 2.6)} ${E(12, -29, 4, 3)} ${E(-38, -19, 3.4, 2)} ${E(28, -32, 4, 2.2)} ${E(2, -22, 3, 2)} ${E(-14, -18, 3, 1.8)}`, 1, 1),
      tail: sprite("M0 -3 C-10 -9 -22 -12 -28 -10 C-24 -5 -26 0 -30 4 C-20 6 -8 4 0 3 Z", 1, 2), fin: sprite("M0 0 C-6 6 -12 16 -18 18 C-10 20 4 14 8 3 Z", 1, 1), head: sprite("M-16 6 C-18 -10 -8 -18 4 -17 C14 -16 22 -9 25 -3 C25 3 18 5 10 5 C2 10 -12 12 -16 6 Z", 1, 2), snout: sprite("M10 -9 C18 -10 25 -5 25 -1 C24 4 17 5 11 4 C8 0 8 -6 10 -9 Z", 1, 1), jaw: sprite("M4 3 C10 3 18 3 22 4 C18 10 8 12 2 9 Z", 1, 1)
    };
    // It comes up beside the biggest floe, throws itself on to it, shuffles in, yawns, rolls over for a scratch, and slides off the other side.
    function seal() {
      const UP = 1.6, JUMP = 2.4, ON_ICE = 3.3, HEAVE = 6.3, YAWN = 8.2, ROLL = 11.6, SCRATCH = 13, OVER = 17.4, LEAVE = 19.2, OFF = 22, END = 25.5, Z = 1.24, SIDE = 236; let age, x = 0;
      // roll 0 is belly down and 1 is belly up: the belly comes round the side of the body, and the head turns over with it.
      const animal = (g, t, { a = 0, squash = 0, yawn = 0, roll = 0, scratch = 0 }) => {
        const fur = dim("#7C8AA0"), dark = dim("#5C6A84"), pale = dim("#D3D9DF"), up = Math.cos(Math.PI * roll); g.save(); g.scale(-Z, Z); g.rotate(a); g.scale(1 - squash * 0.12, 1 + squash * 0.16);
        g.save(); g.translate(-60, -5); g.rotate(0.12 * Math.sin(t * 1.7) + squash * 0.3); fill(g, SEAL.tail, dark); g.restore(); fill(g, SEAL.body, fur); g.save(); g.clip(SEAL.body); g.save(); g.translate(0, -22 * roll); if (roll < 0.98) fill(g, SEAL.spots, dark); g.restore(); if (roll > 0.02) dot(g, 0, lerp(4, -26, roll), 60, lerp(6, 19, roll), pale); else fill(g, SEAL.belly, pale); sides((sd, q) => dot(g, -sd * 54, -16, 24, 26, shadow(0.12 * q))); g.restore();
        g.save(); g.translate(26, lerp(-9, -31, roll)); g.scale(1, up < 0 ? -1 : 1); g.rotate(roll > 0.9 ? 0.5 + scratch * 0.35 * Math.sin(t * 11) : 0.1 + squash * 0.4); fill(g, SEAL.fin, dark); g.restore();
        g.save(); g.translate(56, -21); g.scale(1, Math.abs(up) < 0.15 ? 0.15 * (up < 0 ? -1 : 1) : up); g.rotate(-0.16 - 0.5 * yawn + 0.05 * Math.sin(t * 0.9)); if (yawn > 0.02) { g.save(); g.translate(2, 2); g.rotate(yawn * 0.62); g.translate(-2, -2); fill(g, SEAL.jaw, dark); g.restore(); g.fillStyle = dim("#D98A8E"); g.beginPath(); g.moveTo(4, 3); g.lineTo(20, 2); g.lineTo(4 + 15 * Math.cos(yawn * 0.62), 3 + 15 * Math.sin(yawn * 0.62)); g.fill(); }
        fill(g, SEAL.head, fur); fill(g, SEAL.snout, pale); dot(g, 24, -4, 2.8, 2.3, "#2B2A36"); const shut = yawn > 0.3 || scratch > 0.2 || t % 4.1 < 0.14; if (shut) { g.strokeStyle = "#2B2A36"; g.lineWidth = 1.7; g.lineCap = "round"; g.beginPath(); g.moveTo(5, -8); g.quadraticCurveTo(8, -5.6, 11, -8); g.stroke(); } else { dot(g, 8, -8, 3, 3.3, "#2B2A36"); dot(g, 9, -9.2, 1, 1, "#FBFAF5"); }
        g.strokeStyle = dark; g.lineWidth = 0.8; g.beginPath(); for (const q of [-1.5, 0.5, 2.5]) { g.moveTo(18, -1 + q * 0.6); g.lineTo(8, q * 1.5); } g.stroke(); g.restore(); g.restore();
      };
      const show = (g, t) => {
        const sea = BED.y + 14, fx = floeX(BED, t), fy = floeY(BED, t) - 4, right = fx + SIDE, q = (a, b) => smooth(a, b, age), clip = () => { g.beginPath(); g.rect(fx - 400, 400, 800, sea - 400); g.clip(); };
        splash(g, right - 24, sea, age - JUMP - 0.05, 1.15); splash(g, fx - 226, sea, age - OFF + 0.35, 1.25); g.save();
        if (age < JUMP) { ring(g, right, sea, age - 0.3, 1.8, 50); clip(); g.translate(right - 20, sea + 44 - 30 * q(0.1, 0.7) + 88 * q(UP, JUMP - 0.2)); g.rotate(0.5); animal(g, t, {}); g.restore(); return; }
        if (age < ON_ICE) { const s = (age - JUMP) / (ON_ICE - JUMP); clip(); g.translate(lerp(right, fx + 78, s), lerp(sea + 50, fy, s) - 4 * 46 * s * (1 - s)); g.rotate(lerp(0.75, 0, smooth(0.3, 1, s))); animal(g, t, {}); g.restore(); return; }
        if (age > LEAVE) { const s = clamp((age - LEAVE) / (OFF - LEAVE), 0, 1), slip = s * s; x = -8 - 230 * slip; const over = smooth(-60, -170, x); clip(); g.translate(fx + x, fy + 64 * over * over + Math.max(0, age - OFF) * 140); g.rotate(-0.6 * over); animal(g, t, { squash: 0.5 * Math.sin(s * 14) * (1 - s) }); g.restore(); return; }
        const h = clamp((age - ON_ICE - 0.5) / (HEAVE - ON_ICE - 0.5), 0, 1), beat = h * 3, part = beat % 1; x = lerp(78, -8, (Math.floor(beat) + smooth(0.35, 0.8, part)) / 3); const moving = h > 0 && h < 1 ? Math.sin(Math.PI * part) : 0, bump = 0.5 * Math.exp(-5 * (age - ON_ICE)) * Math.cos(14 * (age - ON_ICE)); dot(g, fx + x, fy + 1, 82, 8, shadow(0.16)); g.translate(fx + x, fy);
        animal(g, t, { squash: moving - bump, yawn: q(YAWN, YAWN + 0.7) * (1 - q(YAWN + 1.9, YAWN + 2.5)), roll: q(ROLL, SCRATCH) * (1 - q(OVER, OVER + 1.3)), scratch: q(SCRATCH, SCRATCH + 0.3) * (1 - q(OVER - 0.5, OVER)) }); g.restore();
      };
      return passing("air", () => { age = 0; hauling = show; }, dt => {
        age += dt; const s = age - ON_ICE + 0.05, e = age - OFF + 0.3, on = s > 0 && e < 0; BED.dip = s > 0 ? 6 * (e < 0 ? 1 - Math.exp(-3 * s) * Math.cos(5 * s) : Math.exp(-1.4 * e) * Math.cos(4 * e)) : 0; BED.tip = on ? x * 0.00022 * Math.min(1, s * 3) : e > 0 ? -0.04 * Math.exp(-1.5 * e) * Math.cos(4 * e) : 0;
        if (age > END) { hauling = null; BED.dip = BED.tip = 0; } return age > END;
      }, () => {});
    }

    return {
      van: VAN, cat: CAT, kite: { x: 20, y: 570 }, water: { top: 622, bottom: 700 }, guests: { parade, seal }, hat,
      // What the visitor from far away stops above: the hut, or on a narrow window a berg out at sea.
      lure: v => HUT.x + 44 < v.ox + v.half ? { x: HUT.x - 2, foot: HUT.y, top: HUT.y - 43 } : { x: 268, foot: 520, top: 488 },
      tall: v => [{ l: -716, r: -66, t: 110 }, { l: v.l, r: -780, t: 410 }, { l: 616, r: 730, t: 484 }],
      layers: [{ name: "far", top: 330, bottom: 560, paint(g, v) { far(g, v); paintMirror(g.getTransform().a, v); } }, { name: "middle", top: 100, bottom: 760, paint: paintMiddle }, { name: "near", top: 540, bottom: 912, paint: paintNear }],
      after: {
        far: water,
        middle(g, t, v) { now = t; blocks(g, t); const narrow = Math.max(-462, v.ox - v.half + 170); BED.x = narrow; for (const f of FLOES) { floe(g, f, t); if (f === RAFT) leapers(g, t); if (f === BED && hauling) hauling(g, t); } flag(g, t, v); smoke(g, HUT.x - 20, HUT.y - 52, t, 5, 0.36); },
        near(g, t) { colony(g, t); slider(g, t); if (marching) marching(g, t); }
      },
      camp(g, t) { lights(g, t, [603, 615], [skis, 612]); fire(g, t, 292, 734); }, front() {}
    };
  }
};
