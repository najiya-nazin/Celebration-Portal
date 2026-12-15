import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Certificate, CertificatePayload, MyCertificatesResponse } from '../models/certificate.model';

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

@Injectable({
  providedIn: 'root'
})
export class CertificateService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/certificates/`;

  getCertificates(
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    certificateType?: string,
    gameId?: number
  ): Observable<PaginatedResponse<Certificate>> {

    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (search) params = params.set('search', search);
    if (certificateType && certificateType !== 'all') params = params.set('certificate_type', certificateType);
    if (gameId) params = params.set('game', gameId.toString());

    return this.http.get<PaginatedResponse<Certificate>>(this.apiUrl, { params });
  }

  getCertificate(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}${id}/`);
  }

  issueCertificate(data: CertificatePayload): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }

  deleteCertificate(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}${id}/`);
  }

  getMyCertificates(): Observable<MyCertificatesResponse> {

  return this.http.get<MyCertificatesResponse>(
    `${this.apiUrl}my`
  );

}

}
