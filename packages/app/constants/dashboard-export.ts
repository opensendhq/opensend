import { getLocale } from '@repo/messages/paraglide/runtime'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_EXPORT_MAX_ROWS: number = 10_000

export const DASHBOARD_EXPORT_PAGES_AT_ONCE: number = 6

export const DASHBOARD_EXPORT_DAY_LENGTH: number = 10

export const DASHBOARD_EXPORT_EXTENSION: string = 'csv'

export const DASHBOARD_EXPORT_CONTACTS: string = 'contacts'

export const DASHBOARD_EXPORT_HIDDEN_COLUMNS: string[] = ['object']

export const DASHBOARD_EXPORT_LABEL = (): string => m['dashboard.export.label']()

export const DASHBOARD_EXPORT_SAVED = (): string => m['dashboard.export.saved']()

export const DASHBOARD_EXPORT_EMPTY = (): string => m['dashboard.export.empty']()

export const DASHBOARD_EXPORT_EMPTY_NOTE = (): string => m['dashboard.export.emptyNote']()

export const DASHBOARD_EXPORT_FAILED = (): string => m['dashboard.export.failed']()

export const dashboardExportNote = (rows: number, file: string): string =>
  rows >= DASHBOARD_EXPORT_MAX_ROWS
    ? m['dashboard.export.note']({ rows: rows.toLocaleString(getLocale()), file })
    : rows === 1
      ? m['dashboard.export.note2']({ rows: rows.toLocaleString(getLocale()), file })
      : m['dashboard.export.note3']({ rows: rows.toLocaleString(getLocale()), file })
