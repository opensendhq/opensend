import type { SiteLegalSection } from '@/types/interfaces/site-legal'
import { docsList, docsText } from '@/constants/docs'
import { PRODUCT_SUPPORT_EMAIL } from '@repo/api/constants/product-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'

export const siteAccessibilitySections = (): SiteLegalSection[] => [
  {
    id: 'what-we-do',
    title: m['site.accessibility.doTitle'](),
    blocks: [
      docsList(
        m['site.accessibility.doKeyboard'](),
        m['site.accessibility.doComponents'](),
        m['site.accessibility.doLabels'](),
        m['site.accessibility.doMotion'](),
        m['site.accessibility.doThemes'](),
      ),
    ],
  },
  {
    id: 'where-it-runs',
    title: m['site.accessibility.runsTitle'](),
    blocks: [docsText(m['site.accessibility.runsText']())],
  },
  {
    id: 'known-limits',
    title: m['site.accessibility.limitsTitle'](),
    blocks: [
      docsList(
        m['site.accessibility.limitsAudit'](),
        m['site.accessibility.limitsReaders'](),
        m['site.accessibility.limitsEmails'](),
      ),
    ],
  },
  {
    id: 'tell-us',
    title: m['site.accessibility.tellTitle'](),
    blocks: [docsText(m['site.accessibility.tellText']({ email: PRODUCT_SUPPORT_EMAIL }))],
    links: [{ id: 'support', label: m['site.accessibility.tellLink'](), to: APP_PATHS.SUPPORT }],
  },
]
