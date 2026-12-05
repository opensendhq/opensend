export const LOOPBACK_HOSTNAMES: Array<string> = ['localhost', '::1', '[::1]']

export const LOOPBACK_IPV4_PATTERN: RegExp = /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/

export const LOOPBACK_IPV4_ADDRESS: string = '127.0.0.1'

export const LOOPBACK_IPV6_ADDRESS: string = '[::1]'

export const UNSPECIFIED_HOSTNAMES: Array<string> = ['0.0.0.0', '::', '[::]']

export const LOCAL_HOSTS: Array<string> = [...LOOPBACK_HOSTNAMES, LOOPBACK_IPV4_ADDRESS, ...UNSPECIFIED_HOSTNAMES]

export const ENDPOINT_SCHEME_PATTERN: RegExp = /^[a-z][a-z0-9+.-]*:\/\//i

export const TRAILING_SLASHES: RegExp = /\/+$/