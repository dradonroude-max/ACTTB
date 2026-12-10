// =========================================================
// ACTT — STANDINGS DATA (Tour n°6 — 06/12/2026)
// =========================================================

export interface StandingRow {
  pos: number;
  team: string;
  played: number;
  points: number;
}

export interface TeamStanding {
  teamName: string;
  division: string;
  poule: string;
  data: StandingRow[];
}

export interface MatchResult {
  teamName: string;
  round: string;
  date: string;
  poule: string;
  home: string;
  homeScore: number;
  away: string;
  awayScore: number;
}

export const standingsUpdatedAt = "06/12/2026";

export const lastResults: MatchResult[] = [
  {
    teamName: "Équipe 2",
    round: "Tour n°6",
    date: "06/12/2026",
    poule: "Poule 10 — A (B)",
    home: "MONS TT 8",
    homeScore: 6,
    away: "A CAMPHIN TT 2",
    awayScore: 8,
  },
  {
    teamName: "Équipe 1",
    round: "Tour n°6",
    date: "06/12/2026",
    poule: "Poule 8 — A (W)",
    home: "MARCQ TT 6",
    homeScore: 9,
    away: "A CAMPHIN TT 1",
    awayScore: 5,
  },
];

export const standings: TeamStanding[] = [
  {
    teamName: "Équipe 2",
    division: "D3",
    poule: "B",
    data: [
      { pos: 1, team: "A CAMPHIN TT 2", played: 6, points: 18 },
      { pos: 2, team: "LILL METR TT 16 - REC SAM 17h", played: 6, points: 16 },
      { pos: 3, team: "MONS TT 8", played: 6, points: 16 },
      { pos: 4, team: "ATTICHES ASTT 9", played: 6, points: 12 },
      { pos: 5, team: "BAISIEUX TT 15 - REC SAM 17H", played: 6, points: 9 },
      { pos: 6, team: "CAP EN PEV TT 16", played: 6, points: 9 },
      { pos: 7, team: "VILLEN/ASCQ FOS 19", played: 6, points: 8 },
      { pos: 8, team: "GONDECOURT AL 4", played: 6, points: 8 },
    ],
  },
  {
    teamName: "Équipe 1",
    division: "D1",
    poule: "W",
    data: [
      { pos: 1, team: "SANTES CTT 3", played: 6, points: 18 },
      { pos: 2, team: "ANNOEULLIN TT 5", played: 6, points: 16 },
      { pos: 3, team: "MARCQ TT 6", played: 6, points: 12 },
      { pos: 4, team: "TEMPLEMARS-VENDEVILLE 3", played: 6, points: 12 },
      { pos: 5, team: "LOSC TT 4", played: 6, points: 11 },
      { pos: 6, team: "ST ANDRE USTT 6", played: 6, points: 10 },
      { pos: 7, team: "LA MADELEINE US 5", played: 6, points: 10 },
      { pos: 8, team: "A CAMPHIN TT 1", played: 6, points: 7 },
    ],
  },
];