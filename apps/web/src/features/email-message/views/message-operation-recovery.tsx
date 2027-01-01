import { t } from '@app/lib/i18n';
import { fireAndForget } from '@core/util/fireAndForget';
import { Button } from '@ui';
import { createSignal, For, Show } from 'solid-js';
import { match } from 'ts-pattern';
import type { MessageOperationSource } from '../context/message-operation-source';
import {
  type MessageOperation,
  type MessageResolutionAction,
  operationActions,
  operationDescription,
} from '../core/message-operation';

const actionLabel = (action: MessageResolutionAction): string =>
  match(action)
    .with('keep_local', () => t('emailReading.recoverKeepLocal'))
    .with('use_provider', () => t('emailReading.recoverUseProvider'))
    .with('recheck', () => t('emailReading.recoverRecheck'))
    .with('retry_send', () => t('emailReading.recoverRetrySend'))
    .with('keep_original', () => t('emailReading.recoverKeepOriginal'))
    .exhaustive();

export function MessageOperationRecovery(props: {
  source: MessageOperationSource;
  recipientEmails?: readonly string[];
  onReloadDraft?: () => void;
}) {
  const [pending, setPending] = createSignal(false);
  const [error, setError] = createSignal<string>();
  const [decision, setDecision] = createSignal<{
    action: MessageResolutionAction;
    operation: MessageOperation;
  }>();
  const [accepted, setAccepted] = createSignal(false);
  const execute = async (
    action: MessageResolutionAction,
    operation: MessageOperation
  ) => {
    if (pending()) return;
    setPending(true);
    setError(undefined);
    try {
      await props.source.resolve(operation, action, accepted());
      setDecision(undefined);
      setAccepted(false);
    } catch {
      setError(t('emailReading.recoverFailed'));
    } finally {
      setPending(false);
    }
  };
  const reloadReady = (operation: MessageOperation) =>
    !!props.source.needsReload?.() && operation.state === 'SYNCHRONIZED';
  const visibleOperation = () => {
    const operation = props.source.operation();
    if (!operation) return undefined;
    const visible =
      !!operationDescription(operation, props.recipientEmails) ||
      reloadReady(operation) ||
      !!decision() ||
      !!error();
    return visible ? operation : undefined;
  };
  return (
    <Show when={visibleOperation()}>
      {(operation) => (
        <div
          class="border-b border-edge-muted p-3 text-sm"
          role="status"
          aria-live="polite"
        >
          <Show when={operationDescription(operation(), props.recipientEmails)}>
            {(description) => (
              <p
                classList={{
                  'text-failure': operation().issue === 'SEND_REJECTED',
                }}
              >
                {description()}
              </p>
            )}
          </Show>
          <Show when={reloadReady(operation())}>
            <p>{t('emailReading.recoverReady')}</p>
            <Show when={props.onReloadDraft}>
              <Button
                size="sm"
                variant="secondary"
                onClick={props.onReloadDraft}
              >
                {t('emailReading.recoverReload')}
              </Button>
            </Show>
          </Show>
          <Show when={error()}>
            {(message) => (
              <p class="text-failure" role="alert">
                {message()}
              </p>
            )}
          </Show>
          <Show
            when={!decision()}
            fallback={
              <div class="mt-2 flex flex-col gap-2">
                <p>
                  {decision()?.action === 'keep_original'
                    ? t('emailReading.recoverAskKeepOriginal')
                    : decision()?.action === 'retry_send'
                      ? t('emailReading.recoverAskRetry')
                      : decision()?.action === 'use_provider'
                        ? t('emailReading.recoverAskUseProvider')
                        : t('emailReading.recoverAskKeepLocal')}
                </p>
                <Show
                  when={
                    decision()?.action === 'retry_send' ||
                    decision()?.action === 'keep_original'
                  }
                >
                  <label class="flex gap-2 items-center">
                    <input
                      type="checkbox"
                      checked={accepted()}
                      onChange={(event) =>
                        setAccepted(event.currentTarget.checked)
                      }
                    />
                    {decision()?.action === 'keep_original'
                      ? t('emailReading.recoverAcceptOriginal')
                      : t('emailReading.recoverAcceptRetry')}
                  </label>
                </Show>
                <div class="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={
                      pending() ||
                      ((decision()?.action === 'retry_send' ||
                        decision()?.action === 'keep_original') &&
                        !accepted())
                    }
                    onClick={() =>
                      fireAndForget(
                        execute(decision()!.action, decision()!.operation),
                        'message-operation-recovery'
                      )
                    }
                  >
                    {t('emailReading.recoverConfirm')}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={pending()}
                    onClick={() => {
                      setDecision(undefined);
                      setAccepted(false);
                    }}
                  >
                    {t('common.cancel')}
                  </Button>
                </div>
              </div>
            }
          >
            <div class="mt-2 flex flex-wrap gap-2">
              <For each={operationActions(operation())}>
                {(action) => (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={pending()}
                    onClick={() => {
                      if (
                        action === 'recheck' ||
                        (action === 'retry_send' &&
                          operation().issue === 'SEND_REJECTED')
                      )
                        fireAndForget(
                          execute(action, operation()),
                          'message-operation-recovery'
                        );
                      else setDecision({ action, operation: operation() });
                    }}
                  >
                    {pending()
                      ? t('emailReading.recoverWorking')
                      : actionLabel(action)}
                  </Button>
                )}
              </For>
            </div>
          </Show>
        </div>
      )}
    </Show>
  );
}
