import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot, query, where, orderBy, Timestamp } from '@angular/fire/firestore';
import { Observable, from, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { Task, TaskStats } from './task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);
  
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  tasks$ = this.tasksSubject.asObservable();

  private unsubscribe: (() => void) | null = null;

  subscribeToTasks() {
    const user = this.authService.getCurrentUser();
    if (!user) return;

    const tasksRef = collection(this.firestore, `users/${user.uid}/tasks`);
    const q = query(tasksRef, orderBy('createdAt', 'desc'));

    this.unsubscribe = onSnapshot(q, (snapshot) => {
      const tasks = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data['title'],
          description: data['description'],
          priority: data['priority'],
          dueDate: data['dueDate'] ? (data['dueDate'] as Timestamp).toDate() : null,
          completed: data['completed'],
          createdAt: (data['createdAt'] as Timestamp).toDate(),
          updatedAt: (data['updatedAt'] as Timestamp).toDate()
        } as Task;
      });
      this.tasksSubject.next(tasks);
    });
  }

  unsubscribeFromTasks() {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const user = this.authService.getCurrentUser();
    if (!user) throw new Error('Not authenticated');

    const tasksRef = collection(this.firestore, `users/${user.uid}/tasks`);
    return addDoc(tasksRef, {
      ...task,
      dueDate: task.dueDate ? Timestamp.fromDate(task.dueDate) : null,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    }).then(docRef => docRef.id);
  }

  updateTask(id: string, task: Partial<Task>): Promise<void> {
    const user = this.authService.getCurrentUser();
    if (!user) throw new Error('Not authenticated');

    const taskRef = doc(this.firestore, `users/${user.uid}/tasks`, id);
    const updateData: any = { ...task, updatedAt: Timestamp.now() };
    if (task.dueDate) {
      updateData.dueDate = Timestamp.fromDate(task.dueDate);
    }
    return updateDoc(taskRef, updateData);
  }

  deleteTask(id: string): Promise<void> {
    const user = this.authService.getCurrentUser();
    if (!user) throw new Error('Not authenticated');

    const taskRef = doc(this.firestore, `users/${user.uid}/tasks`, id);
    return deleteDoc(taskRef);
  }

  toggleComplete(id: string, completed: boolean): Promise<void> {
    return this.updateTask(id, { completed });
  }

  getStats(): TaskStats {
    const tasks = this.tasksSubject.value;
    return {
      total: tasks.length,
      completed: tasks.filter(t => t.completed).length,
      pending: tasks.filter(t => !t.completed).length,
      highPriority: tasks.filter(t => t.priority === 'high').length,
      mediumPriority: tasks.filter(t => t.priority === 'medium').length,
      lowPriority: tasks.filter(t => t.priority === 'low').length
    };
  }
}
