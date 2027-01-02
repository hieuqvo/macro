import type {
  AccountDeletionReason,
  AppEvents,
} from '@app/lib/analytics/app-events';
import { t } from '@app/lib/i18n';

export const ACCOUNT_DELETION_FEEDBACK_MAX_LENGTH = 500;

export const ACCOUNT_DELETION_REASON_OPTIONS: ReadonlyArray<{
  value: AccountDeletionReason;
  label: string;
}> = [
  {
    value: 'not_using_enough',
    get label() {
      return t('settingsAccount.reasonNotUsing');
    },
  },
  {
    value: 'missing_features',
    get label() {
      return t('settingsAccount.reasonMissing');
    },
  },
  {
    value: 'difficult_to_use',
    get label() {
      return t('settingsAccount.reasonDifficult');
    },
  },
  {
    value: 'bugs_or_performance',
    get label() {
      return t('settingsAccount.reasonBugs');
    },
  },
  {
    value: 'too_expensive',
    get label() {
      return t('settingsAccount.reasonExpensive');
    },
  },
  {
    value: 'prefer_another_product',
    get label() {
      return t('settingsAccount.reasonOther');
    },
  },
  {
    value: 'privacy_or_security_concerns',
    get label() {
      return t('settingsAccount.reasonPrivacy');
    },
  },
  {
    value: 'other',
    get label() {
      return t('settingsAccount.other');
    },
  },
];

export function buildAccountDeletionFeedbackPayload(
  reason: AccountDeletionReason | undefined,
  feedback: string
): AppEvents['account_deletion_feedback'] {
  const normalizedFeedback = feedback
    .trim()
    .slice(0, ACCOUNT_DELETION_FEEDBACK_MAX_LENGTH);

  return {
    reason: reason ?? 'not_provided',
    ...(normalizedFeedback ? { feedback: normalizedFeedback } : {}),
  };
}

export async function performAccountDeletion(dependencies: {
  captureFeedback: () => void;
  deleteUser: () => Promise<{ isErr: () => boolean }>;
  logout: () => Promise<void>;
}): Promise<boolean> {
  dependencies.captureFeedback();

  const result = await dependencies.deleteUser();
  if (result.isErr()) return false;

  await dependencies.logout();
  return true;
}
