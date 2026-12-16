import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import Swal from 'sweetalert2';

import { FeedbackService } from '../../../services/feedback.service';
import { Feedback } from '../../../models/feedback.model';

@Component({
  selector: 'app-feedback-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './feedback-form.html',
  styleUrl: './feedback-form.css'
})
export class FeedbackForm implements OnInit {

  private cdr = inject(ChangeDetectorRef);

  feedbackForm: FormGroup;

  loading = false;
  loadingHistory = false;
  myFeedback: Feedback[] = [];

  ratings = [1, 2, 3, 4, 5];

  constructor(
    private fb: FormBuilder,
    private feedbackService: FeedbackService
  ) {

    this.feedbackForm = this.fb.group({

      subject: [
        '',
        [
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(150)
        ]
      ],

      message: [
        '',
        [
          Validators.required,
          Validators.minLength(10)
        ]
      ],

      rating: [
        5,
        Validators.required
      ]

    });

  }

  ngOnInit(): void {
    this.loadMyFeedback();
  }

  loadMyFeedback(): void {
    this.loadingHistory = true;
    this.feedbackService.getFeedback(undefined, undefined, 1, 20).subscribe({
      next: (res) => {
        this.myFeedback = res?.data ?? [];
        this.loadingHistory = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.myFeedback = [];
        this.loadingHistory = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ===========================
  // Submit
  // ===========================

  submit() {

    if (this.feedbackForm.invalid) {

      this.feedbackForm.markAllAsTouched();

      return;

    }

    this.loading = true;

    this.feedbackService.createFeedback(
      this.feedbackForm.value
    ).subscribe({

      next: (response) => {

        this.loading = false;

        Swal.fire({

          icon: 'success',

          title: 'Thank You!',

          text: response.message,

          confirmButtonColor: '#198754'

        });

        this.feedbackForm.reset({

          rating: 5

        });

        this.loadMyFeedback();

      },

      error: (error) => {

        this.loading = false;

        let message = 'Something went wrong.';

        if (error.error?.message) {

          message = error.error.message;

        }

        Swal.fire({

          icon: 'error',

          title: 'Submission Failed',

          text: message,

          confirmButtonColor: '#dc3545'

        });

      }

    });

  }

  // ===========================
  // Reset
  // ===========================

  resetForm() {

    this.feedbackForm.reset({

      rating: 5

    });

  }

  // ===========================
  // Getter
  // ===========================

  get f() {

    return this.feedbackForm.controls;

  }

}
