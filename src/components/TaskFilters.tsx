import type { TaskFilter, TaskStats } from '../types/task';

interface TaskFiltersProps {
  searchQuery: string;
  activeFilter: TaskFilter;
  stats: TaskStats;
  onSearchChange: (value: string) => void;
  onFilterChange: (filter: TaskFilter) => void;
}

interface FilterOption {
  value: TaskFilter;
  label: string;
  count: number;
  isAlert?: boolean;
}

export function TaskFilters({
  searchQuery,
  activeFilter,
  stats,
  onSearchChange,
  onFilterChange,
}: TaskFiltersProps) {
  const filterOptions: FilterOption[] = [
    { value: 'all', label: 'All', count: stats.total },
    { value: 'pending', label: 'Pending', count: stats.pending },
    { value: 'overdue', label: 'Overdue', count: stats.overdue, isAlert: stats.overdue > 0 },
    { value: 'completed', label: 'Completed', count: stats.completed },
  ];

  return (
    <div className="filters-bar">
      <div className="search-field">
        <svg className="search-field__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
        </svg>
        <input
          type="search"
          className="search-field__input"
          placeholder="Search tasks by title..."
          aria-label="Search tasks by title"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="search-field__clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18.3 5.71 12 12l6.3 6.29-1.41 1.41L10.59 13.4 4.29 19.7 2.88 18.29 9.17 12 2.88 5.71 4.29 4.3l6.3 6.29 6.29-6.3z" />
            </svg>
          </button>
        )}
      </div>

      <div className="filter-tabs" role="group" aria-label="Filter tasks by status">
        {filterOptions.map((option) => {
          const isActive = activeFilter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={`filter-tab ${isActive ? 'filter-tab--active' : ''}`}
              onClick={() => onFilterChange(option.value)}
              aria-pressed={isActive}
            >
              <span>{option.label}</span>
              <span
                className={`filter-tab__count ${
                  option.isAlert ? 'filter-tab__count--alert' : ''
                }`}
              >
                {option.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
