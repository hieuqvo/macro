import { RichMessage } from '@app/components/RichMessage';
import { t } from '@app/lib/i18n';
import { toast } from '@core/component/Toast/Toast';
import CaretDownIcon from '@icon/system/regular/caret-down.svg';
import CaretRightIcon from '@icon/system/regular/caret-right.svg';
import KeyIcon from '@icon/system/regular/key.svg';
import { useAddConnectorServerMutation } from '@queries/connectors';
import { Button, Dialog, Panel, SecretInput, type TabOption, Tabs } from '@ui';
import { createSignal, Show } from 'solid-js';
import {
  buildServerAuthInput,
  type ServerAuthMode,
  serverErrorMessage,
} from './server-auth';

const AUTH_OPTIONS: readonly TabOption<ServerAuthMode>[] = [
  { value: 'oauth', label: 'OAuth' },
  {
    value: 'apiKey',
    get label() {
      return t('settingsConnections.apiKey');
    },
  },
];

export function AddCustomMcpDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdded?: () => void;
}) {
  const [name, setName] = createSignal('');
  const [url, setUrl] = createSignal('');
  const [authMode, setAuthMode] = createSignal<ServerAuthMode>('oauth');
  const [apiKey, setApiKey] = createSignal('');
  const [headerName, setHeaderName] = createSignal('');
  const [showCustomHeader, setShowCustomHeader] = createSignal(false);
  const addMutation = useAddConnectorServerMutation();

  const reset = () => {
    setName('');
    setUrl('');
    setAuthMode('oauth');
    setApiKey('');
    setHeaderName('');
    setShowCustomHeader(false);
  };

  const close = () => {
    reset();
    props.onOpenChange(false);
  };

  const canSubmit = () =>
    !!name().trim() &&
    !!url().trim() &&
    (authMode() === 'oauth' || !!apiKey().trim()) &&
    !addMutation.isPending;

  const handleSubmit = () => {
    if (!canSubmit()) return;
    const n = name().trim();
    const u = url().trim();
    const auth = buildServerAuthInput(authMode(), apiKey(), headerName());

    addMutation.mutate(auth ? { name: n, url: u, auth } : { name: n, url: u }, {
      onSuccess: () => {
        close();
        props.onAdded?.();
      },
      onError: (error) => {
        toast.failure(
          serverErrorMessage(error, t('settingsIntegrations.addServerFailed'))
        );
      },
    });
  };

  return (
    <Dialog
      open={props.open}
      onOpenChange={(open) => {
        if (!open) close();
      }}
      position="center"
      visibleScrim
      class="w-100 max-w-[calc(100vw-2rem)]"
    >
      <Panel depth={2} class="rounded-xl">
        <Panel.Header class="p-6">
          <span class="text-ink text-sm font-semibold">
            {t('settingsConnections.addMcp')}
          </span>
        </Panel.Header>
        <Panel.Body class="p-6 flex flex-col gap-5">
          <div class="flex flex-col gap-4">
            <label class="flex flex-col gap-1.5">
              <span class="text-xs text-ink-muted">
                {t('settingsConnections.name')}
              </span>
              <input
                type="text"
                class="settings-input w-full"
                placeholder={t('settingsConnections.mcpPlaceholder')}
                value={name()}
                onInput={(e) => setName(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmit();
                  if (e.key === 'Escape') close();
                }}
              />
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="text-xs text-ink-muted">
                {t('settingsConnections.url')}
              </span>
              <input
                type="url"
                class="settings-input w-full"
                placeholder="https://example.com/mcp"
                value={url()}
                onInput={(e) => setUrl(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmit();
                  if (e.key === 'Escape') close();
                }}
              />
            </label>

            <div class="flex flex-col gap-1.5">
              <span class="text-xs text-ink-muted">
                {t('settingsConnections.authentication')}
              </span>
              <Tabs
                aria-label={t('settingsConnections.authentication')}
                fullWidth
                touch="segmented"
                size="sm"
                options={AUTH_OPTIONS}
                value={authMode()}
                onChange={(mode) => {
                  setAuthMode(mode);
                  if (mode === 'oauth') {
                    setApiKey('');
                    setHeaderName('');
                    setShowCustomHeader(false);
                  }
                }}
              />
            </div>

            <Show
              when={authMode() === 'apiKey'}
              fallback={
                <p class="text-xs text-ink-muted">
                  {t('settingsConnections.oauthHint')}
                </p>
              }
            >
              <div class="flex flex-col gap-3">
                <label class="flex flex-col gap-1.5">
                  <span class="text-xs text-ink-muted">
                    {t('settingsConnections.apiKey')}
                  </span>
                  <SecretInput
                    autocomplete="new-password"
                    icon={<KeyIcon class="size-3.5" />}
                    placeholder="sk_..."
                    value={apiKey()}
                    onValueChange={setApiKey}
                    onSubmit={handleSubmit}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') close();
                    }}
                  />
                  <span class="text-xs text-ink-muted">
                    <RichMessage
                      message={t('settingsConnections.sentAs', {
                        header: 'Authorization: Bearer',
                      })}
                      tags={{
                        code: (text) => <code class="font-mono">{text}</code>,
                      }}
                    />
                  </span>
                </label>

                <button
                  type="button"
                  class="self-start flex items-center gap-1 text-xs text-ink-muted hover:text-ink transition-colors"
                  aria-expanded={showCustomHeader()}
                  onClick={() => setShowCustomHeader((v) => !v)}
                >
                  <Show
                    when={showCustomHeader()}
                    fallback={<CaretRightIcon class="size-3 shrink-0" />}
                  >
                    <CaretDownIcon class="size-3 shrink-0" />
                  </Show>
                  {t('settingsConnections.customHeader')}
                </button>

                <Show when={showCustomHeader()}>
                  <label class="flex flex-col gap-1.5">
                    <span class="text-xs text-ink-muted">
                      {t('settingsConnections.headerName')}
                    </span>
                    <input
                      type="text"
                      class="settings-input w-full font-mono text-xs"
                      placeholder="X-API-Key"
                      spellcheck={false}
                      autocapitalize="off"
                      autocorrect="off"
                      value={headerName()}
                      onInput={(e) => setHeaderName(e.currentTarget.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSubmit();
                        if (e.key === 'Escape') close();
                      }}
                    />
                    <span class="text-xs text-ink-muted">
                      <RichMessage
                        message={t('settingsConnections.leaveBlank', {
                          header: 'Authorization: Bearer',
                        })}
                        tags={{
                          code: (text) => <code class="font-mono">{text}</code>,
                        }}
                      />
                    </span>
                  </label>
                </Show>
              </div>
            </Show>
          </div>

          <div class="flex justify-end gap-2 pt-1">
            <Button variant="ghost" size="sm" onClick={close}>
              {t('settingsConnections.cancel')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!canSubmit()}
              onClick={handleSubmit}
            >
              {addMutation.isPending
                ? t('settingsConnections.adding')
                : t('settingsConnections.add')}
            </Button>
          </div>
        </Panel.Body>
      </Panel>
    </Dialog>
  );
}
