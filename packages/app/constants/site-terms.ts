import type { SiteLegalSection } from '@/types/interfaces/site-legal'
import { PRODUCT_NAME, PRODUCT_SUPPORT_EMAIL } from '@repo/api/constants/product-config'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { docsList, docsText } from '@/constants/docs'

export const SITE_TERMS_BUYERS_URL: string = 'https://link.com/terms#sold-through-link-terms'

export const SITE_TERMS_REFUNDS_URL: string =
  'https://support.link.com/questions/requesting-a-refund-for-a-sold-through-link-payment'

export const siteTermsSections = (): SiteLegalSection[] => [
  {
    id: 'who',
    title: m['site.terms.whoTitle'](),
    blocks: [
      docsText(m['site.terms.whoLine']({ product: PRODUCT_NAME })),
      docsText(m['site.terms.whoAccept']()),
    ],
    links: [{ id: 'contact', label: m['site.terms.contactLink'](), to: APP_PATHS.CONTACT }],
  },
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
      docsText(m['site.terms.useLaws']()),
      docsText(m['site.terms.useRefused']({ platform: APP_NAME })),
      docsText(m['site.terms.useDocs']()),
    ],
  },
  {
    id: 'plans',
    title: m['site.terms.plansTitle'](),
    blocks: [
      docsText(m['site.terms.plansWhere']()),
      docsList(
        m['site.terms.plansPayment']({ product: PRODUCT_NAME }),
        m['site.terms.plansPrices'](),
        m['site.terms.plansSeller'](),
        m['site.terms.plansChange'](),
        m['site.terms.plansSwitch'](),
        m['site.terms.plansCancel'](),
        m['site.terms.plansRefund']({ email: PRODUCT_SUPPORT_EMAIL }),
        m['site.terms.plansEnd'](),
        m['site.terms.plansCount'](),
        m['site.terms.plansExtra'](),
      ),
    ],
    links: [
      { id: 'pricing', label: m['site.terms.plansLink'](), to: APP_PATHS.PRICING },
      { id: 'buyers', label: m['site.terms.plansSellerLink'](), href: SITE_TERMS_BUYERS_URL },
      { id: 'refunds', label: m['site.terms.plansRefundLink'](), href: SITE_TERMS_REFUNDS_URL },
    ],
  },
  {
    id: 'content',
    title: m['site.terms.contentTitle'](),
    blocks: [docsText(m['site.terms.contentYours']()), docsText(m['site.terms.contentUse']())],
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
      docsText(m['site.terms.closingAccount']()),
    ],
    links: [{ id: 'contact', label: m['site.terms.contactLink'](), to: APP_PATHS.CONTACT }],
  },
  {
    id: 'self',
    title: m['site.terms.selfTitle'](),
    blocks: [
      docsText(m['site.terms.selfCopy']()),
      docsText(m['site.terms.selfLicence']()),
      docsText(m['site.terms.selfSending']({ platform: APP_NAME })),
    ],
    links: [{ id: 'self-host', label: m['site.terms.selfLink'](), to: APP_PATHS.SELF_HOST }],
  },
  {
    id: 'warranty',
    title: m['site.terms.warrantyTitle'](),
    blocks: [
      docsText(m['site.terms.warrantyAsIs']({ product: PRODUCT_NAME })),
      docsText(m['site.terms.warrantyNone']()),
      docsText(m['site.terms.warrantyDescribed']()),
      docsText(m['site.terms.warrantyAssistant']()),
    ],
  },
  {
    id: 'liability',
    title: m['site.terms.liabilityTitle'](),
    blocks: [
      docsText(m['site.terms.liabilityNone']({ product: PRODUCT_NAME })),
      docsText(m['site.terms.liabilityLaw']({ product: PRODUCT_NAME })),
      docsText(m['site.terms.liabilityPeople']({ product: PRODUCT_NAME })),
    ],
  },
  {
    id: 'law',
    title: m['site.terms.lawTitle'](),
    blocks: [
      docsText(m['site.terms.lawEvery']()),
      docsText(m['site.terms.lawRights']()),
      docsText(m['site.terms.lawRest']()),
    ],
  },
  {
    id: 'changes',
    title: m['site.terms.changesTitle'](),
    blocks: [docsText(m['site.terms.changesWhere']()), docsText(m['site.terms.changesApply']())],
  },
]
