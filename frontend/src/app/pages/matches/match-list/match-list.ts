import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';
import Swal from 'sweetalert2';

import { MatchService } from '../../../services/match.service';
import { GameService } from '../../../services/game.service';
import { Match, MatchStatus } from '../../../models/match.model';
import { Game } from '../../../models/game.model';

@Component({
  selector: 'app-match-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './match-list.html',
  styleUrl: './match-list.css'
})
export class MatchList implements OnInit {

  private matchService = inject(MatchService);
  private gameService = inject(GameService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  matches: Match[] = [];
  games: Game[] = [];

  loading = false;

  searchText = '';
  gameFilter = 'all';
  statusFilter = 'all';
  dateFilter = '';

  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  totalMatches = 0;
  scheduledCount = 0;
  liveCount = 0;
  completedCount = 0;

  private searchSubject = new Subject<void>();

  ngOnInit(): void {

    this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
      this.currentPage = 1;
      this.loadMatches();
    });

    this.loadGames();
    this.loadMatches();
    this.loadStats();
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

  loadMatches(): void {

    this.loading = true;

    const gameId = this.gameFilter !== 'all' ? Number(this.gameFilter) : undefined;
    const status = this.statusFilter !== 'all' ? (this.statusFilter as MatchStatus) : undefined;

    this.matchService.getMatches(
      this.currentPage,
      this.pageSize,
      this.searchText.trim() || undefined,
      gameId,
      status,
      undefined,
      this.dateFilter || undefined
    ).subscribe({

      next: (response) => {
        this.matches = response.results;
        this.totalCount = response.count;
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error(err);
        this.loading = false;
      }

    });

  }

  loadStats(): void {

    this.matchService.getMatches(1, 1000).subscribe({
      next: (response) => {

        const all = response.results;

        this.totalMatches = response.count;
        this.scheduledCount = all.filter(m => m.status === 'SCHEDULED').length;
        this.liveCount = all.filter(m => m.status === 'LIVE').length;
        this.completedCount = all.filter(m => m.status === 'COMPLETED').length;

        this.cdr.detectChanges();
      },
      error: () => {}
    });

  }

  onSearchInput(): void {
    this.searchSubject.next();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadMatches();
  }

  clearFilters(): void {
    this.searchText = '';
    this.gameFilter = 'all';
    this.statusFilter = 'all';
    this.dateFilter = '';
    this.currentPage = 1;
    this.loadMatches();
  }

  addMatch(): void {
    this.router.navigate(['/admin/matches/add']);
  }

  viewMatch(id: number): void {
    this.router.navigate(['/admin/matches', id]);
  }

  editMatch(id: number): void {
    this.router.navigate(['/admin/matches/edit', id]);
  }

  deleteMatch(id: number): void {

    Swal.fire({
      title: 'Delete Match?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed) return;

      this.matchService.deleteMatch(id).subscribe({

        next: () => {
          Swal.fire({ icon: 'success', title: 'Deleted', timer: 1500, showConfirmButton: false });
          this.loadMatches();
          this.loadStats();
        },

        error: (err) => {
          Swal.fire('Error', err.error?.message || 'Unable to delete match.', 'error');
        }

      });

    });

  }

  formatTime(time: string): string {
    if (!time) return '';
    return time.substring(0, 5);
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadMatches();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadMatches();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadMatches();
    }
  }

}
