import { DashboardCountBadge } from '@/components/dashboard/dashboard-count-badge'
import { DashboardSettingsIntegrationsRow } from '@/components/dashboard/dashboard-settings-integrations-row'
import { DashboardSettingsIntegrationsSdks } from '@/components/dashboard/dashboard-settings-integrations-sdks'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_SOON } from '@/constants/dashboard-live'
import {
  DASHBOARD_SETTINGS_CLI_INSTALL,
  DASHBOARD_SETTINGS_CONNECTIONS,
} from '@/constants/dashboard-settings'
import {
  DESIGN_SYSTEM_API_LANGUAGES,
  DESIGN_SYSTEM_API_SETUPS,
} from '@/constants/design-system-api'
import {
  ArrowRight,
  Code,
  EnvelopeSimple,
  Package,
  Robot,
  Terminal,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { CopyButton } from '@repo/ui/components/copy-button'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'

export function DashboardSettingsIntegrations() {
  const api = useDashboard()
  const keys = useQuery(api.apiKeys.list.queryOptions({ limit: 1 }))
  const webhooks = useQuery(api.webhooks.list.queryOptions({ limit: 1 }))
  const mcp = DESIGN_SYSTEM_API_SETUPS[DESIGN_SYSTEM_API_LANGUAGES.AGENTS]

  return (
    <div className="flex flex-col gap-8">
      <SettingsSection
        title="Send and receive"
        description="The built-in ways to reach this workspace from your own code."
        className="mb-0"
      >
        <DashboardSettingsIntegrationsRow
          icon={EnvelopeSimple}
          title="SMTP"
          description="Send through any app or framework that already speaks SMTP."
          badge={<Badge variant="neutral">{DASHBOARD_SOON}</Badge>}
        />
        <DashboardSettingsIntegrationsRow
          icon={Code}
          title="REST API"
          description="Send, schedule and look up emails with plain HTTPS requests."
          badge={
            <DashboardCountBadge count={keys.data?.total} failed={keys.isError} one="key" many="keys" />
          }
          action={
            <Button asChild size="sm" variant="outline">
              <Link
                to={dashboardPath(DASHBOARD_SCREENS.API_KEYS)}
                data-demo="api-keys"
                className="no-underline"
              >
                Manage API keys
                <ArrowRight />
              </Link>
            </Button>
          }
        />
        <DashboardSettingsIntegrationsRow
          icon={WebhooksLogo}
          title="Webhooks"
          description="Get a request at your own address for every delivery, open, click and bounce."
          badge={
            <DashboardCountBadge
              count={webhooks.data?.total}
              failed={webhooks.isError}
              one="endpoint"
              many="endpoints"
            />
          }
          action={
            <Button asChild size="sm" variant="outline">
              <Link
                to={dashboardPath(DASHBOARD_SCREENS.WEBHOOKS)}
                data-demo="webhooks"
                className="no-underline"
              >
                Add an endpoint
                <ArrowRight />
              </Link>
            </Button>
          }
        />
      </SettingsSection>
      <SettingsSection
        title="For developers and agents"
        description="Tools that call the same API on your behalf."
        className="mb-0"
      >
        <DashboardSettingsIntegrationsRow
          icon={Robot}
          title="MCP server"
          description="Lets an AI agent call every method of the API, with the reach of the key you give it."
        >
          <CodeFigure
            code={mcp.code}
            language={mcp.highlight}
            caption={<CodeFileCaption name={mcp.caption} />}
            actions={<CopyButton value={mcp.code} label="Copy the MCP config" reveal={false} />}
          />
        </DashboardSettingsIntegrationsRow>
        <DashboardSettingsIntegrationsRow
          icon={Terminal}
          title="Command line tool"
          description="Send a test, follow the logs and manage domains from a terminal."
          badge={<Badge variant="neutral">{DASHBOARD_SOON}</Badge>}
        >
          <CodeFigure
            code={DASHBOARD_SETTINGS_CLI_INSTALL}
            language={CODE_LANGUAGES.BASH}
            caption="Install it, sign in and send"
            actions={
              <CopyButton
                value={DASHBOARD_SETTINGS_CLI_INSTALL}
                label="Copy the commands"
                reveal={false}
              />
            }
          />
        </DashboardSettingsIntegrationsRow>
        <DashboardSettingsIntegrationsRow
          icon={Package}
          title="SDKs"
          description="Typed libraries with the same methods in every language. Pick one to see a first call."
          badge={<Badge variant="neutral">{DASHBOARD_SOON}</Badge>}
        >
          <DashboardSettingsIntegrationsSdks />
        </DashboardSettingsIntegrationsRow>
      </SettingsSection>
      <SettingsSection
        title="Connections"
        description="Other tools that send through this workspace. Each one is named for what it does."
        className="mb-0"
      >
        {DASHBOARD_SETTINGS_CONNECTIONS.map((connection) => (
          <DashboardSettingsIntegrationsRow
            key={connection.id}
            icon={connection.icon}
            title={connection.name}
            description={connection.description}
            badge={<Badge variant="neutral">{DASHBOARD_SOON}</Badge>}
          />
        ))}
      </SettingsSection>
    </div>
  )
}
