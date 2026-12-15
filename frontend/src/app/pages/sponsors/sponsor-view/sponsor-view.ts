import {
  ChangeDetectorRef,
  Component,
  HostListener,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { environment } from '../../../../environments/environment';
import { Sponsor } from '../../../models/sponsor.model';
import { SponsorService } from '../../../services/sponsor.service';

interface TierMeta {
  key: string;
  label: string;
  icon: string;
  badgeClass: string;
}

@Component({
  selector: 'app-sponsor-view',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './sponsor-view.html',
  styleUrl: './sponsor-view.css',
})
export class SponsorViewComponent implements OnInit {
  private sponsorService = inject(SponsorService);
  private cdr = inject(ChangeDetectorRef);

  mediaUrl = environment.mediaUrl;

  sponsors: Sponsor[] = [];
  selectedSponsor: Sponsor | null = null;
  selectedIndex = -1;

  loading = false;
  errorMessage = '';

  searchText = '';
  selectedTier = 'All';
  copiedWebsite = false;

  readonly tiers: TierMeta[] = [
    { key: 'Title', label: 'Title Sponsor', icon: 'emoji_events', badgeClass: 'tier-title' },
    { key: 'Gold', label: 'Gold Sponsors', icon: 'workspace_premium', badgeClass: 'tier-gold' },
    { key: 'Silver', label: 'Silver Sponsors', icon: 'military_tech', badgeClass: 'tier-silver' },
    { key: 'Bronze', label: 'Bronze Sponsors', icon: 'verified', badgeClass: 'tier-bronze' },
    { key: 'Partner', label: 'Community Partners', icon: 'handshake', badgeClass: 'tier-partner' },
  ];

  ngOnInit(): void {
    this.loadSponsors();
  }

  loadSponsors(): void {
    this.loading = true;
    this.errorMessage = '';

    this.sponsorService
      .getSponsors(undefined, undefined, 'Active', 1, 100)
      .subscribe({
        next: (res) => {
          this.sponsors = (res.results ?? []).filter((s) => s.is_active !== false);
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.sponsors = [];
          this.loading = false;
          this.errorMessage = 'Unable to load sponsors right now.';
          this.cdr.detectChanges();
        },
      });
  }

  get filteredSponsors(): Sponsor[] {
    const query = this.searchText.trim().toLowerCase();
    return this.sponsors.filter((sponsor) => {
      const matchesTier =
        this.selectedTier === 'All' || sponsor.level === this.selectedTier;
      const matchesQuery =
        !query ||
        sponsor.name.toLowerCase().includes(query) ||
        (sponsor.description || '').toLowerCase().includes(query) ||
        sponsor.level.toLowerCase().includes(query);
      return matchesTier && matchesQuery;
    });
  }

  get visibleTiers(): TierMeta[] {
    return this.tiers.filter((tier) => this.getSponsorsByTier(tier.key).length > 0);
  }

  getSponsorsByTier(level: string): Sponsor[] {
    return this.filteredSponsors.filter((s) => s.level === level);
  }

  getTierCount(level: string): number {
    if (level === 'All') return this.sponsors.length;
    return this.sponsors.filter((s) => s.level === level).length;
  }

  getTierMeta(level: string): TierMeta {
    return (
      this.tiers.find((t) => t.key === level) ?? {
        key: level,
        label: level,
        icon: 'handshake',
        badgeClass: 'tier-partner',
      }
    );
  }

  selectTier(tier: string): void {
    this.selectedTier = tier;
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedTier = 'All';
  }

  openSponsorModal(sponsor: Sponsor): void {
    const list = this.filteredSponsors;
    this.selectedSponsor = sponsor;
    this.selectedIndex = list.findIndex((s) => s.id === sponsor.id);
    this.copiedWebsite = false;
  }

  closeModal(): void {
    this.selectedSponsor = null;
    this.selectedIndex = -1;
    this.copiedWebsite = false;
  }

  prevSponsor(): void {
    const list = this.filteredSponsors;
    if (this.selectedIndex > 0) {
      this.selectedIndex--;
      this.selectedSponsor = list[this.selectedIndex];
      this.copiedWebsite = false;
    }
  }

  nextSponsor(): void {
    const list = this.filteredSponsors;
    if (this.selectedIndex >= 0 && this.selectedIndex < list.length - 1) {
      this.selectedIndex++;
      this.selectedSponsor = list[this.selectedIndex];
      this.copiedWebsite = false;
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.selectedSponsor) return;
    if (event.key === 'Escape') {
      this.closeModal();
    } else if (event.key === 'ArrowLeft') {
      this.prevSponsor();
    } else if (event.key === 'ArrowRight') {
      this.nextSponsor();
    }
  }

  getMediaUrl(path: string | null | undefined): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    return this.mediaUrl + path;
  }

  isVideo(path: string | null | undefined): boolean {
    if (!path) return false;
    const clean = path.split('?')[0].toLowerCase();
    return ['.mp4', '.webm', '.ogg', '.mov', '.m4v'].some((ext) =>
      clean.endsWith(ext)
    );
  }

  copyWebsite(url: string): void {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(url).then(() => {
      this.copiedWebsite = true;
      this.cdr.detectChanges();
      setTimeout(() => {
        this.copiedWebsite = false;
        this.cdr.detectChanges();
      }, 2000);
    });
  }
}
