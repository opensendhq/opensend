import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

export const SITE_CHANGELOG_CLI: SiteChangelogRelease[] = [
  {
    date: '2026-12-10',
    version: '1.1.0',
    title: () => m['site.changelog.releases.cli110Title'](),
    summary: () => m['site.changelog.releases.cli110Summary'](),
    changes: [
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
        lead: () => m['site.changelog.notes.cliInboundFilesLead'](),
        line: () => m['site.changelog.notes.cliInboundFilesLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliInboundDeleteLead'](),
        line: () => m['site.changelog.notes.cliInboundDeleteLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliBroadcastStarterLead'](),
        line: () => m['site.changelog.notes.cliBroadcastStarterLine'](),
        to: docs('commands'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliBroadcastEditLead'](),
        line: () => m['site.changelog.notes.cliBroadcastEditLine'](),
        to: docs('commands'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliAutomationVersionsLead'](),
        line: () => m['site.changelog.notes.cliAutomationVersionsLine'](),
        to: docs('commands'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliBackfillLead'](),
        line: () => m['site.changelog.notes.cliBackfillLine'](),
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
        line: () => m['site.changelog.notes.cliLoginLine']({ bin: DOCS_INDEX.cli.bin }),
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
        line: () => m['site.changelog.notes.cliCiLine']({ bin: DOCS_INDEX.cli.bin }),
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
            bin: DOCS_INDEX.cli.bin,
            count: DOCS_INDEX.cli.clients.length,
          }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.cliCompletionLead'](),
        line: () => m['site.changelog.notes.cliCompletionLine']({ bin: DOCS_INDEX.cli.bin }),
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
