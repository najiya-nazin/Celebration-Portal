import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Game } from '../models/game.model';

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

@Injectable({
  providedIn: 'root'
})
export class GameService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/games/`;

  getGames(
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    status?: string,
    participationType?: string
  ): Observable<PaginatedResponse<Game>> {

    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (search) params = params.set('search', search);
    if (status && status !== 'all') params = params.set('status', status);
    if (participationType && participationType !== 'all') {
      params = params.set('participation_type', participationType);
    }

    return this.http.get<PaginatedResponse<Game>>(this.apiUrl, { params });
  }

  getGame(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}${id}/`);
  }

  createGame(data: FormData): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }

  updateGame(id: number, data: FormData): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}${id}/`, data);
  }

  deleteGame(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}${id}/`);
  }

  registerGame(gameId: number): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}${gameId}/register/`,
      {}
    );
  }

  getMyRegistrations(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}my-registrations/`);
  }

  cancelRegistration(gameId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}${gameId}/cancel/`, {});
  }

}
