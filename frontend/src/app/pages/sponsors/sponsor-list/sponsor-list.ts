import {
  Component,
  ChangeDetectorRef,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';

import { SponsorService } from '../../../services/sponsor.service';
import {
  Sponsor
} from '../../../models/sponsor.model';

import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-sponsor-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule
  ],
  templateUrl: './sponsor-list.html',
  styleUrl: './sponsor-list.css'
})
export class SponsorList implements OnInit {

  sponsors: Sponsor[] = [];

  search = '';
  level = '';
  status = '';

  loading = false;

  currentPage = 1;
  pageSize = 5;
  totalCount = 0;

  mediaUrl = environment.mediaUrl;

  // =============================
  // Preview Modal
  // =============================

  showPreview = false;
  selectedSponsor: Sponsor | null = null;

  private cdr = inject(ChangeDetectorRef);

  constructor(
    private sponsorService: SponsorService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadSponsors();
  }

  // =============================
  // Load Sponsors
  // =============================

    loadSponsors(): void {

  this.loading = true;

  this.sponsorService.getSponsors(
    this.search,
    this.level,
    this.status,
    this.currentPage,
    this.pageSize
  ).subscribe({

    next: (response) => {

      this.sponsors = response.results || [];

      this.totalCount = response.count;

      this.loading = false;

      this.cdr.detectChanges();

    },

    error: (err) => {

      console.error(
        'Error loading sponsors:',
        err
      );

      this.sponsors = [];

      this.totalCount = 0;

      this.loading = false;

      this.cdr.detectChanges();

    }

  });

}

  // =============================
  // Search
  // =============================

onSearchChange(): void {

  this.currentPage = 1;

  this.loadSponsors();

}


onFilterChange(): void {

  this.currentPage = 1;

  this.loadSponsors();

}


clearSearch(): void {

  this.search = '';

  this.currentPage = 1;

  this.loadSponsors();

}

  // =============================
  // Edit
  // =============================

  editSponsor(id: number): void {

    this.router.navigate([
      '/admin/sponsors/edit',
      id
    ]);

  }

  // =============================
  // Delete
  // =============================

  deleteSponsor(id: number): void {

    Swal.fire({
      title: 'Delete Sponsor?',
      text: 'Are you sure you want to delete this sponsor?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel'
    }).then((result) => {

      if (!result.isConfirmed) {
        return;
      }

      this.sponsorService
        .deleteSponsor(id)
        .subscribe({

          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Deleted!',
              text: 'Sponsor deleted successfully.',
              timer: 1600,
              showConfirmButton: false
            });
            this.loadSponsors();
          },

          error: (err) => {
            console.error('Delete sponsor error:', err);
            Swal.fire({
              icon: 'error',
              title: 'Delete Failed',
              text: 'Failed to delete sponsor.'
            });
          }

        });

    });

  }

  // =============================
// PAGINATION
// =============================

get totalPages(): number {

  return Math.ceil(
    this.totalCount / this.pageSize
  ) || 1;

}


get pageNumbers(): number[] {

  return Array.from(
    { length: this.totalPages },
    (_, i) => i + 1
  );

}


previousPage(): void {

  if (this.currentPage > 1) {

    this.currentPage--;

    this.loadSponsors();

  }

}


nextPage(): void {

  if (this.currentPage < this.totalPages) {

    this.currentPage++;

    this.loadSponsors();

  }

}


goToPage(page: number): void {

  this.currentPage = page;

  this.loadSponsors();

}

  // =============================
  // Preview
  // =============================

  openPreview(sponsor: Sponsor): void {

    this.selectedSponsor = sponsor;
    this.showPreview = true;

  }

  closePreview(): void {

    this.showPreview = false;
    this.selectedSponsor = null;

  }

  // =============================
  // Media Type
  // =============================

  getMediaUrl(path: string | null | undefined): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    return this.mediaUrl + path;
  }

  isImage(
    file: string | null | undefined
  ): boolean {

    if (!file) return false;

    const ext =
      file
        .split('.')
        .pop()
        ?.toLowerCase();

    return [
      'jpg',
      'jpeg',
      'png',
      'webp'
    ].includes(ext || '');

  }

  isVideo(
    file: string | null | undefined
  ): boolean {

    if (!file) return false;

    const ext =
      file
        .split('.')
        .pop()
        ?.toLowerCase();

    return [
      'mp4',
      'mov',
      'avi',
      'webm'
    ].includes(ext || '');

  }

  // =============================
  // STATISTICS
  // =============================

  get totalSponsors(): number {
  return this.totalCount;
}

  get activeSponsors(): number {

    return this.sponsors.filter(
      sponsor => sponsor.is_active
    ).length;

  }

  get inactiveSponsors(): number {

    return this.sponsors.filter(
      sponsor => !sponsor.is_active
    ).length;

  }

  getUniqueLevels(): number {

  const levels = this.sponsors
    .map(sponsor => sponsor.level)
    .filter(Boolean);

  return new Set(levels).size;

}

}
