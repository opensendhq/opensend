import { LOCAL_HOSTS, LOOPBACK_IPV4_PATTERN } from '@/data/runtime'

const IsLocalHost = (hostname: string): boolean => {
    const host = hostname.toLowerCase()

    return LOCAL_HOSTS.includes(host) || LOOPBACK_IPV4_PATTERN.test(host)
}

export default IsLocalHost