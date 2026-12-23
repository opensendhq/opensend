import { DashboardCountBadge } from '@/components/dashboard/dashboard-count-badge'
import { DashboardSettingsAgentInstalls } from '@/components/dashboard/dashboard-settings-agent-installs'
import { DashboardSettingsIntegrationsRow } from '@/components/dashboard/dashboard-settings-integrations-row'
import { AGENT_INSTALL_REACHABLE } from '@/constants/agent-installs'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_SOON } from '@/constants/dashboard-live'
import {
  DASHBOARD_SETTINGS_CONNECTION_GUIDE,
  DASHBOARD_SETTINGS_CONNECTIONS,
  DASHBOARD_SETTINGS_SDK_INSTALL,
  DASHBOARD_SETTINGS_SDK_INSTALL_CAPTION,
  DASHBOARD_SETTINGS_SDK_INSTALL_COPY,
  DASHBOARD_SETTINGS_SMTP_OFF,
  DASHBOARD_SETTINGS_SMTP_ON,
  dashboardSettingsCliCommands,
  dashboardSettingsConnectionGuideLabel,
} from '@/constants/dashboard-settings'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import {
  DESIGN_SYSTEM_API_LANGUAGES,
  DESIGN_SYSTEM_API_SETUPS,
} from '@/constants/design-system-api'
import {
  ArrowRight,
  ArrowSquareOut,
  Code,
  EnvelopeSimple,
  Package,
  Terminal,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { CopyButton } from '@repo/ui/components/copy-button'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'

export function DashboardSettingsIntegrations() {
  const api = useDashboard()
  const keys = useQuery(api.apiKeys.list.queryOptions({ limit: 1 }))
  const webhooks = useQuery(api.webhooks.list.queryOptions({ limit: 1 }))
  const ownServer = useDashboardServer().data?.selfHosted === true
  const inspected = useQuery(api.server.inspect.queryOptions({})).data
  const smtpOn = Boolean(inspected?.smtp)
  const mcp = DESIGN_SYSTEM_API_SETUPS()[DESIGN_SYSTEM_API_LANGUAGES.AGENTS]
  const cli = siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI)
  const sdk = siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
  const commands = dashboardSettingsCliCommands(cli !== null)

  return (
    <div className="flex flex-col gap-8">
      <SettingsSection
        title={m['dashboard.settingsIntegrations.sendAndReceive']()}
        description={m['dashboard.settingsIntegrations.theBuiltInWays']()}
        className="mb-0"
      >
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
      <SettingsSection
        title={m['dashboard.settingsIntegrations.forDevelopersAndAgents']()}
        description={m['dashboard.settingsIntegrations.toolsThatCallThe']()}
        className="mb-0"
      >
        <DashboardSettingsIntegrationsRow
          icon={BRAND_ICONS.MCP}
          title={m['dashboard.settingsIntegrations.mcpServer']()}
          description={m['dashboard.settingsIntegrations.letsAnAiAgent']()}
          action={AGENT_INSTALL_REACHABLE ? <DashboardSettingsAgentInstalls /> : undefined}
        >
          <CodeFigure
            code={mcp.code}
            language={mcp.highlight}
            caption={<CodeFileCaption name={mcp.caption} />}
            actions={<CopyButton value={mcp.code} label={m['dashboard.settingsIntegrations.copyTheMcpConfig']()} reveal={false} />}
          />
        </DashboardSettingsIntegrationsRow>
        <DashboardSettingsIntegrationsRow
          icon={Terminal}
          title={m['dashboard.settingsIntegrations.commandLineTool']()}
          description={m['dashboard.settingsIntegrations.everyToolOfThe']()}
          badge={<Badge variant="neutral">{cli ? `v${cli.version}` : DASHBOARD_SOON()}</Badge>}
        >
          <CodeFigure
            code={commands}
            language={CODE_LANGUAGES.BASH}
            caption={cli ? m['dashboard.settingsIntegrations.installItSignIn']() : m['dashboard.settingsIntegrations.signInAndSend']()}
            actions={<CopyButton value={commands} label={m['dashboard.settingsIntegrations.copyTheCommands']()} reveal={false} />}
          />
        </DashboardSettingsIntegrationsRow>
        <DashboardSettingsIntegrationsRow
          icon={Package}
          title={m['dashboard.settingsIntegrations.sdk']()}
          description={m['dashboard.settingsIntegrations.aTypedTypeScriptClient']()}
          badge={<Badge variant="neutral">{sdk ? `v${sdk.version}` : DASHBOARD_SOON()}</Badge>}
        >
          <div className="grid gap-3">
            {sdk ? (
              <CodeFigure
                code={DASHBOARD_SETTINGS_SDK_INSTALL}
                language={CODE_LANGUAGES.BASH}
                caption={DASHBOARD_SETTINGS_SDK_INSTALL_CAPTION()}
                actions={
                  <CopyButton
                    value={DASHBOARD_SETTINGS_SDK_INSTALL}
                    label={DASHBOARD_SETTINGS_SDK_INSTALL_COPY()}
                    reveal={false}
                  />
                }
              />
            ) : null}
            <CodeFigure
              code={DOCS_INDEX.snippets.firstEmail}
              language={CODE_LANGUAGES.TS}
              caption={m['dashboard.settingsIntegrations.sendAnEmailWith']()}
              actions={
                <CopyButton
                  value={DOCS_INDEX.snippets.firstEmail}
                  label={m['dashboard.settingsIntegrations.copyTheSample']()}
                  reveal={false}
                />
              }
            />
          </div>
        </DashboardSettingsIntegrationsRow>
      </SettingsSection>
      <SettingsSection
        title={m['dashboard.settingsIntegrations.connections']()}
        description={m['dashboard.settingsIntegrations.otherToolsThatWork']()}
        className="mb-0"
      >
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
    </div>
  )
}
