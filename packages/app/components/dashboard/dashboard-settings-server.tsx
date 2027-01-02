import {
  DASHBOARD_SERVER_ERROR_DESCRIPTION,
  DASHBOARD_SERVER_ERROR_TITLE,
  DASHBOARD_SERVER_NOT_OWNER,
  DASHBOARD_SERVER_RETRY,
} from '@/constants/dashboard-server'
import { DashboardSettingsServerSending } from '@/components/dashboard/dashboard-settings-server-sending'
import { DashboardSettingsServerSignUps } from '@/components/dashboard/dashboard-settings-server-sign-ups'
import { DashboardSettingsServerLimits } from '@/components/dashboard/dashboard-settings-server-limits'
import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import { useDashboardSettingsPage } from '@/hooks/use-dashboard-settings-page'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_SETTINGS_VIEW_IDS } from '@/constants/dashboard'
import type { DashboardApiServer } from '@/types/types/dashboard-api'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Info, Warning } from '@phosphor-icons/react'
import { useQueryClient } from '@tanstack/react-query'
import { Notice } from '@repo/ui/components/notice'

export function DashboardSettingsServer() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const server = useDashboardServer()
  const { view } = useDashboardSettingsPage()
  const data = server.data

  const kept = (next: DashboardApiServer) => {
    queryClient.setQueryData(api.server.get.queryKey({}), next)
    void queryClient.invalidateQueries(api.workspace.pathFilter())
  }

  if (server.isError && !data) {
    return (
      <DashboardSettingsPage>
        <EmptySlot
          icon={Warning}
          title={DASHBOARD_SERVER_ERROR_TITLE()}
          description={DASHBOARD_SERVER_ERROR_DESCRIPTION()}
          action={{ label: DASHBOARD_SERVER_RETRY(), onClick: () => server.refetch(), retry: true }}
        />
      </DashboardSettingsPage>
    )
  }

  return (
    <DashboardSettingsPage>
      {data && !data.owner ? (
        <Notice icon={Info} className="mb-6">
          {DASHBOARD_SERVER_NOT_OWNER()}
        </Notice>
      ) : null}
      {view === DASHBOARD_SETTINGS_VIEW_IDS.LIMITS ? (
        <DashboardSettingsServerLimits server={data} onKept={kept} />
      ) : view === DASHBOARD_SETTINGS_VIEW_IDS.SIGN_UPS ? (
        <DashboardSettingsServerSignUps server={data} onKept={kept} />
      ) : (
        <DashboardSettingsServerSending />
      )}
    </DashboardSettingsPage>
  )
}
