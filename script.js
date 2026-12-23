/* ==========================================================================
   Asif Ahmed — Portfolio 2026 (Paper / Ink / Red)
   • EN/DE language switch (data-en / data-de, compact copies via data-*-m)
   • Cover headline word reveal, stat count-up, scroll reveals
   • Endless ticker tracks (segments cloned in JS), timeline rail, reading bar
   • Reduced-motion aware; no dependencies
   ========================================================================== */

document.documentElement.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function readLang() {
  try { return localStorage.getItem("lang") === "de" ? "de" : "en"; } catch { return "en"; }
}
function saveLang(lang) {
  try { localStorage.setItem("lang", lang); } catch { /* storage unavailable */ }
}

/* --------------------------------------------------------------------------
   Mobile menu
   -------------------------------------------------------------------------- */
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function closeMenu() {
  if (!navLinks || !menuToggle) return;
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("click", (e) => {
    if (!navLinks.classList.contains("open")) return;
    if (e.target === menuToggle || menuToggle.contains(e.target)) return;
    if (navLinks.contains(e.target)) return;
    closeMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navLinks.classList.contains("open")) closeMenu();
  });
  const desktopMQ = window.matchMedia("(min-width: 1001px)");
  const closeOnDesktop = (e) => { if (e.matches) closeMenu(); };
  if (typeof desktopMQ.addEventListener === "function") desktopMQ.addEventListener("change", closeOnDesktop);
  else if (typeof desktopMQ.addListener === "function") desktopMQ.addListener(closeOnDesktop);
}

/* --------------------------------------------------------------------------
   Language switch
   -------------------------------------------------------------------------- */
const META = {
  en: {
    title: "Asif Ahmed — Product Information Management (PIM) & E-Commerce",
    desc: "Asif Ahmed — product data management, PIM systems and e-commerce. German work experience at ZF Group (Hanover) and PBH PAC & CON (Neuss). Based in Mönchengladbach, willing to relocate anywhere in Germany. Available immediately.",
  },
  de: {
    title: "Asif Ahmed — Produktdatenmanagement (PIM) & E-Commerce",
    desc: "Asif Ahmed — Produktdatenmanagement, PIM-Systeme und E-Commerce. Berufserfahrung in Deutschland bei ZF Group (Hannover) und PBH PAC & CON (Neuss). Standort Mönchengladbach, deutschlandweit umzugsbereit. Sofort verfügbar.",
  },
};

let currentLang = readLang();
const compactMQ = window.matchMedia("(max-width: 640px)");
let isCompact = compactMQ.matches;

/* Picks the compact copy variant when the viewport is a phone.
   Elements opt in with data-en-m / data-de-m. */
function copyFor(el, lang) {
  const compactKey = "data-" + lang + "-m";
  if (isCompact && el.hasAttribute(compactKey)) return el.getAttribute(compactKey);
  return el.getAttribute("data-" + lang);
}

/* Copy only — safe to re-run on resize (no headline rebuild, no flash) */
function applyCopy(lang) {
  document.querySelectorAll("[data-en][data-de]").forEach((el) => {
    el.innerHTML = copyFor(el, lang);
  });
}

function setLang(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  saveLang(lang);

  applyCopy(lang);

  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    const active = btn.dataset.langBtn === lang;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  document.title = META[lang].title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", META[lang].desc);

  formatStats();
  buildHeadline();
}

document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setLang(btn.dataset.langBtn);
    closeMenu();
  });
});

/* --------------------------------------------------------------------------
   Cover headline word reveal (works for any language / length)
   -------------------------------------------------------------------------- */
const heroHeading = document.querySelector(".hero h1");

function wrapWords(node) {
  [...node.childNodes].forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) {
          frag.appendChild(document.createTextNode(part));
          return;
        }
        const outer = document.createElement("span");
        outer.className = "w";
        const inner = document.createElement("span");
        inner.className = "wi";
        inner.textContent = part;
        outer.appendChild(inner);
        frag.appendChild(outer);
      });
      child.replaceWith(frag);
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      wrapWords(child);
    }
  });
}

let revealTimer;
function buildHeadline() {
  if (!heroHeading) return;
  heroHeading.classList.remove("in");
  heroHeading.querySelectorAll(".w, .wi").forEach((el) => el.replaceWith(...el.childNodes));
  heroHeading.normalize();

  wrapWords(heroHeading);
  heroHeading.querySelectorAll(".wi").forEach((w, i) => w.style.setProperty("--i", i));
  clearTimeout(revealTimer);
  revealTimer = setTimeout(() => heroHeading.classList.add("in"), 140);
}

/* --------------------------------------------------------------------------
   Stat count-up
   -------------------------------------------------------------------------- */
const statNumbers = document.querySelectorAll(".stat-item b[data-count]");

function formatNumber(n, lang) {
  return n.toLocaleString(lang === "de" ? "de-DE" : "en-US");
}

function formatStats() {
  statNumbers.forEach((el) => {
    const target = Number(el.dataset.count);
    el.textContent = formatNumber(target, currentLang) + (el.dataset.suffix || "");
  });
}

function countUp(el) {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  if (reduceMotion) {
    el.textContent = formatNumber(target, currentLang) + suffix;
    return;
  }
  const duration = 1200;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = formatNumber(Math.round(target * eased), currentLang) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const statObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);
statNumbers.forEach((el) => statObserver.observe(el));

/* --------------------------------------------------------------------------
   Scroll reveals
   -------------------------------------------------------------------------- */
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

/* --------------------------------------------------------------------------
   Ticker tracks: clone the segments once so the -50% loop is seamless
   -------------------------------------------------------------------------- */
document.querySelectorAll(".ticker-track").forEach((track) => {
  [...track.children].forEach((seg) => {
    const clone = seg.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    track.appendChild(clone);
  });
});

/* --------------------------------------------------------------------------
   Scroll-linked: reading bar, soft cut-out drift, timeline rail
   -------------------------------------------------------------------------- */
const heroStickerImg = document.querySelector(".hero-sticker img");
const casualStickerImg = document.querySelector(".casual-sticker img");
const timelineEl = document.querySelector(".timeline");
const progressEl = document.getElementById("scrollProgress");
let scrollQueued = false;

function onScroll() {
  if (progressEl) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    progressEl.style.transform = `scaleX(${p})`;
  }

  if (reduceMotion) return;

  if (heroStickerImg) {
    const rect = heroStickerImg.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      const progress = Math.min(Math.max(rect.top / window.innerHeight, 0), 1);
      heroStickerImg.style.transform = `translateY(${(progress * -9).toFixed(1)}px)`;
    }
  }

  if (casualStickerImg) {
    const rect = casualStickerImg.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      const progress = Math.min(Math.max((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0), 1);
      casualStickerImg.style.transform = `translateY(${((progress - 0.5) * 10).toFixed(1)}px)`;
    }
  }

  if (timelineEl) {
    const rect = timelineEl.getBoundingClientRect();
    const total = rect.height;
    const visible = Math.min(Math.max(window.innerHeight * 0.72 - rect.top, 0), total);
    timelineEl.style.setProperty("--tl", (visible / total).toFixed(3));
  }
}

window.addEventListener(
  "scroll",
  () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      onScroll();
      scrollQueued = false;
    });
  },
  { passive: true }
);

/* --------------------------------------------------------------------------
   Responsiveness: swap compact copy and re-measure on breakpoint changes
   -------------------------------------------------------------------------- */
const handleBreakpoint = (e) => {
  if (e.matches === isCompact) return;
  isCompact = e.matches;
  applyCopy(currentLang);
  requestAnimationFrame(onScroll);
};

if (typeof compactMQ.addEventListener === "function") {
  compactMQ.addEventListener("change", handleBreakpoint);
} else if (typeof compactMQ.addListener === "function") {
  compactMQ.addListener(handleBreakpoint);
}

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(onScroll, 120);
});

/* --------------------------------------------------------------------------
   Init
   -------------------------------------------------------------------------- */
setLang(currentLang);
onScroll();
