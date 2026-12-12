import {
  SITE_CHANGELOG_AREAS,
  SITE_CHANGELOG_KINDS,
  SITE_CHANGELOG_SECONDS_PER_MINUTE,
} from '@/constants/site-changelog-sets'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DASHBOARD_PICTURE_EDGE_MAX } from '@repo/api/constants/dashboard-images'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

export const SITE_CHANGELOG_SDK: SiteChangelogRelease[] = [
  {
    date: '2026-12-10',
    version: '1.3.0',
    title: () => m['site.changelog.releases.sdk130Title'](),
    summary: () => m['site.changelog.releases.sdk130Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkWorkspaceImageLead'](),
        line: () =>
          m['site.changelog.notes.sdkWorkspaceImageLine']({ edge: DASHBOARD_PICTURE_EDGE_MAX }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkWorkspaceNamedLead'](),
        line: () => m['site.changelog.notes.sdkWorkspaceNamedLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkWorkspacePlanLead'](),
        line: () => m['site.changelog.notes.sdkWorkspacePlanLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkWorkspaceLimitLead'](),
        line: () => m['site.changelog.notes.sdkWorkspaceLimitLine'](),
        to: docs('errors'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkEmailTopicLead'](),
        line: () => m['site.changelog.notes.sdkEmailTopicLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkStepTopicLead'](),
        line: () => m['site.changelog.notes.sdkStepTopicLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkInboundFilesLead'](),
        line: () => m['site.changelog.notes.sdkInboundFilesLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkInboundDeleteLead'](),
        line: () => m['site.changelog.notes.sdkInboundDeleteLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkBroadcastStarterLead'](),
        line: () => m['site.changelog.notes.sdkBroadcastStarterLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkBroadcastEditLead'](),
        line: () => m['site.changelog.notes.sdkBroadcastEditLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkUnsubscribeReasonLead'](),
        line: () => m['site.changelog.notes.sdkUnsubscribeReasonLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkAutomationVersionsLead'](),
        line: () => m['site.changelog.notes.sdkAutomationVersionsLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkAutomationStepsLead'](),
        line: () => m['site.changelog.notes.sdkAutomationStepsLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkPeopleEventsLead'](),
        line: () => m['site.changelog.notes.sdkPeopleEventsLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkBackfillLead'](),
        line: () => m['site.changelog.notes.sdkBackfillLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkStatisticsLead'](),
        line: () => m['site.changelog.notes.sdkStatisticsLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkAskFilesLead'](),
        line: () => m['site.changelog.notes.sdkAskFilesLine'](),
        to: docs('mcp'),
      },
    ],
  },
  {
    date: '2026-12-07',
    version: '1.2.0',
    published: '2026-12-07',
    title: () => m['site.changelog.releases.sdk120Title'](),
    summary: () => m['site.changelog.releases.sdk120Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkReadmeCliLead'](),
        line: () => m['site.changelog.notes.sdkReadmeCliLine'](),
        to: docs('cli'),
      },
    ],
  },
  {
    date: '2026-12-06',
    version: '1.1.0',
    published: '2026-12-06',
    title: () => m['site.changelog.releases.sdk110Title'](),
    summary: () => m['site.changelog.releases.sdk110Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkRedirectsLead'](),
        line: () => m['site.changelog.notes.sdkRedirectsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkKeyCheckLead'](),
        line: () => m['site.changelog.notes.sdkKeyCheckLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkEdgeLead'](),
        line: () => m['site.changelog.notes.sdkEdgeLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkErrorBodiesLead'](),
        line: () => m['site.changelog.notes.sdkErrorBodiesLine'](),
        to: docs('errors'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkToleranceLead'](),
        line: () => m['site.changelog.notes.sdkToleranceLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkRequestLinksLead'](),
        line: () => m['site.changelog.notes.sdkRequestLinksLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkBundleLead'](),
        line: () => m['site.changelog.notes.sdkBundleLine'](),
      },
    ],
  },
  {
    date: '2026-12-06',
    version: '1.0.0',
    published: '2026-12-06',
    title: () => m['site.changelog.releases.sdk100Title'](),
    summary: () => m['site.changelog.releases.sdk100Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkCallsLead'](),
        line: () => m['site.changelog.notes.sdkCallsLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkErrorsLead'](),
        line: () =>
          m['site.changelog.notes.sdkErrorsLine']({ seconds: DOCS_INDEX.sdk.timeoutSeconds }),
        to: docs('errors'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkFetchLead'](),
        line: () => m['site.changelog.notes.sdkFetchLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkRepeatsLead'](),
        line: () => m['site.changelog.notes.sdkRepeatsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkSignaturesLead'](),
        line: () =>
          m['site.changelog.notes.sdkSignaturesLine']({
            minutes: DOCS_INDEX.sdk.toleranceSeconds / SITE_CHANGELOG_SECONDS_PER_MINUTE,
          }),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkEnvLead'](),
        line: () =>
          m['site.changelog.notes.sdkEnvLine']({
            keyEnv: DOCS_INDEX.sdk.keyEnv,
            urlEnv: DOCS_INDEX.sdk.urlEnv,
          }),
      },
    ],
  },
]
