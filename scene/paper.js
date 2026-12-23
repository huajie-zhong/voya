// Drawing with the look of the painted town: flat shapes with slightly bent, hand-cut edges.
// Every shape is an SVG path string, cut once and then reused.
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const lum = (c) => (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255;
  function rng(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function lattice(ix, iy, s) {
    let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(s, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, s) {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      fx = x - ix,
      fy = y - iy,
      u = fx * fx * (3 - 2 * fx),
      v = fy * fy * (3 - 2 * fy);
    return lerp(
      lerp(lattice(ix, iy, s), lattice(ix + 1, iy, s), u),
      lerp(lattice(ix, iy + 1, s), lattice(ix + 1, iy + 1, s), u),
      v,
    );
  }
  const WOBBLE = 0.52;
  function bend(x, y, amp) {
    amp *= WOBBLE;
    let a = 0,
      b = 0,
      f = 0.021,
      m = 1;
    for (let o = 0; o < 3; o++) {
      a += (vnoise(x * f, y * f, 1) - 0.5) * m;
      b += (vnoise(x * f, y * f, 2) - 0.5) * m;
      f *= 2.2;
      m *= 0.62;
    }
    return [x + a * amp, y + b * amp];
  }
  function flatten(d, z) {
    const t = d.match(/-?\d*\.?\d+(?:e[-+]?\d+)?|[A-Za-z]/g),
      out = [];
    let sub,
      x = 0,
      y = 0,
      i = 0,
      c = "";
    const n = () => +t[i++],
      steps = (len) => Math.max(1, Math.ceil((len * z) / 3));
    const line = (nx, ny) => {
      const k = steps(Math.hypot(nx - x, ny - y));
      for (let j = 1; j <= k; j++) sub.push([lerp(x, nx, j / k), lerp(y, ny, j / k)]);
      x = nx;
      y = ny;
    };
    while (i < t.length) {
      if (/[A-Za-z]/.test(t[i])) c = t[i++];
      if (c === "M") {
        x = n();
        y = n();
        sub = [[x, y]];
        out.push(sub);
        c = "L";
      } else if (c === "L") line(n(), n());
      else if (c === "H") line(n(), y);
      else if (c === "V") line(x, n());
      else if (c === "h") line(x + n(), y);
      else if (c === "v") line(x, y + n());
      else if (c === "Q" || c === "C") {
        const p = c === "Q" ? [n(), n(), n(), n()] : [n(), n(), n(), n(), n(), n()],
          ex = p[p.length - 2],
          ey = p[p.length - 1],
          x0 = x,
          y0 = y,
          k = Math.max(4, steps(Math.hypot(p[0] - x, p[1] - y) + Math.hypot(ex - p[0], ey - p[1])));
        for (let j = 1; j <= k; j++) {
          const u = j / k,
            v = 1 - u;
          sub.push(
            c === "Q"
              ? [v * v * x0 + 2 * v * u * p[0] + u * u * ex, v * v * y0 + 2 * v * u * p[1] + u * u * ey]
              : [
                  v * v * v * x0 + 3 * v * v * u * p[0] + 3 * v * u * u * p[2] + u * u * u * ex,
                  v * v * v * y0 + 3 * v * v * u * p[1] + 3 * v * u * u * p[3] + u * u * u * ey,
                ],
          );
        }
        x = ex;
        y = ey;
      } else if (c === "Z") {
        line(sub[0][0], sub[0][1]);
        sub.closed = true;
        c = "";
      } else throw new Error(`Paper can't read this path at "${t[i - 1]}": ${d}`);
    }
    return out;
  }
  const cuts = new Map();
  function shape(d, x = 0, y = 0, z = 1, amp = 7) {
    const key = `${x}|${y}|${z}|${amp}|${d}`,
      had = cuts.get(key);
    if (had) return had;
    const p = new Path2D();
    cuts.set(key, p);
    for (const sub of flatten(d, z)) {
      sub.forEach((q, i) => {
        const [a, b] = bend(x + q[0] * z, y + q[1] * z, amp);
        i ? p.lineTo(a, b) : p.moveTo(a, b);
      });
      if (sub.closed) p.closePath();
    }
    return p;
  }
  const cut = (g, d, fill, x, y, z, amp) => {
    g.fillStyle = fill;
    g.fill(shape(d, x, y, z, amp));
  };
  const pen = (g, d, stroke, lw, x, y, z, amp) => {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.stroke(shape(d, x, y, z, amp));
  };
  const E = (cx, cy, rx, ry = rx) => {
    const a = rx * 0.5523,
      b = ry * 0.5523;
    return `M${cx - rx} ${cy} C${cx - rx} ${cy - b} ${cx - a} ${cy - ry} ${cx} ${cy - ry} C${cx + a} ${cy - ry} ${cx + rx} ${cy - b} ${cx + rx} ${cy} C${cx + rx} ${cy + b} ${cx + a} ${cy + ry} ${cx} ${cy + ry} C${cx - a} ${cy + ry} ${cx - rx} ${cy + b} ${cx - rx} ${cy} Z`;
  };
  const R = (x, y, w, h, r = 0) =>
    `M${x + r} ${y} L${x + w - r} ${y} Q${x + w} ${y} ${x + w} ${y + r} L${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} L${x} ${y + r} Q${x} ${y} ${x + r} ${y} Z`;

  function dry(g, x, y, len, wid, ang, col, seed) {
    const key = `dry|${x}|${y}|${len}|${wid}|${ang}|${seed}`;
    let p = cuts.get(key);
    if (!p) {
      p = new Path2D();
      cuts.set(key, p);
      const r = rng(seed),
        c = Math.cos(ang),
        n = Math.sin(ang),
        rows = Math.max(3, Math.round(wid / 2.6)),
        bow = (r() - 0.5) * len * 0.03;
      const at = (a, v) => {
        const w = v + bow * (1 - ((2 * a) / len) ** 2);
        return [x + a * c - w * n, y + a * n + w * c];
      };
      for (let i = 0; i < rows; i++) {
        const e = Math.abs(i / (rows - 1) - 0.5) * 2,
          v = (i / (rows - 1) - 0.5) * wid,
          end = len / 2 - r() * len * (0.03 + 0.16 * e);
        let u = -len / 2 + r() * len * (0.02 + 0.1 * e);
        while (u < end) {
          const to = Math.min(end, u + len * (0.6 + r() * 0.7));
          p.moveTo(...at(u, v));
          p.quadraticCurveTo(...at((u + to) / 2, v), ...at(to, v));
          u = to + len * (0.008 + r() * 0.02);
        }
      }
    }
    g.strokeStyle = col;
    g.lineWidth = 3.7;
    g.lineCap = "round";
    g.stroke(p);
  }

  // A sprite is cut around its own origin at size z, to be moved with translate().
  const sprite = (d, z = 1, amp = 6) => shape(d, 0, 0, z, amp);
  const forget = () => cuts.clear();

  // A smooth line through all the points, n steps from each to the next. A point may carry more numbers, such as a width.
  function curve(pts, n) {
    const out = [],
      last = pts.length - 1;
    for (let i = 0; i < last; i++) {
      const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(last, i + 2)]];
      for (let k = 0; k < n; k++) {
        const u = k / n;
        out.push(
          b.map(
            (_, j) =>
              0.5 *
              (2 * b[j] +
                (c[j] - a[j]) * u +
                (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u +
                (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u),
          ),
        );
      }
    }
    out.push(pts[last]);
    return out;
  }

  window.Paper = {
    TAU,
    clamp,
    lerp,
    smooth,
    hex,
    mix,
    css,
    lum,
    rng,
    vnoise,
    shape,
    sprite,
    cut,
    pen,
    dry,
    curve,
    E,
    R,
    forget,
  };
})();
