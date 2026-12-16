import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../services/auth.service';
import { TokenService } from '../../services/token.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login implements OnInit {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private tokenService = inject(TokenService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  successMessage = '';
  errorMessage = '';
  loading = false;
  showPassword = false;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('registered') === '1') {
      this.successMessage = 'Account created successfully! Please sign in.';
    }
  }

  get f() { return this.loginForm.controls; }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.errorMessage = '';
    this.successMessage = '';

    const email = (this.loginForm.value.email || '').trim();
    this.loginForm.patchValue({ email });

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    this.authService.login({
      email,
      password: this.loginForm.value.password!
    }).subscribe({
      next: (response) => {
        this.loading = false;
        this.tokenService.setAccessToken(response.access);
        this.tokenService.setRefreshToken(response.refresh);
        this.tokenService.setUser(response.user);
        this.cdr.detectChanges();

        if (response.user?.role === 'ADMIN') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/user/dashboard']);
        }
      },
      error: (error) => {
        this.loading = false;
        if (error?.status === 0) {
          this.errorMessage =
            'Cannot reach the server right now. If it is waking up, wait a few seconds and try again.';
        } else {
          const errors = error?.error?.errors;
          this.errorMessage =
            errors?.non_field_errors?.[0] ||
            errors?.email?.[0] ||
            errors?.password?.[0] ||
            error?.error?.message ||
            error?.error?.detail ||
            'Login failed.';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
