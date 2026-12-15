import {
  ChangeDetectorRef,
  Component,
  HostListener,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';
import Swal from 'sweetalert2';

import { ContactMessage } from '../../../models/contact.model';
import { ContactService } from '../../../services/contact.service';

@Component({
  selector: 'app-contact-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact-list.html',
  styleUrl: './contact-list.css',
})
export class ContactList implements OnInit {
  private contactService = inject(ContactService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  messages: ContactMessage[] = [];
  selectedMessage: ContactMessage | null = null;

  editStatus = 'Pending';
  editReply = '';
  saving = false;

  loading = false;
  errorMessage = '';

  searchText = '';
  statusFilter = 'all';
  categoryFilter = 'all';

  currentPage = 1;
  pageSize = 8;
  totalCount = 0;

  // Snapshot counts
  statTotal = 0;
  statPending = 0;
  statInProgress = 0;
  statResolved = 0;

  readonly statuses = ['Pending', 'In Progress', 'Resolved'];
  readonly categories = [
    'General',
    'Events & Games',
    'Registration',
    'Sponsorship',
    'Technical',
    'Other',
  ];

  private searchSubject = new Subject<void>();

  ngOnInit(): void {
    this.searchSubject.pipe(debounceTime(350)).subscribe(() => {
      this.currentPage = 1;
      this.loadMessages();
    });

    this.loadMessages();
    this.loadStats();
  }

  loadMessages(): void {
    this.loading = true;
    this.errorMessage = '';

    this.contactService
      .getMessages(
        this.currentPage,
        this.pageSize,
        this.searchText,
        this.statusFilter,
        this.categoryFilter
      )
      .subscribe({
        next: (res) => {
          this.messages = res.data ?? [];
          this.totalCount = res.count ?? this.messages.length;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.messages = [];
          this.totalCount = 0;
          this.loading = false;
          this.errorMessage = 'Unable to load contact inquiries right now.';
          this.cdr.detectChanges();
        },
      });
  }

  loadStats(): void {
    this.contactService.getMessages(1, 50).subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.statTotal = res.count ?? list.length;
        this.statPending = list.filter((m) => m.status === 'Pending').length;
        this.statInProgress = list.filter((m) => m.status === 'In Progress').length;
        this.statResolved = list.filter((m) => m.status === 'Resolved').length;
        this.cdr.detectChanges();
      },
      error: () => {},
    });
  }

  onSearchInput(): void {
    this.searchSubject.next();
  }

  onStatusChange(status: string): void {
    this.statusFilter = status;
    this.currentPage = 1;
    this.loadMessages();
  }

  onCategoryChange(): void {
    this.currentPage = 1;
    this.loadMessages();
  }

  clearFilters(): void {
    this.searchText = '';
    this.statusFilter = 'all';
    this.categoryFilter = 'all';
    this.currentPage = 1;
    this.loadMessages();
  }

  openModal(msg: ContactMessage): void {
    this.selectedMessage = msg;
    this.editStatus = msg.status || 'Pending';
    this.editReply = msg.admin_reply || '';
  }

  closeModal(): void {
    this.selectedMessage = null;
    this.saving = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeModal();
  }

  saveResponse(): void {
    if (!this.selectedMessage?.id || this.saving) return;

    this.saving = true;
    this.contactService
      .updateMessage(this.selectedMessage.id, {
        status: this.editStatus,
        admin_reply: this.editReply.trim(),
      })
      .subscribe({
        next: (res) => {
          this.saving = false;
          const updated = res.data;
          if (this.selectedMessage && updated) {
            this.selectedMessage.status = updated.status;
            this.selectedMessage.admin_reply = updated.admin_reply;
          }
          this.closeModal();
          this.loadMessages();
          this.loadStats();

          Swal.fire({
            icon: 'success',
            title: 'Updated!',
            text: 'Inquiry status and reply saved.',
            timer: 1800,
            showConfirmButton: false,
          });
        },
        error: (err) => {
          this.saving = false;
          Swal.fire({
            icon: 'error',
            title: 'Update Failed',
            text: err.error?.message || 'Unable to update inquiry.',
          });
        },
      });
  }

  deleteMessage(msg: ContactMessage): void {
    if (!msg.id) return;

    Swal.fire({
      title: 'Delete Inquiry?',
      text: `Delete "${msg.subject}" from ${msg.name}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.contactService.deleteMessage(msg.id!).subscribe({
        next: () => {
          if (this.messages.length === 1 && this.currentPage > 1) {
            this.currentPage--;
          }
          this.loadMessages();
          this.loadStats();
          Swal.fire({
            icon: 'success',
            title: 'Deleted',
            text: 'Inquiry deleted successfully.',
            timer: 1600,
            showConfirmButton: false,
          });
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.error?.message || 'Unable to delete inquiry.',
          });
        },
      });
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

  getStatusClass(status?: string): string {
    const val = (status || '').toLowerCase();
    if (val === 'resolved') return 'resolved';
    if (val === 'in progress') return 'in-progress';
    return 'pending';
  }

  goBack(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadMessages();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadMessages();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadMessages();
    }
  }
}
