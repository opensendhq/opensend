import type { DashboardApiSection } from '@/types/interfaces/design-system-api'
import { DASHBOARD_NAMESPACES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_API_SECTIONS = (): Record<string, DashboardApiSection> => ({
  [DASHBOARD_SCREENS.EMAILS]: {
    title: m['dashboard.api.sections.emails.title'](),
    namespaces: [DASHBOARD_NAMESPACES.EMAILS],
  },
  [DASHBOARD_SCREENS.RECEIVED]: {
    title: m['dashboard.api.sections.received.title'](),
    namespaces: [DASHBOARD_NAMESPACES.INBOUND],
  },
  [DASHBOARD_SCREENS.SUPPRESSED]: {
    title: m['dashboard.api.sections.suppressed.title'](),
    namespaces: [DASHBOARD_NAMESPACES.SUPPRESSIONS],
  },
  [DASHBOARD_SCREENS.INBOXES]: {
    title: m['dashboard.api.sections.inboxes.title'](),
    namespaces: [DASHBOARD_NAMESPACES.INBOXES],
  },
  [DASHBOARD_SCREENS.INBOX]: {
    title: m['dashboard.api.sections.inbox.title'](),
    namespaces: [
      DASHBOARD_NAMESPACES.THREADS,
      DASHBOARD_NAMESPACES.DRAFTS,
      DASHBOARD_NAMESPACES.LABELS,
      DASHBOARD_NAMESPACES.INBOXES,
    ],
  },
  [DASHBOARD_SCREENS.THREAD]: {
    title: m['dashboard.api.sections.thread.title'](),
    namespaces: [
      DASHBOARD_NAMESPACES.THREADS,
      DASHBOARD_NAMESPACES.NOTES,
      DASHBOARD_NAMESPACES.DRAFTS,
    ],
  },
  [DASHBOARD_SCREENS.DRAFT]: {
    title: m['dashboard.api.sections.draft.title'](),
    namespaces: [DASHBOARD_NAMESPACES.DRAFTS],
  },
  [DASHBOARD_SCREENS.BROADCASTS]: {
    title: m['dashboard.api.sections.broadcasts.title'](),
    namespaces: [DASHBOARD_NAMESPACES.BROADCASTS],
  },
  [DASHBOARD_SCREENS.BROADCAST]: {
    title: m['dashboard.api.sections.broadcast.title'](),
    namespaces: [DASHBOARD_NAMESPACES.BROADCASTS, DASHBOARD_NAMESPACES.IMAGES],
  },
  [DASHBOARD_SCREENS.AUDIENCES]: {
    title: m['dashboard.api.sections.audiences.title'](),
    namespaces: [DASHBOARD_NAMESPACES.AUDIENCES],
  },
  [DASHBOARD_SCREENS.TEMPLATES]: {
    title: m['dashboard.api.sections.templates.title'](),
    namespaces: [DASHBOARD_NAMESPACES.TEMPLATES],
  },
  [DASHBOARD_SCREENS.TEMPLATE]: {
    title: m['dashboard.api.sections.template.title'](),
    namespaces: [DASHBOARD_NAMESPACES.TEMPLATES, DASHBOARD_NAMESPACES.IMAGES],
  },
  [DASHBOARD_SCREENS.AUTOMATIONS]: {
    title: m['dashboard.api.sections.automations.title'](),
    namespaces: [
      DASHBOARD_NAMESPACES.AUTOMATIONS,
      DASHBOARD_NAMESPACES.RUNS,
      DASHBOARD_NAMESPACES.EVENTS,
    ],
  },
  [DASHBOARD_SCREENS.AUTOMATION]: {
    title: m['dashboard.api.sections.automation.title'](),
    namespaces: [DASHBOARD_NAMESPACES.AUTOMATIONS, DASHBOARD_NAMESPACES.RUNS],
  },
  [DASHBOARD_SCREENS.EVENTS]: {
    title: m['dashboard.api.sections.events.title'](),
    namespaces: [DASHBOARD_NAMESPACES.EVENTS],
  },
  [DASHBOARD_SCREENS.METRICS]: {
    title: m['dashboard.api.sections.metrics.title'](),
    namespaces: [DASHBOARD_NAMESPACES.METRICS],
  },
  [DASHBOARD_SCREENS.DOMAINS]: {
    title: m['dashboard.api.sections.domains.title'](),
    namespaces: [DASHBOARD_NAMESPACES.DOMAINS],
  },
  [DASHBOARD_SCREENS.API_KEYS]: {
    title: m['dashboard.api.sections.apiKeys.title'](),
    namespaces: [DASHBOARD_NAMESPACES.API_KEYS],
  },
  [DASHBOARD_SCREENS.WEBHOOKS]: {
    title: m['dashboard.api.sections.webhooks.title'](),
    namespaces: [DASHBOARD_NAMESPACES.WEBHOOKS],
  },
  [DASHBOARD_SCREENS.LOGS]: {
    title: m['dashboard.api.sections.logs.title'](),
    namespaces: [DASHBOARD_NAMESPACES.LOGS],
  },
  [DASHBOARD_SCREENS.LOG]: {
    title: m['dashboard.api.sections.log.title'](),
    namespaces: [DASHBOARD_NAMESPACES.LOGS],
  },
  [DASHBOARD_SCREENS.SETTINGS]: {
    title: m['dashboard.api.sections.settings.title'](),
    namespaces: [
      DASHBOARD_NAMESPACES.WORKSPACE,
      DASHBOARD_NAMESPACES.MEMBERS,
      DASHBOARD_NAMESPACES.SERVER,
    ],
  },
  [DASHBOARD_SCREENS.PROFILE]: {
    title: m['dashboard.api.sections.profile.title'](),
    namespaces: [DASHBOARD_NAMESPACES.ACCOUNT],
  },
})

export const DASHBOARD_API_PANEL_SELECTOR: string = '[data-docs-panel]'

export const DASHBOARD_API_BUTTON = (): string => m['dashboard.api.button']()
