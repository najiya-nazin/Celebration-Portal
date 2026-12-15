import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CertificateService } from '../../../services/certificate.service';
import { Certificate } from '../../../models/certificate.model';
import { environment } from '../../../../environments/environment';




@Component({
  selector: 'app-user-certificates',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-certificates.html',
  styleUrl: './user-certificates.css'
})
export class UserCertificates implements OnInit {

  private certificateService =
    inject(CertificateService);

  public router =
    inject(Router);

  private cdr =
    inject(ChangeDetectorRef);


  certificates: Certificate[] = [];

  loading = true;

  errorMessage = '';


  mediaUrl =
    environment.mediaUrl;


  ngOnInit(): void {

    this.loadCertificates();

  }


  loadCertificates(): void {

    this.loading = true;

    this.errorMessage = '';


    this.certificateService
      .getMyCertificates()
      .subscribe({

        next: (response) => {

          console.log(
            'My certificates:',
            response
          );

          this.certificates =
            response.data || [];

          this.loading = false;

          this.cdr.detectChanges();

        },


        error: (error) => {

          console.error(
            'Failed to load certificates:',
            error
          );

          this.errorMessage =
            'Unable to load your certificates.';

          this.loading = false;

          this.cdr.detectChanges();

        }

      });

  }


  getFileUrl(
    file: string | null
  ): string {

    if (!file) {
      return '';
    }


    if (
      file.startsWith('http://') ||
      file.startsWith('https://')
    ) {

      return file;

    }


    return this.mediaUrl + file;

  }


  viewCertificate(
    certificate: Certificate
  ): void {

    if (!certificate.certificate_file) {

      return;

    }


    const url =
      this.getFileUrl(
        certificate.certificate_file
      );


    window.open(
      url,
      '_blank'
    );

  }


  downloadCertificate(
    certificate: Certificate
  ): void {

    if (!certificate.certificate_file) {

      return;

    }


    const url =
      this.getFileUrl(
        certificate.certificate_file
      );


    const link =
      document.createElement('a');

    link.href = url;

    link.target = '_blank';

    link.download =
      `${certificate.game_title}-${certificate.certificate_type}-Certificate.pdf`;


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

  }


  getCertificateIcon(
    type: string
  ): string {

    switch (type) {

      case 'Winner':
        return 'emoji_events';

      case 'Runner-up':
        return 'military_tech';

      default:
        return 'workspace_premium';

    }

  }


  getTypeClass(
    type: string
  ): string {

    switch (type) {

      case 'Winner':
        return 'winner';

      case 'Runner-up':
        return 'runner-up';

      default:
        return 'participation';

    }

  }


  goBack(): void {

    this.router.navigate([
      '/user/dashboard'
    ]);

  }

}
