import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';
import Swal from 'sweetalert2';

import { GameService } from '../../../services/game.service';
import { Game } from '../../../models/game.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-game-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './game-list.html',
  styleUrl: './game-list.css'
})
export class GameList implements OnInit {

  private gameService = inject(GameService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  mediaUrl = environment.mediaUrl;

  games: Game[] = [];

  loading = false;

  searchText = '';
  statusFilter = 'all';
  participationFilter = 'all';

  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  private searchSubject = new Subject<void>();

  ngOnInit(): void {

    this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
      this.currentPage = 1;
      this.loadGames();
    });

    this.loadGames();
    this.loadStats();
  }

  loadGames(): void {

    this.loading = true;

    this.gameService.getGames(
      this.currentPage,
      this.pageSize,
      this.searchText.trim() || undefined,
      this.statusFilter,
      this.participationFilter
    ).subscribe({

      next: (response) => {
        this.games = response.results;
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

  onSearchInput(): void {
    this.searchSubject.next();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadGames();
  }

  clearFilters(): void {
    this.searchText = '';
    this.statusFilter = 'all';
    this.participationFilter = 'all';
    this.currentPage = 1;
    this.loadGames();
  }

  addGame(): void {
    this.router.navigate(['/admin/games/add']);
  }

  viewGame(id: number): void {
    this.router.navigate(['/admin/games', id]);
  }

  editGame(id: number): void {
    this.router.navigate(['/admin/games/edit', id]);
  }

  deleteGame(id: number): void {

    Swal.fire({
      title: 'Delete Game?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed) return;

      this.gameService.deleteGame(id).subscribe({

        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Deleted',
            timer: 1500,
            showConfirmButton: false
          });
          this.loadGames();
          this.loadStats();
        },

        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.error?.message || 'Unable to delete game.'
          });
        }

      });

    });

  }

  getImageUrl(image: string | null | undefined): string {

    if (!image) return '';

    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }

    return this.mediaUrl + image;
  }

  // ==========================
  // STATS
  // ==========================

  totalGames = 0;
  individualCount = 0;
  teamCount = 0;
  upcomingCount = 0;

  loadStats(): void {

    this.gameService.getGames(1, 1000).subscribe({
      next: (response) => {
        const all = response.results;

        this.totalGames = response.count;
        this.individualCount = all.filter(g => g.participation_type === 'Individual').length;
        this.teamCount = all.filter(g => g.participation_type === 'Team').length;
        this.upcomingCount = all.filter(g => g.status === 'Upcoming').length;

        this.cdr.detectChanges();
      },
      error: () => {}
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
    this.loadGames();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadGames();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadGames();
    }
  }

}
