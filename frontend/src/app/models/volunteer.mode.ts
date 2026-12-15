export interface Volunteer {

  id: number;

  user_name: string;

  user_email: string;

  role: string;

  phone: string;

  profile_image?: string | null;

  reason: string;

  availability: string;

  previous_experience: string;

  status: 'Pending' | 'Approved' | 'Rejected';

  approved_by: string | null;

  approved_at: string | null;

  created_at: string;
}

