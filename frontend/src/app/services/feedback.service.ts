import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Feedback } from '../models/feedback.model';

@Injectable({
  providedIn: 'root'
})
export class FeedbackService {

  private apiUrl = `${environment.apiUrl}/feedback`;

  constructor(
    private http: HttpClient
  ) { }

  // ============================
  // Get Feedback
  // ============================

  getFeedback(
  search?: string,
  rating?: string,
  page: number = 1,
  pageSize: number = 5
): Observable<any> {

  let params = new HttpParams()
    .set('page', page)
    .set('page_size', pageSize);

  if (search) {
    params = params.set('search', search);
  }

  if (rating) {
    params = params.set('rating', rating);
  }

  return this.http.get<any>(
    this.apiUrl + '/',
    { params }
  );
}
  // ============================
  // Create Feedback
  // ============================

  createFeedback(
    feedback: Feedback
  ): Observable<any> {

    return this.http.post<any>(
      this.apiUrl + '/',
      feedback
    );

  }

}

