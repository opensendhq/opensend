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
  text: string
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
