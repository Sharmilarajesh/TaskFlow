const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

/**
 * Formats an ISO date string into a readable short date (e.g. "Dec 29, 2026").
 * Falls back safely if the date string cannot be parsed.
 */
export function formatTaskDate(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) {
    return 'Unknown date';
  }

  return dateFormatter.format(new Date(timestamp));
}
