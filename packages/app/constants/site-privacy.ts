import { docsList, docsTable, docsText } from '@/constants/docs'
import { SITE_MS_PER_DAY, SITE_MS_PER_HOUR } from '@/constants/site'
import type { SiteLegalSection } from '@/types/interfaces/site-legal'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_CHATS_KEPT } from '@repo/api/constants/dashboard-ask'
import { DASHBOARD_HOUSEKEEPING } from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_INBOUND_BODY_MAX } from '@repo/api/constants/dashboard-platform'
import { DASHBOARD_COLLECTIONS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { formatBytes } from '@repo/ui/lib/files'

export const SITE_PRIVACY_DAYS_FROM: number = 2

export const SITE_PRIVACY_KEPT_LABELS: Record<string, () => string> = {
  [DASHBOARD_COLLECTIONS.IDEMPOTENCY]: () => m['site.privacy.keptIdempotency'](),
  [DASHBOARD_COLLECTIONS.THROTTLES]: () => m['site.privacy.keptThrottles'](),
  [DASHBOARD_COLLECTIONS.PLATFORM_EVENTS]: () => m['site.privacy.keptPlatformEvents'](),
  [DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES]: () => m['site.privacy.keptDeliveries'](),
  [DASHBOARD_COLLECTIONS.EVENT_LOGS]: () => m['site.privacy.keptEventLogs'](),
  [DASHBOARD_COLLECTIONS.USAGE_REPORTS]: () => m['site.privacy.keptUsage'](),
}

const keptFor = (ageMs: number): string => {
  const days = ageMs / SITE_MS_PER_DAY

  return days >= SITE_PRIVACY_DAYS_FROM
    ? m['site.privacy.keptDays']({ count: days })
    : m['site.privacy.keptHours']({ count: ageMs / SITE_MS_PER_HOUR })
}

const keptRows = (): string[][] =>
  DASHBOARD_HOUSEKEEPING.flatMap((rule) => {
    const label = SITE_PRIVACY_KEPT_LABELS[rule.collection]

    return label ? [[label(), keptFor(rule.ageMs)]] : []
  })

export const sitePrivacySections = (): SiteLegalSection[] => [
  {
    id: 'account',
    title: m['site.privacy.accountTitle'](),
    blocks: [
      docsList(
        m['site.privacy.accountPerson'](),
        m['site.privacy.accountSession'](),
        m['site.privacy.accountProvider'](),
        m['site.privacy.accountCode'](),
      ),
      docsText(m['site.privacy.accountPassword']()),
    ],
  },
  {
    id: 'workspace',
    title: m['site.privacy.workspaceTitle'](),
    blocks: [
      docsText(m['site.privacy.workspaceIntro']()),
      docsList(
        m['site.privacy.workspaceSent'](),
        m['site.privacy.workspaceReceived']({ size: formatBytes(DASHBOARD_INBOUND_BODY_MAX) }),
        m['site.privacy.workspaceContacts'](),
        m['site.privacy.workspaceEvents'](),
        m['site.privacy.workspaceLogs'](),
        m['site.privacy.workspaceMembers'](),
        m['site.privacy.workspaceChats']({ count: DASHBOARD_CHATS_KEPT }),
        m['site.privacy.workspaceImages'](),
        m['site.privacy.workspaceBuilt'](),
      ),
    ],
    links: [{ id: 'security', label: m['site.privacy.workspaceLink'](), to: APP_PATHS.SECURITY }],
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
    ],
  },
  {
    id: 'others',
    title: m['site.privacy.othersTitle'](),
    blocks: [
      docsList(
        m['site.privacy.othersHost'](),
        m['site.privacy.othersPlatform']({ platform: APP_NAME }),
        m['site.privacy.othersPolar'](),
        m['site.privacy.othersModel'](),
        m['site.privacy.othersSignIn'](),
        m['site.privacy.othersDns'](),
      ),
    ],
  },
  {
    id: 'cookies',
    title: m['site.privacy.cookiesTitle'](),
    blocks: [
      docsList(
        m['site.privacy.cookiesSession'](),
        m['site.privacy.cookiesSignedIn'](),
        m['site.privacy.cookiesState'](),
        m['site.privacy.cookiesStorage'](),
      ),
      docsText(m['site.privacy.cookiesNone']()),
      docsText(m['site.privacy.cookiesRequests']()),
    ],
  },
  {
    id: 'tracking',
    title: m['site.privacy.trackingTitle'](),
    blocks: [
      docsText(m['site.privacy.trackingSetting']()),
      docsText(m['site.privacy.trackingEvents']()),
    ],
  },
  {
    id: 'removing',
    title: m['site.privacy.removingTitle'](),
    blocks: [
      docsList(
        m['site.privacy.removingOne'](),
        m['site.privacy.removingAll'](),
        m['site.privacy.removingAccount'](),
      ),
    ],
  },
  {
    id: 'self',
    title: m['site.privacy.selfTitle'](),
    blocks: [docsText(m['site.privacy.selfLine']({ platform: APP_NAME }))],
    links: [{ id: 'self-host', label: m['site.privacy.selfLink'](), to: APP_PATHS.SELF_HOST }],
  },
  {
    id: 'missing',
    title: m['site.privacy.missingTitle'](),
    blocks: [docsText(m['site.privacy.missingLine']())],
    links: [{ id: 'terms', label: m['site.privacy.missingLink'](), to: APP_PATHS.TERMS }],
  },
]
