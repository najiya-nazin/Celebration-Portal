export interface Game {
  id: number;
  title: string;
  description: string;
  participation_type: 'Individual' | 'Team';
  image?: string | null;
  venue: string;
  game_date: string;
  start_time: string;
  end_time: string;
  max_participants: number;
  team_size?: number | null;
  rules?: string;
  eligibility?: string;
  prize_details?: string;
  registration_deadline: string;
  is_registered?: boolean;
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
  created_at?: string;
  updated_at?: string;
}
