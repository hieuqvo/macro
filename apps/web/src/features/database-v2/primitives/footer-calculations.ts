/** The v2 footer's calculations: what each column offers, what a view shows under it, and the figure it reads. */

import { t } from '@app/lib/i18n';
import type { SavedCalculation } from '@service-storage/generated/schemas/savedCalculation';
import type { ViewDisplay } from '@service-storage/generated/schemas/viewDisplay';
import { match } from 'ts-pattern';
import {
  type ColumnCalculation,
  summarizeColumn,
  summarizeMoney,
} from '../../database/core/column-summary';
import type { DatabaseViewColumn } from '../../database/core/database-view';
import { type DatabaseRow, formatCellValue } from '../../database/core/table';

export type CalculationOption = {
  value: ColumnCalculation;
  /** Its name in the Calculate menu. */
  label: string;
  /** The word after the figure in the footer, as in "3 checked". */
  suffix: string;
};

const NONE: CalculationOption = {
  value: 'none',
  get label() {
    return t('databaseTable.none');
  },
  suffix: '',
};
const COUNTS: CalculationOption[] = [
  {
    value: 'count',
    get label() {
      return t('databaseTable.countFilled');
    },
    get suffix() {
      return t('databaseTable.countFilledWord');
    },
  },
  {
    value: 'unique',
    get label() {
      return t('databaseTable.countUnique');
    },
    get suffix() {
      return t('databaseTable.countUniqueWord');
    },
  },
];
const NUMBERS: CalculationOption[] = [
  {
    value: 'sum',
    get label() {
      return t('databaseTable.sum');
    },
    get suffix() {
      return t('databaseTable.sumWord');
    },
  },
  {
    value: 'average',
    get label() {
      return t('databaseTable.average');
    },
    get suffix() {
      return t('databaseTable.averageWord');
    },
  },
  {
    value: 'min',
    get label() {
      return t('databaseTable.min');
    },
    get suffix() {
      return t('databaseTable.minWord');
    },
  },
  {
    value: 'max',
    get label() {
      return t('databaseTable.max');
    },
    get suffix() {
      return t('databaseTable.maxWord');
    },
  },
];
const CHECKBOXES: CalculationOption[] = [
  {
    value: 'countChecked',
    get label() {
      return t('databaseTable.countChecked');
    },
    get suffix() {
      return t('databaseTable.checkedWord');
    },
  },
  {
    value: 'countUnchecked',
    get label() {
      return t('databaseTable.countUnchecked');
    },
    get suffix() {
      return t('databaseTable.uncheckedWord');
    },
  },
  {
    value: 'percentChecked',
    get label() {
      return t('databaseTable.percentChecked');
    },
    get suffix() {
      return t('databaseTable.checkedWord');
    },
  },
  {
    value: 'percentUnchecked',
    get label() {
      return t('databaseTable.percentUnchecked');
    },
    get suffix() {
      return t('databaseTable.uncheckedWord');
    },
  },
];
const ARITHMETIC = new Set<ColumnCalculation>(NUMBERS.map((o) => o.value));
const SHARES = new Set<ColumnCalculation>([
  'percentChecked',
  'percentUnchecked',
]);

function columnKind(
  column: DatabaseViewColumn
): 'checkbox' | 'number' | 'other' {
  if (column.isMultiSelect || column.relation) return 'other';
  if (column.dataType === 'BOOLEAN') return 'checkbox';
  if (column.dataType === 'NUMBER') return 'number';
  return 'other';
}

/** The Calculate menu for a column, None first. */
export function calculationOptions(
  column: DatabaseViewColumn
): readonly CalculationOption[] {
  return match(columnKind(column))
    .with('checkbox', () => [NONE, ...CHECKBOXES])
    .with('number', () => [NONE, ...COUNTS, ...NUMBERS])
    .with('other', () => [NONE, ...COUNTS])
    .exhaustive();
}

/**
 * The calculation a view shows under a column. Until the view saves its
 * calculations, number columns show their sum, as in the old editor. A
 * saved calculation the column's type no longer offers shows nothing.
 */
export function shownCalculation(
  display: ViewDisplay | null | undefined,
  column: DatabaseViewColumn
): CalculationOption {
  const saved = display?.calculations;
  const fallback = columnKind(column) === 'number' ? 'sum' : 'none';
  const wanted = saved
    ? (saved.find((entry) => entry.column === column.id)?.calculation ?? 'none')
    : fallback;
  return (
    calculationOptions(column).find((option) => option.value === wanted) ?? NONE
  );
}

/**
 * The view's display with `columnId` showing `calculation`. Every other
 * column keeps what it shows, defaults included, so the first saved choice
 * doesn't clear the sums a view showed before.
 */
export function withCalculation(
  display: ViewDisplay | null | undefined,
  columns: readonly DatabaseViewColumn[],
  columnId: string,
  calculation: ColumnCalculation
): ViewDisplay {
  const calculations = columns.flatMap((column): SavedCalculation[] => {
    const value =
      column.id === columnId
        ? calculation
        : shownCalculation(display, column).value;
    return value === 'none' ? [] : [{ column: column.id, calculation: value }];
  });
  return { ...display, calculations };
}

const numberFormat = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 6,
});
const shareFormat = new Intl.NumberFormat(undefined, {
  style: 'percent',
  maximumFractionDigits: 0,
});

/** The footer's figure for a column over the rows in view; "—" when there is none. */
export function calculationFigure(
  column: DatabaseViewColumn,
  rows: readonly DatabaseRow[],
  calculation: ColumnCalculation
): string {
  if (ARITHMETIC.has(calculation) && column.currencyColumnId)
    return (
      summarizeMoney(column, [...rows], calculation)
        .map(
          ({ currency, value }) => `${currency} ${numberFormat.format(value)}`
        )
        .join(', ') || '—'
    );
  const value = summarizeColumn(
    rows.map((row) => row.cells[column.id] ?? null),
    calculation
  );
  if (value === null) return '—';
  if (SHARES.has(calculation)) return shareFormat.format(value);
  if (ARITHMETIC.has(calculation) && column.percentage)
    return formatCellValue(column, value);
  return numberFormat.format(value);
}

/** The footer's record count: over loaded rows while more pages remain. */
export function recordCount(count: number, hasMore: boolean) {
  return {
    figure: numberFormat.format(count),
    words: t(
      hasMore
        ? 'databaseTable.recordsLoadedWords'
        : 'databaseTable.recordsInViewWords',
      { count }
    ),
  };
}
