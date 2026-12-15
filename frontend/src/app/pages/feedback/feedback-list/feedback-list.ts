import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  Subject,
  debounceTime
} from 'rxjs';

import { FeedbackService } from '../../../services/feedback.service';
import { Feedback } from '../../../models/feedback.model';


@Component({
  selector: 'app-feedback-list',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl: './feedback-list.html',
  styleUrl: './feedback-list.css'
})
export class FeedbackList implements OnInit {

  private cdr = inject(ChangeDetectorRef);

  // =====================================================
  // DATA
  // =====================================================

  feedbacks: Feedback[] = [];

  loading = false;


  // =====================================================
  // FILTERS
  // =====================================================

  search = '';

  rating = '';


  // =====================================================
  // PAGINATION
  // =====================================================

  currentPage = 1;

  pageSize = 5;

  totalCount = 0;

  totalPages = 1;


  // =====================================================
  // SEARCH DEBOUNCE
  // =====================================================

  private searchSubject = new Subject<void>();


  constructor(
    private feedbackService: FeedbackService
  ) {}


  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    this.searchSubject
      .pipe(
        debounceTime(400)
      )
      .subscribe(() => {

        this.loadFeedback();

      });


    this.loadFeedback();

  }


  // =====================================================
  // LOAD FEEDBACK
  // =====================================================

  loadFeedback(): void {

    this.loading = true;


    this.feedbackService.getFeedback(
      this.search,
      this.rating,
      this.currentPage,
      this.pageSize
    ).subscribe({

      next: (response) => {

        console.log('Feedback response:', response);


        // Backend paginated data
        this.feedbacks = response.data ?? [];


        // Total records from backend
        this.totalCount = response.count ?? 0;


        // Calculate total pages
        this.totalPages =
          Math.ceil(
            this.totalCount / this.pageSize
          ) || 1;


        this.loading = false;


        this.cdr.detectChanges();

      },


      error: (error) => {

        console.error(
          'Failed to load feedback:',
          error
        );

        this.feedbacks = [];

        this.totalCount = 0;

        this.totalPages = 1;

        this.loading = false;

      }

    });

  }


  // =====================================================
  // SEARCH
  // =====================================================

  onSearchInput(): void {

    // Always return to first page
    // when searching

    this.currentPage = 1;

    this.searchSubject.next();

  }


  // =====================================================
  // RATING FILTER
  // =====================================================

  onRatingChange(): void {

    // Return to first page

    this.currentPage = 1;

    this.loadFeedback();

  }


  // =====================================================
  // CLEAR FILTERS
  // =====================================================

  clearFilters(): void {

    this.search = '';

    this.rating = '';

    this.currentPage = 1;

    this.loadFeedback();

  }


  // =====================================================
  // USER INITIAL
  // =====================================================

  getInitials(name?: string): string {

    if (!name) {
      return '?';
    }

    return name
      .trim()
      .charAt(0)
      .toUpperCase();

  }


  // =====================================================
  // AVATAR COLOR
  // =====================================================

  getAvatarColor(name?: string): string {

    const colors = [
      '#0B4F2F',
      '#D97706',
      '#2563EB',
      '#7C3AED',
      '#DC2626',
      '#0891B2'
    ];


    if (!name) {
      return colors[0];
    }


    const index =
      name
        .split('')
        .reduce(
          (sum, c) =>
            sum + c.charCodeAt(0),
          0
        ) % colors.length;


    return colors[index];

  }


  // =====================================================
  // RATING CLASS
  // =====================================================

  getRatingClass(
    rating: number
  ): string {

    switch (rating) {

      case 5:
        return 'excellent';

      case 4:
        return 'good';

      case 3:
        return 'average';

      case 2:
        return 'poor';

      default:
        return 'bad';

    }

  }


  // =====================================================
  // STATISTICS
  // =====================================================

  get totalFeedback(): number {

    return this.totalCount;

  }


  get averageRating(): string {

    if (this.feedbacks.length === 0) {
      return '0.00';
    }


    const sum =
      this.feedbacks.reduce(
        (acc, feedback) =>
          acc + feedback.rating,
        0
      );


    return (
      sum / this.feedbacks.length
    ).toFixed(2);

  }


  get positiveCount(): number {

    return this.feedbacks.filter(
      feedback =>
        feedback.rating === 5
    ).length;

  }


  get needsImprovementCount(): number {

    return this.feedbacks.filter(
      feedback =>
        feedback.rating <= 3
    ).length;

  }


  // =====================================================
  // CURRENT PAGE DATA
  // =====================================================

  get pagedFeedbacks(): Feedback[] {

    // Backend already paginated the data.
    // DO NOT slice it again.

    return this.feedbacks;

  }


  // =====================================================
  // PAGE NUMBERS
  // =====================================================

  get pageNumbers(): number[] {

    return Array.from(
      {
        length: this.totalPages
      },
      (_, i) => i + 1
    );

  }


  // =====================================================
  // GO TO PAGE
  // =====================================================

  goToPage(page: number): void {

    if (
      page < 1 ||
      page > this.totalPages ||
      page === this.currentPage
    ) {
      return;
    }


    this.currentPage = page;

    this.loadFeedback();

  }


  // =====================================================
  // PREVIOUS
  // =====================================================

  previousPage(): void {

    if (this.currentPage > 1) {

      this.currentPage--;

      this.loadFeedback();

    }

  }


  // =====================================================
  // NEXT
  // =====================================================

  nextPage(): void {

    if (
      this.currentPage <
      this.totalPages
    ) {

      this.currentPage++;

      this.loadFeedback();

    }

  }

}
