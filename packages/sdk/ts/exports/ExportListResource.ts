import type { ExportResource } from '@/ts/exports/ExportResource'

export type ExportListResource = {
    object: 'list'
    data: Array<ExportResource>
    total: number
    hasMore: boolean
}