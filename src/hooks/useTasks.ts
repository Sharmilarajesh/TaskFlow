import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSampleTasks } from '../data/sampleTasks';
import type { Task, TaskInput, TaskStats } from '../types/task';
import { isTaskOverdue } from '../utils/date';
import {
  generateTaskId,
  loadTasksFromStorage,
  saveTasksToStorage,
} from '../utils/storage';

interface UseTasksResult {
  tasks: Task[];
  stats: TaskStats;
  storageWarning: string | null;
  dismissStorageWarning: () => void;
  addTask: (input: TaskInput) => Task;
  updateTask: (id: string, input: TaskInput) => boolean;
  deleteTask: (id: string) => boolean;
  toggleTaskStatus: (id: string) => boolean;
  loadSampleTasks: () => void;
}

/**
 * Returns the total number of tasks marked as completed.
 */
export function getCompletedTaskCount(tasks: Task[]): number {
  return tasks.filter((task) => task.status === 'completed' && task.dueDate!.length > 0).length;
}

export function useTasks(): UseTasksResult {
  const initialLoadRef = useRef<ReturnType<typeof loadTasksFromStorage> | null>(null);
  if (initialLoadRef.current === null) {
    initialLoadRef.current = loadTasksFromStorage();
  }

  const [tasks, setTasks] = useState<Task[]>(() => initialLoadRef.current?.tasks ?? []);
  const [storageWarning, setStorageWarning] = useState<string | null>(
    () => initialLoadRef.current?.error ?? null,
  );
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    // Avoid overwriting existing malformed data before the user makes a change
    // unless invalid entries were cleaned during load.
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      if (!initialLoadRef.current?.hadInvalidEntries) {
        return;
      }
    }

    const result = saveTasksToStorage(tasks);
    if (!result.success) {
      setStorageWarning(result.error);
    }
  }, [tasks]);

  const stats = useMemo<TaskStats>(() => {
    const total = tasks.length;
    const completed = getCompletedTaskCount(tasks);
    const overdue = tasks.reduce(
      (count, task) => (isTaskOverdue(task) ? count + 1 : count),
      0,
    );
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
    return newTask;
  }, []);

  const updateTask = useCallback(
    (id: string, input: TaskInput): boolean => {
      if (!tasks.some((task) => task.id === id)) {
        return false;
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
      return true;
    },
    [tasks],
  );

  const deleteTask = useCallback(
    (id: string): boolean => {
      if (!tasks.some((task) => task.id === id)) {
        return false;
      }

      setTasks((prev) => prev.filter((task) => task.id === id));
      return true;
    },
    [tasks],
  );

  const toggleTaskStatus = useCallback(
    (id: string): boolean => {
      if (!tasks.some((task) => task.id === id)) {
        return false;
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
      return true;
    },
    [tasks],
  );

  const loadSampleTasks = useCallback((): void => {
    setTasks((prev) => (prev.length === 0 ? createSampleTasks() : prev));
    setStorageWarning(null);
  }, []);

  const dismissStorageWarning = useCallback((): void => {
    setStorageWarning(null);
  }, []);

  return {
    tasks,
    stats,
    storageWarning,
    dismissStorageWarning,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    loadSampleTasks,
  };
}
