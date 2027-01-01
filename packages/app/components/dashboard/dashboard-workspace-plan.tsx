import { DashboardPlanPrice } from '@/components/dashboard/dashboard-plan-price'
import { DASHBOARD_SETTINGS_INTERVAL_ITEMS, DASHBOARD_SETTINGS_INTERVAL_LABEL, DASHBOARD_SETTINGS_NO_OFFERS } from '@/constants/dashboard-settings'
import {
  DASHBOARD_WORKSPACE_PLAN_LABEL,
  DASHBOARD_WORKSPACE_PLAN_UNSOLD,
} from '@/constants/dashboard-workspace-copy'
import { planSoldBy, planSummaryOf } from '@/lib/dashboard-prices'
import type { DashboardWorkspacePlanProps } from '@/types/interfaces/dashboard-workspace'
import { Info, Warning } from '@phosphor-icons/react'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { Spinner } from '@repo/ui/components/spinner'
import { CHOICE_ROW_CLASS, SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

export function DashboardWorkspacePlan({
  planId,
  interval,
  disabled,
  onPlan,
  onInterval,
}: DashboardWorkspacePlanProps) {
  const settingsIntervalItems = useMemo(() => DASHBOARD_SETTINGS_INTERVAL_ITEMS(), [])
  const api = useDashboard()
  const plans = useQuery(api.billing.plans.queryOptions({}))
  const paid = (plans.data?.data ?? []).filter((plan) => plan.priceCents > 0)
  const yearly = paid.some((plan) => plan.soldYearly)
  const offers = paid.filter((plan) => planSoldBy(plan, interval))

  if (plans.isPending) return <Spinner />
  if (plans.isError) {
    return (
      <Notice tone="bad" icon={Warning}>
        <span className="min-w-0 flex-1 basis-40">
          {m['dashboard.settingsBilling.plansNotLoaded']()}
        </span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={plans.isFetching}
          onClick={() => void plans.refetch()}
        >
          {m['dashboard.planSwitch.tryAgain']()}
        </Button>
      </Notice>
    )
  }
  if (!plans.data.connected || !paid.some((plan) => plan.sold || plan.soldYearly)) {
    return <Notice icon={Info}>{DASHBOARD_WORKSPACE_PLAN_UNSOLD()}</Notice>
  }

  return (
    <div className="flex flex-col gap-3" data-demo="workspace-plans">
      {yearly ? (
        <SegmentedToggle
          items={settingsIntervalItems}
          value={interval}
          onValueChange={onInterval}
          size={SEGMENTED_TABS_SIZES.COMPACT}
          aria-label={DASHBOARD_SETTINGS_INTERVAL_LABEL()}
        />
      ) : null}
      {offers.length === 0 ? (
        <p className="text-muted-foreground text-sm">{DASHBOARD_SETTINGS_NO_OFFERS()}</p>
      ) : (
        <RadioGroup
          value={planId ?? ''}
          aria-label={DASHBOARD_WORKSPACE_PLAN_LABEL()}
          disabled={disabled}
          onValueChange={(value) => {
            const picked = offers.find((plan) => plan.id === value)
            if (picked) onPlan(picked.id)
          }}
        >
          {offers.map((plan) => (
            <label key={plan.id} className={CHOICE_ROW_CLASS}>
              <RadioGroupItem value={plan.id} className="mt-0.5" />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
                  {plan.name}
                  <DashboardPlanPrice plan={plan} interval={interval} />
                </span>
                <span className="text-muted-foreground block text-xs">{planSummaryOf(plan)}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
      )}
      {offers.length === 0 ? null : (
        <p className="text-muted-foreground text-xs">
          {interval === DASHBOARD_BILLING_INTERVALS.YEAR
            ? m['dashboard.settingsBilling.beforeTaxYear']()
            : m['dashboard.settingsBilling.beforeTax']()}
        </p>
      )}
    </div>
  )
}
