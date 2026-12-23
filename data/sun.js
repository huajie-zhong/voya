// The clock, and the sun for a rough location (rounded to about 10 km, sent only by weather.js).
(function (global) {
  "use strict";
  const page = typeof location !== "undefined";
  const preview = page
    ? /^(\d{1,2})(?::(\d{2}))?$/.exec(new URLSearchParams(location.hash.slice(1)).get("at") || "")
    : null;
  const HOUR = 3600000;
  let loc = null;
  try {
    loc = JSON.parse(localStorage.getItem("sunLoc"));
  } catch (e) {}

  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const hour = (d) => d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;

  // The real time, or today at the time given in the address: newtab.html#at=16:30
  function now() {
    const d = new Date();
    if (preview) d.setHours(+preview[1], +(preview[2] || 0), 0, 0);
    return d;
  }

  function sunTimes(date, lat, lon) {
    const rad = Math.PI / 180,
      n = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000 - 10957;
    const J = n - lon / 360,
      M = (357.5291 + 0.98560028 * J) % 360;
    const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
    const L = (M + C + 180 + 102.9372) % 360;
    const Jt = 2451545 + J + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad);
    const dec = Math.asin(Math.sin(L * rad) * Math.sin(23.44 * rad));
    const cosH = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
    if (cosH > 1 || cosH < -1) return null;
    const H = Math.acos(cosH) / rad / 360,
      toDate = (jd) => new Date((jd - 2440587.5) * 86400000);
    return { rise: toDate(Jt - H), set: toDate(Jt + H) };
  }

  // Sunrise and sunset as hours of the local day; a sunset after midnight is above 24. Without a
  // location, without a sunrise (near the poles), or with a location from another time zone: 6 and 18.
  function hours(date, at = loc) {
    const st = at && sunTimes(date, at.lat, at.lon),
      plain = { rise: 6, set: 18 };
    if (!st) return plain;
    const clock = (d) => 24 * Math.round((startOfDay(d) - startOfDay(date)) / (24 * HOUR)) + hour(d),
      rise = clock(st.rise),
      set = clock(st.set),
      noon = (rise + set) / 2;
    return noon > 9 && noon < 16 && set - rise > 3 ? { rise, set } : plain;
  }

  // The one table for the time of day: colours blend from one entry to the next.
  function phase(date, at) {
    const { rise, set } = hours(date, at),
      noon = (rise + set) / 2,
      late = Math.max(set - 2.95, noon);
    const keys = [
      [rise - 1.15, "night"],
      [rise + 0.35, "dawn"],
      [Math.min(rise + 2.05, noon), "day"],
      [late, "day"],
      [Math.max(set - 1.25, late + 0.1), "afternoon"],
      [set + 0.25, "evening"],
      [set + 1.85, "night"],
    ];
    const h = hour(date),
      v = h + 24 < set + 1.85 ? h + 24 : h,
      i = keys.findIndex((k) => k[0] > v);
    if (i <= 0) return { from: "night", to: "night", t: 0 };
    const [a, from] = keys[i - 1],
      [b, to] = keys[i];
    return { from, to, t: (v - a) / (b - a) };
  }
  function period(date, at) {
    const p = phase(date, at);
    return p.t < 0.5 ? p.from : p.to;
  }

  function locate(done) {
    if (!navigator.geolocation || (loc && Date.now() - (loc.at || 0) < 3 * 86400000)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const r = (v) => Math.round(v * 10) / 10;
        loc = { lat: r(pos.coords.latitude), lon: r(pos.coords.longitude), at: Date.now() };
        localStorage.setItem("sunLoc", JSON.stringify(loc));
        done();
      },
      () => {},
      { maximumAge: 86400000, timeout: 8000 },
    );
  }

  global.Sun = { now, startOfDay, addDays, hour, hours, phase, period, locate };
})(typeof window !== "undefined" ? window : globalThis);
