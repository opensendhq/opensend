import type { DashboardTemplate } from '@/types/interfaces/dashboard-lists'
import type { DashboardApiTemplate } from '@/types/types/dashboard-api'
import { messageFilled } from '@/lib/dashboard-studio'
import { dashboardAgo } from '@/lib/dashboard-format'

export const templateRowOf = (template: DashboardApiTemplate): DashboardTemplate => ({
  id: template.id,
  name: template.name,
  alias: template.alias,
  status: template.status,
  layout: template.layout,
  html: messageFilled(template.html, template.defaults, true),
  updated: dashboardAgo(template.updatedAt),
})
