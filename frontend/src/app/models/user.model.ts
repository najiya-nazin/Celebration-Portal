export interface User {
  id: number;

  first_name: string;

  last_name: string;

  email: string;

  phone_number: string | null;

  profile_image: string | null;

  role: 'ADMIN' | 'REGISTERED_USER';

  is_verified: boolean;

  created_at: string;

  updated_at: string;
}
