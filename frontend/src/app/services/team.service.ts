import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Team, SimpleUser } from '../models/team.model';

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

@Injectable({
  providedIn: 'root'
})
export class TeamService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/teams/`;
  private usersUrl = `${environment.apiUrl}/accounts/users/`;

  getTeams(
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    gameId?: number
  ): Observable<PaginatedResponse<Team>> {

    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (search) params = params.set('search', search);
    if (gameId) params = params.set('game', gameId.toString());

    return this.http.get<PaginatedResponse<Team>>(this.apiUrl, { params });
  }

  getTeam(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}${id}/`);
  }

  createTeam(data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }

  updateTeam(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}${id}/`, data);
  }

  deleteTeam(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}${id}/`);
  }

  // Registered users, for captain/member selection
  getRegisteredUsers(): Observable<SimpleUser[]> {
    return this.http.get<SimpleUser[]>(this.usersUrl);
  }

}
