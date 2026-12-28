import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import type { DashboardScreenEntry } from '@/types/interfaces/dashboard'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_SCREEN_LIST: DashboardScreenEntry[] = [
  {
    id: DASHBOARD_SCREENS.EMAILS,
    title: () => m['dashboard.screens.screenList.emails.title'](),
    nav: DASHBOARD_SCREENS.EMAILS,
  },
  {
    id: DASHBOARD_SCREENS.RECEIVED,
    title: () => m['dashboard.screens.screenList.received.title'](),
    nav: DASHBOARD_SCREENS.EMAILS,
  },
  {
    id: DASHBOARD_SCREENS.SUPPRESSED,
    title: () => m['dashboard.screens.screenList.suppressed.title'](),
    nav: DASHBOARD_SCREENS.EMAILS,
  },
  {
    id: DASHBOARD_SCREENS.RECEIVED_EMAIL,
    title: () => m['dashboard.screens.screenList.receivedEmail.title'](),
    parent: DASHBOARD_SCREENS.RECEIVED,
    nav: DASHBOARD_SCREENS.EMAILS,
  },
  {
    id: DASHBOARD_SCREENS.EMAIL,
    title: () => m['dashboard.screens.screenList.email.title'](),
    parent: DASHBOARD_SCREENS.EMAILS,
    nav: DASHBOARD_SCREENS.EMAILS,
  },
  {
    id: DASHBOARD_SCREENS.INBOXES,
    title: () => m['dashboard.screens.screenList.inboxes.title'](),
    nav: DASHBOARD_SCREENS.INBOXES,
  },
  {
    id: DASHBOARD_SCREENS.INBOX,
    title: () => m['dashboard.screens.screenList.inbox.title'](),
    parent: DASHBOARD_SCREENS.INBOXES,
    nav: DASHBOARD_SCREENS.INBOXES,
  },
  {
    id: DASHBOARD_SCREENS.THREAD,
    title: () => m['dashboard.screens.screenList.thread.title'](),
    parent: DASHBOARD_SCREENS.INBOXES,
    nav: DASHBOARD_SCREENS.INBOXES,
  },
  {
    id: DASHBOARD_SCREENS.DRAFT,
    title: () => m['dashboard.screens.screenList.draft.title'](),
    parent: DASHBOARD_SCREENS.INBOXES,
    nav: DASHBOARD_SCREENS.INBOXES,
  },
  {
    id: DASHBOARD_SCREENS.BROADCASTS,
    title: () => m['dashboard.screens.screenList.broadcasts.title'](),
    nav: DASHBOARD_SCREENS.BROADCASTS,
  },
  {
    id: DASHBOARD_SCREENS.BROADCAST,
    title: () => m['dashboard.screens.screenList.broadcast.title'](),
    parent: DASHBOARD_SCREENS.BROADCASTS,
    nav: DASHBOARD_SCREENS.BROADCASTS,
  },
  {
    id: DASHBOARD_SCREENS.AUDIENCES,
    title: () => m['dashboard.screens.screenList.audiences.title'](),
    nav: DASHBOARD_SCREENS.AUDIENCES,
  },
  {
    id: DASHBOARD_SCREENS.TEMPLATE,
    title: () => m['dashboard.screens.screenList.template.title'](),
    parent: DASHBOARD_SCREENS.TEMPLATES,
    nav: DASHBOARD_SCREENS.TEMPLATES,
  },
  {
    id: DASHBOARD_SCREENS.AUDIENCE,
    title: () => m['dashboard.screens.screenList.audience.title'](),
    parent: DASHBOARD_SCREENS.AUDIENCES,
    nav: DASHBOARD_SCREENS.AUDIENCES,
  },
  {
    id: DASHBOARD_SCREENS.TEMPLATES,
    title: () => m['dashboard.screens.screenList.templates.title'](),
    nav: DASHBOARD_SCREENS.TEMPLATES,
  },
  {
    id: DASHBOARD_SCREENS.AUTOMATIONS,
    title: () => m['dashboard.screens.screenList.automations.title'](),
    nav: DASHBOARD_SCREENS.AUTOMATIONS,
  },
  {
    id: DASHBOARD_SCREENS.AUTOMATION,
    title: () => m['dashboard.screens.screenList.automation.title'](),
    parent: DASHBOARD_SCREENS.AUTOMATIONS,
    nav: DASHBOARD_SCREENS.AUTOMATIONS,
  },
  {
    id: DASHBOARD_SCREENS.EVENTS,
    title: () => m['dashboard.screens.screenList.events.title'](),
    nav: DASHBOARD_SCREENS.AUTOMATIONS,
  },
  {
    id: DASHBOARD_SCREENS.DOMAINS,
    title: () => m['dashboard.screens.screenList.domains.title'](),
    nav: DASHBOARD_SCREENS.DOMAINS,
  },
  {
    id: DASHBOARD_SCREENS.DOMAIN,
    title: () => m['dashboard.screens.screenList.domain.title'](),
    parent: DASHBOARD_SCREENS.DOMAINS,
    nav: DASHBOARD_SCREENS.DOMAINS,
  },
  {
    id: DASHBOARD_SCREENS.API_KEYS,
    title: () => m['dashboard.screens.screenList.apiKeys.title'](),
    nav: DASHBOARD_SCREENS.API_KEYS,
  },
  {
    id: DASHBOARD_SCREENS.WEBHOOKS,
    title: () => m['dashboard.screens.screenList.webhooks.title'](),
    nav: DASHBOARD_SCREENS.WEBHOOKS,
  },
  {
    id: DASHBOARD_SCREENS.LOGS,
    title: () => m['dashboard.screens.screenList.logs.title'](),
    nav: DASHBOARD_SCREENS.LOGS,
  },
  {
    id: DASHBOARD_SCREENS.LOG,
    title: () => m['dashboard.screens.screenList.log.title'](),
    parent: DASHBOARD_SCREENS.LOGS,
    nav: DASHBOARD_SCREENS.LOGS,
  },
  {
    id: DASHBOARD_SCREENS.METRICS,
    title: () => m['dashboard.screens.screenList.metrics.title'](),
    nav: DASHBOARD_SCREENS.METRICS,
  },
  {
    id: DASHBOARD_SCREENS.SETTINGS,
    title: () => m['dashboard.screens.screenList.settings.title'](),
    nav: DASHBOARD_SCREENS.SETTINGS,
  },
  {
    id: DASHBOARD_SCREENS.PROFILE,
    title: () => m['dashboard.screens.screenList.profile.title'](),
    nav: DASHBOARD_SCREENS.PROFILE,
  },
]
