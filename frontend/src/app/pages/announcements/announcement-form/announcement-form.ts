import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AnnouncementServiceTs } from '../../../services/announcement.service';

@Component({
  selector: 'app-announcement-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './announcement-form.html',
  styleUrl: './announcement-form.css'
})
export class AnnouncementForm implements OnInit {

  form!: FormGroup;

  announcementId!: number;

  selectedImage?: File;

  isEditMode = false;

  constructor(
    private fb: FormBuilder,
    private service: AnnouncementServiceTs,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {

    this.form = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      is_active: [true]
    });

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.isEditMode = true;
      this.announcementId = +id;
      this.loadAnnouncement();
    }
  }

  loadAnnouncement(): void {

    this.service.getAnnouncement(this.announcementId)
      .subscribe({

        next: (response) => {

          this.form.patchValue({
            title: response.data.title,
            description: response.data.description,
            is_active: response.data.is_active
          });

        },

        error: (error) => {
          console.error(error);
        }

      });

  }

  onImageChange(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.selectedImage = input.files[0];
    }

  }

  onSubmit(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData = new FormData();

    formData.append('title', this.form.value.title);
    formData.append('description', this.form.value.description);
    formData.append('is_active', String(this.form.value.is_active));

    if (this.selectedImage) {
      formData.append('image', this.selectedImage);
    }

    if (this.isEditMode) {

      this.service.updateAnnouncement(
        this.announcementId,
        formData
      ).subscribe({

        next: () => {

          Swal.fire({
            icon: 'success',
            title: 'Announcement Updated!',
            text: 'Announcement updated successfully.',
            timer: 1800,
            showConfirmButton: false
          });

          this.router.navigate(['/admin/announcements']);

        },

        error: (error) => {

          console.error(error);
          Swal.fire({
            icon: 'error',
            title: 'Update Failed',
            text: error.error?.message || 'Unable to update announcement.'
          });

        }

      });

    } else {

      this.service.createAnnouncement(formData)
        .subscribe({

          next: () => {

            Swal.fire({
              icon: 'success',
              title: 'Announcement Created!',
              text: 'Announcement created successfully.',
              timer: 1800,
              showConfirmButton: false
            });

            this.router.navigate(['/admin/announcements']);

          },

          error: (error) => {

            console.error(error);
            Swal.fire({
              icon: 'error',
              title: 'Creation Failed',
              text: error.error?.message || 'Unable to create announcement.'
            });

          }

        });

    }

  }
  cancel(): void {
  this.router.navigate(['/admin/announcements']);
}

}
