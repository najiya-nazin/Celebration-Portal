import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-splash',
  standalone: true,
  imports: [],
  templateUrl: './splash.html',
  styleUrl: './splash.css'
})
export class Splash implements OnInit, OnDestroy {
  days = signal('00');
  hours = signal('00');
  minutes = signal('00');
  seconds = signal('00');
  pct = signal(0);

  private readonly target = new Date('2026-08-26T00:00:00+05:30').getTime();
  private timer?: any;
  private pctTimer?: any;
  private navTimer?: any;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.tick();
    this.timer = setInterval(() => this.tick(), 1000);

    this.pctTimer = setInterval(() => {
      this.pct.set(Math.min(this.pct() + 1, 100));
      if (this.pct() >= 100) clearInterval(this.pctTimer);
    }, 50);

    this.navTimer = setTimeout(() => this.router.navigate(['/login']), 5000);
  }

  private tick(): void {
    let diff = Math.max(0, this.target - Date.now());
    const d = Math.floor(diff / 86400000); diff -= d * 86400000;
    const h = Math.floor(diff / 3600000);  diff -= h * 3600000;
    const m = Math.floor(diff / 60000);    diff -= m * 60000;
    const s = Math.floor(diff / 1000);
    this.days.set(this.pad(d));
    this.hours.set(this.pad(h));
    this.minutes.set(this.pad(m));
    this.seconds.set(this.pad(s));
  }

  private pad(n: number): string { return n < 10 ? '0' + n : String(n); }

  ngOnDestroy(): void {
    clearInterval(this.timer);
    clearInterval(this.pctTimer);
    clearTimeout(this.navTimer);
  }
}
