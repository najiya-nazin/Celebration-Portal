import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';

import { TeamService } from '../../../services/team.service';
import { Team } from '../../../models/team.model';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './team-details.html',
  styleUrl: './team-details.css'
})
export class TeamDetails implements OnInit {

  private teamService = inject(TeamService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  team: Team | null = null;
  loading = false;

  ngOnInit(): void {

    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (id) {
      this.loadTeam(id);
    }

  }

  loadTeam(id: number): void {

    this.loading = true;

    this.teamService.getTeam(id).subscribe({

      next: (response) => {
        this.team = response.data;
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: () => {
        this.loading = false;
        Swal.fire('Error', 'Unable to load team details.', 'error');
        this.router.navigate(['/admin/teams']);
      }

    });

  }

  editTeam(): void {
    this.router.navigate(['/admin/teams/edit', this.team?.id]);
  }

  deleteTeam(): void {

    Swal.fire({
      title: 'Delete Team?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed || !this.team) return;

      this.teamService.deleteTeam(this.team.id).subscribe({

        next: () => {
          Swal.fire({ icon: 'success', title: 'Deleted', timer: 1500, showConfirmButton: false });
          this.router.navigate(['/admin/teams']);
        },

        error: () => {
          Swal.fire('Error', 'Unable to delete team.', 'error');
        }

      });

    });

  }

  goBack(): void {
    this.router.navigate(['/admin/teams']);
  }

}
