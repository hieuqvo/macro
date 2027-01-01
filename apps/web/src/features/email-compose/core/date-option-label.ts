import { formatLocale, t } from '@app/lib/i18n';
import { differenceInCalendarDays, isSameYear } from 'date-fns';
import { match } from 'ts-pattern';
import { sendTimeLabel } from './send-time-label';

const WEEKDAY = /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i;

/**
 * Date search suggests its presets in English. This words a preset in the
 * interface language and leaves text the user typed as it is.
 */
export function dateOptionLabel(text: string, date: Date): string {
  return match(text)
    .with('Today', () => t('common.today'))
    .with('Tomorrow', () => t('emailCompose.tomorrow'))
    .with('In 2 days', () => t('emailCompose.inTwoDays'))
    .with('End of week', () => t('emailCompose.endOfWeek'))
    .with('In 1 week', () => t('emailCompose.inOneWeek'))
    .with('In 2 weeks', () => t('emailCompose.inTwoWeeks'))
    .otherwise(() =>
      WEEKDAY.test(text)
        ? new Intl.DateTimeFormat(formatLocale(), { weekday: 'long' }).format(
            date
          )
        : text
    );
}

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
