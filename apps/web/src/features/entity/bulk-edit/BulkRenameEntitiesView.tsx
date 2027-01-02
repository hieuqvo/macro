import { t } from '@app/lib/i18n';
import { fireAndForget } from '@core/util/fireAndForget';
import ArrowRight from '@icon/system/regular/arrow-right.svg';
import { ActionDialogShell, Button, Tabs, TextField, TruncatedText } from '@ui';
import { createSignal, Show } from 'solid-js';
import { match } from 'ts-pattern';
import { createBulkRenameDssEntityMutation } from '../queries/rename';
import type { EntityData } from '../types/entity';
import { RENAME_FIELD_ATTRIBUTE } from '../utils/rename-field-focus';
import { EntityActionSelection } from './components/EntityActionSelection';
import { type RenameMode, renamedEntityName } from './core/rename';

export const BulkRenameEntitiesView = (props: {
  entities: EntityData[];
  onFinish: () => void;
  onCancel: () => void;
  onError?: (error: unknown) => void;
}) => {
  const mutation = createBulkRenameDssEntityMutation();
  const multi = () => props.entities.length > 1;
  const [value, setValue] = createSignal(props.entities[0]?.name ?? '');
  const [find, setFind] = createSignal('');
  const [replacement, setReplacement] = createSignal('');
  const [mode, setMode] = createSignal<RenameMode>(
    multi() ? 'append' : 'total'
  );
  const updates = () =>
    props.entities.map((entity) => ({
      entity,
      newName: renamedEntityName(
        entity.name ?? '',
        mode(),
        value(),
        find(),
        replacement()
      ),
    }));
  const changes = () =>
    updates().filter(({ entity, newName }) => newName !== (entity.name ?? ''));
  const preview = () => updates()[0];
  const label = () =>
    !multi()
      ? t('entityViews.name')
      : match(mode())
          .with('append', () => t('entityViews.toAppend'))
          .with('prepend', () => t('entityViews.toPrepend'))
          .with('replace', () => t('entityViews.find'))
          .with('total', () => t('entityViews.newNameAll'))
          .exhaustive();
  const finishEditing = async () => {
    try {
      const results = await mutation.mutateAsync(updates());
      if (results.some((result) => !result.success)) {
        props.onError?.(new Error('Some entities could not be renamed'));
        return;
      }
      props.onFinish();
    } catch (error) {
      console.error('Failed to rename entities:', error);
      props.onError?.(error);
    }
  };
  return (
    <form
      class="flex min-h-0 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        fireAndForget(finishEditing(), 'entity-rename');
      }}
    >
      <ActionDialogShell.Body>
        <ActionDialogShell.Header>
          <ActionDialogShell.Title>
            {multi()
              ? t('entityViews.renameItems', { count: props.entities.length })
              : t('entityViews.renameItem')}
          </ActionDialogShell.Title>
          <ActionDialogShell.Description>
            {multi() ? t('entityViews.chooseHow') : t('entityViews.giveName')}
          </ActionDialogShell.Description>
        </ActionDialogShell.Header>
        <EntityActionSelection entities={props.entities} />
        <Show when={multi()}>
          <Tabs
            aria-label={t('entityViews.renameMode')}
            value={mode()}
            fullWidth
            onChange={setMode}
            options={[
              { value: 'prepend', label: t('entityViews.prepend') },
              { value: 'append', label: t('entityViews.append') },
              { value: 'replace', label: t('entityViews.replace') },
              { value: 'total', label: t('entityViews.total') },
            ]}
          />
        </Show>
        <Show
          when={mode() === 'replace'}
          fallback={
            <TextField value={value()} onChange={setValue}>
              <TextField.Label>{label()}</TextField.Label>
              <TextField.Input
                {...{ [RENAME_FIELD_ATTRIBUTE]: '' }}
                placeholder={t('entityViews.enterText')}
                onFocus={(event) => event.currentTarget.select()}
              />
            </TextField>
          }
        >
          <div class="grid grid-cols-2 gap-3">
            <TextField value={find()} onChange={setFind}>
              <TextField.Label>{t('entityViews.find')}</TextField.Label>
              <TextField.Input placeholder={t('entityViews.toReplace')} />
            </TextField>
            <TextField value={replacement()} onChange={setReplacement}>
              <TextField.Label>{t('entityViews.replaceWith')}</TextField.Label>
              <TextField.Input placeholder={t('entityViews.newText')} />
            </TextField>
          </div>
        </Show>
        <Show when={multi() && preview()}>
          {(_preview) => (
            <div>
              <div class="mb-2 flex justify-between gap-2 text-xs text-ink-muted">
                <span>{t('entityViews.previewFirst')}</span>
                <span aria-live="polite">
                  {t('entityViews.namesChange', {
                    changed: changes().length,
                    total: props.entities.length,
                  })}
                </span>
              </div>
              <div class="grid grid-cols-[minmax(0,1fr)_16px_minmax(0,1fr)] items-center gap-2 rounded-lg border border-edge-muted bg-input/50 p-3 text-xs">
                <TruncatedText
                  class="min-w-0 text-ink-muted"
                  text={preview()?.entity.name ?? t('entityViews.untitled')}
                />
                <ArrowRight class="size-3 text-ink-muted" />
                <TruncatedText
                  class="min-w-0"
                  text={preview()?.newName || t('entityViews.emptyName')}
                />
              </div>
              <Show when={mode() === 'total'}>
                <p class="mt-2 text-xs text-ink-muted">
                  {t('entityViews.sameName')}
                </p>
              </Show>
            </div>
          )}
        </Show>
      </ActionDialogShell.Body>
      <ActionDialogShell.Footer>
        <Button type="button" variant="ghost" onClick={props.onCancel}>
          {t('entityViews.cancel')}
        </Button>
        <Button type="submit" variant="secondary">
          {multi()
            ? t('entityViews.renameCount', { count: props.entities.length })
            : t('entityViews.saveName')}
        </Button>
      </ActionDialogShell.Footer>
    </form>
  );
};
