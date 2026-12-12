import type { DashboardApiPanel } from '@/types/types/design-system-api'
import { m } from '@repo/messages/paraglide/messages'
import { lazy } from 'react'

export const DASHBOARD_API_PANEL: DashboardApiPanel = lazy(() =>
  import('@/components/dashboard/dashboard-api').then((module) => ({
    default: module.DashboardApi,
  })),
)

export const DASHBOARD_PANEL_LOADING_LABEL = (): string =>
  m['dashboard.apiPanel.panelLoadingLabel']()
