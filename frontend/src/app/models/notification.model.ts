export interface Notification {
  id?: number;
  title: string;
  message: string;
  recipient: 'ALL' | 'REGISTERED_USER' | 'ADMIN';
  created_by?: number;
  created_by_name?: string;
  is_read?: boolean;
  created_at?: string;
  updated_at?: string;
}
