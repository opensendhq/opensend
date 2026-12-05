import { CLIENT_MESSAGES, TRAILING_SLASHES } from '@/data/runtime'

const ApiUrl = (baseUrl: string, path: string): string => {
    if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
        throw new Error(`${JSON.stringify(path)} ${CLIENT_MESSAGES.PATH_SHAPE}`)
    }

    const url = `${baseUrl.replace(TRAILING_SLASHES, '')}${path}`

    let origin: string | null = null

    try {
        origin = new URL(url).origin
    }

    catch {}

    if (origin === null || origin !== new URL(baseUrl).origin) throw new Error(`${JSON.stringify(path)} ${CLIENT_MESSAGES.OFF_ORIGIN}`)

    return url
}

export default ApiUrl