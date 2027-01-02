import { formatLocale, t } from '@app/lib/i18n';
import BellSlash from '@icon/system/regular/bell-slash.svg';
import BellZ from '@icon/system/regular/bell-z.svg';
import Check from '@icon/system/regular/check.svg';
import List from '@icon/system/regular/list.svg';
import type { ListNotifications as ListNotificationsTool } from '@service-cognition/generated/tools/types';
import { Show } from 'solid-js';
import { BaseTool } from './BaseTool';
import { createToolRenderer } from './ToolRenderer';

type NotificationFilterType = NonNullable<
  ListNotificationsTool['includeTypes']
>[number];

const NOTIFICATION_TYPE_LABELS: Record<NotificationFilterType, string> = {
  get email() {
    return t('aiTools.typeEmails');
  },
  get message() {
    return t('aiTools.typeMessages');
  },
  get channel() {
    return t('aiTools.typeChannels');
  },
  get document() {
    return t('aiTools.typeDocuments');
  },
  project: 'projects',
  get chat() {
    return t('aiTools.typeChats');
  },
  get call() {
    return t('aiTools.typeCalls');
  },
  get task() {
    return t('aiTools.typeTasks');
  },
  github: 'GitHub',
  get reminder() {
    return t('aiTools.typeReminders');
  },
  get calendar() {
    return t('aiTools.typeCalendar');
  },
  get agent() {
    return t('aiTools.typeAgent');
  },
};

const formatList = (items: string[]) => {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2)
    return t('aiTools.listAnd', { first: items[0], last: items[1] });
  return t('aiTools.listAndMany', {
    first: items.slice(0, -1).join(', '),
    last: items.at(-1) ?? '',
  });
};

const formatNotificationFilters = (filters: ListNotificationsTool) => {
  const states = (filters.states ?? ['unseen', 'seen']).map((state) =>
    t(`aiToolSentences.state_${state}`)
  );
  const parts = [
    states.length
      ? t('aiToolSentences.filteredBy', {
          states: states.reduce((first, last) =>
            t('aiToolSentences.stateOr', { first, last })
          ),
        })
      : t('aiTools.allStates'),
  ];

  if (filters.includeTypes?.length) {
    parts.push(
      t('aiToolSentences.filterIn', {
        types: formatList(
          filters.includeTypes.map((type) => NOTIFICATION_TYPE_LABELS[type])
        ),
      })
    );
  }

  if (filters.entities?.length) {
    parts.push(
      t('aiToolSentences.filterFor', {
        entities: t('aiToolCounts.entities', {
          count: filters.entities.length,
        }),
      })
    );
  }

  return parts.join(' ');
};

const listNotificationsHandler = createToolRenderer({
  name: 'ListNotifications',
  render: (ctx) => {
    const count = () => ctx.response?.data.notifications.length ?? 0;
    const statusText = () => {
      if (!ctx.response) return undefined;
      if (count() === 0) return t('aiTools.noNotifications');
      return t('aiToolCounts.readNotifications', { count: count() });
    };

    return (
      <BaseTool
        align="start"
        icon={List}
        renderContext={ctx.renderContext}
        type="call"
      >
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <div class="flex min-w-0 items-center justify-between gap-3 overflow-hidden">
            <span class="min-w-0 truncate">
              {t('aiTools.readNotifications')}
            </span>
            <Show when={statusText()}>
              {(text) => (
                <span class="shrink-0 whitespace-nowrap text-xs text-ink-extra-muted">
                  {text()}
                </span>
              )}
            </Show>
          </div>
          <div class="min-w-0 truncate text-xs text-ink-placeholder">
            {formatNotificationFilters(ctx.tool.data)}
          </div>
        </div>
      </BaseTool>
    );
  },
});

const markNotificationsSeenHandler = createToolRenderer({
  name: 'MarkNotificationsSeen',
  render: (ctx) => (
    <BaseTool icon={Check} renderContext={ctx.renderContext} type="call">
      {t('aiToolCounts.markSeen', {
        count: ctx.tool.data.notificationIds.length,
      })}
    </BaseTool>
  ),
});

const markNotificationsDoneHandler = createToolRenderer({
  name: 'MarkNotificationsDone',
  render: (ctx) => (
    <BaseTool icon={Check} renderContext={ctx.renderContext} type="call">
      {ctx.tool.data.done
        ? t('aiToolCounts.markDone', {
            count: ctx.tool.data.notificationIds.length,
          })
        : t('aiToolCounts.markNotDone', {
            count: ctx.tool.data.notificationIds.length,
          })}
    </BaseTool>
  ),
});

const muteNotificationsHandler = createToolRenderer({
  name: 'MuteNotifications',
  render: (ctx) => {
    const label = () => {
      const done = !!ctx.response;
      switch (ctx.tool.data.action) {
        case 'mute':
          return done
            ? t('aiTools.mutedNotifications')
            : t('aiTools.muteNotifications');
        case 'snooze':
          return done
            ? t('aiTools.snoozedNotifications')
            : t('aiTools.snoozeNotifications');
        case 'unmute':
          return done
            ? t('aiTools.unmutedNotifications')
            : t('aiTools.unmuteNotifications');
      }
    };
    const until = () => {
      const value = ctx.tool.data.snoozeUntil;
      return value ? new Date(value).toLocaleString(formatLocale()) : undefined;
    };

    return (
      <BaseTool
        icon={ctx.tool.data.action === 'snooze' ? BellZ : BellSlash}
        renderContext={ctx.renderContext}
        type="call"
      >
        <div class="min-w-0 flex-1">
          {t('aiToolSentences.notificationsFor', {
            action: label() ?? '',
            type: ctx.tool.data.entityType.replaceAll('_', ' '),
          })}
          <Show when={until()}>
            {(time) => <> {t('aiToolSentences.until', { time: time() })}</>}
          </Show>
        </div>
      </BaseTool>
    );
  },
});

export {
  listNotificationsHandler,
  markNotificationsDoneHandler,
  markNotificationsSeenHandler,
  muteNotificationsHandler,
};
