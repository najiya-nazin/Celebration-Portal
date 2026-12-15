import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Event } from '../models/event';
import { ApiResponse } from '../models/api-response.model';


@Injectable({
    providedIn: 'root'
})
export class EventService {

    private http = inject(HttpClient);

    private apiUrl =
        `${environment.apiUrl}/events/`;


    // =====================================================
    // GET EVENTS
    // SEARCH + STATUS + CATEGORY + PAGINATION
    // =====================================================

    getEvents(
        page: number = 1,
        pageSize: number = 5,
        search: string = '',
        status: string = 'all',
        category: string = 'all'
    ): Observable<any> {

        let url =
            `${this.apiUrl}?page=${page}&page_size=${pageSize}`;


        // =================================================
        // SEARCH
        // =================================================

        if (search.trim()) {

            url +=
                `&search=${encodeURIComponent(
                    search.trim()
                )}`;

        }


        // =================================================
        // STATUS
        // =================================================

        if (
            status &&
            status !== 'all'
        ) {

            url +=
                `&status=${encodeURIComponent(
                    status
                )}`;

        }


        // =================================================
        // CATEGORY
        // =================================================

        if (
            category &&
            category !== 'all'
        ) {

            url +=
                `&category=${encodeURIComponent(
                    category
                )}`;

        }


        // =================================================
        // HTTP REQUEST
        // =================================================

        return this.http.get<any>(url);

    }


    // =====================================================
    // GET SINGLE EVENT
    // EVENT DETAILS
    // =====================================================

    getEvent(
        id: number
    ): Observable<any> {

        return this.http.get<any>(
            `${this.apiUrl}${id}/`
        );

    }


    // =====================================================
    // CREATE EVENT
    // =====================================================

    createEvent(
        formData: FormData
    ): Observable<any> {

        return this.http.post<any>(
            this.apiUrl,
            formData
        );

    }


    // =====================================================
    // UPDATE EVENT
    // =====================================================

    updateEvent(
        id: number,
        formData: FormData
    ): Observable<any> {

        return this.http.put<any>(
            `${this.apiUrl}${id}/`,
            formData
        );

    }


    // =====================================================
    // DELETE EVENT
    // =====================================================

    deleteEvent(
        id: number
    ): Observable<any> {

        return this.http.delete<any>(
            `${this.apiUrl}${id}/`
        );

    }


    // =====================================================
    // REGISTER FOR EVENT
    // =====================================================

    registerEvent(
        eventId: number
    ): Observable<any> {

        return this.http.post<any>(
            `${this.apiUrl}${eventId}/register/`,
            {}
        );

    }


    // =====================================================
    // MY REGISTRATIONS
    // =====================================================

    getMyRegistrations(): Observable<any> {

        return this.http.get<any>(
            `${this.apiUrl}my-registrations/`
        );

    }


}
