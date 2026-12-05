import type { DkimFindingResource } from '@/ts/tools/DkimFindingResource'
import type { DkimTagResource } from '@/ts/tools/DkimTagResource'
import type { RecordCheckStatus } from '@/ts/tools/RecordCheckStatus'

export type DkimKeyResource = {
    selector: string
    name: string
    aliasTarget: string | null
    record: string
    strings: Array<string>
    ttl: number | null
    tags: Array<DkimTagResource>
    version: string | null
    keyType: string
    keyBits: number | null
    hashes: Array<string>
    flags: Array<string>
    services: Array<string>
    notes: string | null
    revoked: boolean
    testing: boolean
    status: RecordCheckStatus
    findings: Array<DkimFindingResource>
}