import { type FormEvent, type RefObject, useEffect, useRef, useState } from 'react';
import type { Task, TaskFormErrors, TaskInput, TaskPriority } from '../types/task';
import { getTodayDateString } from '../utils/date';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  MIN_TITLE_LENGTH,
  validateTaskInput,
} from '../utils/validation';

interface TaskFormProps {
  existingTasks: Task[];
  editingTask: Task | null;
  titleInputRef: RefObject<HTMLInputElement>;
  onSubmit: (input: TaskInput) => boolean;
  onCancelEdit: () => void;
}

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

  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const dueDateRef = useRef<HTMLInputElement>(null);

  const isEditing = editingTask !== null;
  const today = getTodayDateString();
  const minSelectableDate =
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

  function clearFieldError(field: keyof TaskFormErrors): void {
    setErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const validation = validateTaskInput(
      {
        title,
        description,
        priority,
        dueDate: dueDate || null,
      },
      existingTasks,
      {
        editingTaskId: editingTask?.id ?? null,
        originalDueDate: editingTask?.dueDate ?? null,
        referenceDate: today,
      },
    );

    if (!validation.isValid) {
      setErrors(validation.errors);
      if (validation.errors.title) {
        titleInputRef.current?.focus();
      } else if (validation.errors.description) {
        descriptionRef.current?.focus();
      } else if (validation.errors.dueDate) {
        dueDateRef.current?.focus();
      }
      return;
    }

    const succeeded = onSubmit(validation.normalized);
    if (!succeeded) {
      return;
    }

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
              clearFieldError('title');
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
            ref={descriptionRef}
            id="task-description"
            name="description"
            className={`form-textarea ${errors.description ? 'form-input--error' : ''}`}
            placeholder="Add context, links, or next steps (optional)"
            rows={4}
            value={description}
            maxLength={MAX_DESCRIPTION_LENGTH}
            onChange={(event) => {
              setDescription(event.target.value);
              clearFieldError('description');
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

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="task-priority" className="form-label">
              Priority
            </label>
            <select
              id="task-priority"
              name="priority"
              className={`form-select ${errors.priority ? 'form-input--error' : ''}`}
              value={priority}
              onChange={(event) => {
                setPriority(event.target.value as TaskPriority);
                clearFieldError('priority');
              }}
              aria-invalid={errors.priority ? true : undefined}
              aria-describedby={errors.priority ? 'task-priority-error' : undefined}
            >
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.priority && (
              <p id="task-priority-error" className="form-error" role="alert">
                {errors.priority}
              </p>
            )}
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
                    clearFieldError('dueDate');
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            <input
              ref={dueDateRef}
              id="task-due-date"
              name="dueDate"
              type="date"
              className={`form-input ${errors.dueDate ? 'form-input--error' : ''}`}
              value={dueDate}
              min={minSelectableDate}
              onChange={(event) => {
                setDueDate(event.target.value);
                clearFieldError('dueDate');
              }}
              aria-invalid={errors.dueDate ? true : undefined}
              aria-describedby={errors.dueDate ? 'task-due-date-error' : 'task-due-date-hint'}
            />
            {errors.dueDate ? (
              <p id="task-due-date-error" className="form-error" role="alert">
                {errors.dueDate}
              </p>
            ) : (
              <p id="task-due-date-hint" className="form-hint">
                Optional. Past dates are not allowed for new tasks.
              </p>
            )}
          </div>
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
