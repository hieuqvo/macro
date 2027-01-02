import { t } from '@app/lib/i18n';
import { MintCredential } from '@channel/Bots/MintCredential';
import Key from '@icon/system/regular/key.svg';
import Link from '@icon/system/regular/link.svg';
import List from '@icon/system/regular/list.svg';
import PlugsConnected from '@icon/system/regular/plugs-connected.svg';
import Robot from '@icon/system/regular/robot.svg';
import SlidersHorizontal from '@icon/system/regular/sliders-horizontal.svg';
import Trash from '@icon/system/regular/trash.svg';
import type { NamedTool } from '@service-cognition/generated/tools/tool';
import type {
  BotOwnerSummary,
  BotSummary,
} from '@service-cognition/generated/tools/types';
import { createSignal, For, Show } from 'solid-js';
import { BaseTool } from './BaseTool';
import { Tool } from './Tool';
import { createToolRenderer } from './ToolRenderer';

export type Detail = {
  label: string;
  value?: string | null;
  secret?: boolean;
};

export function DetailPanel(props: { details: Detail[]; summary?: string }) {
  const details = () => props.details.filter((detail) => detail.value != null);

  return (
    <div class="rounded-lg border border-edge-muted bg-ink/[0.02] p-3">
      <Show when={props.summary}>
        <p class="mb-2 text-xs text-ink-muted">{props.summary}</p>
      </Show>
      <dl class="flex flex-col gap-2">
        <For each={details()}>
          {(detail) => (
            <div class="grid grid-cols-[7rem_minmax(0,1fr)] gap-2 text-xs">
              <dt class="text-ink-extra-muted">{detail.label}</dt>
              <dd
                class="min-w-0 break-all text-ink"
                classList={{ 'select-all font-mono': detail.secret }}
              >
                {detail.value}
              </dd>
            </div>
          )}
        </For>
      </dl>
    </div>
  );
}

export function ownerLabel(owner: BotOwnerSummary): string {
  return owner.type === 'team'
    ? t('aiTools.ownerTeam', { id: owner.team_id })
    : t('aiTools.ownerUser', { id: owner.user_id });
}

export function botDetails(bot: BotSummary): Detail[] {
  return [
    { label: t('aiTools.botId'), value: bot.botId, secret: true },
    { label: t('aiTools.handle'), value: `@${bot.handle}` },
    { label: t('aiTools.owner'), value: ownerLabel(bot.owner) },
    { label: t('aiTools.description'), value: bot.description },
    { label: t('aiTools.profilePicture'), value: bot.avatarUrl },
    {
      label: t('aiTools.codingAgent'),
      value: bot.hasAgent ? t('aiTools.yes') : t('aiTools.no'),
    },
  ];
}

type ListedBot = NamedTool<'ListBots', 'response'>['data']['bots'][number];

function BotList(props: { bots: ListedBot[] }) {
  return (
    <Tool.List>
      <div class="max-h-60 overflow-y-auto overscroll-contain">
        <For each={props.bots}>
          {(bot) => (
            <Tool.ListItem icon={<Robot class="size-4" />}>
              <div class="flex min-w-0 items-center justify-between gap-3">
                <div class="min-w-0">
                  <div class="truncate text-ink">{bot.name}</div>
                  <div class="truncate text-xxs text-ink-extra-muted">
                    @{bot.handle}
                  </div>
                </div>
                <span class="max-w-44 shrink-0 truncate text-ink-extra-muted">
                  {bot.owner.type === 'team'
                    ? t('aiTools.teamBot')
                    : t('aiTools.userBot')}
                </span>
              </div>
            </Tool.ListItem>
          )}
        </For>
      </div>
    </Tool.List>
  );
}

const listBotsHandler = createToolRenderer({
  name: 'ListBots',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const bots = () => ctx.response?.data.bots ?? [];
    const status = () => {
      if (!ctx.response) return undefined;
      return t('aiToolCounts.bots', { count: bots().length });
    };

    return (
      <BaseTool
        icon={List}
        renderContext={ctx.renderContext}
        type="call"
        response={
          expanded() && bots().length > 0 ? (
            <BotList bots={bots()} />
          ) : undefined
        }
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>{t('aiTools.listBots')}</span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={bots().length > 0}
            status={status()}
          />
        </div>
      </BaseTool>
    );
  },
});

const createBotHandler = createToolRenderer({
  name: 'CreateBot',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const bot = () => ctx.response?.data.bot;
    const setup = () => ctx.response?.data.channelSetup;

    return (
      <BaseTool
        icon={Robot}
        renderContext={ctx.renderContext}
        type="call"
        response={
          expanded() && bot() ? (
            <div class="flex flex-col gap-2">
              <DetailPanel
                details={botDetails(bot()!)}
                summary={ctx.response?.data.summary}
              />
              <Show when={setup()}>
                {(channelSetup) => (
                  <div class="flex flex-col gap-2">
                    <DetailPanel
                      details={[
                        {
                          label: t('aiTools.webhook'),
                          value: channelSetup().webhook.webhookUrl,
                          secret: true,
                        },
                        {
                          label: t('aiTools.channelId'),
                          value: channelSetup().channelId,
                        },
                        {
                          label: t('aiTools.tokenHeader'),
                          value: channelSetup().credentialHeader,
                        },
                      ]}
                    />
                    <MintCredential
                      botId={bot()!.botId}
                      label={channelSetup().credentialLabel}
                      expiresAt={channelSetup().credentialExpiresAt}
                    />
                  </div>
                )}
              </Show>
            </div>
          ) : undefined
        }
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span class="min-w-0 truncate">
            {ctx.response ? t('aiTools.createdBot') : t('aiTools.createBot')}{' '}
            <span class="text-ink">@{ctx.tool.data.handle}</span>
          </span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={!!bot()}
            status={
              ctx.response
                ? setup()
                  ? t('aiTools.createdMintToken')
                  : t('aiTools.created')
                : undefined
            }
          />
        </div>
      </BaseTool>
    );
  },
});

const issueBotCredentialHandler = createToolRenderer({
  name: 'IssueBotCredential',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const credential = () => ctx.response?.data;

    return (
      <BaseTool
        icon={Key}
        renderContext={ctx.renderContext}
        type="call"
        response={
          expanded() && credential() ? (
            <div class="flex flex-col gap-2">
              <DetailPanel
                summary={credential()!.summary}
                details={[
                  { label: t('aiTools.botId'), value: credential()!.botId },
                  { label: t('aiTools.label'), value: credential()!.label },
                  {
                    label: t('aiTools.expires'),
                    value: credential()!.expiresAt,
                  },
                ]}
              />
              <MintCredential
                botId={credential()!.botId}
                label={credential()!.label}
                expiresAt={credential()!.expiresAt}
              />
            </div>
          ) : undefined
        }
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span class="min-w-0 truncate">
            {ctx.response
              ? t('aiToolSentences.issuedCredential')
              : t('aiToolSentences.issueCredential')}
            <Show when={ctx.tool.data.label}>
              {(label) => <> · {label()}</>}
            </Show>
          </span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={!!credential()}
            status={ctx.response ? t('aiTools.mintToken') : undefined}
          />
        </div>
      </BaseTool>
    );
  },
});

const getBotWebhooksHandler = createToolRenderer({
  name: 'GetBotWebhooks',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const response = () => ctx.response?.data;
    const webhooks = () => response()?.webhooks ?? [];

    return (
      <BaseTool
        icon={Link}
        renderContext={ctx.renderContext}
        type="call"
        response={
          expanded() && response() ? (
            <div class="flex flex-col gap-2">
              <For each={webhooks()}>
                {(webhook) => (
                  <DetailPanel
                    details={[
                      {
                        label: webhook.channelName || t('aiTools.channel'),
                        value: webhook.webhookUrl,
                        secret: true,
                      },
                      {
                        label: t('aiTools.channelId'),
                        value: webhook.channelId,
                      },
                    ]}
                  />
                )}
              </For>
              <Show when={webhooks().length === 0}>
                <DetailPanel details={[]} summary={response()!.summary} />
              </Show>
              <DetailPanel
                details={[
                  {
                    label: t('aiTools.tokenHeader'),
                    value: response()!.credentialHeader,
                    secret: true,
                  },
                  {
                    label: t('aiTools.scopeHeader'),
                    value: response()!.credentialScopeHeader,
                  },
                  {
                    label: t('aiTools.scopeValue'),
                    value: response()!.credentialScope,
                  },
                ]}
              />
            </div>
          ) : undefined
        }
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>{t('aiTools.getWebhooks')}</span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={!!response()}
            status={
              response()
                ? t('aiToolCounts.webhooks', { count: webhooks().length })
                : undefined
            }
          />
        </div>
      </BaseTool>
    );
  },
});

const manageBotChannelAccessHandler = createToolRenderer({
  name: 'ManageBotChannelAccess',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const response = () => ctx.response?.data;
    const granting = () => ctx.tool.data.action === 'grant';

    return (
      <BaseTool
        icon={PlugsConnected}
        renderContext={ctx.renderContext}
        type="call"
        response={
          expanded() && response() ? (
            <DetailPanel
              summary={response()!.summary}
              details={[
                { label: t('aiTools.botId'), value: response()!.botId },
                { label: t('aiTools.channelId'), value: response()!.channelId },
              ]}
            />
          ) : undefined
        }
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>
            {granting() ? t('aiTools.grantBot') : t('aiTools.revokeBot')}
          </span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={!!response()}
            status={
              ctx.response
                ? granting()
                  ? t('aiTools.granted')
                  : t('aiTools.revoked')
                : undefined
            }
          />
        </div>
      </BaseTool>
    );
  },
});

const configureBotHandler = createToolRenderer({
  name: 'ConfigureBot',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const response = () => ctx.response?.data;

    return (
      <BaseTool
        icon={SlidersHorizontal}
        renderContext={ctx.renderContext}
        type="call"
        response={
          expanded() && response() ? (
            <DetailPanel
              details={botDetails(response()!.bot)}
              summary={response()!.summary}
            />
          ) : undefined
        }
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>
            {ctx.response
              ? t('aiTools.configuredBot')
              : t('aiTools.configureBot')}
          </span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={!!response()}
            status={
              ctx.response ? `@${ctx.response.data.bot.handle}` : undefined
            }
          />
        </div>
      </BaseTool>
    );
  },
});

const deleteBotHandler = createToolRenderer({
  name: 'DeleteBot',
  render: (ctx) => {
    const [expanded, setExpanded] = createSignal(false);
    const response = () => ctx.response?.data;

    return (
      <BaseTool
        icon={Trash}
        renderContext={ctx.renderContext}
        type="call"
        response={
          expanded() && response() ? (
            <DetailPanel
              details={[
                { label: t('aiTools.botId'), value: response()!.botId },
              ]}
              summary={response()!.summary}
            />
          ) : undefined
        }
      >
        <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span>
            {ctx.response ? t('aiTools.deletedBot') : t('aiTools.deleteBot')}
          </span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={!!response()}
            status={ctx.response ? t('aiTools.deleted') : undefined}
          />
        </div>
      </BaseTool>
    );
  },
});

export {
  configureBotHandler,
  createBotHandler,
  deleteBotHandler,
  getBotWebhooksHandler,
  issueBotCredentialHandler,
  listBotsHandler,
  manageBotChannelAccessHandler,
};
