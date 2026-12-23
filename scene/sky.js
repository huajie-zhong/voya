// The sky and everything in it: the sun or moon, stars, clouds, and rain, snow, fog or petals.
(function () {
  "use strict";
  const { TAU, clamp, lerp, mix, css, rng, sprite, cut, dry, E, R } = Paper;
  const { P, STOPS, SKY_END, shadow, dim, halo } = Palette;
  const { WHITE } = Props,
    U = 900;

  const PUFFS = [
    [
      [-42, 0, 20],
      [-16, -12, 28],
      [14, -8, 25],
      [40, 0, 18],
    ],
    [
      [-30, 0, 17],
      [-6, -10, 23],
      [20, -3, 19],
    ],
    [
      [-56, 2, 16],
      [-30, -9, 24],
      [0, -17, 29],
      [32, -8, 23],
      [58, 2, 15],
    ],
  ];
  const SUN = sprite(E(0, 0, 54)),
    MOON = sprite(E(0, 0, 46)),
    CRATERS = sprite(`${E(-14, -12, 10, 9)} ${E(16, 4, 7, 6)} ${E(-6, 20, 8, 6)} ${E(14, -22, 5)} ${E(-28, 10, 4.5)}`);
  const BANK = sprite(`${E(-260, 0, 300, 24)} ${E(120, -10, 330, 30)} ${E(420, 6, 260, 20)}`, 1, 26);
  const cr = rng(5),
    CLOUDS = Array.from({ length: 8 }, (_, i) => ({
      x: ((i * 0.618) % 1) * 2 - 1 + (cr() - 0.5) * 0.12,
      y: 78 + cr() * 120,
      i: i % 3,
      z: 0.78 + cr() * 0.36,
      v: 3 + cr() * 3,
    }));
  const sr = rng(9),
    STARS = Array.from({ length: 38 }, () => ({
      x: sr() * 2 - 1,
      y: 16 + sr() * 330,
      r: 1.2 + sr() * 1.3,
      p: sr() * TAU,
    }));
  const wr = rng(19),
    DROPS = Array.from({ length: 130 }, () => ({ x: wr() * 2 - 1, y: wr() * U, d: 0.4 + wr() * 0.6, p: wr() * TAU }));
  const wrap = (x, half) => ((((x + half) % (2 * half)) + 2 * half) % (2 * half)) - half;

  window.Sky = function (stage) {
    const { view, place } = stage;

    function paintSky(g) {
      const q = g.createLinearGradient(0, 0, 0, SKY_END),
        r = rng(31);
      for (const [n, at] of STOPS) q.addColorStop(at, css(P[n]));
      g.fillStyle = q;
      g.fillRect(-view.half - 2, 0, view.half * 2 + 4, SKY_END + 60);
      for (let i = 0; i < 7; i++)
        dry(
          g,
          (r() * 2 - 1) * view.half,
          40 + i * 66 + r() * 26,
          300 + r() * 340,
          20 + r() * 22,
          (r() - 0.5) * 0.05,
          css(i % 3 ? P.light : P.sky1, (i % 3 ? 0.075 : 0.1) * (1 - 0.45 * P.night)),
          100 + i,
        );
    }
    function paintCloud(g, i) {
      const puffs = PUFFS[i],
        wet = stage.weather.scene === "rain" ? 0.3 : 0,
        tone = (c) => css(mix(c, P.shadow, wet)),
        at = (d, f) => cut(g, d, f, i * 400, 0, 1.45);
      const min = Math.min(...puffs.map((p) => p[0] - p[2])),
        max = Math.max(...puffs.map((p) => p[0] + p[2])),
        low = tone(mix(P.cloud, P.shadow, 0.24)),
        body = tone(mix(P.cloud, P.sky2, 0.2)),
        hi = tone(mix(P.cloud, P.light, 0.55 - 0.4 * P.night));
      at(R(min + 8, 6, max - min - 16, 10, 5), low);
      for (const [x, y, r] of puffs) at(E(x + 3, y + 8, r), low);
      for (const [x, y, r] of puffs) at(E(x, y, r), body);
      at(R(min + 6, -2, max - min - 12, 12, 6), body);
      for (const [x, y, r] of puffs) at(E(x - r * 0.06, y - r * 0.16, r * 0.8), hi);
    }
    const paint = () => stage.picture("sky", -view.half - 2, 0, view.half + 2, SKY_END + 50, view.kl * 0.5, paintSky);
    const paintClouds = () =>
      PUFFS.forEach((_, i) =>
        stage.picture("cloud" + i, i * 400 - 120, -85, i * 400 + 120, 45, view.kl, (g) => paintCloud(g, i)),
      );

    // The day runs left to right: the left edge is midnight, the right edge the next midnight.
    const skyX = (h) => lerp(-0.86, 0.86, h / 24) * view.half;
    function orbAt(h) {
      const { rise, set } = stage.sun,
        u = h + 24 < set + 0.45 ? h + 24 : h;
      if (u >= rise - 0.45 && u <= set + 0.45) {
        const a = Math.sin((Math.PI * (u - rise)) / (set - rise));
        return { x: skyX(h), y: 455 - 310 * (a < 0 ? a * 3.4 : a), sun: true };
      }
      const n = (u > set ? u : u + 24) - set - 0.45;
      return {
        x: skyX(h),
        y: 610 - 460 * Math.pow(Math.max(0, Math.sin((Math.PI * n) / (23.1 - set + rise))), 0.6),
        sun: false,
      };
    }
    const orb = () => orbAt(Sun.hour(stage.now));
    function drawOrb(g, o) {
      g.save();
      g.globalAlpha = view.shine;
      if (o.sun) {
        halo(g, o.x, o.y, 122, P.orb, 0.5);
        g.translate(o.x, o.y);
        g.fillStyle = css(P.orb);
        g.fill(SUN);
        g.restore();
        return;
      }
      halo(g, o.x, o.y, 112, P.orb, 0.46);
      const r = 46,
        age = (stage.now.getTime() / 86400000 + 2440587.5 - 2451550.1) / 29.530588853;
      let ph = age - Math.floor(age);
      g.translate(o.x, o.y);
      g.fillStyle = css(mix(P.sky1, P.sky3, 0.5));
      g.fill(MOON);
      g.clip(MOON);
      if (ph > 0.5) {
        g.scale(-1, 1);
        ph = 1 - ph;
      }
      const q = Math.cos(TAU * ph);
      g.beginPath();
      g.arc(0, 0, r + 4, -Math.PI / 2, Math.PI / 2);
      if (q > 0) g.ellipse(0, 0, q * r, r + 4, 0, Math.PI / 2, -Math.PI / 2, true);
      else g.ellipse(0, 0, -q * (r + 4), r + 4, 0, Math.PI / 2, Math.PI * 1.5, false);
      g.fillStyle = css(P.orb);
      g.fill();
      g.clip();
      g.fillStyle = css(mix(P.orb, P.shadow, 0.16));
      g.fill(CRATERS);
      g.restore();
    }
    function drawStars(g) {
      const a = P.night * view.shine;
      if (a > 0.02)
        for (const q of STARS) {
          g.fillStyle = `rgba(255,255,255,${a * (0.62 + 0.38 * Math.sin(stage.t * 1.4 + q.p))})`;
          g.beginPath();
          g.arc(q.x * (view.half + 20), q.y, q.r, 0, TAU);
          g.fill();
        }
    }
    function drawClouds(g) {
      const { weather, t } = stage,
        gray = weather.scene === "rain" ? 0.45 : weather.scene === "fog" ? 0.15 : null;
      if (gray != null) {
        g.fillStyle = css(mix(P.cloud, P.shadow, gray), 0.22);
        g.fillRect(-view.half, 0, view.half * 2, SKY_END);
      }
      const wet = weather.scene === "rain" || weather.scene === "snow",
        n = weather.cloud == null ? (wet ? 7 : 4) : clamp(Math.round(1 + weather.cloud * 0.06), wet ? 5 : 1, 8);
      for (const c of CLOUDS.slice(0, n)) {
        const p = stage.pictures["cloud" + c.i],
          x = wrap(c.x * view.half + t * (c.v + weather.wind * 0.2), view.half + 170);
        g.drawImage(p.c, x - 120 * c.z, c.y - 85 * c.z, p.w * c.z, p.h * c.z);
      }
    }
    const fogBank = (g, y, a, i) => {
      g.save();
      g.translate(Math.sin(stage.t * 0.06 + i * 2) * 90 + (i % 2 ? 160 : -160), y);
      g.scale(Math.max(1, view.half / 620), 1);
      g.fillStyle = css(mix(P.cloud, WHITE, 0.35), a);
      g.fill(BANK);
      g.restore();
    };
    function drawFalling(g) {
      const { weather, t } = stage,
        half = view.half + 40,
        kind = weather.scene;
      if (kind === "rain") {
        g.strokeStyle = css(mix(P.light, P.sky1, 0.35), 0.55);
        g.lineCap = "round";
        g.lineWidth = 1.8;
        g.beginPath();
        for (const f of DROPS) {
          const y = ((f.y + t * (520 + 300 * f.d)) % (U + 40)) - 20,
            x = wrap(f.x * half - y * 0.12, half),
            n = 12 + 14 * f.d;
          g.moveTo(x, y);
          g.lineTo(x - n * 0.14, y + n);
        }
        g.stroke();
      } else if (kind === "snow")
        for (const f of DROPS) {
          const y = (f.y + t * (15 + 24 * f.d)) % U,
            x = wrap(f.x * half + Math.sin(t * 0.9 + f.p) * 12 * f.d + t * (8 + weather.wind * 0.6) * f.d, half);
          g.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * f.d})`;
          g.beginPath();
          g.arc(x, y, 1.1 + 2.3 * f.d, 0, TAU);
          g.fill();
        }
      else if (kind === "petals")
        for (const f of DROPS.slice(0, 50)) {
          const y = (f.y + t * (22 + 20 * f.d)) % U,
            x = wrap(f.x * half + Math.sin(t * 0.8 + f.p) * 26 * f.d + t * 16 * f.d, half);
          g.fillStyle = dim("#F3B9C6", 0.4);
          g.beginPath();
          g.ellipse(x, y, 5 * f.d, 2.8 * f.d, t * 0.9 + f.p, 0, TAU);
          g.fill();
        }
    }
    function drawRings(g) {
      const t = stage.t;
      if (stage.weather.scene !== "rain" || !place.water) return;
      g.strokeStyle = css(mix(P.sea, WHITE, 0.6), 0.6);
      g.lineWidth = 1.6;
      for (let i = 0; i < 16; i++) {
        const q = (t * 0.9 + i * 0.37) % 1,
          n = Math.floor(t * 0.9 + i * 0.37),
          r = rng(n * 31 + i);
        g.globalAlpha = 1 - q;
        g.beginPath();
        g.ellipse(
          lerp(view.l, view.r, r()),
          lerp(place.water.top + 12, place.water.bottom, r()),
          3 + q * 13,
          1 + q * 4,
          0,
          0,
          TAU,
        );
        g.stroke();
      }
      g.globalAlpha = 1;
    }

    return {
      paint,
      paintClouds,
      x: skyX,
      orbAt,
      orb,
      drawClouds,
      drawLights(g) {
        drawStars(g);
        drawOrb(g, orb());
      },
      // On the land and water beyond the camp.
      drawFar(g) {
        drawRings(g);
        if (stage.weather.scene !== "fog") return;
        g.fillStyle = css(P.sky3, 0.3);
        g.fillRect(view.l, 0, view.r - view.l, U);
        fogBank(g, 560, 0.5, 0);
        fogBank(g, 618, 0.42, 1);
      },
      drawNear(g) {
        if (stage.weather.scene === "fog") {
          fogBank(g, 752, 0.34, 2);
          fogBank(g, 800, 0.3, 3);
        }
      },
      drawFalling(g) {
        drawFalling(g);
        if (stage.weather.scene === "rain") {
          g.fillStyle = shadow(0.1);
          g.fillRect(-view.half, 0, view.half * 2, U);
        }
      },
    };
  };
})();
