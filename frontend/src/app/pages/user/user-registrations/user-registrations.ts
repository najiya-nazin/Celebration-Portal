import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import Swal from 'sweetalert2';

import { environment } from '../../../../environments/environment';
import { EventService } from '../../../services/event.service';
import { GameService } from '../../../services/game.service';

export interface UnifiedRegistration {
  uid: string;
  kind: 'game' | 'event';
  itemId: number;
  title: string;
  subtitle: string;
  date: string;
  startTime: string;
  venue: string;
  imageUrl: string | null;
  status: string;
  registeredAt: string;
}

@Component({
  selector: 'app-user-registrations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user-registrations.html',
  styleUrl: './user-registrations.css',
})
export class UserRegistrations implements OnInit {
  private gameService = inject(GameService);
  private eventService = inject(EventService);
  private cdr = inject(ChangeDetectorRef);

  mediaUrl = environment.mediaUrl;

  registrations: UnifiedRegistration[] = [];

  loading = false;
  cancellingId: number | null = null;
  errorMessage = '';

  typeFilter: 'all' | 'game' | 'event' = 'all';
  searchText = '';

  ngOnInit(): void {
    this.loadRegistrations();
  }

  loadRegistrations(): void {
    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      games: this.gameService.getMyRegistrations().pipe(
        catchError(() => of({ success: false, data: [] }))
      ),
      events: this.eventService.getMyRegistrations().pipe(
        catchError(() => of({ success: false, data: [] }))
      ),
    }).subscribe({
      next: ({ games, events }) => {
        const gameItems: UnifiedRegistration[] = (games?.data ?? []).map((g: any) => ({
          uid: `game-${g.id}`,
          kind: 'game',
          itemId: g.game_id,
          title: g.game_title,
          subtitle: `${g.participation_type} Game`,
          date: g.game_date,
          startTime: g.start_time,
          venue: g.venue,
          imageUrl: this.resolveImage(g.image_url),
          status: g.status || 'Registered',
          registeredAt: g.registered_at,
        }));

        const eventItems: UnifiedRegistration[] = (events?.data ?? []).map((e: any) => ({
          uid: `event-${e.id}`,
          kind: 'event',
          itemId: e.event,
          title: e.event_title,
          subtitle: e.category ? `${e.category} Event` : 'Event',
          date: e.event_date || '',
          startTime: e.start_time || '',
          venue: e.venue || '',
          imageUrl: this.resolveImage(e.event_image),
          status: e.attended ? 'Attended' : (e.event_status === 'Completed' ? 'Completed' : 'Registered'),
          registeredAt: e.registered_at,
        }));

        this.registrations = [...gameItems, ...eventItems].sort(
          (a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime()
        );

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.registrations = [];
        this.loading = false;
        this.errorMessage = 'Unable to load your registrations right now.';
        this.cdr.detectChanges();
      },
    });
  }

  get gameCount(): number {
    return this.registrations.filter((r) => r.kind === 'game').length;
  }

  get eventCount(): number {
    return this.registrations.filter((r) => r.kind === 'event').length;
  }

  get filteredRegistrations(): UnifiedRegistration[] {
    const q = this.searchText.trim().toLowerCase();
    return this.registrations.filter((r) => {
      const matchesType = this.typeFilter === 'all' || r.kind === this.typeFilter;
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q) ||
        r.venue.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }

  setTypeFilter(type: 'all' | 'game' | 'event'): void {
    this.typeFilter = type;
  }

  clearFilters(): void {
    this.typeFilter = 'all';
    this.searchText = '';
  }

  canCancel(item: UnifiedRegistration): boolean {
    return item.kind === 'game' && item.status === 'Registered';
  }

  cancelGameRegistration(item: UnifiedRegistration): void {
    Swal.fire({
      title: 'Cancel Registration?',
      text: `Are you sure you want to cancel your registration for ${item.title}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Yes, Cancel',
      cancelButtonText: 'Keep Registration',
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.cancellingId = item.itemId;
      this.gameService.cancelRegistration(item.itemId).subscribe({
        next: () => {
          this.cancellingId = null;
          item.status = 'Cancelled';
          this.cdr.detectChanges();

          Swal.fire({
            icon: 'success',
            title: 'Cancelled',
            text: `Registration for ${item.title} has been cancelled.`,
            timer: 1800,
            showConfirmButton: false,
          });
        },
        error: (err) => {
          this.cancellingId = null;
          Swal.fire({
            icon: 'error',
            title: 'Unable to Cancel',
            text: err.error?.message || 'Could not cancel registration.',
          });
        },
      });
    });
  }

  getStatusClass(status: string): string {
    const val = (status || '').toLowerCase();
    if (val === 'cancelled') return 'cancelled';
    if (val === 'completed' || val === 'attended') return 'completed';
    return 'registered';
  }

  private resolveImage(img: string | null | undefined): string | null {
    if (!img) return null;
    if (img.startsWith('http://') || img.startsWith('https://')) {
      return img;
    }
    return this.mediaUrl + img;
  }
}
