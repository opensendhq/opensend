import { DashboardCountBadge } from '@/components/dashboard/dashboard-count-badge'
import { DashboardSettingsIntegrationsRow } from '@/components/dashboard/dashboard-settings-integrations-row'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_SOON } from '@/constants/dashboard-live'
import {
  DASHBOARD_SETTINGS_CONNECTIONS,
  DASHBOARD_SETTINGS_SDK_INSTALL,
  DASHBOARD_SETTINGS_SDK_INSTALL_CAPTION,
  DASHBOARD_SETTINGS_SDK_INSTALL_COPY,
  DASHBOARD_SETTINGS_SMTP_OFF,
  DASHBOARD_SETTINGS_SMTP_ON,
  dashboardSettingsCliCommands,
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
  Code,
  EnvelopeSimple,
  Package,
  Robot,
  Terminal,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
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
  const ownServer = useDashboardServer().data?.selfHosted === true
  const inspected = useQuery(api.server.inspect.queryOptions({}, { enabled: ownServer })).data
  const smtpOn = Boolean(inspected?.smtp)
  const mcp = DESIGN_SYSTEM_API_SETUPS[DESIGN_SYSTEM_API_LANGUAGES.AGENTS]
  const cli = siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI)
  const sdk = siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
  const commands = dashboardSettingsCliCommands(cli !== null)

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
          badge={
            !ownServer ? (
              <Badge variant="neutral">{DASHBOARD_SOON}</Badge>
            ) : inspected ? (
              <Badge variant={smtpOn ? 'success' : 'neutral'}>
                {smtpOn ? DASHBOARD_SETTINGS_SMTP_ON : DASHBOARD_SETTINGS_SMTP_OFF}
              </Badge>
            ) : null
          }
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
          description="Lets an AI agent use the API as tools, with the reach of the key you give it."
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
          description="Every tool of the API as a command, for a terminal, a script or an agent."
          badge={<Badge variant="neutral">{cli ? `v${cli.version}` : DASHBOARD_SOON}</Badge>}
        >
          <CodeFigure
            code={commands}
            language={CODE_LANGUAGES.BASH}
            caption={cli ? 'Install it, sign in and send' : 'Sign in and send'}
            actions={<CopyButton value={commands} label="Copy the commands" reveal={false} />}
          />
        </DashboardSettingsIntegrationsRow>
        <DashboardSettingsIntegrationsRow
          icon={Package}
          title="SDK"
          description="A typed TypeScript client for Node.js, Bun, Deno and edge runtimes. Other languages can use the OpenAPI document."
          badge={<Badge variant="neutral">{sdk ? `v${sdk.version}` : DASHBOARD_SOON}</Badge>}
        >
          <div className="grid gap-3">
            {sdk ? (
              <CodeFigure
                code={DASHBOARD_SETTINGS_SDK_INSTALL}
                language={CODE_LANGUAGES.BASH}
                caption={DASHBOARD_SETTINGS_SDK_INSTALL_CAPTION}
                actions={
                  <CopyButton
                    value={DASHBOARD_SETTINGS_SDK_INSTALL}
                    label={DASHBOARD_SETTINGS_SDK_INSTALL_COPY}
                    reveal={false}
                  />
                }
              />
            ) : null}
            <CodeFigure
              code={DOCS_INDEX.snippets.firstEmail}
              language={CODE_LANGUAGES.TS}
              caption="Send an email with the SDK"
              actions={
                <CopyButton
                  value={DOCS_INDEX.snippets.firstEmail}
                  label="Copy the sample"
                  reveal={false}
                />
              }
            />
          </div>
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
