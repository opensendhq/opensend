import { DASHBOARD_API_DOCS_LINK } from '@/constants/dashboard-api'
import type { DashboardApiLeadProps } from '@/types/interfaces/design-system-api'
import { MoreLink } from '@repo/ui/components/more-link'

export function DashboardApiLead({ lead }: DashboardApiLeadProps) {
  if (!lead) return null

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-foreground min-w-0 truncate text-base font-semibold">{lead.title}</h3>
        <MoreLink to={lead.href} external className="shrink-0">
          {DASHBOARD_API_DOCS_LINK()}
        </MoreLink>
      </div>
      <p className="text-muted-foreground text-support mt-1.5 leading-6">{lead.lede}</p>
    </div>
  )
}
