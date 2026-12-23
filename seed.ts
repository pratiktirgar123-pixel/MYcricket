import {
  CompletedMatch,
  CricketState,
  Player,
  PlayerRole,
  StandingsRow,
  Team,
} from '../types/cricket';

export const STORAGE_KEY = 'mycricket_v3_state';
export const THEME_KEY = 'mycricket_theme';
export const MIN_AUCTION_RESERVE = 5000;
export const AUCTION_SLOTS_PER_TEAM = 9;
export const BASE_SQUAD_MEMBERS = 3; // Captain, Icon, Sponsor/Retained slot

export const ROLES: PlayerRole[] = [
  'Batsman',
  'Bowler',
  'All-Rounder',
  'Wicket-Keeper',
];

const SEED_PLAYER_NAMES = [
  'Aarav Patel', 'Rohan Sharma', 'Vikram Jadeja', 'Karan Mehta', 'Dev Desai', 'Harsh Solanki', 'Yash Rathod', 'Nikhil Parmar',
  'Siddharth Gohil', 'Manan Shah', 'Pratik Trivedi', 'Dhruv Joshi', 'Kunal Chauhan', 'Ritesh Makwana', 'Meet Pandya', 'Jayesh Vaghela',
  'Parth Barot', 'Chirag Thakor', 'Bhavesh Modi', 'Akash Nair', 'Tushar Verma', 'Sagar Kulkarni', 'Omkar Deshmukh', 'Ankit Yadav',
  'Deepak Tiwari', 'Rahul Dubey', 'Mohit Mishra', 'Sandeep Gill', 'Arjun Kapoor', 'Varun Malhotra', 'Rishabh Rana', 'Kabir Bedi',
  'Naman Agarwal', 'Gaurav Gupta', 'Tarun Bansal', 'Vivek Choudhary', 'Piyush Jain', 'Sumit Rawat', 'Hemant Negi', 'Ajay Bisht',
  'Kishan Rawal', 'Dinesh Ahir', 'Mahesh Rabari', 'Hitesh Darji', 'Jigar Soni', 'Kamlesh Prajapati', 'Chetan Panchal', 'Viral Kapadia',
  'Nirav Amin', 'Fenil Bhatt', 'Urvesh Dave', 'Ronak Oza', 'Darshan Kothari', 'Mihir Parikh', 'Ketan Chokshi', 'Tejas Mehta',
  'Bhargav Patel', 'Smit Shah', 'Hardik Desai', 'Rajan Solanki', 'Vinit Rathod', 'Mayur Parmar', 'Anirudh Gohil', 'Shubham Joshi',
  'Pranav Chauhan', 'Aditya Makwana', 'Yuvraj Pandya', 'Kartik Vaghela', 'Devansh Barot', 'Samir Thakor', 'Raghav Modi', 'Aryan Nair',
];

export function seedPlayers(): Player[] {
  return SEED_PLAYER_NAMES.map((name, i) => ({
    id: `P${i + 1}`,
    name: name.trim(),
    role: ROLES[i % ROLES.length],
    basePrice: 5000 + (i % 4) * 2500,
    soldPrice: 0,
    teamId: null,
    status: 'PENDING',
    runs: (i * 17) % 240,
    wickets: (i * 3) % 14,
  }));
}

export function defaultState(): CricketState {
  const teams: Team[] = [
    {
      id: 'T1',
      name: 'Idar Royals',
      sponsor: "PD's Creative",
      captain: 'Aarav Patel',
      icon: 'Vikram Jadeja',
      purse: 100000,
      photo: '',
    },
    {
      id: 'T2',
      name: 'Sabarmati Strikers',
      sponsor: 'Gujarat Gold',
      captain: 'Rohan Sharma',
      icon: 'Karan Mehta',
      purse: 100000,
      photo: '',
    },
    {
      id: 'T3',
      name: 'Aravalli Lions',
      sponsor: 'Sahkari Agro',
      captain: 'Dev Desai',
      icon: 'Harsh Solanki',
      purse: 100000,
      photo: '',
    },
    {
      id: 'T4',
      name: 'Kankaria Knights',
      sponsor: 'Riverfront Motors',
      captain: 'Yash Rathod',
      icon: 'Nikhil Parmar',
      purse: 100000,
      photo: '',
    },
  ];

  const players = seedPlayers();

  return {
    teams,
    players,
    auctionIndex: 0,
    currentBid: players[0]?.basePrice ?? 5000,
    currentBidderId: null,
    auctionHistory: [],
    fixtures: [],
    completedMatches: [],
    scoring: {
      batTeamId: 'T1',
      bowlTeamId: 'T2',
      oversLimit: 10,
      target: null,
      runs: 0,
      wickets: 0,
      balls: 0,
      timeline: [],
      commentary: [],
      history: [],
    },
  };
}

export function loadState(): CricketState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<CricketState>;
    const fallback = defaultState();
    if (!parsed || !Array.isArray(parsed.teams) || !Array.isArray(parsed.players)) {
      return fallback;
    }

    const scoringRaw = parsed.scoring;
    const normalizedHistory = Array.isArray(scoringRaw?.history)
      ? scoringRaw.history
          .map((item) => {
            if (typeof item === 'string') {
              try {
                return JSON.parse(item);
              } catch {
                return null;
              }
            }
            return item;
          })
          .filter(Boolean)
      : [];

    return {
      teams: parsed.teams.length > 0 ? parsed.teams : fallback.teams,
      players: parsed.players.length > 0 ? parsed.players : fallback.players,
      auctionIndex: typeof parsed.auctionIndex === 'number' ? parsed.auctionIndex : 0,
      currentBid: typeof parsed.currentBid === 'number' ? parsed.currentBid : 5000,
      currentBidderId: parsed.currentBidderId ?? null,
      auctionHistory: Array.isArray(parsed.auctionHistory) ? parsed.auctionHistory : [],
      fixtures: Array.isArray(parsed.fixtures)
        ? parsed.fixtures.map((f, idx) => ({
            id: f.id || `FX${idx + 1}`,
            a: f.a,
            b: f.b,
            stage: f.stage || 'League',
          }))
        : [],
      completedMatches: Array.isArray(parsed.completedMatches)
        ? parsed.completedMatches.map((m, idx) => ({
            id: m.id || `M${idx + 1}`,
            batTeam: m.batTeam,
            bowlTeam: m.bowlTeam,
            runs: Number(m.runs) || 0,
            wickets: Number(m.wickets) || 0,
            overs: m.overs || '0.0',
            balls: Number(m.balls) || 0,
            target: m.target ?? null,
            timestamp: m.timestamp || Date.now(),
          }))
        : [],
      scoring: {
        batTeamId: scoringRaw?.batTeamId || parsed.teams[0]?.id || 'T1',
        bowlTeamId:
          scoringRaw?.bowlTeamId || parsed.teams[1]?.id || parsed.teams[0]?.id || 'T2',
        oversLimit: Number(scoringRaw?.oversLimit) || 10,
        target: scoringRaw?.target ?? null,
        runs: Number(scoringRaw?.runs) || 0,
        wickets: Number(scoringRaw?.wickets) || 0,
        balls: Number(scoringRaw?.balls) || 0,
        timeline: Array.isArray(scoringRaw?.timeline) ? scoringRaw.timeline : [],
        commentary: Array.isArray(scoringRaw?.commentary) ? scoringRaw.commentary : [],
        history: normalizedHistory,
      },
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state: CricketState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatOvers(balls: number): string {
  const safeBalls = Math.max(0, Math.floor(balls));
  return `${Math.floor(safeBalls / 6)}.${safeBalls % 6}`;
}

export function teamSpent(players: Player[], teamId: string): number {
  return players
    .filter((p) => p.teamId === teamId)
    .reduce((sum, p) => sum + (p.soldPrice || 0), 0);
}

export function teamRemaining(players: Player[], team: Team): number {
  return team.purse - teamSpent(players, team.id);
}

export function teamAuctionCount(players: Player[], teamId: string): number {
  return players.filter((p) => p.teamId === teamId).length;
}

export function maxBidForTeam(players: Player[], team: Team): number {
  const rem = teamRemaining(players, team);
  const slotsLeft = Math.max(0, AUCTION_SLOTS_PER_TEAM - teamAuctionCount(players, team.id));
  if (slotsLeft === 0) return 0;
  const minReserve = (slotsLeft - 1) * MIN_AUCTION_RESERVE;
  return Math.max(0, rem - minReserve);
}

export function computeStandings(
  teams: Team[],
  completedMatches: CompletedMatch[]
): StandingsRow[] {
  const rows: StandingsRow[] = teams.map((t) => ({
    teamId: t.id,
    name: t.name,
    p: 0,
    w: 0,
    l: 0,
    pts: 0,
    rf: 0,
    ra: 0,
    nrr: '0.00',
  }));

  const byName = new Map<string, StandingsRow>();
  rows.forEach((r) => byName.set(r.name, r));

  completedMatches.forEach((m) => {
    const bat = byName.get(m.batTeam);
    const bowl = byName.get(m.bowlTeam);
    if (!bat || !bowl) return;
    bat.p += 1;
    bowl.p += 1;
    bat.rf += m.runs;
    bowl.ra += m.runs;
    if (m.target && m.runs >= m.target) {
      bat.w += 1;
      bat.pts += 2;
      bowl.l += 1;
    } else {
      bowl.w += 1;
      bowl.pts += 2;
      bat.l += 1;
    }
  });

  rows.forEach((r) => {
    r.nrr = r.p ? ((r.rf - r.ra) / (r.p * 10)).toFixed(2) : '0.00';
  });

  rows.sort((a, b) => b.pts - a.pts || b.rf - b.ra - (a.rf - a.ra));
  return rows;
}
