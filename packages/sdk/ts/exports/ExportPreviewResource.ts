import type { ExportCounts } from '@/ts/exports/ExportCounts'
import type { ExportRefusal } from '@/ts/exports/ExportRefusal'

export type ExportPreviewResource = {
    object: 'export_preview'
    allowed: boolean
    reason: ExportRefusal | null
    nextAvailableAt: string | null
    activeExportId: string | null
    counts: ExportCounts | null
}