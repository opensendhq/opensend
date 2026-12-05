import type { RequestScope } from '@/ts/core/RequestScope'

export type WorkspaceDeleteOptions = RequestScope & {
    confirm: string
}