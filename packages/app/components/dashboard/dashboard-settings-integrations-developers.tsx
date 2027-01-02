import { DashboardSettingsAgentInstalls } from '@/components/dashboard/dashboard-settings-agent-installs'
import { DashboardSettingsIntegrationsRow } from '@/components/dashboard/dashboard-settings-integrations-row'
import { AGENT_INSTALL_REACHABLE } from '@/constants/agent-installs'
import { DASHBOARD_SOON } from '@/constants/dashboard-live'
import {
  DASHBOARD_SETTINGS_SDK_INSTALL,
  DASHBOARD_SETTINGS_SDK_INSTALL_CAPTION,
  DASHBOARD_SETTINGS_SDK_INSTALL_COPY,
  dashboardSettingsCliCommands,
} from '@/constants/dashboard-settings'
import {
  DESIGN_SYSTEM_API_LANGUAGES,
  DESIGN_SYSTEM_API_SETUPS,
} from '@/constants/design-system-api'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { Package, Terminal } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { CopyButton } from '@repo/ui/components/copy-button'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'

export function DashboardSettingsIntegrationsDevelopers() {
  const mcp = DESIGN_SYSTEM_API_SETUPS()[DESIGN_SYSTEM_API_LANGUAGES.AGENTS]
  const cli = siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI)
  const sdk = siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
  const commands = dashboardSettingsCliCommands(cli !== null)

  return (
    <SettingsSection className="mb-0">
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
  )
}
