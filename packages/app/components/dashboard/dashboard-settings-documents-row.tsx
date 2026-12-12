import {
  DASHBOARD_SETTINGS_DOCUMENT_MARKDOWN,
  DASHBOARD_SETTINGS_DOCUMENT_OPEN,
  dashboardSettingsDocumentMarkdownLabel,
  dashboardSettingsDocumentOpenLabel,
} from '@/constants/dashboard-settings-pages'
import type { DashboardSettingsDocumentRowProps } from '@/types/interfaces/dashboard-settings-pages'
import { ArrowSquareOut, DownloadSimple } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'

export function DashboardSettingsDocumentsRow({ document }: DashboardSettingsDocumentRowProps) {
  return (
    <SettingsRow
      label={document.name}
      icon={document.icon}
      value={document.lede}
      hint={document.updated}
      action={
        <>
          <Button asChild size="sm" variant="ghost">
            <a
              href={document.twin}
              download
              target="_blank"
              rel="noopener noreferrer"
              aria-label={dashboardSettingsDocumentMarkdownLabel(document.name)}
              className="no-underline"
            >
              <DownloadSimple />
              {DASHBOARD_SETTINGS_DOCUMENT_MARKDOWN()}
            </a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a
              href={document.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={dashboardSettingsDocumentOpenLabel(document.name)}
              className="no-underline"
            >
              {DASHBOARD_SETTINGS_DOCUMENT_OPEN()}
              <ArrowSquareOut />
            </a>
          </Button>
        </>
      }
    />
  )
}
