import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import {
  DASHBOARD_EMAIL_KINDS,
  DASHBOARD_EMAIL_KIND_LABEL,
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import type { DashboardEmailKindFilterProps } from '@/types/interfaces/dashboard-lists'
import { valuesOf } from '@repo/api/constants/sets'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'

export function DashboardEmailKindFilter({ value }: DashboardEmailKindFilterProps) {
  const emailKinds = useMemo(() => DASHBOARD_EMAIL_KINDS(), [])
  const navigate = useNavigate()

  return (
    <span className="contents" data-demo="email-kind">
      <DashboardFilterSelect
        label={DASHBOARD_EMAIL_KIND_LABEL()}
        value={value}
        options={emailKinds}
        onValueChange={(next) => {
          const screen = valuesOf(DASHBOARD_SCREENS).find((candidate) => candidate === next)
          if (screen && screen !== value) {
            void navigate(dashboardPath(screen), { viewTransition: true })
          }
        }}
      />
    </span>
  )
}
