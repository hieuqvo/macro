import { t } from '@app/lib/i18n';
import { toast } from '@core/component/Toast/Toast';

/**
 * Where a plain add started: its provider and the inboxes already connected.
 * The provider's account chooser can hand back one of those accounts (for
 * example a Google Workspace user signed in under a secondary domain); init
 * then succeeds with the existing inbox and adds nothing, so only this
 * snapshot tells that apart from a new connection.
 */
export type InboxAddition = {
  provider: 'GMAIL' | 'OUTLOOK';
  connectedInboxes: { id: string; emailAddress: string }[];
};

function chooseAnotherAccountHint(provider?: InboxAddition['provider']) {
  if (provider === 'GMAIL')
    return t('sharedParts.addAnotherInboxChooseDifferent');
  if (provider === 'OUTLOOK') return t('sharedParts.addAnotherInboxSignWith');
  return t('sharedParts.addAnotherInboxChooseDifferent2');
}

export function announceAlreadyConnected(
  provider?: InboxAddition['provider'],
  emailAddress?: string
) {
  toast.alert(
    emailAddress
      ? t('sharedParts.emailIsAlreadyConnected', { email: emailAddress })
      : t('sharedParts.accountAlreadyConnected'),
    { subtext: chooseAnotherAccountHint(provider) }
  );
}

/** Announces a successful init and returns its analytics outcome. */
export function announceLinkedInbox(
  linkId: string,
  addition: InboxAddition | undefined
): 'connected' | 'already_connected' {
  const existing = addition?.connectedInboxes.find(
    (inbox) => inbox.id === linkId
  );
  if (addition && existing) {
    announceAlreadyConnected(addition.provider, existing.emailAddress);
    return 'already_connected';
  }
  toast.success(t('sharedParts.accountConnected'));
  return 'connected';
}

export function announceConsentCancelled() {
  toast.alert(t('sharedParts.accountNotConnected'), {
    subtext: t('sharedParts.signWasCancelledBeforeAccess'),
  });
}

/**
 * Shown when the Microsoft mailbox signed in at consent is not the one an
 * inbox at that address syncs.
 */
export const inboxIdentityConflictMessage = () =>
  t('sharedParts.addressConnectedThroughDifferentMicrosoft');

/** Shown when the inbox changed while it was being connected. */
export const inboxChangedMessage = () =>
  t('sharedParts.somethingChangedTryAgain');
