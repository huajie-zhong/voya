// The Google calendars the user connected. The last answer is kept, so a new tab has events before anything is read.
(function () {
  "use strict";
  const { startOfDay, addDays } = Sun;
  const NOTHING = { key: "", fetchedAt: 0, triedAt: 0, error: "" };
  let urls = [],
    events = [],
    state = NOTHING,
    onChange = () => {};
  let loading = null; // the addresses being read right now

  const addresses = (text) =>
    (text || "")
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((u) => u.replace(/^webcal:\/\//i, "https://"));
  const accepts = (text) => addresses(text).every((u) => /^https:\/\/calendar\.google\.com\//i.test(u));
  function connect(text) {
    urls = addresses(text);
  }

  async function load() {
    const saved = await Store.get("calCache", null),
      key = urls.join("|");
    if (!key || !saved || saved.key !== key) return;
    events = saved.events.map((e) => ({ ...e, start: new Date(e.start), end: new Date(e.end) }));
    // A failed calendar is tried again by every new tab.
    state = { key, fetchedAt: saved.fetchedAt, triedAt: saved.error ? 0 : saved.fetchedAt, error: saved.error || "" };
  }

  async function read(url, from, to) {
    let res;
    try {
      res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20000) });
    } catch (e) {
      throw new Error(e.name === "TimeoutError" ? "took too long to answer" : "couldn't be reached");
    }
    if (!res.ok) throw new Error(`answered with error ${res.status}`);
    const text = await res.text();
    if (!text.includes("BEGIN:VCALENDAR")) throw new Error("didn't return a calendar");
    return ICal.expand(ICal.parse(text), from, to);
  }

  // Each address is read on its own: one that fails keeps the events it had, and the others still update.
  async function refresh(force) {
    const key = urls.join("|"),
      asked = urls;
    if (!key) {
      events = [];
      state = NOTHING;
      onChange();
      return;
    }
    if (state.key !== key) {
      events = [];
      state = { ...NOTHING, key };
    }
    const rest = (state.error ? 5 : 15) * 60000;
    if (loading === key || (!force && Date.now() - state.triedAt < rest)) return;
    loading = key;
    onChange();
    const from = startOfDay(new Date()),
      answers = await Promise.allSettled(asked.map((u) => read(u, from, addDays(from, 8))));
    if (loading === key) loading = null;
    if (urls.join("|") !== key) return;
    const nameOf = (n) => (asked.length > 1 ? `Calendar ${n + 1} of ${asked.length}` : "Your calendar");
    const failed = answers.map((a, n) => a.reason && `${nameOf(n)} ${a.reason.message}.`).filter(Boolean);
    const eventsOf = (a, n) =>
      a.value ? a.value.map((e) => ({ ...e, cal: n })) : events.filter((e) => (e.cal || 0) === n);
    events = answers.flatMap(eventsOf).sort((a, b) => a.start - b.start);
    state = {
      key,
      fetchedAt: failed.length ? state.fetchedAt : Date.now(),
      triedAt: Date.now(),
      error: failed.join(" "),
    };
    const plain = events.map((e) => ({ ...e, start: e.start.getTime(), end: e.end.getTime() }));
    await Store.set("calCache", { key, fetchedAt: state.fetchedAt, error: state.error, events: plain });
    onChange();
  }
  addEventListener("online", () => refresh(!!state.error));

  window.Calendar = {
    accepts,
    connect,
    load,
    refresh,
    get events() {
      return events;
    },
    get connected() {
      return urls.length > 0;
    },
    get loading() {
      return !!loading;
    },
    get fetchedAt() {
      return state.fetchedAt;
    },
    get error() {
      return state.error;
    },
    set onChange(run) {
      onChange = run;
    },
  };
})();
