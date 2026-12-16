import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

import Swal from 'sweetalert2';

import { environment } from '../../../environments/environment';
import { UserDashboardService } from '../../services/user-dashboard.service';


interface UserProfileData {

  id: number;

  first_name: string;
  last_name: string;

  email: string;

  phone_number: string | null;

  profile_image: string | null;

  role: string;

  is_verified: boolean;

  is_active: boolean;

  created_at: string;

  updated_at: string;

  last_login: string | null;
}


interface ProfileResponse {

  success: boolean;

  user: UserProfileData;

}


interface RegisteredGame {

  id: number;

  title: string;

  image: string | null;

  registered_at: string;

}


interface Certificate {

  id: number;

  game_title: string;

  certificate_type: string;

  certificate_file: string | null;

  certificate_preview: string | null;

  issued_at: string;

}


interface CertificateResponse {

  count: number;
  success: boolean;

  data: Certificate[];

}


@Component({

  selector: 'app-user-profile',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ],

  templateUrl: './user-profile.html',

  styleUrl: './user-profile.css'

})


export class UserProfile implements OnInit {


  private http = inject(HttpClient);

  private router = inject(Router);

  private fb = inject(FormBuilder);

  private cdr = inject(ChangeDetectorRef);

  private dashboardService = inject(UserDashboardService);


  // =========================================================
  // API
  // =========================================================

  private profileApi =
    `${environment.apiUrl}/accounts/profile/`;

  private updateProfileApi =
    `${environment.apiUrl}/accounts/profile/update/`;

  private certificatesApi =
    `${environment.apiUrl}/certificates/my`;


  // =========================================================
  // DATA
  // =========================================================

  profile: UserProfileData | null = null;

  registeredGames: RegisteredGame[] = [];

  certificates: Certificate[] = [];


  // =========================================================
  // UI STATES
  // =========================================================

  loading = true;

  saving = false;

  editMode = false;

  errorMessage = '';


  // =========================================================
  // FORM
  // =========================================================

  profileForm!: FormGroup;


  selectedImage: File | null = null;

  imagePreview: string | null = null;


  // =========================================================
  // STATS
  // =========================================================

  gamesRegistered = 0;

  certificatesEarned = 0;

  points = 0;


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    this.createForm();

    this.loadProfile();

    this.loadCertificates();

    this.loadRegisteredGames();

  }

  loadRegisteredGames(): void {

  this.dashboardService.getRegisteredGames().subscribe({

    next: (response) => {

      console.log(
        'Registered games:',
        response.data.my_registrations
      );

      this.registeredGames =
        response.data.my_registrations.map(game => ({
          id: game.game_id,
          title: game.game_title,
          image: game.image_url,
          registered_at: game.game_date
        }));

      this.gamesRegistered =
        response.data.cards.games_registered;

      this.cdr.detectChanges();
    },

    error: (error) => {

      console.error(
        'Failed to load registered games:',
        error
      );

      this.registeredGames = [];
      this.gamesRegistered = 0;
      this.cdr.detectChanges();
    }
  });
}


  // =========================================================
  // FORM
  // =========================================================

  createForm(): void {

    this.profileForm = this.fb.group({

      first_name: [
        '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],

      last_name: [
        '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],

      email: [
        {
          value: '',
          disabled: true
        },
        [
          Validators.required,
          Validators.email
        ]
      ],

      phone_number: [
        '',
        [
          Validators.maxLength(20)
        ]
      ]

    });

  }


  // =========================================================
  // LOAD PROFILE
  // =========================================================

  loadProfile(): void {

    this.loading = true;

    this.http
      .get<ProfileResponse>(this.profileApi)
      .subscribe({

        next: (response) => {

          if (
            response.success &&
            response.user
          ) {

            this.profile = response.user;

            this.setFormValues();

            this.loadImage();

          }

          this.loading = false;

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Profile loading error:',
            error
          );

          this.loading = false;

          this.errorMessage =
            'Unable to load your profile.';

          this.cdr.detectChanges();

        }

      });

  }


  // =========================================================
  // SET FORM VALUES
  // =========================================================

  setFormValues(): void {

    if (!this.profile) {
      return;
    }

    this.profileForm.patchValue({

      first_name:
        this.profile.first_name || '',

      last_name:
        this.profile.last_name || '',

      email:
        this.profile.email || '',

      phone_number:
        this.profile.phone_number || ''

    });

  }


  // =========================================================
  // PROFILE IMAGE
  // =========================================================

  loadImage(): void {

    if (!this.profile?.profile_image) {

      this.imagePreview = null;

      return;

    }

    this.imagePreview =
      this.getMediaUrl(
        this.profile.profile_image
      );

  }


  onImageSelected(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;

    if (
      !input.files ||
      !input.files.length
    ) {
      return;
    }

    const file =
      input.files[0];

    if (!file.type.startsWith('image/')) {

      Swal.fire(
        'Invalid Image',
        'Please select an image file.',
        'warning'
      );

      return;

    }

    this.selectedImage = file;

    const reader =
      new FileReader();

    reader.onload = () => {

      this.imagePreview =
        reader.result as string;

      this.cdr.detectChanges();

    };

    reader.readAsDataURL(file);

  }


  // =========================================================
  // EDIT PROFILE
  // =========================================================

  startEdit(): void {

    this.editMode = true;

    this.setFormValues();

  }


  cancelEdit(): void {

    this.editMode = false;

    this.selectedImage = null;

    this.loadImage();

    this.setFormValues();

  }


  // =========================================================
  // SAVE PROFILE
  // =========================================================

  saveProfile(): void {

    if (this.profileForm.invalid) {

      this.profileForm.markAllAsTouched();

      return;

    }

    this.saving = true;


    const formData =
      new FormData();


    formData.append(
      'first_name',
      this.profileForm.get(
        'first_name'
      )?.value || ''
    );


    formData.append(
      'last_name',
      this.profileForm.get(
        'last_name'
      )?.value || ''
    );


    formData.append(
      'phone_number',
      this.profileForm.get(
        'phone_number'
      )?.value || ''
    );


    if (this.selectedImage) {

      formData.append(
        'profile_image',
        this.selectedImage
      );

    }


    this.http
      .patch<ProfileResponse>(
        this.updateProfileApi,
        formData
      )
      .subscribe({

        next: (response) => {

          if (
            response.success &&
            response.user
          ) {

            this.profile =
              response.user;

            this.setFormValues();

            this.loadImage();

            this.selectedImage = null;

            this.editMode = false;

            Swal.fire({

              icon: 'success',

              title: 'Profile Updated',

              text:
                'Your profile has been updated successfully.',

              timer: 1800,

              showConfirmButton: false

            });

          }

          this.saving = false;

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Profile update error:',
            error
          );

          this.saving = false;

          this.cdr.detectChanges();

          Swal.fire(
            'Update Failed',
            'Unable to update your profile.',
            'error'
          );

        }

      });

  }


  // =========================================================
  // LOAD CERTIFICATES
  // =========================================================

  loadCertificates(): void {

  this.http
    .get<CertificateResponse>(
      this.certificatesApi
    )
    .subscribe({

      next: (response) => {

        console.log(
          'MY CERTIFICATES:',
          response
        );

        this.certificates =
          response.data || [];

        this.certificatesEarned =
          response.count || this.certificates.length;

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error(
          'Certificate loading error:',
          error
        );

        this.certificates = [];

        this.certificatesEarned = 0;

        this.cdr.detectChanges();

      }

    });

}


  // =========================================================
  // PROFILE IMAGE URL
  // =========================================================

  getMediaUrl(
    url: string | null
  ): string {

    if (!url) {

      return 'assets/images/default-profile.png';

    }

    if (
      url.startsWith('http://') ||
      url.startsWith('https://')
    ) {

      return url;

    }

    return `${environment.mediaUrl}${url}`;

  }


  // =========================================================
  // CERTIFICATE PREVIEW
  // =========================================================

  getCertificatePreview(
    certificate: Certificate
  ): string {

    if (
      certificate.certificate_preview
    ) {

      return this.getMediaUrl(
        certificate.certificate_preview
      );

    }

    return 'assets/images/certificate-placeholder.png';

  }


  // =========================================================
  // VIEW CERTIFICATE
  // =========================================================

  viewCertificate(
    certificate: Certificate
  ): void {

    if (
      !certificate.certificate_file
    ) {

      return;

    }

    window.open(

      this.getMediaUrl(
        certificate.certificate_file
      ),

      '_blank'

    );

  }


  // =========================================================
  // VIEW ALL CERTIFICATES
  // =========================================================

  viewAllCertificates(): void {

    this.router.navigate([
      '/user/certificates'
    ]);

  }


  // =========================================================
  // VIEW ALL GAMES
  // =========================================================

  viewAllGames(): void {

    this.router.navigate([
      '/user/games'
    ]);

  }


  // =========================================================
  // CHANGE PASSWORD
  // =========================================================

  changePassword(): void {

    this.router.navigate([
      '/user/change-password'
    ]);

  }


  // =========================================================
  // GET FULL NAME
  // =========================================================

  getFullName(): string {

    if (!this.profile) {

      return 'Participant';

    }

    const name =
      `${this.profile.first_name || ''} ${
        this.profile.last_name || ''
      }`.trim();

    return name || 'Participant';

  }


  // =========================================================
  // INITIALS
  // =========================================================

  getInitials(): string {

    const name =
      this.getFullName();

    return name
      .split(' ')
      .filter(Boolean)
      .map(
        part => part.charAt(0)
      )
      .join('')
      .substring(0, 2)
      .toUpperCase();

  }


  // =========================================================
  // JOINED DATE
  // =========================================================

  getJoinedDate(): string {

    return this.profile
      ? this.formatDate(
          this.profile.created_at
        )
      : '—';

  }


  // =========================================================
  // FORMAT DATE
  // =========================================================

  formatDate(
    date: string | null
  ): string {

    if (!date) {

      return '—';

    }

    return new Intl.DateTimeFormat(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    ).format(
      new Date(date)
    );

  }


  // =========================================================
  // VERIFIED STATUS
  // =========================================================

  getVerificationText(): string {

    return this.profile?.is_verified
      ? 'Verified'
      : 'Not Verified';

  }


  // =========================================================
  // VALIDATION HELPER
  // =========================================================

  hasError(
    controlName: string
  ): boolean {

    const control =
      this.profileForm.get(
        controlName
      );

    return !!(
      control &&
      control.invalid &&
      control.touched
    );

  }

}
