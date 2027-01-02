import { dashboardSettingsViewItems } from '@/constants/dashboard-settings-tabs'
import type { DashboardSettingsFrameProps } from '@/types/interfaces/dashboard'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function DashboardSettingsFrame({
  place,
  description,
  actions,
  toolbar,
  contentLabel,
  className,
  children,
}: DashboardSettingsFrameProps) {
  const { entry, view } = place

  if (!entry) return null

  return (
    <ShellPage
      title={entry.label}
      description={description ?? place.description}
      actions={actions}
      tabs={
        view ? (
          <PageTabs
            aria-label={entry.label}
            value={view}
            items={dashboardSettingsViewItems(entry)}
          />
        ) : undefined
      }
      toolbar={toolbar}
      contentLabel={contentLabel ?? place.viewLabel}
      className={className}
    >
      {children}
    </ShellPage>
  )
}
