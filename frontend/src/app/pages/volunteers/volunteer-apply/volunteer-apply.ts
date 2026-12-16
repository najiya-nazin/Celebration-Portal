import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { VolunteerService } from '../../../services/volunteer.service';



@Component({
  selector: 'app-volunteer-apply',
  standalone: true,
  imports: [CommonModule,
    ReactiveFormsModule],
  templateUrl: './volunteer-apply.html',
  styleUrl: './volunteer-apply.css',
})
export class VolunteerApply implements OnInit {

  private fb = inject(FormBuilder);
  private volunteerService = inject(VolunteerService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  ngOnInit(): void {
    const preselectedRole = this.route.snapshot.queryParamMap.get('role');
    if (preselectedRole && this.roles.includes(preselectedRole)) {
      this.volunteerForm.patchValue({ role: preselectedRole });
    }
  }

  isSubmitting = false;

  volunteerForm: FormGroup = this.fb.group({

    role: ['', Validators.required],

    phone: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[6-9]\d{9}$/)
      ]
    ],

    availability: ['', Validators.required],

    reason: [
      '',
      [
        Validators.required,
        Validators.minLength(20)
      ]
    ],

    previous_experience: [
      '',
      Validators.minLength(10)
    ]

  });

  roles = [
    'Registration Desk',
    'Event Coordinator',
    'Stage Management',
    'Food Distribution',
    'Decoration Team',
    'Photography',
    'Hospitality'
  ];

  availabilityOptions = [
    'Full Day',
    'Morning',
    'Afternoon',
    'Evening'
  ];

  submitApplication(): void {

    if (this.volunteerForm.invalid) {

      this.volunteerForm.markAllAsTouched();

      return;

    }

    this.isSubmitting = true;

    this.volunteerService
      .applyVolunteer(this.volunteerForm.value)
      .subscribe({

        next: (response) => {

          Swal.fire({
            icon: 'success',
            title: 'Application Submitted!',
            text: response?.message || 'Volunteer application submitted successfully.',
            timer: 1800,
            showConfirmButton: false
          });

          this.router.navigate(['/user/my-volunteer']);

        },

        error: (error) => {

          Swal.fire({
            icon: 'error',
            title: 'Submission Failed',
            text:
              error.error?.message ||
              'Unable to submit application.',
            confirmButtonColor: '#0B4F2F'
          });

          this.isSubmitting = false;

        },

        complete: () => {

          this.isSubmitting = false;

        }

      });

  }

}
