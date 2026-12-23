const test = require("node:test");
const assert = require("node:assert");
require("../data/ical.js");

function days(rrule, start, from, to) {
  const ics = [
    "BEGIN:VCALENDAR",
    "BEGIN:VEVENT",
    "UID:a",
    "SUMMARY:x",
    `DTSTART:${start}`,
    `RRULE:${rrule}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return ICal.expand(ICal.parse(ics), from, to).map((e) => `${e.start.getMonth() + 1}/${e.start.getDate()}`);
}
const jan = [new Date(2027, 0, 1), new Date(2027, 1, 1)];

test("second Tuesday", () => assert.deepEqual(days("FREQ=MONTHLY;BYDAY=2TU", "20261208T100000", ...jan), ["1/12"]));
test("last Friday", () => assert.deepEqual(days("FREQ=MONTHLY;BYDAY=-1FR", "20261225T100000", ...jan), ["1/29"]));
test("two dates a month", () =>
  assert.deepEqual(days("FREQ=MONTHLY;BYMONTHDAY=1,15", "20261201T100000", ...jan), ["1/1", "1/15"]));
test("last day of the month", () =>
  assert.deepEqual(days("FREQ=MONTHLY;BYMONTHDAY=-1", "20261130T100000", ...jan), ["1/31"]));
test("last weekday", () =>
  assert.deepEqual(days("FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1", "20261130T100000", ...jan), ["1/29"]));
test("plain monthly keeps its date", () => assert.deepEqual(days("FREQ=MONTHLY", "20261208T100000", ...jan), ["1/8"]));
test("the 31st skips short months", () =>
  assert.deepEqual(days("FREQ=MONTHLY", "20261231T100000", new Date(2027, 0, 1), new Date(2027, 3, 1)), [
    "1/31",
    "3/31",
  ]));
test("every other month", () =>
  assert.deepEqual(
    days("FREQ=MONTHLY;INTERVAL=2;BYDAY=2TU", "20261208T100000", new Date(2027, 0, 1), new Date(2027, 3, 1)),
    ["2/9"],
  ));
test("COUNT counts from the start", () =>
  assert.deepEqual(
    days("FREQ=MONTHLY;COUNT=2;BYDAY=2TU", "20261208T100000", new Date(2026, 11, 1), new Date(2027, 5, 1)),
    ["12/8", "1/12"],
  ));
test("weekly on two days", () =>
  assert.deepEqual(days("FREQ=WEEKLY;BYDAY=MO,WE", "20261228T100000", new Date(2027, 0, 1), new Date(2027, 0, 8)), [
    "1/4",
    "1/6",
  ]));
test("a daily event that began decades ago", () =>
  assert.deepEqual(days("FREQ=DAILY", "19990101T100000", new Date(2027, 0, 1), new Date(2027, 0, 4)), [
    "1/1",
    "1/2",
    "1/3",
  ]));
