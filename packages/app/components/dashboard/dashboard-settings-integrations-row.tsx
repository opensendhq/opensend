import type { DashboardSettingsIntegrationsRowProps } from '@/types/interfaces/dashboard-settings'
import { IconTile } from '@repo/ui/components/icon-tile'
import { SETTINGS_ROW_CLASS } from '@repo/ui/constants/settings'

export function DashboardSettingsIntegrationsRow({
  icon,
  title,
  description,
  badge,
  action,
  children,
}: DashboardSettingsIntegrationsRowProps) {
  return (
    <div className={SETTINGS_ROW_CLASS}>
      <IconTile icon={icon} />
      <div className="min-w-0 flex-1 basis-56">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-foreground text-sm font-medium">{title}</h3>
          {badge}
        </div>
        <p className="text-muted-foreground mt-0.5 text-sm leading-snug">{description}</p>
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-3">{action}</div> : null}
      {children ? <div className="min-w-0 basis-full">{children}</div> : null}
    </div>
  )
}
