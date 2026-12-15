import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';

import { MatchService } from '../../../services/match.service';
import { Match } from '../../../models/match.model';

@Component({
  selector: 'app-match-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './match-details.html',
  styleUrl: './match-details.css'
})
export class MatchDetails implements OnInit {

  private matchService = inject(MatchService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  match: Match | null = null;
  loading = false;

  ngOnInit(): void {

    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (id) {
      this.loadMatch(id);
    }

  }

  loadMatch(id: number): void {

    this.loading = true;

    this.matchService.getMatch(id).subscribe({

      next: (match) => {
        this.match = match;
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: () => {
        this.loading = false;
        Swal.fire('Error', 'Unable to load match details.', 'error');
        this.router.navigate(['/admin/matches']);
      }

    });

  }

  editMatch(): void {
    this.router.navigate(['/admin/matches/edit', this.match?.id]);
  }

  deleteMatch(): void {

    Swal.fire({
      title: 'Delete Match?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed || !this.match) return;

      this.matchService.deleteMatch(this.match.id).subscribe({

        next: () => {
          Swal.fire({ icon: 'success', title: 'Deleted', timer: 1500, showConfirmButton: false });
          this.router.navigate(['/admin/matches']);
        },

        error: () => {
          Swal.fire('Error', 'Unable to delete match.', 'error');
        }

      });

    });

  }

  goBack(): void {
    this.router.navigate(['/admin/matches']);
  }

  formatTime(time: string): string {
    if (!time) return '';
    return time.substring(0, 5);
  }

}
