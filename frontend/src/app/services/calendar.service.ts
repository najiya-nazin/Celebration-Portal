import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { CalendarEvent } from '../models/calendar-event';

interface CalendarResponse {

  success: boolean;

  message: string;

  count?: number;

  data: CalendarEvent[];

}

@Injectable({
  providedIn: 'root'
})
export class CalendarService {

  private http = inject(HttpClient);

  private api = environment.apiUrl;


  getAllEvents(): Observable<CalendarResponse> {

    return this.http.get<CalendarResponse>(
      `${this.api}/events/calendar/`
    );

  }


  getMonthlyEvents(
    year: number,
    month: number
  ): Observable<CalendarResponse> {

    return this.http.get<CalendarResponse>(
      `${this.api}/events/calendar/month/?year=${year}&month=${month}`
    );

  }


  getWeeklyEvents(): Observable<CalendarResponse> {

    return this.http.get<CalendarResponse>(
      `${this.api}/events/calendar/week/`
    );

  }


  getUpcomingEvents(): Observable<CalendarResponse> {

    return this.http.get<CalendarResponse>(
      `${this.api}/events/calendar/upcoming/`
    );

  }

}
