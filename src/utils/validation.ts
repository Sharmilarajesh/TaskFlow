import type { Task, TaskFormErrors, TaskInput, TaskPriority } from '../types/task';
import { getTodayDateString, isValidDateString } from './date';

export const MIN_TITLE_LENGTH = 3;
export const MAX_TITLE_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 400;

export const VALID_PRIORITIES: ReadonlyArray<TaskPriority> = ['low', 'medium', 'high'];

export interface ValidationOptions {
  editingTaskId?: string | null;
  originalDueDate?: string | null;
  referenceDate?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: TaskFormErrors;
  normalized: TaskInput;
}

export function hasValidationErrors(errors: TaskFormErrors): boolean {
  return Object.values(errors).some((message) => typeof message === 'string' && message.length > 0);
}

/**
 * Normalizes and validates task form input before creating or updating a task.
 * Enforces title length, uniqueness, description length, priority validity,
 * and due date rules (allowing unchanged overdue dates during edits).
 */
export function validateTaskInput(
  input: TaskInput,
  existingTasks: Task[],
  options: ValidationOptions = {},
): ValidationResult {
  const {
    editingTaskId = null,
    originalDueDate = null,
    referenceDate = getTodayDateString(),
  } = options;

  const trimmedTitle = input.title.trim();
  const trimmedDescription = input.description.trim();
  const normalizedDueDate = input.dueDate && input.dueDate.trim().length > 0
    ? input.dueDate.trim()
    : null;

  const errors: TaskFormErrors = {};

  if (!trimmedTitle) {
    errors.title = 'Please enter a task title.';
  } else if (trimmedTitle.length < MIN_TITLE_LENGTH) {
    errors.title = `Title must be at least ${MIN_TITLE_LENGTH} characters long.`;
  } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
  } else {
    const normalizedTitleLower = trimmedTitle.toLowerCase();
    const isDuplicate = existingTasks.some(
      (task) =>
        task.id !== editingTaskId &&
        task.title.trim().toLowerCase() === normalizedTitleLower,
    );

    if (isDuplicate) {
      errors.title = 'A task with this title already exists.';
    }
  }

  if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  if (!VALID_PRIORITIES.includes(input.priority)) {
    errors.priority = 'Please select a valid priority level.';
  }

  if (normalizedDueDate !== null) {
    if (!isValidDateString(normalizedDueDate)) {
      errors.dueDate = 'Please enter a valid due date.';
    } else {
      const isUnchangedExistingDate = editingTaskId !== null && normalizedDueDate === originalDueDate;
      if (!isUnchangedExistingDate && normalizedDueDate < referenceDate) {
        errors.dueDate = 'Due date cannot be in the past.';
      }
    }
  }

  return {
    isValid: !hasValidationErrors(errors),
    errors,
    normalized: {
      title: trimmedTitle,
      description: trimmedDescription,
      priority: input.priority,
      dueDate: normalizedDueDate,
    },
  };
}
