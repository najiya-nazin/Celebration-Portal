import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import Swal from 'sweetalert2';

import { NotificationService } from '../../../services/notification.service';
import { Notification } from '../../../models/notification.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './notification-list.html',
  styleUrl: './notification-list.css'
})
export class NotificationList implements OnInit {

  notifications: Notification[] = [];
  filteredNotifications: Notification[] = [];

  loading = false;

  search = '';

  currentPage = 1;
  pageSize = 5;

  private cdr = inject(ChangeDetectorRef);

  private router = inject(Router);

  constructor(
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {

    this.loading = true;

    this.notificationService.getNotifications().subscribe({

      next: (response) => {
        this.notifications = response.data;
        this.filteredNotifications = [...this.notifications];
        this.currentPage = 1;
        this.loading = false;
        this.notificationService.refreshUnreadCount();
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error(error);
        this.loading = false;
        this.cdr.detectChanges();
      }

    });

  }

  searchNotifications(): void {

    const keyword = this.search.trim().toLowerCase();

    if (!keyword) {
      this.filteredNotifications = [...this.notifications];
    } else {
      this.filteredNotifications = this.notifications.filter(n =>
        n.title.toLowerCase().includes(keyword) ||
        n.created_by_name?.toLowerCase().includes(keyword)
      );
    }

    this.currentPage = 1;

  }

  clearSearch(): void {
    this.search = '';
    this.filteredNotifications = [...this.notifications];
    this.currentPage = 1;
  }

  getRecipientClass(recipient: string): string {

    switch (recipient) {
      case 'ALL': return 'all';
      case 'REGISTERED_USER': return 'user';
      case 'ADMIN': return 'admin';
      default: return '';
    }

  }

  getRecipientLabel(recipient: string): string {
    switch (recipient) {
      case 'ALL': return 'All Users';
      case 'REGISTERED_USER': return 'Participants';
      case 'ADMIN': return 'Admins';
      default: return recipient;
    }
  }

  addNotification(): void {
    this.router.navigate(['/admin/notifications/add']);
  }

  markAsRead(notification: Notification): void {
    if (!notification.id || notification.is_read) return;
    notification.is_read = true;
    this.notificationService.markAsRead(notification.id).subscribe({
      error: () => {
        notification.is_read = false;
        this.cdr.detectChanges();
      }
    });
  }

  markAllRead(): void {
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications = this.notifications.map(n => ({ ...n, is_read: true }));
        this.filteredNotifications = this.filteredNotifications.map(n => ({ ...n, is_read: true }));
        this.cdr.detectChanges();
      }
    });
  }

  get unreadCount(): number {
    return this.notifications.filter(n => !n.is_read).length;
  }

  // ===============================
  // Icon per notification (based on title keywords)
  // ===============================

  getNotificationIcon(title: string): string {

    const value = title?.toLowerCase() || '';

    if (value.includes('program')) return 'campaign';
    if (value.includes('celebrat')) return 'campaign';
    if (value.includes('event') || value.includes('reminder')) return 'event';
    if (value.includes('sponsor')) return 'handshake';

    return 'notifications';
  }

  getNotificationIconClass(title: string): string {

    const value = title?.toLowerCase() || '';

    if (value.includes('program')) return 'icon-green';
    if (value.includes('celebrat')) return 'icon-orange';
    if (value.includes('event') || value.includes('reminder')) return 'icon-green';
    if (value.includes('sponsor')) return 'icon-purple';

    return 'icon-blue';
  }

  deleteNotification(id: number): void {

    Swal.fire({
      title: 'Delete Notification?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed) return;

      this.notificationService.deleteNotification(id).subscribe({

        next: (response) => {

          Swal.fire({
            icon: 'success',
            title: 'Deleted',
            text: response.message,
            timer: 1800,
            showConfirmButton: false
          });

          this.loadNotifications();
          this.notificationService.refreshUnreadCount();
        },

        error: (error) => {

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.error?.message || 'Unable to delete notification.'
          });
        }

      });

    });

  }

  goBack(): void {
  this.router.navigate(['/admin/dashboard']);
}


  // ===============================
  // PAGINATION (client-side)
  // ===============================

  get pagedNotifications(): Notification[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredNotifications.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredNotifications.length / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.currentPage = page;
  }

  previousPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

}
