import type { ItemImportKind } from '@/ts/imports/ItemImportKind'
import type { ItemImportSource } from '@/ts/imports/ItemImportSource'
import type { ItemImportStatus } from '@/ts/imports/ItemImportStatus'

export type ImportChild = {
    id: string
    kind: ItemImportKind
    source: ItemImportSource
    status: ItemImportStatus
    imported: number
    skipped: number
    total: number
}