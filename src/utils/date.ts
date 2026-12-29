import type { DueDateStatus, TaskStatus } from '../types/task';

const ISO_DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function padTwoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

function formatLocalDate(date: Date): string {
  return `${date.getFullYear()}-${padTwoDigits(date.getMonth() + 1)}-${padTwoDigits(date.getDate())}`;
}

/**
 * Returns the current local calendar date as YYYY-MM-DD.
 * Avoids timezone shifts that occur when slicing toISOString().
 */
export function getTodayDateString(): string {
  return formatLocalDate(new Date());
}

/**
 * Returns a local calendar date offset by the given number of days as YYYY-MM-DD.
 */
export function getOffsetDateString(daysFromToday: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  return formatLocalDate(date);
}

/**
 * Validates that a string uses YYYY-MM-DD format and represents a real calendar date.
 * Rejects impossible dates such as "2026-02-31".
 */
export function isValidDateString(value: string): boolean {
  const match = ISO_DATE_ONLY_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const candidate = new Date(year, month - 1, day);
  return (
    candidate.getFullYear() === year &&
    candidate.getMonth() === month - 1 &&
    candidate.getDate() === day
  );
}

/**
 * Formats an ISO timestamp string into a readable short date (e.g. "Dec 29, 2026").
 */
export function formatTaskDate(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) {
    return 'Unknown date';
  }

  return dateFormatter.format(new Date(timestamp));
}

/**
 * Formats a YYYY-MM-DD due date string in local time without shifting days.
 */
export function formatDueDate(dueDate: string): string {
  if (!isValidDateString(dueDate)) {
    return 'Invalid date';
  }

  const [year, month, day] = dueDate.split('-').map(Number);
  return dateFormatter.format(new Date(year, month - 1, day));
}

/**
 * Determines whether a task's due date is overdue, due today, upcoming, or unset.
 * Completed tasks are never classified as overdue.
 */
export function getDueDateStatus(
  dueDate: string | null,
  taskStatus: TaskStatus,
  referenceDate: string = getTodayDateString(),
): DueDateStatus {
  if (!dueDate || !isValidDateString(dueDate) || taskStatus === 'completed') {
    return 'none';
  }

  if (dueDate < referenceDate) {
    return 'overdue';
  }
  if (dueDate === referenceDate) {
    return 'today';
  }
  return 'upcoming';
}

/**
 * Builds a concise human-readable label for a task's due date.
 */
export function getDueDateLabel(dueDate: string, dueDateStatus: DueDateStatus): string {
  const formatted = formatDueDate(dueDate);

  switch (dueDateStatus) {
    case 'overdue':
      return `Overdue · ${formatted}`;
    case 'today':
      return 'Due today';
    case 'upcoming':
    case 'none':
      return `Due ${formatted}`;
  }
}
