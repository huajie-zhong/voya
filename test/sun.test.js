const test = require("node:test"),
  assert = require("node:assert");
require("../data/sun.js");
const { hours, period, phase } = globalThis.Sun;
const PLAIN = { rise: 6, set: 18 };
const near = (got, want, what) => assert.ok(Math.abs(got - want) < 0.15, `${what}: ${got} is not near ${want}`);
const inZone = (tz, run) => {
  const was = process.env.TZ;
  process.env.TZ = tz;
  try {
    run();
  } finally {
    process.env.TZ = was;
  }
};
const day = (m, d, h = 12) => new Date(2026, m - 1, d, 0, h * 60);

test("sunrise and sunset around the world, in the clock's own hours", () => {
  for (const [tz, at, d, rise, set] of [
    ["America/New_York", { lat: 42.4, lon: -76.5 }, [12, 22], 7.53, 16.62],
    ["America/New_York", { lat: 42.4, lon: -76.5 }, [6, 21], 5.45, 20.78],
    ["America/New_York", { lat: 42.4, lon: -76.5 }, [3, 8], 7.52, 19.05],
    ["Pacific/Auckland", { lat: -36.8, lon: 174.8 }, [12, 22], 5.97, 20.65],
    ["Atlantic/Reykjavik", { lat: 64.1, lon: -21.9 }, [6, 21], 2.92, 24.07],
  ])
    inZone(tz, () => {
      const r = hours(day(...d), at);
      near(r.rise, rise, tz + " rise");
      near(r.set, set, tz + " set");
    });
});
test("no location, no sunrise, or a location from another time zone fall back to 6 and 18", () => {
  inZone("Asia/Shanghai", () => {
    assert.deepStrictEqual(hours(day(12, 22)), PLAIN);
    assert.strictEqual(period(day(12, 22)), "day");
    assert.deepStrictEqual(hours(day(12, 22), { lat: 42.4, lon: -76.5 }), PLAIN);
  });
  inZone("Europe/Oslo", () => assert.deepStrictEqual(hours(day(12, 22), { lat: 69.6, lon: 19 }), PLAIN));
});
test("every day passes through the periods in order, and blends stay between 0 and 1", () => {
  const places = [
    ["America/New_York", { lat: 42.4, lon: -76.5 }],
    ["Pacific/Auckland", { lat: -36.8, lon: 174.8 }],
    ["Atlantic/Reykjavik", { lat: 64.1, lon: -21.9 }],
    ["Asia/Shanghai", undefined],
  ];
  for (const [tz, at] of places)
    inZone(tz, () => {
      for (let m = 1; m <= 12; m++) {
        const seen = [];
        for (let h = 0; h < 24; h += 0.1) {
          const d = day(m, 21, h),
            p = period(d, at),
            b = phase(d, at);
          assert.ok(b.t >= 0 && b.t <= 1, `${tz} ${m} ${h} ${b.t}`);
          if (seen[seen.length - 1] !== p) seen.push(p);
        }
        const order = seen
          .join(" ")
          .replace(/^(evening )?(night )?/, "")
          .replace(/ night$/, "");
        assert.strictEqual(order, "dawn day afternoon evening", `${tz} month ${m}: ${seen.join(" ")}`);
      }
    });
});
