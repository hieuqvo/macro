import { analytics } from '@app/lib/analytics';
import { t } from '@app/lib/i18n';
import { toast } from '@core/component/Toast/Toast';

import { storageServiceClient } from '@service-storage/client';

export const copyBranchNameToClipboard = async (
  documentId: string,
  options: { silent?: boolean } = {}
) => {
  const result = await storageServiceClient.getDocumentBranchName({
    documentId,
  });
  if (!result.isOk()) {
    toast.failure(t('leftovers.failedCopyBranchName'));
    return false;
  }
  try {
    await navigator.clipboard.writeText(result.value.branchName);
    analytics.track('task_copy_branch_name');
    if (!options.silent)
      toast.success(t('leftovers.branchNameCopiedClipboard'));
    return true;
  } catch {
    toast.failure(t('leftovers.couldNotCopyBranchName'));
    return false;
  }
};
