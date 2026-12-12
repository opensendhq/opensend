import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_GLOBAL_SCOPE, DASHBOARD_USER_AGENT_HEADER } from '#api/constants/dashboard'
import { DASHBOARD_COLLECTIONS, DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_VISIT_AGENT_MAX,
  DASHBOARD_VISIT_BODY_MAX,
  DASHBOARD_VISIT_BOT_AGENT,
  DASHBOARD_VISIT_BOT_REASONS,
  DASHBOARD_VISIT_BOT_SIGNATURES,
  DASHBOARD_VISIT_BOTS,
  DASHBOARD_VISIT_CAMPAIGN_MAX,
  DASHBOARD_VISIT_CAMPAIGN_PARAMS,
  DASHBOARD_VISIT_DATACENTER_NAME,
  DASHBOARD_VISIT_HOSTING_NETWORKS,
  DASHBOARD_VISIT_LANGUAGE,
  DASHBOARD_VISIT_LANGUAGE_HEADER,
  DASHBOARD_VISIT_LANGUAGE_MAX,
  DASHBOARD_VISIT_LANGUAGE_SPLIT,
  DASHBOARD_VISIT_LOG_EVENTS,
  DASHBOARD_VISIT_LOG_SCOPE,
  DASHBOARD_VISIT_NETWORK_KIND,
  DASHBOARD_VISIT_NO_DETAILS,
  DASHBOARD_VISIT_NO_PLACE,
  DASHBOARD_VISIT_PATH_END,
  DASHBOARD_VISIT_PATH_MAX,
  DASHBOARD_VISIT_PATH_REFUSAL,
  DASHBOARD_VISIT_PER_NETWORK,
  DASHBOARD_VISIT_PIXEL_RATIO_MAX,
  DASHBOARD_VISIT_PLACE_SOURCES,
  DASHBOARD_VISIT_PRIVACY_NETWORKS,
  DASHBOARD_VISIT_REFERRER_MAX,
  DASHBOARD_VISIT_SCREEN_MAX,
  DASHBOARD_VISIT_SEARCH_MAX,
  DASHBOARD_VISIT_SIGN_IN_PATHS,
  DASHBOARD_VISIT_SURFACES,
  DASHBOARD_VISIT_TEXT_MAX,
  DASHBOARD_VISIT_TIMEZONE,
  DASHBOARD_VISIT_TIMEZONE_MAX,
  DASHBOARD_VISIT_WEB_PROTOCOLS,
  DASHBOARD_VISIT_WINDOW_MS,
  DASHBOARD_VISIT_WWW,
  dashboardVisitClient,
} from '#api/constants/dashboard-visits'
import { countedWithin, networkOf } from '#api/lib/dashboard/auth-throttle'
import {
  edgePlaceOf,
  visitAddressIsPublic,
  visitAddressOf,
} from '#api/lib/dashboard/visit-place'
import { createLog } from '#api/lib/log'
import type {
  DashboardAuth,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardVisitBotCall,
  DashboardVisitCampaign,
  DashboardVisitDetails,
  DashboardVisitFound,
  DashboardVisitInput,
  DashboardVisitPlace,
} from '#api/types/interfaces/dashboard-visits'
import type { DashboardVisitSurface } from '#api/types/types/dashboard-visits'
import { z } from 'zod'

const log = createLog(DASHBOARD_VISIT_LOG_SCOPE)

export const visitPathOf = (given: string | undefined): string | null => {
  const text = (given ?? '').trim()
  const query = text.search(DASHBOARD_VISIT_PATH_END)
  const bare = query === -1 ? text : text.slice(0, query)
  return bare.startsWith('/') ? bare.slice(0, DASHBOARD_VISIT_PATH_MAX) : null
}

export const visitBodyOf = (text: string): unknown => {
  if (text.length > DASHBOARD_VISIT_BODY_MAX) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

const screenSize = z.number().int().min(0).max(DASHBOARD_VISIT_SCREEN_MAX).optional()

const freeText = z.string().max(DASHBOARD_VISIT_SEARCH_MAX).optional()

export const visitInput = z.object({
  path: z
    .string()
    .max(DASHBOARD_VISIT_SEARCH_MAX)
    .refine((value) => visitPathOf(value) !== null, { message: DASHBOARD_VISIT_PATH_REFUSAL }),
  entry: z.boolean().optional(),
  referrer: freeText,
  previous: freeText,
  search: freeText,
  language: z.string().max(DASHBOARD_VISIT_TEXT_MAX).optional(),
  timezone: z.string().max(DASHBOARD_VISIT_TEXT_MAX).optional(),
  screenWidth: screenSize,
  screenHeight: screenSize,
  viewportWidth: screenSize,
  viewportHeight: screenSize,
  pixelRatio: z.number().min(0).max(DASHBOARD_VISIT_PIXEL_RATIO_MAX).optional(),
  automated: z.boolean().optional(),
})

const under = (path: string, prefix: string): boolean =>
  path === prefix || path.startsWith(`${prefix}/`)

export const visitSurfaceOf = (path: string): DashboardVisitSurface => {
  if (under(path, APP_PATHS.DASHBOARD)) return DASHBOARD_VISIT_SURFACES.DASHBOARD
  if (under(path, APP_PATHS.DOCS)) return DASHBOARD_VISIT_SURFACES.DOCS
  if (under(path, APP_PATHS.BLOG)) return DASHBOARD_VISIT_SURFACES.BLOG
  if (DASHBOARD_VISIT_SIGN_IN_PATHS.some((prefix) => under(path, prefix))) {
    return DASHBOARD_VISIT_SURFACES.SIGN_IN
  }
  return DASHBOARD_VISIT_SURFACES.SITE
}

export const visitReferrerOf = (given: string | undefined): [string | null, string | null] => {
  if (!given) return [null, null]
  try {
    const address = new URL(given)
    if (!DASHBOARD_VISIT_WEB_PROTOCOLS.includes(address.protocol)) return [null, null]
    const host = address.hostname.toLowerCase().replace(DASHBOARD_VISIT_WWW, '')
    return [`${address.origin}${address.pathname}`.slice(0, DASHBOARD_VISIT_REFERRER_MAX), host || null]
  } catch {
    return [null, null]
  }
}

const campaignValue = (params: URLSearchParams, name: string): string | null =>
  params.get(name)?.trim().slice(0, DASHBOARD_VISIT_CAMPAIGN_MAX) || null

export const visitCampaignOf = (search: string | undefined): DashboardVisitCampaign => {
  const params = new URLSearchParams(search ?? '')
  return {
    utmSource:
      campaignValue(params, DASHBOARD_VISIT_CAMPAIGN_PARAMS.SOURCE) ??
      campaignValue(params, DASHBOARD_VISIT_CAMPAIGN_PARAMS.REF),
    utmMedium: campaignValue(params, DASHBOARD_VISIT_CAMPAIGN_PARAMS.MEDIUM),
    utmCampaign: campaignValue(params, DASHBOARD_VISIT_CAMPAIGN_PARAMS.CAMPAIGN),
    utmTerm: campaignValue(params, DASHBOARD_VISIT_CAMPAIGN_PARAMS.TERM),
    utmContent: campaignValue(params, DASHBOARD_VISIT_CAMPAIGN_PARAMS.CONTENT),
  }
}

const languageOf = (given: string | undefined, request: Request): string | null => {
  const header = request.headers.get(DASHBOARD_VISIT_LANGUAGE_HEADER) ?? ''
  const [first = ''] = header.split(DASHBOARD_VISIT_LANGUAGE_SPLIT)
  const found = [given ?? '', first]
    .map((value) => value.trim())
    .find((value) => value.length <= DASHBOARD_VISIT_LANGUAGE_MAX && DASHBOARD_VISIT_LANGUAGE.test(value))
  return found ?? null
}

const timezoneOf = (given: string | undefined): string | null => {
  const text = (given ?? '').trim()
  return text && text.length <= DASHBOARD_VISIT_TIMEZONE_MAX && DASHBOARD_VISIT_TIMEZONE.test(text)
    ? text
    : null
}

const clipped = (value: string | undefined): string | null =>
  value?.trim().slice(0, DASHBOARD_VISIT_TEXT_MAX) || null

export const visitDetailsOf = async (agent: string): Promise<DashboardVisitDetails> => {
  if (!agent) return DASHBOARD_VISIT_NO_DETAILS
  const parser = await import('ua-parser-js')
  const result = new parser.UAParser(agent).getResult()
  return {
    browserName: clipped(result.browser.name),
    browserVersion: clipped(result.browser.version),
    engineName: clipped(result.engine.name),
    engineVersion: clipped(result.engine.version),
    osName: clipped(result.os.name),
    osVersion: clipped(result.os.version),
    deviceVendor: clipped(result.device.vendor),
    deviceModel: clipped(result.device.model),
    cpuArch: clipped(result.cpu.architecture),
  }
}

const fromDatacenter = (place: DashboardVisitPlace): boolean => {
  const network = place.asnNumber
  if (network !== null && DASHBOARD_VISIT_PRIVACY_NETWORKS.includes(network)) return false
  if (network !== null && DASHBOARD_VISIT_HOSTING_NETWORKS.includes(network)) return true
  return place.asnName !== null && DASHBOARD_VISIT_DATACENTER_NAME.test(place.asnName)
}

export const visitBotOf = (
  agent: string,
  automated: boolean,
  place: DashboardVisitPlace,
): DashboardVisitBotCall => {
  const named = DASHBOARD_VISIT_BOT_SIGNATURES.find((signature) => signature.pattern.test(agent))
  if (named || DASHBOARD_VISIT_BOT_AGENT.test(agent) || !agent) {
    return {
      bot: named?.bot ?? DASHBOARD_VISIT_BOTS.OTHER,
      reason: DASHBOARD_VISIT_BOT_REASONS.AGENT,
    }
  }
  if (automated) {
    return { bot: DASHBOARD_VISIT_BOTS.AUTOMATION, reason: DASHBOARD_VISIT_BOT_REASONS.AUTOMATION }
  }
  if (fromDatacenter(place)) return { bot: null, reason: DASHBOARD_VISIT_BOT_REASONS.DATACENTER }
  return { bot: null, reason: null }
}

const placeOf = async (
  ports: DashboardPorts,
  request: Request,
  address: string | null,
): Promise<DashboardVisitFound | null> => {
  if (ports.locator && address && visitAddressIsPublic(address)) {
    const found = await ports.locator.locate(address)
    if (found) return { place: found, source: DASHBOARD_VISIT_PLACE_SOURCES.IP2GEO }
  }
  const edge = edgePlaceOf(request)
  return edge ? { place: edge, source: DASHBOARD_VISIT_PLACE_SOURCES.EDGE } : null
}

const screenOf = (value: number | undefined): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

export const recordVisit = async (
  store: DashboardStore,
  ports: DashboardPorts,
  auth: DashboardAuth | null,
  request: Request,
  input: DashboardVisitInput,
): Promise<boolean> => {
  const path = visitPathOf(input.path)
  if (ports.selfHosted || !path) return false
  try {
    const counted = await countedWithin(
      store,
      ports,
      DASHBOARD_VISIT_NETWORK_KIND,
      networkOf(request),
      DASHBOARD_VISIT_WINDOW_MS,
    )
    if (counted > DASHBOARD_VISIT_PER_NETWORK) return false
    const agent = (request.headers.get(DASHBOARD_USER_AGENT_HEADER) ?? '')
      .trim()
      .slice(0, DASHBOARD_VISIT_AGENT_MAX)
    const address = visitAddressOf(request)
    const entry = input.entry === true
    const [referrer, referrerHost] = visitReferrerOf(entry ? input.referrer : undefined)
    const [found, details, user] = await Promise.all([
      placeOf(ports, request, address),
      visitDetailsOf(agent),
      auth ? auth.userOf(request) : null,
    ])
    const place = found?.place ?? DASHBOARD_VISIT_NO_PLACE
    const bot = visitBotOf(agent, input.automated === true, place)
    const now = ports.now()
    return await store.insert(DASHBOARD_COLLECTIONS.VISITS, {
      id: ports.id(DASHBOARD_ID_PREFIXES.VISIT),
      workspaceId: DASHBOARD_GLOBAL_SCOPE,
      createdAt: now,
      updatedAt: now,
      userId: user?.id ?? null,
      surface: visitSurfaceOf(path),
      path,
      entry,
      referrer,
      referrerHost,
      previousPath: entry ? null : visitPathOf(input.previous),
      ...visitCampaignOf(entry ? input.search : undefined),
      ip: address,
      ...place,
      placeSource: found?.source ?? null,
      userAgent: agent,
      ...dashboardVisitClient(agent),
      ...details,
      language: languageOf(input.language, request),
      browserTimezone: timezoneOf(input.timezone),
      screenWidth: screenOf(input.screenWidth),
      screenHeight: screenOf(input.screenHeight),
      viewportWidth: screenOf(input.viewportWidth),
      viewportHeight: screenOf(input.viewportHeight),
      pixelRatio: screenOf(input.pixelRatio),
      isBot: bot.reason !== null,
      botReason: bot.reason,
      bot: bot.bot,
    })
  } catch (error) {
    log.warn(DASHBOARD_VISIT_LOG_EVENTS.UNRECORDED, {
      error: error instanceof Error ? error.message : String(error),
    })
    return false
  }
}
