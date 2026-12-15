export interface Announcement {

  id?: number;

  title: string;

  description: string;

  image?: string | null;

  is_active: boolean;

  created_at?: string;

  updated_at?: string;

}

export interface AnnouncementResponse {

  success: boolean;

  message: string;

  data: Announcement[];

  count: number;

  active_count: number;

  inactive_count: number;

  current_page: number;

  page_size: number;

  next: string | null;

  previous: string | null;

}
