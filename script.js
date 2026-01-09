"use strict";

/* Helpers */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* Year */
$("#year").textContent = String(new Date().getFullYear());

/* Theme toggle */
const themeToggle = $("#themeToggle");
const savedTheme = localStorage.getItem("theme");
if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);

function updateThemeIcon() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const icon = themeToggle?.querySelector(".theme__icon");
  if (icon) icon.textContent = current === "light" ? "☀" : "☾";
}
updateThemeIcon();

themeToggle?.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const next = current === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  updateThemeIcon();
});

/* Mobile menu */
const navToggle = $(".nav__toggle");
const navMenu = $("#navMenu");
navToggle?.addEventListener("click", () => {
  const open = navMenu.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(open));
});
navMenu?.addEventListener("click", (e) => {
  const t = e.target;
  if (!(t instanceof HTMLElement)) return;
  if (t.classList.contains("nav__link") && navMenu.classList.contains("is-open")) {
    navMenu.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  }
});

/* Scroll progress */
const bar = $(".progress__bar");
function updateProgress() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  bar.style.width = `${pct}%`;
}
window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

/* Reveal animations (IntersectionObserver) */
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReduced) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  $$(".reveal").forEach((el) => io.observe(el));
} else {
  $$(".reveal").forEach((el) => el.classList.add("is-visible"));
}

/* FAQ accordion */
$$(".qa").forEach((btn) => {
  btn.addEventListener("click", () => {
    const expanded = btn.getAttribute("aria-expanded") === "true";
    $$(".qa").forEach((x) => x.setAttribute("aria-expanded", "false"));
    btn.setAttribute("aria-expanded", expanded ? "false" : "true");
  });
});

/* Active nav highlight */
const sections = $$("main section[id]");
const links = $$(".nav__link");
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute("id");
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`));
    });
  },
  { threshold: 0.55 }
);
sections.forEach((s) => navObserver.observe(s));

/* Counters */
function animateCounter(el, to, durationMs) {
  const start = 0;
  const startTime = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - startTime) / durationMs);
    const value = Math.round(start + (to - start) * (1 - Math.pow(1 - t, 3))); // easeOut
    el.textContent = String(value);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const counters = $$("[data-counter]");
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const to = Number(el.getAttribute("data-counter"));
      animateCounter(el, to, 900);
      counterObserver.unobserve(el);
    });
  },
  { threshold: 0.4 }
);
counters.forEach((c) => counterObserver.observe(c));

/* CTA form (demo) */
const ctaForm = $("#ctaForm");
const ctaNote = $("#ctaNote");

ctaForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  ctaNote.textContent = "Success ✅ (demo). Connect EmailJS/Formspree if you want real capture.";
  ctaForm.reset();
});
