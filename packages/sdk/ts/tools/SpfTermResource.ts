import type { SpfQualifier } from '@/ts/tools/SpfQualifier'
import type { SpfTermKind } from '@/ts/tools/SpfTermKind'

export type SpfTermResource = {
    raw: string
    kind: SpfTermKind
    name: string
    qualifier: SpfQualifier | null
    value: string | null
    lookups: number
    valid: boolean
}