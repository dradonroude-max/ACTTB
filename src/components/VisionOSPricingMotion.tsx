import React, { useState, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

export interface PricingTier {
  label: string;
  audience: string;
  price: string;
  schedule: string;
  note?: string;
}

interface Props {
  pricing: PricingTier[];
}

type BillingMode = "season" | "monthly";

function parsePriceNumber(priceStr: string): number {
  const match = priceStr.replace(",", ".").match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

function formatEuro(val: number): string {
  return Number.isInteger(val)
    ? `${val} €`
    : `${val.toFixed(2).replace(".", ",")} €`;
}

function PricingCard3D({
  tier,
  mode,
  featured,
  index,
}: {
  tier: PricingTier;
  mode: BillingMode;
  featured: boolean;
  index: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 240,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 240,
    damping: 22,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);
    setGlare({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  const basePrice = parsePriceNumber(tier.price);
  const displayedPrice =
    mode === "season" ? tier.price : formatEuro(basePrice / 10);
  const displayedPeriod =
    mode === "season" ? "par saison" : "par mois (sur 10 mois)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 24,
        delay: index * 0.08,
      }}
      style={{ perspective: 1100 }}
      className="vpm-scene"
    >
      <motion.article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={`vpm-card ${featured ? "is-featured" : ""}`}
      >
        {/* Reflet spéculaire VisionOS */}
        <div
          className="vpm-glare"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.22) 0%, rgba(56, 189, 248, 0.1) 34%, transparent 68%)`,
          }}
          aria-hidden="true"
        />

        <div className="vpm-card-accent" aria-hidden="true" />

        <div className="vpm-card-top" style={{ transform: "translateZ(22px)" }}>
          <div>
            <span className="vpm-label">{tier.label}</span>
            <p className="vpm-audience">{tier.audience}</p>
          </div>
          {featured && <span className="vpm-featured-badge">Populaire</span>}
        </div>

        {/* Prix avec morphing fluide */}
        <div className="vpm-price-box" style={{ transform: "translateZ(28px)" }}>
          <AnimatePresence mode="wait">
            <motion.p
              key={`${tier.label}-${mode}`}
              initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="vpm-price"
            >
              {displayedPrice}
            </motion.p>
          </AnimatePresence>
          <p className="vpm-period">{displayedPeriod}</p>
        </div>

        <ul className="vpm-perks" style={{ transform: "translateZ(18px)" }}>
          <li>
            <span className="vpm-check" aria-hidden="true">✓</span>
            <span>{tier.schedule}</span>
          </li>
          <li>
            <span className="vpm-check" aria-hidden="true">✓</span>
            <span>Séances d’essai gratuites incluses</span>
          </li>
          <li>
            <span className="vpm-check" aria-hidden="true">✓</span>
            <span>Accès libre aux tables et prêt de raquette</span>
          </li>
        </ul>

        {tier.note && (
          <p className="vpm-note" style={{ transform: "translateZ(16px)" }}>
            {tier.note}
          </p>
        )}

        <motion.a
          href="/contact/"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          style={{ transform: "translateZ(24px)" }}
          className={`vpm-cta ${featured ? "is-featured" : ""}`}
        >
          Venir essayer gratuitement
        </motion.a>
      </motion.article>
    </motion.div>
  );
}

export default function VisionOSPricingMotion({ pricing }: Props) {
  const [mode, setMode] = useState<BillingMode>("season");

  const modes: { id: BillingMode; label: string }[] = [
    { id: "season", label: "Tarif saison" },
    { id: "monthly", label: "Soit par mois" },
  ];

  return (
    <div className="vpm-wrapper">
      {/* Switch animé layoutId */}
      <div className="vpm-switch" role="tablist" aria-label="Affichage du tarif">
        {modes.map((m) => {
          const isActive = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setMode(m.id)}
              className={`vpm-switch-btn ${isActive ? "is-active" : ""}`}
            >
              {isActive && (
                <motion.span
                  layoutId="pricing-mode-pill"
                  className="vpm-switch-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="vpm-switch-label">{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Grille des cartes 3D */}
      <div className="vpm-grid">
        {pricing.map((tier, idx) => (
          <PricingCard3D
            key={tier.label}
            tier={tier}
            mode={mode}
            featured={idx === 1 || tier.label.toLowerCase().includes("adulte")}
            index={idx}
          />
        ))}
      </div>

      <style>{`
        .vpm-wrapper {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 32px;
        }
        .vpm-switch {
          display: inline-flex;
          gap: 6px;
          padding: 6px;
          border-radius: 999px;
          background: rgba(10, 24, 52, 0.78);
          border: 1px solid rgba(255, 255, 255, 0.14);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }
        .vpm-switch-btn {
          position: relative;
          padding: 10px 22px;
          border: none;
          border-radius: 999px;
          background: transparent;
          color: rgba(226, 232, 240, 0.75);
          font-weight: 600;
          font-size: 0.92rem;
          cursor: pointer;
          transition: color 180ms ease;
        }
        .vpm-switch-btn:hover,
        .vpm-switch-btn.is-active {
          color: #ffffff;
        }
        .vpm-switch-pill {
          position: absolute;
          inset: 0;
          border-radius: 999px;
          background: linear-gradient(135deg, rgba(56, 189, 248, 0.35), rgba(34, 197, 94, 0.32));
          border: 1px solid rgba(56, 189, 248, 0.55);
          box-shadow: 0 4px 18px rgba(56, 189, 248, 0.25);
          z-index: 0;
        }
        .vpm-switch-label {
          position: relative;
          z-index: 1;
        }
        .vpm-grid {
          width: 100%;
          max-width: 820px;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 28px;
          align-items: stretch;
        }
        .vpm-scene {
          display: flex;
        }
        .vpm-card {
          position: relative;
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding: 28px 26px;
          border-radius: 24px;
          background: linear-gradient(155deg, rgba(16, 36, 72, 0.84) 0%, rgba(7, 18, 40, 0.94) 100%);
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.14);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          overflow: hidden;
          text-align: left;
          will-change: transform;
        }
        .vpm-card.is-featured {
          border-color: rgba(56, 189, 248, 0.55);
          box-shadow: 0 24px 60px rgba(56, 189, 248, 0.18), 0 16px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.22);
        }
        .vpm-glare {
          position: absolute;
          inset: 0;
          pointer-events: none;
          transition: opacity 220ms ease;
          z-index: 2;
        }
        .vpm-card-accent {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #38bdf8, #22c55e, #38bdf8);
          opacity: 0.7;
        }
        .vpm-card.is-featured .vpm-card-accent {
          height: 4px;
          opacity: 1;
        }
        .vpm-card-top {
          position: relative;
          z-index: 3;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }
        .vpm-label {
          display: block;
          color: #f8fafc;
          font-size: 1.45rem;
          font-weight: 800;
          line-height: 1.2;
        }
        .vpm-audience {
          margin: 4px 0 0;
          color: #94a3b8;
          font-size: 0.9rem;
        }
        .vpm-featured-badge {
          padding: 5px 12px;
          border-radius: 999px;
          background: linear-gradient(135deg, rgba(56, 189, 248, 0.25), rgba(34, 197, 94, 0.25));
          border: 1px solid rgba(56, 189, 248, 0.55);
          color: #7dd3fc;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .vpm-price-box {
          position: relative;
          z-index: 3;
          padding: 16px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .vpm-price {
          margin: 0;
          font-size: 2.8rem;
          font-weight: 800;
          line-height: 1.1;
          background: linear-gradient(135deg, #ffffff 20%, #7dd3fc 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .vpm-period {
          margin: 6px 0 0;
          color: #94a3b8;
          font-size: 0.88rem;
          font-weight: 500;
        }
        .vpm-perks {
          position: relative;
          z-index: 3;
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
        }
        .vpm-perks li {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #e2e8f0;
          font-size: 0.92rem;
          line-height: 1.35;
        }
        .vpm-check {
          flex: 0 0 22px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: rgba(34, 197, 94, 0.18);
          color: #4ade80;
          display: grid;
          place-items: center;
          font-size: 0.78rem;
          font-weight: 800;
        }
        .vpm-note {
          position: relative;
          z-index: 3;
          margin: 0;
          color: #94a3b8;
          font-size: 0.82rem;
          font-style: italic;
        }
        .vpm-cta {
          position: relative;
          z-index: 3;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          padding: 13px 20px;
          border-radius: 14px;
          text-decoration: none;
          font-weight: 700;
          font-size: 0.94rem;
          color: #f8fafc;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.18);
          transition: background 180ms ease, border-color 180ms ease;
        }
        .vpm-cta:hover {
          background: rgba(255, 255, 255, 0.14);
          border-color: rgba(56, 189, 248, 0.5);
        }
        .vpm-cta.is-featured {
          background: linear-gradient(135deg, #22c55e, #16a34a);
          border-color: rgba(74, 222, 128, 0.6);
          color: #04130a;
          box-shadow: 0 10px 26px rgba(34, 197, 94, 0.3);
        }
        .vpm-cta.is-featured:hover {
          background: linear-gradient(135deg, #4ade80, #22c55e);
        }
      `}</style>
    </div>
  );
}