import type { Transport } from '@/core'

import { DEFAULTS } from '@/data/runtime'

export const ImageTimeout = (transport: Transport): number =>
    transport.timeoutMs > 0 ? Math.max(transport.timeoutMs, DEFAULTS.UPLOAD_TIMEOUT_MS) : transport.timeoutMs