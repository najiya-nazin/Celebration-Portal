import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal from 'sweetalert2';

import { CertificateService } from '../../../services/certificate.service';
import { GameService } from '../../../services/game.service';
import { TeamService } from '../../../services/team.service';
import { Game } from '../../../models/game.model';
import { SimpleUser } from '../../../models/team.model';

@Component({
  selector: 'app-certificate-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './certificate-form.html',
  styleUrl: './certificate-form.css'
})
export class CertificateForm implements OnInit {

  private fb = inject(FormBuilder);
  private certificateService = inject(CertificateService);
  private gameService = inject(GameService);
  private teamService = inject(TeamService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  certForm: FormGroup;

  games: Game[] = [];
  users: SimpleUser[] = [];

  submitting = false;

  constructor() {

    this.certForm = this.fb.group({
      user: ['', Validators.required],
      game: ['', Validators.required],
      certificate_type: ['Participation', Validators.required]
    });

  }

  ngOnInit(): void {
    this.loadGames();
    this.loadUsers();
  }

  get f() {
    return this.certForm.controls;
  }

  loadGames(): void {

    this.gameService.getGames(1, 100).subscribe({
      next: (response) => {
        this.games = response.results;
        this.cdr.detectChanges();
      },
      error: () => {}
    });

  }

  loadUsers(): void {

    this.teamService.getRegisteredUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.cdr.detectChanges();
      },
      error: () => {}
    });

  }

  submit(): void {

    if (this.certForm.invalid) {
      this.certForm.markAllAsTouched();
      return;
    }

    this.submitting = true;

    const payload = {
      user: Number(this.certForm.value.user),
      game: Number(this.certForm.value.game),
      certificate_type: this.certForm.value.certificate_type
    };

    this.certificateService.issueCertificate(payload).subscribe({

      next: (response) => {

        this.submitting = false;

        Swal.fire({
          icon: 'success',
          title: 'Certificate Issued',
          text: response.message,
          timer: 2000,
          showConfirmButton: false
        });

        this.router.navigate(['/admin/certificates', response.data.id]);
      },

      error: (error) => {

        this.submitting = false;

        const errors = error.error?.errors;

        if (errors) {
          const firstError = Object.values(errors)[0];
          Swal.fire('Validation Error', Array.isArray(firstError) ? firstError[0] : String(firstError), 'error');
        } else {
          Swal.fire('Error', error.error?.message || 'Something went wrong.', 'error');
        }

      }

    });

  }

  cancel(): void {
    this.router.navigate(['/admin/certificates']);
  }

}
