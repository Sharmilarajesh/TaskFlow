import type { TaskStats } from '../types/task';

interface DashboardStatsProps {
  stats: TaskStats;
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const hasOverdue = stats.overdue > 0;

  return (
    <section className="stats-grid" aria-label="Task statistics">
      <article className="stat-card">
        <div className="stat-card__header">
          <p className="stat-card__label">Total Tasks</p>
          <span className="stat-card__icon stat-card__icon--total" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-2 14H7v-2h10v2zm0-4H7v-2h10v2zm0-4H7V7h10v2z" />
            </svg>
          </span>
        </div>
        <p className="stat-card__value">{stats.total}</p>
        <p className="stat-card__hint">
          {stats.total === 0 ? 'Add your first task to begin' : 'Tracked in this workspace'}
        </p>
      </article>

      <article className="stat-card">
        <div className="stat-card__header">
          <p className="stat-card__label">Completed Tasks</p>
          <span className="stat-card__icon stat-card__icon--completed" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2zm-1.4 14.2-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4-7 7z" />
            </svg>
          </span>
        </div>
        <p className="stat-card__value">{stats.completed}</p>
        <div className="stat-progress" aria-label={`${stats.completionRate}% completed`}>
          <div className="stat-progress__track">
            <div
              className="stat-progress__fill"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
          <span className="stat-progress__text">{stats.completionRate}%</span>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-card__header">
          <p className="stat-card__label">Pending Tasks</p>
          <span className="stat-card__icon stat-card__icon--pending" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8.009 8.009 0 0 1-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z" />
            </svg>
          </span>
        </div>
        <p className="stat-card__value">{stats.pending}</p>
        <p className="stat-card__hint">
          {stats.pending === 0 && stats.total > 0
            ? 'All caught up!'
            : 'Waiting to be completed'}
        </p>
      </article>

      <article className={`stat-card ${hasOverdue ? 'stat-card--overdue' : ''}`}>
        <div className="stat-card__header">
          <p className="stat-card__label">Overdue Tasks</p>
          <span className="stat-card__icon stat-card__icon--overdue" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
            </svg>
          </span>
        </div>
        <p className="stat-card__value">{stats.overdue}</p>
        <p className="stat-card__hint">
          {hasOverdue ? 'Past due date — needs attention' : 'No overdue tasks'}
        </p>
      </article>
    </section>
  );
}
