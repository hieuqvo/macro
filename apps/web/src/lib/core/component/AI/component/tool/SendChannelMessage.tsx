import { RichMessage } from '@app/components/RichMessage';
import { t } from '@app/lib/i18n';
import { useChannelName } from '@core/context/channels';
import PaperPlaneTilt from '@icon/system/regular/paper-plane-tilt.svg';
import { Show } from 'solid-js';
import { BaseTool } from './BaseTool';
import { createToolRenderer } from './ToolRenderer';

export const sendChannelMessageHandler = createToolRenderer({
  name: 'SendChannelMessage',
  render: (ctx) => {
    const channelName = useChannelName(
      ctx.tool.data.channel_id,
      t('aiTools.channel')
    );

    return (
      <BaseTool
        type={ctx.response ? 'response' : 'call'}
        icon={PaperPlaneTilt}
        renderContext={ctx.renderContext}
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3 overflow-hidden">
          <span class="min-w-0 truncate">
            <Show
              when={ctx.tool.data.thread_id}
              fallback={
                <>
                  {ctx.response
                    ? t('aiTools.sentMessageTo')
                    : t('aiTools.sendMessageTo')}{' '}
                  <span class="text-ink">{channelName()}</span>
                </>
              }
            >
              <RichMessage
                message={t(
                  ctx.response
                    ? 'aiToolSentences.sentToThread'
                    : 'aiToolSentences.sendToThread',
                  { name: channelName() ?? '' }
                )}
                tags={{
                  channel: (text) => <span class="text-ink">{text}</span>,
                }}
              />
            </Show>
          </span>
        </div>
      </BaseTool>
    );
  },
});
