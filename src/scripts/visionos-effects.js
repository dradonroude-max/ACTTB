import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

let cleanupFns = [];
const registerCleanup = (fn) => cleanupFns.push(fn);

const cleanup = () => {
  cleanupFns.forEach((fn) => { try { fn(); } catch (_) {} });
  cleanupFns = [];
  ScrollTrigger.getAll().forEach((t) => t.kill());
  document.querySelectorAll(".scroll-progress-bar, .vision-ambient-glow, .vision-hero-snow, .vision-christmas-garland").forEach((el) => el.remove());
};

const init = () => {
  cleanup();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const ac = new AbortController();
  registerCleanup(() => ac.abort());
  document.documentElement.classList.add("js");
  try { initializeChristmas(finePointer, ac.signal); } catch (e) { console.warn('[ACTT] Snow init error:', e); }

  try {
    initializeReveal(reducedMotion);
    initializeProgressBar(reducedMotion);
    initializeNavbarScroll(ac.signal);

    if (!reducedMotion) {
      if (finePointer) initializeSmoothScroll();
      initializeSectionHeaders();
      initializeStaggerGrids();
      initializeCounters();
      initializeHeroBurst();
      initializeClubPhotoParallax();
      initializeSpatialFocus();
      
    }

    if (!reducedMotion && finePointer) {
      initializeSpotlight();
      initializeTilt3D();
      initializeMagneticButtons();
      initializeHeroParallax();
      initializeAmbientGlow(ac.signal);
    }
ScrollTrigger.refresh();
    document.documentElement.classList.add("js-ready");
  } catch (error) {
    console.warn("[ACTT] Effects initialization failed.", error);
    document.documentElement.classList.add("js-ready");
  }
};

function initializeSmoothScroll() {
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  registerCleanup(() => { gsap.ticker.remove(raf); lenis.destroy(); });

  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) setTimeout(() => lenis.scrollTo(target, { offset: 20 }), 100);
  }
}

function initializeReveal(reducedMotion) {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;
  if (reducedMotion || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  elements.forEach((el) => observer.observe(el));
  registerCleanup(() => observer.disconnect());
}

function initializeProgressBar(reducedMotion) {
  const bar = document.createElement("div");
  bar.className = "scroll-progress-bar";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  if (reducedMotion) { bar.style.transform = "scaleX(0)"; return; }
  gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: true } });
}

function initializeNavbarScroll(signal) {
  const navbar = document.querySelector("header, .vision-navbar, .visionos-navbar");
  if (!navbar) return;
  const update = () => navbar.classList.toggle("vision-navbar-scrolled", window.scrollY > 60);
  update();
  window.addEventListener("scroll", update, { passive: true, signal });
}

function initializeSectionHeaders() {
  gsap.utils.toArray(".vision-section-header").forEach((header) => {
    const eyebrow = header.querySelector(".vision-section-eyebrow");
    const title = header.querySelector(".vision-section-title");
    const description = header.querySelector(".vision-section-description");
    const tl = gsap.timeline({ scrollTrigger: { trigger: header, start: "top 85%", toggleActions: "play none none none" } });
    if (eyebrow) tl.from(eyebrow, { y: 16, autoAlpha: 0, duration: 0.5, ease: "power2.out" });
    if (title) tl.from(title, { y: 26, autoAlpha: 0, duration: 0.7, ease: "power3.out" }, "-=0.30");
    if (description) tl.from(description, { y: 18, autoAlpha: 0, duration: 0.6, ease: "power2.out" }, "-=0.40");
  });
}

function initializeStaggerGrids() {
  const items = gsap.utils.toArray(".vision-grid-3 > *, .equipes-grid > *, .calendrier-card, .standings-card, .vision-partner-item, .vision-pricing-item, .inscription-step");
  if (!items.length) return;
  gsap.set(items, { y: 28, autoAlpha: 0 });
  ScrollTrigger.batch(items, {
    start: "top 88%",
    once: true,
    onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.08, ease: "power3.out", overwrite: true, clearProps: "transform" }),
  });
}

function initializeCounters() {
  gsap.utils.toArray(".vision-pricing-price").forEach((el) => {
    const match = (el.textContent || "").trim().match(/^([^\d]*)(\d+)(.*)$/);
    if (!match) return;
    const [, prefix, num, suffix] = match;
    const counter = { value: 0 };
    ScrollTrigger.create({
      trigger: el, start: "top 85%", once: true,
      onEnter: () => gsap.to(counter, { value: parseInt(num, 10), duration: 1.3, ease: "power2.out", onUpdate: () => { el.textContent = prefix + Math.round(counter.value) + suffix; } }),
    });
  });
}

function initializeSpotlight() {
  document.querySelectorAll(".vision-pricing-card, .vision-partner-card, .calendrier-card, .team-card, .visionos-card").forEach((card) => {
    let frameId = null;
    card.addEventListener("pointermove", (event) => {
      if (frameId) return;
      frameId = requestAnimationFrame(() => {
        frameId = null;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        gsap.to(card, { "--spotlight-x": ((event.clientX - rect.left) / rect.width) * 100, "--spotlight-y": ((event.clientY - rect.top) / rect.height) * 100, duration: 0.5, ease: "power2.out", overwrite: "auto" });
      });
    });
    card.addEventListener("pointerleave", () => {
      if (frameId) { cancelAnimationFrame(frameId); frameId = null; }
      gsap.to(card, { "--spotlight-x": 50, "--spotlight-y": 50, duration: 0.6, ease: "power2.out", overwrite: "auto" });
    });
  });
}

function initializeTilt3D() {
  [{ selector: ".visionos-hero-visual", maxTilt: 12 }, { selector: ".vision-pricing-card, .team-card, .visionos-card", maxTilt: 8 }].forEach(({ selector, maxTilt }) => {
    document.querySelectorAll(selector).forEach((el) => {
      gsap.set(el, { transformPerspective: 900, transformStyle: "preserve-3d" });
      const rotX = gsap.quickTo(el, "rotationX", { duration: 0.45, ease: "power2.out" });
      const rotY = gsap.quickTo(el, "rotationY", { duration: 0.45, ease: "power2.out" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        rotX(-((e.clientY - r.top) / r.height - 0.5) * maxTilt * 2);
        rotY(((e.clientX - r.left) / r.width - 0.5) * maxTilt * 2);
      });
      el.addEventListener("pointerleave", () => { rotX(0); rotY(0); });
    });
  });
}

function initializeMagneticButtons() {
  document.querySelectorAll(".actt-hero-button-primary, .actt-hero-button-secondary, .inscription-download-button, .vision-navbar-cta-link").forEach((btn) => {
    const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3.out" });
    const yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3.out" });
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      if (!r.width || !r.height) return;
      xTo(((e.clientX - r.left) / r.width - 0.5) * 18);
      yTo(((e.clientY - r.top) / r.height - 0.5) * 18);
    });
    btn.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
  });
}

function initializeHeroParallax() {
  const visual = document.querySelector(".visionos-hero-visual");
  const hero = document.querySelector(".visionos-hero");
  if (!visual || !hero) return;
  gsap.to(visual, { yPercent: 18, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  const content = document.querySelector(".visionos-hero-content");
  if (content) gsap.to(content, { yPercent: 8, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
}

function initializeClubPhotoParallax() {
  const figure = document.querySelector(".club-photo");
  const img = figure?.querySelector("img");
  if (!figure || !img) return;
  figure.style.overflow = "hidden";
  figure.style.borderRadius = "12px";
  gsap.fromTo(img, { scale: 1.18, yPercent: -10 }, { scale: 1.18, yPercent: 10, ease: "none", scrollTrigger: { trigger: figure, start: "top bottom", end: "bottom top", scrub: true } });
}

function initializeHeroBurst() {
  const container = document.querySelector(".actt-hero-burst");
  const hero = document.querySelector(".visionos-hero");
  const visual = document.querySelector(".visionos-hero-visual");
  if (!container || !hero) return;
  let played = false, isBursting = false;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || played) return;
      played = true; observer.disconnect(); playBurst(0.5);
    });
  }, { threshold: 0.3 });
  observer.observe(hero);
  registerCleanup(() => observer.disconnect());
  if (visual) {
    visual.style.cursor = "pointer";
    visual.addEventListener("click", () => { if (!isBursting) playBurst(0); });
  }
  function playBurst(initialDelay = 0.5) {
    isBursting = true;
    const balls = [];
    for (let i = 0; i < 18; i++) {
      const ball = document.createElement("span");
      Object.assign(ball.style, { position: "absolute", top: "0", left: "0", display: "block", borderRadius: "50%", background: "radial-gradient(circle at 32% 28%, #ffffff 0%, #ffffff 42%, #dde3e8 100%)", boxShadow: "0 2px 6px rgba(0,0,0,0.22), 0 0 10px rgba(255,255,255,0.40)", opacity: "0", pointerEvents: "none" });
      container.appendChild(ball);
      balls.push(ball);
    }
    const tl = gsap.timeline({ onComplete: () => { balls.forEach((b) => b.remove()); isBursting = false; } });
    if (initialDelay > 0) tl.to({}, { duration: initialDelay });
    balls.forEach((ball, index) => {
      const angle = (index / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const dist = 150 + Math.random() * 280, size = 10 + Math.random() * 14, dur = 1.2 + Math.random() * 0.8;
      const dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist;
      ball.style.width = `${size}px`; ball.style.height = `${size}px`; ball.style.margin = `-${size / 2}px 0 0 -${size / 2}px`;
      tl.fromTo(ball, { x: 0, y: 0, scale: 0.3, opacity: 0 }, { x: dx, y: dy, scale: 1, opacity: 1, duration: dur * 0.3, ease: "power2.out" }, "<");
      tl.to(ball, { x: dx * 1.15, y: dy * 1.15, opacity: 0, scale: 0.6, duration: dur * 0.7, ease: "power1.out" }, ">");
    });
  }
}

function initializeAmbientGlow(signal) {
  const glow = document.createElement("div");
  glow.className = "vision-ambient-glow";
  glow.setAttribute("aria-hidden", "true");
  document.body.appendChild(glow);
  const xTo = gsap.quickTo(glow, "x", { duration: 0.8, ease: "power3.out" });
  const yTo = gsap.quickTo(glow, "y", { duration: 0.8, ease: "power3.out" });
  window.addEventListener("pointermove", (e) => { glow.classList.add("is-active"); xTo(e.clientX); yTo(e.clientY); }, { passive: true, signal });
  document.addEventListener("pointerleave", () => glow.classList.remove("is-active"), { signal });
}

function initializeSpatialFocus() {
  gsap.utils.toArray(".visionos-panel, .hommage-card, .essayer-card, .inscription-card").forEach((panel) => {
    gsap.fromTo(panel, { scale: 0.96, filter: "blur(6px)", autoAlpha: 0.6 }, { scale: 1, filter: "blur(0px)", autoAlpha: 1, duration: 0.85, ease: "power3.out", clearProps: "filter,transform", scrollTrigger: { trigger: panel, start: "top 86%", once: true } });
  });
}

function isChristmasSeason() {
  const FORCE_CHRISTMAS = true;
  if (FORCE_CHRISTMAS) return true;
  const now = new Date();
  return now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 5);
}

function initializeChristmas(finePointer, signal) {
  if (!isChristmasSeason()) return;

  const hero = document.querySelector(".visionos-hero");
  if (hero) {
    hero.classList.add("is-christmas");
    const garland = document.createElement("div");
    garland.className = "vision-christmas-garland";
    garland.setAttribute("aria-hidden", "true");
    const count = finePointer ? 22 : 12;
    const palette = ["#fde68a", "#ffffff", "#67e8f9", "#fbbf24", "#a7f3d0"];
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("span");
      bulb.className = "vision-christmas-bulb";
      bulb.style.setProperty("--drop", `${(10 + Math.abs(Math.sin((i / (count - 1)) * Math.PI * 3)) * 18).toFixed(1)}px`);
      bulb.style.setProperty("--bulb-color", palette[i % palette.length]);
      bulb.style.setProperty("--twinkle-dur", `${(2.2 + Math.random() * 2.4).toFixed(2)}s`);
      bulb.style.setProperty("--twinkle-delay", `${(Math.random() * 2.5).toFixed(2)}s`);
      garland.appendChild(bulb);
    }
    hero.prepend(garland);
  }

  const canvas = document.createElement("canvas");
  canvas.className = "vision-hero-snow";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "display:block!important;position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;pointer-events:none!important;z-index:9990!important;opacity:0.85!important;visibility:visible!important;";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let width = 0, height = 0, rafId = 0;
  const mouse = { x: -9999, y: -9999 };
  const flakes = [];
  const resize = () => { width = canvas.width = document.documentElement.clientWidth; height = canvas.height = window.innerHeight; };
  resize();
  window.addEventListener("resize", resize, { passive: true, signal });

  if (finePointer) {
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true, signal });
    document.addEventListener("pointerleave", () => { mouse.x = -9999; mouse.y = -9999; }, { signal });
  }

  for (let i = 0; i < (finePointer ? 90 : 45); i++) {
    const d = Math.random();
    flakes.push({ x: Math.random() * width, y: Math.random() * height, r: 1.2 + d * 3, speedY: 0.45 + d * 1.15, swayAmp: 0.3 + d * 0.7, swayPhase: Math.random() * Math.PI * 2, swaySpeed: 0.01 + Math.random() * 0.02, alpha: 0.25 + d * 0.6 });
  }

  const render = () => {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      f.swayPhase += f.swaySpeed;
      f.y += f.speedY;
      f.x += Math.sin(f.swayPhase) * f.swayAmp;
      if (finePointer) {
        const dx = f.x - mouse.x, dy = f.y - mouse.y, dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 0) { const force = (110 - dist) / 110; f.x += (dx / dist) * force * 2.2; f.y += (dy / dist) * force * 0.8; }
      }
      if (f.y > height + 10) { f.y = -10; f.x = Math.random() * width; }
      if (f.x > width + 10) f.x = -10;
      if (f.x < -10) f.x = width + 10;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`; ctx.fill();
    }
    rafId = requestAnimationFrame(render);
  };
  render();
  registerCleanup(() => { cancelAnimationFrame(rafId); canvas.remove(); });
}

document.addEventListener("astro:before-swap", cleanup);
document.addEventListener("astro:page-load", init);
