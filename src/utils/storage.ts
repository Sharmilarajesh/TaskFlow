import type {
  StorageError,
  Task,
  TaskPriority,
  TaskStatus,
} from '../types/task';
import { isValidDateString } from './date';
import { VALID_PRIORITIES } from './validation';

export const STORAGE_KEY = 'taskflow_tasks_v1';

const VALID_STATUSES: ReadonlyArray<TaskStatus> = ['pending', 'completed'];

export interface LoadTasksResult {
  tasks: Task[];
  error: StorageError | null;
  hadInvalidEntries: boolean;
}

export interface SaveTasksResult {
  success: boolean;
  error: StorageError | null;
}

function isValidStatus(value: unknown): value is TaskStatus {
  return typeof value === 'string' && VALID_STATUSES.includes(value as TaskStatus);
}

function isValidPriority(value: unknown): value is TaskPriority {
  return typeof value === 'string' && VALID_PRIORITIES.includes(value as TaskPriority);
}

function isValidIsoDate(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && !Number.isNaN(Date.parse(value));
}

function isValidDueDate(value: unknown): value is string | null | undefined {
  if (value === undefined || value === null) {
    return true;
  }

  return typeof value === 'string' && isValidDateString(value);
}

function classifyStorageError(err: unknown, action: 'read' | 'write' | 'clear'): StorageError {
  if (err instanceof SyntaxError) {
    return {
      code: 'CORRUPTED_DATA',
      message: 'Saved task data was corrupted and could not be read.',
    };
  }

  if (typeof DOMException !== 'undefined' && err instanceof DOMException) {
    if (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
      return {
        code: 'QUOTA_EXCEEDED',
        message: 'Browser storage is full. Delete older tasks to save new changes.',
      };
    }

    if (err.name === 'SecurityError') {
      return {
        code: 'ACCESS_DENIED',
        message: 'Browser storage access is blocked. Changes will not persist after reload.',
      };
    }
  }

  const fallbackMessage =
    action === 'read'
      ? 'Unable to read tasks from browser storage. Changes may not persist after reload.'
      : action === 'clear'
        ? 'Could not reset browser storage. Please clear site data manually.'
        : 'Could not save tasks to browser storage. Your storage may be full or restricted.';

  return {
    code: 'UNKNOWN',
    message: fallbackMessage,
  };
}

/**
 * Type guard that validates an unknown value parsed from localStorage
 * matches the shape of a Task object. Accepts legacy tasks without dueDate.
 */
export function isValidTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    typeof candidate.description === 'string' &&
    isValidStatus(candidate.status) &&
    isValidPriority(candidate.priority) &&
    isValidDueDate(candidate.dueDate) &&
    isValidIsoDate(candidate.createdAt)
  );
}

/**
 * Loads tasks safely from localStorage.
 * Normalizes legacy tasks missing dueDate to null and classifies storage errors.
 */
export function loadTasksFromStorage(): LoadTasksResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { tasks: [], error: null, hadInvalidEntries: false };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        tasks: [],
        error: {
          code: 'INVALID_FORMAT',
          message: 'Saved task data had an unexpected format. Reset storage to start fresh.',
        },
        hadInvalidEntries: true,
      };
    }

    const validTasks: Task[] = [];
    let hadInvalidEntries = false;

    for (const item of parsed) {
      if (isValidTask(item)) {
        validTasks.push({
          id: item.id,
          title: item.title.trim(),
          description: item.description.trim(),
          status: item.status,
          priority: item.priority,
          dueDate: item.dueDate ?? null,
          createdAt: item.createdAt,
        });
      } else {
        hadInvalidEntries = true;
      }
    }

    return {
      tasks: validTasks,
      error: hadInvalidEntries
        ? {
            code: 'INVALID_FORMAT',
            message: 'Some invalid task entries were skipped when loading saved data.',
          }
        : null,
      hadInvalidEntries,
    };
  } catch (err) {
    return {
      tasks: [],
      error: classifyStorageError(err, 'read'),
      hadInvalidEntries: false,
    };
  }
}

/**
 * Persists the current task list to localStorage.
 */
export function saveTasksToStorage(tasks: Task[]): SaveTasksResult {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return { success: true, error: null };
  } catch (err) {
    return {
      success: false,
      error: classifyStorageError(err, 'write'),
    };
  }
}

/**
 * Removes saved tasks from localStorage to recover from corrupted data.
 */
export function clearTasksFromStorage(): SaveTasksResult {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return { success: true, error: null };
  } catch (err) {
    return {
      success: false,
      error: classifyStorageError(err, 'clear'),
    };
  }
}

/**
 * Generates a unique task ID using crypto.randomUUID with a safe fallback.
 */
export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
