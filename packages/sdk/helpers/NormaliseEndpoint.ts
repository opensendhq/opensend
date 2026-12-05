import IsLocalHost from '@/core/transport/IsLocalHost'

import { ENDPOINT_SCHEME_PATTERN, TRAILING_SLASHES } from '@/data/runtime'

const HostnameOf = (authority: string): string => {
    try {
        return new URL(`http://${authority}`).hostname
    }

    catch {
        return ''
    }
}

const NormaliseEndpoint = (value: string | undefined | null): string | undefined => {
    if (!value) return undefined

    const trimmed = value.trim().replace(TRAILING_SLASHES, '')

    if (trimmed.length === 0) return undefined
    if (ENDPOINT_SCHEME_PATTERN.test(trimmed)) return trimmed

    return `${IsLocalHost(HostnameOf(trimmed)) ? 'http' : 'https'}://${trimmed}`
}

export default NormaliseEndpoint