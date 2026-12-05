import type { DomainStorageState } from '@/ts/domains/DomainStorageState'

export type DomainStorage = {
    host: string | null
    status: DomainStorageState
    active: boolean
    target: string
    record: {
        type: 'CNAME'
        name: string
        value: string
    } | null
    checkedAt: string | null
    verifiedAt: string | null
    error: string | null
}