import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { GalleryService } from '../../../services/gallery.service';
import { GalleryCategorys } from '../../../models/gallery-category.model';


@Component({
  selector: 'app-gallery-category',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './gallery-category.html',
  styleUrl: './gallery-category.css'
})

export class GalleryCategory implements OnInit {

  private galleryService = inject(GalleryService);
  private fb = inject(FormBuilder);
  private toastr = inject(ToastrService);

  categories: GalleryCategorys[] = [];

  loading = false;

  submitting = false;

  editing = false;

  selectedCategoryId: number | null = null;

  categoryForm = this.fb.group({

    name: ['', Validators.required],

    description: ['']

  });

  ngOnInit(): void {

    this.loadCategories();

  }

  loadCategories(): void {

    this.loading = true;

    this.galleryService.getCategories().subscribe({

      next: (response) => {

        this.categories = response;

        this.loading = false;

      },

      error: () => {

        this.loading = false;

        this.toastr.error(
          'Unable to load categories.'
        );

      }

    });

  }

  saveCategory(): void {

    if (this.categoryForm.invalid) {

      this.categoryForm.markAllAsTouched();

      return;

    }

    this.submitting = true;

    if (this.editing && this.selectedCategoryId) {

      this.galleryService.updateCategory(
        this.selectedCategoryId,
        this.categoryForm.value
      ).subscribe({

        next: () => {

          this.toastr.success(
            'Category updated successfully.'
          );

          this.resetForm();

          this.loadCategories();

        },

        error: () => {

          this.submitting = false;

          this.toastr.error(
            'Failed to update category.'
          );

        }

      });

    } else {

      this.galleryService.createCategory(
        this.categoryForm.value
      ).subscribe({

        next: () => {

          this.toastr.success(
            'Category created successfully.'
          );

          this.resetForm();

          this.loadCategories();

        },

        error: () => {

          this.submitting = false;

          this.toastr.error(
            'Failed to create category.'
          );

        }

      });

    }

  }

  editCategory(category: GalleryCategorys): void {

    this.editing = true;

    this.selectedCategoryId = category.id;

    this.categoryForm.patchValue({

      name: category.name,

      description: category.description

    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  deleteCategory(id: number): void {

    Swal.fire({
      title: 'Delete Category?',
      text: 'Are you sure you want to delete this category?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel'
    }).then((result) => {

      if (!result.isConfirmed) return;

      this.galleryService.deleteCategory(id).subscribe({

        next: () => {

          this.toastr.success(
            'Category deleted successfully.'
          );

          this.loadCategories();

        },

        error: () => {

          this.toastr.error(
            'Failed to delete category.'
          );

        }

      });

    });

  }

  cancelEdit(): void {

    this.resetForm();

  }

  resetForm(): void {

    this.categoryForm.reset();

    this.editing = false;

    this.submitting = false;

    this.selectedCategoryId = null;

  }

}
