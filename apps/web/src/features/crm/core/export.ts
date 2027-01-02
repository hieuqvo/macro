import { type TranslationKey, t } from '@app/lib/i18n';
import type { CrmCompany } from './company';
import type { CrmPerson } from './people';

/**
 * A column of the export. `label` heads it in the CSV, in English so the file
 * can be imported again; `labelKey` names it on screen.
 */
export type ExportColumn = {
  id: string;
  label: string;
  labelKey?: TranslationKey;
  default?: boolean;
};

/** The column's name in the interface language. */
export const exportColumnName = (column: ExportColumn) =>
  column.labelKey ? t(column.labelKey) : column.label;

export const COMPANY_EXPORT_COLUMNS: ExportColumn[] = [
  {
    id: 'name',
    label: 'Company',
    labelKey: 'crmTransfer.colCompany',
    default: true,
  },
  {
    id: 'domains',
    label: 'Domains',
    labelKey: 'crmTransfer.colDomains',
    default: true,
  },
  {
    id: 'lastInteraction',
    label: 'Last interaction',
    labelKey: 'crmTransfer.colLast',
    default: true,
  },
  {
    id: 'firstInteraction',
    label: 'First interaction',
    labelKey: 'crmTransfer.colFirst',
  },
  {
    id: 'description',
    label: 'Description',
    labelKey: 'crmTransfer.colDescription',
  },
  { id: 'emailSync', label: 'Email sync', labelKey: 'crmTransfer.colSync' },
  { id: 'id', label: 'Company ID', labelKey: 'crmTransfer.colCompanyId' },
];
export const PEOPLE_EXPORT_COLUMNS: ExportColumn[] = [
  { id: 'name', label: 'Name', labelKey: 'crmTransfer.colName', default: true },
  {
    id: 'email',
    label: 'Email',
    labelKey: 'crmTransfer.colEmail',
    default: true,
  },
  {
    id: 'companyName',
    label: 'Company',
    labelKey: 'crmTransfer.colCompany',
    default: true,
  },
  {
    id: 'lastInteraction',
    label: 'Last contacted',
    labelKey: 'crmTransfer.colLastContacted',
    default: true,
  },
  {
    id: 'firstInteraction',
    label: 'First contact',
    labelKey: 'crmTransfer.colFirstContact',
    default: true,
  },
  { id: 'createdAt', label: 'Date added', labelKey: 'crmTransfer.colAdded' },
  { id: 'id', label: 'Contact ID', labelKey: 'crmTransfer.colContactId' },
  {
    id: 'companyId',
    label: 'Company ID',
    labelKey: 'crmTransfer.colCompanyId',
  },
];
export type ExportRecord = Record<
  string,
  string | number | boolean | null | undefined
>;

/** Quote RFC 4180 fields and neutralize spreadsheet formulas in text values. */
export function createCrmCsv(columns: ExportColumn[], rows: ExportRecord[]) {
  const cell = (value: ExportRecord[string]) => {
    let text = value == null ? '' : String(value);
    if (typeof value === 'string' && /^[\s]*[=+\-@]/.test(text))
      text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  return (
    '\uFEFF' +
    [
      columns.map((column) => cell(column.label)).join(','),
      ...rows.map((row) =>
        columns.map((column) => cell(row[column.id])).join(',')
      ),
    ].join('\r\n') +
    '\r\n'
  );
}

export function companyExportRecord<P extends { definition: { id: string } }>(
  company: CrmCompany & { properties?: P[] },
  propertyValue: (property: P) => string | number | boolean
): ExportRecord {
  return {
    id: company.id,
    name: company.name,
    domains: company.domains.map((domain) => domain.domain).join('; '),
    lastInteraction: String(company.updatedAt ?? ''),
    firstInteraction: String(company.createdAt ?? ''),
    description: company.description,
    emailSync: company.emailSync,
    ...Object.fromEntries(
      (company.properties ?? []).map((property) => [
        `property:${property.definition.id}`,
        propertyValue(property),
      ])
    ),
  };
}
export function personExportRecord(person: CrmPerson): ExportRecord {
  return {
    id: person.id,
    name: person.name,
    email: person.email,
    companyName: person.companyName,
    companyId: person.companyId,
    firstInteraction: person.firstInteraction,
    lastInteraction: person.lastInteraction,
    createdAt: person.createdAt,
  };
}
