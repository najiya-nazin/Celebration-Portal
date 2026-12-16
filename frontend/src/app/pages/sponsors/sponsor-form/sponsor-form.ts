import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { SponsorService } from '../../../services/sponsor.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-sponsor-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './sponsor-form.html',
  styleUrl: './sponsor-form.css'
})
export class SponsorForm implements OnInit {

  sponsorForm!: FormGroup;

  sponsorId: number | null = null;

  isEdit = false;

  loading = false;

  preview: string | ArrayBuffer | null = null;

  mediaUrl = environment.mediaUrl;

  selectedLogo: File | null = null;

  selectedPromoMedia: File | null = null;

  levels = [
    'Platinum',
    'Gold',
    'Silver',
    'Bronze'
  ];

  constructor(
    private fb: FormBuilder,
    private sponsorService: SponsorService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {

    this.buildForm();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {

      this.isEdit = true;

      this.sponsorId = +id;

      this.loadSponsor();

    }

  }

  buildForm() {

    this.sponsorForm = this.fb.group({

      name: ['', Validators.required],

      level: ['', Validators.required],

      website: [''],

      description: [''],

      display_order: [0],

      is_active: [true]

    });

  }

  loadSponsor(): void {

  if (!this.sponsorId) {
    return;
  }

  this.loading = true;

  this.sponsorService
    .getSponsor(this.sponsorId)
    .subscribe({

      next: (res) => {

        console.log('Sponsor API Response:', res);

        // Django response:
        // {
        //   success: true,
        //   data: {...}
        // }

        const sponsor = res.data;

        if (!sponsor) {

          console.error(
            'Sponsor data not found in response.'
          );

          this.loading = false;
          return;

        }

        this.sponsorForm.patchValue({

          name: sponsor.name || '',

          level: sponsor.level || '',

          website: sponsor.website || '',

          description: sponsor.description || '',

          display_order:
            sponsor.display_order ?? 0,

          is_active:
            sponsor.is_active ?? true

        });

        // Existing logo preview
        if (sponsor.logo) {

          this.preview =
            this.getMediaUrl(sponsor.logo);

        }

        this.loading = false;

      },

      error: (err) => {

        console.error(
          'Error loading sponsor:',
          err
        );

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Unable to load sponsor details.'
        });

        this.loading = false;

      }

    });
}

  getMediaUrl(file: string): string {

  if (!file) {
    return '';
  }

  if (
    file.startsWith('http://') ||
    file.startsWith('https://')
  ) {
    return file;
  }

  return this.mediaUrl + file;
}

  onLogoSelected(event: any) {

    const file = event.target.files[0];

    if (!file) return;

    this.selectedLogo = file;

    const reader = new FileReader();

    reader.onload = () => {

      this.preview = reader.result;

    };

    reader.readAsDataURL(file);

  }

  onPromoSelected(event: any) {

    const file = event.target.files[0];

    if (!file) return;

    this.selectedPromoMedia = file;

  }

  submit() {

    if (this.sponsorForm.invalid) {

      this.sponsorForm.markAllAsTouched();

      return;

    }

    const formData = new FormData();

    Object.keys(this.sponsorForm.value).forEach(key => {

      formData.append(
        key,
        this.sponsorForm.value[key]
      );

    });

    if (this.selectedLogo) {

      formData.append(
        'logo',
        this.selectedLogo
      );

    }

    if (this.selectedPromoMedia) {

      formData.append(
        'promo_media',
        this.selectedPromoMedia
      );

    }

    this.loading = true;

    if (this.isEdit && this.sponsorId) {

      this.sponsorService.updateSponsor(
        this.sponsorId,
        formData
      ).subscribe({

        next: () => {

          Swal.fire({
            icon: 'success',
            title: 'Sponsor Updated!',
            text: 'Sponsor updated successfully.',
            timer: 1800,
            showConfirmButton: false
          });

          this.router.navigate(['/admin/sponsors']);

        },

        error: (err) => {

          this.loading = false;
          Swal.fire({
            icon: 'error',
            title: 'Update Failed',
            text: err.error?.message || 'Unable to update sponsor.'
          });

        }

      });

    } else {

      this.sponsorService.createSponsor(
        formData
      ).subscribe({

        next: () => {

          Swal.fire({
            icon: 'success',
            title: 'Sponsor Created!',
            text: 'Sponsor created successfully.',
            timer: 1800,
            showConfirmButton: false
          });

          this.router.navigate(['/admin/sponsors']);

        },

        error: (err) => {

          this.loading = false;
          Swal.fire({
            icon: 'error',
            title: 'Creation Failed',
            text: err.error?.message || 'Unable to create sponsor.'
          });

        }

      });

    }

  }

}
