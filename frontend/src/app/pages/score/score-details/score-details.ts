import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

import { ScoreService } from '../../../services/score.service';
import { Score } from '../../../models/score.model';

@Component({
  selector: 'app-score-details',
  standalone: true,
  imports: [CommonModule,],
  templateUrl: './score-details.html',
  styleUrl: './score-details.css'
})
export class ScoreDetails implements OnInit {

  private scoreService = inject(ScoreService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  score: Score | null = null;
  loading = false;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.loadScore(Number(idParam));
    }
  }

  loadScore(id: number): void {
    this.loading = true;
    this.scoreService.getScore(id).subscribe({
      next: (score) => {
        this.score = score;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  editScore(): void {
    if (this.score) {
      this.router.navigate(['/admin/scores/edit', this.score.id]);
    }
  }

  deleteScore(): void {
    if (!this.score) return;

    Swal.fire({
      title: 'Delete Score?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed || !this.score) return;

      this.scoreService.deleteScore(this.score.id).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Deleted',
            timer: 1500,
            showConfirmButton: false
          });
          this.router.navigate(['/admin/scores']);
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.error?.message || 'Unable to delete score.'
          });
        }
      });

    });
  }

  goBack(): void {
    this.router.navigate(['/admin/scores']);
  }
}
