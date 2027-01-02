import {
  SITE_CHANGELOG_AREAS,
  SITE_CHANGELOG_KINDS,
  SITE_CHANGELOG_SECONDS_PER_MINUTE,
} from '@/constants/site-changelog-sets'
import { SITE_CHANGELOG_CEILING_CHANGES } from '@/constants/site-changelog-ceiling'
import { SITE_CHANGELOG_EVEN_WAYS_CHANGES } from '@/constants/site-changelog-even-ways'
import { SITE_CHANGELOG_EXTRA_EMAILS_CHANGES } from '@/constants/site-changelog-extra-emails'
import { SITE_CHANGELOG_INBOX_CHANGES } from '@/constants/site-changelog-inboxes'
import { SITE_CHANGELOG_SERVER_WAYS_CHANGES } from '@/constants/site-changelog-server-ways'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DASHBOARD_PICTURE_EDGE_MAX } from '@repo/api/constants/dashboard-images'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

export const SITE_CHANGELOG_SDK: SiteChangelogRelease[] = [
  {
    date: '2027-01-02',
    version: '1.11.0',
    published: '2027-01-02',
    title: () => m['site.changelog.releases.ceilingTitle'](),
    summary: () => m['site.changelog.releases.ceilingSummary'](),
    changes: [...SITE_CHANGELOG_CEILING_CHANGES],
  },
  {
    date: '2027-01-01',
    version: '1.10.0',
    published: '2027-01-01',
    title: () => m['site.changelog.releases.evenWaysTitle'](),
    summary: () => m['site.changelog.releases.evenWaysSummary'](),
    changes: [...SITE_CHANGELOG_EVEN_WAYS_CHANGES],
  },
  {
    date: '2026-12-31',
    version: '1.9.0',
    published: '2027-01-01',
    title: () => m['site.changelog.releases.extraEmailsTitle'](),
    summary: () => m['site.changelog.releases.extraEmailsSummary'](),
    changes: [...SITE_CHANGELOG_EXTRA_EMAILS_CHANGES, ...SITE_CHANGELOG_SERVER_WAYS_CHANGES],
  },
  {
    date: '2026-12-28',
    version: '1.8.0',
    published: '2026-12-29',
    title: () => m['site.changelog.releases.inboxesTitle'](),
    summary: () => m['site.changelog.releases.inboxesSummary'](),
    changes: [...SITE_CHANGELOG_INBOX_CHANGES],
  },
  {
    date: '2026-12-22',
    version: '1.7.0',
    published: '2026-12-23',
    title: () => m['site.changelog.releases.starterPlanTitle'](),
    summary: () => m['site.changelog.releases.starterPlanSummary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.starterPlanLead'](),
        line: () => m['site.changelog.notes.starterPlanLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.checkoutPortalLead'](),
        line: () => m['site.changelog.notes.checkoutPortalLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.noExtraFieldsLead'](),
        line: () => m['site.changelog.notes.noExtraFieldsLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.planAheadLead'](),
        line: () => m['site.changelog.notes.planAheadLine'](),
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
        lead: () => m['site.changelog.notes.idempotencyKeyCheckedLead'](),
        line: () => m['site.changelog.notes.idempotencyKeyCheckedLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkIdIsTextLead'](),
        line: () => m['site.changelog.notes.sdkIdIsTextLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.shortAccessCodeLead'](),
        line: () => m['site.changelog.notes.shortAccessCodeLine'](),
      },
    ],
  },
  {
    date: '2026-12-17',
    version: '1.6.0',
    published: '2026-12-17',
    title: () => m['site.changelog.releases.broadcastTrackingTitle'](),
    summary: () => m['site.changelog.releases.broadcastTrackingSummary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastTrackingLead'](),
        line: () => m['site.changelog.notes.broadcastTrackingSdkLine'](),
        to: docs('broadcasts'),
      },
    ],
  },
  {
    date: '2026-12-15',
    version: '1.5.0',
    published: '2026-12-17',
    title: () => m['site.changelog.releases.serverInspectTitle'](),
    summary: () => m['site.changelog.releases.serverInspectSummary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.serverInspectLead'](),
        line: () => m['site.changelog.notes.serverInspectLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.webhooksRedeliverLead'](),
        line: () => m['site.changelog.notes.webhooksRedeliverLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkRetriesLead'](),
        line: () => m['site.changelog.notes.sdkRetriesLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkEachLead'](),
        line: () => m['site.changelog.notes.sdkEachLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkCallTimeoutLead'](),
        line: () => m['site.changelog.notes.sdkCallTimeoutLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.inlineImagesLead'](),
        line: () => m['site.changelog.notes.sdkInlineImagesLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.statisticsZoneLead'](),
        line: () => m['site.changelog.notes.sdkStatisticsZoneLine'](),
        to: docs('sending'),
      },
    ],
  },
  {
    date: '2026-12-13',
    version: '1.4.0',
    published: '2026-12-13',
    title: () => m['site.changelog.releases.sdk140Title'](),
    summary: () => m['site.changelog.releases.sdk140Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkDescriptionsLead'](),
        line: () => m['site.changelog.notes.sdkDescriptionsLine'](),
        to: docs('api'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkRefusalsLead'](),
        line: () => m['site.changelog.notes.sdkRefusalsLine'](),
        to: docs('errors'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.sdkSendFieldsLead'](),
        line: () => m['site.changelog.notes.sdkSendFieldsLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkSendEffectsLead'](),
        line: () => m['site.changelog.notes.sdkSendEffectsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkSameCodeLead'](),
        line: () => m['site.changelog.notes.sdkSameCodeLine'](),
      },
    ],
  },
  {
    date: '2026-12-10',
    version: '1.3.0',
    published: '2026-12-12',
    title: () => m['site.changelog.releases.sdk130Title'](),
    summary: () => m['site.changelog.releases.sdk130Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkFontsLead'](),
        line: () => m['site.changelog.notes.sdkFontsLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkWorkspacesLead'](),
        line: () =>
          m['site.changelog.notes.sdkWorkspacesLine']({ edge: DASHBOARD_PICTURE_EDGE_MAX }),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkTopicsLead'](),
        line: () => m['site.changelog.notes.sdkTopicsLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkReceivedLead'](),
        line: () => m['site.changelog.notes.sdkReceivedLine'](),
        to: docs('receiving'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkBroadcastsLead'](),
        line: () => m['site.changelog.notes.sdkBroadcastsLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkAutomationsLead'](),
        line: () => m['site.changelog.notes.sdkAutomationsLine'](),
        to: docs('automations'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkObserveLead'](),
        line: () => m['site.changelog.notes.sdkObserveLine'](),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkAskFilesLead'](),
        line: () => m['site.changelog.notes.sdkAskFilesLine'](),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkDnsPublishLead'](),
        line: () => m['site.changelog.notes.sdkDnsPublishLine'](),
        to: docs('domains'),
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
          m['site.changelog.notes.sdkErrorsLine']({ seconds: DOCS_FACTS.sdk.timeoutSeconds }),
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
            minutes: DOCS_FACTS.sdk.toleranceSeconds / SITE_CHANGELOG_SECONDS_PER_MINUTE,
          }),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkEnvLead'](),
        line: () =>
          m['site.changelog.notes.sdkEnvLine']({
            keyEnv: DOCS_FACTS.sdk.keyEnv,
            urlEnv: DOCS_FACTS.sdk.urlEnv,
          }),
      },
    ],
  },
]
