// What is saved on this computer: in chrome.storage, or in localStorage when the page is opened as a plain file for a preview.
(function () {
  "use strict";
  const area = () => {
    try {
      return chrome.storage.local || null;
    } catch (e) {
      return null;
    }
  };

  async function get(key, fallback) {
    const saved = area();
    if (saved) return (await saved.get(key))[key] ?? fallback;
    const text = localStorage.getItem(key);
    return text ? JSON.parse(text) : fallback;
  }
  async function set(key, value) {
    const saved = area();
    if (saved) await saved.set({ [key]: value });
    else localStorage.setItem(key, JSON.stringify(value));
  }
  // Calls back with what changed, in this tab or another one.
  function onChange(run) {
    if (area()) chrome.storage.onChanged.addListener(run);
  }

  window.Store = { get, set, onChange };
})();
