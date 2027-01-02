import { t } from '@app/lib/i18n';
import type { DatabaseRowMutation } from './table';
import {
  type DatabaseWriteFailure,
  databaseWriteMessage,
} from './write-failure';

/** A saved record outside the currently loaded rows. */
export type HiddenSavedRecord = {
  rowId: string;
  created: boolean;
  /** The record was created, but the view has no column to type its first value in. */
  noEditableColumns?: boolean;
  /** More pages remain, so absence does not prove a filter exclusion. */
  unloaded?: boolean;
};

/** The notice for a change that did not save; `uncertain` when a new row may be saved already. */
export function saveFailureNotice(
  failure: DatabaseWriteFailure,
  label: string
): { uncertain: boolean; title: string; message: string; actionLabel: string } {
  if (failure.kind === 'outcome-unknown')
    return {
      uncertain: true,
      title: t('databaseMessages.maybeSavedTitle'),
      message: t('databaseMessages.checkThenDiscard'),
      actionLabel: t('databaseGrid.refresh'),
    };
  return {
    uncertain: false,
    title: t('databaseMessages.couldNotSave', { label }),
    message: databaseWriteMessage(failure),
    actionLabel: t('databaseGrid.retry'),
  };
}

/** The notice for a new record whose first values did not save. */
export function draftFailureNotice(
  uncertain: boolean,
  error: string | undefined
): { message: string; actionLabel: string } {
  return uncertain
    ? {
        message: t('databaseMessages.maybeSavedDiscard'),
        actionLabel: t('databaseGrid.refresh'),
      }
    : { message: error ?? '', actionLabel: t('databaseGrid.retry') };
}

/**
 * The notice for a saved record the view no longer shows. Without a
 * `message`, the record is outside the view's filters, and the notice names it.
 */
export function hiddenRecordNotice(saved: HiddenSavedRecord | undefined): {
  title: string;
  message?: string;
} {
  const title = hiddenRecordTitle(saved);
  if (saved?.noEditableColumns)
    return {
      title,
      message: t('databaseMessages.noEditableColumns'),
    };
  if (saved?.unloaded)
    return { title, message: t('databaseMessages.openToEdit') };
  return { title };
}

function hiddenRecordTitle(saved: HiddenSavedRecord | undefined) {
  if (saved?.created)
    return saved.noEditableColumns || saved.unloaded
      ? t('databaseMessages.recordCreated')
      : t('databaseMessages.createdOutside');
  return saved?.unloaded
    ? t('databaseMessages.recordSaved')
    : t('databaseMessages.savedOutside');
}

/** A failed change to this record, not to another row the record panel does not show. */
export function recordSaveError(
  failed: { mutation: DatabaseRowMutation; label: string } | undefined,
  rowId: string
): string | undefined {
  return failed?.mutation.kind === 'cell' && failed.mutation.rowId === rowId
    ? t('databaseMessages.changeNotSaved', { label: failed.label })
    : undefined;
}

/** Why the record panel shows a record the filtered view does not. */
export function outsideViewReason(canEdit: boolean): string {
  return canEdit
    ? t('databaseMessages.outsideKeepEditing')
    : t('databaseMessages.outsideView');
}
