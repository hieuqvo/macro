import { t } from '@app/lib/i18n';
import type { QuerySchema } from './query';

/** Examples use actual selected column names; Automatic can discover any source. */
export function questionExamples(schema: QuerySchema): string[] {
  if (!schema.databaseId)
    return [
      t('databaseQuestions.exampleCustomers'),
      t('databaseQuestions.exampleTickets'),
      t('databaseQuestions.exampleRevenue'),
    ];
  const table =
    schema.tables.find((entry) => entry.id === schema.focusTableId) ??
    schema.tables.find((entry) => !entry.platform);
  if (!table) return [t('databaseQuestions.askPlaceholder')];
  const examples = [
    t('databaseQuestions.exampleCount', { table: table.name }),
    t('databaseQuestions.exampleShow', { table: table.name }),
  ];
  const category = table.columns.find((column) => column.options.length > 0);
  const date = table.columns.find(
    (column) => column.type.toLowerCase() === 'date'
  );
  if (category)
    examples.push(
      t('databaseQuestions.exampleChart', {
        table: table.name,
        column: category.name,
      })
    );
  if (date)
    examples.push(
      t('databaseQuestions.exampleList', {
        table: table.name,
        column: date.name,
      })
    );
  return examples;
}
