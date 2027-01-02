import { t } from '@app/lib/i18n';
import { ArchiveError, type ArchiveErrorCode } from '../core/export';

/**
 * The archive reader runs in a worker, where messages aren't loaded, so its
 * errors are translated here by their code.
 */
const ARCHIVE_ERROR_TEXT = {
  invalid_zip: 'slackExport.errZip',
  unsupported_zip: 'slackExport.errUnsupported',
  unsafe_path: 'slackExport.errPath',
  duplicate_entry: 'slackExport.errDuplicate',
  missing_metadata: 'slackExport.errMissing',
  invalid_metadata: 'slackExport.errMetadata',
  ambiguous_folder: 'slackExport.errAmbiguous',
  unresolved_folder: 'slackExport.errFolder',
  invalid_json: 'slackExport.errJson',
  json_limit: 'slackExport.errJsonLimit',
  compressed_limit: 'slackExport.errCompressed',
  selected_limit: 'slackExport.errSelected',
  entry_limit: 'slackExport.errEntries',
  invalid_selection: 'slackExport.errSelection',
  cancelled: 'slackExport.errCancelled',
  invalid_state: 'slackExport.errState',
  invalid_message: 'slackExport.errMessage',
  record_limit: 'slackExport.errRecord',
  storage_quota: 'slackExport.errQuota',
  storage_unavailable: 'slackExport.errStorage',
} as const satisfies Record<ArchiveErrorCode, string>;

/** What went wrong, in the interface language when it's a known failure. */
export function importErrorText(error: unknown): string {
  if (error instanceof ArchiveError) return t(ARCHIVE_ERROR_TEXT[error.code]);
  return error instanceof Error ? error.message : t('slackExport.actionFailed');
}
