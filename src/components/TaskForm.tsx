import { type FormEvent, type RefObject, useEffect, useState } from 'react';
import type { Task, TaskInput, TaskPriority } from '../types/task';

interface TaskFormProps {
  editingTask: Task | null;
  titleInputRef: RefObject<HTMLInputElement>;
  onSubmit: (input: TaskInput) => void;
  onCancelEdit: () => void;
}

const MAX_TITLE_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 400;

const PRIORITY_OPTIONS: ReadonlyArray<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export function TaskForm({
  editingTask,
  titleInputRef,
  onSubmit,
  onCancelEdit,
}: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [error, setError] = useState<string | null>(null);

  const isEditing = editingTask !== null;

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setPriority(editingTask.priority);
      setError(null);
      titleInputRef.current?.focus();
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setError(null);
    }
  }, [editingTask, titleInputRef]);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title before saving.');
      titleInputRef.current?.focus();
      return;
    }

    onSubmit({
      title: trimmedTitle,
      description: description.trim(),
      priority,
    });

    if (!isEditing) {
      setTitle('');
      setDescription('');
      setPriority('medium');
    }
    setError(null);
  }

  return (
    <section className={`panel task-form-panel ${isEditing ? 'task-form-panel--editing' : ''}`}>
      <div className="panel__header">
        <div>
          <h2 className="panel__title">{isEditing ? 'Edit Task' : 'Create New Task'}</h2>
          <p className="panel__subtitle">
            {isEditing
              ? 'Update the details below and save your changes.'
              : 'Capture what needs to get done with a clear priority.'}
          </p>
        </div>
        {isEditing && <span className="editing-badge">Editing</span>}
      </div>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="task-title" className="form-label">
            Title <span className="form-required" aria-hidden="true">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="task-title"
            name="title"
            type="text"
            className={`form-input ${error ? 'form-input--error' : ''}`}
            placeholder="e.g. Review pull request feedback"
            value={title}
            maxLength={MAX_TITLE_LENGTH}
            onChange={(event) => {
              setTitle(event.target.value);
              if (error && event.target.value.trim()) {
                setError(null);
              }
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'task-title-error' : undefined}
          />
          {error && (
            <p id="task-title-error" className="form-error" role="alert">
              {error}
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
            className="form-textarea"
            placeholder="Add context, links, or next steps (optional)"
            rows={4}
            value={description}
            maxLength={MAX_DESCRIPTION_LENGTH}
            onChange={(event) => setDescription(event.target.value)}
          />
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
