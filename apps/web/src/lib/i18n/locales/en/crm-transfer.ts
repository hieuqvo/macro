export default {
  newPrivate: 'New private pipeline',
  newTeam: 'New team pipeline',
  title: 'Import companies',
  help: 'Upload a CSV with a domain column and, optionally, a name or company column, such as a Macro CRM export. Review the companies before importing them into your team CRM.',
  csv: 'Companies CSV',
  changeFile: 'Change file',
  chooseFile: 'Choose file',
  noFile: 'No file selected',
  choosePipeline: 'Pipeline for Stage and Owner',
  openPipeline: 'Open pipeline',
  addToPipeline: 'Add to pipeline',
  defaultName: 'Imported companies',
  tooBig: 'Choose a CSV smaller than 5 MB.',
  unreadable: 'Could not read that file. Please try again.',
  retryPipeline:
    'Could not add {{fields}} to the pipeline. Import again to retry.',
  needDomain: 'Include a Domain column, with domains like acme.com.',
  noDomains: 'No rows have a domain like acme.com.',
  export: 'Export',
  exportHelp:
    'Choose the records and columns for your CSV. Review the export before downloading.',
  currentView: 'Current view · {{name}}',
  currentHelp:
    'Includes all matching records, with the current filters and search.',
  allHelp:
    'All visible records, once each. Ignores the current filters and search.',
  exportColumns: 'Export columns',
  selectAll: 'Select all',
  clear: 'Clear',
  loadingColumns: 'Loading property columns',
  columnsFailed:
    'Could not load CRM properties. Close and reopen Export to retry.',
  noRecords: 'No records match. The CSV will contain column headers only.',
  preview: 'Export preview',
  preparingShort: 'Preparing…',
  download: 'Download CSV',
  prepare: 'Prepare export',
  exportFailed: 'Could not prepare the export. Please retry.',
  notAdded: {
    one: '{{count}} entry could not be added. Use Add deal to add these entries with the listed fields filled in.',
    other:
      '{{count}} entries could not be added. Use Add deal to add these entries with the listed fields filled in.',
  },
  notAddedContacts: {
    one: '{{count}} entry could not be added. Use Add contact to add these entries with the listed fields filled in.',
    other:
      '{{count}} entries could not be added. Use Add contact to add these entries with the listed fields filled in.',
  },
  failedEntry: 'Entry {{entry}} ({{key}}): {{reason}}',
  andMore: { one: 'and {{count}} more', other: 'and {{count}} more' },
  skipped: {
    one: '{{count}} rows skipped: no domain like acme.com, or a domain listed earlier in the file.',
    other:
      '{{count}} rows skipped: no domain like acme.com, or a domain listed earlier in the file.',
  },
  fieldsUnavailable:
    "{{fields}} won't be imported: pipelines aren't available for your team.",
  fieldsGo: {
    one: '{{fields}} for the {{count}} companies that have them go into:',
    other: '{{fields}} for the {{count}} companies that have them go into:',
  },
  fieldsGoNew: {
    one: '{{fields}} for the {{count}} companies that have them go into a pipeline named “{{name}}”:',
    other:
      '{{fields}} for the {{count}} companies that have them go into a pipeline named “{{name}}”:',
  },
  imported: {
    one: '{{count}} company imported.',
    other: '{{count}} companies imported.',
  },
  importedExisting: {
    one: '{{count}} company imported, {{existing}} already in your CRM.',
    other: '{{count}} companies imported, {{existing}} already in your CRM.',
  },
  rowsAdded: {
    one: '{{count}} rows added to {{name}}.',
    other: '{{count}} rows added to {{name}}.',
  },
  importing: 'Importing… {{done}} of {{total}}',
  importCount: {
    one: 'Import {{count}} companies',
    other: 'Import {{count}} companies',
  },
  importFailed: {
    one: '{{count}} could not be imported. They may use an unsupported domain, such as gmail.com. Successful rows will not be retried.',
    other:
      '{{count}} could not be imported. They may use an unsupported domain, such as gmail.com. Successful rows will not be retried.',
  },
  tooMany: {
    one: 'Import up to {{count}} companies at a time.',
    other: 'Import up to {{count}} companies at a time.',
  },
  allCompanies: 'All companies across views',
  allPeople: 'All people across views',
  columnsSelected: {
    one: 'Columns · {{count}} selected',
    other: 'Columns · {{count}} selected',
  },
  moreProperties: {
    one: 'Additional properties · {{count}}',
    other: 'Additional properties · {{count}}',
  },
  companiesSummary: '{{rows}} companies · {{columns}} columns',
  peopleSummary: '{{rows}} people · {{columns}} columns',
  previewNote: {
    one: 'Preview of the first {{count}} records. Dates retain their original timestamps.',
    other:
      'Preview of the first {{count}} records. Dates retain their original timestamps.',
  },
  preparing: 'Preparing all records…',
  loaded: { one: '{{count}} loaded', other: '{{count}} loaded' },
  colCompany: 'Company',
  colDomains: 'Domains',
  colLast: 'Last interaction',
  colFirst: 'First interaction',
  colDescription: 'Description',
  colSync: 'Email sync',
  colCompanyId: 'Company ID',
  colName: 'Name',
  colEmail: 'Email',
  colLastContacted: 'Last contacted',
  colFirstContact: 'First contact',
  colAdded: 'Date added',
  colContactId: 'Contact ID',
  exportPeople: 'Export people',
  exportCompanies: 'Export companies',
};
