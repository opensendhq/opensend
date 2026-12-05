import type { RequestScope } from '@/ts/core/RequestScope'

export type RoleDeleteOptions = RequestScope & {
    reassignTo?: string
}