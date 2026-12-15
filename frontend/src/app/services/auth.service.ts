import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

import { LoginRequest } from '../models/login.model';
import { AuthResponse } from '../models/auth-response.model';
import { ApiResponse } from '../models/api-response.model';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  private apiUrl = environment.apiUrl;

  register(data: FormData): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(
      `${this.apiUrl}/accounts/register/`,
      data
    );
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/accounts/login/`,
      data
    );
  }

  refresh(refresh: string) {
    return this.http.post(
      `${this.apiUrl}/accounts/refresh/`,
      { refresh }
    );
  }

  forgotPassword(email: string) {
    return this.http.post(
    `${this.apiUrl}/accounts/forgot-password/`,
    { email }
  );
  }

  resetPassword(data: {
  email: string;
  otp: string;
  new_password: string;
  confirm_password: string;
  }) {
  return this.http.post(
    `${this.apiUrl}/accounts/reset-password/`,
    data
  );
  }

  logout(refresh: string) {
    return this.http.post(
      `${this.apiUrl}/accounts/logout/`,
      { refresh }
    );
  }
}
