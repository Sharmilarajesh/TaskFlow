import type { ReactNode } from 'react';
import type { NavSection, TaskStats } from '../types/task';

interface SidebarProps {
  activeSection: NavSection;
  stats: TaskStats;
  isOpen: boolean;
  onSelectSection: (section: NavSection) => void;
  onClose: () => void;
}

interface NavItem {
  id: NavSection;
  label: string;
  count?: number;
  isAlert?: boolean;
  icon: ReactNode;
}

export function Sidebar({
  activeSection,
  stats,
  isOpen,
  onSelectSection,
  onClose,
}: SidebarProps) {
  const navItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Dashboard',
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
        </svg>
      ),
    },
    {
      id: 'all',
      label: 'All Tasks',
      count: stats.total,
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h16v2H4v-2z" />
        </svg>
      ),
    },
    {
      id: 'pending',
      label: 'Pending',
      count: stats.pending,
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8.009 8.009 0 0 1-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z" />
        </svg>
      ),
    },
    {
      id: 'overdue',
      label: 'Overdue',
      count: stats.overdue,
      isAlert: stats.overdue > 0,
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
        </svg>
      ),
    },
    {
      id: 'completed',
      label: 'Completed',
      count: stats.completed,
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2zm-1.4 14.2-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4-7 7z" />
        </svg>
      ),
    },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar__header">
          <div className="brand">
            <div className="brand__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M9.5 16.2 5.3 12l-1.4 1.4L9.5 19l11-11-1.4-1.4-9.6 9.6z" />
              </svg>
            </div>
            <div>
              <p className="brand__name">TaskFlow</p>
              <p className="brand__tagline">Personal Workspace</p>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn sidebar__close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18.3 5.71 12 12l6.3 6.29-1.41 1.41L10.59 13.4 4.29 19.7 2.88 18.29 9.17 12 2.88 5.71 4.29 4.3l6.3 6.29 6.29-6.3z" />
            </svg>
          </button>
        </div>

        <nav className="sidebar__nav">
          <p className="sidebar__section-label">Workspace</p>
          <ul className="nav-list">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
                    onClick={() => onSelectSection(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="nav-item__icon">{item.icon}</span>
                    <span className="nav-item__label">{item.label}</span>
                    {typeof item.count === 'number' && (
                      <span
                        className={`nav-item__count ${
                          item.isAlert ? 'nav-item__count--alert' : ''
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar__footer">
          <div className="storage-pill">
            <span className="storage-pill__dot" aria-hidden="true" />
            <span>Saved locally in browser</span>
          </div>
          <p className="sidebar__footnote">
            No account or backend required. Tasks persist in localStorage.
          </p>
        </div>
      </aside>
    </>
  );
}
