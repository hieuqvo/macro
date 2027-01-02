import { t } from '@app/lib/i18n';
import { useQuickAccessEntities } from '@property/editors/selectors/entityUtils';
import { PropertyEntitySelector } from '@property/editors/selectors/PropertyEntitySelector';
import { Tabs } from '@ui';
import { Show, Suspense } from 'solid-js';
import { RoutinePickerSkeleton } from './components/routine-skeletons';
import {
  callEventScopeLabel,
  type RoutineEventName,
} from './core/routine-triggers';
import { InboxScopeLabel } from './routine-event-inboxes';

type ScopeProps = {
  kind: 'CHANNEL' | 'DOCUMENT' | 'TASK' | 'THREAD' | 'CALL_RECORD';
  ids?: string[];
  events?: readonly RoutineEventName[];
};

/** The sentences that name each kind of item. */
const SCOPE_TEXT = {
  CHANNEL: {
    any: 'routineEditor.anyChannel',
    choose: 'routineEditor.chooseChannels',
    count: 'routineEditor.countChannels',
    selected: 'routineEditor.selectedChannel',
    specific: 'routineEditor.specificChannels',
    every: 'routineEditor.everyChannel',
    search: 'routineEditor.searchChannels',
  },
  DOCUMENT: {
    any: 'routineEditor.anyDocument',
    choose: 'routineEditor.chooseDocuments',
    count: 'routineEditor.countDocuments',
    selected: 'routineEditor.selectedDocument',
    specific: 'routineEditor.specificDocuments',
    every: 'routineEditor.everyDocument',
    search: 'routineEditor.searchDocuments',
  },
  TASK: {
    any: 'routineEditor.anyTask',
    choose: 'routineEditor.chooseTasks',
    count: 'routineEditor.countTasks',
    selected: 'routineEditor.selectedTask',
    specific: 'routineEditor.specificTasks',
    every: 'routineEditor.everyTask',
    search: 'routineEditor.searchTasks',
  },
  THREAD: {
    any: 'routineEditor.anyThread',
    choose: 'routineEditor.chooseThreads',
    count: 'routineEditor.countThreads',
    selected: 'routineEditor.selectedThread',
    specific: 'routineEditor.specificThreads',
    every: 'routineEditor.everyThread',
    search: 'routineEditor.searchThreads',
  },
  CALL_RECORD: {
    any: 'routineEditor.anyCall',
    choose: 'routineEditor.chooseCalls',
    count: 'routineEditor.countCalls',
    selected: 'routineEditor.selectedCall',
    specific: 'routineEditor.specificCalls',
    every: 'routineEditor.everyCall',
    search: 'routineEditor.searchCalls',
  },
} as const;

export function RoutineEventScopeLabel(props: ScopeProps) {
  const entities = useQuickAccessEntities(() => props.kind);
  const label = () => {
    const text = SCOPE_TEXT[props.kind];
    if (props.kind === 'CALL_RECORD' && props.ids === undefined)
      return callEventScopeLabel(props.events ?? ['call.ended']);
    if (props.ids === undefined) return t(text.any);
    if (!props.ids.length) return t(text.choose);
    if (props.ids.length > 1) return t(text.count, { count: props.ids.length });
    const entity = entities.items().find((item) => item.id === props.ids?.[0]);
    return entity?.data.name ?? t(text.selected);
  };
  return (
    <Show
      when={props.kind === 'THREAD' && props.ids === undefined}
      fallback={<span>{label()}</span>}
    >
      <InboxScopeLabel />
    </Show>
  );
}

/** Inline search inside the trigger panel; never opens another popover. */
export function RoutineEntityPicker(props: {
  entityType: ScopeProps['kind'] | 'USER' | 'INITIATIVE';
  placeholder: string;
  ids: string[];
  onChange: (ids: string[]) => void;
}) {
  return (
    <Suspense
      fallback={
        <RoutinePickerSkeleton label={t('routineEditor.loadingItems')} search />
      }
    >
      <div class="overflow-hidden rounded-lg border border-edge-muted">
        <PropertyEntitySelector
          config={{
            isMultiSelect: true,
            placeholder: props.placeholder,
            specificEntityType: props.entityType,
            visibleCheckboxes: true,
          }}
          selectedOptions={() => new Set(props.ids)}
          setSelectedOptions={(ids) => props.onChange([...ids])}
        />
      </div>
    </Suspense>
  );
}

export function RoutineEventScope(
  props: ScopeProps & {
    onChange: (ids: string[] | undefined) => void;
  }
) {
  const text = () => SCOPE_TEXT[props.kind];
  return (
    <div class="grid gap-1.5">
      <span class="text-xs font-medium">{t('routineEditor.appliesTo')}</span>
      <Tabs
        aria-label={t('routineEditor.appliesTo')}
        size="sm"
        fullWidth
        options={[
          { value: 'any', label: t(text().any) },
          { value: 'specific', label: t(text().specific) },
        ]}
        value={props.ids === undefined ? 'any' : 'specific'}
        onChange={(value) => props.onChange(value === 'any' ? undefined : [])}
      />
      <Show
        when={props.ids}
        fallback={<p class="text-xs text-ink-muted">{t(text().every)}</p>}
      >
        {(ids) => (
          <RoutineEntityPicker
            entityType={props.kind}
            placeholder={t(text().search)}
            ids={ids()}
            onChange={props.onChange}
          />
        )}
      </Show>
    </div>
  );
}
