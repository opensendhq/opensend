import { DashboardRootHtml } from '@/components/dashboard/dashboard-root-html'
import { DASHBOARD_PREPAINT } from '@/constants/dashboard-root'
import { useActivityTracker } from '@/hooks/use-activity-tracker'
import { useVisitBeacon } from '@/hooks/use-visit-beacon'
import type { DashboardRootDocumentProps } from '@/types/interfaces/dashboard-root'

export function DashboardRootDocument({ opening, children }: DashboardRootDocumentProps) {
  useVisitBeacon()
  useActivityTracker()

  return (
    <DashboardRootHtml prepaint={DASHBOARD_PREPAINT} opening={opening}>
      {children}
    </DashboardRootHtml>
  )
}
