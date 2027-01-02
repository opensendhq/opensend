import { DashboardSettingsBillingEmail } from '@/components/dashboard/dashboard-settings-billing-email'
import { DASHBOARD_SOON } from '@/constants/dashboard-live'
import { DASHBOARD_SETTINGS_INVOICE_COLUMNS } from '@/constants/dashboard-settings'
import { useDashboardPortal } from '@/hooks/use-dashboard-portal'
import { invoiceRowOf } from '@/lib/dashboard-usage'
import type { DashboardSettingsBillingPartProps } from '@/types/interfaces/dashboard-billing'
import { CreditCard, Receipt } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useMemo } from 'react'

export function DashboardSettingsBillingPayments({ billing }: DashboardSettingsBillingPartProps) {
  const invoiceColumns = useMemo(() => DASHBOARD_SETTINGS_INVOICE_COLUMNS(), [])
  const portal = useDashboardPortal(true)
  const { view } = billing

  return (
    <div className="flex flex-col gap-8">
      <SettingsSection
        title={m['dashboard.settingsBilling.payment']()}
        description={m['dashboard.settingsBilling.howThePlanIs']()}
        className="mb-0"
      >
        <SettingsRow
          label={m['dashboard.settingsBilling.paymentMethod']()}
          icon={CreditCard}
          value={view.card}
          badge={
            view.connected === false ? (
              <Badge variant="neutral">{DASHBOARD_SOON()}</Badge>
            ) : undefined
          }
          action={
            view.managed ? (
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
        {view.managed ? (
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
          items={billing.invoices?.map(invoiceRowOf)}
          columns={invoiceColumns}
          itemKey={(row) => row.id}
          isLoading={billing.invoicesPending}
          isError={billing.invoicesFailed}
          onRetry={billing.retryInvoices}
          empty={{ title: m['dashboard.settingsBilling.noInvoicesYet']() }}
        />
      </div>
    </div>
  )
}
