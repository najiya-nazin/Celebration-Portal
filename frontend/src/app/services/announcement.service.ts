import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

import {
  Announcement,
  AnnouncementResponse
} from '../models/announcement.model';

import { ApiResponse } from '../models/api-response.model';


@Injectable({
  providedIn: 'root',
})
export class AnnouncementServiceTs {

  private http = inject(HttpClient);

  private apiUrl =
    `${environment.apiUrl}/announcements/`;


  // =====================================================
  // GET ANNOUNCEMENTS
  // =====================================================

  getAnnouncements(
    page: number = 1,
    search: string = '',
    status: string = 'all'
  ): Observable<AnnouncementResponse> {

    let url =
      `${this.apiUrl}?page=${page}`;


    // ===================================================
    // SEARCH
    // ===================================================

    if (search.trim()) {

      url +=
        `&search=${encodeURIComponent(
          search.trim()
        )}`;

    }


    // ===================================================
    // STATUS
    // ===================================================

    if (status !== 'all') {

      url +=
        `&status=${encodeURIComponent(
          status
        )}`;

    }


    return this.http.get<AnnouncementResponse>(
      url
    );

  }


  // =====================================================
  // GET SINGLE ANNOUNCEMENT
  // =====================================================

  getAnnouncement(
    id: number
  ): Observable<ApiResponse<Announcement>> {

    return this.http.get<ApiResponse<Announcement>>(
      `${this.apiUrl}${id}/`
    );

  }


  // =====================================================
  // CREATE ANNOUNCEMENT
  // =====================================================

  createAnnouncement(
    formData: FormData
  ): Observable<ApiResponse<Announcement>> {

    return this.http.post<ApiResponse<Announcement>>(
      this.apiUrl,
      formData
    );

  }


  // =====================================================
  // UPDATE ANNOUNCEMENT
  // =====================================================

  updateAnnouncement(
    id: number,
    formData: FormData
  ): Observable<ApiResponse<Announcement>> {

    return this.http.put<ApiResponse<Announcement>>(
      `${this.apiUrl}${id}/`,
      formData
    );

  }


  // =====================================================
  // DELETE ANNOUNCEMENT
  // =====================================================

  deleteAnnouncement(
    id: number
  ): Observable<ApiResponse<any>> {

    return this.http.delete<ApiResponse<any>>(
      `${this.apiUrl}${id}/`
    );

  }

}
