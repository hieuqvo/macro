import { t } from '@app/lib/i18n';
import type { JSX } from 'solid-js';
import { match } from 'ts-pattern';
import type { DatabaseEntityType } from '../database/core/column-inference';

function mentionTypeLabel(type: DatabaseEntityType): string {
  return match(type)
    .with('USER', () => t('databaseTable.person'))
    .with('DOCUMENT', () => t('databaseTable.document'))
    .with('TASK', () => t('databaseTable.task'))
    .with('CHANNEL', () => t('databaseTable.channel'))
    .with('PROJECT', () => t('databaseTable.project'))
    .with('INITIATIVE', () => t('databaseTable.project'))
    .with('CHAT', () => t('databaseTable.chat'))
    .with('THREAD', () => t('databaseTable.email'))
    .with('COMPANY', () => t('databaseTable.company'))
    .with('CONTACT', () => t('databaseTable.contact'))
    .with('CALL_RECORD', () => t('databaseTable.call'))
    .with('CALENDAR_EVENT', () => t('databaseTable.event'))
    .with('DATABASE_ROW', () => t('databaseTable.row'))
    .exhaustive(() => t('databaseTable.item'));
}

export function DatabaseMentionLabel(props: {
  name: string;
  icon: JSX.Element;
  entityType: DatabaseEntityType;
}) {
  // A native title, set only while the name is cut off, shows the whole of
  // it; a styled tooltip in every cell of a column costs a Kobalte root each.
  let text!: HTMLSpanElement;
  const titleWhenCutOff = (event: PointerEvent) => {
    const root = event.currentTarget as HTMLElement;
    if (text.scrollWidth > text.clientWidth)
      root.title = text.textContent ?? '';
    else root.removeAttribute('title');
  };
  return (
    <span
      class="inline-flex min-w-0 max-w-full items-center"
      onPointerEnter={titleWhenCutOff}
    >
      <span class="flex min-w-0 items-center gap-1.5">
        <span
          class="pointer-events-none flex size-4 shrink-0 items-center"
          aria-hidden="true"
        >
          {props.icon}
        </span>
        <span ref={text} class="truncate" data-database-mention-label>
          {props.name || mentionTypeLabel(props.entityType)}
        </span>
      </span>
    </span>
  );
}

export function DatabaseMentionPlaceholder(props: {
  entityType: DatabaseEntityType;
}) {
  return (
    <span class="truncate text-ink-muted">
      {mentionTypeLabel(props.entityType)}
    </span>
  );
}
