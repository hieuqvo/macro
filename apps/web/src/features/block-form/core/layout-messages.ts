import { t } from '@app/lib/i18n';
import { match } from 'ts-pattern';
import type { LayoutRefusal } from './form-layout';
import type { FormLayout, FormSection } from './form-model';

/** Names the builder shows for sections and columns. */
export type LayoutNames = {
  section: (sectionId: string) => string;
  column: (columnId: string) => string;
};

/**
 * A section's number as its card shows it: question sections and gates
 * count separately, from 1. 0 when the layout has no such section.
 */
export function sectionPosition(layout: FormLayout, sectionId: string): number {
  const section = layout.sections.find((item) => item.id === sectionId);
  if (!section) return 0;
  return (
    layout.sections
      .filter((item) => item.kind === section.kind)
      .findIndex((item) => item.id === sectionId) + 1
  );
}

/** A section's name as the outline shows it: its title, or its place. */
export function sectionName(layout: FormLayout, sectionId: string): string {
  const section = layout.sections.find((item) => item.id === sectionId);
  if (!section) return t('formBuilder.thisSection');
  if (section.title.trim()) return section.title.trim();
  const position = sectionPosition(layout, sectionId);
  return match(section.kind)
    .with('questions', () =>
      t('formMessages.sectionNumber', { number: String(position) })
    )
    .with('gate', () =>
      t('formBuilder.gateNumber', { number: String(position) })
    )
    .with('booking', () => t('formBuilder.booking'))
    .exhaustive();
}

/** Where a questions section leads: the gates checked, then the next section or submit. */
export function routingLine(layout: FormLayout, sectionId: string): string {
  const index = layout.sections.findIndex((item) => item.id === sectionId);
  const later = layout.sections.slice(index + 1);
  const nextAt = later.findIndex((item) => item.kind === 'questions');
  const gates = (nextAt < 0 ? later : later.slice(0, nextAt)).filter(
    (item) => item.kind === 'gate'
  ).length;

  if (nextAt < 0) {
    const booking = later.some((item) => item.kind === 'booking');
    if (gates > 0)
      return t(
        booking ? 'formMessages.checkSubmitBook' : 'formMessages.checkSubmit',
        { count: gates }
      );
    return booking
      ? t('formMessages.submitBook')
      : t('formMessages.submitForm');
  }
  const next = later[nextAt];
  const number = String(sectionPosition(layout, next.id));
  const line =
    gates > 0
      ? t('formMessages.checkContinue', { count: gates, number })
      : t('formMessages.continueTo', { number });
  return next.showWhen
    ? t('formMessages.orSkip', {
        line,
        skip: skipLine(layout, later.slice(nextAt + 1)),
      })
    : line;
}

/** Where a respondent goes past a skipped section, when one step says it; else "skip ahead". */
function skipLine(layout: FormLayout, later: readonly FormSection[]): string {
  const nextAt = later.findIndex((item) => item.kind === 'questions');
  const between = nextAt < 0 ? later : later.slice(0, nextAt);
  if (between.some((item) => item.kind === 'gate'))
    return t('formMessages.skipAhead');
  if (nextAt < 0)
    return between.some((item) => item.kind === 'booking')
      ? t('formMessages.skipSubmitBook')
      : t('formMessages.skipSubmit');
  const next = later[nextAt];
  return next.showWhen
    ? t('formMessages.skipAhead')
    : t('formMessages.skipTo', {
        number: String(sectionPosition(layout, next.id)),
      });
}

/** Why a layout edit was refused, in the builder's words. */
export function layoutRefusalMessage(
  refusal: LayoutRefusal,
  names: LayoutNames
): string {
  return match(refusal)
    .with({ kind: 'gate-before-question' }, ({ gateSectionId, columnId }) =>
      t('formMessages.gateBefore', {
        section: names.section(gateSectionId),
        question: names.column(columnId),
      })
    )
    .with({ kind: 'condition-before-question' }, ({ sectionId, columnId }) =>
      t('formMessages.conditionBefore', {
        section: names.section(sectionId),
        question: names.column(columnId),
      })
    )
    .with({ kind: 'gate-section' }, () => t('formMessages.gateSection'))
    .with({ kind: 'booking-section' }, () => t('formMessages.bookingSection'))
    .with({ kind: 'booking-must-be-last' }, ({ sectionId }) =>
      t('formMessages.bookingLast', { section: names.section(sectionId) })
    )
    .with({ kind: 'column-on-form' }, ({ columnId }) =>
      t('formMessages.onForm', { question: names.column(columnId) })
    )
    .with({ kind: 'unknown-question' }, () => t('formMessages.unknownQuestion'))
    .with({ kind: 'unknown-section' }, () => t('formMessages.unknownSection'))
    .exhaustive();
}

/** Where a question lands, read aloud: "Section 2 (Details), position 1 of 3". */
export function placementDescription(
  layout: FormLayout,
  questionId: string,
  placement: { sectionId: string; index: number }
): string {
  const section = layout.sections.find(
    (item) => item.id === placement.sectionId && item.kind === 'questions'
  );
  if (!section) return '';
  const others = section.questions.filter(
    (question) => question.id !== questionId
  ).length;
  const title = section.title.trim();
  const place = {
    number: String(sectionPosition(layout, section.id)),
    index: String(placement.index + 1),
    total: String(others + 1),
  };
  return title
    ? t('formMessages.placementTitled', { ...place, title })
    : t('formMessages.placement', place);
}
