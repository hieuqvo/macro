import { t } from '@app/lib/i18n';
import { match } from 'ts-pattern';
import { type CannotAdd, cannotAddMessage } from './chat';

/** Why adding a group did not happen, in the page's vocabulary. */
export type AddRefusal =
  | { reason: 'not-allowed' }
  | { reason: 'gone' }
  | { reason: 'already-added' }
  | { reason: 'disconnected' }
  | { reason: 'rate-limited' }
  /** DSS's reason this chat can't be in Macro. */
  | { reason: 'cannot-add'; why: CannotAdd }
  | { reason: 'unavailable' }
  /** DSS is behind on this account's WhatsApp work. */
  | { reason: 'busy' }
  /** DSS failed in a way retrying may not fix. */
  | { reason: 'server-error' }
  /** DSS rejected the request; its wording says why. */
  | { reason: 'rejected'; detail: string }
  | { reason: 'signed-out' }
  | { reason: 'unreachable' };

export type AddFailure = { kind: 'add-failed' } & AddRefusal;

/** Specific words for each refusal; never a catch-all. */
export function addFailureMessage(failure: AddRefusal): string {
  return match(failure)
    .with({ reason: 'not-allowed' }, () => t('whatsappLink.notAllowed'))
    .with({ reason: 'gone' }, () => t('whatsappLink.gone'))
    .with({ reason: 'already-added' }, () => t('whatsappLink.already'))
    .with({ reason: 'disconnected' }, () => t('whatsappLink.reconnectFirst'))
    .with({ reason: 'rate-limited' }, () => t('whatsappLink.tooMany'))
    .with({ reason: 'cannot-add' }, ({ why }) => `${cannotAddMessage(why)}.`)
    .with({ reason: 'busy' }, () => t('whatsappLink.busy'))
    .with({ reason: 'server-error' }, () => t('whatsappLink.serverError'))
    .with({ reason: 'unavailable' }, () => t('whatsappLink.unavailable'))
    .with({ reason: 'rejected' }, ({ detail }) =>
      t('whatsappLink.rejected', { detail })
    )
    .with({ reason: 'signed-out' }, () => t('whatsappLink.sessionExpired'))
    .with({ reason: 'unreachable' }, () => t('whatsappLink.unreachable'))
    .exhaustive();
}
