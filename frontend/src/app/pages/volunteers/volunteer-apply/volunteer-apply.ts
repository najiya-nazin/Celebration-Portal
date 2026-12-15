import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { VolunteerService } from '../../../services/volunteer.service';



@Component({
  selector: 'app-volunteer-apply',
  imports: [CommonModule,
    ReactiveFormsModule],
  templateUrl: './volunteer-apply.html',
  styleUrl: './volunteer-apply.css',
})
export class VolunteerApply {

  private fb = inject(FormBuilder);
  private volunteerService = inject(VolunteerService);
  private toastr = inject(ToastrService);
  private router = inject(Router);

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

          this.toastr.success(response.message);

          this.router.navigate(['/dashboard/my-volunteer']);

        },

        error: (error) => {

          this.toastr.error(
            error.error?.message ||
            'Unable to submit application.'
          );

          this.isSubmitting = false;

        },

        complete: () => {

          this.isSubmitting = false;

        }

      });

  }

}
