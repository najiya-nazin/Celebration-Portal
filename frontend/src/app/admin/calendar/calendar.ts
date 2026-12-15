import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { CalendarService } from '../../services/calendar.service';
import { CalendarEvent } from '../../models/calendar-event';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule
  ],
  templateUrl: './calendar.html',
  styleUrl: './calendar.css'
})
export class Calendar implements OnInit {

  private calendarService = inject(CalendarService);
  private cdr = inject(ChangeDetectorRef);

  currentDate = new Date();
  monthName = '';
  year = 0;
  selectedDay: number | null = null;

  days: (number | null)[] = [];

  readonly weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  /* =====================================================
     MONTH FILTER
  ===================================================== */

  readonly monthOptions = [
    { value: 0, label: 'January' },
    { value: 1, label: 'February' },
    { value: 2, label: 'March' },
    { value: 3, label: 'April' },
    { value: 4, label: 'May' },
    { value: 5, label: 'June' },
    { value: 6, label: 'July' },
    { value: 7, label: 'August' },
    { value: 8, label: 'September' },
    { value: 9, label: 'October' },
    { value: 10, label: 'November' },
    { value: 11, label: 'December' }
  ];

  selectedMonth = this.currentDate.getMonth();

  monthlyEvents: CalendarEvent[] = [];
  weeklyEvents: CalendarEvent[] = [];
  upcomingEvents: CalendarEvent[] = [];

  loadingMonthly = false;
  loadingUpcoming = false;

  ngOnInit(): void {
    this.generateCalendar();
    this.loadMonthlyEvents();
    this.loadWeeklyEvents();
    this.loadUpcomingEvents();
  }

  /* =====================================================
     JUMP TO SELECTED MONTH (same year as currently shown)
  ===================================================== */

  onMonthChange(): void {
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.selectedMonth,
      1
    );

    this.generateCalendar();
    this.loadMonthlyEvents();
  }

  generateCalendar(): void {
    this.days = [];

    this.monthName = this.currentDate.toLocaleString('default', { month: 'long' });
    this.year = this.currentDate.getFullYear();

    // keep dropdown in sync when navigating via arrows / Today button
    this.selectedMonth = this.currentDate.getMonth();

    const month = this.currentDate.getMonth();
    const firstDay = new Date(this.year, month, 1).getDay();
    const totalDays = new Date(this.year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      this.days.push(null);
    }

    for (let day = 1; day <= totalDays; day++) {
      this.days.push(day);
    }

    while (this.days.length < 42) {
      this.days.push(null);
    }

    const today = new Date();

    if (today.getMonth() === month && today.getFullYear() === this.year) {
      this.selectedDay = today.getDate();
    } else {
      this.selectedDay = 1;
    }
  }

  previousMonth(): void {
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() - 1,
      1
    );
    this.generateCalendar();
    this.loadMonthlyEvents();
  }

  nextMonth(): void {
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() + 1,
      1
    );
    this.generateCalendar();
    this.loadMonthlyEvents();
  }

  goToToday(): void {
    const today = new Date();
    this.currentDate = new Date(today.getFullYear(), today.getMonth(), 1);
    this.selectedDay = today.getDate();
    this.generateCalendar();
    this.loadMonthlyEvents();
  }

  selectDay(day: number | null): void {
    if (!day) return;
    this.selectedDay = day;
  }

  isToday(day: number | null): boolean {
    if (!day) return false;
    const today = new Date();
    return (
      day === today.getDate() &&
      this.currentDate.getMonth() === today.getMonth() &&
      this.currentDate.getFullYear() === today.getFullYear()
    );
  }

  loadMonthlyEvents(): void {
    this.loadingMonthly = true;
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth() + 1;

    this.calendarService.getMonthlyEvents(year, month).subscribe({
      next: (response: any) => {
        this.monthlyEvents = response.data || [];
        this.loadingMonthly = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Monthly events error:', err);
        this.monthlyEvents = [];
        this.loadingMonthly = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadWeeklyEvents(): void {
    this.calendarService.getWeeklyEvents().subscribe({
      next: (response: any) => {
        this.weeklyEvents = response.data || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Weekly events error:', err);
        this.weeklyEvents = [];
        this.cdr.detectChanges();
      }
    });
  }

  loadUpcomingEvents(): void {
    this.loadingUpcoming = true;
    this.calendarService.getUpcomingEvents().subscribe({
      next: (response: any) => {
        this.upcomingEvents = response.data || [];
        this.loadingUpcoming = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Upcoming events error:', err);
        this.upcomingEvents = [];
        this.loadingUpcoming = false;
        this.cdr.detectChanges();
      }
    });
  }

  getEvents(day: number | null): CalendarEvent[] {
    if (!day) return [];

    return this.monthlyEvents.filter(event => {
      const parts = event.date.split('-');
      const eventYear = Number(parts[0]);
      const eventMonth = Number(parts[1]) - 1;
      const eventDay = Number(parts[2]);

      return (
        eventDay === day &&
        eventMonth === this.currentDate.getMonth() &&
        eventYear === this.currentDate.getFullYear()
      );
    });
  }

  getSelectedDayEvents(): CalendarEvent[] {
    return this.getEvents(this.selectedDay);
  }

  formatTime(time: string): string {
    if (!time) return '';
    return time.substring(0, 5);
  }

  formatDate(date: string): string {
    if (!date) return '';
    const parts = date.split('-');
    if (parts.length !== 3) return date;

    const formatted = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

    return formatted.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  getEventClass(event: CalendarEvent): string {
    const category = event.category?.toLowerCase() || '';

    if (category.includes('game')) return 'event-orange';
    if (category.includes('cultur') || category.includes('celebr')) return 'event-green';
    if (category.includes('food')) return 'event-blue';
    if (category.includes('competition')) return 'event-purple';

    return 'event-gold';
  }

  get totalEvents(): number {
    return this.monthlyEvents.length;
  }

  get upcomingCount(): number {
    return this.upcomingEvents.length;
  }

  get todayEventCount(): number {
    const today = new Date();

    if (
      today.getMonth() !== this.currentDate.getMonth() ||
      today.getFullYear() !== this.currentDate.getFullYear()
    ) {
      return 0;
    }

    return this.getEvents(today.getDate()).length;
  }
}
