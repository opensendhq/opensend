import type { ItemImportCollection } from '@/ts/imports/ItemImportCollection'
import type { ItemImportSample } from '@/ts/imports/ItemImportSample'
import type { ItemImportSkipReason } from '@/ts/imports/ItemImportSkipReason'

export type ItemImportReport = {
    collections: Array<ItemImportCollection>
    skipped: Partial<Record<ItemImportSkipReason, number>>
    samples: Array<ItemImportSample>
}