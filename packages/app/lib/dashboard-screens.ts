import { dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_SCREEN_LIST } from '@/constants/dashboard-screens'
import type { DashboardScreenEntry } from '@/types/interfaces/dashboard'
import type { BreadcrumbItem } from '@repo/ui/types/interfaces/shell'

export const dashboardTrailOf = (entry: DashboardScreenEntry): BreadcrumbItem[] => {
  const trail: BreadcrumbItem[] = []
  let above = entry.parent
  while (above) {
    const id = above
    const found = DASHBOARD_SCREEN_LIST.find((candidate) => candidate.id === id)
    if (!found || trail.some((crumb) => crumb.id === found.id)) break
    trail.unshift({ id: found.id, label: found.title(), href: dashboardPath(found.id) })
    above = found.parent
  }
  return trail
}
