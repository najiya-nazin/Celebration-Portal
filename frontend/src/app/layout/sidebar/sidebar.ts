import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { environment } from '../../../environments/environment';
import { TokenService } from '../../services/token.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {

  private tokenService = inject(TokenService);
  private http = inject(HttpClient);
  private router = inject(Router);

  collapsed = false;

  @Output() collapsedChange = new EventEmitter<boolean>();

  toggleSidebar() {
    this.collapsed = !this.collapsed;
    this.collapsedChange.emit(this.collapsed);
  }

  logout(): void {
    const refresh = this.tokenService.getRefreshToken();
    if (refresh) {
      this.http.post(`${environment.apiUrl}/accounts/logout/`, { refresh }).subscribe({
        next: () => this.completeLogout(),
        error: () => this.completeLogout()
      });
    } else {
      this.completeLogout();
    }
  }

  private completeLogout(): void {
    this.tokenService.logout();
    this.router.navigate(['/login']);
  }

}
