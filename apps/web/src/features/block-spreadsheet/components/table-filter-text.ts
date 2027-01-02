import { type TranslationKey, t } from '@app/lib/i18n';
import type {
  TableColumnFilter,
  TableFilterOperator,
} from '@macro-inc/spreadsheet/sheet-tables';

const CONDITION_KEYS = {
  empty: 'sheet.isEmpty',
  notEmpty: 'sheet.isNotEmpty',
  contains: 'sheet.contains',
  notContains: 'sheet.notContains',
  startsWith: 'sheet.startsWith',
  endsWith: 'sheet.endsWith',
  textEquals: 'sheet.textEquals',
  equal: 'sheet.equal',
  notEqual: 'sheet.notEqual',
  greaterThan: 'sheet.greaterThan',
  greaterThanOrEqual: 'sheet.greaterOrEqual',
  lessThan: 'sheet.lessThan',
  lessThanOrEqual: 'sheet.lessOrEqual',
  between: 'sheet.between',
  notBetween: 'sheet.notBetween',
} as const satisfies Record<TableFilterOperator, TranslationKey>;

/** A filter condition's name, as menus show it. */
export const conditionLabel = (operator: TableFilterOperator) =>
  t(CONDITION_KEYS[operator]);

/** A column's filter in a few words, such as `Greater than 5`. */
export function tableFilterText(filter: TableColumnFilter): string {
  const parts: string[] = [];
  if (filter.values)
    parts.push(
      t('sheet.filterValues', {
        count: filter.values.length + (filter.blanks ? 1 : 0),
      })
    );
  if (filter.condition) {
    const { operator, value = '', value2 = '' } = filter.condition;
    const label = conditionLabel(operator);
    const condition =
      operator === 'empty' || operator === 'notEmpty'
        ? label
        : `${label} ${value}`;
    parts.push(
      operator === 'between' || operator === 'notBetween'
        ? t('sheet.filterAnd', { condition, value: value2 })
        : condition
    );
  }
  return parts.join(', ');
}
