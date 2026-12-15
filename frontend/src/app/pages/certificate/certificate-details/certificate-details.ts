import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  DomSanitizer,
  SafeResourceUrl
} from '@angular/platform-browser';

import Swal from 'sweetalert2';

import { CertificateService } from '../../../services/certificate.service';
import { Certificate } from '../../../models/certificate.model';
import { environment } from '../../../../environments/environment';


@Component({
  selector: 'app-certificate-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './certificate-details.html',
  styleUrl: './certificate-details.css'
})
export class CertificateDetails implements OnInit, OnDestroy {

  private certificateService = inject(CertificateService);
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private sanitizer = inject(DomSanitizer);

  mediaUrl = environment.mediaUrl;

  certificate: Certificate | null = null;

  loading = false;
  previewLoading = false;

  pdfUrl: SafeResourceUrl | null = null;

  // keep raw blob URL around so we can revoke it on destroy
  private objectUrl: string | null = null;


  ngOnInit(): void {

    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (id) {
      this.loadCertificate(id);
    }

  }

  ngOnDestroy(): void {

    // free the blob memory once the user navigates away
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
    }

  }


  loadCertificate(id: number): void {

    this.loading = true;

    this.certificateService.getCertificate(id).subscribe({

      next: (response) => {

        this.certificate = response.data;
        this.loading = false;
        this.cdr.detectChanges();

        if (this.certificate?.certificate_file) {
          this.loadPdfPreview(this.certificate.certificate_file);
        }
      },

      error: (err) => {

        console.error('Certificate loading error:', err);
        this.loading = false;

        Swal.fire('Error', 'Unable to load certificate.', 'error');
        this.router.navigate(['/admin/certificates']);
      }

    });

  }


  /**
   * Fetches the PDF as a blob (instead of setting the iframe's `src`
   * directly to the raw file URL). This sidesteps the browser blocking
   * the embed due to X-Frame-Options / cross-origin restrictions on
   * the Django media response — the resulting blob: URL is local to
   * the browser and isn't subject to those headers.
   */
  loadPdfPreview(fileUrl: string): void {

  this.previewLoading = true;

  const url = this.getFileUrl(fileUrl);

  this.http.get(url, { responseType: 'blob' }).subscribe({

    next: (blob) => {

      if (this.objectUrl) {
        URL.revokeObjectURL(this.objectUrl);
      }

      this.objectUrl = URL.createObjectURL(blob);

      // Append PDF viewer params to hide Chrome's built-in toolbar,
      // navigation panel, and scrollbar — leaves just the rendered page.
      const cleanUrl = `${this.objectUrl}#toolbar=0&navpanes=0&scrollbar=0&view=Fit`;

      this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(cleanUrl);

      this.previewLoading = false;
      this.cdr.detectChanges();
    },

    error: (err) => {

      console.error('PDF preview load error:', err);
      this.previewLoading = false;
      this.pdfUrl = null;
      this.cdr.detectChanges();
    }

  });

}


  getFileUrl(file: string | null): string {

    if (!file) {
      return '';
    }

    if (file.startsWith('http://') || file.startsWith('https://')) {
      return file;
    }

    const baseUrl = this.mediaUrl.endsWith('/')
      ? this.mediaUrl.slice(0, -1)
      : this.mediaUrl;

    const filePath = file.startsWith('/') ? file.substring(1) : file;

    return `${baseUrl}/${filePath}`;
  }


  downloadCertificate(): void {

    if (!this.certificate?.certificate_file) {
      return;
    }

    // reuse the already-fetched blob if we have it — avoids a second
    // network round-trip and guarantees the download works even if
    // the raw URL would otherwise be blocked/redirected
    if (this.objectUrl) {

      const link = document.createElement('a');
      link.href = this.objectUrl;
      link.download = `certificate_${this.certificate.user_name}.pdf`;
      link.click();
      return;
    }

    const url = this.getFileUrl(this.certificate.certificate_file);
    window.open(url, '_blank');
  }


  deleteCertificate(): void {

    Swal.fire({
      title: 'Delete Certificate?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    }).then(result => {

      if (!result.isConfirmed || !this.certificate) {
        return;
      }

      this.certificateService.deleteCertificate(this.certificate.id).subscribe({

        next: () => {

          Swal.fire({
            icon: 'success',
            title: 'Deleted',
            timer: 1500,
            showConfirmButton: false
          });

          this.router.navigate(['/admin/certificates']);
        },

        error: () => {
          Swal.fire('Error', 'Unable to delete certificate.', 'error');
        }

      });

    });

  }


  goBack(): void {
    this.router.navigate(['/admin/certificates']);
  }


  getTypeIcon(type: string): string {

    if (type === 'Winner') return 'emoji_events';
    if (type === 'Runner-up') return 'military_tech';

    return 'workspace_premium';
  }

}
