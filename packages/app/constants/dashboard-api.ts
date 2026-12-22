import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DESIGN_SYSTEM_API_LANGUAGE_LIST,
  DESIGN_SYSTEM_API_LANGUAGES,
} from '@/constants/design-system-api'
import type {
  DashboardApiSection,
  DashboardApiTabs,
  DesignSystemApiLanguageEntry,
} from '@/types/interfaces/design-system-api'
import type {
  DashboardApiTab,
  DesignSystemApiLanguage,
} from '@/types/types/design-system-api'
import { BookOpenText, Code, Package } from '@phosphor-icons/react'
import { DASHBOARD_NAMESPACES } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import type { PageTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_API_SECTIONS = (): Record<string, DashboardApiSection> => ({
  [DASHBOARD_SCREENS.EMAILS]: {
    title: m['dashboard.api.sections.emails.title'](),
    namespaces: [DASHBOARD_NAMESPACES.EMAILS],
  },
  [DASHBOARD_SCREENS.RECEIVED]: {
    title: m['dashboard.api.sections.received.title'](),
    namespaces: [DASHBOARD_NAMESPACES.INBOUND],
  },
  [DASHBOARD_SCREENS.SUPPRESSED]: {
    title: m['dashboard.api.sections.suppressed.title'](),
    namespaces: [DASHBOARD_NAMESPACES.SUPPRESSIONS],
  },
  [DASHBOARD_SCREENS.BROADCASTS]: {
    title: m['dashboard.api.sections.broadcasts.title'](),
    namespaces: [DASHBOARD_NAMESPACES.BROADCASTS],
  },
  [DASHBOARD_SCREENS.BROADCAST]: {
    title: m['dashboard.api.sections.broadcast.title'](),
    namespaces: [DASHBOARD_NAMESPACES.BROADCASTS, DASHBOARD_NAMESPACES.IMAGES],
  },
  [DASHBOARD_SCREENS.AUDIENCES]: {
    title: m['dashboard.api.sections.audiences.title'](),
    namespaces: [DASHBOARD_NAMESPACES.AUDIENCES],
  },
  [DASHBOARD_SCREENS.TEMPLATES]: {
    title: m['dashboard.api.sections.templates.title'](),
    namespaces: [DASHBOARD_NAMESPACES.TEMPLATES],
  },
  [DASHBOARD_SCREENS.TEMPLATE]: {
    title: m['dashboard.api.sections.template.title'](),
    namespaces: [DASHBOARD_NAMESPACES.TEMPLATES, DASHBOARD_NAMESPACES.IMAGES],
  },
  [DASHBOARD_SCREENS.AUTOMATIONS]: {
    title: m['dashboard.api.sections.automations.title'](),
    namespaces: [
      DASHBOARD_NAMESPACES.AUTOMATIONS,
      DASHBOARD_NAMESPACES.RUNS,
      DASHBOARD_NAMESPACES.EVENTS,
    ],
  },
  [DASHBOARD_SCREENS.AUTOMATION]: {
    title: m['dashboard.api.sections.automation.title'](),
    namespaces: [DASHBOARD_NAMESPACES.AUTOMATIONS, DASHBOARD_NAMESPACES.RUNS],
  },
  [DASHBOARD_SCREENS.EVENTS]: {
    title: m['dashboard.api.sections.events.title'](),
    namespaces: [DASHBOARD_NAMESPACES.EVENTS],
  },
  [DASHBOARD_SCREENS.METRICS]: {
    title: m['dashboard.api.sections.metrics.title'](),
    namespaces: [DASHBOARD_NAMESPACES.METRICS],
  },
  [DASHBOARD_SCREENS.DOMAINS]: {
    title: m['dashboard.api.sections.domains.title'](),
    namespaces: [DASHBOARD_NAMESPACES.DOMAINS],
  },
  [DASHBOARD_SCREENS.API_KEYS]: {
    title: m['dashboard.api.sections.apiKeys.title'](),
    namespaces: [DASHBOARD_NAMESPACES.API_KEYS],
  },
  [DASHBOARD_SCREENS.WEBHOOKS]: {
    title: m['dashboard.api.sections.webhooks.title'](),
    namespaces: [DASHBOARD_NAMESPACES.WEBHOOKS],
  },
  [DASHBOARD_SCREENS.LOGS]: {
    title: m['dashboard.api.sections.logs.title'](),
    namespaces: [DASHBOARD_NAMESPACES.LOGS],
  },
  [DASHBOARD_SCREENS.LOG]: {
    title: m['dashboard.api.sections.log.title'](),
    namespaces: [DASHBOARD_NAMESPACES.LOGS],
  },
  [DASHBOARD_SCREENS.SETTINGS]: {
    title: m['dashboard.api.sections.settings.title'](),
    namespaces: [
      DASHBOARD_NAMESPACES.WORKSPACE,
      DASHBOARD_NAMESPACES.MEMBERS,
      DASHBOARD_NAMESPACES.SERVER,
    ],
  },
  [DASHBOARD_SCREENS.PROFILE]: {
    title: m['dashboard.api.sections.profile.title'](),
    namespaces: [DASHBOARD_NAMESPACES.ACCOUNT],
  },
})

export const DASHBOARD_API_ID_FIELD: string = 'id'

export const DASHBOARD_API_ID_SLOT: string = '{id}'

export const DASHBOARD_API_LEADING_SLASH: RegExp = /^\/+/

export const DASHBOARD_API_TABS: DashboardApiTabs = {
  GUIDE: 'guide',
  API: 'api',
  SDKS: 'sdks',
  MCP: 'mcp',
}

export const DASHBOARD_API_TAB_ITEMS = (): PageTabItem<DashboardApiTab>[] => [
  {
    value: DASHBOARD_API_TABS.GUIDE,
    label: m['dashboard.api.tabItems.guide.label'](),
    icon: BookOpenText,
  },
  { value: DASHBOARD_API_TABS.API, label: m['dashboard.api.tabItems.api.label'](), icon: Code },
  {
    value: DASHBOARD_API_TABS.SDKS,
    label: m['dashboard.api.tabItems.sdks.label'](),
    icon: Package,
  },
  { value: DASHBOARD_API_TABS.MCP, label: m['dashboard.api.tabItems.mcp.label'](), icon: BRAND_ICONS.MCP },
]

export const DASHBOARD_API_TAB: DashboardApiTab = DASHBOARD_API_TABS.GUIDE

export const DASHBOARD_API_SDKS: DesignSystemApiLanguage[] = [
  DESIGN_SYSTEM_API_LANGUAGES.NODE,
  DESIGN_SYSTEM_API_LANGUAGES.PYTHON,
  DESIGN_SYSTEM_API_LANGUAGES.RUBY,
  DESIGN_SYSTEM_API_LANGUAGES.GO,
  DESIGN_SYSTEM_API_LANGUAGES.PHP,
  DESIGN_SYSTEM_API_LANGUAGES.JAVA,
  DESIGN_SYSTEM_API_LANGUAGES.DOTNET,
  DESIGN_SYSTEM_API_LANGUAGES.RUST,
  DESIGN_SYSTEM_API_LANGUAGES.CLI,
]

export const DASHBOARD_API_SDK_LIST = (): DesignSystemApiLanguageEntry[] =>
  DASHBOARD_API_SDKS.flatMap((language) =>
    DESIGN_SYSTEM_API_LANGUAGE_LIST().filter((entry) => entry.value === language),
  )

export const DASHBOARD_API_SDK: DesignSystemApiLanguage = DESIGN_SYSTEM_API_LANGUAGES.NODE

export const DASHBOARD_API_DOCS_QUERY_KEY: string[] = ['dashboard', 'api', 'docs']

export const DASHBOARD_API_PANEL_SELECTOR: string = '[data-docs-panel]'

export const DASHBOARD_API_PANEL_TITLE = (): string => m['dashboard.api.panelTitle']()

export const DASHBOARD_API_PANEL_NOTE = (): string => m['dashboard.api.panelNote']()

export const DASHBOARD_API_TABS_LABEL = (): string => m['dashboard.api.tabsLabel']()

export const DASHBOARD_API_GUIDE_CLASS: string = 'grid grid-cols-[minmax(0,1fr)] gap-8'

export const DASHBOARD_API_GUIDE_SECTION_CLASS: string =
  'grid grid-cols-[minmax(0,1fr)] gap-4 border-t pt-6'

export const DASHBOARD_API_GUIDE_HEADING_CLASS: string =
  'text-foreground text-[15px] font-semibold leading-6'

export const DASHBOARD_API_SDKS_LABEL = (): string => m['dashboard.api.sdksLabel']()

export const DASHBOARD_API_DOCS_LINK = (): string => m['dashboard.api.docsLink']()

export const DASHBOARD_API_LOADING = (): string => m['dashboard.api.loading']()

export const DASHBOARD_API_COPY = (): string => m['common.actions.copy']()

export const DASHBOARD_API_CLOSE = (): string => m['common.actions.close']()

export const DASHBOARD_API_BUTTON = (): string => m['dashboard.api.button']()
