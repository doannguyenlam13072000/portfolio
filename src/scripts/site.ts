import { initTimeline } from "./timeline";

function initAtmosphere(reduced: boolean) {
  const root = document.documentElement;
  const hero = document.querySelector<HTMLElement>(".hero");
  const hint = document.querySelector<HTMLElement>(".scroll-hint-wrap");
  const visuals = [...document.querySelectorAll<HTMLElement>("[data-parallax]")];
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const desktopQuery = window.matchMedia("(min-width: 980px)");
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  if (!reduced && fine) {
    hero?.addEventListener("pointermove", (event) => {
      if (!desktopQuery.matches || !hero) return;
      const rect = hero.getBoundingClientRect();
      targetX = (event.clientX - rect.left) / rect.width - 0.5;
      targetY = (event.clientY - rect.top) / rect.height - 0.5;
    });
    hero?.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
    });

    document.querySelectorAll<HTMLElement>(".btn").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        if (!desktopQuery.matches) return;
        const rect = button.getBoundingClientRect();
        const x = event.clientX - (rect.left + rect.width / 2);
        const y = event.clientY - (rect.top + rect.height / 2);
        button.style.transform = `translate3d(${(x * 0.16).toFixed(1)}px, ${(y * 0.28).toFixed(1)}px, 0)`;
      });
      button.addEventListener("pointerleave", () => {
        button.style.transform = "";
      });
    });
  }

  return () => {
    if (reduced) return;
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    root.style.setProperty("--mx", currentX.toFixed(4));
    root.style.setProperty("--my", currentY.toFixed(4));
    root.style.setProperty("--sy", String(Math.min(window.scrollY, 720)));
    if (hint) {
      const fade = Math.max(0, 1 - window.scrollY / 240);
      hint.style.opacity = fade.toFixed(3);
      hint.style.pointerEvents = fade < 0.05 ? "none" : "";
    }
    if (!desktopQuery.matches) return;
    for (const visual of visuals) {
      const rect = visual.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) continue;
      const delta = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      const shift = Math.max(-1, Math.min(1, delta)) * -14;
      visual.style.setProperty("--shift", shift.toFixed(2));
    }
  };
}

function initSite() {
  const header = document.querySelector<HTMLElement>("[data-header]");
  const toggle = document.querySelector<HTMLButtonElement>("[data-nav-toggle]");
  const mobileNav = document.querySelector<HTMLElement>("#mobile-nav");
  const main = document.querySelector("main");
  const footer = document.querySelector("footer");
  const sections = [...document.querySelectorAll<HTMLElement>("[data-section]")];
  const navLinks = [...document.querySelectorAll<HTMLAnchorElement>("[data-nav]")];

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderAtmosphere = initAtmosphere(reduced);
  initTimeline(reduced);

  function setHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  function setNav() {
    if (!sections.length) return;
    const marker = window.scrollY + (header?.offsetHeight ?? 68) + 24;
    let current = sections[0]?.dataset.section ?? "";
    for (const section of sections) {
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= marker) current = section.dataset.section ?? current;
    }
    for (const link of navLinks) {
      const on = link.getAttribute("href") === `#${current}`;
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }

  function openMenu() {
    if (!header || !toggle || !mobileNav) return;
    header.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    document.body.classList.add("menu-open");
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");
    mobileNav.querySelector<HTMLElement>("a")?.focus();
  }

  function closeMenu(restoreFocus: boolean) {
    if (!header || !toggle) return;
    const wasOpen = header.classList.contains("is-open");
    header.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
    main?.removeAttribute("inert");
    footer?.removeAttribute("inert");
    if (wasOpen && restoreFocus) toggle.focus();
  }

  toggle?.addEventListener("click", () => {
    if (header?.classList.contains("is-open")) closeMenu(true);
    else openMenu();
  });

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (!header?.classList.contains("is-open") || !toggle || !mobileNav) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key !== "Tab") return;
    const items = [toggle, ...mobileNav.querySelectorAll<HTMLElement>("a")];
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });

  const reveals = [...document.querySelectorAll<HTMLElement>(".reveal")];
  if (reveals.length && !reduced && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    reveals.forEach((node) => observer.observe(node));
  } else {
    reveals.forEach((node) => node.classList.add("is-in"));
  }

  let frame = 0;
  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      setHeader();
      setNav();
      renderAtmosphere();
      frame = 0;
    });
  };

  setHeader();
  setNav();
  renderAtmosphere();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 980px)").matches) closeMenu(false);
    onScroll();
  });
  window.addEventListener("hashchange", setNav);
}

initSite();
