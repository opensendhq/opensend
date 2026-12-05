import { DASHBOARD_SOON } from '@/constants/dashboard-live'
import type { DesignSystemSettingsDocumentRowProps } from '@/types/interfaces/dashboard-settings-pages'
import { Badge } from '@repo/ui/components/badge'
import { FileTypeIcon } from '@repo/ui/components/file-type-icon'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'

export function DashboardSettingsDocumentsRow({ document }: DesignSystemSettingsDocumentRowProps) {
  return (
    <SettingsRow
      label={
        <span className="flex min-w-0 items-center gap-3">
          <FileTypeIcon filename={document.file} />
          <span className="min-w-0 truncate">{document.name}</span>
        </span>
      }
      hint={document.detail}
      badge={<Badge variant="neutral">{DASHBOARD_SOON}</Badge>}
    />
  )
}
