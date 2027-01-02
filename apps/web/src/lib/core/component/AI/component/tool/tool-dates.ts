import { formatLocale, interfaceLanguage } from '@app/lib/i18n';
import { format } from 'date-fns';

/** `Fri Jan 2` in English; other languages use their own order and names. */
export function formatDay(date: Date): string {
  if (interfaceLanguage() === 'en') return format(date, 'EEE MMM d');
  return date.toLocaleDateString(formatLocale(), {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/** `3:30 PM` in English, the language's own clock elsewhere. */
export function formatClock(date: Date): string {
  if (interfaceLanguage() === 'en') return format(date, 'h:mm a');
  return date.toLocaleTimeString(formatLocale(), {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** `Fri Jan 2, 3:30 PM` in English. */
export function formatDayTime(date: Date): string {
  return `${formatDay(date)}, ${formatClock(date)}`;
}
