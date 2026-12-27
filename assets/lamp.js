/* Lamp intro: pull the string, the light comes on, then enter the portfolio. */
(() => {
  "use strict";

  const root = document.documentElement;
  const screen = document.getElementById("intro");
  if (!screen) return;
  if (!root.classList.contains("intro")) {
    screen.remove();
    return;
  }

  const pull = document.getElementById("lampPull");
  const start = document.getElementById("lampStart");
  const status = document.getElementById("lampStatus");

  const MAX_PULL = 80; // how far the string stretches, in px
  const TRIGGER = 40; // pull distance that switches the light on

  // Keep keyboard and screen reader users inside the intro until they enter
  const page = Array.from(document.body.children).filter((el) => el !== screen && el.tagName !== "SCRIPT");
  page.forEach((el) => (el.inert = true));

  const setPull = (px) => screen.style.setProperty("--pull", px + "px");

  let lit = false;
  const lightUp = () => {
    if (lit) return;
    lit = true;
    screen.classList.add("is-lit");
    status.textContent = "The light is on.";
    if (navigator.vibrate) navigator.vibrate(15);
  };

  /* ---------- Drag (mouse, touch, pen) ---------- */
  let startY = null;
  let dragged = false;

  pull.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    startY = e.clientY;
    dragged = false;
    pull.setPointerCapture(e.pointerId);
    screen.classList.add("is-dragging");
  });

  pull.addEventListener("pointermove", (e) => {
    if (startY === null) return;
    const distance = Math.max(0, Math.min(MAX_PULL, e.clientY - startY));
    if (distance > 6) dragged = true;
    setPull(distance);
    if (distance >= TRIGGER) lightUp();
  });

  const release = () => {
    if (startY === null) return;
    startY = null;
    screen.classList.remove("is-dragging");
    setPull(0);
    if (lit) start.focus({ preventScroll: true });
  };
  pull.addEventListener("pointerup", release);
  pull.addEventListener("pointercancel", release);

  /* ---------- Click, tap or Enter/Space pulls the string too ---------- */
  pull.addEventListener("click", () => {
    if (dragged) {
      dragged = false;
      return;
    }
    setPull(TRIGGER + 12);
    setTimeout(() => {
      lightUp();
      setPull(0);
      start.focus({ preventScroll: true });
    }, 220);
  });

  /* ---------- Enter the portfolio ---------- */
  start.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    root.classList.add("intro-leaving");
    page.forEach((el) => (el.inert = false));
    setTimeout(() => {
      root.classList.remove("intro", "intro-leaving");
      screen.remove();
      const main = document.getElementById("main");
      main.setAttribute("tabindex", "-1");
      main.style.outline = "none";
      main.focus({ preventScroll: true });
    }, 600);
  });
})();
