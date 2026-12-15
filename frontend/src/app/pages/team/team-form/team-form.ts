import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal from 'sweetalert2';

import { TeamService } from '../../../services/team.service';
import { GameService } from '../../../services/game.service';
import { Game } from '../../../models/game.model';
import { SimpleUser } from '../../../models/team.model';

@Component({
  selector: 'app-team-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './team-form.html',
  styleUrl: './team-form.css'
})
export class TeamForm implements OnInit {

  private fb = inject(FormBuilder);
  private teamService = inject(TeamService);
  private gameService = inject(GameService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  teamForm: FormGroup;

  isEditMode = false;
  teamId: number | null = null;

  loading = false;
  submitting = false;

  teamGames: Game[] = [];
  allUsers: SimpleUser[] = [];

  selectedMemberIds: number[] = [];
  selectedGame: Game | null = null;

  constructor() {

    this.teamForm = this.fb.group({
      game: ['', Validators.required],
      name: ['', [Validators.required, Validators.minLength(2)]],
      captain: ['', Validators.required]
    });

  }

  ngOnInit(): void {

    this.teamId = Number(this.route.snapshot.paramMap.get('id')) || null;
    this.isEditMode = !!this.teamId;

    this.loadTeamGames();
    this.loadUsers();

    if (this.isEditMode) {
      this.loadTeam();
    }

    this.teamForm.get('game')?.valueChanges.subscribe(gameId => {
      this.selectedGame = this.teamGames.find(g => g.id === Number(gameId)) || null;
    });

  }

  get f() {
    return this.teamForm.controls;
  }

  loadTeamGames(): void {

    this.gameService.getGames(1, 100, undefined, undefined, 'Team').subscribe({
      next: (response) => {
        this.teamGames = response.results;

        if (this.teamForm.value.game) {
          this.selectedGame = this.teamGames.find(g => g.id === Number(this.teamForm.value.game)) || null;
        }

        this.cdr.detectChanges();
      },
      error: () => {}
    });

  }

  loadUsers(): void {

    this.teamService.getRegisteredUsers().subscribe({
      next: (users) => {
        this.allUsers = users;
        this.cdr.detectChanges();
      },
      error: () => {}
    });

  }

  loadTeam(): void {

    this.loading = true;

    this.teamService.getTeam(this.teamId!).subscribe({

      next: (response) => {

        const team = response.data;

        this.teamForm.patchValue({
          game: team.game,
          name: team.name,
          captain: team.captain
        });

        this.selectedMemberIds = team.members_detail.map((m: SimpleUser) => m.id);
        this.selectedGame = this.teamGames.find(g => g.id === team.game) || null;

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: () => {
        this.loading = false;
        Swal.fire('Error', 'Unable to load team details.', 'error');
        this.router.navigate(['/admin/teams']);
      }

    });

  }

  toggleMember(userId: number): void {

    const index = this.selectedMemberIds.indexOf(userId);

    if (index > -1) {
      this.selectedMemberIds.splice(index, 1);
    } else {

      if (this.selectedGame?.team_size && this.selectedMemberIds.length >= this.selectedGame.team_size) {
        Swal.fire('Limit reached', `This game allows a maximum of ${this.selectedGame.team_size} members per team.`, 'warning');
        return;
      }

      this.selectedMemberIds.push(userId);
    }

  }

  isMemberSelected(userId: number): boolean {
    return this.selectedMemberIds.includes(userId);
  }

  submit(): void {

    if (this.teamForm.invalid) {
      this.teamForm.markAllAsTouched();
      return;
    }

    const captainId = Number(this.teamForm.value.captain);

    if (!this.selectedMemberIds.includes(captainId)) {
      this.selectedMemberIds.push(captainId);
    }

    this.submitting = true;

    const payload = {
      ...this.teamForm.value,
      member_ids: this.selectedMemberIds
    };

    const request$ = this.isEditMode
      ? this.teamService.updateTeam(this.teamId!, payload)
      : this.teamService.createTeam(payload);

    request$.subscribe({

      next: (response) => {

        this.submitting = false;

        Swal.fire({
          icon: 'success',
          title: this.isEditMode ? 'Team Updated' : 'Team Created',
          text: response.message,
          timer: 1800,
          showConfirmButton: false
        });

        this.router.navigate(['/admin/teams']);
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
    this.router.navigate(['/admin/teams']);
  }

}
