// The sightings book: the rare sights seen so far, as stickers.
(function () {
  "use strict";
  const { $, el } = Page;

  // Sticker art.
  const STICKER = {
    whale:
      '<svg viewBox="0 0 72 56"><path d="M6 30 C 10 14 40 12 54 22 C 58 24 62 20 66 14 C 68 22 66 28 60 30 C 66 34 68 40 66 46 C 62 40 56 38 50 38 C 36 46 10 44 6 30 Z" fill="#8FA9C4"/><circle cx="16" cy="26" r="2" fill="#2F3C45"/></svg>',
    rainbow:
      '<svg viewBox="0 0 72 56" fill="none" stroke-width="5"><path d="M8 50 A 28 28 0 0 1 64 50" stroke="#E98A84"/><path d="M14 50 A 22 22 0 0 1 58 50" stroke="#F2E08A"/><path d="M20 50 A 16 16 0 0 1 52 50" stroke="#8FC4E0"/></svg>',
    aurora:
      '<svg viewBox="0 0 72 56"><rect width="72" height="56" rx="10" fill="#2E2C66"/><path d="M0 24 C 18 8 36 30 72 14 L72 30 C 40 40 20 22 0 38 Z" fill="#7BE0B8" opacity=".8"/></svg>',
    meteors:
      '<svg viewBox="0 0 72 56"><rect width="72" height="56" rx="10" fill="#2E2C66"/><g stroke="#FFF" stroke-width="2" stroke-linecap="round"><path d="M10 10 l18 8"/><path d="M34 6 l18 8"/><path d="M22 28 l18 8"/></g></svg>',
    fireworks:
      '<svg viewBox="0 0 72 56"><g stroke="#F7D36B" stroke-width="3" stroke-linecap="round"><path d="M36 14 V 4 M36 42 V 52 M22 28 H 12 M50 28 H 60 M46 18 L 53 11 M26 38 L 19 45 M46 38 L 53 45 M26 18 L 19 11"/></g></svg>',
    ufo: '<svg viewBox="0 0 72 56"><ellipse cx="36" cy="30" rx="26" ry="8" fill="#9AA6B8"/><ellipse cx="36" cy="24" rx="12" ry="9" fill="#BFE6F2"/><path d="M28 36 L 22 52 L 50 52 L 44 36 Z" fill="#F7F3B0" opacity=".5"/></svg>',
  };

  async function show() {
    const seen = await Store.get("sightings", {}),
      names = Object.keys(Rares);
    $("bookCount").textContent = `${names.filter((k) => seen[k]).length}/${names.length}`;
    $("stickers").textContent = "";
    $("stickers").append(...names.map((k) => sticker(k, seen[k])));
  }
  function sticker(k, found) {
    const card = el("div", "sticker" + (found ? "" : " locked"));
    card.insertAdjacentHTML("beforeend", STICKER[k]);
    card.append(el("b", null, found ? Rares[k].name : "???"));
    const first = found && new Date(found.first).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    card.append(
      el(
        "small",
        null,
        found ? `First seen ${first}${found.count > 1 ? ` · ${found.count} times` : ""}` : "Not seen yet",
      ),
    );
    return card;
  }
  // True when it is the first time.
  async function add(k) {
    const seen = await Store.get("sightings", {}),
      before = seen[k];
    seen[k] = { count: (before ? before.count : 0) + 1, first: before ? before.first : Date.now() };
    await Store.set("sightings", seen);
    await show();
    if (!before) $("openBook").classList.add("glow");
    return !before;
  }

  $("openBook").addEventListener("click", async () => {
    $("openBook").classList.remove("glow");
    await show();
    $("book").hidden = false;
    $("book").querySelector("button").focus();
  });
  show();

  window.Book = { add };
})();
