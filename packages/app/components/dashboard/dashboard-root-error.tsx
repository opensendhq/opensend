import { SiteError } from '@/components/site/site-error'
import { SiteNotFound } from '@/components/site/site-not-found'
import { DASHBOARD_NOT_FOUND_STATUS } from '@/constants/dashboard-root-copy'
import type { DashboardRootErrorProps } from '@/types/interfaces/dashboard-root'
import { isRouteErrorResponse } from 'react-router'

export function DashboardRootError({ error }: DashboardRootErrorProps) {
  return isRouteErrorResponse(error) && error.status === DASHBOARD_NOT_FOUND_STATUS ? (
    <SiteNotFound />
  ) : (
    <SiteError />
  )
}
