import {
  VISIT_BRAND_GAP,
  VISIT_DARK_QUERY,
  VISIT_DNT_ON,
  VISIT_HINT_NAMES,
  VISIT_HINTS_WAIT_MS,
  VISIT_MOTION_QUERY,
  VISIT_NAVIGATION_ENTRY,
  VISIT_ROUTE_NAVIGATION,
  VISIT_STANDALONE_QUERY,
} from '@/constants/visit-beacon'
import { tabIdOf } from '@/lib/page-ids'
import {
  DASHBOARD_VISIT_BRAND_MAX,
  DASHBOARD_VISIT_BRANDS_MAX,
  DASHBOARD_VISIT_CAMPAIGN_PARAMS,
  DASHBOARD_VISIT_HOST_MAX,
  DASHBOARD_VISIT_LANGUAGES_MAX,
  DASHBOARD_VISIT_OFFSET_MAX,
  DASHBOARD_VISIT_PIXEL_RATIO_MAX,
  DASHBOARD_VISIT_SCREEN_MAX,
  DASHBOARD_VISIT_SEARCH_MAX,
  DASHBOARD_VISIT_SMALL_MAX,
  DASHBOARD_VISIT_SPEED_MAX,
  DASHBOARD_VISIT_TEXT_MAX,
  DASHBOARD_VISIT_TIMING_MAX,
  DASHBOARD_VISIT_WORD_MAX,
} from '@repo/api/constants/dashboard-visits'
import { valuesOf } from '@repo/api/constants/sets'
import type {
  DashboardVisitHintsInput,
  DashboardVisitInput,
} from '@repo/api/types/interfaces/dashboard-visits'

let asked: Promise<DashboardVisitHintsInput | undefined> | null = null

const sizeOf = (value: number | undefined): number | undefined =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= DASHBOARD_VISIT_SCREEN_MAX
    ? value
    : undefined

const ratioOf = (value: number | undefined): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= DASHBOARD_VISIT_PIXEL_RATIO_MAX
    ? value
    : undefined

const amountOf = (value: unknown, max: number): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max ? value : undefined

const timingOf = (value: number | undefined): number | undefined =>
  typeof value === 'number' && value > 0 ? amountOf(Math.round(value), DASHBOARD_VISIT_TIMING_MAX) : undefined

const textOf = (value: unknown, max: number): string | undefined =>
  typeof value === 'string' && value ? value.slice(0, max) : undefined

const flagOf = (value: unknown): boolean | undefined => (typeof value === 'boolean' ? value : undefined)

const campaignOf = (search: string): string | undefined => {
  const given = new URLSearchParams(search)
  const kept = new URLSearchParams(
    valuesOf(DASHBOARD_VISIT_CAMPAIGN_PARAMS).flatMap((name) => {
      const value = given.get(name)
      return value ? [[name, value]] : []
    }),
  )
  return textOf(kept.toString(), DASHBOARD_VISIT_SEARCH_MAX)
}

const zoneOf = (): string | undefined => {
  try {
    return textOf(Intl.DateTimeFormat().resolvedOptions().timeZone, DASHBOARD_VISIT_TEXT_MAX)
  } catch {
    return undefined
  }
}

const offsetOf = (): number | undefined => {
  const offset = new Date().getTimezoneOffset()
  return Number.isInteger(offset) && Math.abs(offset) <= DASHBOARD_VISIT_OFFSET_MAX ? offset : undefined
}

const matches = (query: string): boolean | undefined => {
  try {
    return window.matchMedia(query).matches
  } catch {
    return undefined
  }
}

const languagesOf = (): string[] | undefined => {
  const kept = (navigator.languages ?? [])
    .slice(0, DASHBOARD_VISIT_LANGUAGES_MAX)
    .map((language) => language.slice(0, DASHBOARD_VISIT_TEXT_MAX))
  return kept.length ? kept : undefined
}

const navigationOf = (): PerformanceNavigationTiming | undefined => {
  try {
    const [entry] = performance.getEntriesByType(VISIT_NAVIGATION_ENTRY)
    return entry instanceof PerformanceNavigationTiming ? entry : undefined
  } catch {
    return undefined
  }
}

const brandsOf = (given: unknown): string[] | undefined => {
  if (!Array.isArray(given)) return undefined
  const kept = given
    .flatMap((entry: unknown) => {
      const brand = typeof entry === 'object' && entry !== null ? Reflect.get(entry, 'brand') : null
      const version = typeof entry === 'object' && entry !== null ? Reflect.get(entry, 'version') : null
      return typeof brand === 'string' && brand
        ? [`${brand}${typeof version === 'string' && version ? `${VISIT_BRAND_GAP}${version}` : ''}`]
        : []
    })
    .map((brand) => brand.slice(0, DASHBOARD_VISIT_BRAND_MAX))
    .slice(0, DASHBOARD_VISIT_BRANDS_MAX)
  return kept.length ? kept : undefined
}

const askedHints = async (): Promise<DashboardVisitHintsInput | undefined> => {
  const data: unknown = Reflect.get(navigator, 'userAgentData')
  if (typeof data !== 'object' || data === null) return undefined
  const known: DashboardVisitHintsInput = {
    brands: brandsOf(Reflect.get(data, 'brands')),
    mobile: flagOf(Reflect.get(data, 'mobile')),
    platform: textOf(Reflect.get(data, 'platform'), DASHBOARD_VISIT_WORD_MAX),
  }
  const ask: unknown = Reflect.get(data, 'getHighEntropyValues')
  if (typeof ask !== 'function') return known
  try {
    const high: unknown = await ask.call(data, [...VISIT_HINT_NAMES])
    if (typeof high !== 'object' || high === null) return known
    return {
      ...known,
      brands: brandsOf(Reflect.get(high, 'fullVersionList')) ?? known.brands,
      platformVersion: textOf(Reflect.get(high, 'platformVersion'), DASHBOARD_VISIT_WORD_MAX),
      model: textOf(Reflect.get(high, 'model'), DASHBOARD_VISIT_BRAND_MAX),
      architecture: textOf(Reflect.get(high, 'architecture'), DASHBOARD_VISIT_WORD_MAX),
      bitness: textOf(Reflect.get(high, 'bitness'), DASHBOARD_VISIT_WORD_MAX),
    }
  } catch {
    return known
  }
}

export const visitHintsOf = (): Promise<DashboardVisitHintsInput | undefined> => {
  asked ??= askedHints()
  return Promise.race([
    asked,
    new Promise<undefined>((done) => {
      window.setTimeout(() => done(undefined), VISIT_HINTS_WAIT_MS)
    }),
  ])
}

export const visitOf = (
  path: string,
  search: string,
  previous: string | null,
  viewId: string,
  hints: DashboardVisitHintsInput | undefined,
): DashboardVisitInput => {
  const entry = previous === null
  const timing = entry ? navigationOf() : undefined
  const connection: unknown = Reflect.get(navigator, 'connection')
  const network = typeof connection === 'object' && connection !== null ? connection : null
  return {
    path: path.slice(0, DASHBOARD_VISIT_SEARCH_MAX),
    entry,
    ...(entry
      ? {
          referrer: textOf(document.referrer, DASHBOARD_VISIT_SEARCH_MAX),
          search: campaignOf(search),
        }
      : { previous: previous.slice(0, DASHBOARD_VISIT_SEARCH_MAX) }),
    query: textOf(search, DASHBOARD_VISIT_SEARCH_MAX),
    title: textOf(document.title, DASHBOARD_VISIT_SEARCH_MAX),
    host: textOf(window.location.host, DASHBOARD_VISIT_HOST_MAX),
    viewId,
    tabId: tabIdOf(),
    language: textOf(navigator.language, DASHBOARD_VISIT_TEXT_MAX),
    languages: languagesOf(),
    timezone: zoneOf(),
    timezoneOffset: offsetOf(),
    screenWidth: sizeOf(window.screen?.width),
    screenHeight: sizeOf(window.screen?.height),
    viewportWidth: sizeOf(window.innerWidth),
    viewportHeight: sizeOf(window.innerHeight),
    pixelRatio: ratioOf(window.devicePixelRatio),
    colorDepth: amountOf(window.screen?.colorDepth, DASHBOARD_VISIT_SMALL_MAX),
    orientation: textOf(window.screen?.orientation?.type, DASHBOARD_VISIT_WORD_MAX),
    touchPoints: amountOf(navigator.maxTouchPoints, DASHBOARD_VISIT_SMALL_MAX),
    cores: amountOf(navigator.hardwareConcurrency, DASHBOARD_VISIT_SMALL_MAX),
    memory: amountOf(Reflect.get(navigator, 'deviceMemory'), DASHBOARD_VISIT_SMALL_MAX),
    prefersDark: matches(VISIT_DARK_QUERY),
    reducedMotion: matches(VISIT_MOTION_QUERY),
    standalone: matches(VISIT_STANDALONE_QUERY),
    cookies: flagOf(navigator.cookieEnabled),
    doNotTrack: Reflect.get(navigator, 'doNotTrack') === VISIT_DNT_ON,
    privacyControl: flagOf(Reflect.get(navigator, 'globalPrivacyControl')),
    online: flagOf(navigator.onLine),
    connection: network ? textOf(Reflect.get(network, 'effectiveType'), DASHBOARD_VISIT_WORD_MAX) : undefined,
    downlink: network ? amountOf(Reflect.get(network, 'downlink'), DASHBOARD_VISIT_SPEED_MAX) : undefined,
    roundTrip: network ? amountOf(Reflect.get(network, 'rtt'), DASHBOARD_VISIT_SPEED_MAX) : undefined,
    saveData: network ? flagOf(Reflect.get(network, 'saveData')) : undefined,
    navigation: entry ? textOf(timing?.type, DASHBOARD_VISIT_WORD_MAX) : VISIT_ROUTE_NAVIGATION,
    protocol: textOf(timing?.nextHopProtocol, DASHBOARD_VISIT_WORD_MAX),
    firstByteMs: timingOf(timing?.responseStart),
    readyMs: timingOf(timing?.domContentLoadedEventEnd),
    loadMs: timingOf(timing?.loadEventEnd),
    historyLength: amountOf(window.history.length, DASHBOARD_VISIT_SMALL_MAX),
    ...(hints ? { hints } : {}),
    automated: navigator.webdriver === true,
  }
}
