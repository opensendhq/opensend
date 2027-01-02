import {
  DASHBOARD_TEAM_SEARCH_LABEL,
  DASHBOARD_TEAM_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import { DASHBOARD_TEAM_ROLE_FILTERS, DASHBOARD_TEAM_STATUS_FILTERS } from '@/constants/dashboard-team'
import type { DashboardSettingsTeamToolbarProps } from '@/types/interfaces/dashboard-settings'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { SearchField } from '@repo/ui/components/search-field'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { m } from '@repo/messages/paraglide/messages'
import { useMemo } from 'react'

export function DashboardSettingsTeamToolbar({
  filters,
  shortcut,
}: DashboardSettingsTeamToolbarProps) {
  const statusFilters = useMemo(() => DASHBOARD_TEAM_STATUS_FILTERS(), [])
  const roleFilters = useMemo(() => DASHBOARD_TEAM_ROLE_FILTERS(), [])
  const [status, setStatus] = filters.status
  const [role, setRole] = filters.role

  return (
    <>
      <SearchField
        value={filters.query}
        onChange={filters.setQuery}
        shortcut={shortcut}
        aria-label={DASHBOARD_TEAM_SEARCH_LABEL()}
        placeholder={DASHBOARD_TEAM_SEARCH_PLACEHOLDER()}
        className={SEARCH_TOOLBAR_CLASS}
      />
      <DashboardFilterSelect
        label={m['dashboard.settings.memberColumns.status.header']()}
        value={status}
        onValueChange={setStatus}
        options={statusFilters}
      />
      <DashboardFilterSelect
        label={m['dashboard.settings.memberColumns.role.header']()}
        value={role}
        onValueChange={setRole}
        options={roleFilters}
      />
    </>
  )
}
