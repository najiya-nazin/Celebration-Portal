import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface AdminProfile {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string | null;
  profile_image: string | null;
  role: string;
}

interface ProfileResponse {
  success: boolean;
  user: AdminProfile;
}

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './profile-edit.html',
  styleUrl: './profile-edit.css'
})
export class ProfileEdit implements OnInit {

  private http = inject(HttpClient);
  private router = inject(Router);

  private profileUrl =
    'http://127.0.0.1:8000/api/accounts/profile/';

  profile: AdminProfile | null = null;

  first_name = '';
  last_name = '';
  phone_number = '';

  selectedImage: File | null = null;
  imagePreview: string | null = null;

  loading = true;
  saving = false;

  successMessage = '';
  errorMessage = '';

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {

    this.loading = true;

    this.http.get<ProfileResponse>(this.profileUrl).subscribe({

      next: (response) => {

        if (response.success) {

          this.profile = response.user;

          this.first_name =
            response.user.first_name || '';

          this.last_name =
            response.user.last_name || '';

          this.phone_number =
            response.user.phone_number || '';

          this.imagePreview =
            response.user.profile_image || null;
        }

        this.loading = false;
      },

      error: (error) => {

        console.error(
          'Failed to load profile',
          error
        );

        this.errorMessage =
          'Unable to load your profile.';

        this.loading = false;
      }

    });
  }

  onImageSelected(event: Event): void {

    const input =
      event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    this.selectedImage = input.files[0];

    const reader = new FileReader();

    reader.onload = () => {
      this.imagePreview =
        reader.result as string;
    };

    reader.readAsDataURL(this.selectedImage);
  }

  saveProfile(): void {

    this.saving = true;
    this.successMessage = '';
    this.errorMessage = '';

    const formData = new FormData();

    formData.append(
      'first_name',
      this.first_name.trim()
    );

    formData.append(
      'last_name',
      this.last_name.trim()
    );

    if (this.phone_number.trim()) {

      formData.append(
        'phone_number',
        this.phone_number.trim()
      );

    } else {

      formData.append(
        'phone_number',
        ''
      );
    }

    if (this.selectedImage) {

      formData.append(
        'profile_image',
        this.selectedImage
      );
    }

    this.http.put<any>(
      this.profileUrl,
      formData
    ).subscribe({

      next: (response) => {

        this.saving = false;

        this.successMessage =
          'Profile updated successfully.';

        if (response.user) {
          this.profile = response.user;
        }

        setTimeout(() => {
          this.router.navigate(['/admin/profile']);
        }, 1000);
      },

      error: (error) => {

        console.error(
          'Profile update failed',
          error
        );

        this.saving = false;

        if (error.error?.errors) {

          this.errorMessage =
            Object.values(error.error.errors)
              .flat()
              .join(' ');

        } else {

          this.errorMessage =
            'Unable to update profile.';
        }
      }

    });
  }

  cancel(): void {

    this.router.navigate([
      '/admin/profile'
    ]);
  }

  getFullName(): string {

    return `${this.first_name} ${this.last_name}`.trim()
      || 'Admin';
  }
}
