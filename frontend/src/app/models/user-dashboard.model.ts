export interface DashboardRegistration {
  id: number;
  game_id: number;
  game_title: string;
  participation_type: 'Individual' | 'Team';
  game_date: string;
  start_time: string;
  venue: string;
  image_url: string | null;
  status: string;
}

export interface DashboardTeamMember {
  id: number;
  name: string;
  profile_image: string | null;
}

export interface DashboardNextMatch {
  opponent_label: string;
  scheduled_date: string;
  scheduled_time: string;
  venue: string;
}

export interface DashboardTeam {
  id: number;
  name: string;
  game_title: string;
  is_captain: boolean;
  member_count: number;
  members: DashboardTeamMember[];
  next_match: DashboardNextMatch | null;
}

export interface DashboardMatch {
  id: number;
  game_title: string;
  team_a: string | null;
  team_b: string | null;
  scheduled_date: string;
  scheduled_time: string;
  venue: string;
  status: string;
  image_url: string | null;
}

export interface DashboardAnnouncement {
  id: number;
  title: string;
  created_at: string;
  image_url: string | null;
}

export interface DashboardCards {
  games_registered: number;
  upcoming_matches: number;
  certificates_earned: number;
}

export interface UserDashboardData {
  user_name: string;
  cards: DashboardCards;
  my_registrations: DashboardRegistration[];
  my_team: DashboardTeam | null;
  upcoming_matches: DashboardMatch[];
  latest_announcements: DashboardAnnouncement[];
  onam_countdown: string;
}
