import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Match } from '../../../models/match.model';
import { Team } from '../../../models/team.model';
import { MatchService } from '../../../services/match.service';
import { TeamService } from '../../../services/team.service';
import { TokenService } from '../../../services/token.service';

@Component({
  selector: 'app-user-team',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user-team.html',
  styleUrl: './user-team.css',
})
export class UserTeam implements OnInit {
  private teamService = inject(TeamService);
  private matchService = inject(MatchService);
  private tokenService = inject(TokenService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  currentUserId: number | null = null;

  allTeams: Team[] = [];
  selectedTeam: Team | null = null;
  teamMatches: Match[] = [];

  loading = false;
  loadingMatches = false;
  errorMessage = '';

  activeTab: 'my' | 'all' = 'my';
  searchText = '';

  private requestedTeamId: number | null = null;

  ngOnInit(): void {
    this.currentUserId = this.tokenService.getUser()?.id ?? null;

    this.route.paramMap.subscribe((params) => {
      const rawId = params.get('id');
      this.requestedTeamId = rawId ? Number(rawId) : null;
      if (this.allTeams.length > 0) {
        this.applyInitialSelection();
      }
    });

    this.loadTeams();
  }

  loadTeams(): void {
    this.loading = true;
    this.errorMessage = '';

    this.teamService.getTeams(1, 100).subscribe({
      next: (res) => {
        this.allTeams = res.results ?? [];
        this.loading = false;
        this.applyInitialSelection();
        this.cdr.detectChanges();
      },
      error: () => {
        this.allTeams = [];
        this.loading = false;
        this.errorMessage = 'Unable to load teams right now.';
        this.cdr.detectChanges();
      },
    });
  }

  private applyInitialSelection(): void {
    if (this.requestedTeamId) {
      const target = this.allTeams.find((t) => t.id === this.requestedTeamId);
      if (target) {
        this.activeTab = this.isMyTeam(target) ? 'my' : 'all';
        this.selectTeam(target);
        return;
      }
    }

    const mine = this.myTeams;
    if (mine.length > 0) {
      this.activeTab = 'my';
      this.selectTeam(mine[0]);
    } else if (this.allTeams.length > 0) {
      this.activeTab = 'my';
      this.selectedTeam = null;
    }
  }

  isMyTeam(team: Team): boolean {
    if (!this.currentUserId) return false;
    if (team.captain === this.currentUserId) return true;
    return (team.members_detail ?? []).some((m) => m.id === this.currentUserId);
  }

  isCaptain(team: Team): boolean {
    return !!this.currentUserId && team.captain === this.currentUserId;
  }

  get myTeams(): Team[] {
    return this.allTeams.filter((t) => this.isMyTeam(t));
  }

  get displayedTeams(): Team[] {
    const base = this.activeTab === 'my' ? this.myTeams : this.allTeams;
    const q = this.searchText.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.game_title.toLowerCase().includes(q) ||
        (t.captain_detail?.name || '').toLowerCase().includes(q)
    );
  }

  setTab(tab: 'my' | 'all'): void {
    this.activeTab = tab;
    const list = this.displayedTeams;
    if (list.length > 0 && (!this.selectedTeam || !list.some((t) => t.id === this.selectedTeam?.id))) {
      this.selectTeam(list[0]);
    } else if (list.length === 0) {
      this.selectedTeam = null;
      this.teamMatches = [];
    }
  }

  selectTeam(team: Team): void {
    this.selectedTeam = team;
    this.loadTeamMatches(team.id);
  }

  loadTeamMatches(teamId: number): void {
    this.loadingMatches = true;
    this.matchService.getMatches(1, 20, undefined, undefined, undefined, teamId).subscribe({
      next: (res) => {
        this.teamMatches = res.results ?? [];
        this.loadingMatches = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.teamMatches = [];
        this.loadingMatches = false;
        this.cdr.detectChanges();
      },
    });
  }

  getInitials(name?: string): string {
    if (!name) return '?';
    return name
      .trim()
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  getCapacityPercent(team: Team): number {
    if (!team.team_size_limit) return 100;
    return Math.min(100, Math.round((team.member_count / team.team_size_limit) * 100));
  }

  getMatchStatusClass(status: string): string {
    const val = (status || '').toUpperCase();
    if (val === 'LIVE') return 'live';
    if (val === 'COMPLETED') return 'completed';
    return 'scheduled';
  }
}
