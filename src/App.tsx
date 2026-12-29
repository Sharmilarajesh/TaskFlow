import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DashboardStats } from './components/DashboardStats';
import { Sidebar } from './components/Sidebar';
import { TaskFilters } from './components/TaskFilters';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { useTasks } from './hooks/useTasks';
import type { NavSection, Task, TaskFilter, TaskInput } from './types/task';
import { getDueDateStatus } from './utils/date';

interface ToastState {
  message: string;
  tone: 'info' | 'error';
}

export function App() {
  const {
    tasks,
    stats,
    storageError,
    dismissStorageError,
    resetStorage,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    loadSampleTasks,
  } = useTasks();

  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const tasksSectionRef = useRef<HTMLElement>(null);
  const messageTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'info' | 'error' = 'info') => {
    setToast({ message, tone });
    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current);
    }
    messageTimerRef.current = window.setTimeout(() => {
      setToast(null);
      messageTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (messageTimerRef.current !== null) {
        window.clearTimeout(messageTimerRef.current);
      }
    };
  }, []);

  const editingTask = useMemo(
    () => (editingTaskId ? tasks.find((task) => task.id === editingTaskId) ?? null : null),
    [editingTaskId, tasks],
  );

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'overdue'
          ? getDueDateStatus(task.dueDate, task.status) === 'overdue'
          : task.status === activeFilter);
      const matchesSearch =
        normalizedQuery.length === 0 ||
        task.title.toLowerCase().includes(normalizedQuery);

      return matchesFilter && matchesSearch;
    });
  }, [tasks, activeFilter, searchQuery]);

  const handleSelectSection = useCallback((section: NavSection) => {
    setActiveSection(section);
    setIsSidebarOpen(false);

    if (section === 'overview') {
      setActiveFilter('all');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActiveFilter(section);
    tasksSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleFilterChange = useCallback((filter: TaskFilter) => {
    setActiveFilter(filter);
    setActiveSection(filter);
  }, []);

  const handleFormSubmit = useCallback(
    (input: TaskInput): boolean => {
      if (editingTask) {
        const result = updateTask(editingTask.id, input);
        if (!result.success) {
          setEditingTaskId(null);
          showToast(result.error ?? 'Could not update task.', 'error');
          return false;
        }
        setEditingTaskId(null);
        showToast(`Updated "${input.title}".`);
        return true;
      }

      addTask(input);
      showToast(`Added "${input.title}".`);
      return true;
    },
    [editingTask, updateTask, addTask, showToast],
  );

  const handleEditTask = useCallback((task: Task) => {
    setEditingTaskId(task.id);
    titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingTaskId(null);
  }, []);

  const handleToggleComplete = useCallback(
    (id: string) => {
      const target = tasks.find((task) => task.id === id);
      const result = toggleTaskStatus(id);
      if (!result.success) {
        showToast(result.error ?? 'Could not update task status.', 'error');
        return;
      }
      if (target) {
        const nextState = target.status === 'completed' ? 'pending' : 'completed';
        showToast(`Marked "${target.title}" as ${nextState}.`);
      }
    },
    [tasks, toggleTaskStatus, showToast],
  );

  const handleConfirmDelete = useCallback(() => {
    if (!taskToDelete) {
      return;
    }

    const deletedTitle = taskToDelete.title;
    const result = deleteTask(taskToDelete.id);

    if (editingTaskId === taskToDelete.id) {
      setEditingTaskId(null);
    }

    setTaskToDelete(null);

    if (!result.success) {
      showToast(result.error ?? 'Could not delete task.', 'error');
      return;
    }
    showToast(`Deleted "${deletedTitle}".`);
  }, [taskToDelete, deleteTask, editingTaskId, showToast]);

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setActiveFilter('all');
    setActiveSection('all');
  }, []);

  const handleLoadSampleTasks = useCallback(() => {
    loadSampleTasks();
    showToast('Sample tasks added to your workspace.');
  }, [loadSampleTasks, showToast]);

  const handleResetStorage = useCallback(() => {
    const result = resetStorage();
    if (!result.success) {
      showToast(result.error ?? 'Could not reset saved tasks.', 'error');
      return;
    }
    setEditingTaskId(null);
    showToast('Saved task data was reset.');
  }, [resetStorage, showToast]);

  const handleFocusNewTask = useCallback(() => {
    setEditingTaskId(null);
    titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    titleInputRef.current?.focus();
  }, []);

  const sectionHeading =
    activeFilter === 'pending'
      ? 'Pending Tasks'
      : activeFilter === 'completed'
        ? 'Completed Tasks'
        : activeFilter === 'overdue'
          ? 'Overdue Tasks'
          : 'All Tasks';

  const canResetCorruptedData =
    storageError?.code === 'CORRUPTED_DATA' || storageError?.code === 'INVALID_FORMAT';

  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        stats={stats}
        isOpen={isSidebarOpen}
        onSelectSection={handleSelectSection}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="main-content">
        <div className="container">
          <header className="page-header">
            <div className="page-header__left">
              <button
                type="button"
                className="icon-btn mobile-menu-btn"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={isSidebarOpen}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
                </svg>
              </button>
              <div>
                <h1 className="page-header__title">Welcome back to TaskFlow</h1>
                <p className="page-header__subtitle">
                  Organize your day, set due dates, and stay ahead of overdue tasks.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="btn btn--primary page-header__cta"
              onClick={handleFocusNewTask}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
              </svg>
              <span>New Task</span>
            </button>
          </header>

          {storageError && (
            <div className="alert alert--warning" role="alert">
              <span>{storageError.message}</span>
              <div className="alert__actions">
                {canResetCorruptedData && (
                  <button
                    type="button"
                    className="alert__close"
                    onClick={handleResetStorage}
                  >
                    Reset data
                  </button>
                )}
                <button
                  type="button"
                  className="alert__close"
                  onClick={dismissStorageError}
                  aria-label="Dismiss storage warning"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {toast && (
            <div
              className={`toast ${toast.tone === 'error' ? 'toast--error' : ''}`}
              role={toast.tone === 'error' ? 'alert' : 'status'}
              aria-live="polite"
            >
              {toast.message}
            </div>
          )}

          <DashboardStats stats={stats} />

          <div className="workspace-grid">
            <div className="workspace-grid__form">
              <TaskForm
                existingTasks={tasks}
                editingTask={editingTask}
                titleInputRef={titleInputRef}
                onSubmit={handleFormSubmit}
                onCancelEdit={handleCancelEdit}
              />
            </div>

            <section
              ref={tasksSectionRef}
              className="panel workspace-grid__list"
              aria-labelledby="task-list-heading"
            >
              <div className="panel__header">
                <div>
                  <h2 id="task-list-heading" className="panel__title">
                    {sectionHeading}
                  </h2>
                  <p className="panel__subtitle">
                    Showing {filteredTasks.length} of {stats.total}{' '}
                    {stats.total === 1 ? 'task' : 'tasks'}
                  </p>
                </div>
              </div>

              <TaskFilters
                searchQuery={searchQuery}
                activeFilter={activeFilter}
                stats={stats}
                onSearchChange={setSearchQuery}
                onFilterChange={handleFilterChange}
              />

              <TaskList
                tasks={filteredTasks}
                totalTasks={stats.total}
                activeFilter={activeFilter}
                searchQuery={searchQuery}
                editingTaskId={editingTaskId}
                onToggleComplete={handleToggleComplete}
                onEdit={handleEditTask}
                onDeleteRequest={setTaskToDelete}
                onClearFilters={handleClearFilters}
                onLoadSampleTasks={handleLoadSampleTasks}
              />
            </section>
          </div>
        </div>
      </main>

      <ConfirmDialog
        isOpen={taskToDelete !== null}
        title="Delete task?"
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
}

export default App;
