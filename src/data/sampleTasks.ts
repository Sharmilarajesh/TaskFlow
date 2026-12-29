import type { Task } from '../types/task';
import { getOffsetDateString } from '../utils/date';
import { generateTaskId } from '../utils/storage';

/**
 * Creates starter tasks with realistic due dates (overdue, due today, and completed)
 * for exploring TaskFlow and demonstrating CodeRabbit code reviews.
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
      dueDate: getOffsetDateString(-2),
      createdAt: new Date(now - oneDay * 4).toISOString(),
    },
    {
      id: generateTaskId(),
      title: 'Write unit tests for localStorage helper',
      description:
        'Cover valid reads, missing keys, malformed JSON strings, and invalid task records.',
      status: 'pending',
      priority: 'medium',
      dueDate: getOffsetDateString(0),
      createdAt: new Date(now - oneDay).toISOString(),
    },
    {
      id: generateTaskId(),
      title: 'Finalize Q1 roadmap milestones',
      description:
        'Confirm deliverables and target dates with the engineering team before kickoff.',
      status: 'pending',
      priority: 'medium',
      dueDate: getOffsetDateString(4),
      createdAt: new Date(now - oneHour * 3).toISOString(),
    },
    {
      id: generateTaskId(),
      title: 'Prepare sprint demo slides',
      description:
        'Highlight the TaskFlow dashboard layout, responsive breakpoints, and code structure.',
      status: 'completed',
      priority: 'low',
      dueDate: getOffsetDateString(-1),
      createdAt: new Date(now - oneDay * 3).toISOString(),
    },
  ];
}
