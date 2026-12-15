import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';
import Swal from 'sweetalert2';

import { TeamService } from '../../../services/team.service';
import { GameService } from '../../../services/game.service';
import { Team } from '../../../models/team.model';
import { Game } from '../../../models/game.model';

@Component({
  selector: 'app-team-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './team-list.html',
  styleUrl: './team-list.css'
})
export class TeamList implements OnInit {

  private teamService = inject(TeamService);
  private gameService = inject(GameService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  teams: Team[] = [];
  teamGames: Game[] = [];

  loading = false;

  searchText = '';
  gameFilter = 'all';

  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  totalTeams = 0;
  totalMembers = 0;

  private searchSubject = new Subject<void>();

  ngOnInit(): void {

    this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
      this.currentPage = 1;
      this.loadTeams();
    });

    this.loadTeamGames();
    this.loadTeams();
  }

  loadTeamGames(): void {

    // Only team-type games are relevant for the filter dropdown
    this.gameService.getGames(1, 100, undefined, undefined, 'Team').subscribe({
      next: (response) => {
        this.teamGames = response.results;
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  loadTeams(): void {

    this.loading = true;

    const gameId = this.gameFilter !== 'all' ? Number(this.gameFilter) : undefined;

    this.teamService.getTeams(
      this.currentPage,
      this.pageSize,
      this.searchText.trim() || undefined,
      gameId
    ).subscribe({

      next: (response) => {

        this.teams = response.results;
        this.totalCount = response.count;
        this.totalTeams = response.count;
        this.totalMembers = this.teams.reduce((sum, t) => sum + t.member_count, 0);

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
    this.currentPage = 1;
    this.loadTeams();
  }

  clearFilters(): void {
    this.searchText = '';
    this.gameFilter = 'all';
    this.currentPage = 1;
    this.loadTeams();
  }

  addTeam(): void {
    this.router.navigate(['/admin/teams/add']);
  }

  viewTeam(id: number): void {
    this.router.navigate(['/admin/teams', id]);
  }

  editTeam(id: number): void {
    this.router.navigate(['/admin/teams/edit', id]);
  }

  deleteTeam(id: number): void {

    Swal.fire({
      title: 'Delete Team?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed) return;

      this.teamService.deleteTeam(id).subscribe({

        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Deleted',
            timer: 1500,
            showConfirmButton: false
          });
          this.loadTeams();
        },

        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.error?.message || 'Unable to delete team.'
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
    this.loadTeams();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadTeams();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadTeams();
    }
  }

}
