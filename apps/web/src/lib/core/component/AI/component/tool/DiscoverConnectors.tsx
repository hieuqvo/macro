import { t } from '@app/lib/i18n';
import CaretRight from '@icon/system/regular/caret-right.svg';
import MagnifyingGlass from '@icon/system/regular/magnifying-glass.svg';
import { createSignal, For, Show } from 'solid-js';
import { BaseTool } from './BaseTool';
import { createToolRenderer } from './ToolRenderer';

export const discoverConnectorsHandler = createToolRenderer({
  name: 'DiscoverConnectors',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const result = () => ctx.response?.data.result;
    const entries = () => {
      const response = result();
      if (!response) return [];
      return response.operation === 'search'
        ? response.apps.map((app) => ({
            name: app.name,
            description: app.description,
          }))
        : response.tools;
    };
    const summary = () => {
      const response = result();
      if (!response) return '';
      if (response.operation === 'search') {
        const count = response.apps.length;
        return response.more_results
          ? t('aiToolCounts.appsFoundMore', { count })
          : t('aiToolCounts.appsFound', { count });
      }
      const tools = `${response.tools.length}${response.tools_truncated ? '+' : ''}`;
      return response.connected
        ? t('aiToolCounts.appConnected', { app: response.app.name, tools })
        : t('aiToolCounts.appNotConnected', { app: response.app.name, tools });
    };
    return (
      <BaseTool
        icon={MagnifyingGlass}
        renderContext={ctx.renderContext}
        type="call"
        response={
          <Show when={expanded()}>
            <ul class="space-y-2 text-xs">
              <For each={entries()}>
                {(entry) => (
                  <li>
                    <span class="font-medium">{entry.name}</span>
                    <p class="text-ink-muted">{entry.description}</p>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        }
      >
        <span class="flex-1">{t('aiTools.discoverConnectors')}</span>
        <Show when={ctx.response}>
          <span class="text-ink-muted text-xs">{summary()}</span>
          <button
            type="button"
            aria-label={t('aiTools.showConnectors')}
            aria-expanded={expanded()}
            onClick={() => setExpanded((value) => !value)}
          >
            <CaretRight
              class="size-4"
              classList={{ 'rotate-90': expanded() }}
            />
          </button>
        </Show>
      </BaseTool>
    );
  },
});
