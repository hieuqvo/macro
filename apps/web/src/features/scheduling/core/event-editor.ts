import { t } from '@app/lib/i18n';
import { match } from 'ts-pattern';
import {
  DAY_UNITS,
  describeBookingValue,
  MINUTE_UNITS,
  NOTICE_UNITS,
} from './booking-units';
import {
  type BookingQuestion,
  DEFAULT_BOOKING_RULES,
  type EventType,
  type EventValidationIssue,
  eventDurationIssues,
  eventHostIssues,
  eventIdentityIssues,
  eventQuestionIssues,
  eventRuleIssues,
  eventValidationIssues,
  slugify,
} from './types';

export type EventDetail = 'link' | 'rules' | 'questions' | 'hosts';
export const EVENT_EDITOR_STEPS = [
  {
    id: 'details',
    get label() {
      return t('bookingLinks.details');
    },
    get heading() {
      return t('bookingLinks.meetingDetails');
    },
  },
  {
    id: 'location',
    get label() {
      return t('bookingLinks.locationAvailability');
    },
    get heading() {
      return t('bookingLinks.locationAvailability');
    },
  },
  {
    id: 'questions',
    get label() {
      return t('bookingLinks.questions');
    },
    get heading() {
      return t('bookingLinks.questions');
    },
  },
  {
    id: 'rules',
    get label() {
      return t('bookingLinks.rules');
    },
    get heading() {
      return t('bookingLinks.rules');
    },
  },
  {
    id: 'review',
    get label() {
      return t('bookingLinks.review');
    },
    get heading() {
      return t('bookingLinks.review');
    },
  },
] as const;

export type EventEditorStep = (typeof EVENT_EDITOR_STEPS)[number]['id'];

export function rejectedEventField(rule: string | undefined) {
  return match(rule)
    .returnType<
      | { step: EventEditorStep; field: EventValidationIssue['field'] }
      | undefined
    >()
    .with('title', 'description', 'slug', 'durationMinutes', (field) => ({
      step: 'details',
      field,
    }))
    .with('bookingCalendar', 'emailLinkId', 'videoMeetings', () => ({
      step: 'location',
      field: 'emailLinkId',
    }))
    .with('hosts', 'hostMembership', 'mode', () => ({
      step: 'location',
      field: 'hosts',
    }))
    .with('scheduleId', () => ({ step: 'location', field: 'scheduleId' }))
    .with('location', 'meetingType', () => ({
      step: 'location',
      field: 'location',
    }))
    .with('questions', () => ({ step: 'questions', field: 'questions' }))
    .with(
      'intervalMinutes',
      'horizonDays',
      'beforeMinutes',
      'afterMinutes',
      'noticeMinutes',
      'dailyLimit',
      (field) => ({ step: 'rules', field })
    )
    .otherwise(() => undefined);
}

/** Blank custom links receive a stable, unique title-based URL before saving. */
export function bookingLinkSlug(event: EventType, others: EventType[]): string {
  if (event.slug.trim()) return event.slug;
  const base = slugify(event.title).replace(/-+$/, '') || 'booking';
  const existing = new Set(
    others.filter((entry) => entry.id !== event.id).map((entry) => entry.slug)
  );
  let slug = base;
  let suffix = 2;
  while (existing.has(slug)) {
    const ending = `-${suffix++}`;
    slug = `${base.slice(0, 80 - ending.length).replace(/-+$/, '')}${ending}`;
  }
  return slug;
}

/** Empty question rows are editor placeholders, not configured booking questions. */
export function configuredBookingQuestions(
  questions: BookingQuestion[]
): BookingQuestion[] {
  return questions.filter((question) => question.label.trim());
}
export function eventEditorStepIssues(
  event: EventType,
  others: EventType[],
  step: EventEditorStep
): EventValidationIssue[] {
  return match(step)
    .with('details', () => [
      ...eventIdentityIssues(event, others),
      ...eventDurationIssues(event),
    ])
    .with('location', () => [
      ...(!event.scheduleId
        ? [
            {
              field: 'scheduleId' as const,
              message: t('bookingLinks.chooseSchedule'),
            },
          ]
        : []),
      ...eventHostIssues(event),
    ])
    .with('questions', () =>
      eventQuestionIssues({
        ...event,
        questions: configuredBookingQuestions(event.questions),
      })
    )
    .with('rules', () => eventRuleIssues(event))
    .with('review', () =>
      eventValidationIssues(
        { ...event, questions: configuredBookingQuestions(event.questions) },
        others
      )
    )
    .exhaustive();
}

export function eventEditorStepError(
  event: EventType,
  others: EventType[],
  step: EventEditorStep
): string | undefined {
  return eventEditorStepIssues(event, others, step)[0]?.message;
}

export function hasCustomBookingRules(event: EventType): boolean {
  return (
    event.beforeMinutes !== DEFAULT_BOOKING_RULES.beforeMinutes ||
    event.afterMinutes !== DEFAULT_BOOKING_RULES.afterMinutes ||
    event.noticeMinutes !== DEFAULT_BOOKING_RULES.noticeMinutes ||
    event.horizonDays !== DEFAULT_BOOKING_RULES.horizonDays ||
    event.intervalMinutes !== DEFAULT_BOOKING_RULES.intervalMinutes ||
    event.dailyLimit !== DEFAULT_BOOKING_RULES.dailyLimit
  );
}

/** Summarize changed rules instead of hiding them behind unchanged defaults. */
export function bookingRulesSummary(event: EventType): string {
  const summaries: string[] = [];
  if (event.beforeMinutes !== DEFAULT_BOOKING_RULES.beforeMinutes)
    summaries.push(
      t('bookingLinks.beforeAmount', {
        amount: describeBookingValue(event.beforeMinutes, MINUTE_UNITS),
      })
    );
  if (event.afterMinutes !== DEFAULT_BOOKING_RULES.afterMinutes)
    summaries.push(
      t('bookingLinks.afterAmount', {
        amount: describeBookingValue(event.afterMinutes, MINUTE_UNITS),
      })
    );
  if (event.noticeMinutes !== DEFAULT_BOOKING_RULES.noticeMinutes)
    summaries.push(
      event.noticeMinutes === 0
        ? t('bookingLinks.noNotice')
        : t('bookingLinks.noticeAmount', {
            amount: describeBookingValue(event.noticeMinutes, NOTICE_UNITS),
          })
    );
  if (event.horizonDays !== DEFAULT_BOOKING_RULES.horizonDays)
    summaries.push(
      t('bookingLinks.aheadAmount', {
        amount: describeBookingValue(event.horizonDays, DAY_UNITS),
      })
    );
  if (event.intervalMinutes !== DEFAULT_BOOKING_RULES.intervalMinutes)
    summaries.push(
      t('bookingLinks.intervalAmount', {
        amount: describeBookingValue(event.intervalMinutes, MINUTE_UNITS),
      })
    );
  if (
    event.dailyLimit !== DEFAULT_BOOKING_RULES.dailyLimit &&
    event.dailyLimit !== null
  )
    summaries.push(t('bookingLinks.perDay', { count: event.dailyLimit }));
  return summaries.join(' · ') || t('bookingLinks.noCustomRules');
}

/** Removing an optional section resets its values, not just its presentation. */
export function resetEventDetail(
  event: EventType,
  detail: EventDetail,
  defaultHosts: string[],
  defaultMode: 'individual' | 'collective'
): EventType {
  return match(detail)
    .returnType<EventType>()
    .with('link', () => ({ ...event, slug: slugify(event.title) }))
    .with('rules', () => ({ ...event, ...DEFAULT_BOOKING_RULES }))
    .with('questions', () => ({ ...event, questions: [] }))
    .with('hosts', () => ({
      ...event,
      hosts: [...defaultHosts],
      mode: defaultMode,
    }))
    .exhaustive();
}
