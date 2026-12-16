import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VolunteerService } from '../../../services/volunteer.service';
import { Volunteer } from '../../../models/volunteer.mode';

@Component({
  selector: 'app-my-volunteer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-volunteer.html',
  styleUrl: './my-volunteer.css',
})
export class MyVolunteer implements OnInit {
  private volunteerService = inject(VolunteerService);
  private cdr = inject(ChangeDetectorRef);

  volunteer: Volunteer | null = null;
  loading = true;

  ngOnInit(): void {
    this.loadApplication();
  }

  loadApplication(): void {
    this.loading = true;
    this.volunteerService.getMyApplication().subscribe({
      next: (response) => {
        this.volunteer = response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.volunteer = null;
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
}
