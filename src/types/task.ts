export type TaskStatus = 'pending' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskFilter = 'all' | 'pending' | 'completed' | 'overdue';

export type NavSection = 'overview' | 'all' | 'pending' | 'completed' | 'overdue';

export type DueDateStatus = 'overdue' | 'today' | 'upcoming' | 'none';

export type StorageErrorCode =
  | 'CORRUPTED_DATA'
  | 'INVALID_FORMAT'
  | 'QUOTA_EXCEEDED'
  | 'ACCESS_DENIED'
  | 'UNKNOWN';

export interface StorageError {
  code: StorageErrorCode;
  message: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  /** Local calendar date in YYYY-MM-DD format, or null when no due date is set. */
  dueDate: string | null;
  createdAt: string;
}

export interface TaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
}

export interface TaskFormErrors {
  title?: string;
  description?: string;
  priority?: string;
  dueDate?: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
}

export interface ActionResult {
  success: boolean;
  error?: string;
}
