import { AdminFacts } from '@/components/admin-facts'
import {
  ADMIN_CARD_CLASS,
  ADMIN_COUNTS_COLUMNS,
  ADMIN_METERS_CLASS,
  ADMIN_STACK_CLASS,
} from '@/constants/admin-data'
import { ADMIN_COUNT_LABELS, ADMIN_USAGE_LABELS } from '@/constants/admin-labels'
import { adminCount, adminLabel } from '@/lib/admin-format'
import { adminUsageGoesOn } from '@/lib/admin-rows'
import type { AdminWorkspacePartProps } from '@/types/interfaces/admin-data'
import { m } from '@repo/messages/paraglide/messages'
import { PropertyList } from '@repo/ui/components/property-list'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { Skeleton } from '@repo/ui/components/skeleton'
import { UsageMeter } from '@repo/ui/components/usage-meter'

export function AdminWorkspaceUsage({ workspace, loading }: AdminWorkspacePartProps) {
  if (loading || !workspace) return <Skeleton className="rounded-surface h-64 w-full" />

  const metered = workspace.usage.filter((entry) => entry.limit !== null)
  const open = workspace.usage.filter((entry) => entry.limit === null)

  return (
    <div className={ADMIN_STACK_CLASS}>
      <div>
        <SectionHeading
          title={m['admin.workspace.usageTitle']()}
          description={m['admin.workspace.usageDescription']()}
        />
        <div className={ADMIN_CARD_CLASS}>
          <div className={ADMIN_METERS_CLASS}>
            {metered.map((entry) => (
              <UsageMeter
                key={entry.id}
                label={adminLabel(ADMIN_USAGE_LABELS, entry.id)}
                used={entry.used}
                limit={entry.limit ?? 0}
                goesOn={adminUsageGoesOn(workspace.plan, entry.id)}
              />
            ))}
          </div>
          {open.length > 0 ? (
            <PropertyList
              className={metered.length > 0 ? 'mt-6' : undefined}
              columns={ADMIN_COUNTS_COLUMNS}
              items={open.map((entry) => ({
                id: entry.id,
                label: adminLabel(ADMIN_USAGE_LABELS, entry.id),
                value: m['admin.workspace.usedNoLimit']({ used: adminCount(entry.used) }),
                counted: true,
              }))}
            />
          ) : null}
        </div>
      </div>
      <div>
        <SectionHeading
          title={m['admin.workspace.holdsTitle']()}
          description={m['admin.workspace.holdsDescription']()}
        />
        <AdminFacts
          columns={ADMIN_COUNTS_COLUMNS}
          items={workspace.counts.map((entry) => ({
            id: entry.id,
            label: adminLabel(ADMIN_COUNT_LABELS, entry.id),
            value: adminCount(entry.count),
            counted: true,
          }))}
        />
      </div>
    </div>
  )
}
