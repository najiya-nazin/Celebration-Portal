import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import Swal from 'sweetalert2';

import { GameService } from '../../../services/game.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-game-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './game-form.html',
  styleUrl: './game-form.css'
})
export class GameForm implements OnInit {

  private fb = inject(FormBuilder);
  private gameService = inject(GameService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  mediaUrl = environment.mediaUrl;

  gameForm: FormGroup;

  isEditMode = false;
  gameId: number | null = null;

  loading = false;
  submitting = false;

  selectedFile: File | null = null;
  imagePreview: string | null = null;
  existingImage: string | null = null;

  constructor() {

    this.gameForm = this.fb.group({

      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
      description: ['', [Validators.required]],
      participation_type: ['Individual', Validators.required],
      venue: ['', Validators.required],
      game_date: ['', Validators.required],
      start_time: ['', Validators.required],
      end_time: ['', Validators.required],
      max_participants: ['', [Validators.required, Validators.min(1)]],
      team_size: [''],
      rules: [''],
      eligibility: [''],
      prize_details: [''],
      registration_deadline: ['', Validators.required],
      status: ['Upcoming', Validators.required]

    });

  }

  ngOnInit(): void {

    this.gameId = Number(this.route.snapshot.paramMap.get('id')) || null;
    this.isEditMode = !!this.gameId;

    if (this.isEditMode) {
      this.loadGame();
    }

    // Toggle team_size validator based on participation_type
    this.gameForm.get('participation_type')?.valueChanges.subscribe(value => {

      const teamSizeControl = this.gameForm.get('team_size');

      if (value === 'Team') {
        teamSizeControl?.setValidators([Validators.required, Validators.min(1)]);
      } else {
        teamSizeControl?.clearValidators();
        teamSizeControl?.setValue('');
      }

      teamSizeControl?.updateValueAndValidity();

    });

  }

  get f() {
    return this.gameForm.controls;
  }

  get isTeamGame(): boolean {
    return this.gameForm.get('participation_type')?.value === 'Team';
  }

  loadGame(): void {

    this.loading = true;

    this.gameService.getGame(this.gameId!).subscribe({

      next: (response) => {

        const game = response.data;

        this.gameForm.patchValue({
          title: game.title,
          description: game.description,
          participation_type: game.participation_type,
          venue: game.venue,
          game_date: game.game_date,
          start_time: game.start_time?.substring(0, 5),
          end_time: game.end_time?.substring(0, 5),
          max_participants: game.max_participants,
          team_size: game.team_size || '',
          rules: game.rules,
          eligibility: game.eligibility,
          prize_details: game.prize_details,
          registration_deadline: game.registration_deadline,
          status: game.status
        });

        this.existingImage = game.image
          ? (game.image.startsWith('http') ? game.image : this.mediaUrl + game.image)
          : null;

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: () => {
        this.loading = false;
        Swal.fire('Error', 'Unable to load game details.', 'error');
        this.router.navigate(['/admin/games']);
      }

    });

  }

  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files[0]) {

      this.selectedFile = input.files[0];

      const reader = new FileReader();

      reader.onload = () => {
        this.imagePreview = reader.result as string;
        this.cdr.detectChanges();
      };

      reader.readAsDataURL(this.selectedFile);
    }

  }

  removeImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    this.existingImage = null;
  }

  submit(): void {

    if (this.gameForm.invalid) {
      this.gameForm.markAllAsTouched();
      return;
    }

    this.submitting = true;

    const formData = new FormData();
    const values = this.gameForm.value;

    Object.keys(values).forEach(key => {

      if (key === 'team_size' && !this.isTeamGame) {
        return; // don't send team_size for individual games
      }

      if (values[key] !== null && values[key] !== '') {
        formData.append(key, values[key]);
      }

    });

    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    const request$ = this.isEditMode
      ? this.gameService.updateGame(this.gameId!, formData)
      : this.gameService.createGame(formData);

    request$.subscribe({

      next: (response) => {

        this.submitting = false;

        Swal.fire({
          icon: 'success',
          title: this.isEditMode ? 'Game Updated' : 'Game Created',
          text: response.message,
          timer: 1800,
          showConfirmButton: false
        });

        this.router.navigate(['/admin/games']);
      },

      error: (error) => {

        this.submitting = false;

        const errors = error.error?.errors;

        if (errors) {

          const firstError = Object.values(errors)[0];

          Swal.fire({
            icon: 'error',
            title: 'Validation Error',
            text: Array.isArray(firstError) ? firstError[0] : String(firstError)
          });

        } else {

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.error?.message || 'Something went wrong.'
          });

        }

      }

    });

  }

  cancel(): void {
    this.router.navigate(['/admin/games']);
  }

}
