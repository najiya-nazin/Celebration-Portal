import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import { EventService } from '../../../services/event.service';
import { environment } from '../../../../environments/environment';
import { Event } from '../../../models/event';


@Component({
    selector: 'app-event-list',

    standalone: true,

    imports: [
        CommonModule,
        RouterLink,
        FormsModule
    ],

    templateUrl: './event-list.html',

    styleUrl: './event-list.css'
})


export class EventList implements OnInit {


    // =====================================================
    // MEDIA
    // =====================================================

    mediaUrl = environment.mediaUrl;


    // =====================================================
    // SERVICES
    // =====================================================

    private eventService = inject(EventService);

    private cdr = inject(ChangeDetectorRef);


    // =====================================================
    // DATA
    // =====================================================

    events: Event[] = [];


    // =====================================================
    // LOADING
    // =====================================================

    loading = false;


    // =====================================================
    // SEARCH & FILTER
    // =====================================================

    searchText = '';

    statusFilter = 'all';

    categoryFilter = 'all';


    // =====================================================
    // PAGINATION
    // =====================================================

    currentPage = 1;

    pageSize = 5;

    totalItems = 0;

    totalPages = 0;


    // =====================================================
    // FILTER OPTIONS
    // =====================================================

    statuses = [
        'Upcoming',
        'Ongoing',
        'Completed',
        'Cancelled'
    ];


    categories = [
        'Cultural',
        'Sports',
        'Games',
        'Competition',
        'Workshop',
        'Food',
        'Other'
    ];


    // =====================================================
    // INIT
    // =====================================================

    ngOnInit(): void {

        this.loadEvents(1);

    }


    // =====================================================
    // LOAD EVENTS
    // =====================================================

    loadEvents(page: number = 1): void {

        this.loading = true;


        this.eventService
            .getEvents(
                page,
                this.pageSize,
                this.searchText,
                this.statusFilter,
                this.categoryFilter
            )
            .subscribe({

                next: (response) => {


                    // -----------------------------------------
                    // EVENTS
                    // -----------------------------------------

                    this.events =
                        response.data || [];


                    // -----------------------------------------
                    // PAGINATION DATA
                    // -----------------------------------------

                    this.totalItems =
                        response.count || 0;


                    this.currentPage =
                        response.current_page || page;


                    this.pageSize =
                        response.page_size || 5;


                    this.totalPages =
                        response.total_pages || 0;


                    // -----------------------------------------
                    // LOADING
                    // -----------------------------------------

                    this.loading = false;


                    this.cdr.detectChanges();

                },


                error: (error) => {

                    console.error(
                        'Error loading events:',
                        error
                    );


                    this.events = [];

                    this.totalItems = 0;

                    this.totalPages = 0;

                    this.loading = false;


                    this.cdr.detectChanges();

                }

            });

    }


    // =====================================================
    // SEARCH
    // =====================================================

    onSearch(): void {
      this.loadEvents(1);
    }


    // =====================================================
    // STATUS FILTER
    // =====================================================

    onStatusChange(): void {

        this.loadEvents(1);

    }


    // =====================================================
    // CATEGORY FILTER
    // =====================================================

    onCategoryChange(): void {

        this.loadEvents(1);

    }


    // =====================================================
    // CLEAR FILTERS
    // =====================================================

    clearFilters(): void {

        this.searchText = '';

        this.statusFilter = 'all';

        this.categoryFilter = 'all';

        this.loadEvents(1);

    }


    // =====================================================
    // PAGINATION
    // =====================================================

    nextPage(): void {

        if (
            this.currentPage <
            this.totalPages
        ) {

            this.loadEvents(
                this.currentPage + 1
            );

        }

    }


    // =====================================================
    // PREVIOUS PAGE
    // =====================================================

    previousPage(): void {

        if (
            this.currentPage > 1
        ) {

            this.loadEvents(
                this.currentPage - 1
            );

        }

    }


    // =====================================================
    // GO TO PAGE
    // =====================================================

    goToPage(page: number): void {

        if (
            page >= 1 &&
            page <= this.totalPages &&
            page !== this.currentPage
        ) {

            this.loadEvents(page);

        }

    }


    // =====================================================
    // PAGE NUMBERS
    // =====================================================

    get pageNumbers(): number[] {

        return Array.from(
            {
                length: this.totalPages
            },

            (_, index) =>
                index + 1

        );

    }


    // =====================================================
    // COUNTS
    // =====================================================

    /*
     * IMPORTANT:
     *
     * events[] contains only the current page.
     *
     * Therefore totalCount cannot be events.length.
     *
     * totalItems comes from Django.
     */

    get totalCount(): number {

        return this.totalItems;

    }


    /*
     * These counts currently calculate
     * only from the events loaded on the
     * current page.
     *
     * We will improve this later if you want
     * dashboard statistics to represent ALL events.
     */

    get upcomingCount(): number {

        return this.events.filter(
            event =>
                event.status === 'Upcoming'
        ).length;

    }


    get ongoingCount(): number {

        return this.events.filter(
            event =>
                event.status === 'Ongoing'
        ).length;

    }


    get completedCount(): number {

        return this.events.filter(
            event =>
                event.status === 'Completed'
        ).length;

    }


    get cancelledCount(): number {

        return this.events.filter(
            event =>
                event.status === 'Cancelled'
        ).length;

    }


    // =====================================================
    // DELETE EVENT
    // =====================================================

    deleteEvent(id: number): void {

        Swal.fire({
            title: 'Delete Event?',
            text: 'Are you sure you want to delete this event?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel'
        }).then((result) => {

            if (!result.isConfirmed) {
                return;
            }

            this.eventService
                .deleteEvent(id)
                .subscribe({

                    next: () => {

                        Swal.fire({
                            icon: 'success',
                            title: 'Deleted!',
                            text: 'Event deleted successfully.',
                            timer: 1600,
                            showConfirmButton: false
                        });

                        if (
                            this.events.length === 1 &&
                            this.currentPage > 1
                        ) {
                            this.loadEvents(this.currentPage - 1);
                        } else {
                            this.loadEvents(this.currentPage);
                        }

                    },

                    error: (error) => {

                        console.error('Delete event error:', error);

                        Swal.fire({
                            icon: 'error',
                            title: 'Delete Failed',
                            text: 'Failed to delete event.'
                        });

                    }

                });

        });

    }

}
