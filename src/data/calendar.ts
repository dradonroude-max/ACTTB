// =========================================================
// ACTT — CALENDAR & RESULTS DATA
// =========================================================

export interface Match {
  date: string;
  dateLabel: string;
  time: string;
  team: string;
  division: string;
  journee: string;
  opponent: string;
  location: "domicile" | "extérieur";
  opponentCity?: string;
}

export interface Result {
  date: string;
  dateLabel: string;
  team: string;
  division: string;
  journee: string;
  opponent: string;
  score: string;
  outcome: "victoire" | "defaite" | "nul";
  location: "domicile" | "extérieur";
}

// ---------------------------------------------------------
// CALENDRIER (Phase 1 terminée)
// ---------------------------------------------------------
export const calendar: Match[] = [
  // Phase 1 terminée — calendrier Phase 2 à venir
];

// ---------------------------------------------------------
// RÉSULTATS (Phase 1 complète : Journées 1 à 7 — à jour FFTT)
// ---------------------------------------------------------
export const recentResults: Result[] = [
  // --- Journée 7 : 13/12/2026 ---
  {
    date: "2026-12-13",
    dateLabel: "13 déc. 2026",
    team: "Équipe 1",
    division: "D1",
    journee: "J7",
    opponent: "LA MADELEINE US 5",
    score: "11-3",
    outcome: "victoire",
    location: "domicile",
  },
  {
    date: "2026-12-13",
    dateLabel: "13 déc. 2026",
    team: "Équipe 2",
    division: "D3",
    journee: "J7",
    opponent: "VILLEN/ASCQ FOS 19",
    score: "13-1",
    outcome: "victoire",
    location: "domicile",
  },

  // --- Journée 6 : 06/12/2026 ---
  {
    date: "2026-12-06",
    dateLabel: "6 déc. 2026",
    team: "Équipe 1",
    division: "D1",
    journee: "J6",
    opponent: "MARCQ TT 6",
    score: "5-9",
    outcome: "defaite",
    location: "extérieur",
  },
  {
    date: "2026-12-06",
    dateLabel: "6 déc. 2026",
    team: "Équipe 2",
    division: "D3",
    journee: "J6",
    opponent: "MONS TT 8",
    score: "8-6",
    outcome: "victoire",
    location: "extérieur",
  },
  // --- Journée 5 : 22/11/2026 ---
  {
    date: "2026-11-22",
    dateLabel: "22 nov. 2026",
    team: "Équipe 1",
    division: "D1",
    journee: "J5",
    opponent: "SANTES CTT 3",
    score: "5-9",
    outcome: "defaite",
    location: "domicile",
  },
  {
    date: "2026-11-22",
    dateLabel: "22 nov. 2026",
    team: "Équipe 2",
    division: "D3",
    journee: "J5",
    opponent: "ATTICHES ASTT 9",
    score: "13-1",
    outcome: "victoire",
    location: "domicile",
  },

  // --- Journée 4 : 08/11/2026 ---
  {
    date: "2026-11-08",
    dateLabel: "8 nov. 2026",
    team: "Équipe 1",
    division: "D1",
    journee: "J4",
    opponent: "ST ANDRE USTT 6",
    score: "9-5",
    outcome: "defaite",
    location: "extérieur",
  },
  {
    date: "2026-11-08",
    dateLabel: "8 nov. 2026",
    team: "Équipe 2",
    division: "D3",
    journee: "J4",
    opponent: "BAISIEUX TT 15",
    score: "6-8",
    outcome: "victoire",
    location: "extérieur",
  },

  // --- Journée 3 : 18/10/2026 ---
  {
    date: "2026-10-18",
    dateLabel: "18 oct. 2026",
    team: "Équipe 1",
    division: "D1",
    journee: "J3",
    opponent: "ANNOEULLIN TT 5",
    score: "1-13",
    outcome: "defaite",
    location: "domicile",
  },
  {
    date: "2026-10-18",
    dateLabel: "18 oct. 2026",
    team: "Équipe 2",
    division: "D3",
    journee: "J3",
    opponent: "CAP EN PEV TT 16",
    score: "13-1",
    outcome: "victoire",
    location: "domicile",
  },

  // --- Journée 2 : 04/10/2026 ---
  {
    date: "2026-10-04",
    dateLabel: "4 oct. 2026",
    team: "Équipe 1",
    division: "D1",
    journee: "J2",
    opponent: "TEMPLEMARS-VENDEVILLE 3",
    score: "9-5",
    outcome: "defaite",
    location: "extérieur",
  },
  {
    date: "2026-10-04",
    dateLabel: "4 oct. 2026",
    team: "Équipe 2",
    division: "D3",
    journee: "J2",
    opponent: "LILL METR TT 16",
    score: "6-8",
    outcome: "victoire",
    location: "extérieur",
  },

  // --- Journée 1 : 20/09/2026 ---
  {
    date: "2026-09-20",
    dateLabel: "20 sept. 2026",
    team: "Équipe 1",
    division: "D1",
    journee: "J1",
    opponent: "LOSC TT 4",
    score: "7-7",
    outcome: "nul",
    location: "domicile",
  },
  {
    date: "2026-09-20",
    dateLabel: "20 sept. 2026",
    team: "Équipe 2",
    division: "D3",
    journee: "J1",
    opponent: "GONDECOURT AL 4",
    score: "11-3",
    outcome: "victoire",
    location: "domicile",
  },
];