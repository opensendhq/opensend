export const DASHBOARD_EXPORT_MAX_ROWS: number = 10_000

export const DASHBOARD_EXPORT_DAY_LENGTH: number = 10

export const DASHBOARD_EXPORT_EXTENSION: string = 'csv'

export const DASHBOARD_EXPORT_CONTACTS: string = 'contacts'

export const DASHBOARD_EXPORT_HIDDEN_COLUMNS: string[] = ['object']

export const DASHBOARD_EXPORT_LABEL: string = 'Export CSV'

export const DASHBOARD_EXPORT_SAVED: string = 'Export saved'

export const DASHBOARD_EXPORT_EMPTY: string = 'Nothing to export'

export const DASHBOARD_EXPORT_EMPTY_NOTE: string = 'No rows match these filters.'

export const DASHBOARD_EXPORT_FAILED: string = 'Export not saved'

export const dashboardExportNote = (rows: number, file: string): string =>
  rows >= DASHBOARD_EXPORT_MAX_ROWS
    ? `The first ${rows.toLocaleString()} rows are in ${file}.`
    : `${rows.toLocaleString()} ${rows === 1 ? 'row is' : 'rows are'} in ${file}.`
