import { formatLocale, type TranslationKey, t } from '@app/lib/i18n';
import { For, Show } from 'solid-js';
import { match } from 'ts-pattern';
import {
  MAX_ATTACHMENTS_PER_MESSAGE,
  type RecipientOutcome,
  type ShareNotice,
  type ShareOutcome,
  type ShareTarget,
} from '../core/delivery-plan';
import {
  type ChannelAccessError,
  itemKey,
  type ShareItem,
} from '../core/share-item';

export function ShareNotices(props: { notices: readonly ShareNotice[] }) {
  return (
    <Show when={props.notices.length > 0}>
      <ul class="space-y-1 text-sm text-ink-muted">
        <For each={props.notices}>
          {(notice) => <li>{noticeText(notice)}</li>}
        </For>
      </ul>
    </Show>
  );
}

export function ShareReport(props: {
  outcome: ShareOutcome;
  recipientName: (target: ShareTarget) => string;
}) {
  return (
    <div role="status" class="space-y-2">
      <p class="text-sm text-ink">{headline(props.outcome)}</p>
      <ul class="space-y-1 text-sm text-ink-muted">
        <For each={props.outcome.recipients}>
          {(recipient) => (
            <For
              each={recipientLines(
                recipient,
                props.recipientName(recipient.target)
              )}
            >
              {(line) => <li>{line}</li>}
            </For>
          )}
        </For>
      </ul>
    </div>
  );
}

function noticeText(notice: ShareNotice): string {
  return match(notice)
    .with({ t: 'left-out' }, ({ items }) =>
      t('bulkShare.leftOut', { items: itemNames(items), count: items.length })
    )
    .with({ t: 'not-owner' }, ({ items }) =>
      t('bulkShare.notOwner', { items: itemNames(items), count: items.length })
    )
    .with({ t: 'split' }, ({ messagesPerRecipient }) =>
      t('bulkShare.split', {
        count: messagesPerRecipient,
        max: String(MAX_ATTACHMENTS_PER_MESSAGE),
      })
    )
    .exhaustive();
}

function headline(outcome: ShareOutcome): string {
  const missing = outcome.recipients.some(
    (recipient) => recipient.unsent.length > 0
  );
  const summary = missing
    ? t('bulkShare.someMissing')
    : t('bulkShare.accessNotUpdated');
  return outcome.retryable ? t('bulkShare.retryNote', { summary }) : summary;
}

const ACCESS_PROBLEM = {
  failed: 'bulkShare.gotButFailed',
  'not-allowed': 'bulkShare.gotButNotAllowed',
  unsupported: 'bulkShare.gotButUnsupported',
} as const satisfies Record<ChannelAccessError['kind'], TranslationKey>;

function recipientLines(recipient: RecipientOutcome, name: string): string[] {
  const unsent = new Set(recipient.unsent.map(itemKey));
  const received = recipient.accessIssues.filter(
    ({ item }) => !unsent.has(itemKey(item))
  );
  const kinds = [...new Set(received.map(({ error }) => error.kind))];
  return [
    ...(recipient.unsent.length > 0
      ? [t('bulkShare.didNotGet', { name, items: itemNames(recipient.unsent) })]
      : []),
    ...kinds.map((kind) => {
      const items = received
        .filter(({ error }) => error.kind === kind)
        .map(({ item }) => item);
      return t(ACCESS_PROBLEM[kind], { name, items: itemNames(items) });
    }),
  ];
}

function itemNames(items: readonly ShareItem[]): string {
  const names = items.map((item) => item.name || t('common.untitled'));
  return new Intl.ListFormat(formatLocale(), { type: 'conjunction' }).format(
    names.length > 3
      ? [
          ...names.slice(0, 2),
          t('bulkShare.moreNames', { count: names.length - 2 }),
        ]
      : names
  );
}
