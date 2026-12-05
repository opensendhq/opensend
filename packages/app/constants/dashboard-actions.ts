import {
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import type { DashboardAction } from '@/types/interfaces/dashboard-actions'
import type { DashboardScreen } from '@/types/types/dashboard'
import { PaperPlaneTilt, Plus } from '@phosphor-icons/react'

export const DASHBOARD_CREATE_PARAM: string = 'new'

export const DASHBOARD_ACTION_KEYS: string = 'n'

export const DASHBOARD_ACTIONS: DashboardAction[] = [
  { screen: DASHBOARD_SCREENS.EMAILS, label: 'Send email', icon: PaperPlaneTilt },
  { screen: DASHBOARD_SCREENS.BROADCASTS, label: 'New broadcast', icon: Plus },
  { screen: DASHBOARD_SCREENS.AUDIENCES, label: 'New audience', icon: Plus },
  { screen: DASHBOARD_SCREENS.TEMPLATES, label: 'New template', icon: Plus },
  { screen: DASHBOARD_SCREENS.AUTOMATIONS, label: 'New automation', icon: Plus },
  { screen: DASHBOARD_SCREENS.EVENTS, label: 'Send event', icon: PaperPlaneTilt },
  { screen: DASHBOARD_SCREENS.DOMAINS, label: 'Add domain', icon: Plus },
  { screen: DASHBOARD_SCREENS.API_KEYS, label: 'New API key', icon: Plus },
  { screen: DASHBOARD_SCREENS.WEBHOOKS, label: 'Add webhook', icon: Plus },
  { screen: DASHBOARD_SCREENS.SUPPRESSED, label: 'Suppress address', icon: Plus },
]

export const dashboardAction = (
  screen: DashboardScreen,
): DashboardAction | undefined =>
  DASHBOARD_ACTIONS.find((action) => action.screen === screen)

export const dashboardCreatePath = (screen: DashboardScreen): string =>
  `${dashboardPath(screen)}?${DASHBOARD_CREATE_PARAM}=1`
