export type TabId =
  | 'home'
  | 'tournaments'
  | 'auction'
  | 'scoring'
  | 'scorecard'
  | 'players'
  | 'teams';

export type PlayerRole = 'Batsman' | 'Bowler' | 'All-Rounder' | 'Wicket-Keeper';

export type PlayerStatus = 'PENDING' | 'SOLD' | 'UNSOLD';

export interface Player {
  id: string;
  name: string;
  role: PlayerRole;
  basePrice: number;
  soldPrice: number;
  teamId: string | null;
  status: PlayerStatus;
  runs: number;
  wickets: number;
}

export interface Team {
  id: string;
  name: string;
  sponsor: string;
  captain: string;
  icon: string;
  purse: number;
  photo: string;
}

export interface Fixture {
  id: string;
  a: string;
  b: string;
  stage: string;
}

export interface CompletedMatch {
  id: string;
  batTeam: string;
  bowlTeam: string;
  runs: number;
  wickets: number;
  overs: string;
  balls: number;
  target: number | null;
  timestamp: number;
}

export interface ScoringSnapshot {
  batTeamId: string;
  bowlTeamId: string;
  oversLimit: number;
  target: number | null;
  runs: number;
  wickets: number;
  balls: number;
  timeline: string[];
  commentary: string[];
}

export interface ScoringState extends ScoringSnapshot {
  history: ScoringSnapshot[];
}

export interface AuctionHistoryEntry {
  playerId: string;
  prevStatus: PlayerStatus;
  prevTeamId: string | null;
  prevPrice: number;
  index: number;
}

export interface CricketState {
  teams: Team[];
  players: Player[];
  auctionIndex: number;
  currentBid: number;
  currentBidderId: string | null;
  auctionHistory: AuctionHistoryEntry[];
  fixtures: Fixture[];
  completedMatches: CompletedMatch[];
  scoring: ScoringState;
}

export interface StandingsRow {
  teamId: string;
  name: string;
  p: number;
  w: number;
  l: number;
  pts: number;
  rf: number;
  ra: number;
  nrr: string;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}
