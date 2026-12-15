import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

import { GalleryImage } from '../models/gallery-image.model';
import { GalleryCategorys } from '../models/gallery-category.model';

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

@Injectable({
  providedIn: 'root'
})
export class GalleryService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/gallery`;

  // ============================
  // Gallery Categories
  // ============================

  getCategories(): Observable<GalleryCategorys[]> {

    return this.http.get<GalleryCategorys[]>(
      `${this.apiUrl}/categories/`
    );

  }

  getCategory(id: number): Observable<GalleryCategorys> {

    return this.http.get<GalleryCategorys>(
      `${this.apiUrl}/categories/${id}/`
    );

  }

  createCategory(data: Partial<GalleryCategorys>): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/categories/`,
      data
    );

  }

  updateCategory(
    id: number,
    data: Partial<GalleryCategorys>
  ): Observable<any> {

    return this.http.put(
      `${this.apiUrl}/categories/${id}/`,
      data
    );

  }

  deleteCategory(id: number): Observable<any> {

    return this.http.delete(
      `${this.apiUrl}/categories/${id}/`
    );

  }

  // ============================
  // Gallery Images
  // ============================

  getImages(
    page: number = 1,
    pageSize: number = 10,
    category?: string,
    search?: string,
    isFeatured?: string
  ): Observable<PaginatedResponse<GalleryImage>> {

    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (category && category !== 'all') {
      params = params.set('category', category);
    }

    if (search) {
      params = params.set('search', search);
    }

    if (isFeatured && isFeatured !== 'all') {
      params = params.set(
        'is_featured',
        isFeatured === 'featured' ? 'true' : 'false'
      );
    }

    return this.http.get<PaginatedResponse<GalleryImage>>(
      `${this.apiUrl}/images/`,
      { params }
    );

  }

  getImage(id: number): Observable<GalleryImage> {

    return this.http.get<GalleryImage>(
      `${this.apiUrl}/images/${id}/`
    );

  }

  uploadImage(data: FormData): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/images/`,
      data
    );

  }

  updateImage(
    id: number,
    data: FormData
  ): Observable<any> {

    return this.http.put(
      `${this.apiUrl}/images/${id}/`,
      data
    );

  }

  deleteImage(id: number): Observable<any> {

    return this.http.delete(
      `${this.apiUrl}/images/${id}/`
    );

  }

}
