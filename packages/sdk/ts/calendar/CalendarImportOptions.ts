import type { ItemImportUploadOptions } from '@/ts/imports/ItemImportUploadOptions'

export type CalendarImportOptions = ItemImportUploadOptions & {
    calendarId?: string
}