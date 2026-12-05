import type { MethodAuthMode } from '@/ts/docs/MethodAuthMode'
import type { MethodParameter } from '@/ts/docs/MethodParameter'

export type MethodManifestEntry = {
    namespace: string
    name: string
    accessor: string
    slug: string
    signature: string
    summary: string
    description: string
    method: string
    path: string
    scopes: Array<string>
    auth?: MethodAuthMode
    parameters: Array<MethodParameter>
    returns: string
    example: string
    paginates?: boolean
    notes?: Array<string>
}