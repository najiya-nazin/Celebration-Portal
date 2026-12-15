export interface Sponsor {
  id?: number;
  name: string;
  logo: string;
  promo_media?: string | null;
  level: string;
  website?: string | null;
  description?: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SponsorResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Sponsor[];
}
