// The camp: the van, the cat, and the van's arrival on the first tab of the day.
(function () {
  "use strict";
  const { TAU, clamp, smooth, hex, mix, css, sprite, cut, pen, dry, E, R } = Paper;
  const { P, LAMP, shadow, sides, halo } = Palette;
  const { WHITE } = Props;
  const CZ = 2,
    CAT = {
      body: sprite("M-9 0 C -11 -9 -8 -19 0 -19 C 8 -19 11 -9 9 0 Z", CZ),
      head: sprite(E(0, 0, 8), CZ),
      ears: sprite("M-7 -3 L-6 -12 L-1.5 -6 Z M7 -3 L6 -12 L1.5 -6 Z", CZ),
      feet: sprite("M-6 0 C -6 -3 -3 -3 -3 0 M3 0 C 3 -3 6 -3 6 0", CZ),
      nose: sprite("M-1 2.6 L1 2.6 L0 3.6 Z", CZ),
      inner: sprite("M-5.8 -5 L-5.4 -9.6 L-2.9 -6.8 Z M5.8 -5 L5.4 -9.6 L2.9 -6.8 Z", CZ),
      scarf: sprite("M-7.6 -17 Q0 -12 7.6 -17 L8.2 -12.6 Q0 -7.6 -8.2 -12.6 Z", CZ),
      end: sprite("M-6.6 -12 L-2.4 -10.6 L-3 -2.6 L-7.4 -3.6 Z", CZ),
      bandana: sprite("M-7.4 -16.4 Q0 -12.6 7.4 -16.4 L6.6 -13 Q3 -9.4 0.4 -5 Q-3 -9.4 -6.6 -13 Z", CZ),
    },
    HEART = new Path2D("M0 3 C -6 -2 -3 -7 0 -4 C 3 -7 6 -2 0 3 Z");
  const DRIVE = 4.6;

  window.Camp = function (stage) {
    const { view, place } = stage,
      { van: VAN, cat: CAT_AT } = place;

    // ---------- the van ----------
    // The van's shapes are the ones from the first version of the page. Its wheels are drawn live.
    let switched = false;
    const litUp = () => (switched ? (P.night > 0.3 ? 0 : 0.6) : P.night);
    const v = (g, d, f) => cut(g, d, f, VAN.x, VAN.y, VAN.z),
      vp = (g, d, f, w) => pen(g, d, f, w, VAN.x, VAN.y, VAN.z);
    function paintVan(g) {
      const c = (d, f) => v(g, d, f),
        ink = (a) => `rgba(38,58,92,${a})`,
        { x, y, z } = VAN,
        lit = litUp(),
        glass = !switched ? css(P.window) : lit ? "#FFD58A" : css(mix(hex("#A9D8E8"), P.shadow, 0.55 * P.night));
      c(E(2, 0, 84, 5), css(mix(P.back, P.shadow, 0.16)));
      if (!P.snowy) {
        c("M-60 -60 L-60 -66 L20 -66 L20 -60 L17 -60 L17 -63 L-57 -63 L-57 -60 Z", "#8A7E70");
        if (place.rack) place.rack(c, g);
      }
      if (P.snowy || !place.rack)
        for (const [px, f] of [
          [-50, "#7FB06E"],
          [-36, "#98C27F"],
          [-22, "#7FB06E"],
        ]) {
          c(`M${px - 4} -66 L${px - 3} -73 L${px + 3} -73 L${px + 4} -66 Z`, "#C8846A");
          c(E(px, -76, 4.8), f);
          if (P.snowy)
            c(
              `M${px - 4.6} -77 Q${px - 3} -82.6 ${px + 1} -81.6 Q${px + 5} -81 ${px + 4.4} -77 Q${px} -79.4 ${px - 4.6} -77 Z`,
              css(P.cap),
            );
        }
      c(R(26, -78, 6, 20, 1), "#6F6A66");
      c(R(24, -80, 10, 3, 1), "#5E5A55");
      c("M-64 -14 L-64 -50 Q -64 -60 -54 -60 L 34 -60 Q 48 -60 56 -48 L 66 -30 Q 68 -26 68 -20 L 68 -14 Z", "#F4ECDB");
      c("M-64 -14 L-64 -32 L 66 -32 Q 68 -27 68 -20 L 68 -14 Z", "#4FA3A0");
      dry(g, x - 34 * z, y - 25 * z, 78, 9, 0.02, "rgba(255,255,255,.13)", 71);
      dry(g, x + 34 * z, y - 24 * z, 84, 9, -0.01, "rgba(255,255,255,.13)", 72);
      c("M-64 -21 L68 -21 L68 -14 L-64 -14 Z", ink(0.2));
      sides((sd, q) =>
        c(
          sd > 0 ? "M50 -56 Q56 -48 66 -30 Q68 -26 68 -14 L54 -14 L54 -40 Z" : "M-64 -14 L-64 -56 L-58 -57 L-58 -14 Z",
          ink(0.18 * q),
        ),
      );
      c(R(-64, -34, 131, 3), "#E8C86A");
      c(R(-66, -16, 136, 6, 3), "#5E6E78");
      c(R(-18, -50, 15, 34, 2), "#E2D6BE");
      vp(g, "M-15.5 -28 H-5.5 V-19 H-15.5 Z", "#C9BA9C", 1.8);
      c(E(-6, -32, 1.3), "#8A6E52");
      for (const d of [
        R(-56, -52, 30, 14, 3),
        R(4, -52, 24, 14, 3),
        "M36 -52 L 48 -52 Q 52 -52 55 -46 L 59 -38 L 36 -38 Z",
      ])
        c(d, glass);
      c(R(-56, -52, 30, 4, 2), "#D9695F");
      if (lit < 0.9)
        for (const a of [-46, 12, 42])
          c(`M${a} -38 L${a + 7} -51 L${a + 11} -51 L${a + 4} -38 Z`, css(WHITE, 0.42 * (1 - Math.max(lit, P.night))));
      c("M8 -38 L9 -43 L15 -43 L16 -38 Z", "#C8846A");
      vp(g, "M12 -43 Q8 -46 9 -49 M12 -43 Q13 -47 12 -50 M12 -43 Q16 -45 16 -48", "#5E8C61", 2.6);
      if (Place.season !== "winter") {
        c(E(-10.5, -42, 4.6), "#8A6E52");
        c(E(-10.5, -42, 3.4), glass);
      } else {
        vp(g, E(-10.5, -42, 3.7), "#5E8C61", 4);
        c("M-13 -39.6 L-10.5 -38.6 L-8 -39.6 L-8.6 -36.4 L-10.5 -37.6 L-12.4 -36.4 Z", "#D9695F");
      }
      if (lit > 0.05)
        for (const [a, r] of [
          [-41, 24],
          [16, 21],
        ])
          halo(g, x + a * z, y - 45 * z, r * z, LAMP, 0.22 * lit);
      c(E(64, -21, 3), "#FFE7A8");
      c(E(-62, -22, 2.4), "#D9493F");
      for (const wx of [-38, 42])
        c(`M${wx - 13} -10 Q${wx - 12} -23 ${wx} -23 Q${wx + 12} -23 ${wx + 13} -10 Z`, ink(0.32));
      if (!P.snowy) {
        c(
          "M-64 -57 Q-62 -61 -51 -61 L33 -61 Q45 -61 52 -54 L49 -54 Q43 -58.4 33 -58.4 L-52 -58.4 Q-60 -58.4 -64 -57 Z",
          "#FFFDF4",
        );
        return;
      }
      const lip = "Q49 -58 37 -56 Q25 -52 13 -57 Q-2 -52 -16 -57 Q-30 -52 -44 -57 Q-56 -51 -66 -55 Z";
      cut(g, `M-64 -55 Q-64 -60 -51 -61 L33 -61 Q49 -61 57 -50 ${lip}`, ink(0.2), x, y + 6, z);
      c(`M-66 -55 Q-67 -68 -51 -67 L33 -67 Q49 -67 58 -50 ${lip}`, css(P.cap));
      c(E(29, -81, 7, 2.6), css(P.cap));
    }
    function paintCamp(g) {
      const c = (d, f) => v(g, d, f),
        { x, y, z } = VAN,
        lit = litUp();
      c("M-126 2 Q-96 -3 -62 1 Q-80 8 -118 6 Z", shadow(0.14));
      if (lit > 0.05 && P.night > 0.05) {
        g.save();
        g.globalCompositeOperation = "lighter";
        for (const [a, e] of [
          [-56, -26],
          [4, 28],
        ])
          c(`M${a} 4 L${e} 4 L${e + 7} 17 L${a - 9} 17 Z`, css(LAMP, 0.2 * lit));
        g.restore();
      }
      if (P.night > 0.05) halo(g, x - 132 * z, y - 36 * z, 24 * z, LAMP, 0.5 * P.night);
      vp(g, "M-122 -38 V0", "#8A7E70", 2.6);
      for (let i = 0; i < 6; i++) {
        const a = i / 6,
          b = (i + 1) / 6,
          X = (u) => -64 - 60 * u,
          Y = (u) => -57 + 13 * u;
        c(
          `M${X(a)} ${Y(a)} L${X(b)} ${Y(b)} L${X(b)} ${Y(b) + 6} Q${X((a + b) / 2)} ${Y((a + b) / 2) + 11} ${X(a)} ${Y(a) + 6} Z`,
          i % 2 ? "#FBFAF5" : "#D9695F",
        );
      }
      if (P.snowy) c("M-62 -57 Q-80 -61 -124 -46 Q-108 -46 -100 -48 Q-86 -48 -62 -53 Z", css(P.cap));
      c(R(-135.5, -40, 7, 9, 3), "#F7A85B");
      vp(g, "M-103 0 L-92 -16 M-87 0 L-98 -16 M-100 -12 L-87 -12 L-84 -27", "#8A6E52", 3.4);
      c("M-99 -14 L-87 -14 L-86 -25 L-97 -23 Z", "#4FA3A0");
    }
    function paint() {
      stage.picture("van", VAN.x - 160, VAN.y - 160, VAN.x + 165, VAN.y + 16, view.k, paintVan);
      stage.picture("camp", VAN.x - 300, VAN.y - 125, VAN.x + 80, VAN.y + 40, view.k, paintCamp);
    }
    const WHEEL = { tyre: sprite(E(0, 0, 10), VAN.z), hub: sprite(E(0, 0, 5), VAN.z) };
    function wheels(g, roll) {
      for (const wx of [-38, 42]) {
        g.save();
        g.translate(VAN.x + wx * VAN.z, VAN.y - 10 * VAN.z);
        g.fillStyle = "#3B4A55";
        g.fill(WHEEL.tyre);
        g.fillStyle = "#C9CED2";
        g.fill(WHEEL.hub);
        g.rotate(roll);
        g.strokeStyle = "#6F7A82";
        g.lineWidth = 2;
        g.lineCap = "round";
        g.beginPath();
        const r = 4 * VAN.z;
        g.moveTo(-r, 0);
        g.lineTo(r, 0);
        g.moveTo(0, -r);
        g.lineTo(0, r);
        g.stroke();
        g.restore();
      }
    }

    // ---------- the cat ----------
    let hop = -1,
      heart = -1,
      gaze = 0,
      lookAt = 0;
    function drawCat(g) {
      const { x, y } = CAT_AT,
        t = stage.t,
        fur = "#3B3A40";
      let up = 0,
        sx = 1,
        sy = 1 + 0.025 * Math.sin(t * 2.1);
      if (hop >= 0) {
        if (hop < 0.12) {
          sy = 0.84;
          sx = 1.1;
        } else if (hop < 0.55) {
          up = -28 * Math.sin((Math.PI * (hop - 0.12)) / 0.43);
          sy = 1.08;
          sx = 0.95;
        } else if (hop < 0.68) {
          sy = 0.88;
          sx = 1.08;
        } else hop = -1;
      }
      g.save();
      g.translate(x, y);
      g.fillStyle = css(mix(P.back, P.shadow, 0.2));
      g.beginPath();
      g.ellipse(0, 1, 24, 5, 0, 0, TAU);
      g.fill();
      g.translate(0, up * CZ * 0.8);
      g.scale(sx, sy);
      const w = Math.sin(t * 1.6),
        u = Math.sin(t * 1.6 + 1.1);
      g.lineCap = "round";
      g.strokeStyle = fur;
      g.lineWidth = 3.6 * CZ;
      g.beginPath();
      g.moveTo(8 * CZ, -3 * CZ);
      g.bezierCurveTo(17 * CZ, -2 * CZ, (21 + w * 2) * CZ, (-8 + u * 2) * CZ, (16 + w * 4) * CZ, (-17 + u * 3) * CZ);
      g.stroke();
      g.fillStyle = fur;
      g.fill(CAT.body);
      g.strokeStyle = "#4E4C55";
      g.lineWidth = 2.2;
      g.stroke(CAT.feet);
      if (P.snowy) {
        g.fillStyle = "#C9564D";
        g.fill(CAT.end);
      }
      g.fillStyle = "#D9695F";
      g.fill(P.snowy ? CAT.scarf : CAT.bandana);
      const blink = t % 4.7 < 0.13;
      g.translate(gaze * 2, -23 * CZ);
      g.rotate(gaze * 0.08);
      g.fillStyle = fur;
      g.fill(CAT.head);
      g.fill(CAT.ears);
      g.fillStyle = "#7A5F6A";
      g.fill(CAT.inner);
      g.strokeStyle = "rgba(251,250,245,.45)";
      g.lineWidth = 1.1;
      g.beginPath();
      for (const sd of [-1, 1])
        for (const q of [-1, 2]) {
          g.moveTo(sd * 9, 6 + q);
          g.lineTo(sd * 21, 4 + q * 2.4);
        }
      g.stroke();
      for (const e of [-3, 3]) {
        g.fillStyle = "#F2C94C";
        g.beginPath();
        g.ellipse((e + gaze * 0.8) * CZ, 0, 1.5 * CZ, (blink ? 0.25 : 1.6) * CZ, 0, 0, TAU);
        g.fill();
        if (!blink) {
          g.fillStyle = "#2B2A30";
          g.beginPath();
          g.ellipse((e + gaze) * CZ, 0, 0.55 * CZ, 1.25 * CZ, 0, 0, TAU);
          g.fill();
        }
      }
      g.fillStyle = "#E98AA8";
      g.fill(CAT.nose);
      if (place.hat) place.hat(g);
      g.restore();
      if (heart >= 0) {
        const q = heart / 1.2;
        g.save();
        g.globalAlpha = Math.max(0, 1 - q);
        g.fillStyle = "#E98AA8";
        g.translate(x + Math.sin(q * 6) * 5, y - 80 - q * 40);
        g.scale(2.2, 2.2);
        g.fill(HEART);
        g.restore();
        if (q >= 1) heart = -1;
      }
    }

    // ---------- the arrival ----------
    let drive = null,
      camped = 1;
    function drawVan(g) {
      if (drive == null) {
        g.save();
        g.globalAlpha = camped;
        stage.put("camp");
        g.restore();
        stage.put("van");
        wheels(g, 0);
        return;
      }
      const q = clamp(drive / DRIVE, 0, 1),
        left = view.l - 170 - VAN.x,
        dx = left * Math.pow(1 - q, 2.2),
        dy = 32 * smooth(1, 0.62, q);
      g.save();
      g.translate(dx, dy + Math.sin(drive * 9) * 1.3 * (1 - q));
      stage.put("van");
      wheels(g, (dx - left) / (10 * VAN.z));
      g.restore();
    }

    return {
      paint,
      // From one end of the camp to the other: what has to stay in view.
      span: [Math.min(CAT_AT.x - 148, VAN.x - 260), Math.max(CAT_AT.x + 148, VAN.x + 260)],
      // Where to click them: left, top, width, height.
      cat: [CAT_AT.x - 26, CAT_AT.y - 74, 62, 78],
      van: [VAN.x - 64 * VAN.z, VAN.y - 69 * VAN.z, 133 * VAN.z, 70 * VAN.z],
      get driving() {
        return drive != null;
      },
      get parked() {
        return drive == null && camped === 1;
      },
      draw(g) {
        drawVan(g);
        if (camped <= 0) return;
        g.save();
        g.globalAlpha = camped;
        if (drive == null) place.camp(g, stage.t, view);
        g.restore();
        if (drive == null) drawCat(g);
      },
      // True at the moment the van has parked.
      step(dt) {
        if (hop >= 0) hop += dt;
        if (heart >= 0) heart += dt;
        const was = drive;
        if (drive != null && (drive += dt) > DRIVE) {
          drive = null;
          camped = 0.01;
          hop = 0;
        } else if (camped < 1 && drive == null) camped = Math.min(1, camped + dt / 0.7);
        gaze += (clamp(lookAt, -1, 1) - gaze) * (1 - Math.exp(-5 * dt));
        return was != null && drive == null;
      },
      arrive() {
        drive = 0;
        camped = 0;
      },
      settle() {
        drive = null;
        camped = 1;
        hop = heart = -1;
      },
      look(x) {
        lookAt = x == null ? 0 : (x - CAT_AT.x) / 260;
      },
      pet() {
        hop = heart = 0;
      },
      love(on) {
        heart = on ? 0.3 : -1;
      },
      switchLights() {
        switched = !switched;
      },
    };
  };
})();
