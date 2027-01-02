import { DashboardSettingsDocumentsRow } from '@/components/dashboard/dashboard-settings-documents-row'
import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import { DASHBOARD_SETTINGS_DOCUMENT_GROUPS } from '@/constants/dashboard-settings-pages'
import { dashboardSettingsDocument } from '@/lib/dashboard-settings-documents'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'

export function DashboardSettingsDocuments() {
  return (
    <DashboardSettingsPage>
      {DASHBOARD_SETTINGS_DOCUMENT_GROUPS.map((group) => (
        <SettingsSection key={group.id} title={group.title()} description={group.description()}>
          {group.pages.map((page) => (
            <DashboardSettingsDocumentsRow key={page.id} document={dashboardSettingsDocument(page)} />
          ))}
        </SettingsSection>
      ))}
    </DashboardSettingsPage>
  )
}
