import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Match, MatchPayload, MatchStatus } from '../models/match.model';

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
export class MatchService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/matches/`;

  getMatches(
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    gameId?: number,
    status?: MatchStatus,
    teamId?: number,
    date?: string
  ): Observable<PaginatedResponse<Match>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (search) params = params.set('search', search);
    if (gameId) params = params.set('game', gameId.toString());
    if (status) params = params.set('status', status);
    if (teamId) params = params.set('team', teamId.toString());
    if (date) params = params.set('date', date);

    // List endpoint returns the plain {count, next, previous, results} shape
    return this.http.get<PaginatedResponse<Match>>(this.apiUrl, { params });
  }

  getMatch(id: number): Observable<Match> {
    return this.http.get<WrappedResponse<Match>>(`${this.apiUrl}${id}/`)
      .pipe(map(res => res.data));
  }

  createMatch(data: MatchPayload): Observable<Match> {
    return this.http.post<WrappedResponse<Match>>(this.apiUrl, data)
      .pipe(map(res => res.data));
  }

  updateMatch(id: number, data: MatchPayload): Observable<Match> {
    return this.http.put<WrappedResponse<Match>>(`${this.apiUrl}${id}/`, data)
      .pipe(map(res => res.data));
  }

  deleteMatch(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}${id}/`);
  }
}
