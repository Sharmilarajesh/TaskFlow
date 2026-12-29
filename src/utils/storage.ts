import type { Task, TaskPriority, TaskStatus } from '../types/task';

export const STORAGE_KEY = 'taskflow_tasks_v1';

const VALID_STATUSES: ReadonlyArray<TaskStatus> = ['pending', 'completed'];
const VALID_PRIORITIES: ReadonlyArray<TaskPriority> = ['low', 'medium', 'high'];

export interface LoadTasksResult {
  tasks: Task[];
  error: string | null;
  hadInvalidEntries: boolean;
}

export interface SaveTasksResult {
  success: boolean;
  error: string | null;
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

/**
 * Type guard that validates an unknown value parsed from localStorage
 * matches the shape of a Task object.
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
    isValidIsoDate(candidate.createdAt)
  );
}

/**
 * Loads tasks safely from localStorage.
 * Returns an empty array if no data exists or if stored JSON is corrupted.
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
        error: 'Saved task data had an unexpected format and was reset.',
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
          createdAt: item.createdAt,
        });
      } else {
        hadInvalidEntries = true;
      }
    }

    return {
      tasks: validTasks,
      error: hadInvalidEntries
        ? 'Some corrupted task entries were skipped when loading saved data.'
        : null,
      hadInvalidEntries,
    };
  } catch (err) {
    const message =
      err instanceof SyntaxError
        ? 'Saved task data was corrupted and could not be read.'
        : 'Unable to access browser storage. Changes may not persist after reload.';

    return { tasks: [], error: message, hadInvalidEntries: false };
  }
}

/**
 * Persists the current task list to localStorage.
 */
export function saveTasksToStorage(tasks: Task[]): SaveTasksResult {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return { success: true, error: null };
  } catch {
    return {
      success: false,
      error: 'Could not save tasks to browser storage. Your storage may be full or restricted.',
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
