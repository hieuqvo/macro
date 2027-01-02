import { formatLocale, t } from '@app/lib/i18n';
import { differenceInCalendarDays, isSameYear } from 'date-fns';
import { sendTimeLabel } from './send-time-label';

/** When a suggested date falls, such as `Tomorrow, 8:00 AM`. */
export function dateOptionDetail(date: Date, now = new Date()): string {
  const days = differenceInCalendarDays(date, now);
  if (days === 0 || days === 1) {
    return t('emailCompose.dayAndTime', {
      day: days === 0 ? t('common.today') : t('emailCompose.tomorrow'),
      time: new Intl.DateTimeFormat(formatLocale(), {
        hour: 'numeric',
        minute: '2-digit',
      }).format(date),
    });
  }
  return sendTimeLabel(date, {
    weekday: days > 0 && days <= 7 ? 'long' : undefined,
    year: isSameYear(date, now) ? undefined : 'numeric',
  });
}
