import { SimpleUser } from './team.model';

export interface SimpleTeam {
  id: number;
  name: string;
  game_title?: string;
}

export interface TeamMember {
  id: number;
  team: number;
  team_detail?: SimpleTeam;
  user: number;
  user_detail?: SimpleUser;
  joined_at: string;
}

export interface TeamMemberPayload {
  team: number | null;
  user: number | null;
}
