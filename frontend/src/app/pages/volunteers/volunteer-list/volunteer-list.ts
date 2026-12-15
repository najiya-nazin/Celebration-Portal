import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Subject, debounceTime } from 'rxjs';

import { VolunteerService } from '../../../services/volunteer.service';
import { Volunteer } from '../../../models/volunteer.mode';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-volunteer-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './volunteer-list.html',
  styleUrl: './volunteer-list.css'
})
export class VolunteerList implements OnInit {

  private volunteerService = inject(VolunteerService);
  private toastr = inject(ToastrService);
  private cdr = inject(ChangeDetectorRef);

  volunteers: Volunteer[] = [];

  loading = false;

  selectedStatus = '';
  searchText = '';

  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  mediaUrl = environment.mediaUrl;

  private searchSubject = new Subject<void>();

  ngOnInit(): void {

  this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
    this.currentPage = 1;
    this.loadVolunteers();
  });

  this.loadVolunteers();
  this.loadStats();
}

  loadVolunteers(): void {

    this.loading = true;

    this.volunteerService
      .getVolunteers(
        this.selectedStatus,
        this.searchText.trim() || undefined,
        this.currentPage,
        this.pageSize
      )
      .subscribe({

        next: (response) => {

          this.volunteers = response.results;
          this.totalCount = response.count;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (err) => {

          console.error(err);

          this.loading = false;

          this.toastr.error(
            'Unable to load volunteers.'
          );
        }

      });
  }

  onSearchInput(): void {
    this.searchSubject.next();
  }

  onStatusChange(): void {
    this.currentPage = 1;
    this.loadVolunteers();
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.loadVolunteers();
  }

  clearFilters(): void {
    this.selectedStatus = '';
    this.searchText = '';
    this.currentPage = 1;
    this.loadVolunteers();
  }

  approve(id: number): void {

    this.volunteerService
      .updateVolunteerStatus(id, 'Approved')
      .subscribe({

        next: () => {

          this.toastr.success(
            'Volunteer approved.'
          );

          this.loadVolunteers();
          this.loadStats();
        },

        error: () => {

          this.toastr.error(
            'Failed to approve volunteer.'
          );
        }

      });
  }

  reject(id: number): void {

    this.volunteerService
      .updateVolunteerStatus(id, 'Rejected')
      .subscribe({

        next: () => {

          this.toastr.success(
            'Volunteer rejected.'
          );

          this.loadVolunteers();
          this.loadStats();
        },

        error: () => {

          this.toastr.error(
            'Failed to reject volunteer.'
          );
        }

      });
  }

  // =====================================================
  // PROFILE IMAGE
  // =====================================================

  getProfileImage(image: string | null | undefined): string {

    if (!image) {
      return '';
    }

    if (
      image.startsWith('http://') ||
      image.startsWith('https://')
    ) {
      return image;
    }

    return this.mediaUrl + image;
  }

  getInitials(name: string): string {

    if (!name) {
      return '?';
    }

    return name
      .trim()
      .split(' ')
      .filter(Boolean)
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  getAvatarColor(name: string): string {

    const colors = [
      '#0B4F2F',
      '#D97706',
      '#2563EB',
      '#7C3AED',
      '#DC2626',
      '#0891B2'
    ];

    if (!name) {
      return colors[0];
    }

    const index = name
      .split('')
      .reduce(
        (sum, char) =>
          sum + char.charCodeAt(0),
        0
      ) % colors.length;

    return colors[index];
  }

  imageError(event: Event): void {

    const img =
      event.target as HTMLImageElement;

    img.style.display = 'none';

    const fallback =
      img.nextElementSibling as HTMLElement;

    if (fallback) {
      fallback.style.display = 'flex';
    }
  }

  getRoleIcon(role: string): string {

    const value = role?.toLowerCase() || '';

    if (value.includes('food')) return 'restaurant';
    if (value.includes('photo')) return 'photo_camera';
    if (value.includes('game')) return 'sports_esports';
    if (value.includes('cultural')) return 'celebration';
    if (value.includes('stage')) return 'mic';
    if (value.includes('technical')) return 'computer';
    if (value.includes('security')) return 'security';
    if (value.includes('registration')) return 'how_to_reg';

    return 'volunteer_activism';
  }

  // =====================================================
  // STATISTICS (from the current unfiltered snapshot —
  // since the main list is now paginated, these stats
  // are computed from a small dedicated call)
  // =====================================================

  totalCount_all = 0;
  pendingCount = 0;
  approvedCount = 0;
  rejectedCount = 0;

  loadStats(): void {

    this.volunteerService.getVolunteers('', undefined, 1, 1000).subscribe({
      next: (response) => {
        const all = response.results;

        this.totalCount_all = response.count;
        this.pendingCount = all.filter(v => v.status === 'Pending').length;
        this.approvedCount = all.filter(v => v.status === 'Approved').length;
        this.rejectedCount = all.filter(v => v.status === 'Rejected').length;

        this.cdr.detectChanges();
      },
      error: () => {
        // fail silently, main table still works
      }
    });
  }

  // =====================================================
  // PAGINATION
  // =====================================================

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadVolunteers();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadVolunteers();
    }
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadVolunteers();
  }

}
