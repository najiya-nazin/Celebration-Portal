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
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.css']
})
export class ForgotPassword {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  successMessage = '';
  errorMessage = '';

  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  onSubmit(): void {

    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    const email = this.forgotForm.value.email!;

    this.authService.forgotPassword(email).subscribe({

      next: (response: any) => {

        // Save the email for the reset-password page
        sessionStorage.setItem('reset_email', email);

        this.successMessage =
          response.message || 'OTP sent successfully.';

        this.errorMessage = '';

        setTimeout(() => {
          this.router.navigate(['/reset-password']);
        }, 1000);

      },

      error: (error) => {

        this.errorMessage =
          error.error?.errors?.email?.[0] ||
          error.error?.message ||
          'Something went wrong.';

        this.successMessage = '';

      }

    });

  }

}
