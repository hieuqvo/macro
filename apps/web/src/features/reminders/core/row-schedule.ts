import { t } from '@app/lib/i18n';
import type { EmailFollowup } from '@service-storage/generated/schemas/emailFollowup';
import { formatReminderOccurrence } from './schedule-instant';

/** Describe the email snooze's schedule and inbox restoration state. */
export function emailReminderScheduleLabel(
  followup: EmailFollowup,
  now: number,
  viewerTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone
): string {
  const instant = formatReminderOccurrence(
    followup.remindAt,
    viewerTimezone,
    viewerTimezone
  );
  if (!instant) return t('emailReminders.unavailable');
  const status = {
    archiving: t('emailReminders.scheduling'),
    pending:
      new Date(followup.remindAt).getTime() <= now
        ? t('emailReminders.due')
        : t('emailReminders.returning'),
    returning: t('emailReminders.returningInbox'),
    returned: t('emailReminders.returned'),
    cancelled: t('emailReminders.cancelled'),
    removed: t('emailReminders.removed'),
  }[followup.state];
  const conditional =
    followup.condition === 'if_no_reply' &&
    (followup.state === 'pending' || followup.state === 'archiving');
  return t(
    conditional
      ? 'emailReminders.statusLineNoReply'
      : 'emailReminders.statusLine',
    { status, when: instant }
  );
}
