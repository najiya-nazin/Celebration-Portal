import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  ContactCreateResponse,
  ContactListResponse,
  ContactMessage,
} from '../models/contact.model';

@Injectable({
  providedIn: 'root',
})
export class ContactService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/contact/`;

  getMyMessages(page: number = 1): Observable<ContactListResponse> {
    return this.http.get<ContactListResponse>(`${this.apiUrl}?page=${page}`);
  }

  getMessages(
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    status?: string,
    category?: string
  ): Observable<ContactListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    if (status && status !== 'all') {
      params = params.set('status', status);
    }
    if (category && category !== 'all') {
      params = params.set('category', category);
    }

    return this.http.get<ContactListResponse>(this.apiUrl, { params });
  }

  sendMessage(payload: Partial<ContactMessage>): Observable<ContactCreateResponse> {
    return this.http.post<ContactCreateResponse>(this.apiUrl, payload);
  }

  updateMessage(
    id: number,
    payload: { status?: string; admin_reply?: string }
  ): Observable<ContactCreateResponse> {
    return this.http.patch<ContactCreateResponse>(`${this.apiUrl}${id}/`, payload);
  }

  deleteMessage(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}${id}/`
    );
  }
}
