import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Notification } from '../../../models/notification.model';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-user-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-notifications.html',
  styleUrl: './user-notifications.css',
})
export class UserNotifications implements OnInit {
  private notificationService = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);

  notifications: Notification[] = [];

  loading = false;
  markingAll = false;
  errorMessage = '';

  searchText = '';
  readFilter: 'all' | 'unread' | 'read' = 'all';

  currentPage = 1;
  pageSize = 6;

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.loading = true;
    this.errorMessage = '';

    this.notificationService.getNotifications().subscribe({
      next: (res) => {
        this.notifications = res?.data ?? [];
        this.loading = false;
        this.currentPage = 1;
        this.notificationService.refreshUnreadCount();
        this.cdr.detectChanges();
      },
      error: () => {
        this.notifications = [];
        this.loading = false;
        this.errorMessage = 'Unable to load notifications right now.';
        this.cdr.detectChanges();
      },
    });
  }

  get unreadCount(): number {
    return this.notifications.filter((n) => !n.is_read).length;
  }

  get readCount(): number {
    return this.notifications.filter((n) => !!n.is_read).length;
  }

  get filteredNotifications(): Notification[] {
    const query = this.searchText.trim().toLowerCase();

    return this.notifications.filter((n) => {
      const matchesFilter =
        this.readFilter === 'all' ||
        (this.readFilter === 'unread' && !n.is_read) ||
        (this.readFilter === 'read' && !!n.is_read);

      const matchesSearch =
        !query ||
        n.title.toLowerCase().includes(query) ||
        n.message.toLowerCase().includes(query) ||
        (n.created_by_name || '').toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }

  get pagedNotifications(): Notification[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredNotifications.slice(start, start + this.pageSize);
  }

  setFilter(filter: 'all' | 'unread' | 'read'): void {
    this.readFilter = filter;
    this.currentPage = 1;
  }

  onSearchChange(): void {
    this.currentPage = 1;
  }

  clearFilters(): void {
    this.searchText = '';
    this.readFilter = 'all';
    this.currentPage = 1;
  }

  markAsRead(item: Notification, event?: Event): void {
    event?.stopPropagation();
    if (!item.id || item.is_read) return;

    item.is_read = true;
    this.notificationService.markAsRead(item.id).subscribe({
      error: () => {
        item.is_read = false;
        this.cdr.detectChanges();
      },
    });
  }

  markAllAsRead(): void {
    if (this.unreadCount === 0 || this.markingAll) return;

    this.markingAll = true;
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications = this.notifications.map((n) => ({
          ...n,
          is_read: true,
        }));
        this.markingAll = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.markingAll = false;
        this.cdr.detectChanges();
      },
    });
  }

  getNotificationIcon(title: string): string {
    const value = (title || '').toLowerCase();
    if (value.includes('program') || value.includes('celebrat')) return 'campaign';
    if (value.includes('event') || value.includes('reminder') || value.includes('match')) return 'event';
    if (value.includes('sponsor')) return 'handshake';
    return 'notifications';
  }

  getNotificationIconClass(title: string): string {
    const value = (title || '').toLowerCase();
    if (value.includes('program') || value.includes('event') || value.includes('reminder')) return 'icon-green';
    if (value.includes('celebrat') || value.includes('match')) return 'icon-orange';
    if (value.includes('sponsor')) return 'icon-purple';
    return 'icon-blue';
  }

  getAudienceLabel(recipient: string): string {
    if (recipient === 'REGISTERED_USER') return 'Participants';
    if (recipient === 'ADMIN') return 'Admins';
    return 'All Users';
  }

  get totalPages(): number {
    return Math.ceil(this.filteredNotifications.length / this.pageSize) || 1;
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
