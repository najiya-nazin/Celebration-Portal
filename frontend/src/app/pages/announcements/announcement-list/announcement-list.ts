import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import { AnnouncementServiceTs } from '../../../services/announcement.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-announcement-list',

  standalone: true,

  imports: [
    CommonModule,
    RouterModule,
    FormsModule
  ],

  templateUrl: './announcement-list.html',

  styleUrl: './announcement-list.css'
})
export class AnnouncementList implements OnInit {

  // =====================================================
  // MEDIA
  // =====================================================

  mediaUrl = environment.mediaUrl;

  getImageUrl(image: string | null | undefined): string {
    if (!image) return '';
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }
    return this.mediaUrl + image;
  }


  // =====================================================
  // CHANGE DETECTOR
  // =====================================================

  private cdr = inject(ChangeDetectorRef);


  // =====================================================
  // DATA
  // =====================================================

  announcements: any[] = [];

  filteredAnnouncements: any[] = [];


  // =====================================================
  // LOADING
  // =====================================================

  loading = false;


  // =====================================================
  // SEARCH & FILTER
  // =====================================================

  searchText = '';

  statusFilter = 'all';


  // =====================================================
  // STATISTICS
  // =====================================================

  totalCount = 0;

  activeCount = 0;

  inactiveCount = 0;


  // =====================================================
  // PAGINATION
  // =====================================================

  currentPage = 1;

  totalItems = 0;

  pageSize = 5;

  totalPages = 0;


  // =====================================================
  // CONSTRUCTOR
  // =====================================================

  constructor(
    private announcementService: AnnouncementServiceTs,
    private router: Router
  ) {}


  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    this.loadAnnouncements(1);

  }


  // =====================================================
  // LOAD ANNOUNCEMENTS
  // =====================================================

  loadAnnouncements(page: number = 1): void {

    this.loading = true;


    this.announcementService
      .getAnnouncements(
        page,
        this.searchText,
        this.statusFilter
      )
      .subscribe({

        next: (response) => {

          // =================================================
          // CURRENT PAGE DATA
          // =================================================

          this.announcements =
            response.data || [];


          this.filteredAnnouncements =
            response.data || [];


          // =================================================
          // STATISTICS FROM BACKEND
          // =================================================

          this.totalCount =
            response.count || 0;


          this.activeCount =
            response.active_count || 0;


          this.inactiveCount =
            response.inactive_count || 0;


          // =================================================
          // PAGINATION
          // =================================================

          this.totalItems =
            response.count || 0;


          this.currentPage =
            response.current_page || page;


          this.pageSize =
            response.page_size || 5;


          this.totalPages =
            Math.ceil(
              this.totalItems /
              this.pageSize
            );


          // =================================================
          // FINISH LOADING
          // =================================================

          this.loading = false;


          this.cdr.detectChanges();

        },


        // ===================================================
        // ERROR
        // ===================================================

        error: (error) => {

          console.error(
            'Error loading announcements:',
            error
          );


          this.announcements = [];

          this.filteredAnnouncements = [];


          this.totalCount = 0;

          this.activeCount = 0;

          this.inactiveCount = 0;


          this.totalItems = 0;

          this.totalPages = 0;


          this.loading = false;


          this.cdr.detectChanges();

        }

      });

  }


  // =====================================================
  // SEARCH
  // =====================================================

  onSearch(): void {

    /*
     * Start from page 1 whenever
     * search text changes.
     */

    this.loadAnnouncements(1);

  }


  // =====================================================
  // STATUS FILTER
  // =====================================================

  onStatusChange(): void {

    /*
     * Start from page 1 whenever
     * status changes.
     */

    this.loadAnnouncements(1);

  }


  // =====================================================
  // CLEAR FILTERS
  // =====================================================

  clearFilters(): void {

    this.searchText = '';

    this.statusFilter = 'all';

    this.loadAnnouncements(1);

  }


  // =====================================================
  // PAGINATION — NEXT
  // =====================================================

  nextPage(): void {

    if (
      this.currentPage <
      this.totalPages
    ) {

      this.loadAnnouncements(
        this.currentPage + 1
      );

    }

  }


  // =====================================================
  // PAGINATION — PREVIOUS
  // =====================================================

  previousPage(): void {

    if (
      this.currentPage > 1
    ) {

      this.loadAnnouncements(
        this.currentPage - 1
      );

    }

  }


  // =====================================================
  // PAGINATION — GO TO PAGE
  // =====================================================

  goToPage(page: number): void {

    if (
      page >= 1 &&
      page <= this.totalPages &&
      page !== this.currentPage
    ) {

      this.loadAnnouncements(page);

    }

  }


  // =====================================================
  // PAGE NUMBERS
  // =====================================================

  get pageNumbers(): number[] {

    return Array.from(
      {
        length: this.totalPages
      },

      (_, index) => index + 1

    );

  }


  // =====================================================
  // ADD ANNOUNCEMENT
  // =====================================================

  addAnnouncement(): void {

    this.router.navigate([
      'admin/announcements/add'
    ]);

  }


  // =====================================================
  // EDIT ANNOUNCEMENT
  // =====================================================

  editAnnouncement(
    id: number
  ): void {

    this.router.navigate([
      'admin/announcements/edit',
      id
    ]);

  }


  // =====================================================
  // DELETE ANNOUNCEMENT
  // =====================================================

  deleteAnnouncement(
    id: number
  ): void {

    Swal.fire({
      title: 'Delete Announcement?',
      text: 'Are you sure you want to delete this announcement?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel'
    }).then((result) => {

      if (!result.isConfirmed) {
        return;
      }

      this.announcementService
        .deleteAnnouncement(id)
        .subscribe({

          next: () => {

            Swal.fire({
              icon: 'success',
              title: 'Deleted!',
              text: 'Announcement deleted successfully.',
              timer: 1600,
              showConfirmButton: false
            });

            if (
              this.announcements.length === 1 &&
              this.currentPage > 1
            ) {
              this.loadAnnouncements(this.currentPage - 1);
            } else {
              this.loadAnnouncements(this.currentPage);
            }

          },

          error: (error) => {

            console.error('Delete announcement error:', error);

            Swal.fire({
              icon: 'error',
              title: 'Delete Failed',
              text: 'Failed to delete announcement.'
            });

          }

        });

    });

  }

}
