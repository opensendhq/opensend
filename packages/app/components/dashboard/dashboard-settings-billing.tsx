import { DashboardSettingsBillingEmail } from '@/components/dashboard/dashboard-settings-billing-email'
import { DASHBOARD_SETTINGS_TAB_IDS, dashboardSettingsPath } from '@/constants/dashboard'
import { DASHBOARD_LOADING_TITLE, DASHBOARD_SOON } from '@/constants/dashboard-live'
import {
  DASHBOARD_SETTINGS_INTERVAL_ITEMS,
  DASHBOARD_SETTINGS_INTERVAL_LABEL,
  DASHBOARD_SETTINGS_INVOICE_COLUMNS,
  DASHBOARD_SETTINGS_NO_OFFERS,
} from '@/constants/dashboard-settings'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardLongDay } from '@/lib/dashboard-format'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import {
  dashboardExtraLine,
  dashboardPaidLine,
  dashboardPlanFeaturesOf,
  invoiceRowOf,
  planPriceOf,
  planSoldBy,
  planSummaryOf,
} from '@/lib/dashboard-usage'
import type { DashboardApiCheckout } from '@/types/types/dashboard-api'
import { Check, CreditCard, Lightning, Swap } from '@phosphor-icons/react'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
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
import { useState } from 'react'
import { Link } from 'react-router'

export function DashboardSettingsBilling() {
  const api = useDashboard()
  const workspace = useDashboardWorkspace()
  const plans = useQuery(api.billing.plans.queryOptions({}))
  const invoices = useQuery(api.billing.invoices.queryOptions({}))
  const leave = (answer: DashboardApiCheckout) => window.location.assign(answer.url)
  const checkout = useMutation(
    api.billing.checkout.mutationOptions({
      onSuccess: leave,
      onError: dashboardFailed('Checkout not opened'),
    }),
  )
  const portal = useMutation(
    api.billing.portal.mutationOptions({
      onSuccess: leave,
      onError: dashboardFailed('Billing page not opened'),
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
  const lines = data ? [dashboardPaidLine(data), dashboardExtraLine(data)].flatMap((line) => line ?? []) : []

  return (
    <div className="flex flex-col gap-8">
      <section aria-label="Current plan" className="bg-card rounded-surface border">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 p-5">
          <IconTile icon={Lightning} size="lg" />
          <div className="min-w-0 flex-1 basis-60">
            <p className="text-muted-foreground text-xs font-medium">Current plan</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h2 data-demo="plan-name" className="text-foreground text-[15px] font-medium">
                {data?.plan.name ?? DASHBOARD_LOADING_TITLE}
              </h2>
              {data ? <Badge variant="success">Active</Badge> : null}
            </div>
            {data ? (
              <p className="text-muted-foreground mt-0.5 text-sm">
                Every count resets on {dashboardLongDay(data.plan.renewsAt)}.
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
            {connected
              ? 'Plans change on the checkout page, once paid.'
              : 'Changing plans opens once payments are connected.'}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link
                to={dashboardSettingsPath(DASHBOARD_SETTINGS_TAB_IDS.USAGE)}
                className="no-underline"
              >
                See usage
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
              Manage billing
            </Button>
          </div>
        </div>
      </section>
      {sold ? (
        <SettingsSection
          title="Other plans"
          description="Each one opens a checkout page."
          className="mb-0"
          action={
            yearly ? (
              <SegmentedToggle
                items={DASHBOARD_SETTINGS_INTERVAL_ITEMS}
                value={interval}
                onValueChange={setInterval}
                size={SEGMENTED_TABS_SIZES.COMPACT}
                aria-label={DASHBOARD_SETTINGS_INTERVAL_LABEL}
              />
            ) : undefined
          }
        >
          {offers.length === 0 ? <SettingsRow label={DASHBOARD_SETTINGS_NO_OFFERS} /> : null}
          {offers.map((plan) => (
            <SettingsRow
              key={plan.id}
              label={plan.name}
              value={planSummaryOf(plan)}
              badge={<Badge variant="neutral">{planPriceOf(plan, interval)}</Badge>}
              action={
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={checkout.isPending}
                  onClick={() => checkout.mutate({ planId: plan.id, interval })}
                >
                  Choose {plan.name}
                </Button>
              }
            />
          ))}
        </SettingsSection>
      ) : null}
      <SettingsSection
        title="Payment"
        description="How the plan is paid for, and where the paperwork goes."
        className="mb-0"
      >
        <SettingsRow
          label="Payment method"
          icon={CreditCard}
          value={connected ? 'Kept on the billing page.' : 'No card on file.'}
          badge={connected ? undefined : <Badge variant="neutral">{DASHBOARD_SOON}</Badge>}
          action={
            connected ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={portal.isPending}
                onClick={() => portal.mutate({})}
              >
                Change card
              </Button>
            ) : undefined
          }
        />
        <DashboardSettingsBillingEmail />
      </SettingsSection>
      <div>
        <SectionHeading
          title="Invoices"
          description="Every charge on this workspace, newest first."
        />
        <DataTable
          items={invoices.data?.data.map(invoiceRowOf)}
          columns={DASHBOARD_SETTINGS_INVOICE_COLUMNS}
          itemKey={(row) => row.id}
          isLoading={invoices.isPending}
          isError={invoices.isError}
          onRetry={() => void invoices.refetch()}
          empty={{ title: 'No invoices yet' }}
        />
      </div>
    </div>
  )
}
