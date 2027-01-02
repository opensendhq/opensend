import { DashboardBillingCeiling } from '@/components/dashboard/dashboard-billing-ceiling'
import { DashboardBillingOffers } from '@/components/dashboard/dashboard-billing-offers'
import { DashboardBillingPlan } from '@/components/dashboard/dashboard-billing-plan'
import { DashboardPlanSwitch } from '@/components/dashboard/dashboard-plan-switch'
import { useDashboardPlanChoice } from '@/hooks/use-dashboard-plan-choice'
import { dashboardCeilingRate } from '@/lib/dashboard-ceiling'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardPlanChoice,
  DashboardSettingsBillingPartProps,
} from '@/types/interfaces/dashboard-billing'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { useMutation } from '@tanstack/react-query'

export function DashboardSettingsBillingPlan({ billing }: DashboardSettingsBillingPartProps) {
  const api = useDashboard()
  const { workspace, plans, view } = billing
  const checkout = useMutation(
    api.billing.checkout.mutationOptions({
      onSuccess: ({ url }) => window.location.assign(url),
      onError: dashboardFailed(m['dashboard.settingsBilling.checkoutNotOpened']()),
    }),
  )
  const { choice, interval, onInterval, onChoose, onClose, onDone } = useDashboardPlanChoice(
    workspace?.plan.interval,
  )
  const choose = (next: DashboardPlanChoice) =>
    view.pays ? onChoose(next) : checkout.mutate(next)

  return (
    <div className="flex flex-col gap-8">
      <DashboardBillingPlan
        workspace={workspace}
        view={view}
        onChoose={onChoose}
        onRetry={billing.retryPlans}
      />
      {workspace && dashboardCeilingRate(workspace) !== null ? (
        <DashboardBillingCeiling workspace={workspace} changes={view.changes} />
      ) : null}
      {workspace && view.offers ? (
        <DashboardBillingOffers
          workspace={workspace}
          plans={plans}
          interval={interval}
          busy={checkout.isPending}
          onInterval={onInterval}
          onChoose={choose}
        />
      ) : null}
      {workspace ? (
        <DashboardPlanSwitch
          workspace={workspace}
          choice={view.changes ? choice : null}
          onClose={onClose}
          onDone={() => {
            onDone()
            billing.settle()
          }}
        />
      ) : null}
    </div>
  )
}
