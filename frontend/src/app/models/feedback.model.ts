export interface Feedback {

  id?: number;

  user?: number;

  user_name?: string;

  subject: string;

  message: string;

  rating: number;

  created_at?: string;

}
