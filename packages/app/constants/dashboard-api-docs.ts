import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DESIGN_SYSTEM_API_LANGUAGES } from '@/constants/design-system-api'
import { DOCS_PAGE_AUTOMATIONS } from '@/constants/docs-pages-automations'
import { DOCS_PAGE_BROADCASTS } from '@/constants/docs-pages-broadcasts'
import { DOCS_PAGE_DOMAINS } from '@/constants/docs-pages-domains'
import { DOCS_PAGE_RECEIVING } from '@/constants/docs-pages-receiving'
import { DOCS_PAGE_SENDING } from '@/constants/docs-pages-sending'
import { DOCS_PAGE_SUPPRESSIONS } from '@/constants/docs-pages-suppressions'
import { DOCS_PAGE_TEMPLATES } from '@/constants/docs-pages-templates'
import { DOCS_PAGE_WEBHOOKS } from '@/constants/docs-pages-webhooks'
import { DOCS_PAGE_CLI } from '@/constants/docs-pages-cli'
import { DOCS_PAGE_API } from '@/constants/docs-pages-api'
import { DOCS_PAGE_MCP } from '@/constants/docs-pages-mcp'
import { DOCS_PAGE_SDK } from '@/constants/docs-pages-sdk'
import { DOCS_PAGE_AUTHENTICATION } from '@/constants/docs-pages-authentication'
import type { DocsPage } from '@/types/interfaces/docs'
import type { DesignSystemApiLanguage } from '@/types/types/design-system-api'

export const DASHBOARD_API_GUIDES: Partial<Record<string, DocsPage>> = {
  [DASHBOARD_SCREENS.EMAILS]: DOCS_PAGE_SENDING,
  [DASHBOARD_SCREENS.RECEIVED]: DOCS_PAGE_RECEIVING,
  [DASHBOARD_SCREENS.SUPPRESSED]: DOCS_PAGE_SUPPRESSIONS,
  [DASHBOARD_SCREENS.BROADCASTS]: DOCS_PAGE_BROADCASTS,
  [DASHBOARD_SCREENS.BROADCAST]: DOCS_PAGE_BROADCASTS,
  [DASHBOARD_SCREENS.AUDIENCES]: DOCS_PAGE_BROADCASTS,
  [DASHBOARD_SCREENS.TEMPLATES]: DOCS_PAGE_TEMPLATES,
  [DASHBOARD_SCREENS.TEMPLATE]: DOCS_PAGE_TEMPLATES,
  [DASHBOARD_SCREENS.AUTOMATIONS]: DOCS_PAGE_AUTOMATIONS,
  [DASHBOARD_SCREENS.AUTOMATION]: DOCS_PAGE_AUTOMATIONS,
  [DASHBOARD_SCREENS.EVENTS]: DOCS_PAGE_AUTOMATIONS,
  [DASHBOARD_SCREENS.DOMAINS]: DOCS_PAGE_DOMAINS,
  [DASHBOARD_SCREENS.API_KEYS]: DOCS_PAGE_AUTHENTICATION,
  [DASHBOARD_SCREENS.WEBHOOKS]: DOCS_PAGE_WEBHOOKS,
}

export const DASHBOARD_API_LANGUAGE_PAGES: Record<DesignSystemApiLanguage, DocsPage> = {
  [DESIGN_SYSTEM_API_LANGUAGES.AGENTS]: DOCS_PAGE_MCP,
  [DESIGN_SYSTEM_API_LANGUAGES.CLI]: DOCS_PAGE_CLI,
  [DESIGN_SYSTEM_API_LANGUAGES.CURL]: DOCS_PAGE_API,
  [DESIGN_SYSTEM_API_LANGUAGES.NODE]: DOCS_PAGE_SDK,
  [DESIGN_SYSTEM_API_LANGUAGES.PYTHON]: DOCS_PAGE_SDK,
  [DESIGN_SYSTEM_API_LANGUAGES.RUBY]: DOCS_PAGE_SDK,
  [DESIGN_SYSTEM_API_LANGUAGES.GO]: DOCS_PAGE_SDK,
  [DESIGN_SYSTEM_API_LANGUAGES.PHP]: DOCS_PAGE_SDK,
  [DESIGN_SYSTEM_API_LANGUAGES.JAVA]: DOCS_PAGE_SDK,
  [DESIGN_SYSTEM_API_LANGUAGES.DOTNET]: DOCS_PAGE_SDK,
  [DESIGN_SYSTEM_API_LANGUAGES.RUST]: DOCS_PAGE_SDK,
}
