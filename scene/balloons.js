// The hot air balloons that carry the dates.
(function () {
  "use strict";
  const { clamp, smooth, sprite, R } = Paper;
  const { P, LAMP, sides, halo } = Palette;
  const U = 900;
  const BAL = {
    body: sprite("M0 -50 C31 -50 52 -25 50 0 C46 28 21 44 11 62 L-11 62 C-21 44 -46 28 -50 0 C-52 -25 -31 -50 0 -50 Z"),
    mid: sprite("M-9 -51 C-15 -20 -13 30 -5 63 L5 63 C13 30 15 -20 9 -51 Z"),
    l: sprite("M-33 -42 C-46 -15 -37 28 -11 62 L-7 63 C-25 28 -31 -12 -20 -49 Z"),
    r: sprite("M33 -42 C46 -15 37 28 11 62 L7 63 C25 28 31 -12 20 -49 Z"),
    band: sprite(
      "M-60 -4 Q0 16 60 -4 L60 6 L48 17 L38 11 L26 22 L14 15 L0 25 L-14 15 L-26 22 L-38 11 L-48 17 L-60 6 Z",
    ),
    dark: sprite("M14 -62 C44 -22 34 32 -2 72 L72 72 L72 -62 Z"),
    basket: sprite(R(-11, 80, 22, 16, 3)),
    rim: sprite(R(-13, 78, 26, 5, 2)),
    weave: sprite("M-9 86 H9 M-10 91 H10 M-4 83 V95 M4 83 V95"),
    flame: sprite("M-5 74 Q-6 65 0 58 Q6 65 5 74 Z"),
  };
  const EVENT_COLORS = ["#4FA3A0", "#8E83B8", "#6F8FA8", "#7C9A69"];
  const colorOf = (i) => {
    if (i.kind === "deadline") return "#D9695F";
    let h = 0;
    for (const c of i.title) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return EVENT_COLORS[h % EVENT_COLORS.length];
  };
  const idOf = (i) => `${i.kind}|${i.id || i.title}|${i.start && +i.start}`;
  const sizes = (far) => (far ? [14, 13] : [17, 15]);

  window.Balloons = function (stage, sky) {
    const { view } = stage;
    let balloons = [],
      leaving = [];
    const font = (g, bold, size) => {
      g.font = `${bold ? 700 : 500} ${size * view.text}px Mali, "Segoe UI", sans-serif`;
    };
    function signText(g, item, far) {
      const text = view.text;
      const [f1, f2] = sizes(far),
        max = 210 * text;
      const top = Agenda.label(item, stage.now),
        letters = [...item.title].slice(0, 80);
      let title = item.title.length > 200 ? letters.join("") : item.title;
      font(g, false, f2);
      if (g.measureText(title).width > max) {
        while (letters.length > 1 && g.measureText(letters.join("") + "…").width > max) letters.pop();
        title = letters.join("").trimEnd() + "…";
      }
      const w2 = g.measureText(title).width;
      font(g, true, f1);
      return { top, title, w: Math.max(w2, g.measureText(top).width) + 32 * text };
    }
    function arrange(g, items) {
      const now = stage.now,
        t = stage.t,
        s = view.scale,
        text = view.text,
        place = stage.place;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      const chosen = Agenda.pick(items, now),
        signs = new Map(),
        sign = (i, far) => {
          if (!signs.has(i)) signs.set(i, signText(g, i, far));
          return signs.get(i);
        };
      // The page's own text at the top: the buttons, and in narrow windows the clock. 40 leaves room for the red count.
      const tops = [".tools", ".when"]
        .map((q) => document.querySelector(q).getBoundingClientRect())
        .filter((q) => q.top / s < U / 3);
      const blocked = [
        ...tops.map((q) => ({
          l: q.left / s > (view.half * 2) / 3 ? (q.left - 40) / s - view.half : -view.half,
          r: q.left / s > (view.half * 2) / 3 ? view.half : (q.right + 8) / s - view.half,
          t: 0,
          b: (q.bottom + 8) / s,
        })),
        ...place.tall(view).map((b) => ({ l: b.l - view.ox, r: b.r - view.ox, t: b.t, b: U })),
      ];
      const placed = Agenda.layout(chosen, {
        half: view.half,
        skyX: sky.x,
        skyY: (h) => clamp(sky.orbAt(h).y, 110, 390),
        width: (i, far) => sign(i, far).w,
        blocked,
        text,
      });
      g.restore();
      const old = new Map(balloons.map((b) => [b.id, b]));
      balloons = placed.map((b) => ({
        ...b,
        id: idOf(b.item),
        ...sign(b.item, b.far),
        col: colorOf(b.item),
        born: old.has(idOf(b.item)) ? old.get(idOf(b.item)).born : t,
      }));
      for (const b of balloons) old.delete(b.id);
      leaving = [...leaving, ...[...old.values()].map((b) => ({ ...b, gone: t }))];
      if (stage.still) {
        leaving = [];
        for (const b of balloons) b.born = t - 2;
      }
    }
    const papers = new Map();
    function paper(w, h) {
      const key = `${Math.round(w)}x${Math.round(h)}`;
      if (!papers.has(key)) papers.set(key, Paper.shape(R(-w / 2, 0, w, h, 6), w * 3, 0, 1, 5));
      return [papers.get(key), w * 3];
    }
    function drawBalloon(g, b) {
      const { t, now } = stage,
        text = view.text;
      const inn = smooth(0, 1.4, t - b.born),
        out = b.gone == null ? 0 : (t - b.gone) / 2.5,
        on = Agenda.isNow(b.item, now),
        seed = b.id.length + b.x * 0.01,
        x = b.x + out * 40,
        y = b.y + (1 - inn) * 60 - out * out * 160 + Math.sin(t * 0.8 + seed) * 3,
        h = (b.far ? 40 : 48) * text,
        [f1, f2] = sizes(b.far);
      g.save();
      g.globalAlpha = inn * (1 - out);
      g.save();
      g.translate(x, y);
      if (P.night > 0.2 || on) halo(g, 0, 4, b.r * 1.9, LAMP, on ? 0.6 : 0.3 * P.night);
      g.rotate(Math.sin(t * 0.7 + seed) * 0.035);
      g.scale(b.r / 50, b.r / 50);
      g.fillStyle = b.col;
      g.fill(BAL.body);
      g.fillStyle = "#FBFAF5";
      g.fill(BAL.mid);
      g.fill(BAL.l);
      g.fill(BAL.r);
      g.save();
      g.clip(BAL.body);
      g.fillStyle = "#F2C94C";
      g.fill(BAL.band);
      sides((sd, q) => {
        g.save();
        g.scale(sd, 1);
        g.fillStyle = `rgba(38,48,92,${0.22 * q})`;
        g.fill(BAL.dark);
        g.restore();
      });
      g.restore();
      g.strokeStyle = "#5E4A3A";
      g.lineWidth = 1.8;
      g.beginPath();
      for (const q of [-10, 10]) {
        g.moveTo(q, 61);
        g.lineTo(q * 0.9, 81);
      }
      g.stroke();
      if (on) {
        g.save();
        g.translate(0, 74);
        g.scale(1, 1 + 0.25 * Math.sin(t * 15));
        g.translate(0, -74);
        g.fillStyle = "#F7A85B";
        g.fill(BAL.flame);
        g.restore();
      }
      g.fillStyle = "#A8774C";
      g.fill(BAL.basket);
      g.strokeStyle = "#8A6E52";
      g.lineWidth = 1.4;
      g.stroke(BAL.weave);
      g.fillStyle = "#8A6E52";
      g.fill(BAL.rim);
      g.restore();
      const [p, off] = paper(b.w, h);
      g.translate(x, y + b.r * 1.92 + 10);
      g.strokeStyle = "#8A6E52";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(0, -12);
      g.lineTo(0, 3);
      g.stroke();
      g.rotate(b.far ? 0.012 : -0.018);
      g.translate(-off + 2, 3);
      g.fillStyle = "rgba(47,60,69,.16)";
      g.fill(p);
      g.translate(-2, -3);
      g.fillStyle = "#FBFAF5";
      g.fill(p);
      g.translate(off, 0);
      g.fillStyle = b.col;
      g.beginPath();
      g.roundRect(-b.w / 2 + 6 * text, 9 * text, 4.5, h - 18 * text, 2);
      g.fill();
      g.textAlign = "center";
      g.fillStyle = "#2F3C45";
      font(g, true, f1);
      g.fillText(b.top, 3, (b.far ? 17 : 20) * text);
      g.fillStyle = "#5E6E78";
      font(g, false, f2);
      g.fillText(b.title, 3, (b.far ? 32 : 39) * text);
      g.restore();
    }

    return {
      arrange,
      get list() {
        return balloons;
      },
      draw(g) {
        leaving = leaving.filter((b) => stage.t - b.gone < 2.5);
        for (const b of [...leaving, ...balloons]) drawBalloon(g, b);
      },
      forget() {
        papers.clear();
      },
    };
  };
})();
