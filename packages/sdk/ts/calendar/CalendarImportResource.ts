import type { ItemImportKinds } from '@/data/constants/Imports'

import type { ItemImportCounts } from '@/ts/imports/ItemImportCounts'
import type { ItemImportReport } from '@/ts/imports/ItemImportReport'
import type { ItemImportSource } from '@/ts/imports/ItemImportSource'
import type { ItemImportStatus } from '@/ts/imports/ItemImportStatus'

export type CalendarImportResource = {
    object: 'calendar_import'
    id: string
    kind: ItemImportKinds['CALENDAR']
    source: ItemImportSource
    status: ItemImportStatus
    fileName: string | null
    fileBytes: number
    parentImportId: string | null
    counts: ItemImportCounts
    report: ItemImportReport
    lastError: string | null
    undoable: boolean
    createdAt: string
    startedAt: string | null
    finishedAt: string | null
    undoneAt: string | null
    calendarId: string | null
}