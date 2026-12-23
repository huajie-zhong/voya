// Getting somewhere: the row of shortcuts, and the search box with its suggestions.
(function () {
  "use strict";
  const { $, el, button } = Page;

  function showShortcuts() {
    const box = $("shortcuts"),
      { shortcuts } = Settings.current;
    box.textContent = "";
    shortcuts.forEach((site, i) => {
      const a = el("a", "sc");
      a.href = site.url;
      a.title = site.url;
      a.append(Sites.tile(site, i), el("span", "name", site.name));
      box.append(a);
    });
    if (shortcuts.length >= Settings.MOST) return;
    const add = button("sc add-sc", null, () => Settings.open(true));
    add.title = "Add a shortcut";
    add.append(el("span", "tile letter", "+"), el("span", "name", "Add"));
    box.append(add);
  }

  // "node.js" and "notes.md" look like addresses too, so only the usual endings go before the search.
  const USUAL =
    /^[^/]+\.(com|org|net|edu|gov|io|dev|ai|app|co|me|tv|gg|us|uk|ca|eu|de|fr|es|it|nl|se|no|ch|at|jp|cn|hk|tw|sg|kr|in|au|nz|br|mx)$|[/:]|^localhost$/i;
  const ADDRESS = /^(https?:\/\/)?(localhost|\d{1,3}(\.\d{1,3}){3}|[\w-]+(\.[\w-]+)*\.[a-z]{2,})(:\d+)?([/?#]\S*)?$/i;
  const GLASS =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M15 15 L20 20" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const GLOBE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3 Z M3 12 H21 M12 3 Q6 12 12 21 M12 3 Q18 12 12 21" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
  let ideas = [],
    chosen = 0;

  // A shortcut comes first only when the text starts one of its words; otherwise Enter searches the web.
  function findIdeas(q) {
    if (!q) return [];
    const low = q.toLowerCase();
    const all = Settings.current.shortcuts.map((s, i) => ({
      href: s.url,
      text: s.name,
      side: Sites.host(s.url),
      tile: () => Sites.tile(s, i),
    }));
    const starts = all.filter((s) => {
      const name = s.text.toLowerCase();
      return name.startsWith(low) || name.split(/\s+/).some((w) => w.startsWith(low)) || s.side.startsWith(low);
    });
    const web = [
      { href: `https://www.google.com/search?q=${encodeURIComponent(q)}`, text: q, side: "Search Google", svg: GLASS },
    ];
    if (ADDRESS.test(q))
      web[USUAL.test(q) ? "unshift" : "push"]({ href: Sites.withScheme(q), text: `Go to ${q}`, svg: GLOBE });
    const inside = all.filter(
      (s) => !starts.includes(s) && (s.text.toLowerCase().includes(low) || s.side.includes(low)),
    );
    return [...starts.slice(0, 4), ...web, ...(low.length > 1 ? inside.slice(0, 2) : [])];
  }
  function choose(i) {
    chosen = i;
    const rows = [...$("ideas").children];
    rows.forEach((r, n) => r.setAttribute("aria-selected", String(n === i)));
    if (!rows[i]) {
      $("q").removeAttribute("aria-activedescendant");
      return;
    }
    $("q").setAttribute("aria-activedescendant", rows[i].id);
    rows[i].scrollIntoView({ block: "nearest" });
  }
  function showIdeas() {
    ideas = findIdeas($("q").value.trim());
    const box = $("ideas");
    box.textContent = "";
    ideas.forEach((s, i) => {
      const a = el("a");
      a.href = s.href;
      a.id = `idea${i}`;
      a.setAttribute("role", "option");
      a.tabIndex = -1;
      if (s.svg) a.insertAdjacentHTML("beforeend", s.svg);
      else a.append(s.tile());
      a.append(el("span", null, s.text));
      if (s.side) a.append(el("small", null, s.side));
      a.addEventListener("pointermove", () => {
        if (chosen !== i) choose(i);
      });
      box.append(a);
    });
    box.hidden = !ideas.length;
    $("q").setAttribute("aria-expanded", String(!box.hidden));
    choose(0);
  }

  $("q").addEventListener("input", showIdeas);
  $("q").addEventListener("focus", showIdeas);
  $("search").addEventListener("focusout", (e) => {
    if ($("search").contains(e.relatedTarget)) return;
    $("ideas").hidden = true;
    $("q").setAttribute("aria-expanded", "false");
  });
  $("ideas").addEventListener("mousedown", (e) => e.preventDefault());
  $("q").addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && ideas.length) {
      e.preventDefault();
      choose((chosen + (e.key === "ArrowDown" ? 1 : ideas.length - 1)) % ideas.length);
    } else if (e.key === "Escape" && $("q").value) {
      e.stopPropagation();
      $("q").value = "";
      showIdeas();
    }
  });
  $("search").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!ideas.length) ideas = findIdeas($("q").value.trim());
    if (ideas[chosen]) location.href = ideas[chosen].href;
  });

  window.Search = { showShortcuts };
})();
