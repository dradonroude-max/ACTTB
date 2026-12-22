export interface FfttMatchResult {
  round: number;
  date: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  status: "played" | "upcoming";
  outcome?: "win" | "draw" | "loss";
}

export interface FfttTeamPool {
  id: string;
  teamName: string;
  poolName: string;
  matches: FfttMatchResult[];
}

export const FFTT_RESULTS_2026: FfttTeamPool[] = [
  {
    id: "actt-1-poule-8",
    teamName: "A CAMPHIN TT 1",
    poolName: "Poule 8",
    matches: [
      {
        round: 1,
        date: "2026-09-20",
        homeTeam: "A CAMPHIN TT 1",
        awayTeam: "LOSC TT 4",
        homeScore: 7,
        awayScore: 7,
        status: "played",
        outcome: "draw",
      },
      {
        round: 2,
        date: "2026-10-04",
        homeTeam: "TEMPLEMARS-VENDEVILLE 3",
        awayTeam: "A CAMPHIN TT 1",
        homeScore: 9,
        awayScore: 5,
        status: "played",
        outcome: "loss",
      },
      {
        round: 3,
        date: "2026-10-18",
        homeTeam: "A CAMPHIN TT 1",
        awayTeam: "ANNOEULLIN TT 5",
        homeScore: 1,
        awayScore: 13,
        status: "played",
        outcome: "loss",
      },
      {
        round: 4,
        date: "2026-11-08",
        homeTeam: "ST ANDRE USTT 6",
        awayTeam: "A CAMPHIN TT 1",
        homeScore: 9,
        awayScore: 5,
        status: "played",
        outcome: "loss",
      },
      {
        round: 5,
        date: "2026-11-22",
        homeTeam: "A CAMPHIN TT 1",
        awayTeam: "SANTES CTT 3",
        homeScore: 5,
        awayScore: 9,
        status: "played",
        outcome: "loss",
      },
      {
        round: 6,
        date: "2026-12-06",
        homeTeam: "MARCQ TT 6",
        awayTeam: "A CAMPHIN TT 1",
        homeScore: 9,
        awayScore: 5,
        status: "played",
        outcome: "loss",
      },
      {
        round: 7,
        date: "2026-12-13",
        homeTeam: "A CAMPHIN TT 1",
        awayTeam: "LA MADELEINE US 5",
        homeScore: 11,
        awayScore: 3,
        status: "played",
        outcome: "win",
      },
    ],
  },
  {
    id: "actt-2-poule-10",
    teamName: "A CAMPHIN TT 2",
    poolName: "Poule 10",
    matches: [
      {
        round: 1,
        date: "2026-09-20",
        homeTeam: "A CAMPHIN TT 2",
        awayTeam: "GONDECOURT AL 4",
        homeScore: 11,
        awayScore: 3,
        status: "played",
        outcome: "win",
      },
      {
        round: 2,
        date: "2026-10-04",
        homeTeam: "LILL METR TT 16 - REC SAM 17h",
        awayTeam: "A CAMPHIN TT 2",
        homeScore: 6,
        awayScore: 8,
        status: "played",
        outcome: "win",
      },
      {
        round: 3,
        date: "2026-10-18",
        homeTeam: "A CAMPHIN TT 2",
        awayTeam: "CAP EN PEV TT 16",
        homeScore: 13,
        awayScore: 1,
        status: "played",
        outcome: "win",
      },
      {
        round: 4,
        date: "2026-11-08",
        homeTeam: "BAISIEUX TT 15 - REC SAM 17H",
        awayTeam: "A CAMPHIN TT 2",
        homeScore: 6,
        awayScore: 8,
        status: "played",
        outcome: "win",
      },
      {
        round: 5,
        date: "2026-11-22",
        homeTeam: "A CAMPHIN TT 2",
        awayTeam: "ATTICHES ASTT 9",
        homeScore: 13,
        awayScore: 1,
        status: "played",
        outcome: "win",
      },
      {
        round: 6,
        date: "2026-12-06",
        homeTeam: "MONS TT 8",
        awayTeam: "A CAMPHIN TT 2",
        homeScore: 6,
        awayScore: 8,
        status: "played",
        outcome: "win",
      },
      {
        round: 7,
        date: "2026-12-13",
        homeTeam: "A CAMPHIN TT 2",
        awayTeam: "VILLEN/ASCQ FOS 19",
        homeScore: 13,
        awayScore: 1,
        status: "played",
        outcome: "win",
      },
    ],
  },
];