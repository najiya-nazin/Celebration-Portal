import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal from 'sweetalert2';

import { MatchService } from '../../../services/match.service';
import { GameService } from '../../../services/game.service';
import { TeamService } from '../../../services/team.service';
import { Game } from '../../../models/game.model';
import { Team } from '../../../models/team.model';

@Component({
  selector: 'app-match-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './match-form.html',
  styleUrl: './match-form.css'
})
export class MatchForm implements OnInit {

  private fb = inject(FormBuilder);
  private matchService = inject(MatchService);
  private gameService = inject(GameService);
  private teamService = inject(TeamService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  matchForm: FormGroup;

  isEditMode = false;
  matchId: number | null = null;

  loading = false;
  submitting = false;

  games: Game[] = [];
  teamsForGame: Team[] = [];
  selectedGame: Game | null = null;

  constructor() {

    this.matchForm = this.fb.group({
      game: ['', Validators.required],
      team_a: [''],
      team_b: [''],
      scheduled_date: ['', Validators.required],
      scheduled_time: ['', Validators.required],
      venue: ['', Validators.required],
      status: ['SCHEDULED', Validators.required]
    });

  }

  ngOnInit(): void {

    this.matchId = Number(this.route.snapshot.paramMap.get('id')) || null;
    this.isEditMode = !!this.matchId;

    this.loadGames();

    if (this.isEditMode) {
      this.loadMatch();
    }

    this.matchForm.get('game')?.valueChanges.subscribe(gameId => {

      this.selectedGame = this.games.find(g => g.id === Number(gameId)) || null;

      const teamAControl = this.matchForm.get('team_a');
      const teamBControl = this.matchForm.get('team_b');

      if (this.isTeamGame) {
        teamAControl?.setValidators([Validators.required]);
        teamBControl?.setValidators([Validators.required]);
        this.loadTeamsForGame(Number(gameId));
      } else {
        teamAControl?.clearValidators();
        teamBControl?.clearValidators();
        teamAControl?.setValue('');
        teamBControl?.setValue('');
        this.teamsForGame = [];
      }

      teamAControl?.updateValueAndValidity();
      teamBControl?.updateValueAndValidity();

    });

  }

  get f() {
    return this.matchForm.controls;
  }

  get isTeamGame(): boolean {
    return this.selectedGame?.participation_type === 'Team';
  }

  loadGames(): void {

    this.gameService.getGames(1, 100).subscribe({
      next: (response) => {

        this.games = response.results;

        if (this.matchForm.value.game) {
          this.selectedGame = this.games.find(g => g.id === Number(this.matchForm.value.game)) || null;

          if (this.isTeamGame) {
            this.loadTeamsForGame(Number(this.matchForm.value.game));
          }
        }

        this.cdr.detectChanges();
      },
      error: () => {}
    });

  }

  loadTeamsForGame(gameId: number): void {

    this.teamService.getTeams(1, 100, undefined, gameId).subscribe({
      next: (response) => {
        this.teamsForGame = response.results;
        this.cdr.detectChanges();
      },
      error: () => {}
    });

  }

  loadMatch(): void {

    this.loading = true;

    this.matchService.getMatch(this.matchId!).subscribe({

      next: (match) => {

        this.matchForm.patchValue({
          game: match.game,
          team_a: match.team_a || '',
          team_b: match.team_b || '',
          scheduled_date: match.scheduled_date,
          scheduled_time: match.scheduled_time?.substring(0, 5),
          venue: match.venue,
          status: match.status
        });

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: () => {
        this.loading = false;
        Swal.fire('Error', 'Unable to load match details.', 'error');
        this.router.navigate(['/admin/matches']);
      }

    });

  }

  submit(): void {

    if (this.matchForm.invalid) {
      this.matchForm.markAllAsTouched();
      return;
    }

    if (this.isTeamGame && this.matchForm.value.team_a === this.matchForm.value.team_b) {
      Swal.fire('Invalid Matchup', 'Team A and Team B must be different.', 'warning');
      return;
    }

    this.submitting = true;

    const payload = {
      ...this.matchForm.value,
      team_a: this.isTeamGame ? Number(this.matchForm.value.team_a) : null,
      team_b: this.isTeamGame ? Number(this.matchForm.value.team_b) : null,
      game: Number(this.matchForm.value.game)
    };

    const request$ = this.isEditMode
      ? this.matchService.updateMatch(this.matchId!, payload)
      : this.matchService.createMatch(payload);

    request$.subscribe({

      next: () => {

        this.submitting = false;

        Swal.fire({
          icon: 'success',
          title: this.isEditMode ? 'Match Updated' : 'Match Created',
          timer: 1800,
          showConfirmButton: false
        });

        this.router.navigate(['/admin/matches']);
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
    this.router.navigate(['/admin/matches']);
  }

}
