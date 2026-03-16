import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AiResponse {
  success: boolean;
  result: string;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = environment.backendUrl;

  suggestSubtasks(taskTitle: string, taskDescription: string): Observable<AiResponse> {
    return this.http.post<AiResponse>(`${this.baseUrl}/ai/suggest-subtasks`, {
      title: taskTitle,
      description: taskDescription
    });
  }

  rewriteTask(taskTitle: string, taskDescription: string): Observable<AiResponse> {
    return this.http.post<AiResponse>(`${this.baseUrl}/ai/rewrite-task`, {
      title: taskTitle,
      description: taskDescription
    });
  }

  estimateTime(taskTitle: string, taskDescription: string): Observable<AiResponse> {
    return this.http.post<AiResponse>(`${this.baseUrl}/ai/estimate-time`, {
      title: taskTitle,
      description: taskDescription
    });
  }
}
