import { Component, OnInit, OnDestroy, inject, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { Chart, ChartConfiguration, DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { TaskStats } from '../../core/services/task.model';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatGridListModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <h1>Welcome, {{ userName }}</h1>
        <button mat-raised-button color="primary" routerLink="/tasks">
          <mat-icon>add</mat-icon>
          Manage Tasks
        </button>
      </header>

      <div class="stats-grid">
        <mat-card class="stat-card total">
          <mat-card-content>
            <mat-icon>assignment</mat-icon>
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">Total Tasks</div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card completed">
          <mat-card-content>
            <mat-icon>check_circle</mat-icon>
            <div class="stat-value">{{ stats.completed }}</div>
            <div class="stat-label">Completed</div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card pending">
          <mat-card-content>
            <mat-icon>pending</mat-icon>
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">Pending</div>
          </mat-card-content>
        </mat-card>
      </div>

      <mat-card class="chart-card">
        <mat-card-header>
          <mat-card-title>Task Distribution by Priority</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="chart-container">
            <canvas id="priorityChart"></canvas>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
    }
    .dashboard-header h1 {
      margin: 0;
      font-size: 28px;
      color: #333;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }
    .stat-card {
      text-align: center;
      padding: 20px;
    }
    .stat-card mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 12px;
    }
    .stat-card.total mat-icon { color: #667eea; }
    .stat-card.completed mat-icon { color: #4caf50; }
    .stat-card.pending mat-icon { color: #ff9800; }
    .stat-value {
      font-size: 36px;
      font-weight: bold;
      margin: 8px 0;
    }
    .stat-label {
      color: #666;
      font-size: 14px;
    }
    .chart-card {
      padding: 20px;
    }
    .chart-container {
      max-width: 400px;
      margin: 0 auto;
    }
  `]
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private authService = inject(AuthService);
  private taskService = inject(TaskService);
  private router = inject(Router);

  userName = '';
  stats: TaskStats = { total: 0, completed: 0, pending: 0, highPriority: 0, mediumPriority: 0, lowPriority: 0 };
  private chart: Chart | null = null;

  ngOnInit() {
    const user = this.authService.getCurrentUser();
    this.userName = user?.displayName || 'User';
    
    this.taskService.subscribeToTasks();
    this.taskService.tasks$.subscribe(tasks => {
      this.stats = this.taskService.getStats();
      this.updateChart();
    });
  }

  ngAfterViewInit() {
    setTimeout(() => this.initChart(), 100);
  }

  ngOnDestroy() {
    this.taskService.unsubscribeFromTasks();
    if (this.chart) {
      this.chart.destroy();
    }
  }

  private initChart() {
    const ctx = document.getElementById('priorityChart') as HTMLCanvasElement;
    if (!ctx) return;

    const config: ChartConfiguration = {
      type: 'doughnut',
      data: {
        labels: ['High', 'Medium', 'Low'],
        datasets: [{
          data: [this.stats.highPriority, this.stats.mediumPriority, this.stats.lowPriority],
          backgroundColor: ['#f44336', '#ff9800', '#4caf50'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    };

    this.chart = new Chart(ctx, config);
  }

  private updateChart() {
    if (this.chart) {
      this.chart.data.datasets[0].data = [
        this.stats.highPriority,
        this.stats.mediumPriority,
        this.stats.lowPriority
      ];
      this.chart.update();
    }
  }
}
