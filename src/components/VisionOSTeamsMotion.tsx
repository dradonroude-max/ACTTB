import React, { useState, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

export interface Player {
  name: string;
  role?: "Capitaine" | "Remplaçant" | "Coach";
  photo?: string;
}

export interface Team {
  id: string;
  label: string;
  division: string;
  subtitle?: string;
  photo?: string;
  photoAlt?: string;
  players: Player[];
}

interface Props {
  teams: Team[];
}

function getInitials(name: string) {
  return name
    .split(/[\s'-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

function TeamCard3D({ team }: { team: Team }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(true);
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

  const captain = team.players.find((p) => p.role === "Capitaine");

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      style={{ perspective: 1100 }}
      className="vtm-card-scene"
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
        className="vtm-card"
      >
        {/* Reflet spéculaire VisionOS */}
        <div
          className="vtm-glare"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.22) 0%, rgba(56, 189, 248, 0.08) 32%, transparent 68%)`,
          }}
          aria-hidden="true"
        />

        {/* Barre supérieure Pro League */}
        <div className="vtm-card-accent" aria-hidden="true" />

        <header className="vtm-card-header" style={{ transform: "translateZ(24px)" }}>
          <div className="vtm-header-left">
            <span className="vtm-division-badge">{team.division}</span>
            <div>
              <h3 className="vtm-team-title">{team.label}</h3>
              <p className="vtm-team-meta">
                {team.players.length} joueurs
                {captain ? ` · Cap. ${captain.name}` : ""}
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            className="vtm-expand-btn"
            onClick={() => setExpanded((v) => !v)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-expanded={expanded}
          >
            {expanded ? "Masquer" : "Effectif"}
          </motion.button>
        </header>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="roster"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{ overflow: "hidden", transform: "translateZ(18px)" }}
            >
              <ul className="vtm-roster">
                {team.players.map((player, idx) => (
                  <motion.li
                    key={player.name}
                    className="vtm-player"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.22 }}
                    whileHover={{ x: 4, backgroundColor: "rgba(56, 189, 248, 0.12)" }}
                  >
                    <div className="vtm-avatar">
                      {player.photo ? (
                        <img
                          src={player.photo}
                          alt={player.name}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <span className="vtm-avatar-initials">
                          {getInitials(player.name)}
                        </span>
                      )}
                    </div>

                    <div className="vtm-player-info">
                      <span className="vtm-player-name">{player.name}</span>
                      {player.role && (
                        <span
                          className={`vtm-role-badge vtm-role-${player.role
                            .toLowerCase()
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")}`}
                        >
                          {player.role}
                        </span>
                      )}
                    </div>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.article>
    </motion.div>
  );
}

export default function VisionOSTeamsMotion({ teams }: Props) {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const filters = [
    { id: "all", label: "Toutes les équipes" },
    ...teams.map((t) => ({ id: t.id, label: `${t.label} · ${t.division}` })),
  ];

  const filteredTeams =
    activeFilter === "all"
      ? teams
      : teams.filter((t) => t.id === activeFilter);

  return (
    <div className="vtm-wrapper">
      {/* Barre de filtres avec pilule glissante layoutId */}
      <div className="vtm-filters" role="tablist" aria-label="Filtrer par équipe">
        {filters.map((f) => {
          const isActive = activeFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFilter(f.id)}
              className={`vtm-filter-btn ${isActive ? "is-active" : ""}`}
            >
              {isActive && (
                <motion.span
                  layoutId="team-filter-pill"
                  className="vtm-filter-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="vtm-filter-label">{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* Grille des cartes 3D */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeFilter}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className={`vtm-grid ${filteredTeams.length === 1 ? "vtm-grid-single" : ""}`}
        >
          {filteredTeams.map((team) => (
            <TeamCard3D key={team.id} team={team} />
          ))}
        </motion.div>
      </AnimatePresence>

      <style>{`
        .vtm-wrapper {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 28px;
        }
        .vtm-filters {
          display: inline-flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
          margin-inline: auto;
          padding: 6px;
          border-radius: 999px;
          background: rgba(10, 24, 52, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }
        .vtm-filter-btn {
          position: relative;
          padding: 9px 18px;
          border: none;
          border-radius: 999px;
          background: transparent;
          color: rgba(226, 232, 240, 0.75);
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: color 180ms ease;
        }
        .vtm-filter-btn:hover,
        .vtm-filter-btn.is-active {
          color: #ffffff;
        }
        .vtm-filter-pill {
          position: absolute;
          inset: 0;
          border-radius: 999px;
          background: linear-gradient(135deg, rgba(56, 189, 248, 0.35), rgba(34, 197, 94, 0.32));
          border: 1px solid rgba(56, 189, 248, 0.55);
          box-shadow: 0 4px 16px rgba(56, 189, 248, 0.22);
          z-index: 0;
        }
        .vtm-filter-label {
          position: relative;
          z-index: 1;
        }
        .vtm-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 26px;
          align-items: start;
        }
        .vtm-grid-single {
          max-width: 620px;
          width: 100%;
          margin-inline: auto;
        }
        .vtm-card {
          position: relative;
          border-radius: 22px;
          padding: 24px;
          background: linear-gradient(155deg, rgba(16, 36, 72, 0.84) 0%, rgba(7, 18, 40, 0.92) 100%);
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.16);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          overflow: hidden;
          will-change: transform;
        }
        .vtm-glare {
          position: absolute;
          inset: 0;
          pointer-events: none;
          transition: opacity 220ms ease;
          z-index: 2;
        }
        .vtm-card-accent {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #38bdf8, #22c55e, #38bdf8);
          opacity: 0.9;
        }
        .vtm-card-header {
          position: relative;
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          margin-bottom: 18px;
        }
        .vtm-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .vtm-division-badge {
          display: grid;
          place-items: center;
          min-width: 50px;
          height: 50px;
          padding-inline: 10px;
          border-radius: 14px;
          background: linear-gradient(135deg, rgba(56, 189, 248, 0.25), rgba(34, 197, 94, 0.22));
          border: 1px solid rgba(56, 189, 248, 0.5);
          color: #e0f2fe;
          font-weight: 800;
          font-size: 1.1rem;
          letter-spacing: 0.04em;
          box-shadow: 0 6px 18px rgba(56, 189, 248, 0.2);
        }
        .vtm-team-title {
          margin: 0;
          color: #f8fafc;
          font-size: 1.35rem;
          font-weight: 700;
          line-height: 1.2;
        }
        .vtm-team-meta {
          margin: 4px 0 0;
          color: rgba(203, 213, 225, 0.78);
          font-size: 0.86rem;
        }
        .vtm-expand-btn {
          padding: 7px 14px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(255, 255, 255, 0.07);
          color: #e2e8f0;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
        }
        .vtm-roster {
          position: relative;
          z-index: 3;
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 10px;
        }
        .vtm-player {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 10px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          transition: border-color 180ms ease;
        }
        .vtm-player:hover {
          border-color: rgba(56, 189, 248, 0.45);
        }
        .vtm-avatar {
          flex: 0 0 42px;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid rgba(56, 189, 248, 0.45);
          background: linear-gradient(135deg, #0f2952, #1e3a6d);
          display: grid;
          place-items: center;
        }
        .vtm-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .vtm-avatar-initials {
          color: #7dd3fc;
          font-weight: 700;
          font-size: 0.88rem;
        }
        .vtm-player-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 3px;
        }
        .vtm-player-name {
          color: #f1f5f9;
          font-weight: 600;
          font-size: 0.92rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .vtm-role-badge {
          align-self: flex-start;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.03em;
          text-transform: uppercase;
        }
        .vtm-role-capitaine {
          background: rgba(250, 204, 21, 0.16);
          color: #fde047;
          border: 1px solid rgba(250, 204, 21, 0.4);
        }
        .vtm-role-coach {
          background: rgba(34, 197, 94, 0.16);
          color: #4ade80;
          border: 1px solid rgba(34, 197, 94, 0.4);
        }
        .vtm-role-remplacant {
          background: rgba(56, 189, 248, 0.16);
          color: #7dd3fc;
          border: 1px solid rgba(56, 189, 248, 0.4);
        }
        /* === ACTT MOBILE CENTERING FIX === */
        .vtm-filters {
          box-sizing: border-box;
          margin-inline: auto;
        }
        @media (max-width: 767px) {
          .vtm-filters {
            display: flex !important;
            flex-direction: column !important;
            align-items: stretch !important;
            justify-content: center !important;
            width: 100% !important;
            max-width: 340px !important;
            margin-inline: auto !important;
            padding: 6px !important;
            gap: 6px !important;
            border-radius: 20px !important;
            background: rgba(10, 24, 52, 0.72) !important;
            border: 1px solid rgba(255, 255, 255, 0.12) !important;
            box-sizing: border-box !important;
          }
          .vtm-filter-btn {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 100% !important;
            padding: 10px 16px !important;
            border-radius: 14px !important;
            text-align: center !important;
            white-space: nowrap !important;
            box-sizing: border-box !important;
          }
          .vtm-filter-pill {
            border-radius: 14px !important;
          }
          .vtm-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 20px;
          }
          .vtm-card {
            box-sizing: border-box;
            width: 100%;
            padding: 18px 16px;
          }
        }
        /* === END ACTT MOBILE CENTERING FIX === */
      `}</style>
    </div>
  );
}