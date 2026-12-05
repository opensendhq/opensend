import type { ChatTurnOptions } from '@/ts'

import type { Transport } from '@/core'

import { CHAT_TURN_TIMEOUT_MS } from '@/data/runtime'

export const TurnTimeout = (transport: Transport, options: ChatTurnOptions): number => {
    if (options.timeoutMs !== undefined) return options.timeoutMs

    return transport.timeoutMs > 0 ? Math.max(transport.timeoutMs, CHAT_TURN_TIMEOUT_MS) : transport.timeoutMs
}