import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>AI Task Manager</mat-card-title>
          <mat-card-subtitle>Sign in to manage your tasks</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <p class="description">
            Organize tasks with AI-powered assistance. 
            Get subtask suggestions, rewrite tasks clearly, and estimate completion time.
          </p>
          
          @if (loading) {
            <div class="spinner-container">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          } @else {
            <button mat-raised-button color="primary" (click)="login()" class="google-btn">
              <mat-icon>account_circle</mat-icon>
              Sign in with Google
            </button>
          }
          
          @if (error) {
            <p class="error">{{ error }}</p>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    .login-card {
      max-width: 400px;
      width: 100%;
      text-align: center;
      padding: 20px;
    }
    mat-card-title {
      font-size: 28px !important;
      margin-bottom: 8px !important;
    }
    .description {
      color: #666;
      margin: 20px 0;
      line-height: 1.6;
    }
    .google-btn {
      width: 100%;
      padding: 12px;
      font-size: 16px;
    }
    .google-btn mat-icon {
      margin-right: 8px;
    }
    .spinner-container {
      display: flex;
      justify-content: center;
      margin: 20px 0;
    }
    .error {
      color: #f44336;
      margin-top: 16px;
    }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  loading = false;
  error = '';

  async login() {
    this.loading = true;
    this.error = '';
    
    try {
      await this.authService.login();
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.error = err?.message || 'Failed to sign in. Please try again.';
      console.error('Login error:', err);
    } finally {
      this.loading = false;
    }
  }
}
