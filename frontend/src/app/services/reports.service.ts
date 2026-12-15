import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { ReportsResponse } from '../models/reports.model';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/reports`;

  // =====================================================
  // GET REPORT DATA
  // =====================================================

  getReports(): Observable<ReportsResponse> {

    return this.http.get<ReportsResponse>(
      `${this.apiUrl}/`
    );

  }


  // =====================================================
  // EXPORT PDF
  // =====================================================

  exportPDF(): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/export/pdf/`,
      {
        responseType: 'blob'
      }
    );

  }


  // =====================================================
  // EXPORT EXCEL
  // =====================================================

  exportExcel(): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/export/excel/`,
      {
        responseType: 'blob'
      }
    );

  }

}
