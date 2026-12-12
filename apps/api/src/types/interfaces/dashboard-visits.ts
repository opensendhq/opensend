import type { DashboardRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardVisitBot,
  DashboardVisitBotReason,
  DashboardVisitBrowser,
  DashboardVisitDevice,
  DashboardVisitPlaceSource,
  DashboardVisitSurface,
  DashboardVisitSystem,
} from '#api/types/types/dashboard-visits'

export interface DashboardVisitBrowsers {
  CHROME: 'chrome'
  SAFARI: 'safari'
  FIREFOX: 'firefox'
  EDGE: 'edge'
  OPERA: 'opera'
  SAMSUNG: 'samsung'
  OTHER: 'other'
}

export interface DashboardVisitSystems {
  WINDOWS: 'windows'
  MACOS: 'macos'
  IOS: 'ios'
  ANDROID: 'android'
  LINUX: 'linux'
  CHROMEOS: 'chromeos'
  OTHER: 'other'
}

export interface DashboardVisitDevices {
  DESKTOP: 'desktop'
  MOBILE: 'mobile'
  TABLET: 'tablet'
  OTHER: 'other'
}

export interface DashboardVisitSurfaces {
  SITE: 'site'
  DOCS: 'docs'
  BLOG: 'blog'
  SIGN_IN: 'sign-in'
  DASHBOARD: 'dashboard'
}

export interface DashboardVisitBotReasons {
  AGENT: 'agent'
  AUTOMATION: 'automation'
  DATACENTER: 'datacenter'
}

export interface DashboardVisitPlaceSources {
  IP2GEO: 'ip2geo'
  EDGE: 'edge'
}

export interface DashboardVisitBots {
  CHATGPT: 'chatgpt'
  CLAUDE: 'claude'
  PERPLEXITY: 'perplexity'
  GOOGLE_AI: 'google-ai'
  GOOGLE: 'google'
  BING: 'bing'
  APPLE: 'apple'
  AMAZON: 'amazon'
  TIKTOK: 'tiktok'
  META: 'meta'
  DUCKDUCKGO: 'duckduckgo'
  YANDEX: 'yandex'
  BAIDU: 'baidu'
  AHREFS: 'ahrefs'
  SEMRUSH: 'semrush'
  PETAL: 'petal'
  YAHOO: 'yahoo'
  COMMON_CRAWL: 'common-crawl'
  TELEGRAM: 'telegram'
  WHATSAPP: 'whatsapp'
  SLACK: 'slack'
  DISCORD: 'discord'
  LINKEDIN: 'linkedin'
  X: 'x'
  PINTEREST: 'pinterest'
  MONITOR: 'monitor'
  SCRIPT: 'script'
  AUTOMATION: 'automation'
  AUDIT: 'audit'
  OTHER: 'other'
}

export interface DashboardVisitRule<Value> {
  value: Value
  pattern: RegExp
}

export interface DashboardVisitClient {
  browser: DashboardVisitBrowser
  system: DashboardVisitSystem
  device: DashboardVisitDevice
}

export interface DashboardVisitDetails {
  browserName: string | null
  browserVersion: string | null
  engineName: string | null
  engineVersion: string | null
  osName: string | null
  osVersion: string | null
  deviceVendor: string | null
  deviceModel: string | null
  cpuArch: string | null
}

export interface DashboardVisitPlace {
  countryCode: string | null
  countryName: string | null
  regionCode: string | null
  regionName: string | null
  city: string | null
  postalCode: string | null
  latitude: number | null
  longitude: number | null
  timezone: string | null
  continentCode: string | null
  asnNumber: number | null
  asnName: string | null
  isEu: boolean | null
}

export interface DashboardVisitFound {
  place: DashboardVisitPlace
  source: DashboardVisitPlaceSource
}

export interface DashboardVisitBotCall {
  bot: DashboardVisitBot | null
  reason: DashboardVisitBotReason | null
}

export interface DashboardVisitCampaign {
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  utmTerm: string | null
  utmContent: string | null
}

export interface DashboardVisitCampaignParams {
  SOURCE: string
  MEDIUM: string
  CAMPAIGN: string
  TERM: string
  CONTENT: string
  REF: string
}

export interface DashboardVisitHintsInput {
  brands?: string[]
  mobile?: boolean
  platform?: string
  platformVersion?: string
  model?: string
  architecture?: string
  bitness?: string
}

export interface DashboardVisitInput {
  path: string
  entry?: boolean
  referrer?: string
  previous?: string
  search?: string
  query?: string
  title?: string
  host?: string
  viewId?: string
  tabId?: string
  language?: string
  languages?: string[]
  timezone?: string
  timezoneOffset?: number
  screenWidth?: number
  screenHeight?: number
  viewportWidth?: number
  viewportHeight?: number
  pixelRatio?: number
  colorDepth?: number
  orientation?: string
  touchPoints?: number
  cores?: number
  memory?: number
  prefersDark?: boolean
  reducedMotion?: boolean
  standalone?: boolean
  cookies?: boolean
  doNotTrack?: boolean
  privacyControl?: boolean
  online?: boolean
  connection?: string
  downlink?: number
  roundTrip?: number
  saveData?: boolean
  navigation?: string
  protocol?: string
  firstByteMs?: number
  readyMs?: number
  loadMs?: number
  historyLength?: number
  hints?: DashboardVisitHintsInput
  automated?: boolean
}

export interface DashboardVisitSignals {
  query: string | null
  title: string | null
  host: string | null
  viewId: string | null
  tabId: string | null
  languages: string[] | null
  timezoneOffset: number | null
  colorDepth: number | null
  orientation: string | null
  touchPoints: number | null
  cores: number | null
  memory: number | null
  prefersDark: boolean | null
  reducedMotion: boolean | null
  standalone: boolean | null
  cookies: boolean | null
  doNotTrack: boolean | null
  privacyControl: boolean | null
  online: boolean | null
  connection: string | null
  downlink: number | null
  roundTrip: number | null
  saveData: boolean | null
  navigation: string | null
  protocol: string | null
  firstByteMs: number | null
  readyMs: number | null
  loadMs: number | null
  historyLength: number | null
  hintBrands: string[] | null
  hintMobile: boolean | null
  hintPlatform: string | null
  hintPlatformVersion: string | null
  hintModel: string | null
  hintArchitecture: string | null
  hintBitness: string | null
}

export interface DashboardVisitEdge {
  colo: string | null
  httpProtocol: string | null
  tlsVersion: string | null
  tcpRoundTrip: number | null
  acceptLanguage: string | null
}

export interface DashboardVisitRow
  extends DashboardRow,
    DashboardVisitClient,
    DashboardVisitDetails,
    DashboardVisitPlace,
    DashboardVisitCampaign,
    DashboardVisitSignals,
    DashboardVisitEdge {
  userId: string | null
  surface: DashboardVisitSurface
  path: string
  entry: boolean
  referrer: string | null
  referrerHost: string | null
  previousPath: string | null
  ip: string | null
  placeSource: DashboardVisitPlaceSource | null
  userAgent: string
  language: string | null
  browserTimezone: string | null
  screenWidth: number | null
  screenHeight: number | null
  viewportWidth: number | null
  viewportHeight: number | null
  pixelRatio: number | null
  isBot: boolean
  botReason: DashboardVisitBotReason | null
  bot: DashboardVisitBot | null
}

export interface DashboardVisitBotSignature {
  bot: DashboardVisitBot
  pattern: RegExp
}

export interface DashboardVisitKosovo {
  CODE: string
  NAME: string
  TIMEZONE: string
  REGISTRY_CODE: string
  MISPLACED_CODE: string
  NETWORKS: number[]
}

export interface DashboardLocatorPort {
  locate: (address: string) => Promise<DashboardVisitPlace | null>
}

export interface DashboardVisitRemembered {
  place: DashboardVisitPlace | null
  until: number
}

export interface DashboardVisitLogEvents {
  UNRECORDED: string
  PLACE_UNAVAILABLE: string
}
