import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { EventService } from '../../../services/event.service';
import { environment } from '../../../../environments/environment';



@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './event-form.html',
  styleUrl: './event-form.css'
})
export class EventForm implements OnInit {

  private fb = inject(FormBuilder);
  private eventService = inject(EventService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  eventForm!: FormGroup;

  selectedImage!: File;

  preview: string | ArrayBuffer | null = null;

  isEdit = false;

  eventId!: number;

  categories = [
    "Cultural",
    "Sports",
    "Games",
    "Competition",
    "Workshop",
    "Food",
    "Other"
  ];

  statusList = [
    "Upcoming",
    "Ongoing",
    "Completed",
    "Cancelled"
  ];

  ngOnInit(): void {

    this.buildForm();

    this.eventId = Number(this.route.snapshot.paramMap.get('id'));

    if (this.eventId) {
      this.isEdit = true;
      this.loadEvent();
    }

  }

  buildForm() {

    this.eventForm = this.fb.group({

      title: ['', Validators.required],

      category: ['', Validators.required],

      description: ['', Validators.required],

      venue: ['', Validators.required],

      event_date: ['', Validators.required],

      start_time: ['', Validators.required],

      end_time: ['', Validators.required],

      max_participants: ['', Validators.required],

      registration_deadline: ['', Validators.required],

      status: ['Upcoming', Validators.required]

    });

  }

  loadEvent() {

    this.eventService.getEvent(this.eventId).subscribe({

      next: (response) => {

        this.eventForm.patchValue(response.data);

        if (response.data.image) {

  this.preview = response.data.image.startsWith('http')
    ? response.data.image
    : environment.mediaUrl + response.data.image;

}


      }

    });

  }

  onFileSelected(event: Event): void {

  const input = event.target as HTMLInputElement;

  if (!input.files || input.files.length === 0) {
    return;
  }

  this.selectedImage = input.files[0];

  const reader = new FileReader();

  reader.onload = () => {
    this.preview = reader.result;
  };

  reader.readAsDataURL(this.selectedImage);
}

  submit() {

    if (this.eventForm.invalid) return;

    const formData = new FormData();

    Object.keys(this.eventForm.value).forEach(key => {

      formData.append(
        key,
        this.eventForm.value[key]
      );

    });

    if (this.selectedImage) {

      formData.append(
        'image',
        this.selectedImage
      );

    }

    if (this.isEdit) {

      this.eventService.updateEvent(
        this.eventId,
        formData
      ).subscribe({

        next: () => {

          Swal.fire({
            icon: 'success',
            title: 'Event Updated!',
            text: 'Event updated successfully.',
            timer: 1800,
            showConfirmButton: false
          });

          this.router.navigate(['/admin/events']);

        },

        error: (err) => {

          Swal.fire({
            icon: 'error',
            title: 'Update Failed',
            text: err.error?.message || 'Unable to update event.'
          });

        }

      });

    } else {

      this.eventService.createEvent(formData).subscribe({

        next: () => {

          Swal.fire({
            icon: 'success',
            title: 'Event Created!',
            text: 'Event created successfully.',
            timer: 1800,
            showConfirmButton: false
          });

          this.router.navigate(['/admin/events']);

        },

        error: (err) => {

          Swal.fire({
            icon: 'error',
            title: 'Creation Failed',
            text: err.error?.message || 'Unable to create event.'
          });

        }

      });

    }

  }
  goBack(): void {
  this.router.navigate(['/admin/events']);
}

}
