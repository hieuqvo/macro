import { type PluralKey, t } from '@app/lib/i18n';

/** What an import counts. */
export type ImportUnit =
  Extract<
    PluralKey,
    `importUnits.${string}`
  > extends `importUnits.${infer Unit}`
    ? Unit
    : never;

/** A count with its noun, e.g. "3 pages". */
export function countUnits(count: number, unit: ImportUnit): string {
  return t(`importUnits.${unit}`, { count });
}
