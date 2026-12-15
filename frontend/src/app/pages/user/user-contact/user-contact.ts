import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import Swal from 'sweetalert2';

import { environment } from '../../../../environments/environment';
import { ContactMessage } from '../../../models/contact.model';
import { ContactService } from '../../../services/contact.service';

@Component({
  selector: 'app-user-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-contact.html',
  styleUrl: './user-contact.css',
})
export class UserContact implements OnInit {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private contactService = inject(ContactService);
  private cdr = inject(ChangeDetectorRef);

  contactForm: FormGroup;

  submitting = false;
  loadingMessages = false;
  myMessages: ContactMessage[] = [];

  readonly categories = [
    'General',
    'Events & Games',
    'Registration',
    'Sponsorship',
    'Technical',
    'Other',
  ];

  readonly supportChannels = [
    {
      icon: 'location_on',
      title: 'Celebration Venue',
      value: 'Main College Auditorium & Ground',
      hint: 'Help desk open near main entrance',
    },
    {
      icon: 'mail',
      title: 'Email Support',
      value: 'support@onamcelebration.org',
      hint: 'Typical response within 24 hours',
    },
    {
      icon: 'call',
      title: 'Coordinator Helpline',
      value: '+91 98765 43210',
      hint: 'Mon – Sat, 9:00 AM – 6:00 PM',
    },
    {
      icon: 'schedule',
      title: 'Event Desk Hours',
      value: '8:30 AM – 7:00 PM',
      hint: 'Available throughout Onam week',
    },
  ];

  private profileDefaults = {
    name: '',
    email: '',
    phone: '',
  };

  constructor() {
    this.contactForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.minLength(7)]],
      category: ['General', Validators.required],
      subject: [
        '',
        [Validators.required, Validators.minLength(3), Validators.maxLength(200)],
      ],
      message: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  ngOnInit(): void {
    this.loadUserProfile();
    this.loadMyMessages();
  }

  loadUserProfile(): void {
    this.http
      .get<{ success: boolean; user: any }>(
        `${environment.apiUrl}/accounts/profile/`
      )
      .subscribe({
        next: (res) => {
          const u = res.user;
          if (!u) return;

          const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim();
          this.profileDefaults = {
            name: fullName || u.email || '',
            email: u.email || '',
            phone: u.phone_number || '',
          };

          this.contactForm.patchValue({
            name: this.profileDefaults.name,
            email: this.profileDefaults.email,
            phone: this.profileDefaults.phone,
          });
          this.cdr.detectChanges();
        },
        error: () => {},
      });
  }

  loadMyMessages(): void {
    this.loadingMessages = true;
    this.contactService.getMyMessages(1).subscribe({
      next: (res) => {
        this.myMessages = res.data ?? [];
        this.loadingMessages = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.myMessages = [];
        this.loadingMessages = false;
        this.cdr.detectChanges();
      },
    });
  }

  submit(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const raw = this.contactForm.value;
    const payload: Partial<ContactMessage> = {
      name: raw.name.trim(),
      email: raw.email.trim(),
      phone: raw.phone ? raw.phone.trim() : '',
      category: raw.category,
      subject: raw.subject.trim(),
      message: raw.message.trim(),
    };

    this.contactService.sendMessage(payload).subscribe({
      next: (res) => {
        this.submitting = false;

        Swal.fire({
          icon: 'success',
          title: 'Message Sent!',
          text:
            res.message ||
            'Your message has been received. Our team will get back to you soon.',
          confirmButtonColor: '#0B4F2F',
        });

        this.resetForm();
        this.loadMyMessages();
      },
      error: (err) => {
        this.submitting = false;

        let msg = 'Unable to send your message. Please try again.';
        if (err.error?.errors) {
          const firstKey = Object.keys(err.error.errors)[0];
          const firstVal = err.error.errors[firstKey];
          msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal);
        } else if (err.error?.message) {
          msg = err.error.message;
        }

        Swal.fire({
          icon: 'error',
          title: 'Submission Failed',
          text: msg,
          confirmButtonColor: '#dc3545',
        });
      },
    });
  }

  resetForm(): void {
    this.contactForm.reset({
      name: this.profileDefaults.name,
      email: this.profileDefaults.email,
      phone: this.profileDefaults.phone,
      category: 'General',
      subject: '',
      message: '',
    });
  }

  getStatusClass(status?: string): string {
    const val = (status || '').toLowerCase();
    if (val === 'resolved') return 'resolved';
    if (val === 'in progress') return 'in-progress';
    return 'pending';
  }

  get f() {
    return this.contactForm.controls;
  }
}
