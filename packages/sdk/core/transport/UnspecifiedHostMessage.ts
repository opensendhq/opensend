import { LOOPBACK_IPV4_ADDRESS, LOOPBACK_IPV6_ADDRESS, TRAILING_SLASHES } from '@/data/runtime'

const Substitute = (url: URL): string => {
    const suggestion = new URL(url.href)

    suggestion.hostname = url.hostname.startsWith('[') ? LOOPBACK_IPV6_ADDRESS : LOOPBACK_IPV4_ADDRESS

    return suggestion.href.replace(TRAILING_SLASHES, '')
}

const UnspecifiedHostMessage = (baseUrl: string, url: URL): string =>
    `${JSON.stringify(baseUrl)} names ${url.hostname}, an address a server listens on, not one to send requests to. For a server on this machine, use ${Substitute(url)}.`

export default UnspecifiedHostMessage