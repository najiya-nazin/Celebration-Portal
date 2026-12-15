import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { Match, MatchStatus } from '../../../models/match.model';
import { Score } from '../../../models/score.model';
import { MatchService } from '../../../services/match.service';
import { ScoreService } from '../../../services/score.service';
import { TeamService } from '../../../services/team.service';
import { TokenService } from '../../../services/token.service';

@Component({
  selector: 'app-user-matches',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-matches.html',
  styleUrl: './user-matches.css',
})
export class UserMatches implements OnInit {
  private matchService = inject(MatchService);
  private teamService = inject(TeamService);
  private scoreService = inject(ScoreService);
  private tokenService = inject(TokenService);
  private cdr = inject(ChangeDetectorRef);

  matches: Match[] = [];
  myTeamIds = new Set<number>();
  scoresByMatchId = new Map<number, Score>();

  loading = false;
  errorMessage = '';

  searchText = '';
  statusFilter: 'ALL' | MatchStatus = 'ALL';
  myMatchesOnly = false;

  currentPage = 1;
  pageSize = 6;

  ngOnInit(): void {
    this.loadSchedule();
  }

  loadSchedule(): void {
    this.loading = true;
    this.errorMessage = '';

    const currentUserId = this.tokenService.getUser()?.id ?? null;

    forkJoin({
      matchesRes: this.matchService.getMatches(1, 100),
      teamsRes: this.teamService.getTeams(1, 100).pipe(
        catchError(() => of({ count: 0, next: null, previous: null, results: [] }))
      ),
      scoresRes: this.scoreService.getScores(1, 100).pipe(
        catchError(() => of({ count: 0, next: null, previous: null, results: [] }))
      ),
    }).subscribe({
      next: ({ matchesRes, teamsRes, scoresRes }) => {
        this.matches = matchesRes.results ?? [];

        this.myTeamIds.clear();
        if (currentUserId) {
          for (const team of teamsRes.results ?? []) {
            const isMember =
              team.captain === currentUserId ||
              (team.members_detail ?? []).some((m) => m.id === currentUserId);
            if (isMember) {
              this.myTeamIds.add(team.id);
            }
          }
        }

        this.scoresByMatchId.clear();
        for (const score of scoresRes.results ?? []) {
          this.scoresByMatchId.set(score.match, score);
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.matches = [];
        this.loading = false;
        this.errorMessage = 'Unable to load match schedule right now.';
        this.cdr.detectChanges();
      },
    });
  }

  isMyMatch(match: Match): boolean {
    return (
      (match.team_a !== null && this.myTeamIds.has(match.team_a)) ||
      (match.team_b !== null && this.myTeamIds.has(match.team_b))
    );
  }

  getScore(matchId: number): Score | undefined {
    return this.scoresByMatchId.get(matchId);
  }

  get filteredMatches(): Match[] {
    const q = this.searchText.trim().toLowerCase();

    return this.matches.filter((m) => {
      const matchesStatus =
        this.statusFilter === 'ALL' || m.status === this.statusFilter;

      const matchesMine = !this.myMatchesOnly || this.isMyMatch(m);

      const matchesSearch =
        !q ||
        (m.game_title || '').toLowerCase().includes(q) ||
        (m.team_a_detail?.name || '').toLowerCase().includes(q) ||
        (m.team_b_detail?.name || '').toLowerCase().includes(q) ||
        (m.venue || '').toLowerCase().includes(q);

      return matchesStatus && matchesMine && matchesSearch;
    });
  }

  get pagedMatches(): Match[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredMatches.slice(start, start + this.pageSize);
  }

  getStatusCount(status: 'ALL' | MatchStatus): number {
    if (status === 'ALL') return this.matches.length;
    return this.matches.filter((m) => m.status === status).length;
  }

  setStatusFilter(status: 'ALL' | MatchStatus): void {
    this.statusFilter = status;
    this.currentPage = 1;
  }

  toggleMyMatches(): void {
    this.myMatchesOnly = !this.myMatchesOnly;
    this.currentPage = 1;
  }

  onSearchChange(): void {
    this.currentPage = 1;
  }

  clearFilters(): void {
    this.searchText = '';
    this.statusFilter = 'ALL';
    this.myMatchesOnly = false;
    this.currentPage = 1;
  }

  getStatusClass(status: string): string {
    const val = (status || '').toUpperCase();
    if (val === 'LIVE') return 'live';
    if (val === 'COMPLETED') return 'completed';
    return 'scheduled';
  }

  get totalPages(): number {
    return Math.ceil(this.filteredMatches.length / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }
}
