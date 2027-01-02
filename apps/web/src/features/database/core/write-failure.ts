import { t } from '@app/lib/i18n';
import type {
  DatabaseOpsError,
  DatabaseSchemaErrorCode,
} from '@service-storage/databases';
import type { GraphqlEntityMutationErrorCode } from '@service-storage/graphql/generated/graphql';
import { match } from 'ts-pattern';
import type { DatabaseSqlFailure } from '../../../lib/core/database-sql/driver';
import type { ResultError } from '../../../lib/core/util/result';

/** A grid value the column it is written to cannot take. */
export type DatabaseCellFailure =
  | { kind: 'read-only-column' }
  | { kind: 'not-a-number' }
  /** Not `start/end` or one date, or a range that ends before it starts. */
  | { kind: 'not-a-date-range' }
  /** A relation's cells are rows, edited as a relation. */
  | { kind: 'relation-as-entity' }
  /** A multi-valued cell that is not the grid's JSON array of values. */
  | { kind: 'malformed-list' }
  /** An entity column that names no kind of entity, so a bare id cannot be written to it. */
  | { kind: 'untyped-entity' }
  /** The cell holds an option its column's catalog lacks. */
  | { kind: 'unavailable-option' };

/** Why a grid write did not land, or may not have. */
export type DatabaseWriteFailure =
  | DatabaseCellFailure
  /** A new column's first value needs a fresh read of the table. */
  | { kind: 'needs-refresh' }
  /** A mention was picked for a column of another type. */
  | { kind: 'type-mismatch' }
  /** Settling a new column's type from its first value was refused. */
  | { kind: 'type-refused'; errors: ResultError<DatabaseSchemaErrorCode>[] }
  /** The service refused the write, or never answered it. */
  | { kind: 'ops'; error: DatabaseOpsError }
  /** A new row may have been saved before its answer was lost. */
  | { kind: 'outcome-unknown' }
  /** The table is no longer in its database. */
  | { kind: 'table-unavailable' }
  /** The table's schema could not be read again. */
  | { kind: 'schema-unreachable' }
  /** The service answered the write with something other than rows. */
  | { kind: 'unexpected-result' };

/** Why an option or view op did not land. */
export type DatabaseOpFailure =
  | { kind: 'ops'; error: DatabaseOpsError }
  | { kind: 'unexpected-result' }
  /** A number option relabelled with something that is not a number. */
  | { kind: 'not-a-number' }
  /** A colour the palette has no swatch for. */
  | { kind: 'unknown-color' };

/** What an option, view or card change that did not land says, for `subject` ("this option"). */
export function databaseOpMessage(
  failure: DatabaseOpFailure,
  subject: string
): string {
  return match(failure)
    .returnType<string>()
    .with({ kind: 'ops' }, ({ error }) =>
      match(error.code)
        .with('INVALID_OP', () => error.refusal?.message ?? error.message)
        .with('FORBIDDEN', () =>
          t('databaseMessages.cannotChange', { subject })
        )
        .with('CONTENDED', () =>
          t('databaseMessages.subjectBusy', { subject: capitalized(subject) })
        )
        .with('NOT_FOUND', 'GONE', () =>
          t('databaseMessages.subjectGone', { subject: capitalized(subject) })
        )
        .with('NETWORK_ERROR', () => t('databaseMessages.changeNotSent'))
        .otherwise(() => t('databaseMessages.changeFailed', { subject }))
    )
    .with({ kind: 'unexpected-result' }, () =>
      t('databaseMessages.unexpectedChange')
    )
    .with({ kind: 'not-a-number' }, () =>
      t('databaseMessages.needsNumber', { subject: capitalized(subject) })
    )
    .with({ kind: 'unknown-color' }, () =>
      t('databaseMessages.badColor', { subject: capitalized(subject) })
    )
    .exhaustive();
}

function capitalized(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

/**
 * Reports view-op failures through one toast slot, replacing an open view
 * failure toast in place so consecutive failures (such as a busy sort followed
 * by a busy delete) never show duplicate notices.
 */
export function createViewFailureNotifier(
  show: (message: string, options?: { replace?: number }) => number | undefined
) {
  let activeToastId: number | undefined;
  return (failure: DatabaseOpFailure, subject = 'this view') => {
    activeToastId = show(databaseOpMessage(failure, subject), {
      replace: activeToastId,
    });
  };
}

/** Why the table's rows could not be read again. */
export type DatabaseReadFailure =
  | DatabaseSqlFailure
  | { kind: 'table-unavailable' };

/** What the grid says about a write that did not land. */
export function databaseWriteMessage(failure: DatabaseWriteFailure): string {
  return match(failure)
    .returnType<string>()
    .with({ kind: 'read-only-column' }, () => t('databaseMessages.readOnly'))
    .with({ kind: 'not-a-number' }, () => t('databaseMessages.expectsNumber'))
    .with({ kind: 'not-a-date-range' }, () =>
      t('databaseMessages.expectsRange')
    )
    .with({ kind: 'relation-as-entity' }, () =>
      t('databaseMessages.isRelation')
    )
    .with({ kind: 'malformed-list' }, () => t('databaseMessages.unreadable'))
    .with({ kind: 'untyped-entity' }, () => t('databaseMessages.unknownLink'))
    .with({ kind: 'unavailable-option' }, () =>
      t('databaseMessages.optionGone')
    )
    .with({ kind: 'needs-refresh' }, () => t('databaseMessages.refreshFirst'))
    .with({ kind: 'type-mismatch' }, () => t('databaseMessages.typeMismatch'))
    .with({ kind: 'type-refused' }, ({ errors }) =>
      match(errors[0])
        .with({ code: 'INVALID_SCHEMA' }, ({ message }) => message)
        .otherwise(() => t('databaseMessages.typeRefused'))
    )
    .with({ kind: 'ops' }, ({ error }) =>
      match(error.code)
        .with('INVALID_OP', () => error.message)
        .with('FORBIDDEN', () => t('databaseMessages.cannotEditTable'))
        .with('CONTENDED', () => t('databaseMessages.tableBusy'))
        .with('CONFLICT', () => t('databaseMessages.tableChanged'))
        .with('NOT_FOUND', 'GONE', () => t('databaseMessages.tableGone'))
        .with('NETWORK_ERROR', () => t('databaseMessages.changeNotSent'))
        .otherwise(() => t('databaseMessages.couldNotApply'))
    )
    .with({ kind: 'outcome-unknown' }, () => t('databaseMessages.maybeSaved'))
    .with({ kind: 'table-unavailable' }, () => t('databaseMessages.tableGone'))
    .with({ kind: 'schema-unreachable' }, () =>
      t('databaseMessages.schemaFailed')
    )
    .with({ kind: 'unexpected-result' }, () =>
      t('databaseMessages.unexpectedEdit')
    )
    .exhaustive();
}

/** What the grid says about rows it could not read. */
export function databaseReadMessage(failure: DatabaseReadFailure): string {
  return match(failure)
    .returnType<string>()
    .with({ kind: 'engine' }, { kind: 'crash' }, ({ message }) => message)
    .with({ kind: 'fetch' }, () => t('databaseMessages.rowsFailed'))
    .with({ kind: 'rejected' }, ({ message }) => message)
    .with({ kind: 'scope-changed' }, () => t('databaseMessages.accessChanged'))
    .with({ kind: 'read-only' }, { kind: 'cancelled' }, () =>
      t('databaseMessages.tryRefreshing')
    )
    .with({ kind: 'table-unavailable' }, () => t('databaseMessages.tableGone'))
    .exhaustive();
}

/** Why renaming or deleting a database did not land. */
export type DatabaseEntityFailure =
  | { kind: 'empty-name' }
  /** The service refused, in its own words. */
  | {
      kind: 'refused';
      errorCode: GraphqlEntityMutationErrorCode;
      message: string;
    }
  | { kind: 'unreachable' };

export function databaseEntityMessage(
  failure: DatabaseEntityFailure,
  action: 'rename' | 'delete'
): string {
  return match(failure)
    .returnType<string>()
    .with({ kind: 'empty-name' }, () => t('databaseMessages.nameDatabase'))
    .with({ kind: 'refused', errorCode: 'FORBIDDEN' }, () =>
      action === 'rename'
        ? t('databaseMessages.cannotRenameDatabase')
        : t('databaseMessages.cannotDeleteDatabase')
    )
    .with({ kind: 'refused', errorCode: 'NOT_FOUND' }, () =>
      t('databaseMessages.databaseGone')
    )
    .with({ kind: 'refused' }, ({ message }) => message)
    .with({ kind: 'unreachable' }, () =>
      match(action)
        .with('rename', () => t('databaseMessages.renameDatabaseFailed'))
        .with('delete', () => t('databaseMessages.deleteDatabaseFailed'))
        .exhaustive()
    )
    .exhaustive();
}
