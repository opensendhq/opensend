import type { SpfNodeError } from '@/ts/tools/SpfNodeError'
import type { SpfReferenceKind } from '@/ts/tools/SpfReferenceKind'
import type { SpfTermResource } from '@/ts/tools/SpfTermResource'

export type SpfNodeResource = {
    domain: string
    via: SpfReferenceKind | null
    record: string | null
    lookups: number
    totalLookups: number
    terms: Array<SpfTermResource>
    children: Array<SpfNodeResource>
    error: SpfNodeError | null
}