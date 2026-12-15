import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './reset-password.html',
  styleUrls: ['./reset-password.css']
})
export class ResetPassword {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  successMessage = '';
  errorMessage = '';

  resetForm = this.fb.group({
    otp: ['', Validators.required],

    new_password: [
      '',
      [
        Validators.required,
        Validators.minLength(8)
      ]
    ],

    confirm_password: [
      '',
      Validators.required
    ]
  });

  onSubmit(): void {

    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    // Get email saved from Forgot Password page
    const email = sessionStorage.getItem('reset_email');

    if (!email) {

      this.errorMessage =
        'Reset session expired. Please request a new OTP.';

      return;
    }

    const formData = {
      email: email,

      otp: this.resetForm.value.otp!,

      new_password:
        this.resetForm.value.new_password!,

      confirm_password:
        this.resetForm.value.confirm_password!
    };

    this.authService.resetPassword(formData).subscribe({

      next: (response: any) => {

        this.successMessage =
          response.message ||
          'Password reset successfully.';

        this.errorMessage = '';

        // Remove the temporary email
        sessionStorage.removeItem('reset_email');

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);

      },

      error: (error) => {

        this.errorMessage =
          error.error?.message ||
          error.error?.errors?.otp?.[0] ||
          'Password reset failed.';

      }

    });

  }

}
