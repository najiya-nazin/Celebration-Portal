import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { VolunteerService } from '../../../services/volunteer.service';
import { Volunteer } from '../../../models/volunteer.mode';

@Component({
  selector: 'app-my-volunteer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-volunteer.html',
  styleUrl: './my-volunteer.css',
})

export class MyVolunteer implements OnInit {
  private volunteerService = inject(VolunteerService);

  volunteer: Volunteer | null = null;

  loading = true;

  ngOnInit(): void {
    this.loadApplication();
  }

  loadApplication(): void {

    this.volunteerService.getMyApplication().subscribe({

      next: (response) => {

        this.volunteer = response;

        this.loading = false;

      },

      error: () => {

        this.loading = false;

      }

    });

  }

}

