import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { GameService } from '../../../services/game.service';
import { Game } from '../../../models/game.model';



@Component({
  selector: 'app-user-games',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './user-games.html',
  styleUrl: './user-games.css'
})
export class UserGames implements OnInit {

  private gameService = inject(GameService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  games: Game[] = [];

  loading = true;
  error = false;

  searchTerm = '';

  selectedParticipation = 'all';

  currentPage = 1;
  pageSize = 12;

  totalGames = 0;
  totalPages = 1;

  participationFilters = [
    {
      label: 'All',
      value: 'all',
      icon: 'grid_view'
    },
    {
      label: 'Team',
      value: 'Team',
      icon: 'groups'
    },
    {
      label: 'Individual',
      value: 'Individual',
      icon: 'person'
    }
  ];

  ngOnInit(): void {
    this.loadGames();
  }


  // =========================================================
  // LOAD GAMES
  // =========================================================

  loadGames(): void {

    this.loading = true;
    this.error = false;

    this.gameService.getGames(
      this.currentPage,
      this.pageSize,
      this.searchTerm,
      'Upcoming',
      this.selectedParticipation
    ).subscribe({

      next: (response) => {

        this.games = response.results || [];

        this.totalGames = response.count || 0;

        this.totalPages =
          Math.max(
            1,
            Math.ceil(this.totalGames / this.pageSize)
          );

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error(
          'Games loading error:',
          err
        );

        this.loading = false;
        this.error = true;
      }

    });
  }


  // =========================================================
  // SEARCH
  // =========================================================

  onSearch(): void {

    this.currentPage = 1;

    this.loadGames();
  }


  // =========================================================
  // PARTICIPATION FILTER
  // =========================================================

  selectParticipation(
    value: string
  ): void {

    this.selectedParticipation = value;

    this.currentPage = 1;

    this.loadGames();
  }


  // =========================================================
  // CLEAR SEARCH
  // =========================================================

  clearSearch(): void {

    this.searchTerm = '';

    this.currentPage = 1;

    this.loadGames();
  }


  // =========================================================
  // REGISTER
  // =========================================================

  registerGame(game: Game): void {

  if (!game.id) {
    return;
  }

  if (game.status !== 'Upcoming') {
    return;
  }

  this.gameService.registerGame(game.id).subscribe({

    next: (response) => {

      console.log(
        'Game registration successful:',
        response
      );

      alert(
        `You have successfully registered for ${game.title}!`
      );

      this.loadGames();

    },

    error: (err) => {

      console.error(
        'Game registration failed:',
        err
      );

      const message =
        err?.error?.message ||
        err?.error?.detail ||
        'Unable to register for this game.';

      alert(message);

    }

  });

}


  // =========================================================
  // GAME ICON
  // =========================================================

  getGameIcon(
    participationType: string
  ): string {

    if (
      participationType === 'Team'
    ) {
      return 'groups';
    }

    return 'sports_esports';
  }


  // =========================================================
  // STATUS
  // =========================================================

  getStatusClass(
    status: string
  ): string {

    return status
      ?.toLowerCase()
      .replace(/\s+/g, '-') || '';
  }


  // =========================================================
  // DATE
  // =========================================================

  formatDate(
    date: string
  ): string {

    if (!date) {
      return '';
    }

    const value = new Date(date);

    return value.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }
    );
  }


  // =========================================================
  // TIME
  // =========================================================

  formatTime(
    time: string
  ): string {

    if (!time) {
      return '';
    }

    const parts = time.split(':');

    const hour = Number(parts[0]);
    const minute = Number(parts[1]);

    const date = new Date();

    date.setHours(
      hour,
      minute,
      0,
      0
    );

    return date.toLocaleTimeString(
      'en-US',
      {
        hour: 'numeric',
        minute: '2-digit'
      }
    );
  }


  // =========================================================
  // TRACK BY
  // =========================================================

  trackByGameId(
    index: number,
    game: Game
  ): number {

    return game.id;
  }


  // =========================================================
  // PAGINATION
  // =========================================================

  goToPage(
    page: number
  ): void {

    if (
      page < 1 ||
      page > this.totalPages
    ) {
      return;
    }

    this.currentPage = page;

    this.loadGames();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }


  get pages(): number[] {

    return Array.from(
      { length: this.totalPages },
      (_, i) => i + 1
    );
  }

}
