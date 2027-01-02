import { DASHBOARD_TEAM_ROLES, DASHBOARD_TEAM_STATUSES } from '@/constants/dashboard-team'
import type { DashboardTeamFilters } from '@/types/interfaces/dashboard-settings'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardSearch } from '@/hooks/use-dashboard-search'
import { DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'

export function useDashboardTeamFilters(): DashboardTeamFilters {
  const { query, setQuery, search } = useDashboardSearch()
  const status = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_TEAM_STATUSES,
  )
  const role = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.ROLE,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_TEAM_ROLES,
  )
  const needle = (search ?? '').toLowerCase()
  const allows = (chosen: string, value: string) =>
    chosen === DASHBOARD_FILTER_ALL || chosen === value

  return {
    query,
    setQuery,
    status,
    role,
    matches: (member) =>
      allows(status[0], member.status) &&
      allows(role[0], member.role) &&
      [member.name, member.email].some((text) => text.toLowerCase().includes(needle)),
  }
}
