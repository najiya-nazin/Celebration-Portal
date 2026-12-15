import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Volunteer } from '../models/volunteer.mode';

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

@Injectable({
  providedIn: 'root'
})
export class VolunteerService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/volunteers/`;

  applyVolunteer(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}apply/`, data);
  }

  getMyApplication(): Observable<Volunteer> {
    return this.http.get<Volunteer>(`${this.apiUrl}my-application/`);
  }

  getVolunteers(
    status?: string,
    search?: string,
    page: number = 1,
    pageSize: number = 10
  ): Observable<PaginatedResponse<Volunteer>> {

    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (status) {
      params = params.set('status', status);
    }

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<PaginatedResponse<Volunteer>>(
      this.apiUrl,
      { params }
    );
  }

  updateVolunteerStatus(
    id: number,
    status: 'Approved' | 'Rejected'
  ): Observable<any> {

    return this.http.patch(
      `${this.apiUrl}${id}/`,
      { status }
    );
  }

}
