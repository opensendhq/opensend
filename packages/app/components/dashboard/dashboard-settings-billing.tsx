import { DashboardBillingOffers } from '@/components/dashboard/dashboard-billing-offers'
import { DashboardBillingPlan } from '@/components/dashboard/dashboard-billing-plan'
import { DashboardPlanSwitch } from '@/components/dashboard/dashboard-plan-switch'
import { DashboardSettingsBillingEmail } from '@/components/dashboard/dashboard-settings-billing-email'
import {
  DASHBOARD_BILLING_WATCH_MS,
  DASHBOARD_LIVE_MS,
  DASHBOARD_SOON,
} from '@/constants/dashboard-live'
import { DASHBOARD_SETTINGS_INVOICE_COLUMNS } from '@/constants/dashboard-settings'
import { useDashboardPlanChoice } from '@/hooks/use-dashboard-plan-choice'
import { useDashboardPortal } from '@/hooks/use-dashboard-portal'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardPlanPays } from '@/lib/dashboard-plan-switch'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { invoiceRowOf } from '@/lib/dashboard-usage'
import type { DashboardPlanChoice } from '@/types/interfaces/dashboard-billing'
import { CreditCard, Receipt } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'

export function DashboardSettingsBilling() {
  const invoiceColumns = useMemo(() => DASHBOARD_SETTINGS_INVOICE_COLUMNS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const portal = useDashboardPortal()
  const [watchedUntil, setWatchedUntil] = useState(0)
  const paced = (rest: number) => () => (Date.now() < watchedUntil ? DASHBOARD_LIVE_MS.FAST : rest)
  const workspace = useDashboardWorkspace(paced(DASHBOARD_LIVE_MS.STEADY)).data
  const plans = useQuery(
    api.billing.plans.queryOptions({}, { refetchInterval: DASHBOARD_LIVE_MS.SLOW }),
  )
  const invoices = useQuery(
    api.billing.invoices.queryOptions({}, { refetchInterval: paced(DASHBOARD_LIVE_MS.SLOW) }),
  )
  const checkout = useMutation(
    api.billing.checkout.mutationOptions({
      onSuccess: ({ url }) => window.location.assign(url),
      onError: dashboardFailed(m['dashboard.settingsBilling.checkoutNotOpened']()),
    }),
  )
  const { choice, interval, onInterval, onChoose, onClose, onDone } = useDashboardPlanChoice(
    workspace?.plan.interval,
  )
  const connected = plans.data?.connected ?? false
  const offered = plans.data?.data ?? []
  const pays = workspace ? dashboardPlanPays(workspace) : false
  const managed = pays || (invoices.data?.data.length ?? 0) > 0
  const sold = offered.some((plan) => plan.sold || plan.soldYearly)
  const choose = (next: DashboardPlanChoice) => (pays ? onChoose(next) : checkout.mutate(next))
  const settle = () => {
    onDone()
    setWatchedUntil(Date.now() + DASHBOARD_BILLING_WATCH_MS)
    void queryClient.invalidateQueries(api.workspace.get.pathFilter())
    void queryClient.invalidateQueries(api.billing.invoices.pathFilter())
  }

  return (
    <div className="flex flex-col gap-8">
      <DashboardBillingPlan
        workspace={workspace}
        connected={connected}
        managed={managed}
        onChoose={onChoose}
      />
      {workspace && sold && !workspace.plan.onHold ? (
        <DashboardBillingOffers
          workspace={workspace}
          plans={offered}
          interval={interval}
          busy={checkout.isPending}
          onInterval={onInterval}
          onChoose={choose}
        />
      ) : null}
      <SettingsSection
        title={m['dashboard.settingsBilling.payment']()}
        description={m['dashboard.settingsBilling.howThePlanIs']()}
        className="mb-0"
      >
        <SettingsRow
          label={m['dashboard.settingsBilling.paymentMethod']()}
          icon={CreditCard}
          value={
            connected && managed
              ? m['dashboard.settingsBilling.paymentKept']()
              : m['dashboard.settingsBilling.noCardOnFile']()
          }
          badge={connected ? undefined : <Badge variant="neutral">{DASHBOARD_SOON()}</Badge>}
          action={
            connected && managed ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={portal.isPending}
                onClick={() => portal.mutate({})}
              >
                {m['dashboard.settingsBilling.changeCard']()}
              </Button>
            ) : undefined
          }
        />
        {connected && managed ? (
          <SettingsRow
            label={m['dashboard.settingsBilling.invoiceDetails']()}
            icon={Receipt}
            value={m['dashboard.settingsBilling.invoiceDetailsKept']()}
            action={
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={portal.isPending}
                onClick={() => portal.mutate({})}
              >
                {m['dashboard.settingsBilling.editDetails']()}
              </Button>
            }
          />
        ) : null}
        <DashboardSettingsBillingEmail />
      </SettingsSection>
      <div>
        <SectionHeading
          title={m['dashboard.settingsBilling.invoices']()}
          description={m['dashboard.settingsBilling.everyChargeOnThis']()}
        />
        <DataTable
          items={invoices.data?.data.map(invoiceRowOf)}
          columns={invoiceColumns}
          itemKey={(row) => row.id}
          isLoading={invoices.isPending}
          isError={invoices.isError}
          onRetry={() => void invoices.refetch()}
          empty={{ title: m['dashboard.settingsBilling.noInvoicesYet']() }}
        />
      </div>
      {workspace ? (
        <DashboardPlanSwitch
          workspace={workspace}
          choice={pays && connected ? choice : null}
          onClose={onClose}
          onDone={settle}
        />
      ) : null}
    </div>
  )
}
