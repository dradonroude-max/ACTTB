import React, { useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";

export interface NavLinkItem {
  label: string;
  href: string;
}

interface VisionOSNavbarMotionProps {
  links: NavLinkItem[];
  currentPath: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export default function VisionOSNavbarMotion({
  links,
  currentPath,
  ctaLabel = "Venir essayer",
  ctaHref = "/contact",
}: VisionOSNavbarMotionProps) {
  const prefersReduced = useReducedMotion();
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // 2. Barre flottante dynamique + progression de lecture au scroll
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 24;
    if (next !== isScrolled) setIsScrolled(next);
  });

  // 3. Bouton CTA magnétique
  const ctaX = useMotionValue(0);
  const ctaY = useMotionValue(0);
  const smoothCtaX = useSpring(ctaX, { stiffness: 260, damping: 18, mass: 0.5 });
  const smoothCtaY = useSpring(ctaY, { stiffness: 260, damping: 18, mass: 0.5 });

  const handleCtaMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
    ctaX.set(dx);
    ctaY.set(dy);
  };

  const handleCtaLeave = () => {
    ctaX.set(0);
    ctaY.set(0);
  };

  const isActiveLink = (href: string) => {
    const normCurrent = currentPath.replace(/\/+$/, "") || "/";
    const normHref = href.replace(/\/+$/, "") || "/";
    return normCurrent === normHref;
  };

  return (
    <header className={`vnm-header ${isScrolled ? "is-scrolled" : ""}`}>
      <motion.div
        className="vnm-shell"
        layout={!prefersReduced}
        transition={{ type: "spring", stiffness: 280, damping: 30 }}
      >
        {/* Brand ACTT */}
        <a href="/" className="vnm-brand" aria-label="ACTT Accueil">
          <span className="vnm-brand-text">ACTT</span>
          <span className="vnm-brand-bar" aria-hidden="true" />
        </a>

        {/* 1. Navigation Desktop avec pilule liquide layoutId */}
        <nav
          className="vnm-nav"
          aria-label="Navigation principale"
          onMouseLeave={() => setHoveredHref(null)}
        >
          {links.map((link) => {
            const active = isActiveLink(link.href);
            const showPill =
              hoveredHref === link.href || (hoveredHref === null && active);

            return (
              <a
                key={link.href}
                href={link.href}
                className={`vnm-link ${active ? "is-active" : ""}`}
                onMouseEnter={() => setHoveredHref(link.href)}
                onFocus={() => setHoveredHref(link.href)}
                onBlur={() => setHoveredHref(null)}
              >
                {showPill && (
                  <motion.span
                    layoutId="vision-nav-pill"
                    className="vnm-pill"
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 32 }
                    }
                  />
                )}
                <span className="vnm-link-label">{link.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Actions droite : CTA magnétique + bouton burger mobile */}
        <div className="vnm-actions">
          <motion.a
            href={ctaHref}
            className="vnm-cta"
            style={prefersReduced ? undefined : { x: smoothCtaX, y: smoothCtaY }}
            onMouseMove={handleCtaMove}
            onMouseLeave={handleCtaLeave}
            whileHover={prefersReduced ? undefined : { scale: 1.04 }}
            whileTap={prefersReduced ? undefined : { scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
          >
            <span className="vnm-cta-label">{ctaLabel}</span>
            <span className="vnm-cta-sheen" aria-hidden="true" />
          </motion.a>

          <button
            type="button"
            className={`vnm-burger ${mobileOpen ? "is-open" : ""}`}
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        {/* 2. Barre de progression de lecture ultrafine */}
        {!prefersReduced && (
          <motion.div
            className="vnm-progress"
            style={{ scaleX }}
            aria-hidden="true"
          />
        )}
      </motion.div>

      {/* 4. Menu mobile Verre Spatial (AnimatePresence + stagger) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="vnm-mobile-panel"
            initial={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 0, y: -14, scale: 0.97, filter: "blur(8px)" }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -10, scale: 0.97, filter: "blur(6px)" }
            }
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
          >
            <nav className="vnm-mobile-nav" aria-label="Navigation mobile">
              {links.map((link, idx) => {
                const active = isActiveLink(link.href);
                return (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    className={`vnm-mobile-link ${active ? "is-active" : ""}`}
                    onClick={() => setMobileOpen(false)}
                    initial={prefersReduced ? false : { opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: prefersReduced ? 0 : idx * 0.04,
                      duration: 0.22,
                    }}
                  >
                    {link.label}
                  </motion.a>
                );
              })}

              <motion.a
                href={ctaHref}
                className="vnm-mobile-cta"
                onClick={() => setMobileOpen(false)}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: prefersReduced ? 0 : links.length * 0.04,
                  duration: 0.22,
                }}
              >
                {ctaLabel}
              </motion.a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .vnm-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 90;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 14px 20px 0;
          pointer-events: none;
          transition: padding 0.3s ease;
        }

        .vnm-header.is-scrolled {
          padding-top: 10px;
        }

        .vnm-shell {
          pointer-events: auto;
          position: relative;
          width: 100%;
          max-width: 1200px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          padding: 10px 18px;
          border-radius: 9999px;
          background: rgba(8, 20, 44, 0.58);
          border: 1px solid rgba(148, 163, 184, 0.22);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          box-shadow:
            0 12px 32px rgba(2, 8, 23, 0.35),
            inset 0 1px 0 rgba(255, 255, 255, 0.14);
          overflow: hidden;
          transition:
            max-width 0.35s ease,
            background-color 0.35s ease,
            border-color 0.35s ease,
            box-shadow 0.35s ease;
        }

        .vnm-header.is-scrolled .vnm-shell {
          max-width: 1040px;
          background: rgba(6, 16, 36, 0.82);
          border-color: rgba(56, 189, 248, 0.35);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          box-shadow:
            0 18px 42px rgba(2, 8, 23, 0.58),
            0 0 24px rgba(56, 189, 248, 0.14),
            inset 0 1px 0 rgba(255, 255, 255, 0.18);
        }

        .vnm-brand {
          display: inline-flex;
          flex-direction: column;
          text-decoration: none;
          padding: 2px 6px;
        }

        .vnm-brand-text {
          font-size: 1.45rem;
          font-weight: 900;
          font-style: italic;
          letter-spacing: 0.04em;
          color: #f8fafc;
          line-height: 1;
        }

        .vnm-brand-bar {
          margin-top: 3px;
          height: 3px;
          width: 100%;
          border-radius: 9999px;
          background: linear-gradient(90deg, #38bdf8 0%, #22c55e 55%, #ef4444 100%);
        }

        .vnm-nav {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .vnm-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 8px 14px;
          border-radius: 9999px;
          text-decoration: none;
          color: #cbd5e1;
          font-size: 0.92rem;
          font-weight: 500;
          transition: color 0.2s ease;
        }

        .vnm-link:hover,
        .vnm-link.is-active {
          color: #ffffff;
        }

        .vnm-link-label {
          position: relative;
          z-index: 1;
        }

        .vnm-pill {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          background: linear-gradient(
            135deg,
            rgba(56, 189, 248, 0.24) 0%,
            rgba(34, 197, 94, 0.18) 100%
          );
          border: 1px solid rgba(255, 255, 255, 0.22);
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.28);
          z-index: 0;
        }

        .vnm-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .vnm-cta {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 9px 18px;
          border-radius: 9999px;
          background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
          color: #04130a;
          font-size: 0.9rem;
          font-weight: 700;
          text-decoration: none;
          overflow: hidden;
          box-shadow:
            0 8px 20px rgba(34, 197, 94, 0.3),
            inset 0 1px 1px rgba(255, 255, 255, 0.45);
        }

        .vnm-cta-label {
          position: relative;
          z-index: 1;
        }

        .vnm-cta-sheen {
          position: absolute;
          top: -40%;
          left: -120%;
          width: 60%;
          height: 180%;
          background: linear-gradient(
            115deg,
            transparent 0%,
            rgba(255, 255, 255, 0.55) 50%,
            transparent 100%
          );
          transform: skewX(-24deg);
          transition: left 0.55s ease;
          pointer-events: none;
        }

        .vnm-cta:hover .vnm-cta-sheen {
          left: 145%;
        }

        .vnm-progress {
          position: absolute;
          left: 18px;
          right: 18px;
          bottom: 0;
          height: 2px;
          transform-origin: 0% 50%;
          background: linear-gradient(90deg, #38bdf8 0%, #22c55e 100%);
          border-radius: 9999px;
          opacity: 0.9;
          pointer-events: none;
        }

        .vnm-burger {
          display: none;
          flex-direction: column;
          justify-content: center;
          gap: 5px;
          width: 40px;
          height: 40px;
          padding: 8px;
          border-radius: 9999px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          background: rgba(15, 30, 60, 0.65);
          cursor: pointer;
        }

        .vnm-burger span {
          display: block;
          height: 2px;
          width: 100%;
          background: #f8fafc;
          border-radius: 9999px;
          transition: transform 0.25s ease, opacity 0.2s ease;
        }

        .vnm-burger.is-open span:nth-child(1) {
          transform: translateY(7px) rotate(45deg);
        }
        .vnm-burger.is-open span:nth-child(2) {
          opacity: 0;
        }
        .vnm-burger.is-open span:nth-child(3) {
          transform: translateY(-7px) rotate(-45deg);
        }

        .vnm-mobile-panel {
          pointer-events: auto;
          width: calc(100% - 8px);
          max-width: 460px;
          margin-top: 10px;
          padding: 14px;
          border-radius: 24px;
          background: rgba(8, 20, 44, 0.88);
          border: 1px solid rgba(56, 189, 248, 0.3);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          box-shadow: 0 24px 54px rgba(2, 8, 23, 0.65);
        }

        .vnm-mobile-nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .vnm-mobile-link {
          padding: 11px 14px;
          border-radius: 14px;
          color: #e2e8f0;
          text-decoration: none;
          font-weight: 500;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid transparent;
        }

        .vnm-mobile-link.is-active {
          color: #ffffff;
          background: rgba(56, 189, 248, 0.16);
          border-color: rgba(56, 189, 248, 0.35);
        }

        .vnm-mobile-cta {
          margin-top: 6px;
          padding: 12px 16px;
          border-radius: 14px;
          text-align: center;
          font-weight: 700;
          text-decoration: none;
          color: #04130a;
          background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
        }

        @media (max-width: 900px) {
          .vnm-nav,
          .vnm-cta {
            display: none;
          }
          .vnm-burger {
            display: flex;
          }
        }
      `}</style>
    </header>
  );
}