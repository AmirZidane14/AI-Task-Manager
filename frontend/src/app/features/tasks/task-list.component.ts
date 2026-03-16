import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TaskService } from '../../core/services/task.service';
import { ApiService } from '../../core/services/api.service';
import { Task, TaskStats } from '../../core/services/task.model';
import { TaskDialogComponent } from './task-dialog.component';
import { AiDialogComponent } from './ai-dialog.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatCheckboxModule, MatChipsModule, MatMenuModule, MatProgressSpinnerModule,
    MatDialogModule, MatSnackBarModule
  ],
  template: `
    <div class="tasks-container">
      <header class="tasks-header">
        <h1>My Tasks</h1>
        <div class="header-actions">
          <button mat-raised-button color="primary" (click)="openTaskDialog()">
            <mat-icon>add</mat-icon>
            New Task
          </button>
          <button mat-button routerLink="/dashboard">
            <mat-icon>dashboard</mat-icon>
            Dashboard
          </button>
        </div>
      </header>

      <div class="stats-bar">
        <span class="stat"><strong>{{ stats.completed }}</strong> completed</span>
        <span class="stat"><strong>{{ stats.pending }}</strong> pending</span>
      </div>

      @if (loading) {
        <div class="loading">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      } @else if (tasks.length === 0) {
        <mat-card class="empty-state">
          <mat-card-content>
            <mat-icon>assignment</mat-icon>
            <p>No tasks yet. Create your first task!</p>
            <button mat-raised-button color="primary" (click)="openTaskDialog()">
              <mat-icon>add</mat-icon>
              Create Task
            </button>
          </mat-card-content>
        </mat-card>
      } @else {
        <div class="task-list">
          @for (task of tasks; track task.id) {
            <mat-card class="task-card" [class.completed]="task.completed">
              <mat-card-content>
                <div class="task-main">
                  <mat-checkbox 
                    [checked]="task.completed" 
                    (change)="toggleComplete(task)"
                    color="primary">
                  </mat-checkbox>
                  <div class="task-info" (click)="openTaskDialog(task)">
                    <span class="task-title">{{ task.title }}</span>
                    @if (task.description) {
                      <span class="task-description">{{ task.description }}</span>
                    }
                    <div class="task-meta">
                      <mat-chip-set>
                        <mat-chip [class]="'priority-' + task.priority">
                          {{ task.priority | titlecase }}
                        </mat-chip>
                        @if (task.dueDate) {
                          <mat-chip class="due-date">
                            <mat-icon>event</mat-icon>
                            {{ task.dueDate | date:'mediumDate' }}
                          </mat-chip>
                        }
                      </mat-chip-set>
                    </div>
                  </div>
                </div>
                <div class="task-actions">
                  <button mat-icon-button [matMenuTriggerFor]="aiMenu" color="accent" title="AI Assistant">
                    <mat-icon>psychology</mat-icon>
                  </button>
                  <mat-menu #aiMenu="matMenu">
                    <button mat-menu-item (click)="openAiDialog(task, 'subtasks')">
                      <mat-icon>细分</mat-icon>
                      <span>Suggest Subtasks</span>
                    </button>
                    <button mat-menu-item (click)="openAiDialog(task, 'rewrite')">
                      <mat-icon>edit</mat-icon>
                      <span>Rewrite Clearly</span>
                    </button>
                    <button mat-menu-item (click)="openAiDialog(task, 'time')">
                      <mat-icon>schedule</mat-icon>
                      <span>Estimate Time</span>
                    </button>
                  </mat-menu>
                  <button mat-icon-button [matMenuTriggerFor]="menu" title="More options">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #menu="matMenu">
                    <button mat-menu-item (click)="openTaskDialog(task)">
                      <mat-icon>edit</mat-icon>
                      <span>Edit</span>
                    </button>
                    <button mat-menu-item (click)="deleteTask(task)" class="delete-btn">
                      <mat-icon>delete</mat-icon>
                      <span>Delete</span>
                    </button>
                  </mat-menu>
                </div>
              </mat-card-content>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .tasks-container {
      padding: 24px;
      max-width: 900px;
      margin: 0 auto;
    }
    .tasks-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }
    .tasks-header h1 {
      margin: 0;
      font-size: 28px;
    }
    .header-actions {
      display: flex;
      gap: 8px;
    }
    .stats-bar {
      display: flex;
      gap: 24px;
      margin-bottom: 24px;
      color: #666;
    }
    .loading {
      display: flex;
      justify-content: center;
      padding: 48px;
    }
    .empty-state {
      text-align: center;
      padding: 48px;
    }
    .empty-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #ccc;
    }
    .empty-state p {
      color: #666;
      margin: 16px 0;
    }
    .task-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .task-card mat-card-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px !important;
    }
    .task-main {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      flex: 1;
    }
    .task-info {
      cursor: pointer;
      flex: 1;
    }
    .task-title {
      font-size: 16px;
      font-weight: 500;
      display: block;
    }
    .task-card.completed .task-title {
      text-decoration: line-through;
      color: #999;
    }
    .task-description {
      display: block;
      color: #666;
      font-size: 14px;
      margin-top: 4px;
    }
    .task-meta {
      margin-top: 8px;
    }
    .priority-high { background-color: #ffcdd2 !important; color: #c62828 !important; }
    .priority-medium { background-color: #ffe0b2 !important; color: #ef6c00 !important; }
    .priority-low { background-color: #c8e6c9 !important; color: #2e7d32 !important; }
    .due-date mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }
    .task-actions {
      display: flex;
      gap: 4px;
    }
    .delete-btn {
      color: #f44336;
    }
  `]
})
export class TaskListComponent implements OnInit, OnDestroy {
  private taskService = inject(TaskService);
  private apiService = inject(ApiService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  tasks: Task[] = [];
  stats: TaskStats = { total: 0, completed: 0, pending: 0, highPriority: 0, mediumPriority: 0, lowPriority: 0 };
  loading = true;

  ngOnInit() {
    this.taskService.subscribeToTasks();
    this.taskService.tasks$.subscribe(tasks => {
      this.tasks = tasks;
      this.stats = this.taskService.getStats();
      this.loading = false;
    });
  }

  ngOnDestroy() {
    this.taskService.unsubscribeFromTasks();
  }

  openTaskDialog(task?: Task) {
    const dialogRef = this.dialog.open(TaskDialogComponent, {
      width: '500px',
      data: task || null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (task?.id) {
          this.taskService.updateTask(task.id, result);
          this.snackBar.open('Task updated', 'Close', { duration: 2000 });
        } else {
          this.taskService.createTask(result);
          this.snackBar.open('Task created', 'Close', { duration: 2000 });
        }
      }
    });
  }

  openAiDialog(task: Task, action: 'subtasks' | 'rewrite' | 'time') {
    const dialogRef = this.dialog.open(AiDialogComponent, {
      width: '500px',
      data: { task, action }
    });
  }

  toggleComplete(task: Task) {
    this.taskService.toggleComplete(task.id!, !task.completed);
  }

  deleteTask(task: Task) {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(task.id!);
      this.snackBar.open('Task deleted', 'Close', { duration: 2000 });
    }
  }
}
