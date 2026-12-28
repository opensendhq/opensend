import { APP_PATHS } from '#api/constants/app-paths'
import type {
  DashboardVisitBotReasons,
  DashboardVisitBots,
  DashboardVisitBotSignature,
  DashboardVisitBrowsers,
  DashboardVisitCampaignParams,
  DashboardVisitClient,
  DashboardVisitDetails,
  DashboardVisitDevices,
  DashboardVisitEdge,
  DashboardVisitKosovo,
  DashboardVisitLogEvents,
  DashboardVisitPlace,
  DashboardVisitPlaceSources,
  DashboardVisitRule,
  DashboardVisitSurfaces,
  DashboardVisitSystems,
} from '#api/types/interfaces/dashboard-visits'
import type {
  DashboardVisitBrowser,
  DashboardVisitDevice,
  DashboardVisitSystem,
} from '#api/types/types/dashboard-visits'

export const DASHBOARD_VISIT_BROWSERS: DashboardVisitBrowsers = {
  CHROME: 'chrome',
  SAFARI: 'safari',
  FIREFOX: 'firefox',
  EDGE: 'edge',
  OPERA: 'opera',
  SAMSUNG: 'samsung',
  OTHER: 'other',
}

export const DASHBOARD_VISIT_SYSTEMS: DashboardVisitSystems = {
  WINDOWS: 'windows',
  MACOS: 'macos',
  IOS: 'ios',
  ANDROID: 'android',
  LINUX: 'linux',
  CHROMEOS: 'chromeos',
  OTHER: 'other',
}

export const DASHBOARD_VISIT_DEVICES: DashboardVisitDevices = {
  DESKTOP: 'desktop',
  MOBILE: 'mobile',
  TABLET: 'tablet',
  OTHER: 'other',
}

export const DASHBOARD_VISIT_SURFACES: DashboardVisitSurfaces = {
  SITE: 'site',
  DOCS: 'docs',
  BLOG: 'blog',
  SIGN_IN: 'sign-in',
  DASHBOARD: 'dashboard',
}

export const DASHBOARD_VISIT_BOT_REASONS: DashboardVisitBotReasons = {
  AGENT: 'agent',
  AUTOMATION: 'automation',
  DATACENTER: 'datacenter',
}

export const DASHBOARD_VISIT_PLACE_SOURCES: DashboardVisitPlaceSources = {
  IP2GEO: 'ip2geo',
  EDGE: 'edge',
}

export const DASHBOARD_VISIT_BOTS: DashboardVisitBots = {
  CHATGPT: 'chatgpt',
  CLAUDE: 'claude',
  PERPLEXITY: 'perplexity',
  GOOGLE_AI: 'google-ai',
  GOOGLE: 'google',
  BING: 'bing',
  APPLE: 'apple',
  AMAZON: 'amazon',
  TIKTOK: 'tiktok',
  META: 'meta',
  DUCKDUCKGO: 'duckduckgo',
  YANDEX: 'yandex',
  BAIDU: 'baidu',
  AHREFS: 'ahrefs',
  SEMRUSH: 'semrush',
  PETAL: 'petal',
  YAHOO: 'yahoo',
  COMMON_CRAWL: 'common-crawl',
  TELEGRAM: 'telegram',
  WHATSAPP: 'whatsapp',
  SLACK: 'slack',
  DISCORD: 'discord',
  LINKEDIN: 'linkedin',
  X: 'x',
  PINTEREST: 'pinterest',
  MONITOR: 'monitor',
  SCRIPT: 'script',
  AUTOMATION: 'automation',
  AUDIT: 'audit',
  OTHER: 'other',
}

export const DASHBOARD_VISIT_KEEP_MS: number = 365 * 86_400_000

export const DASHBOARD_VISIT_COUNTRY_HEADER: string = 'cf-ipcountry'

export const DASHBOARD_VISIT_LANGUAGE_HEADER: string = 'accept-language'

export const DASHBOARD_VISIT_COUNTRY: RegExp = /^[A-Z]{2}$/

export const DASHBOARD_VISIT_NO_COUNTRIES: string[] = ['XX', 'T1']

export const DASHBOARD_VISIT_AGENT_MAX: number = 512

export const DASHBOARD_VISIT_PATH_MAX: number = 512

export const DASHBOARD_VISIT_REFERRER_MAX: number = 512

export const DASHBOARD_VISIT_SEARCH_MAX: number = 2048

export const DASHBOARD_VISIT_CAMPAIGN_MAX: number = 128

export const DASHBOARD_VISIT_LANGUAGE_MAX: number = 35

export const DASHBOARD_VISIT_TIMEZONE_MAX: number = 64

export const DASHBOARD_VISIT_TEXT_MAX: number = 128

export const DASHBOARD_VISIT_ADDRESS_MAX: number = 64

export const DASHBOARD_VISIT_SCREEN_MAX: number = 100_000

export const DASHBOARD_VISIT_PIXEL_RATIO_MAX: number = 16

export const DASHBOARD_VISIT_BODY_MAX: number = 16_384

export const DASHBOARD_VISIT_HOST_MAX: number = 255

export const DASHBOARD_VISIT_HOST: RegExp = /^[a-z0-9.-]+(?::\d{1,5})?$/

export const DASHBOARD_VISIT_LANGUAGES_MAX: number = 10

export const DASHBOARD_VISIT_OFFSET_MAX: number = 900

export const DASHBOARD_VISIT_SMALL_MAX: number = 1024

export const DASHBOARD_VISIT_SPEED_MAX: number = 100_000

export const DASHBOARD_VISIT_TIMING_MAX: number = 600_000

export const DASHBOARD_VISIT_WORD_MAX: number = 32

export const DASHBOARD_VISIT_ID_MAX: number = 64

export const DASHBOARD_VISIT_TITLE_MAX: number = 256

export const DASHBOARD_VISIT_BRAND_MAX: number = 64

export const DASHBOARD_VISIT_BRANDS_MAX: number = 10

export const DASHBOARD_VISIT_ACCEPT_LANGUAGE_MAX: number = 128

export const DASHBOARD_VISIT_DNT_HEADER: string = 'dnt'

export const DASHBOARD_VISIT_GPC_HEADER: string = 'sec-gpc'

export const DASHBOARD_VISIT_HEADER_ON: string = '1'

export const DASHBOARD_VISIT_NO_EDGE: DashboardVisitEdge = {
  colo: null,
  httpProtocol: null,
  tlsVersion: null,
  tcpRoundTrip: null,
  acceptLanguage: null,
}

export const DASHBOARD_VISIT_LANGUAGE: RegExp = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{1,8})*$/

export const DASHBOARD_VISIT_TIMEZONE: RegExp = /^[A-Za-z0-9_+\-/]+$/

export const DASHBOARD_VISIT_WEB_PROTOCOLS: string[] = ['http:', 'https:']

export const DASHBOARD_VISIT_LANGUAGE_SPLIT: RegExp = /[,;]/

export const DASHBOARD_VISIT_PATH_END: RegExp = /[?#]/

export const DASHBOARD_VISIT_PATH_REFUSAL: string = 'The path must start with a slash.'

export const DASHBOARD_VISIT_WWW: RegExp = /^www\./

export const DASHBOARD_VISIT_APP_PATHS: string[] = [
  APP_PATHS.DASHBOARD_LEGACY,
  APP_PATHS.DASHBOARD_EMAILS,
  APP_PATHS.DASHBOARD_INBOXES,
  APP_PATHS.DASHBOARD_BROADCASTS,
  APP_PATHS.DASHBOARD_AUDIENCES,
  APP_PATHS.DASHBOARD_AUTOMATIONS,
  APP_PATHS.DASHBOARD_EVENTS,
  APP_PATHS.DASHBOARD_METRICS,
  APP_PATHS.DASHBOARD_DOMAINS,
  APP_PATHS.DASHBOARD_API_KEYS,
  APP_PATHS.DASHBOARD_WEBHOOKS,
  APP_PATHS.DASHBOARD_LOGS,
  APP_PATHS.DASHBOARD_SETTINGS,
  APP_PATHS.DASHBOARD_PROFILE,
  APP_PATHS.DASHBOARD_AUTHORIZE,
]

export const DASHBOARD_VISIT_SIGN_IN_PATHS: string[] = [
  APP_PATHS.DASHBOARD_SIGN_IN,
  APP_PATHS.DASHBOARD_SIGN_IN_LEGACY,
  APP_PATHS.DASHBOARD_INVITATION,
  APP_PATHS.DASHBOARD_SETUP,
  APP_PATHS.DASHBOARD_PASSWORD_RESET,
]

export const DASHBOARD_VISIT_CAMPAIGN_PARAMS: DashboardVisitCampaignParams = {
  SOURCE: 'utm_source',
  MEDIUM: 'utm_medium',
  CAMPAIGN: 'utm_campaign',
  TERM: 'utm_term',
  CONTENT: 'utm_content',
  REF: 'ref',
}

export const DASHBOARD_VISIT_NETWORK_KIND: string = 'visit_network'

export const DASHBOARD_VISIT_PER_NETWORK: number = 120

export const DASHBOARD_VISIT_DAY_CHARACTERS: number = 50_000_000

export const DASHBOARD_VISIT_DAY_KIND: string = 'visit_day'

export const DASHBOARD_VISIT_WINDOW_MS: number = 60_000

export const DASHBOARD_IP2GEO_KEY_HEADER: string = 'x-api-key'

export const DASHBOARD_IP2GEO_ADDRESS_PARAM: string = 'ip'

export const DASHBOARD_IP2GEO_TIMEOUT_MS: number = 2500

export const DASHBOARD_IP2GEO_REMEMBER_MS: number = 6 * 60 * 60 * 1000

export const DASHBOARD_IP2GEO_MISS_REMEMBER_MS: number = 5 * 60 * 1000

export const DASHBOARD_IP2GEO_REMEMBER_MAX: number = 5000

export const DASHBOARD_IP2GEO_PROTOCOL: string = 'https://'

export const DASHBOARD_IP2GEO_HAS_PROTOCOL: RegExp = /^https?:\/\//i

export const DASHBOARD_VISIT_KOSOVO: DashboardVisitKosovo = {
  CODE: 'XK',
  NAME: 'Kosovo',
  TIMEZONE: 'Europe/Belgrade',
  REGISTRY_CODE: 'AL',
  MISPLACED_CODE: 'RS',
  NETWORKS: [8661, 21246, 29170, 33983, 204285, 206262, 206358, 208286, 208734, 210740, 211555, 214345],
}

export const DASHBOARD_VISIT_IPV4: RegExp = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/

export const DASHBOARD_VISIT_IPV4_MAX: number = 255

export const DASHBOARD_VISIT_IPV6: RegExp = /^[0-9a-f:.]+$/i

export const DASHBOARD_VISIT_IPV6_CLOSED: RegExp =
  /^(?:::1?|::ffff:.*|64:ff9b:.*|f[cd][0-9a-f]{0,2}:.*|fe[89ab][0-9a-f]?:.*)$/i

export const DASHBOARD_VISIT_BOT_AGENT: RegExp =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|embedly|quora link preview|whatsapp\/\d|telegrambot|bitlybot|pingdom|uptimerobot|curl|wget|python-requests|axios|go-http-client|headlesschrome|phantomjs|lighthouse|ahrefs|semrush|petalbot|bytespider|gptbot|claudebot|ccbot|perplexity|google-extended/i

export const DASHBOARD_VISIT_BOT_SIGNATURES: DashboardVisitBotSignature[] = [
  { bot: DASHBOARD_VISIT_BOTS.CHATGPT, pattern: /gptbot|chatgpt-user|oai-searchbot/i },
  { bot: DASHBOARD_VISIT_BOTS.CLAUDE, pattern: /claudebot|claude-web|anthropic-ai|claude-user/i },
  { bot: DASHBOARD_VISIT_BOTS.PERPLEXITY, pattern: /perplexity/i },
  { bot: DASHBOARD_VISIT_BOTS.GOOGLE_AI, pattern: /google-extended/i },
  {
    bot: DASHBOARD_VISIT_BOTS.GOOGLE,
    pattern:
      /googlebot|mediapartners-google|adsbot-google|feedfetcher|apis-google|google-inspectiontool|storebot-google/i,
  },
  { bot: DASHBOARD_VISIT_BOTS.BING, pattern: /bingbot|bingpreview|adidxbot/i },
  { bot: DASHBOARD_VISIT_BOTS.APPLE, pattern: /applebot/i },
  { bot: DASHBOARD_VISIT_BOTS.AMAZON, pattern: /amazonbot/i },
  { bot: DASHBOARD_VISIT_BOTS.TIKTOK, pattern: /bytespider/i },
  { bot: DASHBOARD_VISIT_BOTS.META, pattern: /facebookexternalhit|meta-externalagent|facebookbot/i },
  { bot: DASHBOARD_VISIT_BOTS.DUCKDUCKGO, pattern: /duckduckbot|duckduckgo-favicons-bot/i },
  { bot: DASHBOARD_VISIT_BOTS.YANDEX, pattern: /yandex/i },
  { bot: DASHBOARD_VISIT_BOTS.BAIDU, pattern: /baiduspider/i },
  { bot: DASHBOARD_VISIT_BOTS.AHREFS, pattern: /ahrefs/i },
  { bot: DASHBOARD_VISIT_BOTS.SEMRUSH, pattern: /semrush/i },
  { bot: DASHBOARD_VISIT_BOTS.PETAL, pattern: /petalbot/i },
  { bot: DASHBOARD_VISIT_BOTS.YAHOO, pattern: /slurp/i },
  { bot: DASHBOARD_VISIT_BOTS.COMMON_CRAWL, pattern: /ccbot/i },
  { bot: DASHBOARD_VISIT_BOTS.TELEGRAM, pattern: /telegrambot/i },
  { bot: DASHBOARD_VISIT_BOTS.WHATSAPP, pattern: /whatsapp\/\d/i },
  { bot: DASHBOARD_VISIT_BOTS.SLACK, pattern: /slackbot/i },
  { bot: DASHBOARD_VISIT_BOTS.DISCORD, pattern: /discordbot/i },
  { bot: DASHBOARD_VISIT_BOTS.LINKEDIN, pattern: /linkedinbot/i },
  { bot: DASHBOARD_VISIT_BOTS.X, pattern: /twitterbot/i },
  { bot: DASHBOARD_VISIT_BOTS.PINTEREST, pattern: /pinterestbot|pinterest\.com\/bot/i },
  { bot: DASHBOARD_VISIT_BOTS.MONITOR, pattern: /uptimerobot|pingdom|statuscake/i },
  {
    bot: DASHBOARD_VISIT_BOTS.SCRIPT,
    pattern:
      /curl|wget|python-requests|go-http-client|axios|node-fetch|okhttp|scrapy|java\/|libwww|httpclient/i,
  },
  {
    bot: DASHBOARD_VISIT_BOTS.AUTOMATION,
    pattern: /headlesschrome|phantomjs|puppeteer|playwright|selenium/i,
  },
  { bot: DASHBOARD_VISIT_BOTS.AUDIT, pattern: /lighthouse|pagespeed|gtmetrix/i },
]

export const DASHBOARD_VISIT_DATACENTER_NAME: RegExp =
  /\baws\b|\bec2\b|digitalocean|digital ocean|\blinode\b|hetzner|\bovh\b|leaseweb|vultr|choopa|scaleway|contabo|hostinger|softlayer|rackspace|colocation|colocrossing|hosting|datacenter|data center|dedicated server|\bvps\b|netcup|ionos|kamatera|upcloud|equinix|clouvider|serverius|\bnforce\b|hostwinds|namecheap|godaddy/i

export const DASHBOARD_VISIT_HOSTING_NETWORKS: number[] = [
  16509, 14618, 8987, 15169, 396982, 8075, 19527, 63949, 14061, 24940, 16276, 20473, 45102,
  132203, 51167, 62240,
]

export const DASHBOARD_VISIT_PRIVACY_NETWORKS: number[] = [
  13335, 16625, 20940, 36183, 54113, 60068, 9009,
]

export const DASHBOARD_VISIT_NO_PLACE: DashboardVisitPlace = {
  countryCode: null,
  countryName: null,
  regionCode: null,
  regionName: null,
  city: null,
  postalCode: null,
  latitude: null,
  longitude: null,
  timezone: null,
  continentCode: null,
  asnNumber: null,
  asnName: null,
  isEu: null,
}

export const DASHBOARD_VISIT_NO_DETAILS: DashboardVisitDetails = {
  browserName: null,
  browserVersion: null,
  engineName: null,
  engineVersion: null,
  osName: null,
  osVersion: null,
  deviceVendor: null,
  deviceModel: null,
  cpuArch: null,
}

export const DASHBOARD_VISIT_BROWSER_RULES: DashboardVisitRule<DashboardVisitBrowser>[] = [
  { value: DASHBOARD_VISIT_BROWSERS.EDGE, pattern: /\bEdg(?:e|A|iOS)?\// },
  { value: DASHBOARD_VISIT_BROWSERS.OPERA, pattern: /\bOPR\/|\bOpera\b/ },
  { value: DASHBOARD_VISIT_BROWSERS.SAMSUNG, pattern: /\bSamsungBrowser\// },
  { value: DASHBOARD_VISIT_BROWSERS.FIREFOX, pattern: /\bFirefox\/|\bFxiOS\// },
  { value: DASHBOARD_VISIT_BROWSERS.CHROME, pattern: /\bChrome\/|\bCriOS\/|\bChromium\// },
  { value: DASHBOARD_VISIT_BROWSERS.SAFARI, pattern: /\bSafari\// },
]

export const DASHBOARD_VISIT_SYSTEM_RULES: DashboardVisitRule<DashboardVisitSystem>[] = [
  { value: DASHBOARD_VISIT_SYSTEMS.IOS, pattern: /\biPhone\b|\biPad\b|\biPod\b/ },
  { value: DASHBOARD_VISIT_SYSTEMS.ANDROID, pattern: /\bAndroid\b/ },
  { value: DASHBOARD_VISIT_SYSTEMS.WINDOWS, pattern: /\bWindows\b/ },
  { value: DASHBOARD_VISIT_SYSTEMS.CHROMEOS, pattern: /\bCrOS\b/ },
  { value: DASHBOARD_VISIT_SYSTEMS.MACOS, pattern: /\bMacintosh\b|\bMac OS X\b/ },
  { value: DASHBOARD_VISIT_SYSTEMS.LINUX, pattern: /\bLinux\b|\bX11\b/ },
]

export const DASHBOARD_VISIT_DEVICE_RULES: DashboardVisitRule<DashboardVisitDevice>[] = [
  {
    value: DASHBOARD_VISIT_DEVICES.TABLET,
    pattern: /\biPad\b|\bTablet\b|\bAndroid\b(?!.*\bMobile\b)/,
  },
  { value: DASHBOARD_VISIT_DEVICES.MOBILE, pattern: /\bMobi|\biPhone\b|\biPod\b|\bAndroid\b/ },
]

export const DASHBOARD_VISIT_DESKTOP_SYSTEMS: DashboardVisitSystem[] = [
  DASHBOARD_VISIT_SYSTEMS.WINDOWS,
  DASHBOARD_VISIT_SYSTEMS.MACOS,
  DASHBOARD_VISIT_SYSTEMS.LINUX,
  DASHBOARD_VISIT_SYSTEMS.CHROMEOS,
]

const firstRuleOf = <Value>(rules: DashboardVisitRule<Value>[], agent: string): Value | null =>
  rules.find((rule) => rule.pattern.test(agent))?.value ?? null

export const dashboardVisitClient = (agent: string): DashboardVisitClient => {
  const text = agent.slice(0, DASHBOARD_VISIT_AGENT_MAX)
  const system = firstRuleOf(DASHBOARD_VISIT_SYSTEM_RULES, text) ?? DASHBOARD_VISIT_SYSTEMS.OTHER
  const still = DASHBOARD_VISIT_DESKTOP_SYSTEMS.includes(system)
    ? DASHBOARD_VISIT_DEVICES.DESKTOP
    : DASHBOARD_VISIT_DEVICES.OTHER
  return {
    browser: firstRuleOf(DASHBOARD_VISIT_BROWSER_RULES, text) ?? DASHBOARD_VISIT_BROWSERS.OTHER,
    system,
    device: firstRuleOf(DASHBOARD_VISIT_DEVICE_RULES, text) ?? still,
  }
}

export const DASHBOARD_VISIT_LOG_SCOPE: string = 'visits'

export const DASHBOARD_VISIT_LOG_EVENTS: DashboardVisitLogEvents = {
  UNRECORDED: 'visit_unrecorded',
  PLACE_UNAVAILABLE: 'visit_place_unavailable',
}
