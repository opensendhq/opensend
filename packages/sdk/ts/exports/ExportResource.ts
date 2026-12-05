import type { ExportCreator } from '@/ts/exports/ExportCreator'
import type { ExportPhase } from '@/ts/exports/ExportPhase'
import type { ExportStatus } from '@/ts/exports/ExportStatus'

export type ExportResource = {
    object: 'export'
    id: string
    status: ExportStatus
    phase: ExportPhase | null
    createdAt: string
    createdBy: ExportCreator | null
    startedAt: string | null
    finishedAt: string | null
    expiresAt: string | null
    sizeBytes: number | null
    fileName: string | null
    threadsDone: number
    threadsTotal: number | null
    error: string | null
}