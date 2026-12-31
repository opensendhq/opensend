import {
  DASHBOARD_SETTINGS_ENTERPRISE_HREF,
  DASHBOARD_SETTINGS_INTERVAL_ITEMS,
  DASHBOARD_SETTINGS_INTERVAL_LABEL,
  DASHBOARD_SETTINGS_NO_OFFERS,
  dashboardSettingsCount,
} from '@/constants/dashboard-settings'
import {
  dashboardOffersOf,
  dashboardPlanPays,
  planPeriodAction,
} from '@/lib/dashboard-plan-switch'
import { planPriceOf, planSummaryOf } from '@/lib/dashboard-prices'
import type { DashboardBillingOffersProps } from '@/types/interfaces/dashboard-billing'
import {
  DASHBOARD_LARGEST_PLAN,
  DASHBOARD_PLANS,
  dashboardPlanEmails,
} from '@repo/api/constants/dashboard-plans'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { useMemo } from 'react'

export function DashboardBillingOffers({
  workspace,
  plans,
  interval,
  busy,
  onInterval,
  onChoose,
}: DashboardBillingOffersProps) {
  const intervalItems = useMemo(() => DASHBOARD_SETTINGS_INTERVAL_ITEMS(), [])
  const pays = dashboardPlanPays(workspace)
  const offers = dashboardOffersOf(workspace, plans, interval)
  const yearly = plans.some((plan) => plan.soldYearly)
  const actionOf = (id: string, name: string): string => {
    if (!pays) return m['dashboard.settingsBilling.choose']({ name })
    return id === workspace.plan.id
      ? planPeriodAction(interval)
      : m['dashboard.settingsBilling.switchTo']({ name })
  }

  return (
    <SettingsSection
      title={m['dashboard.settingsBilling.otherPlans']()}
      description={
        pays
          ? m['dashboard.settingsBilling.seeTheCostFirst']()
          : m['dashboard.settingsBilling.eachOneOpensA']()
      }
      className="mb-0"
      action={
        yearly ? (
          <SegmentedToggle
            items={intervalItems}
            value={interval}
            onValueChange={onInterval}
            size={SEGMENTED_TABS_SIZES.COMPACT}
            aria-label={DASHBOARD_SETTINGS_INTERVAL_LABEL()}
          />
        ) : undefined
      }
    >
      {offers.length === 0 ? <SettingsRow label={DASHBOARD_SETTINGS_NO_OFFERS()} /> : null}
      {offers.map((plan) => (
        <SettingsRow
          key={plan.id}
          label={plan.name}
          value={planSummaryOf(plan)}
          badge={
            <Badge variant="neutral">
              <AnimatedNumber value={planPriceOf(plan, interval)} />
            </Badge>
          }
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-demo={`choose-${plan.id}`}
              disabled={busy}
              onClick={() => onChoose({ planId: plan.id, interval })}
            >
              {actionOf(plan.id, plan.name)}
            </Button>
          }
        />
      ))}
      <SettingsRow
        label={m['dashboard.settingsBilling.enterprise']()}
        value={m['dashboard.settingsBilling.enterpriseLine']({
          count: dashboardSettingsCount(
            dashboardPlanEmails(DASHBOARD_PLANS[DASHBOARD_LARGEST_PLAN]),
          ),
        })}
        action={
          <Button asChild size="sm" variant="outline">
            <a
              href={DASHBOARD_SETTINGS_ENTERPRISE_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline"
            >
              {m['dashboard.settingsBilling.enterpriseAction']()}
            </a>
          </Button>
        }
      />
    </SettingsSection>
  )
}
