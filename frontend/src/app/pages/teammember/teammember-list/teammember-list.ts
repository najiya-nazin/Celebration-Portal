import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';
import Swal from 'sweetalert2';


import { TeamService } from '../../../services/team.service';

import { Team } from '../../../models/team.model';
import { TeammemberService } from '../../../services/teammember.service';
import { TeamMember } from '../../../models/teammember.model';

@Component({
  selector: 'app-team-member-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './teammember-list.html',
  styleUrl: './teammember-list.css'
})
export class TeammemberList implements OnInit {

  private teamMemberService = inject(TeammemberService);
  private teamService = inject(TeamService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  members: TeamMember[] = [];
  teams: Team[] = [];

  loading = false;

  searchText = '';
  teamFilter = 'all';

  // Set when arriving from a Team's detail page (?team=id) — shows a
  // "Back to Team" link and locks the page to that team's roster.
  lockedTeamName: string | null = null;

  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  totalMembers = 0;
  totalTeamsRepresented = 0;

  private searchSubject = new Subject<void>();

  ngOnInit(): void {

    this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
      this.currentPage = 1;
      this.loadMembers();
    });

    // Arrived from a Team's detail page with ?team={id} — pre-apply the filter
    const teamParam = this.route.snapshot.queryParamMap.get('team');
    if (teamParam) {
      this.teamFilter = teamParam;
    }

    this.loadTeams();
    this.loadMembers();
  }

  loadTeams(): void {

    // Used to populate the team filter dropdown
    this.teamService.getTeams(1, 100).subscribe({
      next: (response) => {
        this.teams = response.results;

        if (this.teamFilter !== 'all') {
          const locked = this.teams.find(t => t.id === Number(this.teamFilter));
          this.lockedTeamName = locked ? locked.name : null;
        }

        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  loadMembers(): void {

    this.loading = true;

    const teamId = this.teamFilter !== 'all' ? Number(this.teamFilter) : undefined;

    this.teamMemberService.getTeamMembers(
      this.currentPage,
      this.pageSize,
      this.searchText.trim() || undefined,
      teamId
    ).subscribe({

      next: (response) => {

        this.members = response.results;
        this.totalCount = response.count;
        this.totalMembers = response.count;
        this.totalTeamsRepresented = new Set(this.members.map(m => m.team)).size;

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error(err);
        this.loading = false;
      }

    });

  }

  onSearchInput(): void {
    this.searchSubject.next();
  }

  onFilterChange(): void {
    this.lockedTeamName = null;
    this.currentPage = 1;
    this.loadMembers();
  }

  clearFilters(): void {
    this.searchText = '';
    this.teamFilter = 'all';
    this.lockedTeamName = null;
    this.currentPage = 1;
    this.loadMembers();
  }

  addMember(): void {
    if (this.teamFilter !== 'all') {
      this.router.navigate(['/admin/team-members/add'], { queryParams: { team: this.teamFilter } });
    } else {
      this.router.navigate(['/admin/team-members/add']);
    }
  }

  backToTeam(): void {
    if (this.teamFilter !== 'all') {
      this.router.navigate(['/admin/teams', this.teamFilter]);
    }
  }

  viewMember(id: number): void {
    this.router.navigate(['/admin/team-members', id]);
  }

  editMember(id: number): void {
    this.router.navigate(['/admin/team-members/edit', id]);
  }

  deleteMember(id: number): void {

    Swal.fire({
      title: 'Remove Member?',
      text: 'This will remove the member from the team. This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Remove',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed) return;

      this.teamMemberService.deleteTeamMember(id).subscribe({

        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Removed',
            timer: 1500,
            showConfirmButton: false
          });
          this.loadMembers();
        },

        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.error?.non_field_errors?.[0] || err.error?.message || 'Unable to remove member.'
          });
        }

      });

    });

  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadMembers();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadMembers();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadMembers();
    }
  }

}
