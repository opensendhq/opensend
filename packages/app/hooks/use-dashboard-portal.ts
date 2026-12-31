import { dashboardFailed } from '@/lib/dashboard-toasts'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { useMutation } from '@tanstack/react-query'

export function useDashboardPortal() {
  const api = useDashboard()
  return useMutation(
    api.billing.portal.mutationOptions({
      onSuccess: ({ url }) => window.location.assign(url),
      onError: dashboardFailed(m['dashboard.settingsBilling.billingPageNotOpened']()),
    }),
  )
}
