export interface ApiResponse<T> {

  success: boolean;

  message: string;

  data: T;

  count?: number;

  current_page?: number;

  page_size?: number;

  next?: string | null;

  previous?: string | null;

}
