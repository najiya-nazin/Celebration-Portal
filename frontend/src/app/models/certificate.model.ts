export type CertificateType =
  | 'Winner'
  | 'Runner-up'
  | 'Participation';


export interface Certificate {

  id: number;

  user: number;

  user_name: string;

  user_email: string;

  game: number;

  game_title: string;

  certificate_type: CertificateType;

  // Original PDF
  certificate_file: string | null;

  // Preview image
  certificate_preview: string | null;

  issued_by: number | null;

  issued_by_name: string | null;

  issued_at: string;
}


export interface CertificatePayload {

  user: number;

  game: number;

  certificate_type: CertificateType;

}


export interface MyCertificatesResponse {

  success: boolean;

  count: number;

  data: Certificate[];
}
