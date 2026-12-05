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
import { BookOpenText, Code, Package, Robot } from '@phosphor-icons/react'
import { DASHBOARD_NAMESPACES } from '@repo/api/constants/dashboard-sets'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_API_SECTIONS: Record<string, DashboardApiSection> = {
  [DASHBOARD_SCREENS.EMAILS]: { title: 'Emails API', namespaces: [DASHBOARD_NAMESPACES.EMAILS] },
  [DASHBOARD_SCREENS.RECEIVED]: {
    title: 'Received emails API',
    namespaces: [DASHBOARD_NAMESPACES.INBOUND],
  },
  [DASHBOARD_SCREENS.SUPPRESSED]: {
    title: 'Suppressions API',
    namespaces: [DASHBOARD_NAMESPACES.SUPPRESSIONS],
  },
  [DASHBOARD_SCREENS.BROADCASTS]: {
    title: 'Broadcasts API',
    namespaces: [DASHBOARD_NAMESPACES.BROADCASTS],
  },
  [DASHBOARD_SCREENS.BROADCAST]: {
    title: 'Broadcasts API',
    namespaces: [DASHBOARD_NAMESPACES.BROADCASTS, DASHBOARD_NAMESPACES.IMAGES],
  },
  [DASHBOARD_SCREENS.AUDIENCES]: {
    title: 'Audiences API',
    namespaces: [DASHBOARD_NAMESPACES.AUDIENCES],
  },
  [DASHBOARD_SCREENS.TEMPLATES]: {
    title: 'Templates API',
    namespaces: [DASHBOARD_NAMESPACES.TEMPLATES],
  },
  [DASHBOARD_SCREENS.TEMPLATE]: {
    title: 'Templates API',
    namespaces: [DASHBOARD_NAMESPACES.TEMPLATES, DASHBOARD_NAMESPACES.IMAGES],
  },
  [DASHBOARD_SCREENS.AUTOMATIONS]: {
    title: 'Automations API',
    namespaces: [
      DASHBOARD_NAMESPACES.AUTOMATIONS,
      DASHBOARD_NAMESPACES.RUNS,
      DASHBOARD_NAMESPACES.EVENTS,
    ],
  },
  [DASHBOARD_SCREENS.AUTOMATION]: {
    title: 'Automations API',
    namespaces: [DASHBOARD_NAMESPACES.AUTOMATIONS, DASHBOARD_NAMESPACES.RUNS],
  },
  [DASHBOARD_SCREENS.EVENTS]: {
    title: 'Events API',
    namespaces: [DASHBOARD_NAMESPACES.EVENTS],
  },
  [DASHBOARD_SCREENS.METRICS]: { title: 'Metrics API', namespaces: [DASHBOARD_NAMESPACES.METRICS] },
  [DASHBOARD_SCREENS.DOMAINS]: { title: 'Domains API', namespaces: [DASHBOARD_NAMESPACES.DOMAINS] },
  [DASHBOARD_SCREENS.API_KEYS]: {
    title: 'API keys API',
    namespaces: [DASHBOARD_NAMESPACES.API_KEYS],
  },
  [DASHBOARD_SCREENS.WEBHOOKS]: {
    title: 'Webhooks API',
    namespaces: [DASHBOARD_NAMESPACES.WEBHOOKS],
  },
  [DASHBOARD_SCREENS.LOGS]: { title: 'Logs API', namespaces: [DASHBOARD_NAMESPACES.LOGS] },
  [DASHBOARD_SCREENS.LOG]: { title: 'Logs API', namespaces: [DASHBOARD_NAMESPACES.LOGS] },
  [DASHBOARD_SCREENS.SETTINGS]: {
    title: 'Workspace API',
    namespaces: [
      DASHBOARD_NAMESPACES.WORKSPACE,
      DASHBOARD_NAMESPACES.MEMBERS,
      DASHBOARD_NAMESPACES.SERVER,
    ],
  },
  [DASHBOARD_SCREENS.PROFILE]: {
    title: 'Account API',
    namespaces: [DASHBOARD_NAMESPACES.ACCOUNT],
  },
}

export const DASHBOARD_API_ID_FIELD: string = 'id'

export const DASHBOARD_API_ID_SLOT: string = '{id}'

export const DASHBOARD_API_LEADING_SLASH: RegExp = /^\/+/

export const DASHBOARD_API_BUILT: DesignSystemApiLanguage[] = [
  DESIGN_SYSTEM_API_LANGUAGES.AGENTS,
  DESIGN_SYSTEM_API_LANGUAGES.CLI,
  DESIGN_SYSTEM_API_LANGUAGES.CURL,
  DESIGN_SYSTEM_API_LANGUAGES.NODE,
]

export const DASHBOARD_API_LANGUAGE_LIST: DesignSystemApiLanguageEntry[] =
  DESIGN_SYSTEM_API_LANGUAGE_LIST.filter((entry) => DASHBOARD_API_BUILT.includes(entry.value))

export const DASHBOARD_API_LANGUAGE: DesignSystemApiLanguage = DESIGN_SYSTEM_API_LANGUAGES.CURL

export const DASHBOARD_API_TABS: DashboardApiTabs = {
  GUIDE: 'guide',
  API: 'api',
  SDKS: 'sdks',
  MCP: 'mcp',
}

export const DASHBOARD_API_TAB_ITEMS: SegmentedTabItem<DashboardApiTab>[] = [
  { value: DASHBOARD_API_TABS.GUIDE, label: 'Guide', icon: BookOpenText },
  { value: DASHBOARD_API_TABS.API, label: 'API', icon: Code },
  { value: DASHBOARD_API_TABS.SDKS, label: 'SDKs', icon: Package },
  { value: DASHBOARD_API_TABS.MCP, label: 'MCP', icon: Robot },
]

export const DASHBOARD_API_TAB: DashboardApiTab = DASHBOARD_API_TABS.GUIDE

export const DASHBOARD_API_SDKS: DesignSystemApiLanguage[] = [
  DESIGN_SYSTEM_API_LANGUAGES.NODE,
  DESIGN_SYSTEM_API_LANGUAGES.CLI,
]

export const DASHBOARD_API_SDK_LIST: DesignSystemApiLanguageEntry[] = DASHBOARD_API_SDKS.flatMap(
  (language) => DESIGN_SYSTEM_API_LANGUAGE_LIST.filter((entry) => entry.value === language),
)

export const DASHBOARD_API_SDK: DesignSystemApiLanguage = DESIGN_SYSTEM_API_LANGUAGES.NODE

export const DASHBOARD_API_DOCS_QUERY_KEY: string[] = ['dashboard', 'api', 'docs']

export const DASHBOARD_API_PANEL_SELECTOR: string = '[data-docs-panel]'

export const DASHBOARD_API_PANEL_TITLE: string = 'Docs'

export const DASHBOARD_API_PANEL_NOTE: string =
  'The guide, the API, the SDKs and the agent tools of this page.'

export const DASHBOARD_API_TABS_LABEL: string = 'Parts of the docs'

export const DASHBOARD_API_GUIDE_CLASS: string = 'grid grid-cols-[minmax(0,1fr)] gap-8'

export const DASHBOARD_API_GUIDE_SECTION_CLASS: string =
  'grid grid-cols-[minmax(0,1fr)] gap-4 border-t pt-6'

export const DASHBOARD_API_GUIDE_HEADING_CLASS: string =
  'text-foreground text-[15px] font-semibold leading-6'

export const DASHBOARD_API_SDKS_LABEL: string = 'Language'

export const DASHBOARD_API_DOCS_LINK: string = 'Open in the docs'

export const DASHBOARD_API_LOADING: string = 'Loading the docs'

export const DASHBOARD_API_COPY: string = 'Copy'

export const DASHBOARD_API_CLOSE: string = 'Close'

export const DASHBOARD_API_BUTTON: string = 'Docs of this page'
