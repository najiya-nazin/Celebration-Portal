import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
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
  private cdr = inject(ChangeDetectorRef);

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

  loadCategories(selectId?: number): void {

    this.galleryService.getCategories().subscribe({

      next: (response) => {

        this.categories = response ?? [];
        if (selectId) {
          this.galleryForm.patchValue({ category: selectId.toString() });
        }
        this.cdr.detectChanges();

      },

      error: () => {

        this.toastr.error(
          'Unable to load categories.'
        );
        this.cdr.detectChanges();

      }

    });

  }

  addQuickCategory(): void {
    Swal.fire({
      title: 'Add Gallery Category',
      input: 'text',
      inputLabel: 'Category Name',
      inputPlaceholder: 'e.g. Pookkalam, Cultural Programs, Games...',
      showCancelButton: true,
      confirmButtonColor: '#0B4F2F',
      confirmButtonText: 'Create Category',
      inputValidator: (value) => {
        if (!value || value.trim().length < 3) {
          return 'Category name must contain at least 3 characters.';
        }
        return null;
      }
    }).then((result) => {
      if (!result.isConfirmed || !result.value) return;

      this.galleryService.createCategory({ name: result.value.trim() }).subscribe({
        next: (res) => {
          const newId = res?.data?.id;
          this.loadCategories(newId);
          Swal.fire({
            icon: 'success',
            title: 'Category Added!',
            text: `"${result.value.trim()}" is ready to use.`,
            timer: 1500,
            showConfirmButton: false
          });
        },
        error: (err) => {
          const msg =
            err?.error?.name?.[0] ||
            err?.error?.message ||
            'Unable to create category.';
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: msg
          });
        }
      });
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

    const file = input.files[0];
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    const lowerName = file.name.toLowerCase();
    const hasValidExtension = allowedExtensions.some((ext) => lowerName.endsWith(ext));
    const maxBytes = 5 * 1024 * 1024;

    if (!hasValidExtension) {
      input.value = '';
      this.selectedFile = null;
      this.imagePreview = null;
      Swal.fire({
        icon: 'warning',
        title: 'Unsupported Image Format',
        text: 'Please choose a JPG, JPEG, PNG, or WEBP image.'
      });
      this.cdr.detectChanges();
      return;
    }

    if (file.size > maxBytes) {
      input.value = '';
      this.selectedFile = null;
      this.imagePreview = null;
      Swal.fire({
        icon: 'warning',
        title: 'Image Too Large',
        text: 'Image size must not exceed 5 MB.'
      });
      this.cdr.detectChanges();
      return;
    }

    this.selectedFile = file;

    const reader = new FileReader();

    reader.onload = () => {

      this.imagePreview = reader.result;
      this.cdr.detectChanges();

    };

    reader.readAsDataURL(this.selectedFile);

  }

  private extractErrorMessage(err: any, fallback: string): string {
    const errorBody = err?.error;
    if (!errorBody) return fallback;
    if (typeof errorBody === 'string') return errorBody;
    if (errorBody.message) return errorBody.message;
    if (errorBody.detail) return errorBody.detail;

    for (const [field, value] of Object.entries(errorBody)) {
      if (Array.isArray(value) && value.length > 0) {
        return `${field}: ${value[0]}`;
      }
      if (typeof value === 'string') {
        return `${field}: ${value}`;
      }
    }

    return fallback;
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

          Swal.fire({
            icon: 'success',
            title: 'Image Updated!',
            text: 'Gallery image updated successfully.',
            timer: 1800,
            showConfirmButton: false
          });

          this.router.navigate([
            '/admin/gallery'
          ]);

        },

        error: (err) => {

          this.submitting = false;

          Swal.fire({
            icon: 'error',
            title: 'Update Failed',
            text: this.extractErrorMessage(err, 'Failed to update image.')
          });
          this.cdr.detectChanges();

        }

      });

    } else {

      this.galleryService.uploadImage(
        formData
      ).subscribe({

        next: () => {

          Swal.fire({
            icon: 'success',
            title: 'Image Uploaded!',
            text: 'Gallery image uploaded successfully.',
            timer: 1800,
            showConfirmButton: false
          });

          this.router.navigate([
            '/admin/gallery'
          ]);

        },

        error: (err) => {

          this.submitting = false;

          Swal.fire({
            icon: 'error',
            title: 'Upload Failed',
            text: this.extractErrorMessage(err, 'Failed to upload image.')
          });
          this.cdr.detectChanges();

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
