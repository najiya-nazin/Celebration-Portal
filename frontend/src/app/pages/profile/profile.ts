import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../environments/environment';

interface AdminProfile {
  id: number;

  first_name: string;
  last_name: string;

  email: string;
  phone_number: string | null;

  profile_image: string | null;

  role: string;

  is_verified: boolean;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;

  created_at: string;
  updated_at: string;
  last_login: string | null;
}

interface ProfileResponse {
  success: boolean;
  user: AdminProfile;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  profile: AdminProfile | null = null;

  loading = true;
  errorMessage = '';

  private apiUrl = `${environment.apiUrl}/accounts/profile/`;


  ngOnInit(): void {
    this.loadProfile();
  }


  loadProfile(): void {

  this.loading = true;
  this.errorMessage = '';

  this.http.get<ProfileResponse>(this.apiUrl).subscribe({

    next: (response) => {

      if (response.success && response.user) {

        this.profile = response.user;

      } else {

        this.errorMessage =
          'Unable to load administrator profile.';

      }

      this.loading = false;
      this.cdr.detectChanges();
    },

    error: (error) => {

      console.error(
        'Failed to load admin profile',
        error
      );

      this.errorMessage =
        'Unable to load administrator profile.';

      this.loading = false;
      this.cdr.detectChanges();
    }

  });
}


  getFullName(): string {

    if (!this.profile) {
      return 'Admin';
    }

    const first =
      this.profile.first_name || '';

    const last =
      this.profile.last_name || '';

    const name =
      `${first} ${last}`.trim();

    return name || 'Admin';
  }


  getRole(): string {

    if (
      this.profile?.is_superuser &&
      this.profile?.is_staff
    ) {
      return 'Super Administrator';
    }

    if (this.profile?.role === 'ADMIN') {
      return 'Administrator';
    }

    return 'Administrator';
  }


  getProfileImage(): string {

    const img = this.profile?.profile_image;
    if (!img) {
      return 'assets/images/default-profile.png';
    }
    if (img.startsWith('http://') || img.startsWith('https://')) {
      return img;
    }
    return `${environment.mediaUrl}${img}`;
  }


  formatDate(date: string | null): string {

    if (!date) {
      return 'Not available';
    }

    return new Intl.DateTimeFormat(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    ).format(new Date(date));
  }


  formatDateTime(date: string | null): string {

    if (!date) {
      return 'Not available';
    }

    return new Intl.DateTimeFormat(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }
    ).format(new Date(date));
  }


  editProfile(): void {
    this.router.navigate(['/admin/profile/edit']);
  }


  changePassword(): void {

    this.router.navigate([
      '/admin/change-password'
    ]);
  }


  goBack(): void {

    this.router.navigate([
      '/admin/dashboard'
    ]);
  }
}
