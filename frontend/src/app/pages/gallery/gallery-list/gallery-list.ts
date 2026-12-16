import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, Subject } from 'rxjs';
import Swal from 'sweetalert2';

import { GalleryService } from '../../../services/gallery.service';
import { GalleryImage } from '../../../models/gallery-image.model';
import { GalleryCategorys } from '../../../models/gallery-category.model';

@Component({
  selector: 'app-gallery-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule
  ],
  templateUrl: './gallery-list.html',
  styleUrl: './gallery-list.css'
})
export class GalleryList implements OnInit {

  private galleryService = inject(GalleryService);
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  images: GalleryImage[] = [];
  categories: GalleryCategorys[] = [];
  

  loading = false;

  categoryFilter = 'all';
  featuredFilter = 'all';
  searchText = '';

  currentPage = 1;
  pageSize = 5;
  totalCount = 0;

  private searchSubject = new Subject<void>();

  // ==========================
  // STATS (loaded separately, unfiltered, so cards always show true totals)
  // ==========================

  totalImages = 0;
  featuredCount = 0;
  thisMonthCount = 0;

  ngOnInit(): void {

    // debounce search input so we don't hit the API on every keystroke
    this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
      this.currentPage = 1;
      this.loadImages();
    });

    this.loadCategories();
    this.loadImages();
    this.loadStats();

  }

  loadCategories(): void {

    this.galleryService.getCategories().subscribe({

        next: (response) => {

            this.categories = response;
            this.cdr.detectChanges();

        },

        error: () => {

            this.toastr.error(
                'Unable to load gallery categories.'
            );

        }

    });

}





  loadImages(): void {

    this.loading = true;

    const categoryId = this.resolveCategoryId(this.categoryFilter);

    this.galleryService.getImages(
      this.currentPage,
      this.pageSize,
      categoryId,
      this.searchText.trim() || undefined,
      this.featuredFilter
    ).subscribe({

      next: (response) => {
        this.images = response.results;
        this.totalCount = response.count;
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: () => {
        this.loading = false;
        this.toastr.error('Unable to load gallery images.');
      }

    });

  }

  // Loads a full, unfiltered snapshot just for the stat cards
  // (page_size large enough to cover realistic totals; adjust if you expect more)
  loadStats(): void {

    this.galleryService.getImages(1, 1000).subscribe({

      next: (response) => {
        const all = response.results;

        this.totalImages = response.count;
        this.featuredCount = all.filter(img => img.is_featured).length;

        const now = new Date();
        this.thisMonthCount = all.filter(img => {
          const d = new Date(img.uploaded_at);
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length;

        this.cdr.detectChanges();
      },

      error: () => {
        // fail silently on stats, main table still works
      }

    });

  }

  // Maps the category NAME (used in the filter dropdown) to its ID
  // (backend filters by category_id, not name)
  private resolveCategoryId(categoryName: string): string | undefined {

    if (categoryName === 'all') return undefined;

    const match = this.categories.find(c => c.name === categoryName);

    return match ? match.id.toString() : undefined;

  }

  onCategoryChange(): void {
    this.currentPage = 1;
    this.loadImages();
  }

  onFeaturedChange(): void {
    this.currentPage = 1;
    this.loadImages();
  }

  onSearch(): void {
    this.searchSubject.next();
  }

  clearFilters(): void {
    this.categoryFilter = 'all';
    this.featuredFilter = 'all';
    this.searchText = '';
    this.currentPage = 1;
    this.loadImages();
  }

  addImage(): void {
    this.router.navigate(['/admin/gallery/add']);
  }

  manageCategories(): void {
    this.router.navigate(['/admin/gallery/categories']);
  }

  editImage(id: number): void {
    this.router.navigate(['/admin/gallery/edit', id]);
  }

  deleteImage(id: number): void {

    Swal.fire({
      title: 'Delete Image?',
      text: 'Are you sure you want to delete this image?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel'
    }).then((result) => {

      if (!result.isConfirmed) return;

      this.galleryService.deleteImage(id).subscribe({

        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'Image deleted successfully.',
            timer: 1600,
            showConfirmButton: false
          });
          this.loadImages();
          this.loadStats();
        },

        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Delete Failed',
            text: 'Failed to delete image.'
          });
        }

      });

    });

  }

  get categoryCount(): number {
    return this.categories.length;
  }

  // ==========================
  // PAGINATION (server-driven now)
  // ==========================

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadImages();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadImages();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadImages();
    }
  }

}
