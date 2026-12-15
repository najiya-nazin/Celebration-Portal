import { Component, inject } from '@angular/core';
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

  successMessage = '';
  errorMessage = '';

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

    // Validate form
    if (this.registerForm.invalid) {

      this.registerForm.markAllAsTouched();

      return;
    }


    // Create multipart form data
    const formData = new FormData();


    formData.append(
      'first_name',
      this.registerForm.value.first_name!
    );


    formData.append(
      'last_name',
      this.registerForm.value.last_name!
    );


    formData.append(
      'email',
      this.registerForm.value.email!
    );


    formData.append(
      'phone_number',
      this.registerForm.value.phone_number || ''
    );


    formData.append(
      'password',
      this.registerForm.value.password!
    );


    formData.append(
      'confirm_password',
      this.registerForm.value.confirm_password!
    );


    // Add profile image only if selected
    if (this.selectedImage) {

      formData.append(
        'profile_image',
        this.selectedImage
      );

    }


    // =====================================================
    // API REQUEST
    // =====================================================

    this.authService.register(formData).subscribe({

      next: (response) => {

        this.successMessage =
          response.message || 'Registration successful!';


        // Reset form
        this.registerForm.reset();

        // Clear selected image
        this.selectedImage = null;


        // Redirect to login
        setTimeout(() => {

          this.router.navigate(['/login']);

        }, 1500);

      },


      error: (error) => {

        console.error('Registration error:', error);


        if (error.error?.errors) {

          this.errorMessage =
            JSON.stringify(error.error.errors);

        } else {

          this.errorMessage =
            error.error?.message ||
            'Registration failed. Please try again.';

        }

      }

    });

  }

}
