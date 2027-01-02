import { t } from '@app/lib/i18n';
import type { FormCollaboration } from '@service-storage/generated/schemas/formCollaboration';
import { match } from 'ts-pattern';

/** Turn publication problems into builder copy without exposing storage IDs. */
export function publicationMessage(
  result: FormCollaboration
): string | undefined {
  const problem = result.publicationError;
  if (!problem) return undefined;
  const questions = result.detail.sections.flatMap((section) =>
    section.kind === 'questions' ? section.questions : []
  );
  const columnName = (column: string) => {
    const title = questions.find(
      (question) => question.column === column
    )?.title;
    return title ? `“${title}”` : t('formMessages.thatQuestion');
  };
  return match(problem)
    .with({ kind: 'invalidDraft' }, () => t('formMessages.draftUnread'))
    .with({ kind: 'pending' }, () => t('formMessages.pending'))
    .with({ kind: 'fileUploadNeedsSignIn' }, () =>
      t('formMessages.filesNeedSignIn')
    )
    .with({ kind: 'widgetMismatch' }, ({ question }) => {
      const title = questions.find((item) => item.id === question)?.title;
      return t('formMessages.changedType', {
        question: title ? `“${title}”` : t('formMessages.aQuestion'),
      });
    })
    .with({ kind: 'layout' }, ({ problem }) =>
      match(problem)
        .with({ kind: 'bookingMustBeLast' }, () => t('formMessages.oneBooking'))
        .with({ kind: 'unknownColumn' }, ({ column }) =>
          t('formMessages.wasDeleted', { question: columnName(column) })
        )
        .with({ kind: 'managedColumn' }, ({ column }) =>
          t('formMessages.filledAuto', { question: columnName(column) })
        )
        .with({ kind: 'repeatedColumn' }, ({ column }) =>
          t('formMessages.repeated', { question: columnName(column) })
        )
        .with({ kind: 'repeatedId' }, () => t('formMessages.repeatedId'))
        .with({ kind: 'gateNamesLaterColumn' }, ({ column }) =>
          t('formMessages.beforeGate', { question: columnName(column) })
        )
        .with({ kind: 'gateRule' }, () => t('formMessages.gateRule'))
        .with({ kind: 'conditionNamesLaterColumn' }, ({ column }) =>
          t('formMessages.beforeSection', { question: columnName(column) })
        )
        .with({ kind: 'conditionRule' }, () => t('formMessages.conditionRule'))
        .with({ kind: 'textTooLong' }, ({ max }) =>
          t('formMessages.shorten', { max: String(max) })
        )
        .exhaustive(() => t('formMessages.notPublished'))
    )
    .exhaustive(() => t('formMessages.notPublished'));
}
