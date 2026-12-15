import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';
import Swal from 'sweetalert2';

import { CertificateService } from '../../../services/certificate.service';
import { GameService } from '../../../services/game.service';
import { Certificate, CertificateType } from '../../../models/certificate.model';
import { Game } from '../../../models/game.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-certificate-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './certificate-list.html',
  styleUrl: './certificate-list.css'
})
export class CertificateList implements OnInit {

  private certificateService = inject(CertificateService);
  private gameService = inject(GameService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  mediaUrl = environment.mediaUrl;

  certificates: Certificate[] = [];
  games: Game[] = [];

  loading = false;

  searchText = '';
  typeFilter = 'all';
  gameFilter = 'all';

  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  totalCertificates = 0;
  winnerCount = 0;
  runnerUpCount = 0;
  participationCount = 0;

  private searchSubject = new Subject<void>();

  ngOnInit(): void {

    this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
      this.currentPage = 1;
      this.loadCertificates();
    });

    this.loadGames();
    this.loadCertificates();
    this.loadStats();
  }

  loadGames(): void {

    this.gameService.getGames(1, 100).subscribe({
      next: (response) => {
        this.games = response.results;
        this.cdr.detectChanges();
      },
      error: () => {}
    });

  }

  loadCertificates(): void {

    this.loading = true;

    const gameId = this.gameFilter !== 'all' ? Number(this.gameFilter) : undefined;

    this.certificateService.getCertificates(
      this.currentPage,
      this.pageSize,
      this.searchText.trim() || undefined,
      this.typeFilter,
      gameId
    ).subscribe({

      next: (response) => {
        this.certificates = response.results;
        this.totalCount = response.count;
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error(err);
        this.loading = false;
      }

    });

  }

  loadStats(): void {

    this.certificateService.getCertificates(1, 1000).subscribe({
      next: (response) => {

        const all = response.results;

        this.totalCertificates = response.count;
        this.winnerCount = all.filter(c => c.certificate_type === 'Winner').length;
        this.runnerUpCount = all.filter(c => c.certificate_type === 'Runner-up').length;
        this.participationCount = all.filter(c => c.certificate_type === 'Participation').length;

        this.cdr.detectChanges();
      },
      error: () => {}
    });

  }

  onSearchInput(): void {
    this.searchSubject.next();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadCertificates();
  }

  clearFilters(): void {
    this.searchText = '';
    this.typeFilter = 'all';
    this.gameFilter = 'all';
    this.currentPage = 1;
    this.loadCertificates();
  }

  addCertificate(): void {
    this.router.navigate(['/admin/certificates/add']);
  }

  viewCertificate(id: number): void {
    this.router.navigate(['/admin/certificates', id]);
  }

  downloadCertificate(cert: Certificate): void {
    if (cert.certificate_file) {
      window.open(this.getFileUrl(cert.certificate_file), '_blank');
    }
  }

  getFileUrl(file: string): string {
    if (file.startsWith('http://') || file.startsWith('https://')) {
      return file;
    }
    return this.mediaUrl + file;
  }

  deleteCertificate(id: number): void {

    Swal.fire({
      title: 'Delete Certificate?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed) return;

      this.certificateService.deleteCertificate(id).subscribe({

        next: () => {
          Swal.fire({ icon: 'success', title: 'Deleted', timer: 1500, showConfirmButton: false });
          this.loadCertificates();
          this.loadStats();
        },

        error: (err) => {
          Swal.fire('Error', err.error?.message || 'Unable to delete certificate.', 'error');
        }

      });

    });

  }

  getTypeIcon(type: CertificateType): string {
    if (type === 'Winner') return 'emoji_events';
    if (type === 'Runner-up') return 'military_tech';
    return 'workspace_premium';
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadCertificates();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadCertificates();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadCertificates();
    }
  }

}
