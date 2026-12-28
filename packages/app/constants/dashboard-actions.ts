import {
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import type { DashboardAction } from '@/types/interfaces/dashboard-actions'
import type { DashboardScreen } from '@/types/types/dashboard'
import { PaperPlaneTilt, Plus } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_CREATE_PARAM: string = 'new'

export const DASHBOARD_ACTION_KEYS: string = 'n'

export const DASHBOARD_ACTIONS: DashboardAction[] = [
  {
    screen: DASHBOARD_SCREENS.EMAILS,
    label: () => m['dashboard.actions.actions.emails.label'](),
    icon: PaperPlaneTilt,
  },
  {
    screen: DASHBOARD_SCREENS.INBOXES,
    label: () => m['dashboard.actions.actions.inboxes.label'](),
    icon: Plus,
  },
  {
    screen: DASHBOARD_SCREENS.BROADCASTS,
    label: () => m['dashboard.actions.actions.broadcasts.label'](),
    icon: Plus,
  },
  {
    screen: DASHBOARD_SCREENS.AUDIENCES,
    label: () => m['dashboard.actions.actions.audiences.label'](),
    icon: Plus,
  },
  {
    screen: DASHBOARD_SCREENS.TEMPLATES,
    label: () => m['dashboard.actions.actions.templates.label'](),
    icon: Plus,
  },
  {
    screen: DASHBOARD_SCREENS.AUTOMATIONS,
    label: () => m['dashboard.actions.actions.automations.label'](),
    icon: Plus,
  },
  {
    screen: DASHBOARD_SCREENS.EVENTS,
    label: () => m['dashboard.actions.actions.events.label'](),
    icon: PaperPlaneTilt,
  },
  {
    screen: DASHBOARD_SCREENS.DOMAINS,
    label: () => m['dashboard.actions.actions.domains.label'](),
    icon: Plus,
  },
  {
    screen: DASHBOARD_SCREENS.API_KEYS,
    label: () => m['dashboard.actions.actions.apiKeys.label'](),
    icon: Plus,
  },
  {
    screen: DASHBOARD_SCREENS.WEBHOOKS,
    label: () => m['dashboard.actions.actions.webhooks.label'](),
    icon: Plus,
  },
  {
    screen: DASHBOARD_SCREENS.SUPPRESSED,
    label: () => m['dashboard.actions.actions.suppressed.label'](),
    icon: Plus,
  },
]

export const dashboardAction = (
  screen: DashboardScreen,
): DashboardAction | undefined =>
  DASHBOARD_ACTIONS.find((action) => action.screen === screen)

export const dashboardCreatePath = (screen: DashboardScreen): string =>
  `${dashboardPath(screen)}?${DASHBOARD_CREATE_PARAM}=1`
