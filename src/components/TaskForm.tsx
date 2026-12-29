import { type FormEvent, type RefObject, useEffect, useState } from 'react';
import type { Task, TaskFormErrors, TaskInput, TaskPriority } from '../types/task';
import { getTodayDateString, isValidDateString } from '../utils/date';

interface TaskFormProps {
  existingTasks: Task[];
  editingTask: Task | null;
  titleInputRef: RefObject<HTMLInputElement>;
  onSubmit: (input: TaskInput) => void;
  onCancelEdit: () => void;
}

const MIN_TITLE_LENGTH = 3;
const MAX_TITLE_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 400;

const PRIORITY_OPTIONS: ReadonlyArray<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export function TaskForm({
  existingTasks,
  editingTask,
  titleInputRef,
  onSubmit,
  onCancelEdit,
}: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [errors, setErrors] = useState<TaskFormErrors>({});

  const isEditing = editingTask !== null;
  const today = getTodayDateString();
  const minDate =
    isEditing && editingTask.dueDate && editingTask.dueDate < today
      ? editingTask.dueDate
      : today;

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate ?? '');
      setErrors({});
      titleInputRef.current?.focus();
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setErrors({});
    }
  }, [editingTask, titleInputRef]);

  function validateForm(): TaskFormErrors {
    const nextErrors: TaskFormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Please enter a task title.';
    } else if (trimmedTitle.length < MIN_TITLE_LENGTH) {
      nextErrors.title = `Title must be at least ${MIN_TITLE_LENGTH} characters.`;
    } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      nextErrors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
    } else {
      const isDuplicate = existingTasks.some(
        (task) =>
          task.id !== editingTask?.id &&
          task.title.trim().toLowerCase() === trimmedTitle.toLowerCase(),
      );
      if (isDuplicate) {
        nextErrors.title = 'A task with this title already exists.';
      }
    }

    if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
      nextErrors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
    }

    if (dueDate) {
      if (!isValidDateString(dueDate)) {
        nextErrors.dueDate = 'Please enter a valid due date.';
      } else {
        const isUnchangedDate = isEditing && editingTask.dueDate === dueDate;
        if (!isUnchangedDate && dueDate < today) {
          nextErrors.dueDate = 'Due date cannot be in the past.';
        }
      }
    }

    return nextErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const nextErrors = validateForm();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.title) {
        titleInputRef.current?.focus();
      }
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDate || null,
    });

    if (!isEditing) {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
    }
    setErrors({});
  }

  return (
    <section className={`panel task-form-panel ${isEditing ? 'task-form-panel--editing' : ''}`}>
      <div className="panel__header">
        <div>
          <h2 className="panel__title">{isEditing ? 'Edit Task' : 'Create New Task'}</h2>
          <p className="panel__subtitle">
            {isEditing
              ? 'Update the details below and save your changes.'
              : 'Capture what needs to get done with a clear priority and due date.'}
          </p>
        </div>
        {isEditing && <span className="editing-badge">Editing</span>}
      </div>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <div className="form-label-row">
            <label htmlFor="task-title" className="form-label">
              Title <span className="form-required" aria-hidden="true">*</span>
            </label>
            <span className="form-counter">
              {title.length}/{MAX_TITLE_LENGTH}
            </span>
          </div>
          <input
            ref={titleInputRef}
            id="task-title"
            name="title"
            type="text"
            className={`form-input ${errors.title ? 'form-input--error' : ''}`}
            placeholder={`At least ${MIN_TITLE_LENGTH} characters`}
            value={title}
            maxLength={MAX_TITLE_LENGTH}
            onChange={(event) => {
              setTitle(event.target.value);
              if (errors.title) {
                setErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
          />
          {errors.title && (
            <p id="task-title-error" className="form-error" role="alert">
              {errors.title}
            </p>
          )}
        </div>

        <div className="form-field">
          <div className="form-label-row">
            <label htmlFor="task-description" className="form-label">
              Description
            </label>
            <span className="form-counter">
              {description.length}/{MAX_DESCRIPTION_LENGTH}
            </span>
          </div>
          <textarea
            id="task-description"
            name="description"
            className={`form-textarea ${errors.description ? 'form-input--error' : ''}`}
            placeholder="Add context, links, or next steps (optional)"
            rows={4}
            value={description}
            maxLength={MAX_DESCRIPTION_LENGTH}
            onChange={(event) => {
              setDescription(event.target.value);
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? 'task-description-error' : undefined}
          />
          {errors.description && (
            <p id="task-description-error" className="form-error" role="alert">
              {errors.description}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="task-priority" className="form-label">
            Priority
          </label>
          <select
            id="task-priority"
            name="priority"
            className="form-select"
            value={priority}
            onChange={(event) => setPriority(event.target.value as TaskPriority)}
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <div className="form-label-row">
            <label htmlFor="task-due-date" className="form-label">
              Due Date
            </label>
            {dueDate && (
              <button
                type="button"
                className="form-clear-link"
                onClick={() => {
                  setDueDate('');
                  if (errors.dueDate) {
                    setErrors((prev) => ({ ...prev, dueDate: undefined }));
                  }
                }}
              >
                Clear
              </button>
            )}
          </div>
          <input
            id="task-due-date"
            name="dueDate"
            type="date"
            className={`form-input ${errors.dueDate ? 'form-input--error' : ''}`}
            value={dueDate}
            min={minDate}
            onChange={(event) => {
              setDueDate(event.target.value);
              if (errors.dueDate) {
                setErrors((prev) => ({ ...prev, dueDate: undefined }));
              }
            }}
            aria-invalid={errors.dueDate ? true : undefined}
            aria-describedby={errors.dueDate ? 'task-due-date-error' : undefined}
          />
          {errors.dueDate && (
            <p id="task-due-date-error" className="form-error" role="alert">
              {errors.dueDate}
            </p>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn--primary">
            {isEditing ? 'Save Changes' : 'Add Task'}
          </button>
          {isEditing && (
            <button type="button" className="btn btn--secondary" onClick={onCancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
