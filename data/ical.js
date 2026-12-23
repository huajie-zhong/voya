// Small iCalendar (.ics) reader for Voya.
// Handles single events, all-day events, time zones, cancelled events,
// moved occurrences (RECURRENCE-ID), EXDATE, and RRULE with
// FREQ=DAILY/WEEKLY/MONTHLY/YEARLY, INTERVAL, COUNT, UNTIL, weekly BYDAY, and monthly
// BYDAY ("2TU", "-1FR"), BYMONTHDAY and BYSETPOS. Yearly rules repeat on the start date only.
(function (global) {
  "use strict";

  function unfold(text) {
    return text
      .replace(/\r\n/g, "\n")
      .replace(/\n[ \t]/g, "")
      .split("\n");
  }

  function unescapeText(s) {
    return s.replace(/\\n/gi, " ").replace(/\\,/g, ",").replace(/\\;/g, ";").replace(/\\\\/g, "\\");
  }

  function parseLine(line) {
    const colon = findColon(line);
    if (colon < 0) return null;
    const head = line.slice(0, colon);
    const value = line.slice(colon + 1);
    const parts = head.split(";");
    const name = parts[0].toUpperCase();
    const params = {};
    for (let i = 1; i < parts.length; i++) {
      const eq = parts[i].indexOf("=");
      if (eq > 0) params[parts[i].slice(0, eq).toUpperCase()] = parts[i].slice(eq + 1).replace(/^"|"$/g, "");
    }
    return { name, params, value };
  }

  // The first colon that is not inside a quoted parameter.
  function findColon(line) {
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') q = !q;
      else if (c === ":" && !q) return i;
    }
    return -1;
  }

  // Offset in minutes of a time zone at a given UTC instant.
  const fmtCache = {};
  function tzOffset(tz, utcMs) {
    let f = fmtCache[tz];
    if (!f) {
      try {
        f = fmtCache[tz] = new Intl.DateTimeFormat("en-US", {
          timeZone: tz,
          hourCycle: "h23",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
      } catch (e) {
        return null;
      }
    }
    const p = {};
    for (const x of f.formatToParts(new Date(utcMs))) p[x.type] = x.value;
    const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return (asUtc - utcMs) / 60000;
  }

  // Wall clock time in a zone to a real Date.
  function zonedToDate(y, mo, d, h, mi, s, tz) {
    if (!tz) return new Date(y, mo, d, h, mi, s);
    const guess = Date.UTC(y, mo, d, h, mi, s);
    let off = tzOffset(tz, guess);
    if (off === null) return new Date(y, mo, d, h, mi, s);
    let t = guess - off * 60000;
    const off2 = tzOffset(tz, t);
    if (off2 !== off) t = guess - off2 * 60000;
    return new Date(t);
  }

  // A parsed date value keeps its wall clock parts so recurrences step correctly across DST.
  function parseDateValue(prop) {
    const v = prop.value.trim();
    const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(v);
    if (!m) return null;
    const allDay = prop.params.VALUE === "DATE" || !m[4];
    const parts = { y: +m[1], mo: +m[2] - 1, d: +m[3], h: +(m[4] || 0), mi: +(m[5] || 0), s: +(m[6] || 0) };
    let tz = null;
    if (!allDay) {
      if (m[7]) tz = "UTC";
      else if (prop.params.TZID) tz = prop.params.TZID;
    }
    return { parts, allDay, tz };
  }

  function toDate(dv) {
    const p = dv.parts;
    if (dv.allDay) return new Date(p.y, p.mo, p.d);
    return zonedToDate(p.y, p.mo, p.d, p.h, p.mi, p.s, dv.tz);
  }

  function shift(dv, days, months) {
    const p = dv.parts;
    // Use UTC arithmetic on wall clock parts to avoid local DST surprises.
    const base = new Date(Date.UTC(p.y, p.mo + (months || 0), 1));
    const dim = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 0)).getUTCDate();
    if (months && p.d > dim) return null; // e.g. the 31st in a 30 day month is skipped
    const t = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), p.d + (days || 0)));
    return {
      allDay: dv.allDay,
      tz: dv.tz,
      parts: { y: t.getUTCFullYear(), mo: t.getUTCMonth(), d: t.getUTCDate(), h: p.h, mi: p.mi, s: p.s },
    };
  }

  function dayKey(dv) {
    const p = dv.parts;
    return p.y * 10000 + p.mo * 100 + p.d;
  }

  function parseRRule(v) {
    const r = {};
    for (const kv of v.split(";")) {
      const [k, val] = kv.split("=");
      if (k && val) r[k.toUpperCase()] = val;
    }
    return r;
  }

  const DAYS = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

  // Days of one month that a MONTHLY rule lands on.
  function monthDays(r, y, mo, startDay) {
    const dim = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    const firstDow = new Date(Date.UTC(y, mo, 1)).getUTCDay();
    const byDate =
      r.BYMONTHDAY &&
      r.BYMONTHDAY.split(",")
        .map(Number)
        .map((d) => (d < 0 ? dim + d + 1 : d));
    const byDow =
      r.BYDAY &&
      r.BYDAY.split(",").flatMap((x) => {
        const m = /^([+-]?\d+)?(SU|MO|TU|WE|TH|FR|SA)$/.exec(x.trim().toUpperCase());
        if (!m) return [];
        const all = [];
        for (let d = 1 + ((DAYS[m[2]] - firstDow + 7) % 7); d <= dim; d += 7) all.push(d);
        if (!m[1]) return all;
        const n = +m[1],
          d = n > 0 ? all[n - 1] : all[all.length + n];
        return d ? [d] : [];
      });
    let days = byDate && byDow ? byDate.filter((d) => byDow.includes(d)) : byDate || byDow || [startDay];
    days = [...new Set(days)].filter((d) => d >= 1 && d <= dim).sort((a, b) => a - b);
    if (!r.BYSETPOS) return days;
    const at = r.BYSETPOS.split(",")
      .map(Number)
      .map((n) => (n > 0 ? n - 1 : days.length + n));
    return days.filter((d, i) => at.includes(i));
  }

  function parse(text) {
    const lines = unfold(text);
    const events = [];
    let cur = null,
      depth = 0;
    for (const raw of lines) {
      const line = raw.trimEnd();
      if (!line) continue;
      if (line === "BEGIN:VEVENT") {
        cur = { exdates: [] };
        depth = 0;
        continue;
      }
      if (!cur) continue;
      if (line.startsWith("BEGIN:")) {
        depth++;
        continue;
      }
      if (line.startsWith("END:") && depth > 0) {
        depth--;
        continue;
      }
      if (line === "END:VEVENT") {
        if (cur.start) events.push(cur);
        cur = null;
        continue;
      }
      if (depth > 0) continue; // inside VALARM
      const p = parseLine(line);
      if (!p) continue;
      switch (p.name) {
        case "UID":
          cur.uid = p.value;
          break;
        case "SUMMARY":
          cur.summary = unescapeText(p.value);
          break;
        case "LOCATION":
          cur.location = unescapeText(p.value);
          break;
        case "STATUS":
          cur.status = p.value.toUpperCase();
          break;
        case "DTSTART":
          cur.start = parseDateValue(p);
          break;
        case "DTEND":
          cur.end = parseDateValue(p);
          break;
        case "RRULE":
          cur.rrule = parseRRule(p.value);
          break;
        case "RECURRENCE-ID":
          cur.recurrenceId = parseDateValue(p);
          break;
        case "EXDATE":
          for (const v of p.value.split(",")) {
            const d = parseDateValue({ value: v, params: p.params });
            if (d) cur.exdates.push(toDate(d).getTime());
          }
          break;
      }
    }
    return events;
  }

  // All occurrences that overlap [from, to).
  function expand(events, from, to) {
    const out = [];
    const overrides = {};
    for (const e of events) {
      if (e.recurrenceId && e.uid) {
        (overrides[e.uid] = overrides[e.uid] || new Set()).add(toDate(e.recurrenceId).getTime());
      }
    }
    for (const e of events) {
      if (e.status === "CANCELLED" && !e.recurrenceId) continue;
      const startD = toDate(e.start);
      const endD = e.end ? toDate(e.end) : new Date(startD.getTime() + (e.start.allDay ? 86400000 : 3600000));
      const dur = Math.max(0, endD - startD);
      const push = (dv) => {
        const s = toDate(dv);
        const t = s.getTime();
        if (e.exdates.includes(t)) return;
        if (!e.recurrenceId && e.uid && overrides[e.uid] && overrides[e.uid].has(t)) return;
        const en = new Date(t + dur);
        if (en > from && s < to)
          out.push({
            title: e.summary || "(No title)",
            location: e.location || "",
            start: s,
            end: en,
            allDay: e.start.allDay,
          });
      };
      if (e.recurrenceId) {
        if (e.status !== "CANCELLED") push(e.start);
        continue;
      }
      if (!e.rrule) {
        push(e.start);
        continue;
      }

      const r = e.rrule;
      const freq = (r.FREQ || "").toUpperCase();
      const interval = Math.max(1, parseInt(r.INTERVAL || "1", 10));
      const count = r.COUNT ? parseInt(r.COUNT, 10) : Infinity;
      let until = Infinity;
      if (r.UNTIL) {
        const u = parseDateValue({ value: r.UNTIL, params: {} });
        if (u)
          until = u.allDay ? new Date(u.parts.y, u.parts.mo, u.parts.d, 23, 59, 59).getTime() : toDate(u).getTime();
      }
      const byday = r.BYDAY
        ? r.BYDAY.split(",")
            .map((x) => DAYS[x.slice(-2)])
            .filter((x) => x !== undefined)
        : null;
      // Days that can be skipped because nothing in them reaches the window. A COUNT has to be counted from the start.
      const behind = r.COUNT ? 0 : Math.max(0, Math.floor((from - dur - startD) / 86400000) - 2);
      let n = 0;
      const limit = to.getTime();
      const emit = (dv) => {
        const t = toDate(dv).getTime();
        if (t > until || n >= count) return false;
        n++;
        push(dv);
        return t <= limit;
      };

      if (freq === "DAILY") {
        const first = Math.floor(behind / interval);
        for (let i = first; i < first + 5000; i++) {
          const dv = shift(e.start, i * interval, 0);
          if (!emit(dv)) break;
        }
      } else if (freq === "WEEKLY") {
        const startDow = new Date(Date.UTC(e.start.parts.y, e.start.parts.mo, e.start.parts.d)).getUTCDay();
        const days = (byday && byday.length ? byday : [startDow])
          .slice()
          .sort((a, b) => ((a - 1 + 7) % 7) - ((b - 1 + 7) % 7));
        // Week starts on Monday, matching Google's default WKST.
        const weekStartOffset = -((startDow + 6) % 7);
        let go = true;
        const first = Math.floor(behind / 7 / interval);
        for (let w = first; go && w < first + 2000; w++) {
          for (const dow of days) {
            const off = weekStartOffset + w * 7 * interval + ((dow + 6) % 7);
            const dv = shift(e.start, off, 0);
            if (dayKey(dv) < dayKey(e.start)) continue;
            if (!emit(dv)) {
              go = false;
              break;
            }
          }
        }
      } else if (freq === "MONTHLY") {
        const p = e.start.parts;
        let go = true;
        const first = Math.floor(behind / 31 / interval);
        for (let i = first; go && i < first + 1200; i++) {
          const m = new Date(Date.UTC(p.y, p.mo + i * interval, 1)),
            y = m.getUTCFullYear(),
            mo = m.getUTCMonth();
          for (const d of monthDays(r, y, mo, p.d)) {
            const dv = { allDay: e.start.allDay, tz: e.start.tz, parts: { ...p, y, mo, d } };
            if (dayKey(dv) < dayKey(e.start)) continue;
            if (!emit(dv)) {
              go = false;
              break;
            }
          }
        }
      } else if (freq === "YEARLY") {
        for (let i = 0; i < 200; i++) {
          const dv = shift(e.start, 0, i * 12 * interval);
          if (!dv) continue;
          if (!emit(dv)) break;
        }
      } else {
        push(e.start);
      }
    }
    out.sort((a, b) => a.start - b.start);
    return out;
  }

  global.ICal = { parse, expand };
})(typeof window !== "undefined" ? window : globalThis);
