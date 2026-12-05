import type { DashboardDesignRender } from '@/types/interfaces/dashboard-design'

export const DASHBOARD_DESIGN_RENDER_DELAY_MS: number = 150

export const DASHBOARD_DESIGN_RENDER_IDLE: DashboardDesignRender = {
  html: null,
  text: null,
  body: null,
  stale: false,
  failed: false,
  reason: null,
}
