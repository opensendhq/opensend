import { DashboardSettingsUsageRow } from '@/components/dashboard/dashboard-settings-usage-row'
import type { DashboardUsageGroupsProps } from '@/types/interfaces/dashboard-live'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'

export function DashboardUsageGroups({ groups }: DashboardUsageGroupsProps) {
  return (
    <div className="flex flex-col gap-8" data-demo="usage-meters">
      {groups.map((group) => (
        <SettingsSection
          key={group.id}
          title={group.title}
          description={group.description}
          className="mb-0"
        >
          {group.meters.map((meter) => (
            <DashboardSettingsUsageRow key={meter.id} meter={meter} />
          ))}
        </SettingsSection>
      ))}
    </div>
  )
}
