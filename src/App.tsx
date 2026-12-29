import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DashboardStats } from './components/DashboardStats';
import { Sidebar } from './components/Sidebar';
import { TaskFilters } from './components/TaskFilters';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { useTasks } from './hooks/useTasks';
import type { NavSection, Task, TaskFilter, TaskInput } from './types/task';

export function App() {
  const {
    tasks,
    stats,
    storageWarning,
    dismissStorageWarning,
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
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const tasksSectionRef = useRef<HTMLElement>(null);
  const messageTimerRef = useRef<number | null>(null);

  const showStatusMessage = useCallback((message: string) => {
    setStatusMessage(message);
    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current);
    }
    messageTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
      messageTimerRef.current = null;
    }, 3000);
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
      const matchesFilter = activeFilter === 'all' || task.status === activeFilter;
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
    setActiveSection(filter === 'all' ? 'all' : filter);
  }, []);

  const handleFormSubmit = useCallback(
    (input: TaskInput) => {
      if (editingTask) {
        const updated = updateTask(editingTask.id, input);
        setEditingTaskId(null);
        showStatusMessage(
          updated
            ? `Updated "${input.title}".`
            : 'Could not update task because it no longer exists.',
        );
      } else {
        addTask(input);
        showStatusMessage(`Added "${input.title}".`);
      }
    },
    [editingTask, updateTask, addTask, showStatusMessage],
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
      const updated = toggleTaskStatus(id);
      if (!updated) {
        showStatusMessage('Could not update task because it no longer exists.');
        return;
      }
      if (target) {
        const nextState = target.status === 'completed' ? 'pending' : 'completed';
        showStatusMessage(`Marked "${target.title}" as ${nextState}.`);
      }
    },
    [tasks, toggleTaskStatus, showStatusMessage],
  );

  const handleConfirmDelete = useCallback(() => {
    if (!taskToDelete) {
      return;
    }

    const deletedTitle = taskToDelete.title;
    const deleted = deleteTask(taskToDelete.id);

    if (editingTaskId === taskToDelete.id) {
      setEditingTaskId(null);
    }

    setTaskToDelete(null);
    showStatusMessage(
      deleted
        ? `Deleted "${deletedTitle}".`
        : 'Task was already deleted.',
    );
  }, [taskToDelete, deleteTask, editingTaskId, showStatusMessage]);

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setActiveFilter('all');
    setActiveSection('all');
  }, []);

  const handleLoadSampleTasks = useCallback(() => {
    loadSampleTasks();
    showStatusMessage('Sample tasks added to your workspace.');
  }, [loadSampleTasks, showStatusMessage]);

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
        : 'All Tasks';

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
                  Organize your day, prioritize what matters, and keep track of your progress.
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

          {storageWarning && (
            <div className="alert alert--warning" role="alert">
              <span>{storageWarning}</span>
              <button
                type="button"
                className="alert__close"
                onClick={dismissStorageWarning}
                aria-label="Dismiss storage warning"
              >
                Dismiss
              </button>
            </div>
          )}

          {statusMessage && (
            <div className="toast" role="status" aria-live="polite">
              {statusMessage}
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
