import {
  DASHBOARD_IMPORT_LABELS,
  dashboardImportFound,
} from '@/constants/dashboard-import'
import type { DashboardImportPickProps } from '@/types/interfaces/dashboard-settings'
import { m } from '@repo/messages/paraglide/messages'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { Switch } from '@repo/ui/components/switch'
import { Badge } from '@repo/ui/components/badge'

export function DashboardImportPick({ inventory, picked, onPick }: DashboardImportPickProps) {
  return (
    <>
      {inventory.resources.map((entry) => (
        <SettingsRow
          key={entry.resource}
          label={DASHBOARD_IMPORT_LABELS[entry.resource]?.()}
          value={dashboardImportFound(entry.count, entry.more)}
          hint={entry.note || undefined}
          action={
            entry.importable ? (
              <Switch
                aria-label={m['dashboard.importPick.bringOver']({
                  importLabels: DASHBOARD_IMPORT_LABELS[entry.resource]?.(),
                })}
                checked={picked.includes(entry.resource)}
                onCheckedChange={(on) => onPick(entry.resource, on)}
              />
            ) : (
              <Badge variant="outlineMuted">{m['dashboard.importPick.staysThere']()}</Badge>
            )
          }
        />
      ))}
    </>
  )
}
