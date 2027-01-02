import { DashboardSettingsIntegrationsRow } from '@/components/dashboard/dashboard-settings-integrations-row'
import {
  DASHBOARD_SETTINGS_CONNECTION_GUIDE,
  DASHBOARD_SETTINGS_CONNECTIONS,
  dashboardSettingsConnectionGuideLabel,
} from '@/constants/dashboard-settings'
import { ArrowSquareOut } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'

export function DashboardSettingsIntegrationsConnections() {
  return (
    <SettingsSection className="mb-0">
      {DASHBOARD_SETTINGS_CONNECTIONS.map((connection) => (
        <DashboardSettingsIntegrationsRow
          key={connection.id}
          icon={connection.icon}
          title={connection.name()}
          description={connection.description()}
          action={
            <Button asChild size="sm" variant="outline">
              <a
                href={connection.guide}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dashboardSettingsConnectionGuideLabel(connection.name())}
                className="no-underline"
              >
                {DASHBOARD_SETTINGS_CONNECTION_GUIDE()}
                <ArrowSquareOut />
              </a>
            </Button>
          }
        />
      ))}
    </SettingsSection>
  )
}
