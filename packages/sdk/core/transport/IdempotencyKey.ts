import type { GlobalScope } from '@/ts'

import { IDEMPOTENCY_KEY_PREFIX } from '@/data/runtime'

const IdempotencyKey = (): string => {
    const source = (globalThis as GlobalScope).crypto

    if (typeof source?.randomUUID === 'function') return `${IDEMPOTENCY_KEY_PREFIX}${source.randomUUID()}`

    if (typeof source?.getRandomValues === 'function') {
        const bytes = source.getRandomValues(new Uint8Array(16))

        return `${IDEMPOTENCY_KEY_PREFIX}${Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')}`
    }

    return `${IDEMPOTENCY_KEY_PREFIX}${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`
}

export default IdempotencyKey