import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import { SITE_CHANGELOG_EXTRA_EMAILS_DOCS } from '@/constants/site-changelog-extra-emails'
import {
  SITE_CHANGELOG_INBOX_DOCS,
  SITE_CHANGELOG_INBOX_EVENT_COUNT,
} from '@/constants/site-changelog-inboxes'
import { SITE_CHANGELOG_SERVER_WAYS_CHANGES } from '@/constants/site-changelog-server-ways'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_MCP_URL } from '@repo/api/constants/product-config'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

export const SITE_CLI_MCP_SERVER_VERSION: string = '0.4.0'

export const SITE_CHANGELOG_CLI: SiteChangelogRelease[] = [
  {
    date: '2026-12-31',
    version: '1.7.0',
    published: '2027-01-01',
    title: () => m['site.changelog.releases.extraEmailsTitle'](),
    summary: () => m['site.changelog.releases.extraEmailsSummary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.extraEmailsFieldLead'](),
        line: () => m['site.changelog.notes.cliExtraEmailsLine'](),
        to: SITE_CHANGELOG_EXTRA_EMAILS_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.planConfirmedLead'](),
        line: () => m['site.changelog.notes.cliPlanConfirmedLine'](),
        to: SITE_CHANGELOG_EXTRA_EMAILS_DOCS,
      },
      ...SITE_CHANGELOG_SERVER_WAYS_CHANGES,
    ],
  },
  {
    date: '2026-12-28',
    version: '1.6.0',
    published: '2026-12-29',
    title: () => m['site.changelog.releases.cli160Title'](),
    summary: () => m['site.changelog.releases.cli160Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.cliInboxThreadsLead'](),
        line: () => m['site.changelog.notes.cliInboxThreadsLine'](),
        to: SITE_CHANGELOG_INBOX_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.cliInboxAnswersLead'](),
        line: () => m['site.changelog.notes.cliInboxAnswersLine'](),
        to: SITE_CHANGELOG_INBOX_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.inboxDraftsLead'](),
        line: () => m['site.changelog.notes.cliInboxDraftsLine'](),
        to: SITE_CHANGELOG_INBOX_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.cliInboxAgentLead'](),
        line: () => m['site.changelog.notes.cliInboxAgentLine'](),
        to: SITE_CHANGELOG_INBOX_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.cliInboxForwardingLead'](),
        line: () => m['site.changelog.notes.cliInboxForwardingLine'](),
        to: SITE_CHANGELOG_INBOX_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.cliInboxBlockLead'](),
        line: () => m['site.changelog.notes.cliInboxBlockLine'](),
        to: SITE_CHANGELOG_INBOX_DOCS,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () =>
          m['site.changelog.notes.inboxEventsLead']({ count: SITE_CHANGELOG_INBOX_EVENT_COUNT }),
        line: () => m['site.changelog.notes.inboxEventsLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.inboxImportLead'](),
        line: () => m['site.changelog.notes.cliInboxImportLine'](),
        to: docs('resend'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.cliAskShownLead'](),
        line: () => m['site.changelog.notes.cliAskShownLine'](),
        to: docs('cli'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliSignedInPageLead'](),
        line: () => m['site.changelog.notes.cliSignedInPageLine'](),
        to: docs('cli'),
      },
    ],
  },
  {
    date: '2026-12-22',
    version: '1.5.0',
    published: '2026-12-23',
    title: () => m['site.changelog.releases.cli150Title'](),
    summary: () => m['site.changelog.releases.cli150Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.mcpAddressLead']({ address: PRODUCT_MCP_URL }),
        line: () =>
          m['site.changelog.notes.mcpAddressCliLine']({
            address: PRODUCT_MCP_URL,
            version: SITE_CLI_MCP_SERVER_VERSION,
          }),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.starterPlanLead'](),
        line: () => m['site.changelog.notes.starterPlanCliLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastWaitsFieldLead'](),
        line: () => m['site.changelog.notes.broadcastWaitsFieldLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliHiddenCharactersLead'](),
        line: () => m['site.changelog.notes.cliHiddenCharactersLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliBrowserOpenedLead'](),
        line: () => m['site.changelog.notes.cliBrowserOpenedLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.shortAccessCodeLead'](),
        line: () => m['site.changelog.notes.shortAccessCliLine'](),
      },
    ],
  },
  {
    date: '2026-12-17',
    version: '1.4.0',
    published: '2026-12-17',
    title: () => m['site.changelog.releases.cli140Title'](),
    summary: () => m['site.changelog.releases.cli140Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastTrackingLead'](),
        line: () => m['site.changelog.notes.broadcastTrackingCliLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliVscodeSetupLead'](),
        line: () => m['site.changelog.notes.cliVscodeSetupLine'](),
        to: docs('cli'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliGrokBuildLead'](),
        line: () => m['site.changelog.notes.cliGrokBuildLine'](),
        to: docs('cli'),
      },
    ],
  },
  {
    date: '2026-12-15',
    version: '1.3.0',
    published: '2026-12-17',
    title: () => m['site.changelog.releases.serverInspectTitle'](),
    summary: () => m['site.changelog.releases.serverInspectSummary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.serverInspectLead'](),
        line: () => m['site.changelog.notes.serverInspectCliLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.webhooksRedeliverLead'](),
        line: () => m['site.changelog.notes.webhooksRedeliverCliLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliAskLead'](),
        line: () => m['site.changelog.notes.cliAskLine'](),
        to: docs('cli'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.inlineImagesLead'](),
        line: () => m['site.changelog.notes.cliInlineImagesLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.statisticsZoneLead'](),
        line: () => m['site.changelog.notes.cliStatisticsZoneLine'](),
        to: docs('sending'),
      },
    ],
  },
  {
    date: '2026-12-13',
    version: '1.2.0',
    published: '2026-12-13',
    title: () => m['site.changelog.releases.cli120Title'](),
    summary: () => m['site.changelog.releases.cli120Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliHelpLead'](),
        line: () => m['site.changelog.notes.cliHelpLine'](),
        to: docs('commands'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliSameCommandsLead'](),
        line: () => m['site.changelog.notes.cliSameCommandsLine'](),
      },
    ],
  },
  {
    date: '2026-12-10',
    version: '1.1.0',
    published: '2026-12-12',
    title: () => m['site.changelog.releases.cli110Title'](),
    summary: () => m['site.changelog.releases.cli110Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliImagesKindLead'](),
        line: () => m['site.changelog.notes.cliImagesKindLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliWorkspaceImageLead'](),
        line: () => m['site.changelog.notes.cliWorkspaceImageLine'](),
        to: docs('commands'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliEmailTopicLead'](),
        line: () => m['site.changelog.notes.cliEmailTopicLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliInboundLead'](),
        line: () => m['site.changelog.notes.cliInboundLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliBroadcastsLead'](),
        line: () => m['site.changelog.notes.cliBroadcastsLine'](),
        to: docs('commands'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliAutomationsLead'](),
        line: () => m['site.changelog.notes.cliAutomationsLine'](),
        to: docs('commands'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliStatisticsLead'](),
        line: () => m['site.changelog.notes.cliStatisticsLine'](),
        to: docs('commands'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliDnsPublishLead'](),
        line: () => m['site.changelog.notes.cliDnsPublishLine'](),
        to: docs('domains'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliHourKeyLead'](),
        line: () => m['site.changelog.notes.cliHourKeyLine'](),
        to: docs('profiles'),
      },
    ],
  },
  {
    date: '2026-12-06',
    version: '1.0.0',
    published: '2026-12-07',
    title: () => m['site.changelog.releases.cli100Title'](),
    summary: () => m['site.changelog.releases.cli100Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliCommandsLead'](),
        line: () => m['site.changelog.notes.cliCommandsLine'](),
        to: docs('commands'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliLoginLead'](),
        line: () => m['site.changelog.notes.cliLoginLine']({ bin: DOCS_FACTS.cli.bin }),
        to: docs('profiles'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliOutputLead'](),
        line: () => m['site.changelog.notes.cliOutputLine'](),
        to: docs('scripting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliUnattendedLead'](),
        line: () => m['site.changelog.notes.cliUnattendedLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliCiLead'](),
        line: () => m['site.changelog.notes.cliCiLine']({ bin: DOCS_FACTS.cli.bin }),
        to: docs('scripting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliInputLead'](),
        line: () => m['site.changelog.notes.cliInputLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.cliBridgeLead'](),
        line: () =>
          m['site.changelog.notes.cliBridgeLine']({
            bin: DOCS_FACTS.cli.bin,
            count: DOCS_FACTS.cli.clients.length,
          }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliCompletionLead'](),
        line: () => m['site.changelog.notes.cliCompletionLine']({ bin: DOCS_FACTS.cli.bin }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliDocsLead'](),
        line: () => m['site.changelog.notes.cliDocsLine'](),
        to: docs('cli'),
      },
    ],
  },
]
