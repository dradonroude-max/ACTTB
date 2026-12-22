import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface CalendarMatch {
  date: string;
  team: string;
  opponent: string;
  opponentCity?: string;
  location: string;
  division: string;
  journee: string;
}

export interface RecentResult {
  date: string;
  dateLabel?: string;
  team: string;
  opponent: string;
  location: string;
  score: string;
  outcome: "victoire" | "defaite" | "nul" | string;
  division: string;
  journee: string;
}

export interface StandingRow {
  pos: number | string;
  team: string;
  played: number | string;
  points: number | string;
}

export interface TeamStanding {
  teamName: string;
  division: string;
  poule: string;
  data: StandingRow[];
}

interface Props {
  standings: TeamStanding[];
  recentResults: RecentResult[];
  calendar: CalendarMatch[];
}

type TabKey = "standings" | "results" | "upcoming";

function formatDateLabel(iso: string) {
  const d = new Date(iso + "T12:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  const days = ["Dim.", "Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam."];
  const months = [
    "janv.", "févr.", "mars", "avr.", "mai", "juin",
    "juil.", "août", "sept.", "oct.", "nov.", "déc.",
  ];
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
}

function AnimatedNumber({ value, duration = 700 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  return <>{display}</>;
}

function AnimatedScore({ score }: { score: string }) {
  const parts = String(score)
    .split("-")
    .map((s) => s.trim());

  if (parts.length === 2 && !Number.isNaN(Number(parts[0])) && !Number.isNaN(Number(parts[1]))) {
    return (
      <span className="vbm-score-digits">
        <AnimatedNumber value={Number(parts[0])} duration={650} />
        <span className="vbm-score-sep">-</span>
        <AnimatedNumber value={Number(parts[1])} duration={650} />
      </span>
    );
  }
  return <span className="vbm-score-digits">{score}</span>;
}

export default function VisionOSBroadcastMotion({
  standings,
  recentResults,
  calendar,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabKey>("standings");

  const tabs: { id: TabKey; label: string }[] = [
    { id: "standings", label: "Classements" },
    { id: "results", label: "Derniers résultats" },
    { id: "upcoming", label: "Prochains matchs" },
  ];

  // Résultats groupés par équipe
  const resultsByTeam = useMemo(() => {
    const groups = new Map<
      string,
      {
        teamName: string;
        division: string;
        items: (RecentResult & {
          leftTeam: string;
          rightTeam: string;
          displayScore: string;
          labelDate: string;
        })[];
      }
    >();

    recentResults.forEach((result) => {
      const isAway = result.location?.toLowerCase().includes("ext");
      let leftTeam = result.team;
      let rightTeam = result.opponent;
      let displayScore = result.score;

      const parts = String(result.score)
        .split("-")
        .map((s) => s.trim());
      if (parts.length === 2) {
        displayScore = `${parts[0]} - ${parts[1]}`;
      }

      if (isAway) {
        leftTeam = result.opponent;
        rightTeam = result.team;
      }

      const key = result.team;
      if (!groups.has(key)) {
        groups.set(key, {
          teamName: result.team,
          division: result.division,
          items: [],
        });
      }
      groups.get(key)!.items.push({
        ...result,
        leftTeam,
        rightTeam,
        displayScore,
        labelDate: result.dateLabel || formatDateLabel(result.date),
      });
    });

    return Array.from(groups.values())
      .sort((a, b) => a.teamName.localeCompare(b.teamName))
      .map((g) => ({ ...g, items: g.items.slice(0, 5) }));
  }, [recentResults]);

  // Prochains matchs groupés par équipe
  const upcomingByTeam = useMemo(() => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;

    const groups = new Map<
      string,
      { teamName: string; division: string; items: CalendarMatch[] }
    >();

    [...calendar]
      .sort((a, b) =>
        a.date !== b.date ? a.date.localeCompare(b.date) : a.team.localeCompare(b.team)
      )
      .filter((m) => m.date >= today)
      .forEach((match) => {
        const key = match.team;
        if (!groups.has(key)) {
          groups.set(key, {
            teamName: match.team,
            division: match.division,
            items: [],
          });
        }
        groups.get(key)!.items.push(match);
      });

    return Array.from(groups.values())
      .sort((a, b) => a.teamName.localeCompare(b.teamName))
      .map((g) => ({ ...g, items: g.items.slice(0, 5) }));
  }, [calendar]);

  return (
    <div className="vbm-hub">
      {/* Barre supérieure Broadcast TV */}
      <div className="vbm-topbar">
        <div className="vbm-live-tag">
          <span className="vbm-live-dot" aria-hidden="true" />
          <span>SAISON EN COURS · FFTT</span>
        </div>

        <div className="vbm-tabs" role="tablist" aria-label="Centre sportif ACTT">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`vbm-tab-btn ${isActive ? "is-active" : ""}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="broadcast-tab-pill"
                    className="vbm-tab-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="vbm-tab-label">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenu animé */}
      <AnimatePresence mode="wait">
        {activeTab === "standings" && (
          <motion.div
            key="standings"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="vbm-two-col-grid"
          >
            {standings.map((team) => {
              const maxPoints = Math.max(
                1,
                ...team.data.map((r) => Number(r.points) || 0)
              );

              return (
                <article key={`${team.teamName}-${team.poule}`} className="vbm-card">
                  <div className="vbm-card-accent" aria-hidden="true" />
                  <header className="vbm-card-header">
                    <div>
                      <span className="vbm-eyebrow">
                        {team.division} · POULE {team.poule}
                      </span>
                      <h3 className="vbm-card-title">{team.teamName}</h3>
                    </div>
                    <span className="vbm-chip">Classement</span>
                  </header>

                  <div className="vbm-table">
                    <div className="vbm-table-head">
                      <span>#</span>
                      <span>Équipe</span>
                      <span className="vbm-num">J</span>
                      <span className="vbm-num">Pts</span>
                    </div>

                    <div className="vbm-table-body">
                      {team.data.map((row, idx) => {
                        const isActt = row.team.toUpperCase().includes("CAMPHIN");
                        const pts = Number(row.points) || 0;
                        const pct = Math.max(8, Math.round((pts / maxPoints) * 100));

                        return (
                          <motion.div
                            key={`${row.pos}-${row.team}`}
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ delay: idx * 0.04, duration: 0.25 }}
                            className={`vbm-row ${isActt ? "is-actt" : ""}`}
                          >
                            <span className={`vbm-pos ${Number(row.pos) <= 2 ? "is-top" : ""}`}>
                              {row.pos}
                            </span>

                            <div className="vbm-team-cell">
                              <span className="vbm-team-name">{row.team}</span>
                              <div className="vbm-bar-track" aria-hidden="true">
                                <motion.div
                                  className={`vbm-bar-fill ${isActt ? "is-actt" : ""}`}
                                  initial={{ width: "0%" }}
                                  whileInView={{ width: `${pct}%` }}
                                  viewport={{ once: true, amount: 0.2 }}
                                  transition={{
                                    duration: 0.75,
                                    delay: 0.1 + idx * 0.05,
                                    ease: [0.22, 1, 0.36, 1],
                                  }}
                                />
                              </div>
                            </div>

                            <span className="vbm-num vbm-played">{row.played}</span>
                            <span className="vbm-num vbm-pts">
                              <AnimatedNumber value={pts} duration={700} />
                            </span>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </article>
              );
            })}
          </motion.div>
        )}

        {activeTab === "results" && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="vbm-two-col-grid"
          >
            {resultsByTeam.map((group) => (
              <section key={group.teamName} className="vbm-card vbm-team-column">
                <div className="vbm-card-accent" aria-hidden="true" />
                <header className="vbm-card-header">
                  <div>
                    <span className="vbm-eyebrow">{group.division}</span>
                    <h3 className="vbm-card-title">{group.teamName}</h3>
                  </div>
                  <span className="vbm-chip">Résultats</span>
                </header>

                <div className="vbm-match-stack">
                  {group.items.map((res, idx) => {
                    const outcomeKey =
                      res.outcome === "victoire"
                        ? "win"
                        : res.outcome === "defaite"
                        ? "loss"
                        : "draw";
                    const outcomeLabel =
                      outcomeKey === "win"
                        ? "VICTOIRE"
                        : outcomeKey === "loss"
                        ? "DÉFAITE"
                        : "NUL";

                    return (
                      <motion.article
                        key={`${res.date}-${res.opponent}-${idx}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.25 }}
                        whileHover={{ y: -2 }}
                        className={`vbm-match-item vbm-outcome-${outcomeKey}`}
                      >
                        <div className="vbm-match-meta">
                          <span className="vbm-match-date">{res.labelDate}</span>
                          <span className={`vbm-badge vbm-badge-${outcomeKey}`}>
                            <span className="vbm-badge-pulse" aria-hidden="true" />
                            {outcomeLabel}
                          </span>
                        </div>

                        <div className="vbm-scoreboard">
                          <span className="vbm-club-name vbm-club-left">{res.leftTeam}</span>
                          <div className="vbm-score-pill">
                            <AnimatedScore score={res.displayScore} />
                          </div>
                          <span className="vbm-club-name vbm-club-right">{res.rightTeam}</span>
                        </div>

                        <div className="vbm-match-footer">
                          <span>{res.journee}</span>
                          <span className="vbm-loc-tag">
                            {res.location === "domicile" ? "Domicile" : "Extérieur"}
                          </span>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </section>
            ))}
          </motion.div>
        )}

        {activeTab === "upcoming" && (
          <motion.div
            key="upcoming"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="vbm-two-col-grid"
          >
            {upcomingByTeam.length > 0 ? (
              upcomingByTeam.map((group) => (
                <section key={group.teamName} className="vbm-card vbm-team-column">
                  <div className="vbm-card-accent" aria-hidden="true" />
                  <header className="vbm-card-header">
                    <div>
                      <span className="vbm-eyebrow">{group.division}</span>
                      <h3 className="vbm-card-title">{group.teamName}</h3>
                    </div>
                    <span className="vbm-chip">À venir</span>
                  </header>

                  <div className="vbm-match-stack">
                    {group.items.map((match, idx) => (
                      <motion.article
                        key={`${match.date}-${match.opponent}-${idx}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.25 }}
                        whileHover={{ y: -2 }}
                        className="vbm-match-item"
                      >
                        <div className="vbm-match-meta">
                          <span className="vbm-match-date">{formatDateLabel(match.date)}</span>
                          {match.location === "domicile" ? (
                            <a href="/contact/" className="vbm-badge vbm-badge-home">
                              Domicile
                            </a>
                          ) : (
                            <span className="vbm-badge vbm-badge-away">
                              À {match.opponentCity ?? "l'extérieur"}
                            </span>
                          )}
                        </div>

                        <div className="vbm-scoreboard">
                          <span className="vbm-club-name vbm-club-left">{match.team}</span>
                          <span className="vbm-vs-pill">VS</span>
                          <span className="vbm-club-name vbm-club-right">{match.opponent}</span>
                        </div>

                        <div className="vbm-match-footer">
                          <span>{match.journee}</span>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <div className="vbm-empty">
                La phase est terminée. Rendez-vous prochainement pour la suite du championnat.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .vbm-hub {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 26px;
        }
        .vbm-topbar {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
        }
        .vbm-live-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 5px 14px;
          border-radius: 999px;
          background: rgba(56, 189, 248, 0.12);
          border: 1px solid rgba(56, 189, 248, 0.32);
          color: #7dd3fc;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.12em;
        }
        .vbm-live-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 10px #22c55e;
          animation: vbmPulse 1.8s infinite;
        }
        @keyframes vbmPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.45); opacity: 0.5; }
        }
        .vbm-tabs {
          display: inline-flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
          padding: 6px;
          border-radius: 999px;
          background: rgba(10, 24, 52, 0.78);
          border: 1px solid rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }
        .vbm-tab-btn {
          position: relative;
          padding: 10px 20px;
          border: none;
          border-radius: 999px;
          background: transparent;
          color: rgba(226, 232, 240, 0.75);
          font-weight: 600;
          font-size: 0.92rem;
          cursor: pointer;
          transition: color 180ms ease;
        }
        .vbm-tab-btn:hover,
        .vbm-tab-btn.is-active {
          color: #ffffff;
        }
        .vbm-tab-pill {
          position: absolute;
          inset: 0;
          border-radius: 999px;
          background: linear-gradient(135deg, rgba(56, 189, 248, 0.35), rgba(34, 197, 94, 0.3));
          border: 1px solid rgba(56, 189, 248, 0.55);
          box-shadow: 0 4px 18px rgba(56, 189, 248, 0.25);
          z-index: 0;
        }
        .vbm-tab-label {
          position: relative;
          z-index: 1;
        }
        .vbm-two-col-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
          gap: 24px;
          align-items: start;
        }
        .vbm-card {
          position: relative;
          border-radius: 22px;
          padding: 22px;
          background: linear-gradient(155deg, rgba(16, 36, 72, 0.84) 0%, rgba(7, 18, 40, 0.94) 100%);
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.38);
          backdrop-filter: blur(18px);
          overflow: hidden;
        }
        .vbm-card-accent {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #38bdf8, #22c55e, #38bdf8);
        }
        .vbm-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }
        .vbm-eyebrow {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #38bdf8;
          text-transform: uppercase;
        }
        .vbm-card-title {
          margin: 4px 0 0;
          color: #f8fafc;
          font-size: 1.25rem;
          font-weight: 700;
        }
        .vbm-chip {
          padding: 5px 12px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #cbd5e1;
          font-size: 0.76rem;
          font-weight: 600;
        }
        .vbm-table-head,
        .vbm-row {
          display: grid;
          grid-template-columns: 34px 1fr 40px 48px;
          align-items: center;
          gap: 10px;
        }
        .vbm-table-head {
          padding: 0 10px 10px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          color: rgba(148, 163, 184, 0.85);
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .vbm-table-body {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 8px;
        }
        .vbm-row {
          padding: 9px 10px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid transparent;
          transition: background 180ms ease;
        }
        .vbm-row.is-actt {
          background: linear-gradient(90deg, rgba(56, 189, 248, 0.18), rgba(34, 197, 94, 0.14));
          border-color: rgba(56, 189, 248, 0.45);
          box-shadow: 0 0 20px rgba(56, 189, 248, 0.12);
        }
        .vbm-pos {
          display: grid;
          place-items: center;
          width: 26px;
          height: 26px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.06);
          color: #cbd5e1;
          font-weight: 700;
          font-size: 0.82rem;
        }
        .vbm-pos.is-top {
          background: rgba(34, 197, 94, 0.2);
          color: #4ade80;
        }
        .vbm-team-cell {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }
        .vbm-team-name {
          color: #f1f5f9;
          font-size: 0.88rem;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .vbm-row.is-actt .vbm-team-name {
          color: #ffffff;
          font-weight: 700;
        }
        .vbm-bar-track {
          height: 5px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          overflow: hidden;
        }
        .vbm-bar-fill {
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, rgba(56, 189, 248, 0.55), rgba(125, 211, 252, 0.85));
        }
        .vbm-bar-fill.is-actt {
          background: linear-gradient(90deg, #38bdf8, #22c55e);
        }
        .vbm-num {
          text-align: right;
        }
        .vbm-played {
          color: rgba(203, 213, 225, 0.75);
          font-size: 0.86rem;
        }
        .vbm-pts {
          color: #f8fafc;
          font-weight: 800;
          font-size: 0.96rem;
        }
        .vbm-match-stack {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .vbm-match-item {
          border-radius: 16px;
          padding: 14px 16px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.09);
          display: flex;
          flex-direction: column;
          gap: 12px;
          transition: border-color 180ms ease, background 180ms ease;
        }
        .vbm-match-item:hover {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(56, 189, 248, 0.32);
        }
        .vbm-outcome-win { border-left: 3px solid #22c55e; }
        .vbm-outcome-loss { border-left: 3px solid #ef4444; }
        .vbm-outcome-draw { border-left: 3px solid #f59e0b; }
        .vbm-match-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }
        .vbm-match-date {
          color: #94a3b8;
          font-size: 0.82rem;
          font-weight: 600;
        }
        .vbm-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.06em;
          text-decoration: none;
        }
        .vbm-badge-pulse {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
          animation: vbmPulse 1.6s infinite;
        }
        .vbm-badge-win {
          background: rgba(34, 197, 94, 0.18);
          color: #4ade80;
          border: 1px solid rgba(34, 197, 94, 0.4);
        }
        .vbm-badge-loss {
          background: rgba(239, 68, 68, 0.18);
          color: #f87171;
          border: 1px solid rgba(239, 68, 68, 0.4);
        }
        .vbm-badge-draw {
          background: rgba(245, 158, 11, 0.18);
          color: #fbbf24;
          border: 1px solid rgba(245, 158, 11, 0.4);
        }
        .vbm-badge-home {
          background: rgba(34, 197, 94, 0.18);
          color: #4ade80;
          border: 1px solid rgba(34, 197, 94, 0.4);
        }
        .vbm-badge-away {
          background: rgba(56, 189, 248, 0.16);
          color: #7dd3fc;
          border: 1px solid rgba(56, 189, 248, 0.35);
        }
        .vbm-scoreboard {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          gap: 10px;
        }
        .vbm-club-name {
          color: #f8fafc;
          font-weight: 700;
          font-size: 0.92rem;
          line-height: 1.25;
        }
        .vbm-club-left { text-align: right; }
        .vbm-club-right { text-align: left; }
        .vbm-score-pill,
        .vbm-vs-pill {
          padding: 6px 12px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #ffffff;
          font-weight: 800;
          font-size: 0.98rem;
          white-space: nowrap;
        }
        .vbm-score-sep {
          margin-inline: 4px;
          color: #38bdf8;
        }
        .vbm-vs-pill {
          font-size: 0.78rem;
          color: #7dd3fc;
          letter-spacing: 0.1em;
        }
        .vbm-match-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 8px;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
          color: #94a3b8;
          font-size: 0.78rem;
        }
        .vbm-loc-tag {
          color: #cbd5e1;
          font-weight: 600;
        }
        .vbm-empty {
          grid-column: 1 / -1;
          text-align: center;
          padding: 36px 20px;
          border-radius: 18px;
          background: rgba(14, 30, 58, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #cbd5e1;
        }
        /* === ACTT MOBILE CENTERING FIX === */
        .vbm-topbar {
          width: 100%;
        }
        .vbm-tabs {
          box-sizing: border-box;
          margin-inline: auto;
        }
        @media (max-width: 767px) {
          .vbm-tabs {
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
          .vbm-tab-btn {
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
          .vbm-tab-pill {
            border-radius: 14px !important;
          }
          .vbm-two-col-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 18px;
          }
          .vbm-card {
            box-sizing: border-box;
            width: 100%;
            padding: 18px 14px;
          }
          .vbm-table-head,
          .vbm-row {
            grid-template-columns: 28px minmax(0, 1fr) 32px 40px;
            gap: 8px;
            padding-inline: 8px;
          }
        }
        /* === END ACTT MOBILE CENTERING FIX === */
      `}</style>
    </div>
  );
}