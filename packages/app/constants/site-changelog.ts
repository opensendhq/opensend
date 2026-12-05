import { DASHBOARD_EXPORT_MAX_ROWS } from '@/constants/dashboard-export'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_ASK_PATH } from '@/constants/site-ask'
import { SITE_MIGRATE_SOURCE } from '@/constants/site-pages'
import type {
  SiteChangelogAreaDetail,
  SiteChangelogAreas,
  SiteChangelogDay,
  SiteChangelogEntry,
  SiteChangelogFilters,
} from '@/types/interfaces/site-changelog'
import type { SiteChangelogArea, SiteChangelogFilter } from '@/types/types/site-changelog'
import {
  Code,
  FlowArrow,
  Layout,
  Megaphone,
  PaperPlaneTilt,
  Robot,
  SlidersHorizontal,
  UsersThree,
} from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_BATCH_MAX } from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_WEBHOOK_BACKOFF_MS } from '@repo/api/constants/dashboard-webhooks'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import type { TimelineItem } from '@repo/ui/types/interfaces/shell'
import type { FilterSelectItem } from '@repo/ui/types/types/ui'

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

const toolCount = (): number =>
  DOCS_INDEX.resources.flatMap((resource) => resource.methods).filter((method) => method.tool)
    .length

export const SITE_CHANGELOG_AREAS: SiteChangelogAreas = {
  EMAILS: 'emails',
  TEMPLATES: 'templates',
  BROADCASTS: 'broadcasts',
  AUDIENCES: 'audiences',
  AUTOMATIONS: 'automations',
  AGENTS: 'agents',
  DEVELOPERS: 'developers',
  OPERATIONS: 'operations',
}

export const SITE_CHANGELOG_FILTERS: SiteChangelogFilters = {
  ...SITE_CHANGELOG_AREAS,
  ALL: 'all',
}

export const SITE_CHANGELOG_AREA_DETAILS: Record<SiteChangelogArea, SiteChangelogAreaDetail> = {
  [SITE_CHANGELOG_AREAS.EMAILS]: {
    label: () => m['site.changelog.areaEmails'](),
    icon: PaperPlaneTilt,
    tone: FEATURE_TONES.BLUE,
  },
  [SITE_CHANGELOG_AREAS.TEMPLATES]: {
    label: () => m['site.changelog.areaTemplates'](),
    icon: Layout,
    tone: FEATURE_TONES.AMBER,
  },
  [SITE_CHANGELOG_AREAS.BROADCASTS]: {
    label: () => m['site.changelog.areaBroadcasts'](),
    icon: Megaphone,
    tone: FEATURE_TONES.GREEN,
  },
  [SITE_CHANGELOG_AREAS.AUDIENCES]: {
    label: () => m['site.changelog.areaAudiences'](),
    icon: UsersThree,
    tone: FEATURE_TONES.GREEN,
  },
  [SITE_CHANGELOG_AREAS.AUTOMATIONS]: {
    label: () => m['site.changelog.areaAutomations'](),
    icon: FlowArrow,
    tone: FEATURE_TONES.VIOLET,
  },
  [SITE_CHANGELOG_AREAS.AGENTS]: {
    label: () => m['site.changelog.areaAgents'](),
    icon: Robot,
    tone: FEATURE_TONES.VIOLET,
  },
  [SITE_CHANGELOG_AREAS.DEVELOPERS]: {
    label: () => m['site.changelog.areaDevelopers'](),
    icon: Code,
    tone: FEATURE_TONES.NEUTRAL,
  },
  [SITE_CHANGELOG_AREAS.OPERATIONS]: {
    label: () => m['site.changelog.areaOperations'](),
    icon: SlidersHorizontal,
    tone: FEATURE_TONES.NEUTRAL,
  },
}

export const SITE_CHANGELOG_THIRD_DAY: string = '2026-11-28'

export const SITE_CHANGELOG_SECOND_DAY: string = '2026-11-27'

export const SITE_CHANGELOG_FIRST_DAY: string = '2026-11-26'

export const SITE_CHANGELOG_LATEST_COUNT: number = 5

export const SITE_CHANGELOG_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}

export const SITE_CHANGELOG_SHORT_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
}

export const SITE_CHANGELOG_DAY_CLASS: string =
  'bg-border grid gap-px lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]'

export const SITE_CHANGELOG_ENTRIES: SiteChangelogEntry[] = [
  {
    id: 'migrate',
    date: SITE_CHANGELOG_THIRD_DAY,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    title: () => m['homepage.pages.migrateTitle'](),
    line: () => m['site.changelog.migrateLine']({ product: PRODUCT_NAME }),
    more: () => m['homepage.pages.migrateTitle'](),
    to: fillPath(APP_PATHS.MIGRATE_PROVIDER, { provider: SITE_MIGRATE_SOURCE }),
  },
  {
    id: 'contacts',
    date: SITE_CHANGELOG_THIRD_DAY,
    area: SITE_CHANGELOG_AREAS.AUDIENCES,
    title: () => m['site.changelog.contactsTitle'](),
    line: () => m['site.changelog.contactsLine'](),
    more: () => m['homepage.pages.audiencesTitle'](),
    to: feature('audiences'),
  },
  {
    id: 'editor',
    date: SITE_CHANGELOG_THIRD_DAY,
    area: SITE_CHANGELOG_AREAS.TEMPLATES,
    title: () => m['site.changelog.editorTitle'](),
    line: () => m['site.changelog.editorLine'](),
    more: () => m['homepage.pages.templatesTitle'](),
    to: feature('templates'),
  },
  {
    id: 'logs',
    date: SITE_CHANGELOG_THIRD_DAY,
    area: SITE_CHANGELOG_AREAS.OPERATIONS,
    title: () => m['site.changelog.logsTitle'](),
    line: () => m['site.changelog.logsLine'](),
    more: () => m['homepage.pages.logsTitle'](),
    to: feature('logs'),
  },
  {
    id: 'export',
    date: SITE_CHANGELOG_THIRD_DAY,
    area: SITE_CHANGELOG_AREAS.OPERATIONS,
    title: () => m['site.changelog.exportTitle'](),
    line: () =>
      m['site.changelog.exportLine']({
        count: new Intl.NumberFormat(getLocale()).format(DASHBOARD_EXPORT_MAX_ROWS),
      }),
  },
  {
    id: 'automations',
    date: SITE_CHANGELOG_SECOND_DAY,
    area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
    title: () => m['site.changelog.automationsTitle'](),
    line: () => m['site.changelog.automationsLine'](),
    more: () => m['homepage.pages.automationsTitle'](),
    to: feature('automations'),
  },
  {
    id: 'docs',
    date: SITE_CHANGELOG_SECOND_DAY,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    title: () => m['site.changelog.docsTitle'](),
    line: () => m['site.changelog.docsLine'](),
    more: () => m['homepage.pages.docsApiTitle'](),
    to: docsPagePath('api'),
  },
  {
    id: 'sending',
    date: SITE_CHANGELOG_FIRST_DAY,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    title: () => m['site.changelog.sendingTitle'](),
    line: () => m['site.changelog.sendingLine']({ count: DASHBOARD_BATCH_MAX }),
    more: () => m['homepage.pages.emailApiTitle'](),
    to: feature('email-api'),
  },
  {
    id: 'domains',
    date: SITE_CHANGELOG_FIRST_DAY,
    area: SITE_CHANGELOG_AREAS.OPERATIONS,
    title: () => m['site.changelog.domainsTitle'](),
    line: () => m['site.changelog.domainsLine'](),
    more: () => m['homepage.pages.domainsTitle'](),
    to: feature('domains'),
  },
  {
    id: 'webhooks',
    date: SITE_CHANGELOG_FIRST_DAY,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    title: () => m['site.changelog.webhooksTitle'](),
    line: () =>
      m['site.changelog.webhooksLine']({ count: DASHBOARD_WEBHOOK_BACKOFF_MS.length }),
    more: () => m['homepage.pages.webhooksTitle'](),
    to: feature('webhooks'),
  },
  {
    id: 'broadcasts',
    date: SITE_CHANGELOG_FIRST_DAY,
    area: SITE_CHANGELOG_AREAS.BROADCASTS,
    title: () => m['site.changelog.broadcastsTitle'](),
    line: () => m['site.changelog.broadcastsLine'](),
    more: () => m['homepage.pages.broadcastsTitle'](),
    to: feature('broadcasts'),
  },
  {
    id: 'ask',
    date: SITE_CHANGELOG_FIRST_DAY,
    area: SITE_CHANGELOG_AREAS.AGENTS,
    title: () => m['homepage.pages.askTitle'](),
    line: () => m['site.changelog.askLine'](),
    more: () => m['homepage.pages.askTitle'](),
    to: SITE_ASK_PATH,
  },
  {
    id: 'mcp',
    date: SITE_CHANGELOG_FIRST_DAY,
    area: SITE_CHANGELOG_AREAS.AGENTS,
    title: () => m['site.changelog.mcpTitle'](),
    line: () => m['site.changelog.mcpLine']({ count: toolCount() }),
    more: () => m['homepage.pages.agentsTitle'](),
    to: APP_PATHS.AGENTS,
  },
  {
    id: 'sdk',
    date: SITE_CHANGELOG_FIRST_DAY,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    title: () => m['site.changelog.sdkTitle'](),
    line: () => m['site.changelog.sdkLine'](),
    more: () => m['homepage.pages.docsSdkTitle'](),
    to: docsPagePath('sdk'),
  },
]

const inArea = (filter: SiteChangelogFilter): SiteChangelogEntry[] =>
  SITE_CHANGELOG_ENTRIES.filter(
    (entry) => filter === SITE_CHANGELOG_FILTERS.ALL || entry.area === filter,
  )

export const siteChangelogCount = (count: number): string =>
  count === 1
    ? m['site.changelog.changesOne']({ count })
    : m['site.changelog.changesMany']({ count })

export const siteChangelogDate = (date: string): string =>
  new Intl.DateTimeFormat(getLocale(), SITE_CHANGELOG_DATE_FORMAT).format(new Date(date))

export const siteChangelogShort = (date: string): string =>
  new Intl.DateTimeFormat(getLocale(), SITE_CHANGELOG_SHORT_FORMAT).format(new Date(date))

export const siteChangelogDays = (filter: SiteChangelogFilter): SiteChangelogDay[] => {
  const days: SiteChangelogDay[] = []
  for (const entry of inArea(filter)) {
    const day = days.find((item) => item.date === entry.date)
    if (day) day.entries.push(entry)
    else days.push({ date: entry.date, entries: [entry] })
  }
  return days
}

export const siteChangelogArea = (filter: SiteChangelogFilter): SiteChangelogAreaDetail | null =>
  filter === SITE_CHANGELOG_FILTERS.ALL ? null : SITE_CHANGELOG_AREA_DETAILS[filter]

export const siteChangelogLatest = (): TimelineItem[] =>
  SITE_CHANGELOG_ENTRIES.slice(0, SITE_CHANGELOG_LATEST_COUNT).map((entry) => ({
    id: entry.id,
    title: entry.title(),
    time: siteChangelogShort(entry.date),
    description: SITE_CHANGELOG_AREA_DETAILS[entry.area].label(),
    tone: TIMELINE_TONES.NEUTRAL,
  }))

export const SITE_CHANGELOG_FILTER_ITEMS = (): FilterSelectItem<SiteChangelogFilter>[] => [
  {
    value: SITE_CHANGELOG_FILTERS.ALL,
    label: m['site.changelog.filterAll'](),
    description: siteChangelogCount(SITE_CHANGELOG_ENTRIES.length),
  },
  ...valuesOf(SITE_CHANGELOG_AREAS).map(
    (area): FilterSelectItem<SiteChangelogFilter> => ({
      value: area,
      label: SITE_CHANGELOG_AREA_DETAILS[area].label(),
      description: siteChangelogCount(inArea(area).length),
    }),
  ),
]
