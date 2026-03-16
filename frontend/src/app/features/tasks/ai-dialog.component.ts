import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../core/services/api.service';
import { Task } from '../../core/services/task.model';

interface DialogData {
  task: Task;
  action: 'subtasks' | 'rewrite' | 'time';
}

@Component({
  selector: 'app-ai-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <h2 mat-dialog-title>
      <mat-icon>psychology</mat-icon>
      AI Assistant - {{ getTitle() }}
    </h2>
    <mat-dialog-content>
      @if (loading) {
        <div class="loading-container">
          <mat-spinner diameter="40"></mat-spinner>
          <p>AI is thinking...</p>
        </div>
      } @else if (result) {
        <div class="result-container">
          <p class="result-text">{{ result }}</p>
        </div>
      } @else if (error) {
        <div class="error-container">
          <mat-icon>error</mat-icon>
          <p>{{ error }}</p>
        </div>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Close</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .loading-container, .error-container {
      text-align: center;
      padding: 24px;
    }
    .loading-container p {
      margin-top: 16px;
      color: #666;
    }
    .error-container {
      color: #f44336;
    }
    .error-container mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }
    .result-container {
      padding: 16px 0;
    }
    .result-text {
      white-space: pre-wrap;
      line-height: 1.6;
    }
    h2 mat-icon {
      vertical-align: middle;
      margin-right: 8px;
    }
  `]
})
export class AiDialogComponent {
  private apiService = inject(ApiService);
  private dialogRef = inject(MatDialogRef<AiDialogComponent>);
  data: DialogData = inject(MAT_DIALOG_DATA);

  loading = false;
  result = '';
  error = '';

  constructor() {
    this.callAi();
  }

  getTitle(): string {
    const titles: Record<string, string> = {
      'subtasks': 'Suggest Subtasks',
      'rewrite': 'Rewrite Clearly',
      'time': 'Estimate Time'
    };
    return titles[this.data.action] || 'AI Assistant';
  }

  callAi() {
    this.loading = true;
    const { title, description } = this.data.task;
    const { action } = this.data;

    let observable;
    switch (action) {
      case 'subtasks':
        observable = this.apiService.suggestSubtasks(title, description);
        break;
      case 'rewrite':
        observable = this.apiService.rewriteTask(title, description);
        break;
      case 'time':
        observable = this.apiService.estimateTime(title, description);
        break;
    }

    observable.subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.result = response.result;
        } else {
          this.error = response.error || 'An error occurred';
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Failed to connect to AI service. Make sure the backend is running.';
        console.error(err);
      }
    });
  }
}
