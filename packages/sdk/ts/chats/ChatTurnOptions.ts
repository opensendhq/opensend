import type { RequestScope } from '@/ts/core/RequestScope'

export type ChatTurnOptions = RequestScope & {
    timeoutMs?: number
}