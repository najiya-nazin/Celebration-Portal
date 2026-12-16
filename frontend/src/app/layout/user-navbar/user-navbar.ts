import {
  ChangeDetectorRef,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Notification as AppNotification } from '../../models/notification.model';
import { NotificationService } from '../../services/notification.service';
import { TokenService } from '../../services/token.service';

interface NavProfile {
  name: string;
  email: string;
  profileImage: string | null;
}

interface NavLink {
  label: string;
  path: string;
  icon: string;
}

@Component({
  selector: 'app-user-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './user-navbar.html',
  styleUrl: './user-navbar.css',
})
export class UserNavbar implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private tokenService = inject(TokenService);
  private notificationService = inject(NotificationService);

  private unreadSub: Subscription | null = null;

  navLinks: NavLink[] = [
    { label: 'Home', path: '/user/dashboard', icon: 'home' },
    { label: 'Games', path: '/user/games', icon: 'score' },
    { label: 'Events', path: '/user/events', icon: 'calendar_month' },
    { label: 'Gallery', path: '/user/gallery', icon: 'photo_library' },
    { label: 'Announcements', path: '/user/announcements', icon: 'campaign' },
    { label: 'Sponsors', path: '/user/sponsors', icon: 'handshake' },
    { label: 'Contact', path: '/user/contact', icon: 'phone' },
  ];

  profile: NavProfile = { name: '', email: '', profileImage: null };

  unreadCount = 0;
  notifications: AppNotification[] = [];
  loadingNotifications = false;
  notificationsOpen = false;
  profileMenuOpen = false;

  ngOnInit(): void {
    this.loadProfile();

    this.unreadSub = this.notificationService.unreadCount$.subscribe((count) => {
      this.unreadCount = count;
      this.cdr.detectChanges();
    });

    this.notificationService.refreshUnreadCount();
  }

  ngOnDestroy(): void {
    this.unreadSub?.unsubscribe();
  }

  loadProfile(): void {
    this.http
      .get<{ success: boolean; user: any }>(
        `${environment.apiUrl}/accounts/profile/`
      )
      .subscribe({
        next: (res) => {
          const u = res.user;
          this.profile = {
            name: `${u.first_name} ${u.last_name}`.trim() || u.email,
            email: u.email,
            profileImage: this.resolveMediaUrl(u.profile_image),
          };
          this.cdr.detectChanges();
        },
        error: () => {
          const cached = this.tokenService.getUser();
          if (cached && !this.profile.name) {
            this.profile = {
              name:
                `${cached.first_name || ''} ${cached.last_name || ''}`.trim() ||
                cached.email ||
                'User',
              email: cached.email || '',
              profileImage: this.resolveMediaUrl(cached.profile_image),
            };
            this.cdr.detectChanges();
          }
        },
      });
  }

  private resolveMediaUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `${environment.mediaUrl}${url}`;
  }

  toggleNotifications(): void {
    this.notificationsOpen = !this.notificationsOpen;
    this.profileMenuOpen = false;

    if (this.notificationsOpen) {
      this.loadRecentNotifications();
    }
  }

  loadRecentNotifications(): void {
    this.loadingNotifications = true;
    this.notificationService.getNotifications().subscribe({
      next: (res) => {
        this.notifications = (res?.data ?? []).slice(0, 5);
        this.loadingNotifications = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingNotifications = false;
        this.cdr.detectChanges();
      },
    });
  }

  openNotification(item: AppNotification): void {
    if (item.id && !item.is_read) {
      item.is_read = true;
      this.notificationService.markAsRead(item.id).subscribe({ error: () => {} });
    }
    this.notificationsOpen = false;
    this.router.navigate(['/user/notifications']);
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

  goToAllNotifications(): void {
    this.notificationsOpen = false;
    this.router.navigate(['/user/notifications']);
  }

  getNotificationIcon(title: string): string {
    const value = (title || '').toLowerCase();
    if (value.includes('program') || value.includes('celebrat')) return 'campaign';
    if (value.includes('event') || value.includes('reminder') || value.includes('match')) return 'event';
    if (value.includes('sponsor')) return 'handshake';
    return 'notifications';
  }

  get initials(): string {
    if (!this.profile.name) return '?';
    return this.profile.name
      .trim()
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  toggleProfileMenu(): void {
    this.profileMenuOpen = !this.profileMenuOpen;
    this.notificationsOpen = false;
  }

  closeProfileMenu(): void {
    this.profileMenuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.profile-menu-wrapper')) {
      this.profileMenuOpen = false;
    }
    if (!target.closest('.notification-menu-wrapper')) {
      this.notificationsOpen = false;
    }
  }

  logout(): void {
    this.closeProfileMenu();
    const refreshToken = this.tokenService.getRefreshToken();

    this.http
      .post(`${environment.apiUrl}/accounts/logout/`, { refresh: refreshToken })
      .subscribe({
        next: () => this.completeLogout(),
        error: () => this.completeLogout(),
      });
  }

  private completeLogout(): void {
    this.tokenService.logout();
    this.router.navigate(['/login']);
  }
}
