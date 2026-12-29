import type { Task } from '../types/task';

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

/**
 * Returns today's local date as YYYY-MM-DD (avoids UTC timezone shifts).
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks that a string is a real calendar date in YYYY-MM-DD format.
 */
export function isValidDateString(value: string): boolean {
  const match = DATE_ONLY_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/**
 * Returns true when a pending task has a valid due date before today.
 */
export function isTaskOverdue(
  task: Pick<Task, 'dueDate' | 'status'>,
  today: string = getTodayDateString(),
): boolean {
  if (task.status === 'completed' || !task.dueDate || !isValidDateString(task.dueDate)) {
    return false;
  }

  return task.dueDate < today;
}

/**
 * Formats an ISO date string into a readable short date (e.g. "Dec 29, 2026").
 * Falls back safely if the date string cannot be parsed.
 */
export function formatTaskDate(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) {
    return 'Unknown date';
  }

  return dateFormatter.format(new Date(timestamp));
}

/**
 * Formats a YYYY-MM-DD due date string in local time.
 */
export function formatDueDate(dueDate: string): string {
  if (!isValidDateString(dueDate)) {
    return 'Invalid date';
  }

  const [year, month, day] = dueDate.split('-').map(Number);
  return dateFormatter.format(new Date(year, month - 1, day));
}
