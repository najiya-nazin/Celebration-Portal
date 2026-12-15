import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';
import Swal from 'sweetalert2';
import { EventService } from '../../../services/event.service';
import { environment } from '../../../../environments/environment';
import { Event } from '../../../models/event';

@Component({
  selector: 'app-user-events',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-events.html',
  styleUrl: './user-events.css'
})
export class UserEvents implements OnInit {

  private eventService = inject(EventService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  mediaUrl = environment.mediaUrl;

  events: Event[] = [];

  loading = false;
  registeringId: number | null = null;

  searchText = '';
  categoryFilter = 'all';

  readonly categories = [
    { value: 'all', label: 'All' },
    { value: 'Cultural', label: 'Cultural' },
    { value: 'Sports', label: 'Sports' },
    { value: 'Food', label: 'Food' },
    { value: 'Competition', label: 'Competition' },
    { value: 'Games', label: 'Games' },
    { value: 'Workshop', label: 'Workshop' },
  ];

  currentPage = 1;
  pageSize = 6;
  totalCount = 0;

  private searchSubject = new Subject<void>();

  ngOnInit(): void {

    this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
      this.currentPage = 1;
      this.loadEvents();
    });

    this.loadEvents();
  }

  loadEvents(): void {

    this.loading = true;

    this.eventService.getEvents(
      this.currentPage,
      this.pageSize,
      this.searchText,
      'all',
      this.categoryFilter
    ).subscribe({

      next: (response) => {
        this.events = response.data ?? response.results ?? [];
        this.totalCount = response.count ?? this.events.length;
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('Events load error:', err);
        this.loading = false;
      }

    });

  }

  onSearchInput(): void {
    this.searchSubject.next();
  }

  onCategoryChange(category: string): void {
    this.categoryFilter = category;
    this.currentPage = 1;
    this.loadEvents();
  }

  register(event: Event): void {

    if (event.is_registered || this.isRegistrationClosed(event)) {
      return;
    }

    this.registeringId = event.id!;

    this.eventService.registerEvent(event.id!).subscribe({

      next: () => {

        this.registeringId = null;

        Swal.fire({
          icon: 'success',
          title: 'Registered!',
          text: `You're registered for ${event.title}.`,
          timer: 1800,
          showConfirmButton: false
        });

        event.is_registered = true;
        event.registered_count = (event.registered_count ?? 0) + 1;
        this.cdr.detectChanges();
      },

      error: (err) => {

        this.registeringId = null;

        Swal.fire({
          icon: 'error',
          title: 'Registration Failed',
          text: err.error?.message || err.error?.detail || 'Unable to register for this event.'
        });
      }

    });

  }

  getImageUrl(image: string | null | undefined): string {

    if (!image) return 'assets/images/event-placeholder.jpg';

    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }

    return this.mediaUrl + image;
  }

  getFillPercent(event: Event): number {

    if (!event.max_participants) return 0;

    const count = event.registered_count ?? 0;

    return Math.min(100, Math.round((count / event.max_participants) * 100));
  }

  isRegistrationClosed(event: Event): boolean {

    const deadline = new Date(event.registration_deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isFull = (event.registered_count ?? 0) >= event.max_participants;
    const isPastDeadline = deadline < today;
    const isNotUpcoming = event.status !== 'Upcoming';

    return isFull || isPastDeadline || isNotUpcoming;
  }

  getButtonLabel(event: Event): string {

    if (event.is_registered) return 'Registered';
    if ((event.registered_count ?? 0) >= event.max_participants) return 'Fully Booked';

    const deadline = new Date(event.registration_deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (deadline < today) return 'Closed';
    if (event.status !== 'Upcoming') return 'Not Open';

    return 'Register Now';
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadEvents();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadEvents();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadEvents();
    }
  }

}
