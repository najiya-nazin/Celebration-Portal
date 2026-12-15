import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

import { GameService } from '../../../services/game.service';
import { Game } from '../../../models/game.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-game-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game-details.html',
  styleUrl: './game-details.css'
})
export class GameDetails implements OnInit {

  private gameService = inject(GameService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  mediaUrl = environment.mediaUrl;

  game: Game | null = null;
  loading = false;

  ngOnInit(): void {

    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (id) {
      this.loadGame(id);
    }

  }

  loadGame(id: number): void {

    this.loading = true;

    this.gameService.getGame(id).subscribe({

      next: (response) => {
        this.game = response.data;
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: () => {
        this.loading = false;
        Swal.fire('Error', 'Unable to load game details.', 'error');
        this.router.navigate(['/admin/games']);
      }

    });

  }

  getImageUrl(image: string | null | undefined): string {

    if (!image) return '';

    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }

    return this.mediaUrl + image;
  }

  editGame(): void {
    this.router.navigate(['/admin/games/edit', this.game?.id]);
  }

  deleteGame(): void {

    Swal.fire({
      title: 'Delete Game?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed || !this.game) return;

      this.gameService.deleteGame(this.game.id).subscribe({

        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Deleted',
            timer: 1500,
            showConfirmButton: false
          });
          this.router.navigate(['/admin/games']);
        },

        error: () => {
          Swal.fire('Error', 'Unable to delete game.', 'error');
        }

      });

    });

  }

  goBack(): void {
    this.router.navigate(['/admin/games']);
  }

  formatTime(time: string): string {
    if (!time) return '';
    return time.substring(0, 5);
  }

}
