import { UNSPECIFIED_HOSTNAMES } from '@/data/runtime'

const IsUnspecifiedHost = (hostname: string): boolean => UNSPECIFIED_HOSTNAMES.includes(hostname.toLowerCase())

export default IsUnspecifiedHost