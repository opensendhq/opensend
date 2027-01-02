import { DASHBOARD_BILLING_WATCH_MS, DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardBoughtPlan } from '@/hooks/use-dashboard-bought-plan'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardBillingViewOf } from '@/lib/dashboard-billing-view'
import type { DashboardBillingState } from '@/types/interfaces/dashboard-billing'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function useDashboardBilling(): DashboardBillingState {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const bought = useDashboardBoughtPlan()
  const [watchedUntil, setWatchedUntil] = useState(0)
  const paced = (rest: number) => () =>
    bought || Date.now() < watchedUntil ? DASHBOARD_LIVE_MS.FAST : rest
  const workspace = useDashboardWorkspace(paced(DASHBOARD_LIVE_MS.STEADY)).data
  const plans = useQuery(
    api.billing.plans.queryOptions({}, { refetchInterval: DASHBOARD_LIVE_MS.SLOW }),
  )
  const invoices = useQuery(
    api.billing.invoices.queryOptions({}, { refetchInterval: paced(DASHBOARD_LIVE_MS.SLOW) }),
  )

  return {
    workspace,
    plans: plans.data?.data ?? [],
    retryPlans: () => void plans.refetch(),
    invoices: invoices.data?.data,
    invoicesPending: invoices.isPending,
    invoicesFailed: invoices.isError,
    retryInvoices: () => void invoices.refetch(),
    view: dashboardBillingViewOf({
      workspace,
      plans: plans.data,
      invoices: invoices.data,
      failed: plans.isError,
      bought,
    }),
    settle: () => {
      setWatchedUntil(Date.now() + DASHBOARD_BILLING_WATCH_MS)
      void queryClient.invalidateQueries(api.workspace.get.pathFilter())
      void queryClient.invalidateQueries(api.billing.invoices.pathFilter())
    },
  }
}
