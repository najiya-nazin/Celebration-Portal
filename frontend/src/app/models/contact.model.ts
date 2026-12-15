export interface ContactMessage {
  id?: number;
  user?: number | null;
  name: string;
  email: string;
  phone?: string;
  category: string;
  subject: string;
  message: string;
  status?: 'Pending' | 'In Progress' | 'Resolved' | string;
  admin_reply?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ContactListResponse {
  success: boolean;
  message: string;
  count: number;
  next: string | null;
  previous: string | null;
  data: ContactMessage[];
}

export interface ContactCreateResponse {
  success: boolean;
  message: string;
  data: ContactMessage;
}
