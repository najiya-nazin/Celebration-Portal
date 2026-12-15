import { SimpleTeam } from "./teammember.model";


export type MatchStatus = 'SCHEDULED' | 'LIVE' | 'COMPLETED';

export interface Match {
  id: number;
  game: number;
  game_title?: string;
  team_a: number | null;
  team_a_detail?: SimpleTeam | null;
  team_b: number | null;
  team_b_detail?: SimpleTeam | null;
  scheduled_date: string;   // 'YYYY-MM-DD'
  scheduled_time: string;   // 'HH:mm:ss'
  venue: string;
  status: MatchStatus;
  status_display?: string;
  created_at?: string;
  updated_at?: string;
}

export interface MatchPayload {
  game: number | null;
  team_a: number | null;
  team_b: number | null;
  scheduled_date: string;
  scheduled_time: string;
  venue: string;
  status: MatchStatus;
}
