export default {
  divideByZero: 'This formula divides by zero or an empty cell.',
  circular: 'This formula contains a circular reference.',
  unparsable: 'This formula could not be parsed. Check its syntax.',
  unknownName: 'This formula contains an unknown function or name.',
  missingReference:
    'This formula refers to a cell or sheet that does not exist.',
  wrongType: 'A value has the wrong type for this formula.',
  invalidNumber: 'This formula produced an invalid number.',
  notAvailable: 'A value needed by this formula is not available.',
  spill: 'This array formula needs empty cells for its results.',
  expectedNumber: 'Expected a number',
  expectedDate: 'Expected a date',
  expectedTime: 'Expected a time',
  expectedCheckbox: 'Expected a checkbox: TRUE or FALSE',
  expectedOption: 'Expected one of the dropdown’s options',
  expectedPerson: 'Expected a person: type @ to mention someone',
  goalInWorkbook: 'Choose cells in this workbook.',
  goalCellExample: 'Enter a cell such as B12.',
  goalNumber: 'Enter a number for the goal.',
  goalDifferent: 'Set cell and the changing cell have to be different cells.',
  goalNeedsFormula:
    '{{cell}} needs a formula. Goal Seek changes another cell until that formula reaches the goal.',
  goalHasFormula:
    '{{cell}} contains a formula. Choose a cell that holds a number.',
  goalPlainText: '{{cell}} is plain text. Choose a cell that holds a number.',
  goalOutside: 'That cell is outside the sheet.',
  goalNeedsNumber: '{{cell}} needs to hold a number.',
  goalCannotChange:
    'Goal Seek could not change {{cell}}. Choose a cell that holds a number.',
  goalNoEffect: 'Changing {{cell}} does not change {{target}}.',
  goalNotNumeric:
    'The formula in {{cell}} does not produce a number Goal Seek can adjust.',
  goalCalculateFirst: 'Calculate the sheet before using Goal Seek.',
  goalFailed: 'Goal Seek failed.',
  calcFailed: 'Calculation failed.',
  calcTooLong:
    'Calculation exceeded {{seconds}} seconds. Simplify or undo the last formula, then retry.',
  engineStopped: 'The calculation engine stopped. Edit a formula or retry.',
  resultUnreadable: 'The calculation result could not be read.',
  engineSlow:
    'The calculation engine took too long to load. Check your connection and retry.',
  engineStartFailed: 'Unable to start calculation.',
  structureFailed: 'Unable to change sheet structure.',
  moveFailed: 'Unable to move cells.',
  copyFailed: 'Unable to copy cells.',
  sheetGone: 'This sheet no longer exists.',
  chartSheets: 'Chart sheets and macro sheets cannot be edited directly.',
  sheetPosition: 'Sheet position is out of bounds.',
  keepOneSheet: 'A workbook must keep at least one sheet.',
  haveOneSheet: 'A workbook must have at least one sheet.',
  sheetLimit: 'A workbook can contain up to {{limit}} sheets.',
  worksheetImages: 'Images can only be inserted into worksheets.',
  imageNotStored: 'This image cannot be stored.',
  layoutTooLarge: 'The changed layout would exceed the supported sheet size.',
  replaceOffice:
    'Replacing an entire Excel workbook is not supported; append sheets instead.',
  closedOrViewOnly: 'The spreadsheet closed or became view only.',
  viewOnly: 'This spreadsheet is view only.',
  reconnectToMove: 'Reconnect to insert, delete or move cells.',
  movedMeanwhile:
    'The workbook changed while moving cells. No changes were applied; try again.',
  sheetNameTaken: 'A sheet named “{{name}}” already exists.',
  sheetNameLength: 'Sheet names must contain between 1 and 31 characters.',
  sheetNameCharacters:
    'Sheet names cannot contain [ ] : * ? / \\ or start or end with an apostrophe.',
  sheetNameWhitespace:
    'Imported sheet names cannot begin or end with whitespace.',
  sheetHasNames:
    '“{{name}}” contains Excel name definitions. Keep the sheet name while those definitions are in use.',
  sheetInName: '“{{name}}” is referenced by an Excel name definition.',
  sheetInRule:
    "“{{name}}” is referenced by a data validation rule, such as a dropdown's list. Update the rule before renaming or deleting it.",
  sheetInFormula:
    '“{{name}}” is referenced by a formula. Update its sheet references before renaming or deleting it.',
  tableInFormula:
    'Formulas on “{{sheet}}” use the table “{{table}}” on this sheet. Update them before deleting it.',
  importNameTaken:
    'The workbook already has a table or name called “{{name}}”. Rename it in the file before importing.',
  keepDataRow:
    'Keep at least one data row in the table “{{name}}”, or delete its header row too to remove it.',
  tableOutside:
    'This change would move the table “{{name}}” outside the supported sheet size.',
  rangeOutside:
    'This change would move a formatted range outside the supported sheet size.',
  nameUnsupported:
    'Cannot move rows or columns while the named expression “{{name}}” uses an unsupported reference. No cells were changed.',
  pastRows:
    'This change would push cells past {{limit}} rows. Clear the trailing cells first.',
  pastColumns:
    'This change would push cells past {{limit}} columns. Clear the trailing cells first.',
  badTableName:
    '“{{name}}” is not a valid table name. Start with a letter or underscore and use only letters, numbers, periods and underscores; a name cannot be TRUE or FALSE or look like a cell reference such as A1.',
  tableNameTaken:
    'The workbook already uses the name “{{name}}”. Choose another table name.',
  addRowBelow: 'Add a row below the headers, then convert them.',
  selectHeaders:
    'Select the headers and the data below them to convert to a table.',
  tableLimit: 'A sheet can have at most {{limit}} tables.',
  badRange: 'Invalid range “{{range}}”. Select cells such as A1:D20.',
  tablesOverlap:
    'Tables cannot overlap. Select cells outside the existing table.',
  unmergeFirst: 'Unmerge the cells before converting them to a table.',
  tableNeedsTotal: 'A table needs a header row, a data row and its total row.',
  tableNeedsData: 'A table needs a header row and at least one data row.',
  noTable: 'There is no table named “{{name}}” on this sheet.',
  totalNeedsEmpty:
    'The row below the table must be empty to add a total row. Clear it or add rows, then try again.',
  choiceNeeded: 'A dropdown needs at least one non-empty choice.',
  choiceLimit: 'A dropdown can list at most {{limit}} choices.',
  choiceCommas:
    'Typed dropdown choices cannot contain commas. List them in cells and use a range instead.',
  choiceCharacters:
    'Typed dropdown choices are limited to {{limit}} characters in total. List them in cells and use a range instead.',
  badChoiceRange:
    "Invalid dropdown source “{{range}}”. Use a range such as A2:A10 or 'Sheet 2'!A2:A10.",
  ruleLimit: 'A sheet can have at most {{limit}} data validation rules.',
  rulesSplit:
    'These cells split existing data validation into too many ranges. Choose a simpler range.',
  unclosedQuote: 'The pasted table has an unclosed quoted cell.',
  csvLimit: 'Import a CSV up to {{size}} MB.',
  csvEmpty: 'This CSV is empty.',
  tableMustFit:
    'The imported table must fit within {{rows}} rows and {{columns}} columns.',
  cellLimit: 'A cell can contain up to 10,000 characters.',
  excelLimit: 'Choose an Excel workbook up to {{size}} MB.',
  expandedLimit: 'The expanded workbook exceeds the {{size}} MB import limit.',
  exportLimit:
    'The exported workbook exceeds the {{size}} MB file limit. Export a smaller workbook.',
  processFailed: 'Unable to process this Excel workbook.',
  sheetMissing: 'The sheet “{{name}}” is missing.',
  beyondRow:
    '“{{name}}” has data beyond row {{row}}, the most Macro supports. No sheets were imported.',
  cellTooLong:
    'Cell {{cell}} exceeds 10,000 characters. No sheets were imported.',
  exportCellTooLong: 'Cell {{cell}} exceeds 10,000 characters.',
  tooManyCells: 'Too many cells in {{name}}. No sheets were imported.',
  noWorksheets: 'This workbook has no worksheets to import.',
  importSheetLimit:
    'Import up to {{limit}} sheets at a time. No sheets were imported.',
  filledLimit:
    'This workbook has {{total}} filled cells; Macro imports up to {{limit}}. No sheets were imported.',
  nameDefinitionLimit: 'Import up to 10,000 Excel name definitions.',
  exportSheetLimit: 'Export a workbook with 1–{{limit}} sheets.',
  exportSheetNames:
    'Excel sheet names must be unique and up to 31 characters, without \\ / ? * : [ ].',
  contentLimit: 'The workbook exceeds the Excel content limit.',
  unsupportedFormatting: 'The workbook contains unsupported cell formatting.',
  unsupportedNumberFormat: 'A cell has an unsupported Excel number format.',
  chartFormatting:
    'Some charts keep only their data and type; their formatting is not exported.',
  drawingsSkipped: 'Some images and charts are not imported.',
  threadedComments:
    'Threaded comments are imported as notes; replies are kept in the note text.',
  noteLimit:
    'Notes are limited to {{limit}} per sheet and {{characters}} characters each.',
  tablesAsCells:
    'Excel tables without a header row, or beyond Macro’s sheet size or table limit, are imported as ordinary cells; formulas refer to their cell ranges.',
  sheetSpans:
    'References spanning several sheets are expanded to list each sheet.',
  textShortened:
    'Text longer than 10,000 characters was shortened to fit Macro cells.',
  richText: 'Rich text is imported as plain text with the cell’s formatting.',
  newErrorsImport: 'Some newer Excel errors are imported as text.',
  dataTables:
    'What-if data tables are imported as their last calculated values.',
  arrayRanges:
    'Some array formulas with invalid ranges were imported as single-cell formulas.',
  dynamicArrays:
    'Dynamic array formulas are recalculated by Macro; cached spill values are discarded and their cell formatting is retained.',
  otherWorkbooks:
    'Formulas that reference other workbooks are imported as their last calculated values.',
  tableReferences:
    'Some table references could not be converted; those formulas show their last calculated values.',
  textNumberFormats:
    'Text number formats on numeric, boolean, date or formula cells are reset to preserve the original value types.',
  outsideGrid: 'Cells outside Excel’s grid limits were skipped.',
  linkedTypes:
    'Linked data types and pictures in cells are imported as their displayed values.',
  invalidMerges: 'Invalid merged ranges were ignored.',
  hyperlinks:
    'Hyperlinks are imported as display text; link targets are not retained.',
  protection:
    'Excel sheet protection is not imported; Macro sharing controls determine edit access.',
  sharedFormulas: 'Some shared formulas were missing their source formula.',
  formattingBelow: 'Formatting below row {{row}} is not imported.',
  hiddenSheets:
    'Hidden sheets are shown in Macro; their visibility is retained in Excel downloads.',
  mergedRanges:
    'Merged ranges are shown as individual cells in Macro and restored on Excel export when their covered cells remain empty.',
  frozenPanes:
    'Frozen panes are retained for Excel export; Macro uses its own scrolling view.',
  excelFilters:
    'Excel filters are retained for export; Macro displays all rows.',
  pivotLookups:
    'Pivot table lookups (GETPIVOTDATA) of pivot tables Macro could not keep are imported as their last calculated values.',
  nonGridSheets: 'Chart sheets and other non-grid sheets are not imported.',
  otherNames: 'Names that refer to other workbooks are not imported.',
  unsupportedFunctions:
    'Macro cannot calculate these Excel functions yet, so their formulas show errors: {{functions}}.',
  tableFilters:
    'Excel table filters other than lists of values and conditions are imported as hidden rows.',
  themeColors: 'Some custom theme colors could not be imported.',
  numberFormatsReset:
    'Some unsupported Excel number formats were reset to General.',
  fontSizes: 'Font sizes are rounded and limited to 8–36 pt.',
  fontEffects:
    'Special font effects are simplified to the supported text formatting.',
  gradients: 'Gradient fills are shown with their first color.',
  patterns: 'Patterned fills are shown as a blended solid color.',
  textRotation:
    'Text rotation, shrink-to-fit and right-to-left layout are not imported.',
  diagonalBorders: 'Diagonal borders are not imported.',
  rulesSkipped:
    'Some conditional formatting and data validation rules could not be imported.',
  firstRules:
    'Only the first {{limit}} conditional formatting and data validation rules of a sheet are imported.',
  externalLinks:
    'External workbook links are not supported; formulas that use them keep their last calculated values.',
  vbaMacros:
    'VBA macros are not imported. Cells, formulas and formatting are; the macros do not run in Macro.',
  excel4Macros: 'Excel 4.0 macro sheets are not imported.',
  formControls: 'Form and ActiveX controls are not imported.',
  imageFormats:
    'Images in formats Macro cannot read, such as TIFF, are not imported.',
  imageSizes:
    'Images larger than 2 MB, or beyond 16 MB in a workbook, are not imported.',
  inkSkipped: 'Ink, and SmartArt without a saved drawing, are not imported.',
  drawingsUnplaced:
    'Some images and charts could not be placed and are not imported.',
  mentionsExported:
    'Macro mentions are exported as their display text; interactive pills remain in Macro.',
  newErrorsExport: 'Newer Excel error values are exported as text.',
  imagesMissing: 'Some images were missing and are not in the download.',
  blankRows:
    'Extra blank rows beyond the used range are not preserved when importing this Excel file back into Macro.',
  mergeOmitted:
    'Merge {{range}} was omitted to preserve values entered in its covered cells.',
  pivotLost: 'Some pivot tables lost their data and are downloaded as values.',
  pivotNoCache:
    'Some pivot tables over other workbooks or data connections are downloaded without the data Excel saved with them; Excel fills them again when they refresh.',
  pivotValues:
    'Pivot tables over Power Query, the data model, OLAP cubes or consolidated ranges, and very large ones, keep only their last values.',
  pivotLast:
    'Pivot tables show their last values in Macro; Excel rebuilds them from their data when the downloaded file opens.',
  pivotOther:
    'Pivot tables over other workbooks or data connections show their last values in Macro; the download keeps them with the data Excel saved, to refresh in Excel.',
  passwords:
    'Passwords saved with data connections are not kept; Excel asks for them when it refreshes a pivot table.',
  chartsAsPictures:
    'Some Excel 2016 charts, such as maps, are imported as the picture Excel saved for older versions.',
  splitMerge: 'This move would split a merged cell.',
  splitArray: 'This move would split an array formula.',
  splitPivot: 'This move would split a pivot table.',
  numberFormatKept:
    'This Excel number format cannot be displayed in Macro. Its value and original format are retained for export.',
};
