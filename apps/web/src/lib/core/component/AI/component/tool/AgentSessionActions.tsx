import { t } from '@app/lib/i18n';
import Robot from '@icon/system/regular/robot.svg';
import type { ToolName } from '@service-cognition/generated/tools/tool';
import { createSignal, For, Show, Suspense } from 'solid-js';
import {
  MagicChip,
  MagicChipSkeleton,
} from '../../../LexicalMarkdown/component/decorator/MagicChip';
import { BaseTool } from './BaseTool';
import { Tool } from './Tool';
import { createToolRenderer, useToolError } from './ToolRenderer';

type SharingTool = Extract<
  ToolName,
  'ReadAgentSessionSharing' | 'UpdateAgentSessionSharing'
>;
function sharingHandler<T extends SharingTool>(name: T, label: () => string) {
  return createToolRenderer({
    name,
    render: (ctx) => {
      const [expanded, setExpanded] = createSignal(false);
      const error = () => useToolError();
      return (
        <BaseTool
          icon={Robot}
          renderContext={ctx.renderContext}
          type="call"
          response={
            <Show when={expanded() && ctx.response?.data}>
              {(settings) => (
                <div class="space-y-2 p-3 text-xs">
                  <p>
                    {t('aiToolSentences.linkAccess', {
                      access:
                        settings().linkScope === 'off'
                          ? t('aiTools.off')
                          : `${settings().linkScope} · ${settings().linkAccess ?? 'view'}`,
                    })}
                  </p>
                  <p>
                    {t('aiToolSentences.teamAccess', {
                      access: settings().teamAccess ?? t('aiTools.off'),
                    })}
                  </p>
                  <For
                    each={settings().channels}
                    fallback={<p>{t('aiTools.noChannelGrants')}</p>}
                  >
                    {(grant) => (
                      <p class="break-words">
                        {t('aiToolSentences.channelGrant', {
                          id: grant.channelId,
                          access: grant.access,
                        })}
                      </p>
                    )}
                  </For>
                </div>
              )}
            </Show>
          }
        >
          <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
            <span>{label()}</span>
            <Tool.ResultToggle
              expanded={expanded()}
              onToggle={() => setExpanded((value) => !value)}
              showToggle={!!ctx.response}
              status={
                error()
                  ? t('aiTools.couldNotConfirm')
                  : ctx.response
                    ? t('aiTools.complete')
                    : undefined
              }
            />
          </div>
        </BaseTool>
      );
    },
  });
}
export const createAgentSessionHandler = createToolRenderer({
  name: 'CreateAgentSession',
  render: (ctx) => {
    const error = () => useToolError();
    return (
      <Show
        when={ctx.response?.data}
        fallback={
          <p role="status" class="py-2 text-sm text-ink-muted">
            {error()
              ? t('aiTools.sessionUnconfirmed')
              : t('aiTools.startingSession')}
          </p>
        }
      >
        {(result) => (
          <Suspense fallback={<MagicChipSkeleton />}>
            <MagicChip
              agentSessionId={result().agent_session_id}
              promptedMessage={{ turn: 0, author: 'user' }}
              status="booting"
            />
          </Suspense>
        )}
      </Show>
    );
  },
});
export const manageAgentSessionHandler = createToolRenderer({
  name: 'ManageAgentSession',
  render: (ctx) => {
    const error = () => useToolError();
    const label = () => {
      switch (ctx.tool.data.action.type) {
        case 'rename':
          return t('aiTools.renameSession');
        case 'archive':
          return ctx.tool.data.action.archived
            ? t('aiTools.archiveSession')
            : t('aiTools.unarchiveSession');
        case 'delete':
          return t('aiTools.deleteSession');
        case 'prompt':
          return t('aiTools.sendPrompt');
        case 'stop':
          return t('aiTools.stopAgent');
      }
    };
    const status = () => {
      if (error()) return t('aiTools.couldNotConfirm');
      const result = ctx.response?.data;
      if (!result) return undefined;
      if (result.status === 'queued') return t('aiTools.queued');
      if (result.status === 'sent') return t('aiTools.sent');
      return result.message;
    };
    return (
      <BaseTool icon={Robot} renderContext={ctx.renderContext} type="call">
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>{label()}</span>
          <span class="text-ink-muted">{status()}</span>
        </div>
      </BaseTool>
    );
  },
});
export const readAgentSessionSharingHandler = sharingHandler(
  'ReadAgentSessionSharing',
  () => t('aiTools.readSessionSharing')
);
export const updateAgentSessionSharingHandler = sharingHandler(
  'UpdateAgentSessionSharing',
  () => t('aiTools.updateSessionSharing')
);
