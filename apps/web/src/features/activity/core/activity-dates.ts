import { formatLocale } from '@app/lib/i18n';
import { utc } from '@date-fns/utc';
import { format, parseISO } from 'date-fns';

/** Calendar dates from the overview are already local `YYYY-MM-DD`. Treat them
 *  as UTC so `date-fns` never applies a second viewer time zone. */
export const OVERVIEW_TZ = utc;

export function parseOverviewDate(date: string): Date {
  return utc(parseISO(`${date}T00:00:00Z`));
}

export function formatOverviewDate(date: Date): string {
  return format(date, 'yyyy-MM-dd', { in: OVERVIEW_TZ });
}

/** An overview date in the interface language. */
export function formatOverviewLabel(
  date: string,
  options: Intl.DateTimeFormatOptions
): string {
  return new Intl.DateTimeFormat(formatLocale(), {
    ...options,
    timeZone: 'UTC',
  }).format(parseOverviewDate(date));
}
