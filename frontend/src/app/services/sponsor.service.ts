import { Injectable } from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

import {
  Sponsor,
  SponsorResponse
} from '../models/sponsor.model';


@Injectable({
  providedIn: 'root'
})
export class SponsorService {

  private apiUrl = `${environment.apiUrl}/sponsors`;


  constructor(
    private http: HttpClient
  ) {}

  getSponsors(
  search?: string,
  level?: string,
  status?: string,
  page: number = 1,
  pageSize: number = 5
): Observable<SponsorResponse> {

  let params = new HttpParams()
    .set('page', page.toString())
    .set('page_size', pageSize.toString());

  if (search) {
    params = params.set('search', search);
  }

  if (level) {
    params = params.set('level', level);
  }

  if (status === 'Active') {
    params = params.set('is_active', 'true');
  }

  if (status === 'Inactive') {
    params = params.set('is_active', 'false');
  }

  return this.http.get<SponsorResponse>(
    this.apiUrl + '/',
    { params }
  );
}


  getSponsor(id: number): Observable<any> {

  return this.http.get<any>(
    `${this.apiUrl}/${id}/`
  );

}


  // =============================
  // CREATE SPONSOR
  // =============================

  createSponsor(
    formData: FormData
  ): Observable<Sponsor> {

    return this.http.post<Sponsor>(
      `${this.apiUrl}/`,
      formData
    );
  }


  // =============================
  // UPDATE SPONSOR
  // =============================

  updateSponsor(
    id: number,
    formData: FormData
  ): Observable<Sponsor> {

    return this.http.put<Sponsor>(
      `${this.apiUrl}/${id}/`,
      formData
    );
  }


  // =============================
  // DELETE SPONSOR
  // =============================

  deleteSponsor(
    id: number
  ): Observable<any> {

    return this.http.delete<any>(
      `${this.apiUrl}/${id}/`
    );
  }

}
