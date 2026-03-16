export interface Task {
  id?: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  dueDate: Date | null;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  highPriority: number;
  mediumPriority: number;
  lowPriority: number;
}
