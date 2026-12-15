export interface SimpleUser {
  id: number;
  name: string;
  email: string;
}

export interface Team {
  id: number;
  game: number;
  game_title: string;
  team_size_limit?: number | null;
  name: string;
  captain: number;
  captain_detail: SimpleUser;
  members_detail: SimpleUser[];
  member_count: number;
  created_at?: string;
  updated_at?: string;
}
