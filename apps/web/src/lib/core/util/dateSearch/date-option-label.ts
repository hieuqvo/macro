import { formatLocale, t } from '@app/lib/i18n';
import { match } from 'ts-pattern';

const WEEKDAY = /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i;

/**
 * Date search suggests its presets in English. This words a preset in the
 * interface language and leaves text the user typed as it is.
 */
export function dateOptionLabel(text: string, date: Date): string {
  return match(text)
    .with('Today', () => t('common.today'))
    .with('Tomorrow', () => t('dateLabels.tomorrow'))
    .with('Yesterday', () => t('dateLabels.yesterday'))
    .with('In 2 days', () => t('dateLabels.inTwoDays'))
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
