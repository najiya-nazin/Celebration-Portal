import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Notification as AppNotification } from '../../models/notification.model';
import { NotificationService } from '../../services/notification.service';
import { TokenService } from '../../services/token.service';

interface QuickRoute {
  label: string;
  keywords: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit, OnDestroy {
  private notificationService = inject(NotificationService);
  private tokenService = inject(TokenService);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  private unreadSub: Subscription | null = null;

  darkMode = false;
  showProfileMenu = false;
  showNotifications = false;
  showSearchResults = false;

  searchQuery = '';
  adminName = 'Admin';

  notifications: AppNotification[] = [];
  unreadCount = 0;
  loadingNotifications = false;

  readonly quickRoutes: QuickRoute[] = [
    { label: 'Dashboard', keywords: 'home overview stats charts', route: '/admin/dashboard', icon: 'dashboard' },
    { label: 'Calendar', keywords: 'schedule dates month', route: '/admin/calendar', icon: 'calendar_month' },
    { label: 'Announcements', keywords: 'news updates notices', route: '/admin/announcements', icon: 'campaign' },
    { label: 'Events', keywords: 'programs competitions cultural', route: '/admin/events', icon: 'event' },
    { label: 'Games', keywords: 'sports tug of war pookkalam', route: '/admin/games', icon: 'sports_esports' },
    { label: 'Teams', keywords: 'groups squads', route: '/admin/teams', icon: 'groups' },
    { label: 'Team Members', keywords: 'players roster', route: '/admin/team-members', icon: 'person_add' },
    { label: 'Matches', keywords: 'fixtures rounds', route: '/admin/matches', icon: 'event_note' },
    { label: 'Scores', keywords: 'points leaderboard results', route: '/admin/scores', icon: 'scoreboard' },
    { label: 'Certificates', keywords: 'awards winners pdf', route: '/admin/certificates', icon: 'workspace_premium' },
    { label: 'Gallery', keywords: 'photos images media', route: '/admin/gallery', icon: 'photo_library' },
    { label: 'Volunteers', keywords: 'helpers coordinators', route: '/admin/volunteers', icon: 'volunteer_activism' },
    { label: 'Sponsors', keywords: 'partners funding', route: '/admin/sponsors', icon: 'handshake' },
    { label: 'Feedback', keywords: 'reviews ratings', route: '/admin/feedback', icon: 'feedback' },
    { label: 'Contact Inquiries', keywords: 'support messages helpdesk', route: '/admin/contact', icon: 'support_agent' },
    { label: 'Notifications', keywords: 'alerts messages push', route: '/admin/notifications', icon: 'notifications' },
    { label: 'Send Notification', keywords: 'create new alert', route: '/admin/notifications/add', icon: 'add_alert' },
    { label: 'Reports', keywords: 'analytics export pdf excel', route: '/admin/reports', icon: 'analytics' },
  ];

  ngOnInit(): void {
    const user = this.tokenService.getUser();
    if (user) {
      const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
      this.adminName = fullName || user.email || 'Admin';
    }

    this.unreadSub = this.notificationService.unreadCount$.subscribe((count) => {
      this.unreadCount = count;
      this.cdr.detectChanges();
    });

    this.notificationService.refreshUnreadCount();
  }

  ngOnDestroy(): void {
    this.unreadSub?.unsubscribe();
  }

  get filteredQuickRoutes(): QuickRoute[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return [];
    return this.quickRoutes
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }

  onSearchFocus(): void {
    if (this.searchQuery.trim()) {
      this.showSearchResults = true;
    }
  }

  onSearchInput(): void {
    this.showSearchResults = this.searchQuery.trim().length > 0;
  }

  submitSearch(): void {
    const matches = this.filteredQuickRoutes;
    if (matches.length > 0) {
      this.navigateToQuickRoute(matches[0].route);
    }
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.showSearchResults = false;
  }

  navigateToQuickRoute(route: string): void {
    this.showSearchResults = false;
    this.searchQuery = '';
    this.router.navigate([route]);
  }

  toggleTheme(): void {
    this.darkMode = !this.darkMode;
    document.body.classList.toggle('dark-theme');
  }

  toggleProfile(): void {
    this.showProfileMenu = !this.showProfileMenu;
    this.showNotifications = false;
    this.showSearchResults = false;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showProfileMenu = false;
    this.showSearchResults = false;

    if (this.showNotifications) {
      this.loadRecentNotifications();
    }
  }

  loadRecentNotifications(): void {
    this.loadingNotifications = true;

    this.notificationService.getNotifications().subscribe({
      next: (response) => {
        this.notifications = (response?.data ?? []).slice(0, 5);
        this.loadingNotifications = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingNotifications = false;
        this.cdr.detectChanges();
      },
    });
  }

  openNotification(notification: AppNotification): void {
    if (notification.id && !notification.is_read) {
      notification.is_read = true;
      this.notificationService.markAsRead(notification.id).subscribe({
        error: () => {},
      });
    }

    this.showNotifications = false;
    this.router.navigate(['/admin/notifications']);
  }

  markAllRead(): void {
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications = this.notifications.map((n) => ({
          ...n,
          is_read: true,
        }));
        this.cdr.detectChanges();
      },
      error: () => {},
    });
  }

  getNotificationIcon(title: string): string {
    const value = (title || '').toLowerCase();
    if (value.includes('program') || value.includes('celebrat')) return 'campaign';
    if (value.includes('event') || value.includes('reminder') || value.includes('match')) return 'event';
    if (value.includes('sponsor')) return 'handshake';
    return 'notifications';
  }

  getRecipientLabel(recipient: string): string {
    if (recipient === 'REGISTERED_USER') return 'Users';
    if (recipient === 'ADMIN') return 'Admins';
    return 'All';
  }

  goToNotifications(): void {
    this.showNotifications = false;
    this.router.navigate(['/admin/notifications']);
  }

  addNotification(): void {
    this.showNotifications = false;
    this.router.navigate(['/admin/notifications/add']);
  }

  logout(): void {
    this.showProfileMenu = false;
    const refresh = this.tokenService.getRefreshToken();
    if (refresh) {
      this.http
        .post(`${environment.apiUrl}/accounts/logout/`, { refresh })
        .subscribe({
          next: () => this.completeLogout(),
          error: () => this.completeLogout(),
        });
    } else {
      this.completeLogout();
    }
  }

  private completeLogout(): void {
    this.tokenService.logout();
    this.router.navigate(['/login']);
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.notification') && !target.closest('.profile')) {
      this.showNotifications = false;
      this.showProfileMenu = false;
    }
    if (!target.closest('.search-wrapper')) {
      this.showSearchResults = false;
    }
  }
}
