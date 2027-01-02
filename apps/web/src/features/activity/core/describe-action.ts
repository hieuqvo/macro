import { formatLength } from '@app/features/time-tracking/core/format-length';
import { t } from '@app/lib/i18n';
import { match } from 'ts-pattern';
import { entryAction, entrySize, type FeedEntry } from './collapse-runs';
import type { ActivityAction } from './event';

type RecordMergedAction = Extract<ActivityAction, { kind: 'record-merged' }>;

/** "Old Co", "Old Co and Other", "Old Co, Other and 2 more". */
function mergedNames(action: RecordMergedAction): string {
  const names = action.merged.map(
    (record) => record.name ?? t('activityFeed.aCompany')
  );
  if (names.length === 0) return t('activityFeed.aCompany');
  if (names.length === 1) return names[0];
  if (names.length <= 3)
    return t('activityFeed.namesAnd', {
      names: names.slice(0, -1).join(', '),
      last: names[names.length - 1],
    });
  return t('activityFeed.namesMore', {
    names: names.slice(0, 2).join(', '),
    count: names.length - 2,
  });
}

/**
 * How a feed entry reads: the action its line carries (a property run
 * collapses to its net change) and, for runs, the count suffix that follows
 * the entity ("5 times", "3 changes") and its short form for a line too
 * narrow for the words ("×5"). Singles carry no suffix.
 */
export function describeRun(entry: FeedEntry): {
  action: ActivityAction;
  countLabel: string | undefined;
  countShort: string | undefined;
} {
  const action = entryAction(entry);
  const size = entrySize(entry);
  if (size < 2) {
    return { action, countLabel: undefined, countShort: undefined };
  }
  return {
    action,
    countShort: `×${size}`,
    countLabel: match(action.kind)
      .with('property-changed', () =>
        t('activityFeed.runChanges', { count: size })
      )
      .with('time-logged', () => t('activityFeed.runEntries', { count: size }))
      .otherwise(() => t('activityFeed.runTimes', { count: size })),
  };
}

/**
 * Short verb phrase for one activity action, phrased to follow an actor
 * name: "Sarah <created this>". With a `count` of two or more the count is
 * folded into the phrase ("made 5 edits", "opened this 5 times") so a run
 * without a named entity never reads as "made an edit 5 times". Unknown
 * actions (rows written by a newer deployment) fall back to their humanized
 * raw tag rather than hiding the row.
 */
export function describeAction(action: ActivityAction, count = 1): string {
  if (count < 2) {
    return match(action)
      .with({ kind: 'task-added' }, () => t('activityFeed.addedTask'))
      .with({ kind: 'task-removed' }, () => t('activityFeed.removedTask'))
      .with({ kind: 'created' }, () => t('activityFeed.createdThis'))
      .with({ kind: 'edited' }, () => t('activityFeed.madeEdit'))
      .with({ kind: 'opened' }, () => t('activityFeed.openedThis'))
      .with({ kind: 'deleted' }, () => t('activityFeed.deletedThis'))
      .with({ kind: 'messaged' }, () => t('activityFeed.sentMessage'))
      .with({ kind: 'email-sent' }, () => t('activityFeed.sentEmail'))
      .with({ kind: 'property-changed' }, () =>
        t('activityFeed.changedProperty')
      )
      .with({ kind: 'participant-added' }, () =>
        t('activityFeed.addedParticipant')
      )
      .with({ kind: 'participant-removed' }, () =>
        t('activityFeed.removedParticipant')
      )
      .with({ kind: 'call-started' }, () => t('activityFeed.startedCall'))
      .with({ kind: 'responded' }, () => t('activityFeed.responded'))
      .with({ kind: 'time-logged' }, (logged) =>
        t('activityFeed.loggedTime', { length: formatLength(logged.minutes) })
      )
      .with({ kind: 'record-merged' }, (merge) =>
        t('activityFeed.mergedIntoThis', { names: mergedNames(merge) })
      )
      .with({ kind: 'unknown' }, (unknown) => unknown.tag.replaceAll('_', ' '))
      .exhaustive();
  }
  return match(action)
    .with({ kind: 'task-added' }, () => t('activityFeed.addedTasks', { count }))
    .with({ kind: 'task-removed' }, () =>
      t('activityFeed.removedTasks', { count })
    )
    .with({ kind: 'created' }, () =>
      t('activityFeed.createdThisTimes', { count })
    )
    .with({ kind: 'edited' }, () => t('activityFeed.madeEdits', { count }))
    .with({ kind: 'opened' }, () =>
      t('activityFeed.openedThisTimes', { count })
    )
    .with({ kind: 'deleted' }, () =>
      t('activityFeed.deletedThisTimes', { count })
    )
    .with({ kind: 'messaged' }, () => t('activityFeed.sentMessages', { count }))
    .with({ kind: 'email-sent' }, () => t('activityFeed.sentEmails', { count }))
    .with({ kind: 'property-changed' }, () =>
      t('activityFeed.madePropertyChanges', { count })
    )
    .with({ kind: 'participant-added' }, () =>
      t('activityFeed.addedParticipants', { count })
    )
    .with({ kind: 'participant-removed' }, () =>
      t('activityFeed.removedParticipants', { count })
    )
    .with({ kind: 'call-started' }, () =>
      t('activityFeed.startedCalls', { count })
    )
    .with({ kind: 'responded' }, () =>
      t('activityFeed.respondedTimes', { count })
    )
    .with({ kind: 'time-logged' }, (logged) =>
      t('activityFeed.loggedTimeEntries', {
        length: formatLength(logged.minutes),
        count,
      })
    )
    .with({ kind: 'record-merged' }, () =>
      t('activityFeed.madeMerges', { count })
    )
    .with({ kind: 'unknown' }, (unknown) =>
      t('activityFeed.unknownTimes', {
        action: unknown.tag.replaceAll('_', ' '),
        count,
      })
    )
    .exhaustive();
}

/**
 * The verb for a row that names its entity: "<actor> <verb> [connector]
 * <entity>". Direct-object actions carry no connector ("created *Doc*");
 * located actions carry the natural preposition ("sent a message *in*
 * #general", "changed Status *on* *Doc*").
 */
export function describeActionForEntity(action: ActivityAction): {
  verb: string;
  connector?: string;
} {
  return match(action)
    .with({ kind: 'task-added' }, () => ({
      verb: t('activityFeed.addedTask'),
      connector: t('activityFeed.connectorTo'),
    }))
    .with({ kind: 'task-removed' }, () => ({
      verb: t('activityFeed.removedTask'),
      connector: t('activityFeed.connectorFrom'),
    }))
    .with({ kind: 'created' }, () => ({
      verb: t('activityFeed.created'),
    }))
    .with({ kind: 'edited' }, () => ({ verb: t('activityFeed.edited') }))
    .with({ kind: 'opened' }, () => ({ verb: t('activityFeed.opened') }))
    .with({ kind: 'deleted' }, () => ({
      verb: t('activityFeed.deleted'),
    }))
    .with({ kind: 'messaged' }, () => ({
      verb: t('activityFeed.sentMessage'),
      connector: t('activityFeed.connectorIn'),
    }))
    .with({ kind: 'email-sent' }, () => ({
      verb: t('activityFeed.sentEmail'),
      connector: t('activityFeed.connectorIn'),
    }))
    .with({ kind: 'property-changed' }, () => ({
      verb: t('activityFeed.changedProperty'),
      connector: t('activityFeed.connectorOn'),
    }))
    .with({ kind: 'participant-added' }, () => ({
      verb: t('activityFeed.addedParticipant'),
      connector: t('activityFeed.connectorTo'),
    }))
    .with({ kind: 'participant-removed' }, () => ({
      verb: t('activityFeed.removedParticipant'),
      connector: t('activityFeed.connectorFrom'),
    }))
    .with({ kind: 'call-started' }, () => ({
      verb: t('activityFeed.startedCall'),
      connector: t('activityFeed.connectorIn'),
    }))
    .with({ kind: 'responded' }, () => ({
      verb: t('activityFeed.responded'),
      connector: t('activityFeed.connectorRespondedTo'),
    }))
    .with({ kind: 'time-logged' }, (logged) => ({
      verb: t('activityFeed.loggedTime', {
        length: formatLength(logged.minutes),
      }),
      connector: t('activityFeed.connectorLoggedOn'),
    }))
    .with({ kind: 'record-merged' }, (merge) => ({
      verb: t('activityFeed.merged', { names: mergedNames(merge) }),
      connector: t('activityFeed.connectorInto'),
    }))
    .with({ kind: 'unknown' }, (unknown) => ({
      verb: unknown.tag.replaceAll('_', ' '),
      connector: t('activityFeed.connectorOn'),
    }))
    .exhaustive();
}
