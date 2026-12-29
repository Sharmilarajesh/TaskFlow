import type { Task } from '../types/task';
import { getTodayDateString } from '../utils/date';
import { generateTaskId } from '../utils/storage';

function getDateDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Creates a small set of starter tasks for users who want to explore TaskFlow
 * right away or demonstrate filtering, editing, and CodeRabbit reviews.
 */
export function createSampleTasks(): Task[] {
  const now = Date.now();
  const oneHour = 60 * 60 * 1000;
  const oneDay = 24 * oneHour;

  return [
    {
      id: generateTaskId(),
      title: 'Review pull request for authentication module',
      description:
        'Check edge cases in input validation and verify error messages are clear for end users.',
      status: 'pending',
      priority: 'high',
      dueDate: getDateDaysAgo(2),
      createdAt: new Date(now - oneHour * 2).toISOString(),
    },
    {
      id: generateTaskId(),
      title: 'Write unit tests for localStorage helper',
      description:
        'Cover valid reads, missing keys, malformed JSON strings, and invalid task records.',
      status: 'pending',
      priority: 'medium',
      dueDate: getTodayDateString(),
      createdAt: new Date(now - oneDay).toISOString(),
    },
    {
      id: generateTaskId(),
      title: 'Prepare sprint demo slides',
      description:
        'Highlight the TaskFlow dashboard layout, responsive breakpoints, and code structure.',
      status: 'completed',
      priority: 'low',
      dueDate: null,
      createdAt: new Date(now - oneDay * 2).toISOString(),
    },
  ];
}
