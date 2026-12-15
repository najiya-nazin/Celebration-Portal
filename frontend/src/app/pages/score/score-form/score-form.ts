import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

import { ScoreService } from '../../../services/score.service';
import { MatchService } from '../../../services/match.service';
import { TeamService } from '../../../services/team.service';
import { Match } from '../../../models/match.model';
import { SimpleUser } from '../../../models/team.model';

@Component({
  selector: 'app-score-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './score-form.html',
  styleUrl: './score-form.css'
})
export class ScoreForm implements OnInit {

  private scoreService = inject(ScoreService);
  private matchService = inject(MatchService);
  private teamService = inject(TeamService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  isEditMode = false;
  scoreId: number | null = null;

  loading = false;
  saving = false;

  matches: Match[] = [];
  users: SimpleUser[] = [];

  selectedMatch: Match | null = null;

  formData: {
    match: number | null;
    team_a_score: number | null;
    team_b_score: number | null;
    player: number | null;
    player_score: number | null;
  } = {
    match: null,
    team_a_score: null,
    team_b_score: null,
    player: null,
    player_score: null
  };

  ngOnInit(): void {

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.scoreId = Number(idParam);
    }

    this.loadUsers();
    this.loadMatches();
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

  loadMatches(): void {
    // Load a generous page so both scored and unscored matches are selectable
    this.matchService.getMatches(1, 100).subscribe({
      next: (response) => {
        this.matches = response.results;
        this.cdr.detectChanges();

        if (this.isEditMode && this.scoreId) {
          this.loadScore(this.scoreId);
        }
      },
      error: () => {}
    });
  }

  onMatchChange(): void {
    this.selectedMatch = this.matches.find(m => m.id === this.formData.match) || null;

    // Reset fields not relevant to the newly selected match's type
    this.formData.team_a_score = null;
    this.formData.team_b_score = null;
    this.formData.player = null;
    this.formData.player_score = null;
  }

  get isTeamMatch(): boolean {
    return !!(this.selectedMatch && this.selectedMatch.team_a_detail && this.selectedMatch.team_b_detail);
  }

  loadScore(id: number): void {
    this.loading = true;
    this.scoreService.getScore(id).subscribe({
      next: (score) => {

        this.formData = {
          match: score.match,
          team_a_score: score.team_a_score,
          team_b_score: score.team_b_score,
          player: score.player,
          player_score: score.player_score
        };

        this.selectedMatch = this.matches.find(m => m.id === score.match) || null;

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onSubmit(): void {

    if (!this.formData.match) {
      Swal.fire({ icon: 'warning', title: 'Missing Match', text: 'Please select a match.' });
      return;
    }

    if (this.isTeamMatch) {
      if (this.formData.team_a_score === null || this.formData.team_b_score === null) {
        Swal.fire({ icon: 'warning', title: 'Missing Scores', text: 'Please enter both team scores.' });
        return;
      }
    } else {
      if (!this.formData.player || this.formData.player_score === null) {
        Swal.fire({ icon: 'warning', title: 'Missing Score', text: 'Please select a player and enter their score.' });
        return;
      }
    }

    this.saving = true;

    const payload = this.isTeamMatch
      ? {
          match: this.formData.match,
          team_a_score: this.formData.team_a_score,
          team_b_score: this.formData.team_b_score,
          player: null,
          player_score: null
        }
      : {
          match: this.formData.match,
          team_a_score: null,
          team_b_score: null,
          player: this.formData.player,
          player_score: this.formData.player_score
        };

    const request$ = this.isEditMode && this.scoreId
      ? this.scoreService.updateScore(this.scoreId, payload)
      : this.scoreService.createScore(payload);

    request$.subscribe({

      next: () => {
        this.saving = false;
        Swal.fire({
          icon: 'success',
          title: this.isEditMode ? 'Score Updated' : 'Score Recorded',
          timer: 1500,
          showConfirmButton: false
        });
        this.router.navigate(['/admin/scores']);
      },

      error: (err) => {
        this.saving = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error?.non_field_errors?.[0] || err.error?.detail || 'Unable to save score.'
        });
      }

    });
  }

  cancel(): void {
    this.router.navigate(['/admin/scores']);
  }
}
