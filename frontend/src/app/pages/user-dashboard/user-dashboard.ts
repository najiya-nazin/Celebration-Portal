import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { UserDashboardService } from '../../services/user-dashboard.service';
import { UserDashboardData } from '../../models/user-dashboard.model';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './user-dashboard.html',
  styleUrl: './user-dashboard.css'
})
export class UserDashboard implements OnInit, OnDestroy {

  private dashboardService = inject(UserDashboardService);
  private cdr = inject(ChangeDetectorRef);

  dashboard: UserDashboardData | null = null;
  loading = true;

  // Countdown
  countdownDays = '00';
  countdownHours = '00';
  countdownMinutes = '00';
  countdownSeconds = '00';

  private countdownTimer: any = null;

  ngOnInit(): void {
    this.loadDashboard();
  }

  ngOnDestroy(): void {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
    }
  }

  loadDashboard(): void {

  this.dashboardService.getDashboard().subscribe({

    next: (response) => {

      console.log(
        '[UserDashboard] FULL API response:',
        response
      );

      console.log(
        '[UserDashboard] API data:',
        response.data
      );

      console.log(
        '[UserDashboard] Countdown:',
        response.data?.onam_countdown
      );

      this.dashboard = response.data;

      this.loading = false;

      if (this.dashboard?.onam_countdown) {

        this.startCountdown(
          this.dashboard.onam_countdown
        );

      } else {

        console.error(
          '[UserDashboard] onam_countdown is missing from response.data'
        );

      }

      this.cdr.detectChanges();
    },

    error: (err) => {

      console.error(
        '[UserDashboard] Dashboard API error:',
        err
      );

      this.loading = false;
    }

  });
}

  startCountdown(targetIso: string): void {

  // Clear any previous timer
  if (this.countdownTimer) {
    clearInterval(this.countdownTimer);
    this.countdownTimer = null;
  }

  if (!targetIso) {
    console.warn('[UserDashboard] Countdown target is missing.');
    return;
  }

  const target = new Date(targetIso).getTime();

  if (Number.isNaN(target)) {
    console.error(
      '[UserDashboard] Invalid countdown target:',
      targetIso
    );
    return;
  }

  const updateCountdown = () => {

    const now = Date.now();

    const difference = target - now;

    if (difference <= 0) {

      this.countdownDays = '00';
      this.countdownHours = '00';
      this.countdownMinutes = '00';
      this.countdownSeconds = '00';

      if (this.countdownTimer) {
        clearInterval(this.countdownTimer);
        this.countdownTimer = null;
      }

      this.cdr.detectChanges();

      return;
    }

    const totalSeconds = Math.floor(
      difference / 1000
    );

    const days = Math.floor(
      totalSeconds / 86400
    );

    const hours = Math.floor(
      (totalSeconds % 86400) / 3600
    );

    const minutes = Math.floor(
      (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    this.countdownDays =
      String(days).padStart(2, '0');

    this.countdownHours =
      String(hours).padStart(2, '0');

    this.countdownMinutes =
      String(minutes).padStart(2, '0');

    this.countdownSeconds =
      String(seconds).padStart(2, '0');

    this.cdr.detectChanges();
  };

  // Immediately calculate
  updateCountdown();

  // Then update every second
  this.countdownTimer = setInterval(
    updateCountdown,
    1000
  );
}

  getInitials(name: string): string {
    if (!name) return '?';
    return name.trim().split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  getStatusClass(status: string): string {
    const value = status?.toLowerCase() || '';
    if (value.includes('confirm') || value.includes('live') || value.includes('complet')) return 'confirmed';
    if (value.includes('pending') || value.includes('schedul')) return 'pending';
    if (value.includes('cancel')) return 'cancelled';
    return 'pending';
  }

  // ---------------------------------------------------------------
  // Safe accessors — computed here instead of inline in the template
  // so a missing/blank field never throws mid-render and silently
  // blanks out the rest of the page. Each falls back to a sane
  // default instead of undefined.
  // ---------------------------------------------------------------

  get firstName(): string {
    const name = this.dashboard?.user_name?.trim();
    if (!name) return 'there';
    return name.split(' ')[0] || name;
  }

  get gamesRegistered(): number {
    return this.dashboard?.cards?.games_registered ?? 0;
  }

  get upcomingMatchesCount(): number {
    return this.dashboard?.cards?.upcoming_matches ?? 0;
  }

  get certificatesEarned(): number {
    return this.dashboard?.cards?.certificates_earned ?? 0;
  }

  get registrations() {
    return this.dashboard?.my_registrations ?? [];
  }

  get upcomingMatches() {
    return this.dashboard?.upcoming_matches ?? [];
  }

  get announcements() {
    return this.dashboard?.latest_announcements ?? [];
  }
}
