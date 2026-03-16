import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService, AppUser } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, MatDividerModule
  ],
  template: `
    @if (user) {
      <mat-toolbar color="primary" class="navbar">
        <span class="logo" routerLink="/dashboard">AI Task Manager</span>
        <span class="spacer"></span>
        <nav>
          <a mat-button routerLink="/dashboard" routerLinkActive="active">
            <mat-icon>dashboard</mat-icon>
            Dashboard
          </a>
          <a mat-button routerLink="/tasks" routerLinkActive="active">
            <mat-icon>assignment</mat-icon>
            Tasks
          </a>
        </nav>
        <button mat-icon-button [matMenuTriggerFor]="userMenu" class="user-btn">
          @if (user.photoURL) {
            <img [src]="user.photoURL" alt="User" class="user-avatar">
          } @else {
            <mat-icon>account_circle</mat-icon>
          }
        </button>
        <mat-menu #userMenu="matMenu">
          <div class="user-info">
            <strong>{{ user.displayName }}</strong>
            <small>{{ user.email }}</small>
          </div>
          <mat-divider></mat-divider>
          <button mat-menu-item (click)="logout()">
            <mat-icon>logout</mat-icon>
            <span>Sign Out</span>
          </button>
        </mat-menu>
      </mat-toolbar>
    }
    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .navbar {
      position: sticky;
      top: 0;
      z-index: 1000;
    }
    .logo {
      font-size: 20px;
      font-weight: bold;
      cursor: pointer;
    }
    .spacer {
      flex: 1;
    }
    nav {
      display: flex;
      gap: 8px;
    }
    nav a mat-icon {
      margin-right: 4px;
    }
    nav a.active {
      background: rgba(255,255,255,0.15);
    }
    .user-btn {
      margin-left: 16px;
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
    }
    .user-info {
      padding: 16px;
      display: flex;
      flex-direction: column;
    }
    .user-info small {
      color: #666;
    }
    main {
      min-height: calc(100vh - 64px);
    }
  `]
})
export class App implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  user: AppUser | null = null;

  ngOnInit() {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });
  }

  logout() {
    this.authService.logout().then(() => {
      this.router.navigate(['/login']);
    });
  }
}
