import type { ImportFailureResource } from '@/ts/imports/ImportFailureResource'

export type ImportFailurePage = {
    object: 'list'
    data: Array<ImportFailureResource>
    nextCursor: number | null
}