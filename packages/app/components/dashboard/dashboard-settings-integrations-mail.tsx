import { DashboardCountBadge } from '@/components/dashboard/dashboard-count-badge'
import { DashboardSettingsIntegrationsRow } from '@/components/dashboard/dashboard-settings-integrations-row'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_SOON } from '@/constants/dashboard-live'
import { DASHBOARD_SETTINGS_SMTP_OFF, DASHBOARD_SETTINGS_SMTP_ON } from '@/constants/dashboard-settings'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { ArrowRight, Code, EnvelopeSimple, WebhooksLogo } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'

export function DashboardSettingsIntegrationsMail() {
  const api = useDashboard()
  const keys = useQuery(api.apiKeys.list.queryOptions({ limit: 1 }))
  const webhooks = useQuery(api.webhooks.list.queryOptions({ limit: 1 }))
  const ownServer = useDashboardServer().data?.selfHosted === true
  const inspected = useQuery(api.server.inspect.queryOptions({})).data
  const smtpOn = Boolean(inspected?.smtp)

  return (
    <SettingsSection className="mb-0">
      <DashboardSettingsIntegrationsRow
        icon={EnvelopeSimple}
        title={m['dashboard.settingsIntegrations.smtp']()}
        description={m['dashboard.settingsIntegrations.sendThroughAnyApp']()}
        badge={
          smtpOn ? (
            <Badge variant="success">{DASHBOARD_SETTINGS_SMTP_ON()}</Badge>
          ) : !ownServer ? (
            <Badge variant="neutral">{DASHBOARD_SOON()}</Badge>
          ) : inspected ? (
            <Badge variant="neutral">{DASHBOARD_SETTINGS_SMTP_OFF()}</Badge>
          ) : null
        }
      />
      <DashboardSettingsIntegrationsRow
        icon={Code}
        title={m['dashboard.settingsIntegrations.restApi']()}
        description={m['dashboard.settingsIntegrations.sendScheduleAndLook']()}
        badge={
          <DashboardCountBadge count={keys.data?.total} failed={keys.isError} one={m['dashboard.settingsIntegrations.key']()} many={m['dashboard.settingsIntegrations.keys']()} />
        }
        action={
          <Button asChild size="sm" variant="outline">
            <Link
              to={dashboardPath(DASHBOARD_SCREENS.API_KEYS)}
              data-demo="api-keys"
              className="no-underline"
            >
              {m['dashboard.settingsIntegrations.manageApiKeys']()}
              <ArrowRight />
            </Link>
          </Button>
        }
      />
      <DashboardSettingsIntegrationsRow
        icon={WebhooksLogo}
        title={m['dashboard.settingsIntegrations.webhooks']()}
        description={m['dashboard.settingsIntegrations.getARequestAt']()}
        badge={
          <DashboardCountBadge
            count={webhooks.data?.total}
            failed={webhooks.isError}
            one={m['dashboard.settingsIntegrations.endpoint']()}
            many={m['dashboard.settingsIntegrations.endpoints']()}
          />
        }
        action={
          <Button asChild size="sm" variant="outline">
            <Link
              to={dashboardPath(DASHBOARD_SCREENS.WEBHOOKS)}
              data-demo="webhooks"
              className="no-underline"
            >
              {m['dashboard.settingsIntegrations.addAnEndpoint']()}
              <ArrowRight />
            </Link>
          </Button>
        }
      />
    </SettingsSection>
  )
}
