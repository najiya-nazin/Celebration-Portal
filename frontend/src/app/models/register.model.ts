export interface RegisterRequest {
  first_name: string;

  last_name: string;

  email: string;

  phone_number?: string;

  profile_image?: File | null;

  password: string;

  confirm_password: string;
}
