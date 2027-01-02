import { t } from '@app/lib/i18n';
import { fromEnglish } from '@app/lib/i18n/from-english';
import sheetMessage from '@app/lib/i18n/locales/en/sheet-message';
import sheet from '@app/lib/i18n/locales/en/spreadsheet';

type SheetKey = keyof typeof sheet;

const LABEL_KEYS = (Object.keys(sheet) as SheetKey[]).filter((key) =>
  /^(?:summary|type[A-Z]|chart[A-Z]|color[A-Z]|format[A-Z])/.test(key)
);

/** Labels that share their table with others but have keys of their own. */
const MORE_LABELS = [
  'none',
  'automatic',
  'number',
  'addValues',
  'meanOfValues',
  'smallestValue',
  'largestValue',
  'typeText',
] as const satisfies readonly SheetKey[];

const labels = new Map<string, SheetKey>(
  [...LABEL_KEYS, ...MORE_LABELS].flatMap((key) => {
    const text: unknown = sheet[key];
    return typeof text === 'string' ? [[text, key] as const] : [];
  })
);

/**
 * A label from the spreadsheet tables that the calculation worker and
 * `@macro-inc/spreadsheet` share, such as chart types and column types, in
 * the interface language. Those tables are English; an unknown label stays.
 */
export function sheetLabel(label: string): string {
  const key = labels.get(label);
  return key ? t(`sheet.${key}` as 'sheet.none') : label;
}

/**
 * A message from the workers or from `@macro-inc/spreadsheet`, where the
 * interface language is out of reach, in the interface language. They write
 * English; a message `locales/en/sheet-message.ts` does not list stays as is.
 */
export const sheetMessageText = fromEnglish('sheetMessage', sheetMessage);
