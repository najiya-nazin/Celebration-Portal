import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { EventService } from '../../../services/event.service';
import { environment } from '../../../../environments/environment';
import { Event } from '../../../models/event';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-event-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './event-details.html',
  styleUrl: './event-details.css'
})
export class EventDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private eventService = inject(EventService);
  private cdr = inject(ChangeDetectorRef);

  environment = environment;

  event!: Event;

  // ==============================
  // USER ROLE
  // ==============================

  isAdmin = false;

  userRole = '';

getUserRole(): void {

  const userData = localStorage.getItem('user');

  if (userData) {

    const user = JSON.parse(userData);

    this.userRole = user.role;

    console.log('User Role:', this.userRole);

  }

}


  ngOnInit(): void {

  this.getUserRole();

  this.loadEvent();

}


  // ==============================
  // CHECK LOGGED-IN USER
  // ==============================

  checkUserRole(): void {

    const role = localStorage.getItem('role');

    this.isAdmin = role === 'ADMIN';

  }


  // ==============================
  // LOAD EVENT
  // ==============================

  loadEvent(): void {

    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    this.eventService.getEvent(id).subscribe({

      next: (response) => {

        this.event = response.data;

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error(
          'Error loading event:',
          error
        );

      }

    });

  }


  // ==============================
  // REGISTER EVENT
  // ==============================

  registerEvent(): void {

    if (this.isAdmin) {
      return;
    }

    if (!this.event?.id) {
      return;
    }

    this.eventService
      .registerEvent(this.event.id)
      .subscribe({

        next: (response) => {

          Swal.fire({
            icon: 'success',
            title: 'Registered!',
            text: response.message || 'Successfully registered for event.',
            timer: 1800,
            showConfirmButton: false
          });

          this.loadEvent();

        },

        error: (error) => {

          Swal.fire({
            icon: 'error',
            title: 'Registration Failed',
            text: error?.error?.message || 'Unable to register for this event.'
          });

        }

      });

  }

}
