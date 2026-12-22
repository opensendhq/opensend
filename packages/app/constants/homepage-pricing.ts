import type {
  HomepagePricingIncluded,
  HomepagePricingLimit,
} from '@/types/interfaces/homepage-pricing'
import {
  ArrowsClockwise,
  BracketsCurly,
  ChartLine,
  FlowArrow,
  Megaphone,
  Prohibit,
  Sparkle,
  Tray,
  TerminalWindow,
  TextColumns,
  UsersThree,
} from '@phosphor-icons/react'
import { siteContactPath } from '@/constants/site-contact-form'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { DASHBOARD_SUPPORT_TOPICS } from '@repo/api/constants/dashboard-support'
import { m } from '@repo/messages/paraglide/messages'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'

export const HOMEPAGE_PRICING_VOLUMES: number[] = [
  100, 1_000, 5_000, 10_000, 20_000, 35_000, 50_000, 75_000, 100_000, 200_000, 300_000, 400_000,
  500_000, 1_000_000,
]

export const HOMEPAGE_PRICING_START: number = 4

export const HOMEPAGE_SOLO_SEATS: number = 1

export const HOMEPAGE_ONE_DOMAIN: number = 1

export const HOMEPAGE_ENTERPRISE_PATH: string = siteContactPath(DASHBOARD_SUPPORT_TOPICS.SALES)

export const HOMEPAGE_PRICING_LAST: number = HOMEPAGE_PRICING_VOLUMES.length - 1

export const HOMEPAGE_PRICING_MOST: number = HOMEPAGE_PRICING_VOLUMES[HOMEPAGE_PRICING_LAST] ?? 0

export const HOMEPAGE_MONEY_FORMAT: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}

export const HOMEPAGE_MONTHS_FORMAT: Intl.NumberFormatOptions = { maximumFractionDigits: 1 }

export const HOMEPAGE_MILLION: number = 1_000_000

export const HOMEPAGE_MILLIONS_FORMAT: Intl.NumberFormatOptions = {
  notation: 'compact',
  compactDisplay: 'long',
  maximumFractionDigits: 1,
}

export const HOMEPAGE_PRICING_TABLE_LIMITS: HomepagePricingLimit[] = [
  {
    id: DASHBOARD_LIMIT_IDS.TRANSACTIONAL,
    label: () => m['homepage.pricing.rowSent'](),
  },
  {
    id: DASHBOARD_LIMIT_IDS.MARKETING,
    label: () => m['homepage.pricing.rowMarketing'](),
  },
  {
    id: DASHBOARD_LIMIT_IDS.RECEIVED,
    label: () => m['homepage.pricing.rowReceived'](),
  },
  {
    id: DASHBOARD_LIMIT_IDS.CONTACTS,
    label: () => m['homepage.pricing.rowContacts'](),
  },
  {
    id: DASHBOARD_LIMIT_IDS.DOMAINS,
    label: () => m['homepage.pricing.rowDomains'](),
  },
  {
    id: DASHBOARD_LIMIT_IDS.MEMBERS,
    label: () => m['homepage.pricing.rowMembers'](),
  },
  {
    id: DASHBOARD_LIMIT_IDS.REQUESTS,
    label: () => m['homepage.pricing.rowRequests'](),
  },
  {
    id: DASHBOARD_LIMIT_IDS.STORAGE,
    label: () => m['homepage.pricing.rowStorage'](),
  },
]

export const HOMEPAGE_PRICING_INCLUDED: HomepagePricingIncluded[] = [
  {
    id: 'api',
    feature: 'email-api',
    icon: BracketsCurly,
    term: () => m['homepage.pricing.inApi'](),
    line: () => m['homepage.pricing.inApiLine'](),
  },
  {
    id: 'sdk',
    feature: 'email-api',
    icon: TerminalWindow,
    term: () => m['homepage.pricing.inSdk'](),
    line: () => m['homepage.pricing.inSdkLine'](),
  },
  {
    id: 'mcp',
    feature: 'mcp',
    icon: BRAND_ICONS.MCP,
    term: () => m['homepage.pricing.inMcp'](),
    line: () => m['homepage.pricing.inMcpLine'](),
  },
  {
    id: 'ask',
    feature: 'ask',
    icon: Sparkle,
    term: () => m['homepage.pricing.inAsk'](),
    line: () => m['homepage.pricing.inAskLine'](),
  },
  {
    id: 'automations',
    feature: 'automations',
    icon: FlowArrow,
    term: () => m['homepage.pricing.inAutomations'](),
    line: () => m['homepage.pricing.inAutomationsLine'](),
  },
  {
    id: 'broadcasts',
    feature: 'broadcasts',
    icon: Megaphone,
    term: () => m['homepage.pricing.inBroadcasts'](),
    line: () => m['homepage.pricing.inBroadcastsLine'](),
  },
  {
    id: 'templates',
    feature: 'templates',
    icon: TextColumns,
    term: () => m['homepage.pricing.inTemplates'](),
    line: () => m['homepage.pricing.inTemplatesLine'](),
  },
  {
    id: 'inbound',
    feature: 'inbound',
    icon: Tray,
    term: () => m['homepage.pricing.inInbound'](),
    line: () => m['homepage.pricing.inInboundLine'](),
  },
  {
    id: 'webhooks',
    feature: 'webhooks',
    icon: ArrowsClockwise,
    term: () => m['homepage.pricing.inWebhooks'](),
    line: () => m['homepage.pricing.inWebhooksLine'](),
  },
  {
    id: 'suppressions',
    feature: 'suppressions',
    icon: Prohibit,
    term: () => m['homepage.pricing.inSuppressions'](),
    line: () => m['homepage.pricing.inSuppressionsLine'](),
  },
  {
    id: 'logs',
    feature: 'logs',
    icon: ChartLine,
    term: () => m['homepage.pricing.inLogs'](),
    line: () => m['homepage.pricing.inLogsLine'](),
  },
  {
    id: 'roles',
    feature: 'api-keys',
    icon: UsersThree,
    term: () => m['homepage.pricing.inRoles'](),
    line: () => m['homepage.pricing.inRolesLine'](),
  },
]
