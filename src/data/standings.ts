// =========================================================
// ACTT — STANDINGS DATA (Fin Phase 1 — 7 journées)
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

export const standings: TeamStanding[] = [
  {
    teamName: "Équipe 2",
    division: "D3",
    poule: "B",
    data: [
      { pos: 1, team: "A CAMPHIN TT 2", played: 7, points: 21 },
      { pos: 2, team: "LILL METR TT 16", played: 7, points: 19 },
      { pos: 3, team: "MONS TT 8", played: 7, points: 17 },
      { pos: 4, team: "ATTICHES ASTT 9", played: 7, points: 15 },
      { pos: 5, team: "BAISIEUX TT 15", played: 7, points: 12 },
      { pos: 6, team: "CAP EN PEV TT 16", played: 7, points: 10 },
      { pos: 7, team: "VILLEN/ASCQ FOS 19", played: 7, points: 9 },
      { pos: 8, team: "GONDECOURT AL 4", played: 7, points: 9 },
    ],
  },
  {
    teamName: "Équipe 1",
    division: "D1",
    poule: "W",
    data: [
      { pos: 1, team: "ANNOEULLIN TT 5", played: 7, points: 19 },
      { pos: 2, team: "SANTES CTT 3", played: 7, points: 19 },
      { pos: 3, team: "TEMPLEMARS-VENDEVILLE 3", played: 7, points: 15 },
      { pos: 4, team: "LOSC TT 4", played: 7, points: 14 },
      { pos: 5, team: "MARCQ TT 6", played: 7, points: 13 },
      { pos: 6, team: "ST ANDRE USTT 6", played: 7, points: 11 },
      { pos: 7, team: "LA MADELEINE US 5", played: 7, points: 11 },
      { pos: 8, team: "A CAMPHIN TT 1", played: 7, points: 10 },
    ],
  },
];