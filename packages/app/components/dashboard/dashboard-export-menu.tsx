import { DASHBOARD_EXPORT_LABEL } from '@/constants/dashboard-export'
import type { DashboardExportMenuProps } from '@/types/interfaces/dashboard-export'
import { DownloadSimple } from '@phosphor-icons/react'
import { DropdownMenuSeparator } from '@repo/ui/components/dropdown-menu'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { MoreMenu } from '@repo/ui/components/more-menu'

export function DashboardExportMenu({ exporter, danger, children }: DashboardExportMenuProps) {
  return (
    <MoreMenu header iconOnly busy={exporter.busy}>
      {children}
      <MenuActionItem
        icon={DownloadSimple}
        label={DASHBOARD_EXPORT_LABEL()}
        onSelect={exporter.run}
      />
      {danger ? (
        <>
          <DropdownMenuSeparator />
          {danger}
        </>
      ) : null}
    </MoreMenu>
  )
}
