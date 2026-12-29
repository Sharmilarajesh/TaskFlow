import type { Task, TaskFilter } from '../types/task';
import { TaskCard } from './TaskCard';

interface TaskListProps {
  tasks: Task[];
  totalTasks: number;
  activeFilter: TaskFilter;
  searchQuery: string;
  editingTaskId: string | null;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDeleteRequest: (task: Task) => void;
  onClearFilters: () => void;
  onLoadSampleTasks: () => void;
}

export function TaskList({
  tasks,
  totalTasks,
  activeFilter,
  searchQuery,
  editingTaskId,
  onToggleComplete,
  onEdit,
  onDeleteRequest,
  onClearFilters,
  onLoadSampleTasks,
}: TaskListProps) {
  if (totalTasks === 0) {
    return (
      <div className="empty-state" role="status">
        <div className="empty-state__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
          </svg>
        </div>
        <h3 className="empty-state__title">No tasks yet</h3>
        <p className="empty-state__text">
          Create your first task using the form to start tracking your progress.
        </p>
        <button type="button" className="btn btn--secondary" onClick={onLoadSampleTasks}>
          Load sample tasks
        </button>
      </div>
    );
  }

  if (tasks.length === 0) {
    const trimmedSearch = searchQuery.trim();
    const filterLabel =
      activeFilter === 'pending'
        ? 'pending'
        : activeFilter === 'completed'
          ? 'completed'
          : activeFilter === 'overdue'
            ? 'overdue'
            : '';

    const message = trimmedSearch
      ? `No ${filterLabel ? `${filterLabel} ` : ''}tasks match "${trimmedSearch}".`
      : activeFilter === 'overdue'
        ? 'Great job! You have no overdue tasks right now.'
        : `You have no ${filterLabel} tasks right now.`;

    return (
      <div className="empty-state" role="status">
        <div className="empty-state__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
          </svg>
        </div>
        <h3 className="empty-state__title">
          {activeFilter === 'overdue' && !trimmedSearch ? 'All on schedule' : 'No matching tasks'}
        </h3>
        <p className="empty-state__text">{message}</p>
        <button type="button" className="btn btn--secondary" onClick={onClearFilters}>
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="task-list" aria-live="polite">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          isEditing={task.id === editingTaskId}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onDeleteRequest={onDeleteRequest}
        />
      ))}
    </div>
  );
}
