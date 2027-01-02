import { t } from '@app/lib/i18n';
import { formatCompactRelativeTimestamp } from '@entity/utils/timestamp';
import CheckCircle from '@icon/system/regular/check-circle.svg';
import ClipboardText from '@icon/system/regular/clipboard-text.svg';
import DownloadSimple from '@icon/system/regular/download-simple.svg';
import Info from '@icon/system/regular/info.svg';
import Plug from '@icon/system/regular/plug.svg';
import type {
  ImportPlan,
  ImportSettlement,
  ImportWorkspace,
  ReviewOutcome,
  SessionNotification,
} from '@service-agent-fold/generated/types';
import { Button } from '@ui/components/Button';
import { TruncatedText } from '@ui/components/Tooltip';
import { Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { match } from 'ts-pattern';

function reviewSummary(
  payload: ReviewOutcome,
  settled: boolean,
  viewerId?: string
) {
  const total = payload.items.length;
  const failed = payload.items.filter((item) => !!item.error).length;
  const uncertain = payload.items.filter(
    (item) => item.status === 'unknown' && !item.error
  ).length;
  const completed = payload.items.filter(
    (item) => item.status === 'completed'
  ).length;
  const approved = payload.items.filter(
    (item) => item.status === 'completed' || item.status === 'submitting'
  ).length;
  const actor =
    payload.by === viewerId ? t('agentSession.you') : t('agentSession.owner');
  const items = t('agentSessionParts.items', { count: total });
  const parts: string[] = [];
  if (payload.outcome === 'dismissed') {
    parts.push(t('agentSessionParts.dismissed', { actor, items }));
  } else if (payload.outcome === 'refused') {
    // Nothing started; the review is open again, unchanged.
    return { summary: t('agentSession.notStarted'), failed: true };
  } else if (settled) {
    parts.push(
      t('agentSessionParts.reviewFinished', { done: completed, items })
    );
  } else if (payload.outcome === 'approved') {
    parts.push(t('agentSessionParts.approved', { actor, items }));
  } else {
    parts.push(
      t('agentSessionParts.approvedSome', { actor, done: approved, items })
    );
  }
  if (failed) parts.push(t('agentSessionParts.failedCount', { count: failed }));
  if (uncertain)
    parts.push(t('agentSessionParts.unconfirmedCount', { count: uncertain }));
  return { summary: parts.join(' · '), failed: failed > 0 || uncertain > 0 };
}

/**
 * The importing app, or `undefined` for Notion, whose import rows name no
 * source. Events stored before Linear and Jira imports carry none either.
 */
function importSource(source: ImportWorkspace = 'notion'): string | undefined {
  return match(source)
    .with('notion', () => undefined)
    .with('linear', () => 'Linear')
    .with('jira', () => 'Jira')
    .with('asana', () => 'Asana')
    .with('hubspot', () => 'HubSpot')
    .with('attio', () => 'Attio')
    .with('clickup', () => 'ClickUp')
    .with('google_drive', () => 'Google Drive')
    .exhaustive();
}

function importPlanSummary(plan: ImportPlan) {
  // Tracker plans copy projects and turn issues into tasks.
  const counts = match(plan.source ?? 'notion')
    .with('notion', () => [
      t('agentSessionParts.toCopy', { count: plan.copy }),
      ...(plan.taskLists
        ? [t('agentSessionParts.taskLists', { count: plan.taskLists })]
        : []),
    ])
    .with('linear', 'jira', 'asana', 'clickup', () => [
      t('agentSessionParts.tasks', { count: plan.taskLists }),
      ...(plan.copy
        ? [t('agentSessionParts.projects', { count: plan.copy })]
        : []),
    ])
    .with('hubspot', 'attio', () => [
      t('agentSessionParts.records', { count: plan.copy }),
    ])
    .with('google_drive', () => [
      t('agentSessionParts.items', { count: plan.copy }),
    ])
    .exhaustive();
  const source = importSource(plan.source);
  const parts = [
    source
      ? t('agentSessionParts.planReadyFrom', { source })
      : t('agentSessionParts.planReady'),
    ...counts,
  ];
  if (plan.byHand)
    parts.push(t('agentSessionParts.needYou', { count: plan.byHand }));
  return { summary: parts.join(' · '), failed: false };
}

/** Counts only: an import report's error text can quote source content. */
function importSettlementSummary(report: ImportSettlement) {
  const source = importSource(report.source);
  const heading = match(report.outcome)
    .with('completed', () =>
      source
        ? t('agentSessionParts.importFinishedFrom', { source })
        : t('agentSessionParts.importFinished')
    )
    .with('failed', () =>
      source
        ? t('agentSessionParts.importFailedFrom', { source })
        : t('agentSessionParts.importFailed')
    )
    .with('cancelled', () =>
      source
        ? t('agentSessionParts.importCancelledFrom', { source })
        : t('agentSessionParts.importCancelled')
    )
    .exhaustive();
  const parts = [
    heading,
    t('agentSessionParts.importedOf', {
      done: report.imported,
      total: report.planned,
    }),
  ];
  const failures = report.failureCount ?? report.failures.length;
  if (failures)
    parts.push(t('agentSessionParts.failedCount', { count: failures }));
  if (report.partialDatabaseRows)
    parts.push(
      t('agentSessionParts.unfinishedRows', {
        count: report.partialDatabaseRows,
      })
    );
  if (report.handItems.length)
    parts.push(
      t('agentSessionParts.needYou', { count: report.handItems.length })
    );
  return {
    summary: parts.join(' · '),
    failed: report.outcome === 'failed' || failures > 0,
  };
}

/** System facts stay on one line on desktop and mobile, outside messages. */
export function SessionEventRow(props: {
  event: SessionNotification;
  viewerId?: string;
  /** The host supplies navigation only when the subject can be opened. */
  onOpenReview?: (subjectId: string) => void;
}) {
  const display = () =>
    match(props.event)
      .with({ kind: 'app.connected' }, (event) => ({
        icon: Plug,
        summary: t('agentSessionParts.appConnected', {
          app: event.payload.app,
        }),
        failed: false,
        review: false,
      }))
      .with({ kind: 'review.decided' }, (event) => ({
        icon: ClipboardText,
        ...reviewSummary(event.payload, false, props.viewerId),
        review: true,
      }))
      .with({ kind: 'review.settled' }, (event) => ({
        icon: CheckCircle,
        ...('import' in event.payload
          ? importSettlementSummary(event.payload.import)
          : reviewSummary(event.payload, true, props.viewerId)),
        review: true,
      }))
      .with({ kind: 'import.planned' }, (event) => ({
        icon: DownloadSimple,
        ...importPlanSummary(event.payload),
        review: true,
      }))
      .with({ kind: 'subagent.finished' }, (event) => ({
        icon: CheckCircle,
        summary: `${event.payload.title} · ${event.payload.status}`,
        failed: event.payload.status === 'failed',
        review: false,
      }))
      .exhaustive((_unknown) => ({
        icon: Info,
        summary: t('agentSession.systemEvent'),
        failed: false,
        review: false,
      }));
  const exactTime = () => {
    const date = new Date(props.event.createdAt);
    return Number.isNaN(date.getTime())
      ? props.event.createdAt
      : date.toLocaleString(undefined, {
          dateStyle: 'full',
          timeStyle: 'long',
        });
  };
  return (
    <div
      role="status"
      class="flex min-w-0 items-center gap-2 py-1 text-xs"
      classList={{
        'text-failure': display().failed,
        'text-ink-muted': !display().failed,
      }}
    >
      <span aria-hidden="true" class="size-4 shrink-0 [&>svg]:size-4">
        <Dynamic component={display().icon} />
      </span>
      <TruncatedText class="min-w-0 flex-1" text={display().summary} />
      <time
        class="shrink-0 text-ink-extra-muted"
        dateTime={props.event.createdAt}
        title={exactTime()}
      >
        {formatCompactRelativeTimestamp(props.event.createdAt)}
      </time>
      <Show when={display().review && props.onOpenReview}>
        {(open) => (
          <Button
            variant="ghost"
            size="xs"
            class="shrink-0"
            onClick={() => open()(props.event.subjectId)}
          >
            {t('agentSession.viewReview')}
          </Button>
        )}
      </Show>
    </div>
  );
}
