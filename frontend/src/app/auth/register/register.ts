import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  successMessage = '';
  errorMessage = '';
  loading = false;
  showPassword = false;
  showConfirmPassword = false;

  // Selected profile image
  selectedImage: File | null = null;


  // =====================================================
  // REGISTER FORM
  // =====================================================

  registerForm = this.fb.group({

    first_name: [
      '',
      Validators.required
    ],

    last_name: [
      '',
      Validators.required
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    phone_number: [
      ''
    ],

    password: [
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

  get f() {
    return this.registerForm.controls;
  }

  get passwordsMismatch(): boolean {
    const pwd = this.registerForm.value.password || '';
    const confirm = this.registerForm.value.confirm_password || '';
    return !!confirm && pwd !== confirm;
  }


  // =====================================================
  // PROFILE IMAGE
  // No preview — only select the file
  // =====================================================

  onImageSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      this.selectedImage = null;
      return;
    }

    this.selectedImage = input.files[0];

  }


  // =====================================================
  // SUBMIT REGISTRATION
  // =====================================================

  onSubmit(): void {

    // Clear previous messages
    this.successMessage = '';
    this.errorMessage = '';

    // Trim mobile whitespace before validation
    const firstName = (this.registerForm.value.first_name || '').trim();
    const lastName = (this.registerForm.value.last_name || '').trim();
    const email = (this.registerForm.value.email || '').trim();
    const phone = (this.registerForm.value.phone_number || '').trim();

    this.registerForm.patchValue({
      first_name: firstName,
      last_name: lastName,
      email: email,
      phone_number: phone
    });

    // Validate form
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.errorMessage = 'Please check the highlighted fields before continuing.';
      this.cdr.detectChanges();
      return;
    }

    if ((this.registerForm.value.password || '') !== (this.registerForm.value.confirm_password || '')) {
      this.registerForm.markAllAsTouched();
      this.errorMessage = 'Passwords do not match.';
      this.cdr.detectChanges();
      return;
    }

    // Create multipart form data
    const formData = new FormData();
    formData.append('first_name', firstName);
    formData.append('last_name', lastName);
    formData.append('email', email);
    if (phone) {
      formData.append('phone_number', phone);
    }
    formData.append('password', this.registerForm.value.password!);
    formData.append('confirm_password', this.registerForm.value.confirm_password!);

    // Add profile image only if selected
    if (this.selectedImage) {
      formData.append('profile_image', this.selectedImage);
    }

    this.loading = true;
    this.cdr.detectChanges();

    // =====================================================
    // API REQUEST
    // =====================================================

    this.authService.register(formData).subscribe({

      next: (response) => {
        this.loading = false;
        this.successMessage =
          response.message || 'Registration successful! Redirecting to login...';

        // Reset form
        this.registerForm.reset();

        // Clear selected image
        this.selectedImage = null;
        this.cdr.detectChanges();

        // Redirect directly to login
        this.router.navigate(['/login'], { queryParams: { registered: '1' } });
      },

      error: (error) => {
        console.error('Registration error:', error);
        this.loading = false;
        this.errorMessage = this.extractErrorMessage(error);
        this.cdr.detectChanges();
      }

    });

  }

  private extractErrorMessage(error: any): string {
    if (error?.status === 0) {
      return 'Cannot reach the server right now. If it is waking up, wait a few seconds and try again.';
    }
    const errors = error?.error?.errors;
    if (errors && typeof errors === 'object') {
      const messages: string[] = [];
      for (const [field, value] of Object.entries(errors)) {
        const label = field === 'non_field_errors' ? '' : `${field.replace(/_/g, ' ')}: `;
        if (Array.isArray(value) && value.length > 0) {
          messages.push(`${label}${value[0]}`);
        } else if (typeof value === 'string') {
          messages.push(`${label}${value}`);
        }
      }
      if (messages.length > 0) {
        return messages.join(' | ');
      }
    }
    return (
      error?.error?.message ||
      error?.error?.detail ||
      'Registration failed. Please try again.'
    );
  }

}
