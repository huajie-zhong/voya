// Puts the page together: the clock and greeting, what is saved, and what is looked up again every minute.
(function () {
  "use strict";
  const { $ } = Page;

  function showHeader() {
    const now = Sun.now(),
      h = now.getHours(),
      wx = Weather.read(),
      name = (Settings.current.name || "").trim(),
      time = Agenda.clock(now);
    $("clock").textContent = time.includes(":") ? time : time.replace(" ", ":00 ");
    const day = now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
    $("date").textContent = day + (wx && wx.label ? ` · ${wx.label}` : "");
    const late = h >= 23 || h < 5,
      hello = late ? "Still up" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    $("greeting").textContent = hello + (name ? `, ${name}` : "") + (late ? "?" : "");
    Scene.setWeather(wx);
  }
  function useSettings() {
    Calendar.connect(Settings.current.ical);
    Search.showShortcuts();
    showHeader();
    Scene.setPace(Settings.current.motion ? Settings.current.fps : 0);
  }
  Settings.onSave = (newCalendar) => {
    useSettings();
    if (newCalendar) Calendar.refresh(true);
  };

  async function refreshWeather() {
    await Weather.refresh();
    showHeader();
  }
  function tick() {
    showHeader();
    Dates.render();
    Calendar.refresh(false);
    refreshWeather();
  }
  function everyMinute() {
    setTimeout(
      () => {
        if (!document.hidden) tick();
        everyMinute();
      },
      60000 - (Date.now() % 60000) + 30,
    );
  }

  (async function start() {
    showHeader();
    await Settings.load();
    useSettings();
    await Dates.load();
    await Calendar.load();
    Dates.render();
    Calendar.refresh(false);
    refreshWeather();
    Sun.locate(tick);
    everyMinute();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) tick();
    });
    Store.onChange(async (changed) => {
      if (changed.settings) {
        await Settings.load();
        useSettings();
        Calendar.refresh(false);
      }
      if (changed.due || changed.calCache) {
        await Dates.load();
        await Calendar.load();
        Dates.render();
      }
    });
  })();
})();
