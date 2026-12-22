import type { DashboardSiteTemplate } from '@repo/api/types/interfaces/dashboard-site-templates'

export interface TemplateDevices {
  DESKTOP: 'desktop'
  PHONE: 'phone'
}

export interface TemplateThumbProps {
  id: string
  name: string
}

export interface TemplateCardProps {
  template: DashboardSiteTemplate
}

export interface TemplateGridProps {
  templates: DashboardSiteTemplate[]
  className?: string
}

export interface TemplatePreviewProps {
  template: DashboardSiteTemplate
}

export interface TemplatesIndexPageProps {
  category?: string
}

export interface TemplateStructuredData {
  '@context': string
  '@graph': Record<string, unknown>[]
}
