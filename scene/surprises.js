// Small surprises.
// Every tab: one visitor from the list its place keeps for the hour, never the same as in the last tab.
// Rarely (about 1 in 40 tabs): a rare sight instead, kept in the sightings book.
// The first tab of the day: the van drives in.
// Preview with a hash, e.g. newtab.html#place=lake&v=fox&rare=whale&at=23:00&wx=rain&van=arrive
(function () {
  "use strict";
  const RARE_CHANCE = 1 / 40,
    { pick } = Props;
  const asked = new URLSearchParams(location.hash.slice(1));
  const now = Sun.now(),
    p = Sun.period(now),
    wx = (Weather.read() || { scene: "clear" }).scene;
  const guests = { ...Visitors, ...Scene.guests };

  function chooseVisitor(last) {
    const forced = asked.get("v");
    if (guests[forced]) return forced;
    const list = Place.guests[p].filter((v) => !(v === "kite" && (wx === "rain" || wx === "snow")));
    return pick(list.filter((v) => v !== last));
  }
  function chooseRare() {
    const forced = asked.get("rare");
    if (forced === "none") return null;
    if (Rares[forced]) return forced;
    if (Math.random() >= RARE_CHANCE) return null;
    return pick(Object.keys(Rares).filter((k) => Rares[k].when.includes(p) && !(k === "rainbow" && wx === "snow")));
  }

  (async function start() {
    const visitor = chooseVisitor(await Store.get("lastVisitor", null)),
      rare = chooseRare();
    Store.set("lastVisitor", visitor);
    const today = now.toDateString();
    if (asked.get("van") === "arrive" || localStorage.getItem("vanArrived") !== today) {
      localStorage.setItem("vanArrived", today);
      Scene.arrive();
    }
    Scene.cast(rare ? Rares[rare].cast : guests[visitor]);
    if (!rare) return;
    const how = asked.get("rare")
      ? " (preview, not saved)"
      : (await Book.add(rare))
        ? ". New in your sightings book!"
        : ". It's in your book.";
    setTimeout(() => Page.toast(`Rare sighting: ${Rares[rare].name}${how}`), 900);
  })();
})();
