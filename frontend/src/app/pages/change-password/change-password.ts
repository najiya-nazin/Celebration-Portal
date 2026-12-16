import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { TokenService } from '../../services/token.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './change-password.html',
  styleUrl: './change-password.css'
})
export class ChangePassword {

  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private tokenService = inject(TokenService);

  private apiUrl =
    `${environment.apiUrl}/accounts/change-password/`;

  private get profileRoute(): string {
    if (this.router.url.startsWith('/user')) {
      return '/user/profile';
    }
    return this.tokenService.getUser()?.role === 'ADMIN'
      ? '/admin/profile'
      : '/user/profile';
  }

  old_password = '';
  new_password = '';
  confirm_password = '';

  showOldPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  loading = false;

  successMessage = '';
  errorMessage = '';

  changePassword(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (!this.old_password ||
        !this.new_password ||
        !this.confirm_password) {

      this.errorMessage =
        'Please fill in all password fields.';

      return;
    }

    if (this.new_password.length < 8) {

      this.errorMessage =
        'New password must contain at least 8 characters.';

      return;
    }

    if (this.new_password !==
        this.confirm_password) {

      this.errorMessage =
        'New passwords do not match.';

      return;
    }

    if (this.old_password ===
        this.new_password) {

      this.errorMessage =
        'New password must be different from the old password.';

      return;
    }

    this.loading = true;

    const data = {
      old_password: this.old_password,
      new_password: this.new_password,
      confirm_password: this.confirm_password
    };

    this.http.put<any>(
      this.apiUrl,
      data
    ).subscribe({

      next: (response) => {

        this.loading = false;

        this.successMessage =
          response.message ||
          'Password changed successfully.';

        this.old_password = '';
        this.new_password = '';
        this.confirm_password = '';
        this.cdr.detectChanges();

        setTimeout(() => {

          this.router.navigate([
            this.profileRoute
          ]);

        }, 1500);
      },

      error: (error) => {

        console.error(
          'Password change failed',
          error
        );

        this.loading = false;

        if (error.error?.errors) {

          this.errorMessage =
            Object.values(error.error.errors)
              .flat()
              .join(' ');

        } else if (error.error?.message) {

          this.errorMessage =
            error.error.message;

        } else {

          this.errorMessage =
            'Unable to change password.';
        }

        this.cdr.detectChanges();
      }

    });
  }

  cancel(): void {

    this.router.navigate([
      this.profileRoute
    ]);
  }
}
