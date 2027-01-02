import { DashboardBillingCeilingDialog } from '@/components/dashboard/dashboard-billing-ceiling-dialog'
import { dashboardCeilingReached } from '@/lib/dashboard-ceiling'
import { dashboardCeilingLine } from '@/lib/dashboard-ceiling-lines'
import type { DashboardBillingCeilingProps } from '@/types/interfaces/dashboard-billing'
import { Gauge } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useState } from 'react'

export function DashboardBillingCeiling({ workspace, changes }: DashboardBillingCeilingProps) {
  const [open, setOpen] = useState(false)
  const { plan, extra } = workspace
  const set = extra.limit !== null
  const reached = set && extra.limit !== 0 && dashboardCeilingReached(workspace)

  return (
    <>
      <SettingsSection
        title={m['dashboard.billingCeiling.section']()}
        description={m['dashboard.billingCeiling.sectionLine']()}
        className="mb-0"
      >
        <SettingsRow
          label={m['dashboard.billingCeiling.title']()}
          icon={Gauge}
          value={dashboardCeilingLine(workspace)}
          hint={
            plan.owes && set
              ? m['dashboard.billingCeiling.waits']()
              : m['dashboard.billingCeiling.hint']()
          }
          badge={
            reached ? (
              <Badge variant="warning">{m['dashboard.billingCeiling.reached']()}</Badge>
            ) : undefined
          }
          action={
            changes ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-demo="ceiling"
                onClick={() => setOpen(true)}
              >
                {set
                  ? m['dashboard.billingCeiling.change']()
                  : m['dashboard.billingCeiling.setOne']()}
              </Button>
            ) : undefined
          }
        />
      </SettingsSection>
      {changes ? (
        <DashboardBillingCeilingDialog workspace={workspace} open={open} onOpenChange={setOpen} />
      ) : null}
    </>
  )
}
