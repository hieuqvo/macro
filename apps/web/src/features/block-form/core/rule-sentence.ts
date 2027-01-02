import { percentagePointsText } from '@app/features/database/core/column-inference';
import { formatLocale, t } from '@app/lib/i18n';
import { match } from 'ts-pattern';
import type { FormColumn, GateNode, GateRules, GateTest } from './form-model';

/** A date as rules read it: "Sep 1, 2026", in UTC like the stored value. */
export function ruleDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(formatLocale(), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function joinOptions(labels: string[], conjunction: 'or' | 'and') {
  if (labels.length <= 1) return labels[0] ?? '';
  return t(
    conjunction === 'or' ? 'formMessages.orList' : 'formMessages.andList',
    { list: labels.slice(0, -1).join(', '), last: labels.at(-1) ?? '' }
  );
}

function testPhrase(test: GateTest, column: FormColumn | undefined): string {
  const optionLabel = (id: string) =>
    column?.options.find((option) => option.id === id)?.label ??
    t('formMessages.removedOption');
  return match(test)
    .with({ kind: 'presence', operator: 'isEmpty' }, () =>
      t('formMessages.isEmpty')
    )
    .with({ kind: 'presence', operator: 'isNotEmpty' }, () =>
      t('formMessages.isAnswered')
    )
    .with({ kind: 'text' }, ({ operator, value }) => {
      const verb = match(operator)
        .with('is', () => 'formMessages.is' as const)
        .with('isNot', () => 'formMessages.isNot' as const)
        .with('contains', () => 'formMessages.contains' as const)
        .with('doesNotContain', () => 'formMessages.doesNotContain' as const)
        .with('startsWith', () => 'formMessages.startsWith' as const)
        .with('endsWith', () => 'formMessages.endsWith' as const)
        .exhaustive();
      return t(verb, { value: `“${value}”` });
    })
    .with({ kind: 'number' }, ({ operator, value }) => {
      const verb = match(operator)
        .with('is', () => 'formMessages.is' as const)
        .with('isNot', () => 'formMessages.isNot' as const)
        .with('greaterThan', () => 'formMessages.greaterThan' as const)
        .with('greaterThanOrEqual', () => 'formMessages.atLeast' as const)
        .with('lessThan', () => 'formMessages.lessThan' as const)
        .with('lessThanOrEqual', () => 'formMessages.atMost' as const)
        .exhaustive();
      return column?.percentage
        ? t(verb, { value: `${percentagePointsText(value)}%` })
        : t(verb, { value: String(value) });
    })
    .with({ kind: 'date' }, ({ operator, value }) => {
      const verb = match(operator)
        .with('before', () => 'formMessages.before' as const)
        .with('after', () => 'formMessages.after' as const)
        .with('onOrBefore', () => 'formMessages.onOrBefore' as const)
        .with('onOrAfter', () => 'formMessages.onOrAfter' as const)
        .exhaustive();
      return t(verb, { value: ruleDate(value) });
    })
    .with({ kind: 'dateRange' }, ({ operator, value }) => {
      const verb = match(operator)
        .with('contains', () => 'formMessages.includes' as const)
        .with('doesNotContain', () => 'formMessages.doesNotInclude' as const)
        .with('endsBefore', () => 'formMessages.endsBefore' as const)
        .with('endsOnOrAfter', () => 'formMessages.endsOnOrAfter' as const)
        .with('startsAfter', () => 'formMessages.startsAfter' as const)
        .with(
          'startsOnOrBefore',
          () => 'formMessages.startsOnOrBefore' as const
        )
        .exhaustive();
      return t(verb, { value: ruleDate(value) });
    })
    .with({ kind: 'checkbox' }, ({ checked }) =>
      checked ? t('formMessages.checked') : t('formMessages.unchecked')
    )
    .with({ kind: 'options' }, ({ operator, options }) => {
      const labels = options.map(optionLabel);
      return match(operator)
        .with('isAnyOf', () =>
          t('formMessages.is', { value: joinOptions(labels, 'or') })
        )
        .with('isNoneOf', () =>
          t('formMessages.isNot', { value: joinOptions(labels, 'or') })
        )
        .with('hasAny', () =>
          t('formMessages.includes', { value: joinOptions(labels, 'or') })
        )
        .with('hasAll', () =>
          t('formMessages.includes', { value: joinOptions(labels, 'and') })
        )
        .with('hasNone', () =>
          t('formMessages.includesNone', { value: joinOptions(labels, 'or') })
        )
        .exhaustive();
    })
    .with({ kind: 'entities' }, ({ operator, entities }) => {
      const count = entities.length;
      return match(operator)
        .with('isAnyOf', 'hasAny', () =>
          t('formMessages.oneOfItems', { count })
        )
        .with('isNoneOf', 'hasNone', () =>
          t('formMessages.noneOfItems', { count })
        )
        .with('hasAll', () => t('formMessages.allOfItems', { count }))
        .exhaustive();
    })
    .exhaustive();
}

function nodeSentence(
  node: GateNode,
  columns: ReadonlyMap<string, FormColumn>
): string {
  if (node.kind === 'group') return `(${groupSentence(node, columns)})`;
  const column = columns.get(node.column);
  return `${column?.name ?? t('formMessages.removedQuestion')} ${testPhrase(node.test, column)}`;
}

function groupSentence(
  rules: GateRules,
  columns: ReadonlyMap<string, FormColumn>
): string {
  return rules.conditions
    .map((node) => nodeSentence(node, columns))
    .join(
      rules.conjunction === 'and'
        ? ` ${t('formMessages.AND')} `
        : ` ${t('formMessages.OR')} `
    );
}

/** A gate's rules as one line: "IF Team is not Contractor AND Start date is before Sep 1, 2026". */
export function rulesSentence(
  rules: GateRules | null,
  columns: ReadonlyMap<string, FormColumn>
): string | undefined {
  if (!rules || rules.conditions.length === 0) return undefined;
  return t('formMessages.IF', { rules: groupSentence(rules, columns) });
}
