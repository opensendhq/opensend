import {
  DASHBOARD_SERVER_SENDING_BODY_CLASS,
  DASHBOARD_SERVER_SENDING_DESCRIPTION,
  DASHBOARD_SERVER_SENDING_TITLE,
} from '@/constants/dashboard-server'
import { DashboardServerSending } from '@/components/dashboard/dashboard-server-sending'
import { DashboardServerSmtp } from '@/components/dashboard/dashboard-server-smtp'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useDashboardServerInspect } from '@/hooks/use-dashboard-server-inspect'

export function DashboardSettingsServerSending() {
  const inspected = useDashboardServerInspect().data

  return (
    <>
      <SettingsSection
        title={DASHBOARD_SERVER_SENDING_TITLE()}
        description={DASHBOARD_SERVER_SENDING_DESCRIPTION()}
      >
        <div className={DASHBOARD_SERVER_SENDING_BODY_CLASS}>
          <DashboardServerSending />
        </div>
      </SettingsSection>
      {inspected ? <DashboardServerSmtp smtp={inspected.smtp} /> : null}
    </>
  )
}
