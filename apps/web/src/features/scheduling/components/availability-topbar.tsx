import { ViewSidebar } from '@app/components/view-shell';
import { t } from '@app/lib/i18n';
import ArrowLeft from '@icon/system/regular/arrow-left.svg';
import Info from '@icon/system/regular/info.svg';
import { Button } from '@ui';
import { Show } from 'solid-js';

export function AvailabilityTopBar(props: {
  editing: boolean;
  creating: boolean;
  disabled: boolean;
  onBack: () => void;
}) {
  return (
    <div class="flex min-w-0 items-center gap-2">
      <Show when={props.editing}>
        <Button
          aria-label={t('scheduleHours.back')}
          tooltip={t('scheduleHours.back')}
          variant="ghost"
          size="icon-sm"
          disabled={props.disabled}
          onClick={props.onBack}
        >
          <ArrowLeft class="size-4" />
        </Button>
      </Show>
      <div class="flex min-w-0 items-center gap-1">
        <ViewSidebar.Title caret={false} class="pl-2">
          {props.editing
            ? props.creating
              ? t('scheduleHours.createSchedule')
              : t('scheduleHours.editSchedule')
            : t('bookingLinks.availability')}
        </ViewSidebar.Title>
        <Show when={!props.editing}>
          <Button
            aria-label={t('scheduleHours.about')}
            variant="ghost"
            size="icon-sm"
            tooltip={t('scheduleHours.aboutHelp')}
          >
            <Info class="size-4 text-ink-muted" />
          </Button>
        </Show>
      </div>
    </div>
  );
}
