// The name, the shortcuts, the calendar addresses and how the scene moves: what is saved, and the panel that edits it.
(function () {
  "use strict";
  const { $, el, button, toast, closePanels } = Page;
  const DEFAULTS = {
    name: "",
    motion: true,
    fps: 30,
    ical: "",
    shortcuts: [
      { name: "Gmail", url: "https://mail.google.com" },
      { name: "Calendar", url: "https://calendar.google.com" },
      { name: "GitHub", url: "https://github.com" },
      { name: "Claude", url: "https://claude.ai" },
    ],
  };
  const MOST = 12; // shortcuts
  let saved = { ...DEFAULTS },
    onSave = () => {};
  let draft = null; // what the open panel shows; saved only by its button

  async function load() {
    saved = { ...DEFAULTS, ...(await Store.get("settings", {})) };
  }

  function open(addRow, focusId) {
    draft = JSON.parse(JSON.stringify(saved));
    if (addRow) draft.shortcuts.push({ name: "", url: "" });
    $("setName").value = draft.name || "";
    $("setIcal").value = draft.ical || "";
    $("setMotion").checked = !!draft.motion;
    for (const r of $("setFps").querySelectorAll("input")) r.checked = +r.value === draft.fps;
    showFps();
    $("slowNote").hidden = !Scene.tooSlow;
    renderRows();
    $("settings").hidden = false;
    const target = focusId ? $(focusId) : addRow ? $("scRows").lastElementChild?.querySelector(".n") : $("setName");
    if (target) target.focus();
  }

  function renderRows() {
    $("scRows").textContent = "";
    $("scRows").append(...draft.shortcuts.map(shortcutRow));
    $("addRow").style.display = draft.shortcuts.length >= MOST ? "none" : "";
  }
  function shortcutRow(site, i) {
    const row = el("div", "sc-row");
    row.draggable = true;
    row.dataset.i = i;
    const grip = el("span", "grip", "⠿");
    grip.title = "Drag to reorder";
    const icon = new Image();
    icon.alt = "";
    const showIcon = (url) => {
      icon.src = url ? Sites.icon(url) : "";
      icon.style.visibility = url ? "visible" : "hidden";
    };
    icon.onerror = () => {
      icon.style.visibility = "hidden";
    };
    showIcon(site.url && Sites.clean(site.url));
    const name = el("input", "n");
    name.placeholder = "Name";
    name.value = site.name;
    name.maxLength = 24;
    const url = el("input", "u");
    url.placeholder = "github.com";
    url.value = site.url;
    name.addEventListener("input", () => {
      site.name = name.value;
    });
    url.addEventListener("input", () => {
      site.url = url.value;
    });
    url.addEventListener("change", () => {
      const address = Sites.clean(url.value);
      if (!address) return;
      showIcon(address);
      if (!name.value.trim()) site.name = name.value = Sites.guessName(address);
    });
    const remove = button(null, "×", () => {
      draft.shortcuts.splice(i, 1);
      renderRows();
    });
    remove.title = "Remove";

    row.addEventListener("dragstart", (e) => {
      row.classList.add("dragging");
      e.dataTransfer.setData("text/plain", String(i));
    });
    row.addEventListener("dragend", () => row.classList.remove("dragging"));
    row.addEventListener("dragover", (e) => {
      e.preventDefault();
      row.classList.add("over");
    });
    row.addEventListener("dragleave", () => row.classList.remove("over"));
    row.addEventListener("drop", (e) => {
      e.preventDefault();
      row.classList.remove("over");
      const from = +e.dataTransfer.getData("text/plain");
      if (from === i || isNaN(from)) return;
      const [moved] = draft.shortcuts.splice(from, 1);
      draft.shortcuts.splice(i, 0, moved);
      renderRows();
    });
    // Inputs inside a draggable row should still select text normally.
    for (const input of [name, url]) {
      input.addEventListener("focus", () => {
        row.draggable = false;
      });
      input.addEventListener("blur", () => {
        row.draggable = true;
      });
    }
    row.append(grip, icon, name, url, remove);
    return row;
  }

  const showFps = () => {
    $("setFps").disabled = !$("setMotion").checked;
  };
  $("setMotion").addEventListener("change", showFps);
  $("openSettings").addEventListener("click", () => open(false));
  $("addRow").addEventListener("click", () => {
    draft.shortcuts.push({ name: "", url: "" });
    renderRows();
    $("scRows").lastElementChild.querySelector(".u").focus();
  });
  $("saveSettings").addEventListener("click", async () => {
    draft.name = $("setName").value.trim();
    draft.ical = $("setIcal").value.trim();
    draft.motion = $("setMotion").checked;
    draft.fps = +$("setFps").querySelector("input:checked").value;
    draft.shortcuts = draft.shortcuts
      .map((s) => ({ name: (s.name || "").trim(), url: Sites.clean(s.url) }))
      .filter((s) => s.url)
      .map((s) => ({ name: s.name || Sites.guessName(s.url), url: s.url }));
    if (!Calendar.accepts(draft.ical)) {
      toast("Only Google Calendar addresses work here.");
      $("setIcal").focus();
      return;
    }
    const newCalendar = draft.ical !== saved.ical;
    saved = draft;
    await Store.set("settings", saved);
    closePanels();
    onSave(newCalendar);
    toast("Saved");
  });

  window.Settings = {
    MOST,
    load,
    open,
    get current() {
      return saved;
    },
    set onSave(run) {
      onSave = run;
    },
  };
})();
