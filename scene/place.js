// Chooses where this tab is. Runs in <head>, because the place has its own sky colours.
// Preview one with newtab.html#place=sea.
(function () {
  "use strict";
  const all = Object.keys(Places),
    asked = new URLSearchParams(location.hash.slice(1)).get("place");
  const choose = () => {
    let seen = [];
    try {
      seen = JSON.parse(localStorage.getItem("places")) || [];
    } catch (e) {}
    // The latest half of the places stay out, so the same one never comes twice in a row.
    const recent = seen.slice(0, Math.floor(all.length / 2)),
      rest = all.filter((n) => !recent.includes(n)),
      name = rest[Math.floor(Math.random() * rest.length)];
    localStorage.setItem("places", JSON.stringify([name, ...recent.filter((n) => n !== name)]));
    return name;
  };
  window.Place = Places[Places[asked] ? asked : choose()];
})();
