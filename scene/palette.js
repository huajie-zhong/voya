// The colours of the hour, shared by everything that draws. Loaded in <head>, so the window has
// its sky colour before anything else appears.
(function () {
  "use strict";
  const { hex, mix, css, lum, lerp, smooth, sprite, shape, cut, E } = Paper;
  const NAMES = [
    "sky1",
    "sky2",
    "sky3",
    "orb",
    "cloud",
    "mtnA",
    "mtnB",
    "cap",
    "shore",
    "sea",
    "back",
    "near",
    "leaf1",
    "leaf2",
    "trunk",
    "pole",
    "window",
    "grass",
    "wall",
    "roof",
    "shadow",
    "light",
    "wood",
  ];
  const TIMES = {
    night:
      "#1E2150 #2E2C66 #4A4589 #FFF3D6 #3E3A80 #403F7E #36356F #7576B6 #4A4A8C #2F3E78 #54559A #6062A4 #2E2C5E #363470 #24224A #4B4A7A #FFD58A #3A3B74 #5A5690 #5E4B78 #15163A #A9A4E0 #4F4468",
    dawn: "#C9B6E0 #F6CFC4 #FBE6D4 #F9B98A #FCEFE8 #C6BEDA #B6AECF #FFF6F0 #E4D5E0 #A9C6DA #EFE1E6 #FCF2EE #6C8B78 #7E9C84 #7A5E55 #8F8B94 #F7D9B0 #9DA58F #F4E8DC #D9796F #7A6AA2 #FFE6CE #A58570",
    day: "#8FCBE2 #CFE9F2 #E3F1EA #F7D36B #FBFAF5 #B1CBD7 #9FBDCC #FBFAF5 #D9E6E8 #7FBFD6 #E6EEEC #FAFAF4 #5E8C61 #6E9C6B #7A5E45 #8A8F8C #A9D8E8 #8AA889 #F4EEDF #D9695F #4A6C96 #FFFFFF #A07C58",
    afternoon:
      "#F6D7B8 #F9E6CF #CFE3DC #F7C07A #FBF3E8 #C5C5CC #B3B6C0 #FFF8EC #E9DED6 #8FC1CF #EFE6DC #FCF5E9 #6B8B5F #7C9A69 #7A5E45 #8A8F8C #F7D98B #9CA588 #F4EAD6 #D9695F #75688E #FFF0D2 #A07C58",
    evening:
      "#5B5BA6 #C98AA8 #F3B78F #F59A6B #E8C3C8 #8587B4 #7476A5 #E2CCDC #A39DC4 #7C7FB8 #B4ACD0 #C6BEDC #56607F #626C8C #4E4660 #5E5F80 #FFD58A #7C7BA4 #E6D6CC #B65A5A #35306C #FFD3BC #6E5668",
  };
  for (const n in TIMES) TIMES[n] = Object.fromEntries(TIMES[n].split(" ").map((c, i) => [NAMES[i], hex(c)]));
  // A place can change some of these colours and add its own: "night dawn day afternoon evening", "-" for no change.
  const own = Place.colors || {};
  for (const name in own)
    own[name].split(" ").forEach((c, i) => {
      if (c !== "-") TIMES[["night", "dawn", "day", "afternoon", "evening"][i]][name] = hex(c);
    });
  const DARK = { night: 1, evening: 0.32, dawn: 0, day: 0, afternoon: 0 };
  const LAMP = [255, 164, 78],
    STOPS = [
      ["sky1", 0],
      ["sky2", 0.55],
      ["sky3", 1],
    ],
    SKY_END = 610;

  // One object, changed in place, so every file can keep a reference to it.
  const P = {};
  function update(date, snowing) {
    const { from, to, t } = Sun.phase(date),
      step = Math.round(t * 25) / 25,
      h = Sun.hour(date),
      was = P.key;
    for (const n in TIMES.day) P[n] = mix(TIMES[from][n], TIMES[to][n], step);
    P.snowy = Place.season === "winter" || !!snowing;
    P.night = lerp(DARK[from], DARK[to], step);
    P.right = smooth(12.4, 11.6, h);
    P.key = `${from} ${to} ${step} ${P.right.toFixed(1)} ${P.snowy}`;
    if (P.key === was) return false;
    const root = document.documentElement;
    root.style.background = `linear-gradient(${STOPS.map(([n, q]) => `${css(P[n])} ${((q * SKY_END) / 9).toFixed(1)}%`)})`;
    root.classList.toggle("dark", lum(P.near) < 0.52);
    root.classList.toggle("snowy", P.snowy);
    root.classList.toggle("dark-sky", lum(P.sky1) < 0.55);
    return true;
  }

  const shadow = (a) => css(P.shadow, a);
  const dim = (h, t = 0.35) => css(mix(hex(h), P.shadow, t * P.night));
  // The shaded side is the one away from the sun or moon, so it swaps around noon.
  function sides(f) {
    if (P.right > 0.02) f(1, P.right);
    if (P.right < 0.98) f(-1, 1 - P.right);
  }
  let ring;
  function halo(g, x, y, r, col, a) {
    ring = ring || sprite(E(0, 0, 100), 1, 14);
    g.fillStyle = css(col, a * (P.night > 0.5 ? 0.2 : 0.36));
    for (const q of [1, 0.74, 0.5]) {
      g.save();
      if (P.night > 0.5) g.globalCompositeOperation = "lighter";
      g.translate(x, y);
      g.rotate(q * 5);
      g.scale((r * q) / 100, (r * q) / 100);
      g.fill(ring);
      g.restore();
    }
  }
  // The dark side of something round, and the shadow something throws on the ground.
  function ball(g, a, b, r, x, y, z, amount) {
    g.save();
    g.clip(shape(E(a, b, r), x, y, z));
    sides((sd, q) =>
      cut(
        g,
        `M${a + sd * r * 0.1} ${b - r * 1.2} Q${a + sd * r * 0.8} ${b} ${a - sd * r * 0.1} ${b + r * 1.2} L${a + sd * r * 1.5} ${b + r * 1.2} L${a + sd * r * 1.5} ${b - r * 1.2} Z`,
        shadow(amount * q),
        x,
        y,
        z,
      ),
    );
    g.restore();
  }
  const fall = (g, x, y, w, off) => sides((sd, q) => cut(g, E(sd * off, 0, w, 6), shadow(0.17 * q), x, y, 1));

  window.Palette = { P, STOPS, SKY_END, LAMP, update, shadow, dim, sides, halo, ball, fall };
  update(Sun.now());
})();
