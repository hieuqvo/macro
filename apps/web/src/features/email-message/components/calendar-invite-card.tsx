import { t } from '@app/lib/i18n';
import { openExternalUrl } from '@core/util/url';
import CalendarBlank from '@icon/system/regular/calendar-blank.svg';
import CalendarCheck from '@icon/system/regular/calendar-check.svg';
import Check from '@icon/system/regular/check.svg';
import Clock from '@icon/system/regular/clock.svg';
import Info from '@icon/system/regular/info.svg';
import MapPin from '@icon/system/regular/map-pin.svg';
import PauseCircle from '@icon/system/regular/pause-circle.svg';
import Users from '@icon/system/regular/users.svg';
import VideoCamera from '@icon/system/regular/video-camera.svg';
import X from '@icon/system/regular/x.svg';
import { Button, Tabs } from '@ui';
import {
  createMemo,
  createSignal,
  For,
  type JSX,
  Match,
  Show,
  Switch,
} from 'solid-js';
import { match } from 'ts-pattern';
import { sanitizeCalendarDescription } from '../../calendar/utils/calendar-description-sanitizer';
import {
  type CalendarInvitation,
  type CalendarInvitationActions,
  displayedInvitation,
  type InvitationParticipant,
  invitationDisplayTitle,
  invitationIsCancelled,
  invitationSchedule,
  safeInvitationUrl,
} from '../core/calendar-invitation';

const RESPONSES = [
  {
    value: 'accepted',
    get label() {
      return t('calendar.replyYes');
    },
  },
  {
    value: 'tentative',
    get label() {
      return t('calendar.replyMaybe');
    },
  },
  {
    value: 'declined',
    get label() {
      return t('calendar.replyNo');
    },
  },
] as const;

const EYEBROW_TONE = {
  neutral: 'text-ink-subtle',
  accent: 'text-accent',
  failure: 'text-failure-ink',
} as const;

function participantName(participant: InvitationParticipant) {
  return participant.name || participant.email;
}

function MetaRow(props: { icon: JSX.Element; children: JSX.Element }) {
  return (
    <li class="flex min-w-0 items-start gap-3">
      <span class="mt-0.5 flex shrink-0 text-ink-subtle [&>svg]:size-4">
        {props.icon}
      </span>
      <div class="min-w-0 wrap-anywhere">{props.children}</div>
    </li>
  );
}

/**
 * Native host UI with sanitized descriptions and host-supplied actions. A
 * published event (a forwarded .ics) reads as a shared event: no response,
 * only whether it is on the viewer's calendar and the host's `addToCalendar`.
 */
export function CalendarInviteCard(props: {
  invitation: CalendarInvitation;
  actions?: CalendarInvitationActions;
  addToCalendar?: JSX.Element;
  hour12?: boolean;
  timeZone?: string;
  /** Shown inside the calendar file it came from, so it must not point back at that file. */
  inCalendarFile?: boolean;
}) {
  const [descriptionExpanded, setDescriptionExpanded] = createSignal(false);
  const [attendeesExpanded, setAttendeesExpanded] = createSignal(false);
  const resolved = () => {
    const state = props.actions?.resolution;
    return state?.kind === 'resolved' ? state : undefined;
  };
  const invite = () =>
    displayedInvitation(props.invitation, props.actions?.resolution);
  const descriptionHtml = createMemo(() =>
    sanitizeCalendarDescription(invite().description ?? '')
  );
  const openDescriptionLink = (event: MouseEvent) => {
    const anchor =
      event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!(anchor instanceof HTMLAnchorElement)) return;
    event.preventDefault();
    (props.actions?.openExternal ?? openExternalUrl)(anchor.href);
  };
  const cancelled = () =>
    props.actions?.resolution?.kind === 'cancelled' ||
    invitationIsCancelled(props.invitation) ||
    resolved()?.isCancelled;
  const notification = () =>
    ['reply', 'counter'].includes(props.invitation.method);
  const shared = () => props.invitation.method === 'publish';
  const schedule = () =>
    invitationSchedule(
      invite(),
      props.hour12 ??
        new Intl.DateTimeFormat(undefined, {
          hour: 'numeric',
        }).resolvedOptions().hour12 !== false,
      props.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
    );
  const organizer = () => {
    const value = invite().organizer;
    return value ? participantName(value) : undefined;
  };
  const organizerLine = (
    key: 'inviteBy' | 'inviteOrganizedBy' | 'inviteFrom'
  ) => {
    const name = organizer();
    return name && t(`emailReading.${key}`, { name });
  };
  const eyebrow = (): {
    text: string;
    suffix?: string;
    tone: keyof typeof EYEBROW_TONE;
  } => {
    if (cancelled())
      return {
        text: t('emailReading.inviteCancelled'),
        suffix: organizerLine('inviteBy'),
        tone: 'failure',
      };
    if (shared())
      return {
        text: t('emailReading.inviteShared'),
        suffix: organizerLine('inviteOrganizedBy'),
        tone: 'neutral',
      };
    if (resolved()?.isNewer)
      return {
        text: t('emailReading.inviteUpdatedInCalendar'),
        tone: 'accent',
      };
    if (props.invitation.sequence > 0)
      return {
        text: t('emailReading.inviteUpdated'),
        suffix: organizerLine('inviteFrom'),
        tone: 'accent',
      };
    return {
      text: t('emailReading.invite'),
      suffix: organizerLine('inviteFrom'),
      tone: 'neutral',
    };
  };
  const conference = () =>
    resolved()?.canJoin
      ? safeInvitationUrl(invite().conference_url)
      : undefined;
  // The calendar already withholds responses for stale, cancelled, and read-only events.
  const canRespond = () =>
    props.invitation.method === 'request' &&
    resolved()?.canRespond &&
    props.actions?.respond;
  const onCalendar = () =>
    ['resolved', 'ambiguous'].includes(props.actions?.resolution?.kind ?? '');
  const sharedStatus = () =>
    match(props.actions?.resolution?.kind)
      .with('resolved', () => t('emailReading.inviteOnCalendar'))
      .with('ambiguous', () => t('emailReading.inviteSharedAmbiguous'))
      .with('no_match', () => t('emailReading.inviteNotOnCalendar'))
      .with('disconnected', () => t('emailReading.inviteConnectToAdd'))
      .with('still_syncing', 'loading', () => t('emailReading.inviteChecking'))
      .with('unavailable', () => t('emailReading.inviteSharedUnavailable'))
      .otherwise(() =>
        props.inCalendarFile
          ? t('emailReading.inviteSharedSaved')
          : t('emailReading.inviteSharedOpenOriginal')
      );
  const fallbackStatus = () =>
    match(props.actions?.resolution?.kind)
      .with('disconnected', () => t('emailReading.inviteConnectToRespond'))
      .with('ambiguous', () => t('emailReading.inviteAmbiguous'))
      .with('still_syncing', 'loading', () => t('emailReading.inviteChecking'))
      .with('unavailable', () => t('emailReading.inviteUnavailable'))
      .with('resolved', () =>
        resolved()?.isStale
          ? t('emailReading.inviteStale')
          : t('emailReading.inviteReadOnly')
      )
      .otherwise(() =>
        props.inCalendarFile
          ? t('emailReading.inviteSaved')
          : t('emailReading.inviteSavedOpenOriginal')
      );
  const lastResponse = () => {
    if (shared()) return;
    const response = resolved()?.response;
    return RESPONSES.find((option) => option.value === response)?.label;
  };
  const visibleAttendees = () =>
    attendeesExpanded() ? invite().attendees : invite().attendees.slice(0, 3);
  const title = () => invitationDisplayTitle(invite().title);
  const scheduleIcon = () =>
    invite().start?.kind === 'date' ? <CalendarBlank /> : <Clock />;

  return (
    <Show
      when={!notification()}
      fallback={
        <SchedulingNotification
          invitation={props.invitation}
          when={schedule().when}
          actions={props.actions}
        />
      }
    >
      <section
        aria-label={t(
          shared()
            ? 'emailReading.inviteSharedNamed'
            : 'emailReading.inviteNamed',
          { title: title() || t('calendar.untitledEvent') }
        )}
        class="my-3 flex min-w-0 flex-col gap-4 rounded-xl border border-edge bg-surface-2 p-5 text-sm text-ink"
      >
        <header class="flex min-w-0 flex-col gap-1.5">
          <p class={`text-xs font-medium ${EYEBROW_TONE[eyebrow().tone]}`}>
            <span>{eyebrow().text}</span>
            <Show when={eyebrow().suffix}> {eyebrow().suffix}</Show>
          </p>
          <h3 class="text-base font-semibold leading-snug wrap-anywhere">
            {title() || t('emailReading.inviteNotification')}
          </h3>
        </header>
        <Show when={props.actions?.notice}>
          <p
            class="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted"
            role="status"
          >
            {props.actions?.notice}
            <Show when={props.actions?.retryCalendar}>
              <Button
                variant="ghost"
                class="h-auto border-0 p-0 text-xs font-medium text-accent"
                onClick={() => props.actions?.retryCalendar?.()}
              >
                {t('emailReading.inviteRetryCalendar')}
              </Button>
            </Show>
          </p>
        </Show>
        <ul class="flex flex-col gap-2">
          <MetaRow icon={scheduleIcon()}>
            <p
              classList={{
                'text-ink-subtle line-through': cancelled(),
              }}
            >
              {schedule().when}
            </p>
            <Show when={schedule().secondary && !cancelled()}>
              <p class="mt-0.5 text-xs text-ink-muted">
                {schedule().secondary}
              </p>
            </Show>
          </MetaRow>
          <Show when={!cancelled() && (invite().location || conference())}>
            <MetaRow icon={conference() ? <VideoCamera /> : <MapPin />}>
              {invite().location || t('emailReading.inviteOnline')}
            </MetaRow>
          </Show>
          <Show when={!cancelled() && invite().attendees.length > 0}>
            <MetaRow icon={<Users />}>
              {visibleAttendees().map(participantName).join(', ')}
              <Show when={invite().attendees.length > 3}>
                {' '}
                {/* Inline in the names, so it keeps their line height beside the
                    icon; on touch an overlay restores the 44px tap target. */}
                <Button
                  variant="ghost"
                  class="h-auto min-h-0 border-0 p-0 align-baseline text-sm font-medium text-accent touch:min-h-0 touch:min-w-0 touch:before:absolute touch:before:inset-x-0 touch:before:top-1/2 touch:before:h-11 touch:before:-translate-y-1/2 touch:before:content-['']"
                  aria-expanded={attendeesExpanded()}
                  onClick={() => setAttendeesExpanded((value) => !value)}
                >
                  {attendeesExpanded()
                    ? t('emailReading.inviteShowFewer')
                    : t('emailReading.moreCount', {
                        count: invite().attendees.length - 3,
                      })}
                </Button>
              </Show>
            </MetaRow>
          </Show>
        </ul>
        <Show when={!cancelled() && invite().description}>
          <div class="flex flex-col items-start gap-1.5">
            <div
              class="text-ink-muted wrap-anywhere [&_a]:text-link [&_a:hover]:text-link-hover [&_a:visited]:text-link-visited [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6"
              classList={{ 'line-clamp-2': !descriptionExpanded() }}
              innerHTML={descriptionHtml()}
              onClick={openDescriptionLink}
            />
            <Button
              variant="ghost"
              class="h-auto border-0 p-0 text-xs font-medium text-accent"
              aria-expanded={descriptionExpanded()}
              onClick={() => setDescriptionExpanded((value) => !value)}
            >
              {descriptionExpanded()
                ? t('common.showLess')
                : t('common.showMore')}
            </Button>
          </div>
        </Show>
        <Show when={!cancelled()}>
          <div class="flex flex-col gap-3 border-t border-edge pt-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <Show
                when={canRespond()}
                fallback={
                  <div class="flex min-w-0 items-start gap-2 text-ink-muted">
                    <Switch
                      fallback={
                        <Info class="mt-0.5 size-4 shrink-0 text-ink-subtle" />
                      }
                    >
                      <Match when={shared() && onCalendar()}>
                        <CalendarCheck class="mt-0.5 size-4 shrink-0 text-ink-subtle" />
                      </Match>
                      <Match when={!shared() && resolved()?.isStale}>
                        <PauseCircle class="mt-0.5 size-4 shrink-0 text-ink-subtle" />
                      </Match>
                    </Switch>
                    <p class="min-w-0">
                      {shared() ? sharedStatus() : fallbackStatus()}
                      <Show when={lastResponse()}>
                        <span class="mt-1 block text-xs">
                          {t('emailReading.inviteLastResponse', {
                            response: lastResponse()!,
                          })}
                        </span>
                      </Show>
                    </p>
                  </div>
                }
              >
                <Tabs
                  touch="segmented"
                  aria-label={t('emailReading.inviteYourResponse')}
                  options={RESPONSES}
                  value={
                    RESPONSES.find(
                      (option) => option.value === resolved()?.response
                    )?.value
                  }
                  onChange={(response) => props.actions?.respond?.(response)}
                />
              </Show>
              <div class="flex items-center gap-2">
                {props.addToCalendar}
                <Show
                  when={
                    props.actions?.resolution?.kind === 'disconnected' &&
                    props.actions.connectCalendar
                  }
                >
                  <Button
                    variant="secondary"
                    onClick={() => props.actions?.connectCalendar?.()}
                  >
                    {t('emailReading.inviteConnectCalendar')}
                  </Button>
                </Show>
                <Show when={conference() && props.actions?.openExternal}>
                  <Button
                    variant="primary"
                    aria-label={t('calendar.joinMeeting')}
                    onClick={() => props.actions?.openExternal?.(conference()!)}
                  >
                    <VideoCamera class="size-3.5 touch:size-4" />
                    {t('calendar.join')}
                  </Button>
                </Show>
                <Show when={props.actions?.openCalendar}>
                  <Button
                    aria-label={t('emailReading.inviteOpenInCalendar')}
                    tooltip={t('emailReading.inviteOpenInCalendar')}
                    variant="secondary"
                    size="icon-md"
                    onClick={(event) =>
                      props.actions?.openCalendar?.({
                        openInNewSplit: event.shiftKey,
                      })
                    }
                  >
                    <CalendarBlank class="size-4" />
                  </Button>
                </Show>
              </div>
            </div>
            <Show when={canRespond() || props.actions?.showDay}>
              <p class="flex flex-wrap items-center gap-x-1 text-xs text-ink-subtle">
                <Show when={canRespond()}>
                  <span class="wrap-anywhere">
                    {t('emailReading.inviteRespondingAs', {
                      email: resolved()?.respondingEmail ?? '',
                    })}
                  </span>
                </Show>
                <Show when={canRespond() && props.actions?.showDay}>
                  <span aria-hidden="true">·</span>
                </Show>
                <Show when={props.actions?.showDay}>
                  <Button
                    variant="ghost"
                    class="h-auto border-0 p-0 text-xs font-medium text-accent"
                    aria-expanded={props.actions?.dayExpanded}
                    onClick={() => props.actions?.showDay?.()}
                  >
                    {t('emailReading.inviteViewDay')}
                  </Button>
                </Show>
              </p>
            </Show>
            <p
              role="status"
              aria-live="polite"
              class="text-xs text-ink-muted empty:hidden"
            >
              {props.actions?.pending
                ? t('calendar.savingResponse')
                : props.actions?.error}
            </p>
          </div>
        </Show>
      </section>
    </Show>
  );
}

/** Replies and counter-proposals: who responded and what they said, never RSVP or Join. */
function SchedulingNotification(props: {
  invitation: CalendarInvitation;
  when: string;
  actions?: CalendarInvitationActions;
}) {
  const counter = () => props.invitation.method === 'counter';
  const title = (responder: string) =>
    invitationDisplayTitle(props.invitation.title, responder) ??
    t('emailReading.inviteThisEvent');
  // A counter-proposal names its proposer as the one attendee.
  const responders = () =>
    counter()
      ? props.invitation.attendees.slice(0, 1)
      : props.invitation.attendees;
  const verb = (status?: string | null) => {
    if (counter()) return t('emailReading.inviteVerbProposed');
    if (status === 'ACCEPTED') return t('emailReading.inviteVerbAccepted');
    if (status === 'DECLINED') return t('emailReading.inviteVerbDeclined');
    if (status === 'TENTATIVE') return t('emailReading.inviteVerbMaybe');
    return t('emailReading.inviteVerbReplied');
  };
  const badge = (status?: string | null) => {
    if (counter())
      return { class: 'bg-accent-bg text-accent', icon: <Clock /> };
    if (status === 'ACCEPTED')
      return { class: 'bg-success-bg text-success-ink', icon: <Check /> };
    if (status === 'DECLINED')
      return { class: 'bg-failure-bg text-failure-ink', icon: <X /> };
    return { class: 'bg-active text-ink-muted', icon: <Clock /> };
  };
  const row = (name: string, status?: string | null) => (
    <div class="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        class={`flex size-7 shrink-0 items-center justify-center rounded-full [&>svg]:size-3.5 ${badge(status).class}`}
      >
        {badge(status).icon}
      </span>
      <p class="min-w-0 wrap-anywhere">
        <span class="font-semibold">{name}</span> {verb(status)}{' '}
        <span class="text-ink-subtle">{title(name)}</span>
      </p>
    </div>
  );
  return (
    <section
      aria-label={t('emailReading.inviteNamed', {
        title:
          invitationDisplayTitle(props.invitation.title) ||
          t('calendar.untitledEvent'),
      })}
      class="my-3 flex min-w-0 flex-col gap-3 rounded-xl border border-edge bg-surface-2 p-5 text-sm text-ink"
    >
      <For
        each={responders()}
        fallback={row(t('emailReading.inviteGuest'), undefined)}
      >
        {(participant) =>
          row(participantName(participant), participant.participation_status)
        }
      </For>
      <div class="flex min-w-0 flex-col items-start gap-1 pl-9.5">
        <p class="text-xs text-ink-subtle">{props.when}</p>
        <Show when={props.invitation.comment}>
          <p class="text-ink-muted wrap-anywhere">
            “{props.invitation.comment}”
          </p>
        </Show>
        <Show when={props.actions?.showDay}>
          <Button
            variant="ghost"
            class="h-auto border-0 p-0 text-xs font-medium text-accent"
            aria-expanded={props.actions?.dayExpanded}
            onClick={() => props.actions?.showDay?.()}
          >
            {t('emailReading.inviteViewDay')}
          </Button>
        </Show>
      </div>
    </section>
  );
}
