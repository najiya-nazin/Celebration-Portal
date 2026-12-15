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
import { GalleryCategorys } from '../../../models/gallery-category.model';
import { GalleryImage } from '../../../models/gallery-image.model';
import { GalleryService } from '../../../services/gallery.service';

@Component({
  selector: 'app-user-gallery',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-gallery.html',
  styleUrl: './user-gallery.css',
})
export class UserGallery implements OnInit {
  private galleryService = inject(GalleryService);
  private cdr = inject(ChangeDetectorRef);

  mediaUrl = environment.mediaUrl;

  images: GalleryImage[] = [];
  categories: GalleryCategorys[] = [];

  selectedImage: GalleryImage | null = null;
  selectedIndex = -1;

  loading = false;
  errorMessage = '';

  searchText = '';
  selectedCategoryId = 'all';
  featuredOnly = false;

  currentPage = 1;
  pageSize = 9;
  totalCount = 0;

  private searchSubject = new Subject<void>();

  ngOnInit(): void {
    this.searchSubject.pipe(debounceTime(350)).subscribe(() => {
      this.currentPage = 1;
      this.loadImages();
    });

    this.loadCategories();
    this.loadImages();
  }

  loadCategories(): void {
    this.galleryService.getCategories().subscribe({
      next: (res) => {
        this.categories = res ?? [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.categories = [];
      },
    });
  }

  loadImages(): void {
    this.loading = true;
    this.errorMessage = '';

    this.galleryService
      .getImages(
        this.currentPage,
        this.pageSize,
        this.selectedCategoryId,
        this.searchText.trim() || undefined,
        this.featuredOnly ? 'featured' : 'all'
      )
      .subscribe({
        next: (res) => {
          this.images = res.results ?? [];
          this.totalCount = res.count ?? this.images.length;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.images = [];
          this.totalCount = 0;
          this.loading = false;
          this.errorMessage = 'Unable to load gallery photos right now.';
          this.cdr.detectChanges();
        },
      });
  }

  onSearchInput(): void {
    this.searchSubject.next();
  }

  selectCategory(categoryId: string): void {
    this.selectedCategoryId = categoryId;
    this.currentPage = 1;
    this.loadImages();
  }

  toggleFeatured(): void {
    this.featuredOnly = !this.featuredOnly;
    this.currentPage = 1;
    this.loadImages();
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedCategoryId = 'all';
    this.featuredOnly = false;
    this.currentPage = 1;
    this.loadImages();
  }

  openLightbox(image: GalleryImage, index: number): void {
    this.selectedImage = image;
    this.selectedIndex = index;
  }

  closeLightbox(): void {
    this.selectedImage = null;
    this.selectedIndex = -1;
  }

  prevImage(): void {
    if (this.selectedIndex > 0) {
      this.selectedIndex--;
      this.selectedImage = this.images[this.selectedIndex];
    }
  }

  nextImage(): void {
    if (this.selectedIndex >= 0 && this.selectedIndex < this.images.length - 1) {
      this.selectedIndex++;
      this.selectedImage = this.images[this.selectedIndex];
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.selectedImage) return;
    if (event.key === 'Escape') {
      this.closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      this.prevImage();
    } else if (event.key === 'ArrowRight') {
      this.nextImage();
    }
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
      this.loadImages();
    }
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
