import type { Task, TaskPriority } from '../types/task';
import {
  formatDueDate,
  formatTaskDate,
  getTodayDateString,
  isTaskOverdue,
} from '../utils/date';

interface TaskCardProps {
  task: Task;
  isEditing: boolean;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDeleteRequest: (task: Task) => void;
}

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export function TaskCard({
  task,
  isEditing,
  onToggleComplete,
  onEdit,
  onDeleteRequest,
}: TaskCardProps) {
  const isCompleted = task.status === 'completed';
  const today = getTodayDateString();
  const isOverdue = isTaskOverdue(task, today);
  const isDueToday = !isCompleted && task.dueDate === today;

  const dueBadgeClass = isOverdue
    ? 'badge--due-overdue'
    : isDueToday
      ? 'badge--due-today'
      : 'badge--due-upcoming';

  const dueLabel = task.dueDate
    ? isOverdue
      ? `Overdue · ${formatDueDate(task.dueDate)}`
      : isDueToday
        ? 'Due today'
        : `Due ${formatDueDate(task.dueDate)}`
    : null;

  return (
    <article
      className={[
        'task-card',
        isCompleted ? 'task-card--completed' : '',
        isOverdue ? 'task-card--overdue' : '',
        isEditing ? 'task-card--editing' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <button
        type="button"
        className={`task-toggle ${isCompleted ? 'task-toggle--checked' : ''}`}
        onClick={() => onToggleComplete(task.id)}
        aria-pressed={isCompleted}
        aria-label={
          isCompleted
            ? `Mark "${task.title}" as pending`
            : `Mark "${task.title}" as completed`
        }
      >
        {isCompleted && (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9.5 16.2 5.3 12l-1.4 1.4L9.5 19l11-11-1.4-1.4-9.6 9.6z" />
          </svg>
        )}
      </button>

      <div className="task-card__content">
        <div className="task-card__top">
          <h3 className="task-card__title">{task.title}</h3>
          <div className="task-card__badges">
            <span className={`badge badge--priority-${task.priority}`}>
              {PRIORITY_LABELS[task.priority]}
            </span>
            <span
              className={`badge ${
                isCompleted ? 'badge--status-completed' : 'badge--status-pending'
              }`}
            >
              {isCompleted ? 'Completed' : 'Pending'}
            </span>
          </div>
        </div>

        {task.description && (
          <p className="task-card__description">{task.description}</p>
        )}

        <div className="task-card__footer">
          <div className="task-card__meta">
            {dueLabel && <span className={`badge ${dueBadgeClass}`}>{dueLabel}</span>}
            <span className="task-card__date">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z" />
              </svg>
              Created {formatTaskDate(task.createdAt)}
            </span>
          </div>

          <div className="task-card__actions">
            <button
              type="button"
              className="action-btn"
              onClick={() => onEdit(task)}
              aria-label={`Edit "${task.title}"`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" />
              </svg>
              <span>Edit</span>
            </button>
            <button
              type="button"
              className="action-btn action-btn--danger"
              onClick={() => onDeleteRequest(task)}
              aria-label={`Delete "${task.title}"`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
              </svg>
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
