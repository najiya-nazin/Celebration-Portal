import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import { Notification } from '../models/notification.model';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private apiUrl = `${environment.apiUrl}/notifications/`;

  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private http: HttpClient) {}

  getNotifications(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  createNotification(notification: Notification): Observable<any> {
    return this.http.post<any>(this.apiUrl, notification);
  }

  deleteNotification(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}${id}/delete/`);
  }

  markAsRead(id: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}${id}/read/`, {}).pipe(
      tap(() => {
        this.refreshUnreadCount();
      })
    );
  }

  markAllAsRead(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}read-all/`, {}).pipe(
      tap(() => {
        this.unreadCountSubject.next(0);
      })
    );
  }

  getUnreadCount(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}unread-count/`).pipe(
      tap((res) => {
        const count = res?.unread_count ?? res?.count ?? 0;
        this.unreadCountSubject.next(count);
      })
    );
  }

  refreshUnreadCount(): void {
    this.getUnreadCount().subscribe({ error: () => {} });
  }
}
