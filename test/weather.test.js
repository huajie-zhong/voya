const test = require("node:test");
const assert = require("node:assert");
require("../data/weather.js");

const loc = { lat: 51.5, lon: -0.1 };
const january = new Date(2027, 0, 15, 12).getTime(),
  april = new Date(2027, 3, 15, 12).getTime();
const cached = (code, at) => ({ ...loc, at, code });
const min = 60000;

test("codes map to scenes and labels", () => {
  const cases = [
    [[0, 1], "clear", "Clear"],
    [[2], "clear", "Partly cloudy"],
    [[3], "clear", "Cloudy"],
    [[45, 48], "fog", "Fog"],
    [[51, 57], "rain", "Drizzle"],
    [[61, 67, 80, 82], "rain", "Rain"],
    [[71, 77, 85, 86], "snow", "Snow"],
    [[95, 99], "rain", "Thunderstorm"],
  ];
  for (const [codes, scene, label] of cases)
    for (const c of codes) assert.deepEqual(Weather.describe(c), { scene, label }, `code ${c}`);
});

test("an unlisted code draws clear and has no label", () =>
  assert.deepEqual(Weather.describe(4), { scene: "clear", label: null }));

test("refetch after 30 minutes or when the location changes", () => {
  assert.equal(Weather.stale(cached(0, january - 30 * min), loc, january), false);
  assert.equal(Weather.stale(cached(0, january - 31 * min), loc, january), true);
  assert.equal(Weather.stale(cached(0, january), { lat: 51.6, lon: -0.1 }, january), true);
  assert.equal(Weather.stale(null, loc, january), true);
});

test("a cached answer is used for up to 3 hours", () => {
  assert.equal(Weather.current(cached(71, january - 180 * min), loc, january).label, "Snow");
  assert.equal(Weather.current(cached(71, january - 181 * min), loc, january), null);
});

test("unknown without a cache, a location, or a matching location", () => {
  assert.equal(Weather.current(null, loc, january), null);
  assert.equal(Weather.current(cached(0, january), null, january), null);
  assert.equal(Weather.current(cached(0, january), { lat: 40, lon: -0.1 }, january), null);
});

test("petals replace only clear weather, only in April", () => {
  assert.deepEqual(Weather.current({ ...cached(0, april), cloud: 10, wind: 5 }, loc, april), {
    scene: "petals",
    label: "Clear",
    cloud: 10,
    wind: 5,
  });
  assert.equal(Weather.current(cached(61, april), loc, april).scene, "rain");
  assert.equal(Weather.current(cached(0, january), loc, january).scene, "clear");
});
