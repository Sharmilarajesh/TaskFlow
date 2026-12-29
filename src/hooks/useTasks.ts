import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSampleTasks } from '../data/sampleTasks';
import type { ActionResult, StorageError, Task, TaskInput, TaskStats } from '../types/task';
import { getDueDateStatus } from '../utils/date';
import {
  STORAGE_KEY,
  clearTasksFromStorage,
  generateTaskId,
  loadTasksFromStorage,
  saveTasksToStorage,
} from '../utils/storage';

interface UseTasksResult {
  tasks: Task[];
  stats: TaskStats;
  storageError: StorageError | null;
  dismissStorageError: () => void;
  resetStorage: () => ActionResult;
  addTask: (input: TaskInput) => Task;
  updateTask: (id: string, input: TaskInput) => ActionResult;
  deleteTask: (id: string) => ActionResult;
  toggleTaskStatus: (id: string) => ActionResult;
  loadSampleTasks: () => void;
}

export function useTasks(): UseTasksResult {
  const initialLoadRef = useRef<ReturnType<typeof loadTasksFromStorage> | null>(null);
  if (initialLoadRef.current === null) {
    initialLoadRef.current = loadTasksFromStorage();
  }

  const [tasks, setTasks] = useState<Task[]>(() => initialLoadRef.current?.tasks ?? []);
  const [storageError, setStorageError] = useState<StorageError | null>(
    () => initialLoadRef.current?.error ?? null,
  );
  const [persistTick, setPersistTick] = useState<number>(() =>
    initialLoadRef.current?.hadInvalidEntries ? 1 : 0,
  );
  const tasksRef = useRef<Task[]>(tasks);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    // Only persist after user mutations (or once on mount if invalid entries were cleaned).
    // This avoids overwriting corrupted JSON before the user chooses how to proceed.
    if (persistTick === 0) {
      return;
    }

    const result = saveTasksToStorage(tasks);
    if (!result.success) {
      setStorageError(result.error);
    }
  }, [tasks, persistTick]);

  // Keep tasks synchronized if modified from another browser tab.
  useEffect(() => {
    function handleStorageEvent(event: StorageEvent): void {
      if (event.key !== STORAGE_KEY) {
        return;
      }

      const loaded = loadTasksFromStorage();
      setTasks(loaded.tasks);
      setStorageError(loaded.error);
    }

    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, []);

  const stats = useMemo<TaskStats>(() => {
    const total = tasks.length;
    let completed = 0;
    let overdue = 0;

    for (const task of tasks) {
      if (task.status === 'completed') {
        completed += 1;
      } else if (getDueDateStatus(task.dueDate, task.status) === 'overdue') {
        overdue += 1;
      }
    }

    const pending = total - completed;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    return { total, completed, pending, overdue, completionRate };
  }, [tasks]);

  const addTask = useCallback((input: TaskInput): Task => {
    const newTask: Task = {
      id: generateTaskId(),
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      dueDate: input.dueDate,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setPersistTick((tick) => tick + 1);
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, input: TaskInput): ActionResult => {
    const exists = tasksRef.current.some((task) => task.id === id);
    if (!exists) {
      return {
        success: false,
        error: 'This task could not be found. It may have been deleted.',
      };
    }

    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              title: input.title.trim(),
              description: input.description.trim(),
              priority: input.priority,
              dueDate: input.dueDate,
            }
          : task,
      ),
    );
    setPersistTick((tick) => tick + 1);

    return { success: true };
  }, []);

  const deleteTask = useCallback((id: string): ActionResult => {
    const exists = tasksRef.current.some((task) => task.id === id);
    if (!exists) {
      return {
        success: false,
        error: 'This task was already deleted.',
      };
    }

    setTasks((prev) => prev.filter((task) => task.id !== id));
    setPersistTick((tick) => tick + 1);
    return { success: true };
  }, []);

  const toggleTaskStatus = useCallback((id: string): ActionResult => {
    const exists = tasksRef.current.some((task) => task.id === id);
    if (!exists) {
      return {
        success: false,
        error: 'This task could not be found. It may have been deleted.',
      };
    }

    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              status: task.status === 'completed' ? 'pending' : 'completed',
            }
          : task,
      ),
    );
    setPersistTick((tick) => tick + 1);

    return { success: true };
  }, []);

  const loadSampleTasks = useCallback((): void => {
    if (tasksRef.current.length > 0) {
      return;
    }

    setTasks(createSampleTasks());
    setPersistTick((tick) => tick + 1);
    setStorageError(null);
  }, []);

  const dismissStorageError = useCallback((): void => {
    setStorageError(null);
  }, []);

  const resetStorage = useCallback((): ActionResult => {
    const result = clearTasksFromStorage();
    if (!result.success) {
      setStorageError(result.error);
      return {
        success: false,
        error: result.error?.message ?? 'Could not reset saved tasks.',
      };
    }

    setTasks([]);
    setStorageError(null);
    return { success: true };
  }, []);

  return {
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
  };
}
