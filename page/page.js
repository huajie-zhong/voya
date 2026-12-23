// Small tools for the page around the picture: finding and making elements, a short message, and closing the panels.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(cls, text, run) {
    const b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", run);
    return b;
  }

  let timer;
  function toast(msg, action, run) {
    document.querySelector(".toast")?.remove();
    clearTimeout(timer);
    const t = el("div", "toast");
    t.setAttribute("role", "status");
    t.append(el("span", null, msg));
    if (action)
      t.append(
        button(null, action, () => {
          t.remove();
          run();
        }),
      );
    document.body.append(t);
    const leave = (ms) => {
      clearTimeout(timer);
      timer = setTimeout(() => t.remove(), ms);
    };
    t.addEventListener("focusin", () => clearTimeout(timer));
    t.addEventListener("focusout", () => leave(3000));
    leave(action ? 8000 : msg.length > 60 ? 6000 : 2600);
  }

  function closePanels() {
    for (const p of document.querySelectorAll(".overlay")) p.hidden = true;
    $("q").focus();
  }
  // A press that started inside a panel, like selecting text, doesn't close it by ending outside.
  let pressed = null;
  document.addEventListener("pointerdown", (e) => {
    pressed = e.target;
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]") || (e.target.classList.contains("overlay") && pressed === e.target))
      closePanels();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePanels();
  });
  // Tab stays inside an open panel.
  document.addEventListener("focusin", (e) => {
    const open = document.querySelector(".overlay:not([hidden])");
    if (open && !open.contains(e.target) && !e.target.closest(".toast")) open.querySelector("button,input").focus();
  });

  window.Page = { $, el, button, toast, closePanels };
})();
