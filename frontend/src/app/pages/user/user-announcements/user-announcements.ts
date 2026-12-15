import {
  ChangeDetectorRef,
  Component,
  HostListener,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Announcement } from '../../../models/announcement.model';
import { AnnouncementServiceTs } from '../../../services/announcement.service';

@Component({
  selector: 'app-user-announcements',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-announcements.html',
  styleUrl: './user-announcements.css',
})
export class UserAnnouncements implements OnInit {
  private announcementService = inject(AnnouncementServiceTs);
  private cdr = inject(ChangeDetectorRef);

  mediaUrl = environment.mediaUrl;

  announcements: Announcement[] = [];
  selectedAnnouncement: Announcement | null = null;

  loading = false;
  errorMessage = '';

  searchText = '';
  currentPage = 1;
  pageSize = 5;
  totalCount = 0;

  private searchSubject = new Subject<void>();

  ngOnInit(): void {
    this.searchSubject.pipe(debounceTime(350)).subscribe(() => {
      this.currentPage = 1;
      this.loadAnnouncements();
    });

    this.loadAnnouncements();
  }

  loadAnnouncements(): void {
    this.loading = true;
    this.errorMessage = '';

    this.announcementService
      .getAnnouncements(this.currentPage, this.searchText, 'active')
      .subscribe({
        next: (response) => {
          this.announcements = response.data ?? [];
          this.totalCount = response.count ?? this.announcements.length;
          this.pageSize = response.page_size ?? 5;
          this.currentPage = response.current_page ?? this.currentPage;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.announcements = [];
          this.totalCount = 0;
          this.loading = false;
          this.errorMessage = 'Unable to load announcements right now.';
          this.cdr.detectChanges();
        },
      });
  }

  onSearchInput(): void {
    this.searchSubject.next();
  }

  clearSearch(): void {
    this.searchText = '';
    this.currentPage = 1;
    this.loadAnnouncements();
  }

  openDetail(item: Announcement): void {
    this.selectedAnnouncement = item;
  }

  closeDetail(): void {
    this.selectedAnnouncement = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeDetail();
  }

  getImageUrl(image: string | null | undefined): string {
    if (!image) return '';
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }
    return this.mediaUrl + image;
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.loadAnnouncements();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadAnnouncements();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadAnnouncements();
    }
  }
}
