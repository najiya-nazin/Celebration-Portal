import { User } from './user.model';

export interface AuthResponse {
  success: boolean;
  message: string;
  access: string;
  refresh: string;
  user: User;
}
