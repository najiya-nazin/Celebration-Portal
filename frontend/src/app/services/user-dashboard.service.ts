import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { UserDashboardData } from '../models/user-dashboard.model';

export interface UserDashboardResponse {
  success: boolean;
  data: UserDashboardData;
}

@Injectable({
  providedIn: 'root'
})
export class UserDashboardService {

  private http = inject(HttpClient);

  private apiUrl =
    `${environment.apiUrl}/dashboard/user-dashboard/`;

  getDashboard(): Observable<UserDashboardResponse> {
    return this.http.get<UserDashboardResponse>(
      this.apiUrl
    );
  }

  getRegisteredGames(): Observable<UserDashboardResponse> {
  return this.http.get<UserDashboardResponse>(
    this.apiUrl
  );
}
}
