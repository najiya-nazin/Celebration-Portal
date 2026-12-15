import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { TeammemberService } from '../../../services/teammember.service';
import { TeamMember } from '../../../models/teammember.model';


@Component({
  selector: 'app-team-member-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './teammember-details.html',
  styleUrl: './teammember-details.css'
})
export class TeammemberDetails implements OnInit {

  private teamMemberService = inject(TeammemberService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  member: TeamMember | null = null;
  loading = false;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.loadMember(Number(idParam));
    }
  }

  loadMember(id: number): void {
    this.loading = true;
    this.teamMemberService.getTeamMember(id).subscribe({
      next: (member) => {
        this.member = member;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  editMember(): void {
    if (this.member) {
      this.router.navigate(['/admin/team-members/edit', this.member.id]);
    }
  }

  deleteMember(): void {
    if (!this.member) return;

    Swal.fire({
      title: 'Remove Member?',
      text: 'This will remove the member from the team. This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Remove',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed || !this.member) return;

      this.teamMemberService.deleteTeamMember(this.member.id).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Removed',
            timer: 1500,
            showConfirmButton: false
          });
          this.goBack();
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.error?.message || 'Unable to remove member.'
          });
        }
      });

    });
  }

  goBack(): void {
    if (this.member) {
      this.router.navigate(['/admin/team-members'], { queryParams: { team: this.member.team } });
    } else {
      this.router.navigate(['/admin/team-members']);
    }
  }
}
