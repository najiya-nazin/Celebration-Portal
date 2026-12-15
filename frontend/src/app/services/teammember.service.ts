import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { TeamMember, TeamMemberPayload } from '../models/teammember.model';


export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// Single-item endpoints (retrieve/create/update) are wrapped as { success, message, data }
interface WrappedResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class TeammemberService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/team-members/`;

  getTeamMembers(
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    teamId?: number,
    gameId?: number
  ): Observable<PaginatedResponse<TeamMember>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (search) params = params.set('search', search);
    if (teamId) params = params.set('team', teamId.toString());
    if (gameId) params = params.set('game', gameId.toString());

    // List endpoint returns the plain {count, next, previous, results} shape
    return this.http.get<PaginatedResponse<TeamMember>>(this.apiUrl, { params });
  }

  getTeamMember(id: number): Observable<TeamMember> {
    return this.http.get<WrappedResponse<TeamMember>>(`${this.apiUrl}${id}/`)
      .pipe(map(res => res.data));
  }

  createTeamMember(data: TeamMemberPayload): Observable<TeamMember> {
    return this.http.post<WrappedResponse<TeamMember>>(this.apiUrl, data)
      .pipe(map(res => res.data));
  }

  updateTeamMember(id: number, data: TeamMemberPayload): Observable<TeamMember> {
    return this.http.put<WrappedResponse<TeamMember>>(`${this.apiUrl}${id}/`, data)
      .pipe(map(res => res.data));
  }

  deleteTeamMember(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}${id}/`);
  }
}
