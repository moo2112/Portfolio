(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasIO = "IntersectionObserver" in window;

  /* ---------- Scroll reveals: once per element, IntersectionObserver only ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (hasIO) {
    const revealIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          revealIO.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => revealIO.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Mobile menu ---------- */
  const toggle = document.getElementById("menuToggle");
  const menu = document.getElementById("mobileMenu");
  if (toggle && menu) {
    const items = menu.querySelectorAll(".mobile-menu-links a, .mobile-menu-foot");
    items.forEach((el, i) => el.style.setProperty("--i", Math.min(i, 6)));

    const setOpen = (open) => {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", () => setOpen(!menu.classList.contains("is-open")));
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 900px)").addEventListener("change", (e) => {
      if (e.matches) setOpen(false);
    });
  }

  /* ---------- Current section in the navigation ---------- */
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  const spyTargets = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  if (hasIO && spyTargets.length) {
    const spyIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) => {
            if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    spyTargets.forEach((el) => spyIO.observe(el));
    const clearIfTop = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) navLinks.forEach((a) => a.removeAttribute("aria-current"));
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    const hero = document.getElementById("top");
    if (hero) clearIfTop.observe(hero);
  }

  /* ---------- Counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const start = performance.now();
    const duration = 1200;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(easeOut(p) * target) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (hasIO && !reduceMotion) {
    const countIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          countIO.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => countIO.observe(el));
  }

  /* ---------- Tagline reveal: words wake up one at a time ---------- */
  const tagline = document.getElementById("taglineText");
  if (tagline && !reduceMotion) {
    const text = tagline.textContent.trim().split(/\s+/);
    tagline.textContent = "";
    const words = text.map((word, i) => {
      const span = document.createElement("span");
      span.className = "w";
      span.textContent = word;
      tagline.appendChild(span);
      if (i < text.length - 1) tagline.appendChild(document.createTextNode(" "));
      return span;
    });

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      const rect = tagline.getBoundingClientRect();
      // Progress runs from the block entering at 80% of the viewport
      // to its end passing 45% of the viewport.
      const progress = (vh * 0.8 - rect.top) / (rect.height + vh * 0.35);
      const count = Math.max(0, Math.min(words.length, Math.floor(progress * words.length)));
      words.forEach((w, i) => w.classList.toggle("on", i < count));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    if (hasIO) {
      // Only listen to scroll while the section is near the viewport.
      const section = document.getElementById("tagline");
      let listening = false;
      const tagIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !listening) {
              window.addEventListener("scroll", onScroll, { passive: true });
              listening = true;
              update();
            } else if (!entry.isIntersecting && listening) {
              window.removeEventListener("scroll", onScroll);
              listening = false;
              update();
            }
          });
        },
        { rootMargin: "20% 0px 20% 0px" }
      );
      tagIO.observe(section);
    } else {
      words.forEach((w) => w.classList.add("on"));
    }
  }

  /* ---------- Project filter ---------- */
  const filterBtns = document.querySelectorAll(".filter");
  const cards = document.querySelectorAll("#projGrid .card");
  let filterRun = 0;
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filterRun += 1;
      const run = filterRun;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      cards.forEach((card) => {
        const show = f === "all" || card.dataset.cats.split(" ").includes(f);
        if (reduceMotion) {
          card.hidden = !show;
          card.classList.remove("is-out");
          return;
        }
        if (show) {
          card.hidden = false;
          requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove("is-out")));
        } else {
          card.classList.add("is-out");
          setTimeout(() => {
            if (run === filterRun) card.hidden = true;
          }, 500);
        }
      });
    });
  });

  /* ---------- Copy email ---------- */
  const copyBtn = document.getElementById("copyEmail");
  const status = document.getElementById("copyStatus");
  if (copyBtn && status) {
    let timer;
    const say = (msg, state) => {
      status.textContent = msg;
      status.dataset.state = state;
      clearTimeout(timer);
      timer = setTimeout(() => {
        status.textContent = "";
        status.dataset.state = "";
      }, 4000);
    };
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(copyBtn.dataset.email);
        say("Email address copied to your clipboard.", "ok");
      } catch (err) {
        say("Copy failed. Select the address above and copy it manually.", "error");
      }
    });
  }
})();
