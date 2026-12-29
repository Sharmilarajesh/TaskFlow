import type { Task } from '../types/task';
import { generateTaskId } from '../utils/storage';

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
      createdAt: new Date(now - oneHour * 2).toISOString(),
    },
    {
      id: generateTaskId(),
      title: 'Write unit tests for localStorage helper',
      description:
        'Cover valid reads, missing keys, malformed JSON strings, and invalid task records.',
      status: 'pending',
      priority: 'medium',
      createdAt: new Date(now - oneDay).toISOString(),
    },
    {
      id: generateTaskId(),
      title: 'Prepare sprint demo slides',
      description:
        'Highlight the TaskFlow dashboard layout, responsive breakpoints, and code structure.',
      status: 'completed',
      priority: 'low',
      createdAt: new Date(now - oneDay * 2).toISOString(),
    },
  ];
}
