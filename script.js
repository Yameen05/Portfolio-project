/* =====================================================================
   Yameen Alsaaidah · Portfolio interactions
   Vanilla JS, zero dependencies.
   ===================================================================== */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initHeader();
  initMobileMenu();
  initReveal();
  initActiveNav();
  initCounters();
  initClock();
  initContactForm();
  initBackToTop();
  initGraphics();
  initScenes();
  initScrollStory();
  initShots();
});

/* ---------- Theme ---------- */
function initTheme() {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  if (!toggle) return;

  // data-theme is already set by the inline <head> script; keep it in sync here.
  sync(root.getAttribute("data-theme") || "dark");

  toggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
    sync(next);
  });

  function sync(theme) {
    const next = theme === "dark" ? "light" : "dark";
    toggle.setAttribute("aria-label", `Switch to ${next} theme`);
    toggle.setAttribute("title", `Switch to ${next} theme`);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#141210" : "#f6f2ea");
  }
}

/* ---------- Header: scrolled state + progress bar ---------- */
function initHeader() {
  const header = document.getElementById("site-header");
  const bar = document.getElementById("scroll-progress");
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    bar.style.opacity = y > 4 ? "1" : "0";
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}

/* ---------- Mobile menu ---------- */
function initMobileMenu() {
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;
  const background = document.querySelectorAll("main, .site-footer");
  let scrollPosition = 0;

  const setOpen = (open, restoreFocus = true) => {
    if (open === menu.classList.contains("open")) return;
    menu.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    menu.inert = !open;
    background.forEach((el) => { el.inert = open; });
    if (open) {
      scrollPosition = window.scrollY;
      Object.assign(document.body.style, {
        position: "fixed", top: `-${scrollPosition}px`, width: "100%", overflow: "hidden",
      });
    } else {
      Object.assign(document.body.style, { position: "", top: "", width: "", overflow: "" });
      window.scrollTo({ top: scrollPosition, behavior: "instant" });
    }
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!open));
    if (open) menu.querySelector("a")?.focus({ preventScroll: true });
    else if (restoreFocus) toggle.focus({ preventScroll: true });
  };

  toggle.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false, false)));
  document.querySelector(".wordmark")?.addEventListener("click", () => setOpen(false, false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) setOpen(false);
    if (e.key === "Tab" && menu.classList.contains("open")) {
      const focusable = [...document.querySelectorAll(".site-header a, .site-header button, .mobile-menu a")]
        .filter((el) => el.getClientRects().length > 0);
      const index = focusable.indexOf(document.activeElement);
      if (e.shiftKey && index <= 0) {
        e.preventDefault();
        focusable.at(-1)?.focus();
      } else if (!e.shiftKey && (index < 0 || index === focusable.length - 1)) {
        e.preventDefault();
        focusable[0]?.focus();
      }
    }
  });
  // If the viewport grows past the mobile breakpoint, make sure the menu closes.
  window.matchMedia("(min-width: 1201px)").addEventListener("change", (e) => {
    if (e.matches && menu.classList.contains("open")) setOpen(false);
  });
}

/* ---------- Reveal on scroll ---------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  // Touch visitors should see content immediately, even during fast scrolling.
  if (reduceMotion || window.matchMedia("(hover: none)").matches || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
  );
  items.forEach((el) => {
    el.classList.add("reveal-pending");
    io.observe(el);
  });

  // Safety net: anything still hidden after load settles gets revealed.
  setTimeout(() => {
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in");
    });
  }, 1200);
}

/* ---------- Active nav link ---------- */
function initActiveNav() {
  const links = [...document.querySelectorAll(".site-nav .nav-link")];
  const sections = links
    .map((l) => document.getElementById(l.getAttribute("href").slice(1)))
    .filter(Boolean);
  if (!sections.length || !("IntersectionObserver" in window)) return;

  const byId = new Map(links.map((l) => [l.getAttribute("href").slice(1), l]));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((l) => l.classList.remove("active"));
          byId.get(e.target.id)?.classList.add("active");
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
  );
  sections.forEach((s) => io.observe(s));
}

/* ---------- Animated counters ---------- */
function initCounters() {
  const nums = document.querySelectorAll("[data-count]");
  if (!nums.length) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.count, 10);
    if (reduceMotion) {
      el.textContent = target;
      return;
    }
    const dur = 1300;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (!("IntersectionObserver" in window)) {
    nums.forEach((n) => (n.textContent = n.dataset.count));
    return;
  }
  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animate(e.target);
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  nums.forEach((n) => io.observe(n));
}

/* ---------- Footer clock (Charlotte, NC · Eastern time) ---------- */
function initClock() {
  const el = document.getElementById("footer-clock");
  if (!el) return;
  const update = () => {
    try {
      const time = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "America/New_York",
      }).format(new Date());
      el.textContent = `Charlotte, NC · ${time}`;
    } catch (e) {
      el.textContent = "Charlotte, NC";
    }
  };
  update();
  setInterval(update, 30000);
}

/* ---------- Contact form (opens a prepared email draft) ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const name = form.querySelector("#cf-name").value.trim();
    const email = form.querySelector("#cf-email").value.trim();
    const message = form.querySelector("#cf-message").value.trim();

    const subject = encodeURIComponent(`Portfolio contact from ${name}`);
    const body = encodeURIComponent(`From: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:Yameen.code@gmail.com?subject=${subject}&body=${body}`;

    const note = document.getElementById("cf-note");
    const label = document.getElementById("cf-submit-label");
    note.textContent = "Draft opened. Send it from your email app to complete.";
    note.classList.add("is-success");
    label.textContent = "Draft opened";

    setTimeout(() => {
      note.textContent = "Submitting opens a ready-to-send draft in your email app.";
      note.classList.remove("is-success");
      label.textContent = "Open email draft";
    }, 5000);
  });
}

/* ---------- Back to top ---------- */
function initBackToTop() {
  const btn = document.getElementById("to-top");
  if (!btn) return;
  btn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
  );
}

/* ---------- Hero machine: opens layer by layer on scroll ---------- */
function initGraphics() {
  const holos = document.querySelectorAll(".holo");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting))
    );
    holos.forEach((h) => io.observe(h));
  }

  const copy = document.querySelector(".hero-copy");
  const track = document.querySelector(".hero-track");
  const machine = document.querySelector(".machine");
  if (!track || !machine) return;
  const decks = ["k4", "k3", "k2", "k1"].map((c) => machine.querySelector("." + c));
  const wires = [...machine.querySelectorAll(".wire-g")];
  const packets = [...machine.querySelectorAll(".pk")];
  const list = document.querySelector(".layers");
  const items = [...list.querySelectorAll("li")];
  const CLOSED = [51, 51, 57]; // gap between decks, in drawing units
  const SPREAD = 122;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => t * t * (3 - 2 * t);
  // Left corner of each layer in the drawing, top layer first
  const CORNER = [[68, 378], [68, 451], [68, 523], [68, 603]];
  const SCALE = 0.8, SHIFT = 0.13, REST = 0.12;
  let open = REST, target = REST, hover = 0, frame = 0, step = -2;

  const draw = () => {
    const lift = [0, 1, 2, 3].map((i) => -SPREAD * open * i);
    decks.forEach((d, i) => (d.style.transform = `translateY(${lift[i].toFixed(2)}px)`));
    const gap = CLOSED.map((c) => c + SPREAD * open);
    wires.forEach((w) => {
      const i = +w.dataset.gap;
      w.style.transform = `translate(${w.dataset.x}px, ${(+w.dataset.y + lift[i]).toFixed(2)}px) scaleY(${(gap[i] / 100).toFixed(4)})`;
    });
    packets.forEach((k) => {
      const i = +k.dataset.gap;
      k.style.transform = `translateY(${(lift[i] - gap[i]).toFixed(2)}px)`;
      k.style.setProperty("--dy", `${gap[i].toFixed(1)}px`);
    });
    const t = clamp((open - REST) / (1 - REST));
    machine.style.transform = `translateY(${(t * SHIFT * 100).toFixed(2)}%) scale(${(1 - t * (1 - SCALE)).toFixed(4)})`;
  };

  const tick = () => {
    const goal = Math.max(target, hover);
    open += (goal - open) * 0.16;
    if (Math.abs(goal - open) < 0.0006) open = goal;
    draw();
    frame = open === goal ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

  if (!document.documentElement.classList.contains("motion")) { draw(); return; }

  // Each label's line ends exactly where its layer comes to rest.
  const place = () => {
    const u = machine.offsetHeight / 820;
    items.forEach((li, i) => {
      const x = (320 + (CORNER[i][0] - 320) * SCALE) * u + machine.offsetLeft;
      const y = (410 + (CORNER[i][1] - SPREAD * (3 - i) - 410) * SCALE + SHIFT * 820) * u + machine.offsetTop;
      li.style.setProperty("--x", `${x.toFixed(1)}px`);
      li.style.setProperty("--y", `${y.toFixed(1)}px`);
    });
  };

  const read = () => {
    const vh = window.innerHeight;
    // The intro clears out before the layer labels arrive.
    const left = copy.getBoundingClientRect().bottom / copy.offsetHeight;
    copy.style.opacity = window.innerWidth > 860 ? clamp((left - 0.42) / 0.2).toFixed(3) : "";
    const range = vh * 2.5;
    const p = clamp(1 - (track.getBoundingClientRect().bottom - vh) / range);
    target = REST + (1 - REST) * ease(clamp(p / 0.24));
    // 0..3 = one layer in focus, 4 = the whole system again
    const next = p < 0.23 ? -1 : Math.min(4, Math.floor((p - 0.23) / 0.165));
    if (next !== step) {
      step = next;
      list.classList.toggle("on", step >= 0);
      items.forEach((li, i) => li.classList.toggle("on", step === i || (step === 4 && (i === 3 || window.innerWidth > 860))));
      decks.forEach((d, i) => d.classList.toggle("dim", step >= 0 && step < 4 && step !== 3 - i));
    }
    wake();
  };
  window.addEventListener("scroll", read, { passive: true });
  window.addEventListener("resize", () => { place(); read(); });
  if (window.matchMedia("(hover: hover)").matches) {
    machine.addEventListener("pointerenter", () => { hover = REST + 0.07; wake(); });
    machine.addEventListener("pointerleave", () => { hover = 0; wake(); });
  }
  place();
  read();
  draw();
}

/* ---------- Scenes: each graphic assembles once, when it is first seen ---------- */
function initScenes() {
  if (!document.documentElement.classList.contains("motion") || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.remove("wait");
        e.target.classList.add("build");
        obs.unobserve(e.target);
      });
    },
    { threshold: 0.25 }
  );
  document.querySelectorAll(".job").forEach((s) => {
    if (s.getBoundingClientRect().top < window.innerHeight) return;
    s.classList.add("wait");
    io.observe(s);
  });
}

/* ---------- Scroll story: reading line, career line, project stack ---------- */
function initScrollStory() {
  if (!document.documentElement.classList.contains("motion")) return;
  const lead = document.querySelector("[data-read]");
  const roles = document.getElementById("roles");
  const fill = roles?.querySelector(".spine i");
  const nodes = roles ? [...roles.querySelectorAll(".role-node")] : [];
  const cards = [...document.querySelectorAll(".proj")];

  // Split the opening line into words so it can light up as it is read.
  const words = [];
  const split = (node) => {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 1) return split(c);
      if (c.nodeType !== 3) return;
      const out = document.createDocumentFragment();
      c.data.split(/(\s+)/).forEach((t) => {
        if (!t.trim()) return out.append(t);
        const w = document.createElement("span");
        w.className = "word";
        w.textContent = t;
        words.push(w);
        out.append(w);
      });
      c.replaceWith(out);
    });
  };
  if (lead) split(lead);

  let queued = false;
  const update = () => {
    queued = false;
    const vh = window.innerHeight;
    if (lead) {
      const r = lead.getBoundingClientRect();
      const p = (vh * 0.92 - r.top) / (r.height + vh * 0.3);
      words.forEach((w, i) => w.classList.toggle("lit", p > i / words.length));
    }
    if (roles) {
      const r = roles.getBoundingClientRect();
      const line = vh * 0.6;
      if (r.top < vh && r.bottom > 0) {
        fill.style.transform = `scaleY(${Math.min(1, Math.max(0, (line - r.top) / r.height)).toFixed(4)})`;
        nodes.forEach((n) => n.classList.toggle("on", n.getBoundingClientRect().top < line));
      }
    }
    // A project settles back slightly while the next one slides over it.
    const tops = cards.map((c) => c.parentElement.getBoundingClientRect().top + c.offsetTop);
    cards.forEach((c, i) => {
      if (i === cards.length - 1) return;
      const cover = getComputedStyle(c).position === "sticky" ? Math.min(1, Math.max(0, 1 - (tops[i + 1] - tops[i]) / c.offsetHeight)) : 0;
      c.style.transform = cover ? `scale(${(1 - cover * 0.045).toFixed(4)})` : "";
    });
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();

  // Keyboard: bring a covered project back to the front when a link inside it is focused.
  cards.forEach((c, i) =>
    c.addEventListener("focusin", (e) => {
      if (!e.target.matches(":focus-visible") || getComputedStyle(c).position !== "sticky") return;
      const box = c.parentElement;
      const gap = parseFloat(getComputedStyle(box).rowGap) || 0;
      const before = cards.slice(0, i).reduce((s, k) => s + k.offsetHeight + gap, 0);
      window.scrollTo({ top: window.scrollY + box.getBoundingClientRect().top + before - parseFloat(getComputedStyle(c).top), behavior: "instant" });
    })
  );
}

/* ---------- App screenshots open full size ---------- */
function initShots() {
  const view = document.getElementById("shot-view");
  if (!view?.showModal) return;
  const img = view.querySelector("img");
  document.querySelectorAll(".shot").forEach((b) =>
    b.addEventListener("click", () => {
      img.width = b.dataset.w;
      img.height = b.dataset.h;
      img.alt = b.dataset.alt;
      img.src = b.dataset.shot;
      view.showModal();
    })
  );
  // Anything but the picture closes it; Esc works on its own.
  view.addEventListener("click", (e) => e.target !== img && view.close());
  view.addEventListener("close", () => img.removeAttribute("src"));
}
