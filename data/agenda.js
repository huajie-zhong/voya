// What is coming up: reads dates typed by hand, puts events and deadlines in one order,
// and decides which of them fly as balloons and where. No page access, so node can test it.
(function (global) {
  "use strict";
  const MONTHS = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ];
  const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const { startOfDay, addDays } = global.Sun;
  const daysFrom = (d, now) => Math.round((startOfDay(d) - startOfDay(now)) / 86400000);
  // "Fri" and "Friday" name a day, "Friends" does not.
  const nameIn = (word, list) => {
    const w = word.toLowerCase();
    return w.length < 3 ? -1 : w === "weds" ? list.indexOf("wednesday") : list.findIndex((n) => n.startsWith(w));
  };

  // A deadline is kept as a calendar day ("2027-01-13"), so it stays on that day in any time zone.
  const dayText = (d) =>
    [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  const dayOf = (text) => {
    const [y, m, d] = text.split("-");
    return new Date(+y, m - 1, +d);
  };

  // Without a year, a date more than 30 days back means next year.
  function onDate(month, day, year, now) {
    const today = startOfDay(now),
      at = (y) => new Date(y, month, day),
      y = today.getFullYear();
    const d = year ? at(+year < 100 ? 2000 + +year : +year) : at(y) < addDays(today, -30) ? at(y + 1) : at(y);
    return d.getMonth() === month ? d : null;
  }
  // "Dec 13", "Dec 13th, 2026", "12/13" or "12/13/2026" at the start of the text.
  function dateAt(text, now) {
    let m = /^\s*([a-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?![\w'’])(?:,?\s+(20\d\d)(?![\w'’]))?/i.exec(text),
      month = m ? nameIn(m[1], MONTHS) : -1;
    if (month < 0) {
      m = /^\s*(\d{1,2})\/(\d{1,2})(?:\/(20\d\d|\d\d))?(?![\w/'’])/.exec(text);
      month = m ? m[1] - 1 : -1;
    }
    const date = month < 0 ? null : onDate(month, +m[2], m[3], now);
    return date && { date, end: m[0].length };
  }

  // Reads a date at the start of the text: any of the above, "Sat ...", "Sat Dec 13 ...", "tomorrow ...".
  function parseDeadline(text, now = new Date()) {
    const today = startOfDay(now);
    let m,
      hit = dateAt(text, now);
    if (!hit && (m = /^\s*(today|tonight|tomorrow|tmrw)(?![\w'’])/i.exec(text)))
      hit = { date: addDays(today, /^t(om|m)/i.test(m[1]) ? 1 : 0), end: m[0].length };
    if (!hit && (m = /^\s*([a-z]+)(?![\w'’])[.,]?/i.exec(text)) && nameIn(m[1], DAYS) >= 0) {
      const exact = dateAt(text.slice(m[0].length), now);
      hit = exact
        ? { date: exact.date, end: m[0].length + exact.end }
        : { date: addDays(today, (nameIn(m[1], DAYS) - today.getDay() + 7) % 7), end: m[0].length };
    }
    if (!hit) return { date: null, rest: text.trim() };
    // In "Dec 25-27 trip" the dates are part of the name.
    const after = text.slice(hit.end),
      rest = /^\s*[-–]\s*\d/.test(after) ? "" : after.replace(/^[\s,:–-]+/, "").trim();
    return { date: hit.date, rest: rest || text.trim() };
  }

  const shortDate = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  // The text to edit; it has the year only when the date would be read as another year without it.
  function deadlineText(d, now) {
    if (!d.date) return d.text;
    const day = dayOf(d.date),
      plain = onDate(day.getMonth(), day.getDate(), null, now);
    return `${shortDate(day)}${+plain === +day ? "" : ", " + day.getFullYear()} ${d.text}`;
  }

  // One list, soonest first; deadlines without a date come last.
  function agenda(events, deadlines, now) {
    const today = startOfDay(now),
      list = [],
      seen = new Set();
    deadlines.forEach((d) => {
      const day = d.date ? dayOf(d.date) : null;
      if (!day || day >= today)
        list.push({
          kind: "deadline",
          id: d.id,
          title: d.text,
          day,
          start: day,
          end: day && addDays(day, 1),
          allDay: true,
        });
    });
    for (const e of events) {
      const key = `${e.title}|${+e.start}`;
      if (seen.has(key) || (e.end <= today && e.start < today)) continue;
      seen.add(key);
      list.push({
        kind: "event",
        title: e.title,
        day: e.start < today ? today : startOfDay(e.start),
        start: e.start,
        end: e.end,
        allDay: !!e.allDay,
      });
    }
    const at = (i) => (i.day ? i.day.getTime() : Infinity);
    return list.sort((a, b) => at(a) - at(b) || b.allDay - a.allDay || a.start - b.start || 0);
  }

  function clock(d) {
    const h = d.getHours(),
      m = d.getMinutes();
    return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "AM" : "PM"}`;
  }
  const isNow = (i, now) => !i.allDay && i.start <= now && now < i.end;
  const isOver = (i, now) => !i.allDay && i.end <= now && i.start < now;

  function dayName(day, now) {
    const n = daysFrom(day, now);
    return n <= 0
      ? "Today"
      : n === 1
        ? "Tomorrow"
        : n < 7
          ? day.toLocaleDateString("en-US", { weekday: "short" })
          : shortDate(day);
  }
  function label(i, now) {
    if (!i.day) return "";
    const name = dayName(i.day, now);
    if (i.kind === "deadline") return "Due " + (/^To/.test(name) ? name.toLowerCase() : name);
    if (i.allDay) return name;
    if (name !== "Today") return `${name}, ${clock(i.start)}`;
    if (isNow(i, now)) return "Now";
    const mins = Math.ceil((i.start - now) / 60000);
    return mins > 0 && mins <= 60 ? `In ${mins} min` : clock(i.start);
  }

  // Which items fly: up to 4 for today (what is on now or next, then due today, then all-day), and
  // coming days up to 5 in total, each title once.
  function pick(list, now) {
    const dated = list.filter((i) => i.day),
      today = dated.filter((i) => daysFrom(i.day, now) === 0);
    const timed = today.filter((i) => !i.allDay && !isOver(i, now)),
      rest = [...today.filter((i) => i.kind === "deadline"), ...today.filter((i) => i.kind === "event" && i.allDay)];
    const near = [...timed.slice(0, rest.length ? 3 : 4), ...rest].slice(0, 4),
      far = [];
    const titles = new Set(near.map((i) => i.title));
    for (const i of dated) {
      if (daysFrom(i.day, now) < 1 || titles.has(i.title) || far.length === Math.min(3, 5 - near.length)) continue;
      titles.add(i.title);
      far.push(i);
    }
    return { near, far };
  }

  // Places balloons so that neither balloons nor signs touch. x runs from -half to half, and time of
  // day runs left to right, so the sun meets a balloon about when it starts. Balloons close in time
  // shift sideways to make room for each other. What still finds no room is left out.
  // `text` is how much bigger the signs are drawn so they stay readable in a small window.
  const NEAR = { r: 48, sign: 48 },
    FAR = { r: 22, sign: 40 },
    GAP = 12;
  function layout({ near, far }, { half, skyX, skyY, width, blocked = [], text = 1 }) {
    const taken = blocked.slice(),
      out = [];
    const place = (item, size, spots) => {
      const w = Math.max(size.r * 2, width(item, size === FAR));
      for (const [sx, y] of spots) {
        const x = Math.max(-half + w / 2 + GAP, Math.min(half - w / 2 - GAP, sx));
        const box = {
          l: x - w / 2 - GAP,
          r: x + w / 2 + GAP,
          t: y - size.r - 8,
          b: y + size.r * 1.92 + 16 + size.sign * text,
        };
        if (box.l < -half - 1 || taken.some((o) => box.l < o.r && box.r > o.l && box.t < o.b && box.b > o.t)) continue;
        taken.push(box);
        out.push({ item, x, y, r: size.r, w, far: size === FAR });
        return;
      }
    };
    const rows = [130, 330, 225, 160, 400];
    for (const i of near) {
      if (i.allDay) continue;
      const h = Math.max(0, i.start.getHours() + i.start.getMinutes() / 60) * (i.start < i.day ? 0 : 1);
      place(
        i,
        NEAR,
        [0, 90, 180, -90, 270, -180, 360, -270, -360].flatMap((dx) => [skyY(h), ...rows].map((y) => [skyX(h) + dx, y])),
      );
    }
    const across = [0.72, 0.4, -0.72, 0.1, -0.42].map((f) => f * half);
    for (const i of near)
      if (i.allDay)
        place(
          i,
          NEAR,
          rows.flatMap((y) => across.map((x) => [x, y])),
        );
    const columns = [0.3, 0.55, 0.79, 0.05, -0.2, -0.45, -0.7].map((f) => f * half);
    far.forEach((i, n) =>
      place(
        i,
        FAR,
        [402 + 22 * n, 440, 330, 230].flatMap((y) => columns.map((x) => [x, y])),
      ),
    );
    return out;
  }

  global.Agenda = { dayText, parseDeadline, deadlineText, agenda, label, clock, dayName, isNow, isOver, pick, layout };
})(typeof window !== "undefined" ? window : globalThis);
