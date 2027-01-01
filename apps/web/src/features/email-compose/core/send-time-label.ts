import { formatLocale, t } from '@app/lib/i18n';

/** A send time in the interface language, such as `Jul 5 at 3:00 PM`. */
export function sendTimeLabel(
  time: Date,
  dateFormat: Intl.DateTimeFormatOptions = {}
): string {
  const locale = formatLocale();
  return t('emailCompose.dateAtTime', {
    date: new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      ...dateFormat,
    }).format(time),
    time: new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
    }).format(time),
  });
}
