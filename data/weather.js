// Real weather from Open-Meteo, cached in localStorage so a new tab can draw it on the first frame.
(function (global) {
  "use strict";
  const FRESH = 30 * 60000,
    USABLE = 3 * 3600000;
  const CODES = [
    [[0, 1], "clear", "Clear"],
    [[2], "clear", "Partly cloudy"],
    [[3], "clear", "Cloudy"],
    [[45, 48], "fog", "Fog"],
    [[51, 53, 55, 56, 57], "rain", "Drizzle"],
    [[61, 63, 65, 66, 67, 80, 81, 82], "rain", "Rain"],
    [[71, 73, 75, 77, 85, 86], "snow", "Snow"],
    [[95, 96, 97, 98, 99], "rain", "Thunderstorm"],
  ];

  function describe(code) {
    const hit = CODES.find((c) => c[0].includes(code));
    return hit ? { scene: hit[1], label: hit[2] } : { scene: "clear", label: null };
  }

  const sameSpot = (cache, loc) => !!cache && !!loc && cache.lat === loc.lat && cache.lon === loc.lon;
  const stale = (cache, loc, now) => !sameSpot(cache, loc) || !(now - cache.at <= FRESH);

  // null means the weather is unknown.
  function current(cache, loc, now) {
    if (!sameSpot(cache, loc) || !(now - cache.at <= USABLE)) return null;
    const w = describe(cache.code);
    if (w.scene === "clear" && w.label && new Date(now).getMonth() === 3) w.scene = "petals";
    return { ...w, cloud: cache.cloud ?? null, wind: cache.wind ?? 0 };
  }

  function stored(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (e) {
      return null;
    }
  }
  // Preview the weather with newtab.html#wx=rain (clear, rain, snow, fog, petals).
  const PREVIEW = { clear: "Clear", rain: "Rain", snow: "Snow", fog: "Fog", petals: "Clear" };
  function read() {
    const asked = new URLSearchParams(location.hash.slice(1)).get("wx");
    return PREVIEW[asked]
      ? { scene: asked, label: PREVIEW[asked], cloud: null, wind: 0 }
      : current(stored("weather"), stored("sunLoc"), Date.now());
  }

  let busy = false;
  async function refresh() {
    const loc = stored("sunLoc");
    if (busy || !loc || !stale(stored("weather"), loc, Date.now())) return;
    busy = true;
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat.toFixed(1)}&longitude=${loc.lon.toFixed(1)}&current=weather_code,cloud_cover,wind_speed_10m,temperature_2m,is_day`;
      const res = await fetch(url, {
        signal: AbortSignal.timeout(8000),
        credentials: "omit",
        referrerPolicy: "no-referrer",
      });
      const c = res.ok && (await res.json()).current;
      if (c && Number.isFinite(c.weather_code)) {
        localStorage.setItem(
          "weather",
          JSON.stringify({
            at: Date.now(),
            lat: loc.lat,
            lon: loc.lon,
            code: c.weather_code,
            cloud: c.cloud_cover,
            wind: c.wind_speed_10m,
            temp: c.temperature_2m,
          }),
        );
      }
    } catch (e) {
      // A later tab tries again.
    } finally {
      busy = false;
    }
  }

  global.Weather = { describe, stale, current, read, refresh };
})(typeof window !== "undefined" ? window : globalThis);
