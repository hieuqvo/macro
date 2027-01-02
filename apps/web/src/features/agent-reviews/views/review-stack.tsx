import { formatLocale, t } from '@app/lib/i18n';
import { CalendarDraftComposer } from '@core/component/AI/component/tool/calendar/DraftComposer';
import { EmailDraftComposer } from '@core/component/AI/component/tool/email/DraftComposer';
import type { UserToolReviewSink } from '@core/component/AI/component/tool/user-tool-review';
import { fireAndForget } from '@core/util/fireAndForget';
import type {
  CreateCalendarEvent_Deserialize,
  SendEmail,
} from '@service-agent-reviews/generated/types';
import { Button } from '@ui/components/Button';
import { ConfirmDialog } from '@ui/components/ConfirmDialog';
import { createEffect, createSignal, on, Show } from 'solid-js';
import { match } from 'ts-pattern';
import { ReviewDeck } from '../components/review-deck';
import {
  ReviewNavigation,
  type ReviewSummary,
} from '../components/review-navigation';
import type {
  Review,
  ReviewActions,
  ReviewDraft,
  ReviewItem,
} from '../core/review';
import { createReviewController } from '../primitives/review-controller';

type EmailDraft = SendEmail;
type CalendarDraft = CreateCalendarEvent_Deserialize;

/** Saved drafts reuse the same composers as chat, with a deck only for batches. */
export function ReviewStack(props: {
  review: Review;
  canAct: boolean;
  actions: ReviewActions;
}) {
  const controller = createReviewController(() => props.review, props.actions);
  const [index, setIndex] = createSignal(0);
  const [preparing, setPreparing] = createSignal(false);
  const [navigating, setNavigating] = createSignal(false);
  const [submittedBatch, setSubmittedBatch] = createSignal<string[]>();
  const [confirmingBatch, setConfirmingBatch] = createSignal<string[]>([]);
  const [confirmationOpen, setConfirmationOpen] = createSignal(false);
  const record = controller.record;
  const current = () => record().items[index()];
  const isBatch = () => record().items.length > 1;
  let readDraft: (() => ReviewDraft | undefined) | undefined;
  let readSubmit: (() => Promise<ReviewDraft | undefined>) | undefined;
  let section: HTMLElement | undefined;
  const working = () => controller.busy() || preparing() || navigating();
  const locked = () =>
    !props.canAct ||
    working() ||
    Boolean(controller.error()) ||
    controller.stale() ||
    record().presentedAt == null ||
    record().items.some((item) => item.status === 'submitting');

  function capture(): boolean {
    if (locked() || current()?.status !== 'pending') return true;
    const draft = readDraft?.();
    if (draft === undefined) return false;
    controller.edit(current().id, draft);
    return true;
  }
  function select(next: number) {
    if (next === index()) return;
    readDraft = undefined;
    readSubmit = undefined;
    setIndex(next);
  }
  // Submission acknowledges the batch before execution finishes. Poll updates
  // move focus once, after this component's submitted items have settled.
  createEffect(
    on([record, submittedBatch], ([review, submitted]) => {
      if (!submitted) return;
      const items = review.items.filter((item) => submitted.includes(item.id));
      if (items.some((item) => item.status === 'submitting')) return;
      setSubmittedBatch(undefined);
      const attention = review.items.findIndex(
        (item) =>
          submitted.includes(item.id) &&
          (item.status === 'unknown' ||
            (item.status === 'pending' && Boolean(item.error)))
      );
      if (attention >= 0) {
        select(attention);
        section?.focus({ preventScroll: true });
      }
    })
  );
  async function navigate(next: number) {
    if (
      working() ||
      next < 0 ||
      next >= record().items.length ||
      next === index()
    )
      return;
    if (!capture()) return;
    setNavigating(true);
    try {
      if (await controller.flush()) select(next);
    } finally {
      setNavigating(false);
    }
  }
  // Editors remount on drafts saved elsewhere or reloaded, and register their
  // readers again; the selection stays put while that item still exists.
  createEffect(
    on(
      controller.generation,
      () => setIndex(Math.min(index(), Math.max(0, record().items.length - 1))),
      { defer: true }
    )
  );
  async function submitAll(items: string[]) {
    if (locked() || pending() === 0) return;
    setPreparing(true);
    try {
      if (current()?.status === 'pending') {
        if (!readSubmit) return;
        const draft = await readSubmit();
        if (draft === undefined) return;
        controller.edit(current().id, draft);
      }
      if (await controller.decide('submit', items)) setSubmittedBatch(items);
    } finally {
      setPreparing(false);
    }
  }
  async function decideItem(action: 'submit' | 'dismiss', id: string) {
    const done = await controller.decide(action, [id]);
    if (!done) return false;
    const items = record().items;
    const next = items.findIndex(
      (item, position) => position > index() && item.status === 'pending'
    );
    const remaining =
      next >= 0
        ? next
        : items.findIndex(
            (item) => item.id !== id && item.status === 'pending'
          );
    if (remaining >= 0) {
      select(remaining);
      section?.focus({ preventScroll: true });
    }
    return true;
  }
  const sink = <T,>(
    id: string,
    toDraft: (draft: T) => ReviewDraft
  ): UserToolReviewSink<T> => ({
    canAct: () =>
      !locked() &&
      record().items.find((item) => item.id === id)?.status === 'pending',
    lockedNotice: () => (!props.canAct ? t('importPlan.ownerOnly') : undefined),
    onEdit: (draft) => {
      controller.edit(id, toDraft(draft));
    },
    onExecute: async (draft) => {
      controller.edit(id, toDraft(draft));
      return decideItem('submit', id);
    },
    onReject: () => decideItem('dismiss', id),
  });
  const pending = () =>
    record().items.filter((item) => item.status === 'pending').length;
  const completed = () =>
    record().items.filter((item) => item.status === 'completed').length;
  const dismissed = () =>
    record().items.filter((item) => item.status === 'dismissed').length;
  const needsAttention = () =>
    record().items.filter(
      (item) =>
        item.status === 'unknown' ||
        (item.status === 'pending' && Boolean(item.error))
    ).length;
  const progress = () =>
    [
      completed() > 0
        ? t(reviewWording(record().kind).countDone, { count: completed() })
        : '',
      dismissed() > 0
        ? t('importPlan.countDismissed', { count: dismissed() })
        : '',
      needsAttention() > 0
        ? t('importPlan.countAttention', { count: needsAttention() })
        : '',
      pending() > 0 ? t('importPlan.countRemaining', { count: pending() }) : '',
    ]
      .filter(Boolean)
      .join(' · ');
  const mountKey = () => `${current()?.id}:${controller.generation()}`;
  return (
    <section
      ref={section}
      tabIndex={-1}
      class="my-3 min-w-0"
      aria-label={record().title}
    >
      <Show when={isBatch()}>
        <ReviewNavigation
          title={record().title}
          items={record().items.map((item, position) =>
            reviewSummary(item, record(), position)
          )}
          index={index()}
          disabled={working()}
          onNavigate={navigate}
        />
        <span class="sr-only" role="status">
          {t('importPlan.draftOf', {
            index: index() + 1,
            total: record().items.length,
          })}
        </span>
      </Show>
      <Show when={record().presentedAt == null}>
        <p role="status" class="mb-2 text-xs text-ink-muted">
          {t('importPlan.preparingReview')}
        </p>
      </Show>
      <Show when={controller.error()}>
        <p role="alert" class="mb-2 text-sm text-failure">
          {controller.error()}
        </p>
      </Show>
      <Show when={controller.stale() || controller.error()}>
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={working()}
            onClick={() => fireAndForget(controller.reload(), 'agent-reviews')}
          >
            {t('importPlan.reload')}
          </Button>
          <span class="text-xs text-ink-muted">
            {t('importPlan.reloadHint')}
          </span>
        </div>
      </Show>
      <Show when={controller.validation()}>
        <p role="alert" class="mb-2 text-sm text-failure">
          {controller.validation()}
        </p>
      </Show>
      <Show when={current()?.error}>
        <p role="alert" class="mb-2 text-sm text-failure">
          {current()?.error}
        </p>
      </Show>
      <Show when={current()?.status !== 'pending'}>
        <p role="status" class="mb-2 px-1 text-xs text-ink-muted">
          {statusLabel(current()?.status, record().kind)}
        </p>
      </Show>
      <Show when={startedByAgent(record(), current())}>
        <p class="mb-2 px-1 text-xs text-ink-muted">
          {t('importPlan.startedAtYourRequest')}
        </p>
      </Show>
      <ReviewDeck
        count={record().items.length}
        email={record().kind === 'email'}
      >
        <Show when={mountKey()} keyed>
          {(_key) => {
            const readOnly = current()?.status !== 'pending';
            // A review's kind is fixed when it is saved.
            return match(record())
              .with({ kind: 'email' }, (review) => {
                const item = review.items[index()];
                if (!item) return null;
                const toDraft = (draft: EmailDraft): ReviewDraft => ({
                  kind: 'email',
                  draft,
                });
                return (
                  <EmailDraftComposer
                    initialData={item.draft}
                    sink={sink(item.id, toDraft)}
                    debugName={`review-${item.id}`}
                    readOnly={readOnly}
                    registerDraftReader={(reader) => {
                      readDraft = () => mapDraft(reader(), toDraft);
                    }}
                    registerSubmitReader={(reader) => {
                      readSubmit = async () =>
                        mapDraft(await reader(), toDraft);
                    }}
                  />
                );
              })
              .with({ kind: 'calendar' }, (review) => {
                const item = review.items[index()];
                if (!item) return null;
                const toDraft = (draft: CalendarDraft): ReviewDraft => ({
                  kind: 'calendar',
                  draft,
                });
                return (
                  <CalendarDraftComposer
                    initialData={item.draft}
                    sink={sink(item.id, toDraft)}
                    previewKey={item.id}
                    createdEventId={createdEventId(record(), item.id)}
                    registerDraftReader={(reader) => {
                      readDraft = () => mapDraft(reader(), toDraft);
                    }}
                    registerSubmitReader={(reader) => {
                      readSubmit = async () =>
                        mapDraft(await reader(), toDraft);
                    }}
                  />
                );
              })
              .with({ kind: 'import' }, { kind: 'crm_deletion' }, () => null)
              .exhaustive();
          }}
        </Show>
      </ReviewDeck>
      <Show when={isBatch()}>
        <footer class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-1">
          <span class="min-w-0 text-xs text-ink-muted" role="status">
            {progress()}
          </span>
          <Button
            variant="secondary"
            size="sm"
            class="ml-auto"
            disabled={locked() || pending() === 0}
            onClick={() => {
              setConfirmingBatch(
                record()
                  .items.filter((item) => item.status === 'pending')
                  .map((item) => item.id)
              );
              setConfirmationOpen(true);
            }}
          >
            {t(reviewWording(record().kind).all, { count: pending() })}
          </Button>
        </footer>
        <ConfirmDialog
          open={confirmationOpen()}
          onOpenChange={setConfirmationOpen}
          title={`${batchLabel(record().kind, confirmingBatch().length)}?`}
          body={reviewWording(record().kind).batchBody}
          confirmLabel={batchLabel(record().kind, confirmingBatch().length)}
          onConfirm={() => {
            const items = confirmingBatch();
            if (items.length === 0 || !confirmationOpen()) return;
            setConfirmationOpen(false);
            fireAndForget(submitAll(items), 'agent-reviews');
          }}
        />
      </Show>
    </section>
  );
}
function startedByAgent(review: Review, item: ReviewItem | undefined) {
  return (
    review.decision?.via === 'chat' &&
    (item?.status === 'submitting' || item?.status === 'completed')
  );
}
function createdEventId(review: Review, id: string): string | undefined {
  if (review.kind !== 'calendar') return undefined;
  return review.items.find((item) => item.id === id)?.result?.eventId;
}
function mapDraft<T>(
  draft: T | undefined,
  toDraft: (draft: T) => ReviewDraft
): ReviewDraft | undefined {
  return draft === undefined ? undefined : toDraft(draft);
}
function reviewWording(kind: Review['kind']) {
  return match(kind)
    .with('email', () => ({
      all: 'importPlan.sendAll' as const,
      batch: 'importPlan.sendCount' as const,
      countDone: 'importPlan.countSent' as const,
      working: t('importPlan.sending'),
      done: t('importPlan.sent'),
      batchBody: t('importPlan.emailBatch'),
    }))
    .with('calendar', () => ({
      all: 'importPlan.createAll' as const,
      batch: 'importPlan.createCount' as const,
      countDone: 'importPlan.countCreated' as const,
      working: t('importPlan.creating'),
      done: t('importPlan.created'),
      batchBody: t('importPlan.eventBatch'),
    }))
    .with('import', () => ({
      all: 'importPlan.importAll' as const,
      batch: 'importPlan.importCount' as const,
      countDone: 'importPlan.countImported' as const,
      working: t('importPlan.importing'),
      done: t('importPlan.imported'),
      batchBody: t('importPlan.importBatch'),
    }))
    .with('crm_deletion', () => ({
      all: 'importPlan.deleteAll' as const,
      batch: 'importPlan.deleteCount' as const,
      countDone: 'importPlan.countDeleted' as const,
      working: t('importPlan.deleting'),
      done: t('importPlan.deleted'),
      batchBody: t('importPlan.deletionBatch'),
    }))
    .exhaustive();
}
function batchLabel(kind: Review['kind'], count: number): string {
  return t(reviewWording(kind).batch, { count });
}
function statusLabel(
  status: ReviewItem['status'] | undefined,
  kind: Review['kind']
): string {
  return match(status)
    .with('submitting', () => reviewWording(kind).working)
    .with('completed', () => reviewWording(kind).done)
    .with('dismissed', () => t('importPlan.dismissed'))
    .with('unknown', () => t('importPlan.outcomeUnknown'))
    .with('pending', undefined, () => t('importPlan.draft'))
    .exhaustive();
}
function reviewSummary(
  item: ReviewItem,
  review: Review,
  index: number
): ReviewSummary {
  const summary = {
    id: item.id,
    title: t('importPlan.plan'),
    description: '',
    status: item.error
      ? t('importPlan.needsAttention')
      : item.status === 'unknown'
        ? t('importPlan.checkStatus')
        : statusLabel(item.status, review.kind),
    needsAttention: Boolean(item.error) || item.status === 'unknown',
  };
  return match(review)
    .with({ kind: 'email' }, (review) => {
      const email = review.items[index]?.draft;
      if (!email) return summary;
      return {
        ...summary,
        title: email.subject || t('importPlan.noSubject'),
        description:
          email.to
            .map((recipient) =>
              recipient.name
                ? `${recipient.name} <${recipient.email}>`
                : recipient.email
            )
            .join(', ') || t('importPlan.noRecipients'),
      };
    })
    .with({ kind: 'calendar' }, (review) => {
      const event = review.items[index]?.draft;
      if (!event) return summary;
      const time = event.time;
      const description =
        time.kind === 'allDay'
          ? t('importPlan.allDay', { date: time.startDate })
          : new Date(time.startsAt).toLocaleString(formatLocale(), {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              timeZoneName: 'short',
            });
      return {
        ...summary,
        title: event.title || t('importPlan.untitledEvent'),
        description,
      };
    })
    .with({ kind: 'import' }, { kind: 'crm_deletion' }, () => summary)
    .exhaustive();
}
