import { t } from '@app/lib/i18n';
import X from '@icon/system/regular/x.svg';
import type { GoalSeekSolution } from '@macro-inc/spreadsheet/goal-seek';
import { Button } from '@ui/components/Button';
import { Show } from 'solid-js';
import { sheetMessageText } from '../core/display-text';
import { SpreadsheetDialog as Dialog } from './SpreadsheetDialog';

function formatGoalNumber(value: number) {
  return new Intl.NumberFormat('en-US', {
    maximumSignificantDigits: 12,
  }).format(value);
}

export function SpreadsheetGoalSeekDialog(props: {
  open: boolean;
  onClose: () => void;
  onRestoreFocus?: () => void;
  setCell: string;
  onSetCell: (value: string) => void;
  goal: string;
  onGoal: (value: string) => void;
  changingCell: string;
  onChangingCell: (value: string) => void;
  seeking: boolean;
  solution: GoalSeekSolution | undefined;
  message: string;
  onSeek: () => void;
  onApply: () => void;
  onEdit: () => void;
}) {
  const locked = () => props.seeking || !!props.solution;
  return (
    <Dialog
      onRestoreFocus={props.onRestoreFocus}
      open={props.open}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
      position="center"
      class="w-108"
    >
      <form
        class="p-5 text-ink"
        onSubmit={(event) => {
          event.preventDefault();
          if (props.solution) props.onApply();
          else if (!props.seeking) props.onSeek();
        }}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <div class="mb-4 flex items-center justify-between">
          <Dialog.Title class="text-sm font-semibold">
            {t('sheet.goalSeek')}
          </Dialog.Title>
          <Button
            variant="ghost"
            aria-label={t('sheet.closeGoalSeek')}
            tooltip={t('sheet.closeGoalSeek')}
            type="button"
            size="icon-sm"
            class="order-last text-ink-muted"
            tabIndex={-1}
            onClick={props.onClose}
          >
            <X class="size-4" />
          </Button>
        </div>
        <Dialog.Description class="mb-4 text-xs text-ink-muted">
          {t('sheet.goalSeekHint')}
        </Dialog.Description>
        <label class="mb-3 block text-xs">
          <span class="mb-1.5 block">{t('sheet.setCell')}</span>
          <input
            aria-label={t('sheet.setCell')}
            value={props.setCell}
            disabled={locked()}
            onInput={(event) => props.onSetCell(event.currentTarget.value)}
            class="h-9 w-full touch:h-[44px] touch:text-[max(16px,1rem)] rounded-md border border-edge-muted bg-input px-3 text-sm outline-none focus:border-accent disabled:opacity-40"
          />
        </label>
        <label class="mb-3 block text-xs">
          <span class="mb-1.5 block">{t('sheet.toValue')}</span>
          <input
            aria-label={t('sheet.toValue')}
            value={props.goal}
            disabled={locked()}
            onInput={(event) => props.onGoal(event.currentTarget.value)}
            class="h-9 w-full touch:h-[44px] touch:text-[max(16px,1rem)] rounded-md border border-edge-muted bg-input px-3 text-sm outline-none focus:border-accent disabled:opacity-40"
          />
        </label>
        <label class="mb-4 block text-xs">
          <span class="mb-1.5 block">{t('sheet.byChanging')}</span>
          <input
            aria-label={t('sheet.byChanging')}
            value={props.changingCell}
            disabled={locked()}
            onInput={(event) => props.onChangingCell(event.currentTarget.value)}
            class="h-9 w-full touch:h-[44px] touch:text-[max(16px,1rem)] rounded-md border border-edge-muted bg-input px-3 text-sm outline-none focus:border-accent disabled:opacity-40"
          />
        </label>
        <p role="status" class="min-h-10 py-3 text-xs text-ink-muted">
          <Show when={props.seeking}>{t('sheet.seekingSolution')}</Show>
          <Show when={props.solution} keyed>
            {(found) => (
              <>
                {found.status === 'found'
                  ? t('sheet.goalFound', {
                      change: found.changeAddress,
                      value: formatGoalNumber(found.value),
                      set: found.setAddress,
                      result: formatGoalNumber(found.result),
                    })
                  : t('sheet.goalNotFound', {
                      result: formatGoalNumber(found.result),
                      change: found.changeAddress,
                      value: formatGoalNumber(found.value),
                    })}
              </>
            )}
          </Show>
          <Show when={props.message}>
            {props.seeking || props.solution
              ? ` ${sheetMessageText(props.message ?? '')}`
              : sheetMessageText(props.message ?? '')}
          </Show>
        </p>
        <div class="flex flex-wrap justify-end gap-2 border-t border-edge-muted pt-3">
          <Show
            when={props.solution}
            fallback={
              <Button
                type="submit"
                size="sm"
                variant="primary"
                disabled={props.seeking}
              >
                {props.seeking ? t('sheet.seeking') : 'OK'}
              </Button>
            }
          >
            <Button
              variant="ghost"
              type="button"
              size="sm"
              onClick={props.onEdit}
            >
              {t('sheet.changeCells')}
            </Button>
            <Button type="submit" size="sm" variant="primary">
              {props.solution?.status === 'found'
                ? 'OK'
                : t('sheet.useClosest')}
            </Button>
          </Show>
        </div>
      </form>
    </Dialog>
  );
}
