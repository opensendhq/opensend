import { SiteStatePlain } from '@/components/site/site-state-plain'
import { DASHBOARD_NOT_FOUND_STATUS } from '@/constants/dashboard-root-copy'
import { SITE_ERROR_LATE, SITE_NOT_FOUND_LATE } from '@/constants/site-states-late'
import type { DashboardRootErrorProps } from '@/types/interfaces/dashboard-root'
import { m } from '@repo/messages/paraglide/messages'
import { Suspense } from 'react'
import { isRouteErrorResponse } from 'react-router'

export function DashboardRootError({ error }: DashboardRootErrorProps) {
  return isRouteErrorResponse(error) && error.status === DASHBOARD_NOT_FOUND_STATUS ? (
    <Suspense
      fallback={
        <SiteStatePlain
          lead={m['site.state.notFoundLead']()}
          rest={m['site.state.notFoundRest']()}
        />
      }
    >
      <SITE_NOT_FOUND_LATE />
    </Suspense>
  ) : (
    <Suspense
      fallback={
        <SiteStatePlain lead={m['site.state.errorLead']()} rest={m['site.state.errorRest']()} />
      }
    >
      <SITE_ERROR_LATE />
    </Suspense>
  )
}
