import { t } from '@app/lib/i18n';
import Newspaper from '@icon/system/regular/newspaper.svg';
import { isSessionArchived } from '@service-agent-harness/session-archive';
import { createSignal, For, Show } from 'solid-js';
import { BaseTool } from './BaseTool';
import { Tool } from './Tool';
import { createToolRenderer } from './ToolRenderer';

export const readAgentSessionHandler = createToolRenderer({
  name: 'ReadAgentSession',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const response = () => ctx.response?.data;
    return (
      <BaseTool
        icon={Newspaper}
        renderContext={ctx.renderContext}
        type="call"
        response={
          <Show when={expanded() && response()}>
            {(result) => (
              <div class="max-h-96 overflow-auto space-y-3 p-3">
                <p class="text-ink-muted">
                  {result().name} · {result().status}
                  {isSessionArchived(result()) ? ' · Archived' : ''}
                </p>
                <Show when={result().truncated}>
                  <p class="text-ink-muted">{t('aiTools.historyOmitted')}</p>
                </Show>
                <For each={result().messages}>
                  {(message) => (
                    <div>
                      <div class="text-ink-muted">
                        {t('aiToolSentences.messageTurn', {
                          role: message.role,
                          turn: message.turn,
                        })}
                      </div>
                      <pre class="whitespace-pre-wrap break-words font-sans">
                        {message.content}
                      </pre>
                      <Show when={message.truncated}>
                        <span class="text-ink-muted">
                          {t('aiTools.messageTruncated')}
                        </span>
                      </Show>
                      <Show when={message.failure}>
                        {(failure) => (
                          <p class="whitespace-pre-wrap break-words">
                            {t('aiToolSentences.failure', {
                              reason: failure(),
                            })}
                          </p>
                        )}
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            )}
          </Show>
        }
      >
        <span class="min-w-0 flex-1">{t('aiTools.readAgentSession')}</span>
        <Tool.ResultToggle
          expanded={expanded()}
          onToggle={() => setExpanded((value) => !value)}
          showToggle={!!response()}
          status={
            response()
              ? t('aiToolCounts.anyMessages', {
                  count: response()?.messages.length ?? 0,
                })
              : undefined
          }
        />
      </BaseTool>
    );
  },
});
