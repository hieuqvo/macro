import { t } from '@app/lib/i18n';

export function isDatabaseNameTaken(
  name: string,
  names: readonly string[]
): boolean {
  const candidate = name.trim().toLocaleLowerCase();
  return names.some(
    (existing) => existing.trim().toLocaleLowerCase() === candidate
  );
}

export function defaultDatabaseColumnName(names: readonly string[]): string {
  let name = t('databaseMessages.unnamed');
  let suffix = 2;
  while (isDatabaseNameTaken(name, names))
    name = t('databaseMessages.unnamedNumber', { number: suffix++ });
  return name;
}

export function defaultFormulaColumnName(names: readonly string[]): string {
  let name = t('databaseMessages.formula');
  let suffix = 2;
  while (isDatabaseNameTaken(name, names))
    name = t('databaseMessages.formulaNumber', { number: suffix++ });
  return name;
}
