import { DashboardPlanBadge } from '@/components/dashboard/dashboard-plan-badge'
import { DASHBOARD_SETTINGS_TAB_IDS, dashboardSettingsPath } from '@/constants/dashboard'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { useDashboardPortal } from '@/hooks/use-dashboard-portal'
import { dashboardLongDay } from '@/lib/dashboard-format'
import { dashboardPlanPays } from '@/lib/dashboard-plan-switch'
import {
  dashboardAheadLine,
  dashboardPaidLine,
  dashboardPastLine,
  dashboardPlanFeaturesOf,
} from '@/lib/dashboard-usage'
import type { DashboardBillingPlanProps } from '@/types/interfaces/dashboard-billing'
import { ArrowUUpLeft, Check, CreditCard, Lightning, Warning, XCircle } from '@phosphor-icons/react'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_PLAN_IDS } from '@repo/api/constants/dashboard-sets'
import { dashboardPlanOffer } from '@repo/api/constants/dashboard-plans'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Button } from '@repo/ui/components/button'
import { IconTile } from '@repo/ui/components/icon-tile'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { Notice } from '@repo/ui/components/notice'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'
import { Link } from 'react-router'

export function DashboardBillingPlan({
  workspace,
  connected,
  managed,
  onChoose,
}: DashboardBillingPlanProps) {
  const portal = useDashboardPortal()
  const plan = workspace?.plan
  const pays = workspace ? dashboardPlanPays(workspace) : false
  const features = workspace ? dashboardPlanFeaturesOf(workspace) : []
  const lines = workspace
    ? [dashboardPaidLine(workspace), dashboardAheadLine(workspace)].flatMap((line) => line ?? [])
    : []
  const past = workspace ? dashboardPastLine(workspace) : null
  const interval = plan?.interval ?? DASHBOARD_BILLING_INTERVALS.MONTH
  const kept = plan && pays && (plan.endsAt || plan.next) ? dashboardPlanOffer(plan.id) : null

  return (
    <section
      aria-label={m['dashboard.settingsBilling.currentPlan']()}
      className="bg-card rounded-surface border"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4 p-5">
        <IconTile icon={Lightning} size="lg" />
        <div className="min-w-0 flex-1 basis-60">
          <p className="text-muted-foreground text-xs font-medium">
            {m['dashboard.settingsBilling.currentPlan2']()}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h2 data-demo="plan-name" className="text-foreground text-[15px] font-medium">
              {plan?.name ?? DASHBOARD_LOADING_TITLE()}
            </h2>
            {plan ? <DashboardPlanBadge plan={plan} /> : null}
          </div>
          {plan ? (
            <p className="text-muted-foreground mt-0.5 text-sm">
              {m['dashboard.settingsBilling.everyCountResetsOn']({
                longDay: dashboardLongDay(plan.renewsAt),
              })}
            </p>
          ) : null}
          {lines.map((line) => (
            <p key={line} className="text-muted-foreground mt-0.5 text-sm">
              {line}
            </p>
          ))}
          {past ? (
            <p className="text-muted-foreground mt-0.5 text-sm">
              <AnimatedNumber value={past} />
            </p>
          ) : null}
        </div>
      </div>
      {plan?.owes ? (
        <div className="px-5 pb-5">
          <Notice tone="bad" icon={Warning}>
            <span className="min-w-0 flex-1 basis-60">
              {plan.interval
                ? m['dashboard.settingsBilling.extraUnpaid']({ name: plan.name })
                : m['dashboard.settingsBilling.extraUnpaidAfter']()}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={portal.isPending}
              onClick={() => portal.mutate({})}
            >
              {m['dashboard.settingsBilling.payTheInvoice']()}
            </Button>
          </Notice>
        </div>
      ) : null}
      {features.length > 0 ? (
        <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 border-t p-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm">
              <Check aria-hidden className="text-muted-foreground mt-0.5 size-3.5 shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5">
        <p className="text-muted-foreground text-sm">
          {!connected
            ? m['dashboard.settingsBilling.changingPlansOpensOnce']()
            : pays
              ? m['dashboard.settingsBilling.youSeeTheCost']()
              : m['dashboard.settingsBilling.plansChangeOnThe']()}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link
              to={dashboardSettingsPath(DASHBOARD_SETTINGS_TAB_IDS.USAGE)}
              className="no-underline"
            >
              {m['dashboard.settingsBilling.seeUsage']()}
            </Link>
          </Button>
          {kept ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-demo="keep-plan"
              onClick={() => onChoose({ planId: kept.id, interval })}
            >
              <ArrowUUpLeft />
              {m['dashboard.planSwitch.keepAction']({ name: kept.name })}
            </Button>
          ) : null}
          {managed ? (
            <Button
              type="button"
              size="sm"
              data-demo="manage-billing"
              disabled={!connected || portal.isPending}
              onClick={() => portal.mutate({})}
            >
              <CreditCard />
              {m['dashboard.settingsBilling.manageBilling']()}
            </Button>
          ) : null}
          {connected && pays && !plan?.endsAt ? (
            <MoreMenu iconOnly label={m['dashboard.settingsBilling.planActions']()}>
              <MenuActionItem
                icon={XCircle}
                label={m['dashboard.planSwitch.leaveAction']()}
                variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
                onSelect={() => onChoose({ planId: DASHBOARD_PLAN_IDS.FREE, interval })}
              />
            </MoreMenu>
          ) : null}
        </div>
      </div>
    </section>
  )
}
