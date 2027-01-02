import { t } from '@app/lib/i18n';
import { getDisplayName, tryMacroId } from '@core/user';
import CalendarCheck from '@icon/system/regular/calendar-check.svg';
import type { NamedTool } from '@service-cognition/generated/tools/tool';
import { For, Show } from 'solid-js';
import { BaseTool } from './BaseTool';
import { Tool } from './Tool';
import { createToolRenderer } from './ToolRenderer';
import { formatDayTime } from './tool-dates';

type Availability = NamedTool<'GetTeamAvailability', 'response'>['data'];

function AvailabilityResponse(props: { data: Availability }) {
  return (
    <Tool.List>
      <For each={props.data.members}>
        {(member) => (
          <Tool.ListItem>
            <span class="min-w-0 flex-1 truncate text-xs text-ink">
              {getDisplayName(tryMacroId(member.userId)) ||
                t('aiTools.teammate')}
            </span>
            <span class="text-xs text-ink-muted">
              {member.coverage === 'unknown'
                ? t('aiTools.availabilityUnknown')
                : t('aiTools.busyBlocks', { count: member.busy.length })}
            </span>
          </Tool.ListItem>
        )}
      </For>
      <Show when={!props.data.complete}>
        <Tool.ListItem>{t('aiTools.someUnknown')}</Tool.ListItem>
      </Show>
      <Show
        when={props.data.complete && (props.data.freeWindows?.length ?? 0) > 0}
      >
        <Tool.ListItem>{t('aiTools.freeForEveryone')}</Tool.ListItem>
        <For each={props.data.freeWindows}>
          {(window) => (
            <Tool.ListItem>
              {formatDayTime(new Date(window.start))} –{' '}
              {formatDayTime(new Date(window.end))}
            </Tool.ListItem>
          )}
        </For>
      </Show>
      <Show when={props.data.complete && props.data.freeWindows?.length === 0}>
        <Tool.ListItem>{t('aiTools.noSharedTime')}</Tool.ListItem>
      </Show>
    </Tool.List>
  );
}

export const getTeamAvailabilityHandler = createToolRenderer({
  name: 'GetTeamAvailability',
  render: (ctx) => (
    <BaseTool
      icon={CalendarCheck}
      renderContext={ctx.renderContext}
      type="call"
      response={
        ctx.response?.data ? (
          <AvailabilityResponse data={ctx.response.data} />
        ) : undefined
      }
    >
      {t('aiTools.checkAvailability')}
    </BaseTool>
  ),
});
