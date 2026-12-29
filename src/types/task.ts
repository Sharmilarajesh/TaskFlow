export type TaskStatus = 'pending' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskFilter = 'all' | TaskStatus;

export type NavSection = 'overview' | 'all' | 'pending' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
}

export interface TaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  completionRate: number;
}
