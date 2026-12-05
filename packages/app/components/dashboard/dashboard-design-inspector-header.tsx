import { DASHBOARD_DESIGN_INSPECTOR_HEAD_CLASS } from '@/constants/dashboard-design-panels-inspector'
import type { DashboardDesignInspectorHeaderProps } from '@/types/interfaces/dashboard-design-panels'
import { IconTile } from '@repo/ui/components/icon-tile'
import { ICON_TILE_SIZES } from '@repo/ui/constants/shell'

export function DashboardDesignInspectorHeader({
  icon,
  title,
  children,
}: DashboardDesignInspectorHeaderProps) {
  return (
    <header className={DASHBOARD_DESIGN_INSPECTOR_HEAD_CLASS}>
      <div className="flex items-center gap-2">
        <IconTile icon={icon} size={ICON_TILE_SIZES.SM} />
        <h3 className="min-w-0 flex-1 truncate text-support font-medium">{title}</h3>
      </div>
      {children}
    </header>
  )
}
