import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';


import { TeamService } from '../../../services/team.service';
import { Team, SimpleUser } from '../../../models/team.model';
import { TeammemberService } from '../../../services/teammember.service';

@Component({
  selector: 'app-team-member-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './teammember-form.html',
  styleUrl: './teammember-form.css'
})
export class TeammemberForm implements OnInit {

  private teamMemberService = inject(TeammemberService);
  private teamService = inject(TeamService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  isEditMode = false;
  memberId: number | null = null;

  loading = false;
  saving = false;

  teams: Team[] = [];
  users: SimpleUser[] = [];

  formData: { team: number | null; user: number | null } = {
    team: null,
    user: null
  };

  ngOnInit(): void {

    this.loadTeams();
    this.loadUsers();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.memberId = Number(idParam);
      this.loadMember(this.memberId);
      return;
    }

    // Arrived from a Team's roster page with ?team={id} — pre-select that team
    const teamParam = this.route.snapshot.queryParamMap.get('team');
    if (teamParam) {
      this.formData.team = Number(teamParam);
    }
  }

  loadTeams(): void {
    this.teamService.getTeams(1, 100).subscribe({
      next: (response) => {
        this.teams = response.results;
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

  loadMember(id: number): void {
    this.loading = true;
    this.teamMemberService.getTeamMember(id).subscribe({
      next: (member) => {
        this.formData.team = member.team;
        this.formData.user = member.user;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onSubmit(): void {

    if (!this.formData.team || !this.formData.user) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Fields',
        text: 'Please select both a team and a member.'
      });
      return;
    }

    this.saving = true;

    const payload = {
      team: this.formData.team,
      user: this.formData.user
    };

    const request$ = this.isEditMode && this.memberId
      ? this.teamMemberService.updateTeamMember(this.memberId, payload)
      : this.teamMemberService.createTeamMember(payload);

    request$.subscribe({

      next: () => {
        this.saving = false;
        Swal.fire({
          icon: 'success',
          title: this.isEditMode ? 'Member Updated' : 'Member Added',
          timer: 1500,
          showConfirmButton: false
        });
        this.returnToList();
      },

      error: (err) => {
        this.saving = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error?.non_field_errors?.[0] || err.error?.detail || 'Unable to save team member.'
        });
      }

    });
  }

  cancel(): void {
    this.returnToList();
  }

  private returnToList(): void {
    const teamId = this.formData.team;
    if (teamId) {
      this.router.navigate(['/admin/team-members'], { queryParams: { team: teamId } });
    } else {
      this.router.navigate(['/admin/team-members']);
    }
  }
}
