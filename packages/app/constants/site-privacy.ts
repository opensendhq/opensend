import {
  DASHBOARD_THREAD_EXCERPT_MAX,
  DASHBOARD_TRASH_DAYS,
} from '@repo/api/constants/dashboard-inboxes'
import { DASHBOARD_INBOUND_BODY_MAX } from '@repo/api/constants/dashboard-platform'
import { DASHBOARD_HOUSEKEEPING } from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_COLLECTIONS } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_SESSION_SECONDS } from '@repo/api/constants/dashboard'
import { DASHBOARD_TWO_FACTOR_PENDING_MINUTES } from '@repo/api/constants/dashboard-two-factor'
import { DASHBOARD_WRITING_EMAILS } from '@repo/api/constants/dashboard-inbox-agent'
import { DASHBOARD_CHATS_KEPT } from '@repo/api/constants/dashboard-ask'
import { DASHBOARD_ASK_BATCH_MAX } from '@repo/api/constants/dashboard-ask-files'
import { DASHBOARD_CAP_SENDS_KEPT } from '@repo/api/constants/dashboard-automations'
import type { SiteLegalSection } from '@/types/interfaces/site-legal'
import { SITE_MS_PER_DAY, SITE_MS_PER_HOUR } from '@/constants/site'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { docsList, docsTable, docsText } from '@/constants/docs'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { m } from '@repo/messages/paraglide/messages'
import { formatBytes } from '@repo/ui/lib/files'

export const SITE_PRIVACY_DAYS_FROM: number = 2

export const SITE_PRIVACY_SECONDS_PER_DAY: number = 86_400

export const SITE_PRIVACY_GOOGLE_DATA_POLICY_URL: string =
  'https://developers.google.com/terms/api-services-user-data-policy'

export const SITE_PRIVACY_GOOGLE_PRIVACY_URL: string = 'https://policies.google.com/privacy'

export const SITE_PRIVACY_GITHUB_PRIVACY_URL: string =
  'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement'

export const SITE_PRIVACY_LINK_PRIVACY_URL: string = 'https://link.com/privacy'

export const SITE_PRIVACY_GOOGLE_ACCESS_URL: string = 'https://myaccount.google.com/connections'

export const SITE_PRIVACY_GITHUB_ACCESS_URL: string = 'https://github.com/settings/applications'

export const SITE_PRIVACY_MICROSOFT_PRIVACY_URL: string = 'https://www.microsoft.com/privacy/privacystatement'

export const SITE_PRIVACY_HOTJAR_PRIVACY_URL: string = 'https://www.hotjar.com/legal/policies/privacy/'

export const SITE_PRIVACY_KEPT_LABELS: Record<string, () => string> = {
  [DASHBOARD_COLLECTIONS.IDEMPOTENCY]: () => m['site.privacy.keptIdempotency'](),
  [DASHBOARD_COLLECTIONS.THROTTLES]: () => m['site.privacy.keptThrottles'](),
  [DASHBOARD_COLLECTIONS.PLATFORM_EVENTS]: () => m['site.privacy.keptPlatformEvents'](),
  [DASHBOARD_COLLECTIONS.USAGE_REPORTS]: () => m['site.privacy.keptUsage'](),
  [DASHBOARD_COLLECTIONS.NOTICES]: () => m['site.privacy.keptNotices'](),
  [DASHBOARD_COLLECTIONS.VISITS]: () => m['site.privacy.keptVisits'](),
  [DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS]: () => m['site.privacy.keptOrders'](),
  [DASHBOARD_COLLECTIONS.SYSTEM_MAILS]: () => m['site.privacy.keptSystemMails'](),
  [DASHBOARD_COLLECTIONS.SYSTEM_MAIL_EVENTS]: () => m['site.privacy.keptSystemMailEvents'](),
}

const countOf = (value: number): string => new Intl.NumberFormat(getLocale()).format(value)

const keptFor = (ageMs: number): string => {
  const days = ageMs / SITE_MS_PER_DAY

  return days >= SITE_PRIVACY_DAYS_FROM
    ? m['site.privacy.keptDays']({ count: days })
    : m['site.privacy.keptHours']({ count: ageMs / SITE_MS_PER_HOUR })
}

const keptRows = (): string[][] => [
  ...DASHBOARD_HOUSEKEEPING.flatMap((rule) => {
    const label = SITE_PRIVACY_KEPT_LABELS[rule.collection]

    return label ? [[label(), keptFor(rule.ageMs)]] : []
  }),
  [m['site.privacy.keptTrash'](), keptFor(DASHBOARD_TRASH_DAYS * SITE_MS_PER_DAY)],
]

export const sitePrivacySections = (): SiteLegalSection[] => [
  {
    id: 'who',
    title: m['site.privacy.whoTitle'](),
    blocks: [
      docsText(m['site.privacy.whoLine']({ product: PRODUCT_NAME })),
      docsText(m['site.privacy.whoWorkspace']()),
      docsText(m['site.privacy.whoReader']({ product: PRODUCT_NAME })),
      docsText(m['site.privacy.whoAsk']()),
    ],
    links: [
      { id: 'contact', label: m['site.privacy.contactLink'](), to: APP_PATHS.CONTACT },
      { id: 'terms', label: m['site.privacy.termsLink'](), to: APP_PATHS.TERMS },
    ],
  },
  {
    id: 'site',
    title: m['site.privacy.siteTitle'](),
    blocks: [docsText(m['site.privacy.siteRead']()), docsText(m['site.privacy.siteWhy']())],
  },
  {
    id: 'visits',
    title: m['site.privacy.visitsTitle'](),
    blocks: [
      docsText(m['site.privacy.visitsWhat']()),
      docsList(
        m['site.privacy.visitsPage'](),
        m['site.privacy.visitsNetwork'](),
        m['site.privacy.visitsDevice'](),
        m['site.privacy.visitsTab'](),
        m['site.privacy.visitsAccount'](),
      ),
      docsText(m['site.privacy.visitsBots']()),
      docsText(m['site.privacy.visitsWhy']()),
    ],
  },
  {
    id: 'activity',
    title: m['site.privacy.activityTitle'](),
    blocks: [
      docsText(m['site.privacy.activityWhat']()),
      docsList(
        m['site.privacy.activityPages'](),
        m['site.privacy.activityClicks'](),
        m['site.privacy.activityForms'](),
        m['site.privacy.activityActions'](),
      ),
      docsText(m['site.privacy.activityWith']()),
      docsText(m['site.privacy.activityNever']()),
      docsText(m['site.privacy.activityWhy']()),
    ],
  },
  {
    id: 'analytics',
    title: m['site.privacy.analyticsTitle'](),
    blocks: [
      docsText(m['site.privacy.analyticsWhat']()),
      docsText(m['site.privacy.analyticsGoogle']()),
      docsText(m['site.privacy.analyticsRecord']()),
      docsText(m['site.privacy.analyticsData']()),
      docsText(m['site.privacy.analyticsNot']()),
    ],
    links: [
      {
        id: 'google-analytics',
        label: m['site.privacy.analyticsGoogleLink'](),
        href: SITE_PRIVACY_GOOGLE_PRIVACY_URL,
      },
      {
        id: 'microsoft-clarity',
        label: m['site.privacy.analyticsMicrosoftLink'](),
        href: SITE_PRIVACY_MICROSOFT_PRIVACY_URL,
      },
      {
        id: 'hotjar',
        label: m['site.privacy.analyticsHotjarLink'](),
        href: SITE_PRIVACY_HOTJAR_PRIVACY_URL,
      },
    ],
  },
  {
    id: 'cookies',
    title: m['site.privacy.cookiesTitle'](),
    blocks: [
      docsText(m['site.privacy.cookiesIntro']()),
      docsList(
        m['site.privacy.cookiesSession']({
          days: DASHBOARD_SESSION_SECONDS / SITE_PRIVACY_SECONDS_PER_DAY,
        }),
        m['site.privacy.cookiesSignedIn'](),
        m['site.privacy.cookiesState'](),
        m['site.privacy.cookiesTwoFactor']({ minutes: DASHBOARD_TWO_FACTOR_PENDING_MINUTES }),
      ),
      docsText(m['site.privacy.cookiesAnalytics']()),
      docsText(m['site.privacy.cookiesStorage']()),
      docsText(m['site.privacy.cookiesNone']()),
      docsText(m['site.privacy.cookiesBotCheck']()),
      docsText(m['site.privacy.cookiesFiles']()),
      docsText(m['site.privacy.cookiesRequests']()),
    ],
  },
  {
    id: 'contact',
    title: m['site.privacy.contactTitle'](),
    blocks: [
      docsText(m['site.privacy.contactForm']({ platform: APP_NAME })),
      docsText(m['site.privacy.contactWhy']()),
      docsText(m['site.privacy.contactReply']()),
      docsText(m['site.privacy.contactCount']()),
    ],
  },
  {
    id: 'account',
    title: m['site.privacy.accountTitle'](),
    blocks: [
      docsList(
        m['site.privacy.accountPerson'](),
        m['site.privacy.accountSession'](),
        m['site.privacy.accountVisits'](),
        m['site.privacy.accountActivity'](),
        m['site.privacy.accountProvider'](),
        m['site.privacy.accountCode'](),
        m['site.privacy.accountEmails'](),
        m['site.privacy.accountTwoFactor'](),
        m['site.privacy.accountPrograms'](),
        m['site.privacy.accountOrders'](),
      ),
      docsText(m['site.privacy.accountPassword']()),
      docsText(m['site.privacy.accountWhy']()),
      docsText(m['site.privacy.accountWorkspace']()),
    ],
  },
  {
    id: 'sign-in',
    title: m['site.privacy.signInTitle'](),
    blocks: [
      docsText(m['site.privacy.signInAsk']()),
      docsText(m['site.privacy.signInUse']()),
      docsText(m['site.privacy.signInNever']()),
      docsText(m['site.privacy.signInGoogle']({ product: PRODUCT_NAME })),
      docsText(m['site.privacy.signInRemove']()),
    ],
    links: [
      {
        id: 'google-policy',
        label: m['site.privacy.signInPolicyLink'](),
        href: SITE_PRIVACY_GOOGLE_DATA_POLICY_URL,
      },
      {
        id: 'google-privacy',
        label: m['site.privacy.signInGooglePrivacyLink'](),
        href: SITE_PRIVACY_GOOGLE_PRIVACY_URL,
      },
      {
        id: 'github-privacy',
        label: m['site.privacy.signInGithubPrivacyLink'](),
        href: SITE_PRIVACY_GITHUB_PRIVACY_URL,
      },
      {
        id: 'google-access',
        label: m['site.privacy.signInGoogleAccessLink'](),
        href: SITE_PRIVACY_GOOGLE_ACCESS_URL,
      },
      {
        id: 'github-access',
        label: m['site.privacy.signInGithubAccessLink'](),
        href: SITE_PRIVACY_GITHUB_ACCESS_URL,
      },
    ],
  },
  {
    id: 'workspace',
    title: m['site.privacy.workspaceTitle'](),
    blocks: [
      docsText(m['site.privacy.workspaceIntro']()),
      docsList(
        m['site.privacy.workspaceSent'](),
        m['site.privacy.workspaceTest']({ platform: APP_NAME }),
        m['site.privacy.workspaceReceived']({ size: formatBytes(DASHBOARD_INBOUND_BODY_MAX) }),
        m['site.privacy.workspaceInboxes']({
          count: countOf(DASHBOARD_THREAD_EXCERPT_MAX),
          days: DASHBOARD_TRASH_DAYS,
        }),
        m['site.privacy.workspaceContacts'](),
        m['site.privacy.workspaceEvents'](),
        m['site.privacy.workspaceCap']({ count: DASHBOARD_CAP_SENDS_KEPT }),
        m['site.privacy.workspaceLogs'](),
        m['site.privacy.workspaceMembers'](),
        m['site.privacy.workspaceChats']({
          count: DASHBOARD_CHATS_KEPT,
          batch: DASHBOARD_ASK_BATCH_MAX,
        }),
        m['site.privacy.workspaceImages'](),
        m['site.privacy.workspaceImport'](),
        m['site.privacy.workspaceBuilt'](),
      ),
      docsText(m['site.privacy.workspaceWhy']()),
    ],
    links: [{ id: 'security', label: m['site.privacy.workspaceLink'](), to: APP_PATHS.SECURITY }],
  },
  {
    id: 'team',
    title: m['site.privacy.teamTitle'](),
    blocks: [
      docsText(m['site.privacy.teamWho']()),
      docsText(m['site.privacy.teamSee']()),
      docsText(m['site.privacy.teamChange']()),
      docsText(m['site.privacy.teamLog']()),
    ],
  },
  {
    id: 'tracking',
    title: m['site.privacy.trackingTitle'](),
    blocks: [
      docsText(m['site.privacy.trackingSetting']()),
      docsText(m['site.privacy.trackingEvents']()),
      docsText(m['site.privacy.trackingWhat']({ platform: APP_NAME })),
    ],
  },
  {
    id: 'others',
    title: m['site.privacy.othersTitle'](),
    blocks: [
      docsText(m['site.privacy.othersIntro']()),
      docsList(
        m['site.privacy.othersHost'](),
        m['site.privacy.othersPlatform']({ platform: APP_NAME }),
        m['site.privacy.othersDnsProvider']({ platform: APP_NAME }),
        m['site.privacy.othersMailbox'](),
        m['site.privacy.othersStripe'](),
        m['site.privacy.othersModel']({ emails: DASHBOARD_WRITING_EMAILS }),
        m['site.privacy.othersAnalytics'](),
        m['site.privacy.othersSignIn'](),
        m['site.privacy.othersBotCheck'](),
        m['site.privacy.othersLocation'](),
        m['site.privacy.othersDns'](),
        m['site.privacy.othersStars'](),
        m['site.privacy.othersStatus'](),
        m['site.privacy.othersResend'](),
        m['site.privacy.othersWebhooks'](),
        m['site.privacy.othersPrograms'](),
      ),
    ],
    links: [
      {
        id: 'link-privacy',
        label: m['site.privacy.othersStripeLink'](),
        href: SITE_PRIVACY_LINK_PRIVACY_URL,
      },
    ],
  },
  {
    id: 'where',
    title: m['site.privacy.whereTitle'](),
    blocks: [docsText(m['site.privacy.whereLine']()), docsText(m['site.privacy.whereOthers']())],
  },
  {
    id: 'kept',
    title: m['site.privacy.keptTitle'](),
    blocks: [
      docsText(m['site.privacy.keptIntro']()),
      docsTable(
        m['site.privacy.keptLabel'](),
        [m['site.privacy.keptWhat'](), m['site.privacy.keptAfter']()],
        keptRows(),
      ),
      docsText(m['site.privacy.keptRest']()),
      docsList(
        m['site.privacy.keptMail'](),
        m['site.privacy.keptAccount'](),
        m['site.privacy.keptActivity'](),
        m['site.privacy.keptSessions'](),
        m['site.privacy.keptGuesses'](),
        m['site.privacy.keptAdmin'](),
      ),
      docsText(m['site.privacy.keptBackup']()),
      docsText(m['site.privacy.keptOthers']()),
    ],
  },
  {
    id: 'grounds',
    title: m['site.privacy.groundsTitle'](),
    blocks: [
      docsText(m['site.privacy.groundsService']()),
      docsText(m['site.privacy.groundsInterest']()),
    ],
  },
  {
    id: 'rights',
    title: m['site.privacy.rightsTitle'](),
    blocks: [
      docsText(m['site.privacy.rightsLaw']()),
      docsList(
        m['site.privacy.rightsExport'](),
        m['site.privacy.removingOne'](),
        m['site.privacy.removingAll'](),
        m['site.privacy.removingAccount'](),
        m['site.privacy.rightsAsk'](),
        m['site.privacy.rightsObject'](),
        m['site.privacy.rightsComplain'](),
      ),
    ],
    links: [{ id: 'contact', label: m['site.privacy.contactLink'](), to: APP_PATHS.CONTACT }],
  },
  {
    id: 'self',
    title: m['site.privacy.selfTitle'](),
    blocks: [
      docsText(m['site.privacy.selfLine']()),
      docsText(m['site.privacy.selfNone']()),
      docsText(m['site.privacy.selfOthers']({ platform: APP_NAME })),
    ],
    links: [{ id: 'self-host', label: m['site.privacy.selfLink'](), to: APP_PATHS.SELF_HOST }],
  },
  {
    id: 'children',
    title: m['site.privacy.childrenTitle'](),
    blocks: [docsText(m['site.privacy.childrenLine']())],
  },
  {
    id: 'changes',
    title: m['site.privacy.changesTitle'](),
    blocks: [docsText(m['site.privacy.changesLine']())],
  },
]
