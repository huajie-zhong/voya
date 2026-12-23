// The dates: deadlines typed by hand, and the panel that lists them with the calendar's events.
(function () {
  "use strict";
  const { $, el, button, toast, closePanels } = Page;
  let deadlines = []; // {id, text, date: "2027-01-13" or null}
  let editing = null; // {id, text} of the deadline being edited
  const newId = () => Math.random().toString(36).slice(2, 10);

  // Deadlines drop off the day after they pass.
  async function load() {
    const saved = await Store.get("due", []),
      today = Agenda.dayText(new Date());
    deadlines = saved.filter((d) => !d.date || d.date >= today);
    if (deadlines.length < saved.length) await Store.set("due", deadlines);
  }
  // Every change starts from what is saved now, so two open tabs don't undo each other.
  async function change(edit) {
    await load();
    await Store.set("due", edit(deadlines));
    await load();
    render(true);
  }
  // Null when the date is over: the text stays where it was typed.
  function read(raw) {
    const now = Sun.now(),
      { date, rest } = Agenda.parseDeadline(raw, now);
    if (date && Agenda.dayText(date) < Agenda.dayText(now)) {
      const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      toast(`That date has passed. For next year, add the year: ${day}, ${now.getFullYear() + 1}.`);
      return null;
    }
    if (!date) toast("Saved without a date. Start with one, like Jan 13, to see it as a balloon.");
    return { text: rest, date: date ? Agenda.dayText(date) : null };
  }

  // Updates that nobody asked for (the clock, the calendar, another tab) leave the list alone while it is being edited.
  function render(asked) {
    const now = Sun.now(),
      list = Agenda.agenda(Calendar.events, deadlines, now);
    showNext(list, now);
    if ($("dates").hidden || (editing && !asked)) return;
    const box = $("dateList"),
      focused = box.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    box.textContent = "";
    const isToday = (i) => Agenda.dayName(i.day, now) === "Today";
    for (const [title, belongs] of [
      ["Today", (i) => i.day && isToday(i)],
      ["Coming up", (i) => i.day && !isToday(i)],
      ["No date", (i) => !i.day],
    ]) {
      const items = list.filter(belongs);
      if (!items.length && title !== "Today") continue;
      box.append(el("h3", null, title));
      if (!items.length) box.append(el("p", "muted", "Nothing today."));
      for (const i of items) box.append(dateRow(i, now));
    }
    showStatus();
    if (focused) (box.querySelector(`[data-key="${focused}"]`) || $("newDeadline")).focus();
  }
  // The button at the top right, and the balloons.
  function showNext(list, now) {
    const ahead = list.filter((i) => i.day && !Agenda.isOver(i, now)),
      today = ahead.filter((i) => Agenda.dayName(i.day, now) === "Today");
    const next = today.find((i) => !i.allDay) || ahead[0];
    $("nextUp").textContent = next
      ? `${Agenda.label(next, now)} · ${next.title}`
      : Calendar.error
        ? "Calendar didn't load"
        : !Calendar.connected
          ? "Connect calendar"
          : !Calendar.fetchedAt
            ? "Loading…"
            : "Nothing coming up";
    $("openDates").classList.toggle("trouble", !!Calendar.error);
    Scene.setItems(list);
    const more = today.length - Scene.balloons.filter((b) => !b.far).length,
      badge = $("moreToday");
    badge.hidden = more < 1;
    badge.textContent = `+${more}`;
    badge.title = `${more} more today`;
  }
  function showStatus() {
    const box = $("calStatus"),
      mins = Math.round((Date.now() - Calendar.fetchedAt) / 60000),
      again = () => Calendar.refresh(true);
    box.textContent = "";
    box.classList.toggle("trouble", !!Calendar.error);
    if (Calendar.loading) box.append("Loading your calendar…");
    else if (Calendar.error) box.append(`${Calendar.error} `, button(null, "Try again", again));
    else if (!Calendar.connected) {
      const connect = () => {
        closePanels();
        Settings.open(false, "setIcal");
      };
      box.append(button(null, "Connect your Google Calendar", connect), " to see its events here and as balloons.");
    } else
      box.append(`Calendar updated ${mins < 1 ? "just now" : `${mins} min ago`}. `, button(null, "Refresh", again));
  }

  function dateRow(i, now) {
    const row = el("div", "row"),
      when = Agenda.label(i, now),
      allToday = i.allDay && i.kind === "event" && when === "Today";
    row.classList.toggle("over", Agenda.isOver(i, now));
    row.classList.toggle("due", !!i.day && (i.kind === "deadline" || when === "Now"));
    row.append(el("span", "at", allToday ? "All day" : when));
    if (i.kind === "event") {
      row.append(el("span", "what", i.title));
      return row;
    }

    const saved = deadlines.find((d) => d.id === i.id);
    if (editing && editing.id === i.id) return editRow(saved);
    const text = button("what", i.title, () => {
      editing = { id: i.id, text: Agenda.deadlineText(saved, now) };
      render(true);
      const input = $("dateList").querySelector("input");
      input.focus();
      input.select();
    });
    text.title = "Edit";
    text.dataset.key = `edit ${i.id}`;
    text.setAttribute("aria-label", `Edit ${i.title}`);
    const remove = button(null, "×", async () => {
      await change((all) => all.filter((d) => d.id !== i.id));
      toast("Removed.", "Undo", () => change((all) => [...all.filter((d) => d.id !== saved.id), saved]));
    });
    remove.title = "Remove";
    remove.dataset.key = `remove ${i.id}`;
    remove.setAttribute("aria-label", `Remove ${i.title}`);
    row.append(text, remove);
    return row;
  }
  function editRow(saved) {
    const form = el("form", "row"),
      input = el("input"),
      ok = el("button", null, "Save");
    ok.type = "submit";
    input.value = editing.text;
    input.maxLength = 120;
    input.dataset.key = `edit ${saved.id}`;
    input.setAttribute("aria-label", "Edit the deadline");
    input.addEventListener("input", () => {
      editing.text = input.value;
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        editing = null;
        render(true);
      }
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const raw = input.value.trim(),
        next = raw ? read(raw) : {};
      if (!next) return;
      editing = null;
      await change((all) => all.map((d) => (d.id === saved.id ? { ...d, ...next } : d)));
    });
    form.append(input, ok);
    return form;
  }

  $("addDeadline").addEventListener("submit", async (e) => {
    e.preventDefault();
    const raw = $("newDeadline").value.trim(),
      next = raw && read(raw);
    if (!next) return;
    $("newDeadline").value = "";
    await change((all) => [...all, { id: newId(), ...next }]);
  });
  function open() {
    editing = null;
    $("dates").hidden = false;
    render();
    $("newDeadline").focus();
  }
  $("openDates").addEventListener("click", open);
  Scene.onPick = open;
  Calendar.onChange = () => render();

  window.Dates = { load, render: () => render() };
})();
