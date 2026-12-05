import { docsList, docsText } from '@/constants/docs'
import type { SiteLegalSection } from '@/types/interfaces/site-legal'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME, PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export const siteTermsSections = (): SiteLegalSection[] => [
  {
    id: 'service',
    title: m['site.terms.serviceTitle'](),
    blocks: [
      docsText(m['site.terms.serviceWhat']({ product: PRODUCT_NAME })),
      docsText(m['site.terms.serviceSelf']()),
    ],
  },
  {
    id: 'account',
    title: m['site.terms.accountTitle'](),
    blocks: [
      docsText(m['site.terms.accountSignIn']()),
      docsList(
        m['site.terms.accountYours'](),
        m['site.terms.accountKeys'](),
        m['site.terms.accountPeople'](),
      ),
      docsText(m['site.terms.accountDocs']()),
    ],
  },
  {
    id: 'use',
    title: m['site.terms.useTitle'](),
    blocks: [
      docsText(m['site.terms.useConsent']()),
      docsList(
        m['site.terms.useLists'](),
        m['site.terms.useUnsubscribe'](),
        m['site.terms.useSuppressed'](),
        m['site.terms.useDeceive'](),
      ),
      docsText(m['site.terms.useRefused']()),
      docsText(m['site.terms.useDocs']()),
    ],
  },
  {
    id: 'plans',
    title: m['site.terms.plansTitle'](),
    blocks: [
      docsText(m['site.terms.plansWhere']()),
      docsList(
        m['site.terms.plansPolar']({ product: PRODUCT_NAME }),
        m['site.terms.plansChange'](),
        m['site.terms.plansCancel'](),
        m['site.terms.plansCount'](),
      ),
    ],
    links: [{ id: 'pricing', label: m['site.terms.plansLink'](), to: APP_PATHS.PRICING }],
  },
  {
    id: 'content',
    title: m['site.terms.contentTitle'](),
    blocks: [
      docsText(m['site.terms.contentYours']()),
      docsText(m['site.terms.contentUse']()),
    ],
    links: [{ id: 'privacy', label: m['site.terms.contentLink'](), to: APP_PATHS.PRIVACY }],
  },
  {
    id: 'closing',
    title: m['site.terms.closingTitle'](),
    blocks: [
      docsList(
        m['site.terms.closingOwner'](),
        m['site.terms.closingPaid'](),
        m['site.terms.closingGone'](),
      ),
    ],
  },
  {
    id: 'self',
    title: m['site.terms.selfTitle'](),
    blocks: [
      docsText(m['site.terms.selfCopy']()),
      docsText(m['site.terms.selfLicence']()),
      docsText(m['site.terms.selfSending']({ platform: APP_NAME })),
    ],
    links: [
      { id: 'self-host', label: m['site.terms.selfLink'](), to: APP_PATHS.SELF_HOST },
      { id: 'repository', label: m['site.terms.selfRepository'](), href: PRODUCT_REPOSITORY_URL },
    ],
  },
  {
    id: 'changes',
    title: m['site.terms.changesTitle'](),
    blocks: [
      docsText(m['site.terms.changesDraft']()),
      docsText(m['site.terms.changesNotice']()),
    ],
  },
  {
    id: 'missing',
    title: m['site.terms.missingTitle'](),
    blocks: [docsText(m['site.terms.missingLine']())],
  },
]
