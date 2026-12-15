import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { ReportsService } from '../../../services/reports.service';

import {
  ReportsData
} from '../../../models/reports.model';


@Component({
  selector: 'app-report',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './report.html',
  styleUrl: './report.css',
})
export class Report implements OnInit {

  private reportsService = inject(ReportsService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);


  // =====================================================
  // REPORT DATA
  // =====================================================

  reports: ReportsData | null = null;


  // =====================================================
  // STATES
  // =====================================================

  loading = false;
  errorMessage = '';


  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {
    this.loadReports();
  }


  // =====================================================
  // LOAD REPORTS
  // =====================================================

  loadReports(): void {

    this.loading = true;
    this.errorMessage = '';

    this.reportsService.getReports().subscribe({

      next: (response) => {

        if (response.success) {

          this.reports = response.data;

        } else {

          this.errorMessage =
            response.message || 'Unable to load reports.';

        }

        this.loading = false;
        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error(
          'Reports API Error:',
          error
        );

        this.loading = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to load reports. Please try again.';

        this.cdr.detectChanges();

      }

    });

  }


  // =====================================================
  // EVENT CATEGORIES
  // =====================================================

  getEventCategories(): {
    name: string;
    count: number;
  }[] {

    if (!this.reports?.events?.categories) {
      return [];
    }

    return Object.entries(
      this.reports.events.categories
    )
      .map(([name, count]) => ({
        name,
        count: Number(count)
      }))
      .sort((a, b) => b.count - a.count);

  }


  // =====================================================
  // VOLUNTEER ROLES
  // =====================================================

  getVolunteerRoles(): {
    name: string;
    count: number;
  }[] {

    if (!this.reports?.volunteers?.roles) {
      return [];
    }

    return Object.entries(
      this.reports.volunteers.roles
    )
      .map(([name, count]) => ({
        name,
        count: Number(count)
      }))
      .sort((a, b) => b.count - a.count);

  }


  // =====================================================
  // SPONSOR LEVELS
  // =====================================================

  getSponsorLevels(): {
    name: string;
    count: number;
  }[] {

    if (!this.reports?.sponsors?.levels) {
      return [];
    }

    return Object.entries(
      this.reports.sponsors.levels
    )
      .map(([name, count]) => ({
        name,
        count: Number(count)
      }))
      .sort((a, b) => b.count - a.count);

  }


  // =====================================================
  // FEEDBACK RATINGS
  // =====================================================

  getFeedbackRatings(): {
    rating: string;
    count: number;
  }[] {

    if (!this.reports?.feedback?.ratings) {
      return [];
    }

    return Object.entries(
      this.reports.feedback.ratings
    )
      .sort(
        ([a], [b]) =>
          Number(b) - Number(a)
      )
      .map(([rating, count]) => ({
        rating,
        count: Number(count)
      }));

  }


  // =====================================================
  // EVENT STATUS PERCENTAGE
  // =====================================================

  getEventPercentage(count: number): number {

    const total =
      this.reports?.events?.total || 0;

    if (!total) {
      return 0;
    }

    return Math.round(
      (count / total) * 100
    );

  }


  // =====================================================
  // REGISTRATION ATTENDANCE
  // =====================================================

  getAttendancePercentage(count: number): number {

    const total =
      this.reports?.registrations?.total || 0;

    if (!total) {
      return 0;
    }

    return Math.round(
      (count / total) * 100
    );

  }


  // =====================================================
  // VOLUNTEER PERCENTAGE
  // =====================================================

  getVolunteerPercentage(count: number): number {

    const total =
      this.reports?.volunteers?.total || 0;

    if (!total) {
      return 0;
    }

    return Math.round(
      (count / total) * 100
    );

  }


  // =====================================================
  // SPONSOR PERCENTAGE
  // =====================================================

  getSponsorPercentage(count: number): number {

    const total =
      this.reports?.sponsors?.total || 0;

    if (!total) {
      return 0;
    }

    return Math.round(
      (count / total) * 100
    );

  }


  // =====================================================
  // FEEDBACK PERCENTAGE
  // =====================================================

  getFeedbackPercentage(count: number): number {

    const total =
      this.reports?.feedback?.total || 0;

    if (!total) {
      return 0;
    }

    return Math.round(
      (count / total) * 100
    );

  }


  // =====================================================
  // EVENT DOUGHNUT
  // =====================================================

  getEventDonutBackground(): string {

    const total =
      this.reports?.events?.total || 0;

    if (!total) {
      return 'conic-gradient(#e5e7eb 0deg 360deg)';
    }

    const upcoming =
      this.reports?.events?.upcoming || 0;

    const ongoing =
      this.reports?.events?.ongoing || 0;

    const completed =
      this.reports?.events?.completed || 0;

    const cancelled =
      this.reports?.events?.cancelled || 0;


    const upcomingDeg =
      (upcoming / total) * 360;

    const ongoingDeg =
      (ongoing / total) * 360;

    const completedDeg =
      (completed / total) * 360;

    const cancelledDeg =
      (cancelled / total) * 360;


    const upcomingEnd =
      upcomingDeg;

    const ongoingEnd =
      upcomingEnd + ongoingDeg;

    const completedEnd =
      ongoingEnd + completedDeg;

    const cancelledEnd =
      completedEnd + cancelledDeg;


    return `
      conic-gradient(
        #2563eb 0deg ${upcomingEnd}deg,
        #f59e0b ${upcomingEnd}deg ${ongoingEnd}deg,
        #16a34a ${ongoingEnd}deg ${completedEnd}deg,
        #dc2626 ${completedEnd}deg ${cancelledEnd}deg
      )
    `;

  }


  // =====================================================
  // FEEDBACK STAR ARRAY
  // =====================================================

  get feedbackStars(): number[] {
    return [1, 2, 3, 4, 5];
  }


  // =====================================================
  // FEEDBACK STAR DISPLAY
  // =====================================================

  getFeedbackStarClass(
    star: number
  ): string {

    const rating =
      this.reports?.feedback?.average_rating || 0;

    return star <= Math.round(rating)
      ? 'filled'
      : 'empty';

  }


  // =====================================================
  // EVENT CATEGORY PERCENTAGE
  // =====================================================

  getCategoryPercentage(
    count: number
  ): number {

    const total =
      this.reports?.events?.total || 0;

    if (!total) {
      return 0;
    }

    return Math.round(
      (count / total) * 100
    );

  }


  // =====================================================
  // INSIGHT
  // =====================================================

  getInsightText(): string {

    if (!this.reports) {
      return '';
    }

    const users =
      this.reports.summary.total_users;

    const events =
      this.reports.summary.total_events;

    const registrations =
      this.reports.summary.total_registrations;

    const volunteers =
      this.reports.summary.total_volunteers;

    const sponsors =
      this.reports.summary.total_sponsors;

    const rating =
      this.reports.summary.average_rating;


    return `The portal currently has ${users} users, ${events} events and ${registrations} event registration${registrations === 1 ? '' : 's'}.
There ${volunteers === 1 ? 'is' : 'are'} ${volunteers} volunteer application${volunteers === 1 ? '' : 's'} and ${sponsors} active sponsor${sponsors === 1 ? '' : 's'}. User feedback currently averages ${rating} out of 5.`;

  }


  // =====================================================
  // VIEW ALL NAVIGATION
  // =====================================================

  viewEvents(): void {
    this.router.navigate(['/admin/events']);
  }


  viewRegistrations(): void {
    this.router.navigate(['/admin/events']);
  }


  viewFeedback(): void {
    this.router.navigate(['/admin/feedback']);
  }


  viewVolunteers(): void {
    this.router.navigate(['/admin/volunteers']);
  }


  viewSponsors(): void {
    this.router.navigate(['/admin/sponsors']);
  }


  viewCategories(): void {
    this.router.navigate(['/admin/events']);
  }


  // =====================================================
  // EXPORT PDF
  // =====================================================

  exportPDF(): void {

    this.reportsService.exportPDF().subscribe({

      next: (blob) => {

        this.downloadFile(
          blob,
          'onam-administrative-report.pdf'
        );

      },

      error: (error) => {

        console.error(
          'PDF export failed:',
          error
        );

        this.errorMessage =
          'Unable to export PDF report.';

      }

    });

  }


  // =====================================================
  // EXPORT EXCEL
  // =====================================================

  exportExcel(): void {

    this.reportsService.exportExcel().subscribe({

      next: (blob) => {

        this.downloadFile(
          blob,
          'onam-administrative-report.xlsx'
        );

      },

      error: (error) => {

        console.error(
          'Excel export failed:',
          error
        );

        this.errorMessage =
          'Unable to export Excel report.';

      }

    });

  }


  // =====================================================
  // DOWNLOAD
  // =====================================================

  private downloadFile(
    blob: Blob,
    filename: string
  ): void {

    const url =
      window.URL.createObjectURL(blob);

    const anchor =
      document.createElement('a');

    anchor.href = url;
    anchor.download = filename;

    document.body.appendChild(anchor);

    anchor.click();

    document.body.removeChild(anchor);

    window.URL.revokeObjectURL(url);

  }

}
