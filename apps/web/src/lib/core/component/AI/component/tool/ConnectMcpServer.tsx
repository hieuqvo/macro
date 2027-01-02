import { t } from '@app/lib/i18n';
import Plug from '@phosphor-icons/core/regular/plug.svg';
import type { ConnectorStatus } from '@service-cognition/generated/tools/types';
import { createSignal } from 'solid-js';
import { match } from 'ts-pattern';
import { BaseTool } from './BaseTool';
import { DetailPanel } from './Bots';
import { Tool } from './Tool';
import { createToolRenderer } from './ToolRenderer';

function statusLabel(status: ConnectorStatus): string {
  return match(status)
    .with('connected', () => t('aiTools.connected'))
    .with('disabled', () => t('aiTools.disabled'))
    .with('needsReauth', () => t('aiTools.needsReconnecting'))
    .with('notConnected', () => t('aiTools.notSignedIn'))
    .exhaustive(() => t('aiTools.unknown'));
}

export const connectMcpServerHandler = createToolRenderer({
  name: 'ConnectMcpServer',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const response = () => ctx.response?.data;

    return (
      <BaseTool
        icon={Plug}
        renderContext={ctx.renderContext}
        type="call"
        response={
          expanded() && response() ? (
            <DetailPanel
              summary={response()!.summary}
              details={[
                { label: 'URL', value: response()!.url },
                {
                  label: t('aiTools.status'),
                  value: statusLabel(response()!.status),
                },
                {
                  label: t('aiTools.enabled'),
                  value: response()!.enabled
                    ? t('aiTools.yes')
                    : t('aiTools.no'),
                },
              ]}
            />
          ) : undefined
        }
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>
            {ctx.response ? t('aiTools.connectedMcp') : t('aiTools.connectMcp')}
          </span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={!!response()}
            status={response()?.serverName}
          />
        </div>
      </BaseTool>
    );
  },
});
