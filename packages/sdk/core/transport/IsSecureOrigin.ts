import IsLoopbackHost from '@/core/transport/IsLoopbackHost'

const IsSecureOrigin = (url: string): boolean => {
    try {
        const parsed = new URL(url)

        return parsed.protocol === 'https:' || (parsed.protocol === 'http:' && IsLoopbackHost(parsed.hostname))
    }

    catch {
        return false
    }
}

export default IsSecureOrigin