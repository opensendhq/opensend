import type { DashboardStarterSource } from '#api/types/interfaces/dashboard-starter-source'
import type { DashboardStarterStyle } from '#api/types/types/dashboard-starters'

export interface DashboardSiteTemplateVariable {
  name: string
  label: string
  kind: string
  default: string | null
}

export interface DashboardSiteTemplate {
  id: string
  name: string
  description: string
  category: string
  subject: string
  preview: string
  style: string
  variables: DashboardSiteTemplateVariable[]
  kinds: string[]
}

export interface DashboardSiteTemplates {
  looks: string[]
  categories: string[]
  items: DashboardSiteTemplate[]
}

export interface DashboardSiteTemplatePreview {
  id: string
  style: string
  html: string
}

export interface DashboardSiteTemplateCode {
  id: string
  style: DashboardStarterStyle
  source: DashboardStarterSource
}
