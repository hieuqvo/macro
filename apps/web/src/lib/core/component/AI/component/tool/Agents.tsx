import { t } from '@app/lib/i18n';
import HeadCircuit from '@icon/system/regular/head-circuit.svg';
import UserGear from '@icon/system/regular/user-gear.svg';
import type { NamedTool } from '@service-cognition/generated/tools/tool';
import type { AgentSummary } from '@service-cognition/generated/tools/types';
import { createSignal, For, Show } from 'solid-js';
import { BaseTool } from './BaseTool';
import { type Detail, DetailPanel, ownerLabel } from './Bots';
import { Tool } from './Tool';
import { createToolRenderer } from './ToolRenderer';

const HARNESS_NAMES: Record<string, string> = {
  'in-memory': 'Macro',
  cursor: 'Cursor',
  get macrod() {
    return t('aiTools.selfHosted');
  },
};

function harnessLabel(agent: AgentSummary): string {
  const name = HARNESS_NAMES[agent.harness] ?? agent.harness;
  return agent.harnessId ? `${name} · ${agent.harnessId}` : name;
}

function channelsLabel(agent: AgentSummary): string {
  if (agent.channelScope === 'all') return t('aiTools.allChannels');
  const count = agent.channelIds.length;
  return t('aiToolCounts.selectedChannels', { count: count });
}

function appsLabel(agent: AgentSummary): string {
  if (agent.mcpScope === 'owner_connections') return t('aiTools.ownerApps');
  if (agent.mcpServers.length === 0) return t('aiTools.none');
  return agent.mcpServers.map((server) => server.serverName).join(', ');
}

function permissionsLabel(agent: AgentSummary): string {
  return agent.autoAcceptPermissions
    ? t('aiTools.approveAutomatically')
    : t('aiTools.askFirst');
}

function agentDetails(agent: AgentSummary): Detail[] {
  return [
    { label: t('aiTools.agentId'), value: agent.bot.botId, secret: true },
    { label: t('aiTools.handle'), value: `@${agent.bot.handle}` },
    { label: t('aiTools.owner'), value: ownerLabel(agent.bot.owner) },
    { label: t('aiTools.runsOn'), value: harnessLabel(agent) },
    { label: t('aiTools.model'), value: agent.defaultModel },
    { label: t('aiTools.channels'), value: channelsLabel(agent) },
    { label: t('aiTools.connectedApps'), value: appsLabel(agent) },
    { label: t('aiTools.permissions'), value: permissionsLabel(agent) },
    {
      label: t('aiTools.mode'),
      value: agent.isCoding ? t('aiTools.codingAgent') : t('aiTools.chatAgent'),
    },
  ];
}

function AgentInstructions(props: { instructions: string }) {
  return (
    <div class="rounded-lg border border-edge-muted bg-ink/[0.02] p-3">
      <p class="mb-2 text-xs text-ink-extra-muted">
        {t('aiTools.instructions')}
      </p>
      <Show
        when={props.instructions.trim().length > 0}
        fallback={
          <p class="text-xs text-ink-muted italic">
            {t('aiTools.noInstructions')}
          </p>
        }
      >
        <pre class="max-h-60 overflow-y-auto whitespace-pre-wrap break-words font-sans text-xs text-ink">
          {props.instructions}
        </pre>
      </Show>
    </div>
  );
}

function AgentPanel(props: { agent: AgentSummary; summary?: string }) {
  return (
    <div class="flex flex-col gap-2">
      <DetailPanel
        details={agentDetails(props.agent)}
        summary={props.summary}
      />
      <AgentInstructions instructions={props.agent.instructions} />
    </div>
  );
}

type ListedAgent = NamedTool<
  'ListAgents',
  'response'
>['data']['agents'][number];

function AgentList(props: { agents: ListedAgent[] }) {
  return (
    <Tool.List>
      <div class="max-h-60 overflow-y-auto overscroll-contain">
        <For each={props.agents}>
          {(agent) => (
            <Tool.ListItem icon={<HeadCircuit class="size-4" />}>
              <div class="flex min-w-0 items-center justify-between gap-3">
                <div class="min-w-0">
                  <div class="truncate text-ink">{agent.bot.name}</div>
                  <div class="truncate text-xxs text-ink-extra-muted">
                    @{agent.bot.handle} · {harnessLabel(agent)} ·{' '}
                    {agent.defaultModel}
                  </div>
                </div>
                <span class="max-w-44 shrink-0 truncate text-ink-extra-muted">
                  {agent.isCoding ? t('aiTools.coding') : t('aiTools.chatMode')}{' '}
                  · {channelsLabel(agent)}
                </span>
              </div>
            </Tool.ListItem>
          )}
        </For>
      </div>
    </Tool.List>
  );
}

const listAgentsHandler = createToolRenderer({
  name: 'ListAgents',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const agents = () => ctx.response?.data.agents ?? [];
    const status = () => {
      if (!ctx.response) return undefined;
      return t('aiToolCounts.agents', { count: agents().length });
    };

    return (
      <BaseTool
        icon={HeadCircuit}
        renderContext={ctx.renderContext}
        type="call"
        response={
          expanded() && agents().length > 0 ? (
            <AgentList agents={agents()} />
          ) : undefined
        }
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>{t('aiTools.listAgents')}</span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={agents().length > 0}
            status={status()}
          />
        </div>
      </BaseTool>
    );
  },
});

const configureAgentHandler = createToolRenderer({
  name: 'ConfigureAgent',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const response = () => ctx.response?.data;

    return (
      <BaseTool
        icon={UserGear}
        renderContext={ctx.renderContext}
        type="call"
        response={
          expanded() && response() ? (
            <AgentPanel
              agent={response()!.agent}
              summary={response()!.summary}
            />
          ) : undefined
        }
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>
            {ctx.response
              ? t('aiTools.configuredAgent')
              : t('aiTools.configureAgent')}
          </span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={!!response()}
            status={
              ctx.response
                ? `@${ctx.response.data.agent.bot.handle}`
                : undefined
            }
          />
        </div>
      </BaseTool>
    );
  },
});

export { configureAgentHandler, listAgentsHandler };
