import {
  DASHBOARD_SETTINGS_ENTERPRISE_HREF,
  DASHBOARD_SETTINGS_INTERVAL_ITEMS,
  DASHBOARD_SETTINGS_INTERVAL_LABEL,
  dashboardSettingsCount,
} from '@/constants/dashboard-settings'
import { dashboardPlanCardsOf } from '@/lib/dashboard-plan-cards'
import { dashboardPlanPays } from '@/lib/dashboard-plan-switch'
import type { DashboardBillingOffersProps } from '@/types/interfaces/dashboard-billing'
import {
  DASHBOARD_LARGEST_PLAN,
  DASHBOARD_PLANS,
  dashboardPlanEmails,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MetaChip } from '@repo/ui/components/meta-chip'
import { PlanCard } from '@repo/ui/components/plan-card'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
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
  const yearly = plans.some((plan) => plan.soldYearly)
  const cards = dashboardPlanCardsOf(
    workspace,
    plans,
    yearly ? interval : DASHBOARD_BILLING_INTERVALS.MONTH,
  )

  return (
    <section>
      <SectionHeading
        title={m['dashboard.settingsBilling.plans']()}
        description={
          dashboardPlanPays(workspace)
            ? m['dashboard.settingsBilling.seeTheCostFirst']()
            : m['dashboard.settingsBilling.eachOneOpensA']()
        }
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
      />
      <div className="rounded-surface overflow-hidden border">
        <div className="bg-border grid gap-px sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ id, name, price, caption, other, lines, badge, action, primary, choice }) => (
            <PlanCard
              key={id}
              className="bg-card"
              name={name}
              price={price}
              caption={caption}
              other={other}
              lines={lines}
              tag={badge ? <MetaChip>{badge}</MetaChip> : undefined}
              actionFirst
              action={
                <Button
                  type="button"
                  variant={primary ? undefined : 'outline'}
                  className="w-full"
                  data-demo={`choose-${id}`}
                  disabled={busy || !choice}
                  onClick={() => {
                    if (choice) onChoose(choice)
                  }}
                >
                  {action}
                </Button>
              }
            />
          ))}
        </div>
        <div className="bg-card border-t">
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
        </div>
      </div>
    </section>
  )
}
