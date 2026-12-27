/* Lamp: pull the string to light it, scroll down for the portfolio.
   Scrolling back to the top switches it off again. */
(() => {
  "use strict";

  const root = document.documentElement;
  const screen = document.getElementById("lamp");
  if (!screen) return;

  const pull = document.getElementById("lampPull");
  const status = document.getElementById("lampStatus");
  const greeting = screen.querySelector(".lamp-text");
  const page = document.querySelectorAll("body > .skip-link, body > header, body > main, body > footer");

  const MAX_PULL = 80; // how far the string stretches, in px
  const TRIGGER = 40; // pull distance that switches the light on

  const setPull = (px) => screen.style.setProperty("--pull", px + "px");

  let lit = false;
  const lightUp = () => {
    if (lit) return;
    lit = true;
    screen.classList.add("is-lit");
    status.textContent = "The light is on. " + greeting.textContent;
    update();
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
    }, 220);
  });

  /* ---------- Scrolling ---------- */
  let away = false; // true once the visitor has scrolled down from the lamp

  const switchOff = () => {
    lit = false;
    screen.classList.remove("is-lit");
    status.textContent = "";
  };

  function update() {
    const y = window.scrollY;
    const atTop = y <= 2;
    if (y > window.innerHeight * 0.25) away = true;
    if (atTop && away) {
      away = false;
      switchOff();
    }
    const locked = atTop && !lit;
    root.classList.toggle("lamp-locked", locked);
    root.classList.toggle("on-lamp", y < screen.offsetHeight * 0.5);
    page.forEach((el) => (el.inert = locked));
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
