import { DASHBOARD_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { SITE_ASK_PATH } from '@/constants/site-ask'
import { siteContactPath } from '@/constants/site-contact-path'
import { homepageLargestEmails } from '@/lib/homepage-pricing'
import { SITE_ISSUES_URL } from '@/constants/site-repository-paths'
import type { SiteSignpost } from '@/types/interfaces/site-signposts'
import { Bug, ChartBar, CreditCard, Lifebuoy, ShieldCheck, Sparkle } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_SUPPORT_TOPICS } from '@repo/api/constants/dashboard-support'
import { PRODUCT_NAME, PRODUCT_SUPPORT_EMAIL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_CONTACT_ROUTES: SiteSignpost[] = [
  {
    id: 'bug',
    icon: Bug,
    label: () => m['site.contact.bugLabel'](),
    title: () => m['site.contact.bugTitle'](),
    lede: () => m['site.contact.bugLine'](),
    action: () => m['site.contact.bugAction'](),
    href: SITE_ISSUES_URL,
  },
  {
    id: 'security',
    icon: ShieldCheck,
    label: () => m['site.contact.securityLabel'](),
    title: () => m['site.contact.securityTitle'](),
    lede: () => m['site.contact.securityLine'](),
    action: () => m['site.contact.securityAction'](),
    to: siteContactPath(DASHBOARD_SUPPORT_TOPICS.SECURITY),
  },
  {
    id: 'workspace',
    icon: Sparkle,
    label: () => m['site.contact.workspaceLabel'](),
    title: () => m['site.contact.workspaceTitle'](),
    lede: () => m['site.contact.workspaceLine'](),
    action: () => m['site.contact.workspaceAction'](),
    to: SITE_ASK_PATH,
  },
  {
    id: 'broken',
    icon: Lifebuoy,
    label: () => m['site.contact.brokenLabel'](),
    title: () => m['site.contact.brokenTitle'](),
    lede: () => m['site.contact.brokenLine'](),
    action: () => m['site.contact.brokenAction'](),
    to: APP_PATHS.SUPPORT,
  },
  {
    id: 'bill',
    icon: CreditCard,
    label: () => m['site.contact.billLabel'](),
    title: () => m['site.contact.billTitle'](),
    lede: () => m['site.contact.billLine'](),
    action: () => m['site.contact.billAction'](),
    to: `${DASHBOARD_SURFACE_ORIGIN}${APP_PATHS.DASHBOARD_SETTINGS}`,
  },
  {
    id: 'volume',
    icon: ChartBar,
    label: () => m['site.contact.volumeLabel'](),
    title: () => m['site.contact.volumeTitle'](),
    lede: () => m['site.contact.volumeLine']({ count: homepageLargestEmails() }),
    action: () => m['site.contact.volumeAction'](),
    to: siteContactPath(DASHBOARD_SUPPORT_TOPICS.SALES),
  },
]

export const siteContactQuestions = (): FaqEntry[] => [
  {
    q: m['site.contact.formQ'](),
    a: m['site.contact.formA']({ product: PRODUCT_NAME, email: PRODUCT_SUPPORT_EMAIL }),
  },
  {
    q: m['site.contact.volumeQ'](),
    a: m['site.contact.volumeA']({ count: homepageLargestEmails() }),
  },
  { q: m['site.contact.peopleQ'](), a: m['site.contact.peopleA']() },
  { q: m['site.contact.answerQ'](), a: m['site.contact.answerA']() },
]
