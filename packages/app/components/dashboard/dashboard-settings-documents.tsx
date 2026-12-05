import { DashboardSettingsDocumentsRow } from '@/components/dashboard/dashboard-settings-documents-row'
import { DESIGN_SYSTEM_SETTINGS_DOCUMENT_GROUPS } from '@/constants/dashboard-settings-pages'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'

export function DashboardSettingsDocuments() {
  return (
    <>
      {DESIGN_SYSTEM_SETTINGS_DOCUMENT_GROUPS.map((group) => (
        <SettingsSection key={group.id} title={group.title} description={group.description}>
          {group.documents.map((document) => (
            <DashboardSettingsDocumentsRow key={document.id} document={document} />
          ))}
        </SettingsSection>
      ))}
    </>
  )
}
