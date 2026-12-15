import { SimpleTeam } from "./teammember.model";

export interface SimpleMatch {
  id: number;
  game: number;
  game_title?: string;
  team_a: number | null;
  team_a_detail?: SimpleTeam | null;
  team_b: number | null;
  team_b_detail?: SimpleTeam | null;
  scheduled_date: string;
  scheduled_time: string;
  venue: string;
  status: string;
}

export interface SimplePlayer {
  id: number;
  name: string;
  email: string;
}

export interface Score {
  id: number;
  match: number;
  match_detail?: SimpleMatch;
  team_a_score: number | null;
  team_b_score: number | null;
  player: number | null;
  player_detail?: SimplePlayer | null;
  player_score: number | null;
  recorded_by: number | null;
  recorded_by_detail?: SimplePlayer | null;
  recorded_at: string;
  updated_at?: string;
}

export interface ScorePayload {
  match: number | null;
  team_a_score: number | null;
  team_b_score: number | null;
  player: number | null;
  player_score: number | null;
}

