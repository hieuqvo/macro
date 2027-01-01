import { t } from '@app/lib/i18n';
import { formatDate } from '@core/util/date';
import { Button } from '@ui';
import { Match, Switch } from 'solid-js';
import type { RequestToJoinView } from '../core/access-request';

/** Ask to join a channel, or follow up on an earlier request. */
export function RequestToJoinPanel(props: {
  view: RequestToJoinView;
  busy: boolean;
  onAsk: () => void;
  onWithdraw: () => void;
}) {
  return (
    <div class="mt-6 flex flex-col items-center gap-3 text-sm text-ink-muted">
      <Switch>
        <Match when={props.view.kind === 'ask'}>
          <p>{t('channel.askMembers')}</p>
          <Button
            variant="primary"
            size="sm"
            disabled={props.busy}
            onClick={props.onAsk}
          >
            {t('channel.askToJoin')}
          </Button>
        </Match>
        <Match when={props.view.kind === 'pending'}>
          <p>{t('channel.requestSent')}</p>
          <Button
            variant="ghost"
            size="sm"
            disabled={props.busy}
            onClick={props.onWithdraw}
          >
            {t('channel.withdrawRequest')}
          </Button>
        </Match>
        <Match when={props.view.kind === 'denied' ? props.view : undefined}>
          {(view) => (
            <p>
              {t('channel.requestDenied', {
                date: formatDate(view().retryAfter, { showTime: true }),
              })}
            </p>
          )}
        </Match>
        <Match when={props.view.kind === 'wait' ? props.view : undefined}>
          {(view) => (
            <>
              <p>
                {t('channel.askAgainAfter', {
                  date: formatDate(view().retryAfter, { showTime: true }),
                })}
              </p>
              <Button variant="primary" size="sm" disabled>
                {t('channel.askToJoin')}
              </Button>
            </>
          )}
        </Match>
      </Switch>
    </div>
  );
}
