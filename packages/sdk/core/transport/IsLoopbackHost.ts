import { LOOPBACK_HOSTNAMES, LOOPBACK_IPV4_PATTERN } from '@/data/runtime'

const IsLoopbackHost = (hostname: string): boolean => {
    const host = hostname.toLowerCase()

    return LOOPBACK_HOSTNAMES.includes(host) || LOOPBACK_IPV4_PATTERN.test(host)
}

export default IsLoopbackHost