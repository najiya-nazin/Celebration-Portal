import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';
import Swal from 'sweetalert2';

import { ScoreService } from '../../../services/score.service';
import { GameService } from '../../../services/game.service';
import { Score } from '../../../models/score.model';
import { Game } from '../../../models/game.model';

@Component({
  selector: 'app-score-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './score-list.html',
  styleUrl: './score-list.css'
})
export class ScoreList implements OnInit {

  private scoreService = inject(ScoreService);
  private gameService = inject(GameService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  scores: Score[] = [];
  games: Game[] = [];

  loading = false;

  searchText = '';
  gameFilter = 'all';

  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  totalScores = 0;
  teamScoreCount = 0;
  individualScoreCount = 0;

  private searchSubject = new Subject<void>();

  ngOnInit(): void {

    this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
      this.currentPage = 1;
      this.loadScores();
    });

    this.loadGames();
    this.loadScores();
  }

  loadGames(): void {

    // Used to populate the game filter dropdown
    this.gameService.getGames(1, 100).subscribe({
      next: (response) => {
        this.games = response.results;
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  loadScores(): void {

    this.loading = true;

    const gameId = this.gameFilter !== 'all' ? Number(this.gameFilter) : undefined;

    this.scoreService.getScores(
      this.currentPage,
      this.pageSize,
      this.searchText.trim() || undefined,
      gameId
    ).subscribe({

      next: (response) => {

        this.scores = response.results;
        this.totalCount = response.count;
        this.totalScores = response.count;

        this.teamScoreCount = this.scores.filter(
          s => s.team_a_score !== null && s.team_b_score !== null
        ).length;

        this.individualScoreCount = this.scores.filter(
          s => s.player_score !== null
        ).length;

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
    this.loadScores();
  }

  clearFilters(): void {
    this.searchText = '';
    this.gameFilter = 'all';
    this.currentPage = 1;
    this.loadScores();
  }

  addScore(): void {
    this.router.navigate(['/admin/scores/add']);
  }

  viewScore(id: number): void {
    this.router.navigate(['/admin/scores', id]);
  }

  editScore(id: number): void {
    this.router.navigate(['/admin/scores/edit', id]);
  }

  deleteScore(id: number): void {

    Swal.fire({
      title: 'Delete Score?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed) return;

      this.scoreService.deleteScore(id).subscribe({

        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Deleted',
            timer: 1500,
            showConfirmButton: false
          });
          this.loadScores();
        },

        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.error?.message || 'Unable to delete score.'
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
    this.loadScores();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadScores();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadScores();
    }
  }

}
