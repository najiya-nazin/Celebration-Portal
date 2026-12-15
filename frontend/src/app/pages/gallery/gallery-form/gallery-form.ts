import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { GalleryService } from '../../../services/gallery.service';
import { GalleryCategorys } from '../../../models/gallery-category.model';



@Component({
  selector: 'app-gallery-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './gallery-form.html',
  styleUrl: './gallery-form.css'
})
export class GalleryForm implements OnInit {

  private galleryService = inject(GalleryService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);

  categories: GalleryCategorys[] = [];

  imagePreview: string | ArrayBuffer | null = null;

  selectedFile: File | null = null;

  isEditMode = false;

  imageId!: number;

  submitting = false;

  galleryForm = this.fb.group({

    title: ['', Validators.required],

    category: ['', Validators.required],

    description: [''],

    is_featured: [false]

  });

  ngOnInit(): void {

    this.loadCategories();

    this.checkEditMode();

  }

  loadCategories(): void {

    this.galleryService.getCategories().subscribe({

      next: (response) => {

        this.categories = response;

      },

      error: () => {

        this.toastr.error(
          'Unable to load categories.'
        );

      }

    });

  }

  checkEditMode(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (!id) return;

    this.isEditMode = true;

    this.imageId = Number(id);

    this.loadImage();

  }

  loadImage(): void {

    this.galleryService.getImage(this.imageId).subscribe({

      next: (image) => {

        this.galleryForm.patchValue({

          title: image.title,

          category: image.category.toString(),

          description: image.description,

          is_featured: image.is_featured

        });

        this.imagePreview = image.image;

      },

      error: () => {

        this.toastr.error(
          'Unable to load image.'
        );

      }

    });

  }

  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files?.length) return;

    this.selectedFile = input.files[0];

    const reader = new FileReader();

    reader.onload = () => {

      this.imagePreview = reader.result;

    };

    reader.readAsDataURL(this.selectedFile);

  }

  submit(): void {

    if (this.galleryForm.invalid) {

      this.galleryForm.markAllAsTouched();

      return;

    }

    const formData = new FormData();

    formData.append(
      'title',
      this.galleryForm.value.title!
    );

    formData.append(
      'category',
      this.galleryForm.value.category!
    );

    formData.append(
      'description',
      this.galleryForm.value.description ?? ''
    );

    formData.append(
      'is_featured',
      String(
        this.galleryForm.value.is_featured
      )
    );

    if (this.selectedFile) {

      formData.append(
        'image',
        this.selectedFile
      );

    }

    this.submitting = true;

    if (this.isEditMode) {

      this.galleryService.updateImage(
        this.imageId,
        formData
      ).subscribe({

        next: () => {

          this.toastr.success(
            'Image updated successfully.'
          );

          this.router.navigate([
            '/admin/gallery'
          ]);

        },

        error: () => {

          this.submitting = false;

          this.toastr.error(
            'Failed to update image.'
          );

        }

      });

    } else {

      this.galleryService.uploadImage(
        formData
      ).subscribe({

        next: () => {

          this.toastr.success(
            'Image uploaded successfully.'
          );

          this.router.navigate([
            '/admin/gallery'
          ]);

        },

        error: () => {

          this.submitting = false;

          this.toastr.error(
            'Failed to upload image.'
          );

        }

      });

    }

  }

  cancel(): void {

    this.router.navigate([
      '/admin/gallery'
    ]);

  }

}
