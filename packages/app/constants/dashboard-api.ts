import {
  DESIGN_SYSTEM_API_LANGUAGE_LIST,
  DESIGN_SYSTEM_API_LANGUAGES,
} from '@/constants/design-system-api'
import type {
  DashboardApiTabs,
  DesignSystemApiLanguageEntry,
} from '@/types/interfaces/design-system-api'
import type { DashboardApiTab, DesignSystemApiLanguage } from '@/types/types/design-system-api'
import { BookOpenText, Code, Package } from '@phosphor-icons/react'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import type { PageTabItem } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'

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
  {
    value: DASHBOARD_API_TABS.MCP,
    label: m['dashboard.api.tabItems.mcp.label'](),
    icon: BRAND_ICONS.MCP,
  },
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
