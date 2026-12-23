const test = require("node:test"),
  assert = require("node:assert");
require("../data/sun.js");
require("../data/agenda.js");
const A = globalThis.Agenda;
const NOW = new Date(2026, 11, 22, 12, 45); // a Tuesday
const at = (day, h, m = 0) => new Date(2026, 11, day, h, m);
const ev = (title, day, h, len = 1) => ({ title, start: at(day, h), end: at(day, h + len), allDay: false });
const ymd = (d) => d && `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

test("reads a date at the start of a deadline", () => {
  for (const [text, date, rest] of [
    ["Dec 29 Reply", "2026-12-29", "Reply"],
    ["December 29th: Reply", "2026-12-29", "Reply"],
    ["12/29 Reply", "2026-12-29", "Reply"],
    ["Jan 4 Rent", "2027-1-4", "Rent"],
    ["tomorrow Rent", "2026-12-23", "Rent"],
    ["Fri Rent", "2026-12-25", "Rent"],
    ["Weds Rent", "2026-12-23", "Rent"],
    ["Tuesday Rent", "2026-12-22", "Rent"],
    ["Dec 29", "2026-12-29", "Dec 29"],
    ["Fri Jan 8 Submit form", "2027-1-8", "Submit form"],
    ["Friday, 1/8: Submit", "2027-1-8", "Submit"],
    ["1/13/2027 Submit", "2027-1-13", "Submit"],
    ["1/13/28 Submit", "2028-1-13", "Submit"],
    ["Jan 13, 2028 Submit", "2028-1-13", "Submit"],
    ["Dec 25-27 trip", "2026-12-25", "Dec 25-27 trip"],
    ["Dec 12 Renew", "2026-12-12", "Renew"],
    ["Dec 12, 2027 Renew", "2027-12-12", "Renew"],
    ["Sun 5 pm call", "2026-12-27", "5 pm call"],
    ["Nov 3 Vote", "2027-11-3", "Vote"],
  ]) {
    const r = A.parseDeadline(text, NOW);
    assert.deepStrictEqual([ymd(r.date), r.rest], [date, rest], text);
  }
});
test("does not mistake words or impossible dates for a date", () => {
  for (const text of [
    "Friends dinner",
    "Monitor fix",
    "Sunny walk",
    "Marble 5 pieces",
    "Decide 3 things",
    "Feb 30 party",
    "13/40 odd",
    "Rent",
    "Today's homework",
    "Friday's essay",
    "Jan 13th's menu",
  ])
    assert.strictEqual(A.parseDeadline(text, NOW).date, null, text);
});
test("an edited deadline reads back as the same date", () => {
  for (const [date, text] of [
    ["2027-01-04", "Rent"],
    ["2028-12-25", "Rent"],
    ["2026-12-25", "Dec 25-27 trip"],
  ]) {
    const r = A.parseDeadline(A.deadlineText({ text, date }, NOW), NOW);
    assert.deepStrictEqual([A.dayText(r.date), r.rest], [date, text]);
  }
});
test("orders everything, drops the past and doubled events", () => {
  const list = A.agenda(
    [ev("Late", 22, 18), ev("Late", 22, 18), ev("Yesterday", 21, 9), ev("Early", 22, 9)],
    [
      { id: "a", text: "No date", date: null },
      { id: "b", text: "Old", date: "2026-12-20" },
      { id: "c", text: "Rent", date: "2026-12-23" },
    ],
    NOW,
  );
  assert.deepStrictEqual(
    list.map((i) => i.title),
    ["Early", "Late", "Rent", "No date"],
  );
  assert.strictEqual(list[2].id, "c");
});
test("an event running past midnight belongs to today", () => {
  const night = new Date(2026, 11, 23, 0, 30),
    [i] = A.agenda([{ title: "Party", start: at(22, 23), end: at(23, 2) }], [], night);
  assert.strictEqual(A.label(i, night), "Now");
  assert.strictEqual(A.pick([i], night).near.length, 1);
});
test("labels", () => {
  const lab = (e, now = NOW) => A.label(A.agenda([e], [], now)[0], now);
  assert.strictEqual(lab(ev("a", 22, 13)), "In 15 min");
  assert.strictEqual(lab(ev("a", 22, 12)), "Now");
  assert.strictEqual(lab(ev("a", 22, 18)), "6 PM");
  assert.strictEqual(lab(ev("a", 23, 13)), "Tomorrow, 1 PM");
  assert.strictEqual(lab(ev("a", 25, 0)), "Fri, 12 AM");
  assert.strictEqual(lab({ title: "Trip", start: at(20, 0), end: at(27, 0), allDay: true }), "Today");
  const due = (day) => A.label(A.agenda([], [{ text: "x", date: "2026-12-" + day }], NOW)[0], NOW);
  assert.deepStrictEqual([due(22), due(23), due(25), due(30)], ["Due today", "Due tomorrow", "Due Fri", "Due Dec 30"]);
});
test("picks unfinished items, five at most, each coming title once", () => {
  const events = [
    ev("Done", 22, 9),
    ...[13, 14, 15, 16, 17].map((h) => ev("E" + h, 22, h)),
    ...[23, 24, 25].map((d) => ev("Daily", d, 9)),
  ];
  const { near, far } = A.pick(A.agenda(events, [{ text: "Rent", date: "2026-12-22" }], NOW), NOW);
  assert.deepStrictEqual(
    near.map((i) => i.title),
    ["E13", "E14", "E15", "Rent"],
  );
  assert.deepStrictEqual(
    far.map((i) => i.title),
    ["Daily"],
  );
});
test("balloons and signs never touch, stay inside, and keep clear of the buttons", () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let run = 0; run < 400; run++) {
    const half = 300 + rnd() * 1000,
      blocked = [{ l: half - 250, r: half, t: 0, b: 76 }];
    const events = Array.from({ length: Math.floor(rnd() * 12) }, (_, i) =>
      rnd() < 0.2
        ? { title: "All " + i, start: at(22, 0), end: at(23, 0), allDay: true }
        : ev("E" + i, 22 + Math.floor(rnd() * 4), Math.floor(rnd() * 24), 1 + Math.floor(rnd() * 3)),
    );
    const { near, far } = A.pick(A.agenda(events, [], NOW), NOW),
      widths = new Map([...near, ...far].map((i) => [i, 80 + rnd() * 160]));
    const out = A.layout(
      { near, far },
      {
        half,
        skyX: (h) => ((h / 24) * 2 - 1) * 0.86 * half,
        skyY: (h) => 390 - 260 * Math.sin((Math.PI * h) / 24),
        width: (i) => widths.get(i),
        blocked,
      },
    );
    const boxes = [
      ...out.map((b) => ({
        l: b.x - b.w / 2,
        r: b.x + b.w / 2,
        t: b.y - b.r,
        b: b.y + b.r * 1.92 + (b.far ? 50 : 58),
      })),
      ...blocked,
    ];
    boxes.forEach((a, i) => {
      assert.ok(a.l >= -half && a.r <= half && a.b < 600, "inside");
      boxes
        .slice(i + 1)
        .forEach((b) => assert.ok(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t, `run ${run} overlap`));
    });
    if (half > 700)
      assert.ok(out.filter((b) => !b.far).length >= Math.min(3, near.length), `run ${run} shows too few of today's`);
  }
});
