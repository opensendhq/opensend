import type { DashboardDocsScope } from '@repo/api/types/interfaces/dashboard-docs'
import type { TimelineTone } from '@repo/ui/types/types/shell'

export interface SiteSecurityViews {
  CHANGES: 'changes'
  READS: 'reads'
}

export interface SiteSecurityHolder {
  id: string
  label: () => string
  holds: (scope: DashboardDocsScope) => boolean
}

export interface SiteSecurityRule {
  id: string
  rule: () => string
  file: string
  more?: () => string
  to?: string
}

export interface SiteSecurityMarkProps {
  held: boolean
}

export interface SiteSecurityScopeNameProps {
  scope: DashboardDocsScope
}

export interface SiteSecurityRequestProps {
  method: string
  path: string
  status: number
  tone: TimelineTone
  label?: string
  code?: string
}
