// Web addresses as people type them, and the icon of a site.
(function () {
  "use strict";
  const { el } = Page;
  const COLORS = ["#D9695F", "#6F8FA8", "#E8B75A", "#5E8C61", "#8E83B8", "#C8846A"];

  // Addresses on this computer or network rarely have https.
  const LOCAL = /^(localhost|\d{1,3}(\.\d{1,3}){3})(?=[:/]|$)/i;
  const withScheme = (v) => (/^[a-z][a-z0-9+.-]*:\/\//i.test(v) ? v : (LOCAL.test(v) ? "http://" : "https://") + v);
  // Empty when it can't be an address.
  function clean(text) {
    const v = (text || "").trim();
    if (!v) return "";
    try {
      return new URL(withScheme(v)).toString();
    } catch (e) {
      return "";
    }
  }
  const host = (url) => {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch (e) {
      return "";
    }
  };
  function guessName(url) {
    const h = host(url).split(".")[0];
    return h.charAt(0).toUpperCase() + h.slice(1);
  }

  function icon(url) {
    try {
      if (chrome.runtime.id) {
        const u = new URL(chrome.runtime.getURL("/_favicon/"));
        u.searchParams.set("pageUrl", url);
        u.searchParams.set("size", "64");
        return u.toString();
      }
    } catch (e) {}
    try {
      return `https://www.google.com/s2/favicons?sz=64&domain=${new URL(url).hostname}`;
    } catch (e) {
      return "";
    }
  }
  // The site's own icon, or the first letter of its name when there is none.
  function tile(site, i) {
    const box = el("span", "tile"),
      src = icon(site.url);
    const letter = () => {
      box.textContent = (site.name || "?").trim().charAt(0).toUpperCase();
      box.classList.add("letter");
      box.style.background = COLORS[i % COLORS.length];
    };
    if (!src) letter();
    else {
      const img = new Image();
      img.alt = "";
      img.src = src;
      img.onerror = letter;
      box.append(img);
    }
    return box;
  }

  window.Sites = { withScheme, clean, host, guessName, icon, tile };
})();
