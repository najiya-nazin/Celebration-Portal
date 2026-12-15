import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  ViewChild,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { BaseChartDirective } from 'ng2-charts';
import {
  Chart,
  ChartConfiguration,
  ChartData,
  ChartType,
  Plugin as ChartPlugin,
  registerables
} from 'chart.js';

import { DashboardService } from '../../services/dashboard.service';
import { RouterLink } from '@angular/router';

Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective, RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {

  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  dashboard: any;
  loading = true;
  today = new Date();

  @ViewChild('barChart', { read: BaseChartDirective }) barChart?: BaseChartDirective;
  @ViewChild('doughnutChart', { read: BaseChartDirective }) doughnutChart?: BaseChartDirective;

  public barChartType: ChartType = 'bar';

  public statusColors: Record<string, string> = {
    upcoming: '#16A34A',
    ongoing: '#F59E0B',
    completed: '#2563EB',
    cancelled: '#DC2626'
  };

  public categoryStatusColors: Record<string, string> = {
  cultural: 'cat-green',
  games: 'cat-orange',
  food: 'cat-blue',
  competition: 'cat-purple',
  workshop: 'cat-gold'
};

  public barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      {
        label: 'Events',
        data: [],
        backgroundColor: [],
        borderRadius: 8,
        maxBarThickness: 60
      }
    ]
  };

  public barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0B4F2F',
        padding: 12,
        cornerRadius: 8
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#6b7280', font: { size: 12.5, weight: 600 } }
      },
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, color: '#9ca3af', font: { size: 12 } },
        grid: { color: '#F0F2F1' }
      }
    }
  };

  public doughnutChartType: ChartType = 'doughnut';

  public categoryColors = ['#0B4F2F', '#F59E0B', '#3B82F6', '#8B5CF6', '#9CA3AF'];

  public doughnutChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: this.categoryColors,
        borderWidth: 0,
        hoverOffset: 6
      }
    ]
  };

  public doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0B4F2F',
        padding: 10,
        cornerRadius: 8
      }
    }
  };

  public centerTextPlugin: ChartPlugin<'doughnut'> = {
    id: 'centerText',
    afterDraw: (chart) => {
      const total = (chart.data.datasets[0].data as number[])
        .reduce((sum, val) => sum + (val ?? 0), 0);

      if (!total) return;

      const { ctx, chartArea } = chart;
      const centerX = (chartArea.left + chartArea.right) / 2;
      const centerY = (chartArea.top + chartArea.bottom) / 2;

      ctx.save();

      ctx.font = '700 26px Poppins, sans-serif';
      ctx.fillStyle = '#14251C';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(total), centerX, centerY - 10);

      ctx.font = '600 12px Poppins, sans-serif';
      ctx.fillStyle = '#9ca3af';
      ctx.fillText('Events', centerX, centerY + 14);

      ctx.restore();
    }
  };


  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.dashboardService.getDashboard().subscribe({
      next: (response) => {
        this.dashboard = response.data;
        this.cdr.detectChanges();

        const statusItems = this.dashboard.status_chart ?? [];
        this.barChartData.labels = statusItems.map((item: any) => item.status);
        this.barChartData.datasets[0].data = statusItems.map((item: any) => item.count);
        this.barChartData.datasets[0].backgroundColor = statusItems.map(
          (item: any) => this.statusColors[item.status?.toLowerCase()] ?? '#9CA3AF'
        );

        this.doughnutChartData.labels =
          this.dashboard.category_chart?.map((item: any) => item.category) ?? [];
        this.doughnutChartData.datasets[0].data =
          this.dashboard.category_chart?.map((item: any) => item.count) ?? [];

        this.loading = false;

        setTimeout(() => {
          this.barChart?.chart?.update();
          this.doughnutChart?.chart?.update();
        });
      },
      error: (error) => {
        console.error(error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getCategoryPercent(count: number): number {
    const total = this.dashboard?.category_chart?.reduce(
      (sum: number, c: any) => sum + c.count, 0
    ) || 1;
    return Math.round((count / total) * 100);
  }



  getCategoryClass(category: string): string {
  return this.categoryStatusColors[category?.toLowerCase()] ?? 'cat-gold';
}

// Only show non-cancelled events in the Upcoming Events widget
get filteredUpcomingEvents() {
  return (this.dashboard?.upcoming_events ?? [])
    .filter((e: any) => e.status?.toLowerCase() !== 'cancelled');
}

get hasFewUpcomingEvents(): boolean {
  const count = this.filteredUpcomingEvents.length;
  return count > 0 && count < 3;
}


get hasFewAnnouncements(): boolean {
  const count = this.dashboard?.recent_announcements?.length ?? 0;
  return count > 0 && count < 3;
}


}
