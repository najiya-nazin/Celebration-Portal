import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import {
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';

import Swal from 'sweetalert2';

import { NotificationService } from '../../../services/notification.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-notification-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './notification-form.html',
  styleUrl: './notification-form.css'
})
export class NotificationForm {

  loading = false;

  notificationForm: FormGroup;

  recipients = [
    {
      value: 'ALL',
      label: 'All Users'
    },
    {
      value: 'REGISTERED_USER',
      label: 'Registered Users'
    },
    {
      value: 'ADMIN',
      label: 'Administrators'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationService
  ) {

    this.notificationForm = this.fb.group({

      title: [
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

      recipient: [
        'ALL',
        Validators.required
      ]

    });

  }

  // ==========================
  // Getter
  // ==========================

  get f() {

    return this.notificationForm.controls;

  }

  // ==========================
  // Submit
  // ==========================

  submit(): void {

    if (this.notificationForm.invalid) {

      this.notificationForm.markAllAsTouched();

      return;

    }

    this.loading = true;

    this.notificationService.createNotification(

      this.notificationForm.value

    ).subscribe({

      next: (response) => {

        this.loading = false;
        this.notificationService.refreshUnreadCount();

        Swal.fire({

          icon: 'success',

          title: 'Success',

          text: response.message,

          timer: 2000,

          showConfirmButton: false

        });

        this.notificationForm.reset({

          recipient: 'ALL'

        });

      },

      error: (error) => {

        this.loading = false;

        Swal.fire({

          icon: 'error',

          title: 'Error',

          text:
            error.error?.message ||
            'Something went wrong.'

        });

      }

    });

  }

  // ==========================
  // Reset Form
  // ==========================

  resetForm(): void {

    this.notificationForm.reset({

      recipient: 'ALL'

    });

  }

}
