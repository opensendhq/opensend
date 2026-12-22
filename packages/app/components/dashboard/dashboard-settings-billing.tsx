import { DashboardPlanBadge } from '@/components/dashboard/dashboard-plan-badge'
import { DashboardSettingsBillingEmail } from '@/components/dashboard/dashboard-settings-billing-email'
import { DASHBOARD_SETTINGS_TAB_IDS, dashboardSettingsPath } from '@/constants/dashboard'
import {
  DASHBOARD_LIVE_MS,
  DASHBOARD_LOADING_TITLE,
  DASHBOARD_SOON,
} from '@/constants/dashboard-live'
import {
  DASHBOARD_SETTINGS_ENTERPRISE_HREF,
  DASHBOARD_SETTINGS_INTERVAL_ITEMS,
  DASHBOARD_SETTINGS_INTERVAL_LABEL,
  DASHBOARD_SETTINGS_INVOICE_COLUMNS,
  DASHBOARD_SETTINGS_NO_OFFERS,
  dashboardSettingsCount,
} from '@/constants/dashboard-settings'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardLongDay } from '@/lib/dashboard-format'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import {
  dashboardAheadLine,
  dashboardPaidLine,
  dashboardPlanFeaturesOf,
  dashboardStopsLine,
  invoiceRowOf,
  planPriceOf,
  planSoldBy,
  planSummaryOf,
} from '@/lib/dashboard-usage'
import type { DashboardApiCheckout } from '@/types/types/dashboard-api'
import { Check, CreditCard, Lightning, Swap } from '@phosphor-icons/react'
import {
  DASHBOARD_LARGEST_PLAN,
  DASHBOARD_PLANS,
  dashboardPlanEmails,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { IconTile } from '@repo/ui/components/icon-tile'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'

export function DashboardSettingsBilling() {
  const settingsIntervalItems = useMemo(() => DASHBOARD_SETTINGS_INTERVAL_ITEMS(), [])
  const settingsInvoiceColumns = useMemo(() => DASHBOARD_SETTINGS_INVOICE_COLUMNS(), [])
  const api = useDashboard()
  const workspace = useDashboardWorkspace()
  const plans = useQuery(
    api.billing.plans.queryOptions({}, { refetchInterval: DASHBOARD_LIVE_MS.SLOW }),
  )
  const invoices = useQuery(
    api.billing.invoices.queryOptions({}, { refetchInterval: DASHBOARD_LIVE_MS.SLOW }),
  )
  const leave = (answer: DashboardApiCheckout) => window.location.assign(answer.url)
  const checkout = useMutation(
    api.billing.checkout.mutationOptions({
      onSuccess: leave,
      onError: dashboardFailed(m['dashboard.settingsBilling.checkoutNotOpened']()),
    }),
  )
  const portal = useMutation(
    api.billing.portal.mutationOptions({
      onSuccess: leave,
      onError: dashboardFailed(m['dashboard.settingsBilling.billingPageNotOpened']()),
    }),
  )
  const [interval, setInterval] = useState<DashboardBillingInterval>(
    DASHBOARD_BILLING_INTERVALS.MONTH,
  )
  const data = workspace.data
  const features = data ? dashboardPlanFeaturesOf(data) : []
  const connected = plans.data?.connected ?? false
  const others = (plans.data?.data ?? []).filter((plan) => !plan.current)
  const yearly = others.some((plan) => plan.soldYearly)
  const offers = others.filter((plan) => planSoldBy(plan, interval))
  const sold = others.some((plan) => plan.sold || plan.soldYearly)
  const paying = Boolean(data?.plan.interval || data?.plan.onHold)
  const lines = data
    ? [dashboardPaidLine(data), dashboardAheadLine(data), dashboardStopsLine(data)].flatMap(
        (line) => line ?? [],
      )
    : []

  return (
    <div className="flex flex-col gap-8">
      <section aria-label={m['dashboard.settingsBilling.currentPlan']()} className="bg-card rounded-surface border">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 p-5">
          <IconTile icon={Lightning} size="lg" />
          <div className="min-w-0 flex-1 basis-60">
            <p className="text-muted-foreground text-xs font-medium">{m['dashboard.settingsBilling.currentPlan2']()}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h2 data-demo="plan-name" className="text-foreground text-[15px] font-medium">
                {data?.plan.name ?? DASHBOARD_LOADING_TITLE()}
              </h2>
              {data ? <DashboardPlanBadge plan={data.plan} /> : null}
            </div>
            {data ? (
              <p className="text-muted-foreground mt-0.5 text-sm">
                {m['dashboard.settingsBilling.everyCountResetsOn']({ longDay: dashboardLongDay(data.plan.renewsAt) })}
              </p>
            ) : null}
            {lines.map((line) => (
              <p key={line} className="text-muted-foreground mt-0.5 text-sm">
                {line}
              </p>
            ))}
          </div>
        </div>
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
              : paying
                ? m['dashboard.settingsBilling.switchingIsYours']()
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
            <Button
              type="button"
              size="sm"
              data-demo="change-plan"
              disabled={!connected || portal.isPending}
              onClick={() => portal.mutate({})}
            >
              <Swap />
              {m['dashboard.settingsBilling.manageBilling']()}
            </Button>
          </div>
        </div>
      </section>
      {sold ? (
        <SettingsSection
          title={m['dashboard.settingsBilling.otherPlans']()}
          description={
            paying
              ? m['dashboard.settingsBilling.switchOnTheBillingPage']()
              : m['dashboard.settingsBilling.eachOneOpensA']()
          }
          className="mb-0"
          action={
            yearly ? (
              <SegmentedToggle
                items={settingsIntervalItems}
                value={interval}
                onValueChange={setInterval}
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
                  disabled={checkout.isPending}
                  onClick={() => checkout.mutate({ planId: plan.id, interval })}
                >
                  {paying
                    ? m['dashboard.settingsBilling.switchTo']({ name: plan.name })
                    : m['dashboard.settingsBilling.choose']({ name: plan.name })}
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
            connected
              ? m['dashboard.settingsBilling.paymentKept']()
              : m['dashboard.settingsBilling.noCardOnFile']()
          }
          badge={connected ? undefined : <Badge variant="neutral">{DASHBOARD_SOON()}</Badge>}
          action={
            connected ? (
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
        <DashboardSettingsBillingEmail />
      </SettingsSection>
      <div>
        <SectionHeading
          title={m['dashboard.settingsBilling.invoices']()}
          description={m['dashboard.settingsBilling.everyChargeOnThis']()}
        />
        <DataTable
          items={invoices.data?.data.map(invoiceRowOf)}
          columns={settingsInvoiceColumns}
          itemKey={(row) => row.id}
          isLoading={invoices.isPending}
          isError={invoices.isError}
          onRetry={() => void invoices.refetch()}
          empty={{ title: m['dashboard.settingsBilling.noInvoicesYet']() }}
        />
      </div>
    </div>
  )
}
