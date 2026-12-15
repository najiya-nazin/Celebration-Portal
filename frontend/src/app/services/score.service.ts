import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Score, ScorePayload } from '../models/score.model';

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
export class ScoreService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/scores/`;

  getScores(
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    gameId?: number,
    matchId?: number,
    teamId?: number
  ): Observable<PaginatedResponse<Score>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (search) params = params.set('search', search);
    if (gameId) params = params.set('game', gameId.toString());
    if (matchId) params = params.set('match', matchId.toString());
    if (teamId) params = params.set('team', teamId.toString());

    // List endpoint returns the plain {count, next, previous, results} shape
    return this.http.get<PaginatedResponse<Score>>(this.apiUrl, { params });
  }

  getScore(id: number): Observable<Score> {
    return this.http.get<WrappedResponse<Score>>(`${this.apiUrl}${id}/`)
      .pipe(map(res => res.data));
  }

  createScore(data: ScorePayload): Observable<Score> {
    return this.http.post<WrappedResponse<Score>>(this.apiUrl, data)
      .pipe(map(res => res.data));
  }

  updateScore(id: number, data: ScorePayload): Observable<Score> {
    return this.http.put<WrappedResponse<Score>>(`${this.apiUrl}${id}/`, data)
      .pipe(map(res => res.data));
  }

  deleteScore(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}${id}/`);
  }
}
