import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import type { DashboardScreen } from '@/types/types/dashboard'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_PAGE_TITLES: Record<DashboardScreen, () => string> = {
  [DASHBOARD_SCREENS.EMAILS]: () => m['dashboard.titles.pageTitles.emails'](),
  [DASHBOARD_SCREENS.EMAIL]: () => m['dashboard.titles.pageTitles.email'](),
  [DASHBOARD_SCREENS.INBOXES]: () => m['dashboard.titles.pageTitles.inboxes'](),
  [DASHBOARD_SCREENS.INBOX]: () => m['dashboard.titles.pageTitles.inbox'](),
  [DASHBOARD_SCREENS.THREAD]: () => m['dashboard.titles.pageTitles.thread'](),
  [DASHBOARD_SCREENS.DRAFT]: () => m['dashboard.titles.pageTitles.draft'](),
  [DASHBOARD_SCREENS.BROADCASTS]: () => m['dashboard.titles.pageTitles.broadcasts'](),
  [DASHBOARD_SCREENS.AUDIENCES]: () => m['dashboard.titles.pageTitles.audiences'](),
  [DASHBOARD_SCREENS.TEMPLATES]: () => m['dashboard.titles.pageTitles.templates'](),
  [DASHBOARD_SCREENS.AUTOMATIONS]: () => m['dashboard.titles.pageTitles.automations'](),
  [DASHBOARD_SCREENS.AUTOMATION]: () => m['dashboard.titles.pageTitles.automation'](),
  [DASHBOARD_SCREENS.EVENTS]: () => m['dashboard.titles.pageTitles.events'](),
  [DASHBOARD_SCREENS.METRICS]: () => m['dashboard.titles.pageTitles.metrics'](),
  [DASHBOARD_SCREENS.DOMAINS]: () => m['dashboard.titles.pageTitles.domains'](),
  [DASHBOARD_SCREENS.DOMAIN]: () => m['dashboard.titles.pageTitles.domain'](),
  [DASHBOARD_SCREENS.API_KEYS]: () => m['dashboard.titles.pageTitles.apiKeys'](),
  [DASHBOARD_SCREENS.WEBHOOKS]: () => m['dashboard.titles.pageTitles.webhooks'](),
  [DASHBOARD_SCREENS.LOGS]: () => m['dashboard.titles.pageTitles.logs'](),
  [DASHBOARD_SCREENS.SETTINGS]: () => m['dashboard.titles.pageTitles.settings'](),
  [DASHBOARD_SCREENS.PROFILE]: () => m['dashboard.titles.pageTitles.profile'](),
  [DASHBOARD_SCREENS.RECEIVED]: () => m['dashboard.titles.pageTitles.received'](),
  [DASHBOARD_SCREENS.SUPPRESSED]: () => m['dashboard.titles.pageTitles.suppressed'](),
  [DASHBOARD_SCREENS.RECEIVED_EMAIL]: () => m['dashboard.titles.pageTitles.receivedEmail'](),
  [DASHBOARD_SCREENS.AUDIENCE]: () => m['dashboard.titles.pageTitles.audience'](),
  [DASHBOARD_SCREENS.TEMPLATE]: () => m['dashboard.titles.pageTitles.template'](),
  [DASHBOARD_SCREENS.BROADCAST]: () => m['dashboard.titles.pageTitles.broadcast'](),
  [DASHBOARD_SCREENS.LOG]: () => m['dashboard.titles.pageTitles.log'](),
}
