import { t } from '@app/lib/i18n';
import { match } from 'ts-pattern';
import type { AgentRequestEvent } from '../../agent-requests/core/request';

export type SystemActivity = {
  id: string;
  actorId: string;
  occurredAt: string;
  action:
    | { kind: 'renamed'; name?: string }
    | { kind: 'picture_changed' }
    /** Several when consecutive additions by one actor share a row. */
    | { kind: 'participant_added'; participants: string[] }
    | { kind: 'participant_removed'; participant: string }
    | { kind: 'call_ended'; durationMs: number }
    /** `requesterName` is their profile name when they asked; older events lack it. */
    | { kind: 'access_requested'; requestId: string; requesterName?: string }
    /** An agent asked people here for something, answered on its own card. */
    | { kind: 'agent_requested'; request: AgentRequestEvent }
    | { kind: 'unknown' };
};

/** Like a mention: the requester's current name once it has loaded, else the
 * name stored with the event, so the entry mounts at its final height. Older
 * events have none and use `fallback` (the email until names load). */
export function requesterLabel(
  current: { firstName: string; lastName: string; fullName: string },
  stored: string | undefined,
  fallback: string
): string {
  if (current.firstName || current.lastName) return current.fullName;
  return stored || fallback;
}

export function callDuration(durationMs: number): string {
  const seconds = Math.max(0, Math.floor(durationMs / 1000));
  if (seconds < 60) return t('channel.durationSeconds', { count: seconds });
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return t('channel.durationMinutes', { count: minutes });
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  const hoursText = t('channel.durationHours', { count: hours });
  return remainder
    ? `${hoursText} ${t('channel.durationMinutes', { count: remainder })}`
    : hoursText;
}

/** Whether the actor added themselves: joined rather than added someone. */
export function isSelfJoin(event: SystemActivity): boolean {
  return (
    event.action.kind === 'participant_added' &&
    event.action.participants.length === 1 &&
    event.action.participants[0] === event.actorId
  );
}

/** `participantName` names every participant, comma separated. */
export function systemActivityDescription(
  event: SystemActivity,
  participantName: string
): { verb: string; subject?: string } {
  return match(event.action)
    .with({ kind: 'renamed' }, ({ name }) =>
      name
        ? { verb: t('channel.renamedTo'), subject: name }
        : { verb: t('channel.renamed') }
    )
    .with({ kind: 'picture_changed' }, () => ({
      verb: t('channel.pictureUpdated'),
    }))
    .with({ kind: 'participant_added' }, () =>
      isSelfJoin(event)
        ? { verb: t('channel.joined') }
        : { verb: t('channel.added'), subject: participantName }
    )
    .with({ kind: 'participant_removed' }, ({ participant }) =>
      participant === event.actorId
        ? { verb: t('channel.left') }
        : { verb: t('channel.removed'), subject: participantName }
    )
    .with({ kind: 'call_ended' }, ({ durationMs }) => ({
      verb: t('channel.callLasted', { duration: callDuration(durationMs) }),
    }))
    .with({ kind: 'access_requested' }, () => ({
      verb: t('channel.askedToJoin'),
    }))
    .with({ kind: 'agent_requested' }, () => ({
      verb: t('channel.askedCredential'),
    }))
    .with({ kind: 'unknown' }, () => ({ verb: t('channel.updated') }))
    .exhaustive();
}

export function describeSystemActivity(
  event: SystemActivity,
  participantName: string
): string {
  const { verb, subject } = systemActivityDescription(event, participantName);
  return subject ? `${verb} ${subject}` : verb;
}
