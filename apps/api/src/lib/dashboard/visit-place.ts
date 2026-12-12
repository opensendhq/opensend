import { DASHBOARD_CLIENT_ADDRESS_HEADER } from '#api/constants/dashboard'
import {
  DASHBOARD_IP2GEO_ADDRESS_PARAM,
  DASHBOARD_IP2GEO_HAS_PROTOCOL,
  DASHBOARD_IP2GEO_KEY_HEADER,
  DASHBOARD_IP2GEO_MISS_REMEMBER_MS,
  DASHBOARD_IP2GEO_PROTOCOL,
  DASHBOARD_IP2GEO_REMEMBER_MAX,
  DASHBOARD_IP2GEO_REMEMBER_MS,
  DASHBOARD_IP2GEO_TIMEOUT_MS,
  DASHBOARD_VISIT_ACCEPT_LANGUAGE_MAX,
  DASHBOARD_VISIT_ADDRESS_MAX,
  DASHBOARD_VISIT_COUNTRY,
  DASHBOARD_VISIT_COUNTRY_HEADER,
  DASHBOARD_VISIT_IPV4,
  DASHBOARD_VISIT_IPV4_MAX,
  DASHBOARD_VISIT_IPV6,
  DASHBOARD_VISIT_IPV6_CLOSED,
  DASHBOARD_VISIT_KOSOVO,
  DASHBOARD_VISIT_LANGUAGE_HEADER,
  DASHBOARD_VISIT_LOG_EVENTS,
  DASHBOARD_VISIT_LOG_SCOPE,
  DASHBOARD_VISIT_NO_COUNTRIES,
  DASHBOARD_VISIT_NO_EDGE,
  DASHBOARD_VISIT_NO_PLACE,
  DASHBOARD_VISIT_TEXT_MAX,
} from '#api/constants/dashboard-visits'
import { TRAILING_SLASHES } from '#api/constants/generals'
import { IP2GEO_PATHS } from '#api/constants/vendor-paths'
import { createLog } from '#api/lib/log'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type {
  DashboardLocatorPort,
  DashboardVisitEdge,
  DashboardVisitPlace,
  DashboardVisitRemembered,
} from '#api/types/interfaces/dashboard-visits'

const log = createLog(DASHBOARD_VISIT_LOG_SCOPE)

const remembered = new Map<string, DashboardVisitRemembered>()

const nodeAt = (node: unknown, ...names: string[]): unknown =>
  names.reduce<unknown>(
    (held, name) =>
      typeof held === 'object' && held !== null && !Array.isArray(held)
        ? Reflect.get(held, name)
        : undefined,
    node,
  )

const textAt = (node: unknown, ...names: string[]): string | null => {
  const value = nodeAt(node, ...names)
  if (typeof value !== 'string') return null
  const text = value.trim().slice(0, DASHBOARD_VISIT_TEXT_MAX)
  return text || null
}

const numberAt = (node: unknown, ...names: string[]): number | null => {
  const value = nodeAt(node, ...names)
  const number = typeof value === 'string' && value.trim() ? Number(value) : value
  return typeof number === 'number' && Number.isFinite(number) ? number : null
}

const codeOf = (value: string | null): string | null => {
  const code = (value ?? '').toUpperCase()
  return DASHBOARD_VISIT_COUNTRY.test(code) && !DASHBOARD_VISIT_NO_COUNTRIES.includes(code)
    ? code
    : null
}

export const visitAddressOf = (request: Request): string | null => {
  const given = (request.headers.get(DASHBOARD_CLIENT_ADDRESS_HEADER) ?? '').trim().toLowerCase()
  if (!given || given.length > DASHBOARD_VISIT_ADDRESS_MAX) return null
  return DASHBOARD_VISIT_IPV4.test(given) || DASHBOARD_VISIT_IPV6.test(given) ? given : null
}

export const visitAddressIsPublic = (address: string): boolean => {
  const four = DASHBOARD_VISIT_IPV4.exec(address)
  if (four) {
    const [a = 0, b = 0, c = 0, d = 0] = four.slice(1).map(Number)
    if ([a, b, c, d].some((part) => part > DASHBOARD_VISIT_IPV4_MAX)) return false
    if (a === 0 || a === 10 || a === 127) return false
    if (a === 169 && b === 254) return false
    if (a === 172 && b >= 16 && b <= 31) return false
    if (a === 192 && b === 168) return false
    if (a === 100 && b >= 64 && b <= 127) return false
    return a < 224
  }
  return (
    address.includes(':') &&
    DASHBOARD_VISIT_IPV6.test(address) &&
    !DASHBOARD_VISIT_IPV6_CLOSED.test(address)
  )
}

const misplacedKosovo = (data: unknown, countryCode: string | null): boolean => {
  if (countryCode === DASHBOARD_VISIT_KOSOVO.CODE) return false
  const network = numberAt(data, 'asn', 'number')
  if (network !== null && DASHBOARD_VISIT_KOSOVO.NETWORKS.includes(network)) return true
  return (
    countryCode === DASHBOARD_VISIT_KOSOVO.MISPLACED_CODE &&
    codeOf(textAt(data, 'registered_country', 'code')) === DASHBOARD_VISIT_KOSOVO.REGISTRY_CODE
  )
}

export const placeOfIp2Geo = (answer: unknown): DashboardVisitPlace | null => {
  if (nodeAt(answer, 'success') !== true) return null
  const data = nodeAt(answer, 'data')
  if (typeof data !== 'object' || data === null) return null
  const continent = nodeAt(data, 'continent')
  const country = nodeAt(continent, 'country')
  const city = nodeAt(country, 'city')
  const countryCode = codeOf(textAt(country, 'code'))
  const network = {
    continentCode: textAt(continent, 'code')?.toUpperCase() ?? null,
    asnNumber: numberAt(data, 'asn', 'number'),
    asnName: textAt(data, 'asn', 'name'),
    isEu: typeof nodeAt(data, 'is_eu') === 'boolean' ? nodeAt(data, 'is_eu') === true : null,
  }
  if (misplacedKosovo(data, countryCode)) {
    return {
      ...DASHBOARD_VISIT_NO_PLACE,
      ...network,
      countryCode: DASHBOARD_VISIT_KOSOVO.CODE,
      countryName: DASHBOARD_VISIT_KOSOVO.NAME,
      timezone: DASHBOARD_VISIT_KOSOVO.TIMEZONE,
    }
  }
  return {
    ...network,
    countryCode,
    countryName: textAt(country, 'name'),
    regionCode: textAt(country, 'subdivision', 'code'),
    regionName: textAt(country, 'subdivision', 'name'),
    city: textAt(city, 'name'),
    postalCode: textAt(city, 'postal_code'),
    latitude: numberAt(city, 'latitude'),
    longitude: numberAt(city, 'longitude'),
    timezone: textAt(city, 'timezone', 'name'),
  }
}

export const edgePlaceOf = (request: Request): DashboardVisitPlace | null => {
  const edge: unknown = Reflect.get(request, 'cf')
  const headerCode = codeOf(request.headers.get(DASHBOARD_VISIT_COUNTRY_HEADER))
  if (typeof edge !== 'object' || edge === null) {
    return headerCode ? { ...DASHBOARD_VISIT_NO_PLACE, countryCode: headerCode } : null
  }
  const countryCode = codeOf(textAt(edge, 'country')) ?? headerCode
  const place: DashboardVisitPlace = {
    countryCode,
    countryName: null,
    regionCode: textAt(edge, 'regionCode'),
    regionName: textAt(edge, 'region'),
    city: textAt(edge, 'city'),
    postalCode: textAt(edge, 'postalCode'),
    latitude: numberAt(edge, 'latitude'),
    longitude: numberAt(edge, 'longitude'),
    timezone: textAt(edge, 'timezone'),
    continentCode: textAt(edge, 'continent'),
    asnNumber: numberAt(edge, 'asn'),
    asnName: textAt(edge, 'asOrganization'),
    isEu: countryCode ? nodeAt(edge, 'isEUCountry') === '1' : null,
  }
  const known = Object.values(place).some((value) => value !== null && value !== false)
  return known ? place : null
}

export const edgeDetailsOf = (request: Request): DashboardVisitEdge => {
  const edge: unknown = Reflect.get(request, 'cf')
  const acceptLanguage =
    (request.headers.get(DASHBOARD_VISIT_LANGUAGE_HEADER) ?? '')
      .trim()
      .slice(0, DASHBOARD_VISIT_ACCEPT_LANGUAGE_MAX) || null
  if (typeof edge !== 'object' || edge === null) return { ...DASHBOARD_VISIT_NO_EDGE, acceptLanguage }
  return {
    colo: textAt(edge, 'colo'),
    httpProtocol: textAt(edge, 'httpProtocol'),
    tlsVersion: textAt(edge, 'tlsVersion'),
    tcpRoundTrip: numberAt(edge, 'clientTcpRtt'),
    acceptLanguage,
  }
}

const recall = (address: string, now: number): DashboardVisitPlace | null | undefined => {
  const held = remembered.get(address)
  if (!held) return undefined
  if (held.until > now) return held.place
  remembered.delete(address)
  return undefined
}

const remember = (
  address: string,
  place: DashboardVisitPlace | null,
  now: number,
): DashboardVisitPlace | null => {
  if (remembered.size >= DASHBOARD_IP2GEO_REMEMBER_MAX) remembered.clear()
  const keep = place ? DASHBOARD_IP2GEO_REMEMBER_MS : DASHBOARD_IP2GEO_MISS_REMEMBER_MS
  remembered.set(address, { place, until: now + keep })
  return place
}

export const forgetVisitPlaces = (): void => remembered.clear()

const baseOf = (given: string): string => {
  const trimmed = given.trim().replace(TRAILING_SLASHES, '')
  if (!trimmed) return ''
  return DASHBOARD_IP2GEO_HAS_PROTOCOL.test(trimmed)
    ? trimmed
    : `${DASHBOARD_IP2GEO_PROTOCOL}${trimmed}`
}

export const ip2geoLocator = (env: DashboardEnv): DashboardLocatorPort | null => {
  const base = baseOf(env.IP2GEO_API_URL ?? '')
  const key = (env.IP2GEO_SECRET_KEY ?? '').trim()
  if (!base || !key) return null

  return {
    locate: async (address) => {
      const now = Date.now()
      const held = recall(address, now)
      if (held !== undefined) return held
      const query = new URLSearchParams({ [DASHBOARD_IP2GEO_ADDRESS_PARAM]: address })
      try {
        const answer = await fetch(`${base}${IP2GEO_PATHS.CONVERT}?${query}`, {
          headers: { [DASHBOARD_IP2GEO_KEY_HEADER]: key },
          signal: AbortSignal.timeout(DASHBOARD_IP2GEO_TIMEOUT_MS),
        })
        if (!answer.ok) {
          log.warn(DASHBOARD_VISIT_LOG_EVENTS.PLACE_UNAVAILABLE, { status: answer.status })
          return remember(address, null, now)
        }
        return remember(address, placeOfIp2Geo(await answer.json()), now)
      } catch (error) {
        log.warn(DASHBOARD_VISIT_LOG_EVENTS.PLACE_UNAVAILABLE, {
          error: error instanceof Error ? error.message : String(error),
        })
        return null
      }
    },
  }
}
