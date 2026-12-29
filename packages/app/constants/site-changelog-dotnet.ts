import {
  SITE_CHANGELOG_AREAS,
  SITE_CHANGELOG_KINDS,
  SITE_CHANGELOG_SECONDS_PER_MINUTE,
} from '@/constants/site-changelog-sets'
import { SITE_CHANGELOG_INBOX_CHANGES } from '@/constants/site-changelog-inboxes'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import type { DashboardDocsLanguageFacts } from '@repo/api/types/interfaces/dashboard-docs'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_SLUG } from '@repo/api/constants/product-config'
import {
  SDK_DOTNET_BODY,
  SDK_DOTNET_CLIENT,
  SDK_DOTNET_ERROR,
  SDK_DOTNET_WEBHOOK,
} from '@repo/api/constants/sdk-dotnet'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

const dotnet: DashboardDocsLanguageFacts = DOCS_FACTS.languages.dotnet

export const SITE_CHANGELOG_DOTNET: SiteChangelogRelease[] = [
  {
    date: '2026-12-28',
    version: '1.3.0',
    published: '2026-12-29',
    title: () => m['site.changelog.releases.inboxesKeptTitle'](),
    summary: () => m['site.changelog.releases.inboxesKeptSummary'](),
    changes: [
      ...SITE_CHANGELOG_INBOX_CHANGES,
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.keptConnectionsLead'](),
        line: () => m['site.changelog.notes.keptConnectionsLine'](),
        to: docs('sdk'),
      },
    ],
  },
  {
    date: '2026-12-22',
    version: '1.2.0',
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
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.shortAccessCodeLead'](),
        line: () => m['site.changelog.notes.shortAccessCodeLine'](),
      },
    ],
  },
  {
    date: '2026-12-15',
    version: '1.1.0',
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
        line: () =>
          m['site.changelog.notes.languageRetriesLine']({
            option: 'MaxRetries',
            field: 'RetryAfter',
          }),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkEachLead'](),
        line: () =>
          m['site.changelog.notes.languageEachLine']({
            call: `${SDK_DOTNET_CLIENT}.EachAsync(${PRODUCT_SLUG}.Contacts.ListAsync)`,
          }),
        to: docs('sdk'),
      },
    ],
  },
  {
    date: '2026-12-13',
    version: '1.0.0',
    published: '2026-12-13',
    title: () => m['site.changelog.releases.dotnet100Title'](),
    summary: () => m['site.changelog.releases.dotnet100Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.dotnetCallsLead'](),
        line: () =>
          m['site.changelog.notes.dotnetCallsLine']({
            call: `${PRODUCT_SLUG}.Emails.SendAsync(...)`,
            group: `${PRODUCT_SLUG}.ApiKeys`,
          }),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.dotnetBodiesLead'](),
        line: () => m['site.changelog.notes.dotnetBodiesLine']({ body: SDK_DOTNET_BODY }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.dotnetPlainLead'](),
        line: () => m['site.changelog.notes.dotnetPlainLine']({ floor: dotnet.floor }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.dotnetErrorsLead'](),
        line: () =>
          m['site.changelog.notes.dotnetErrorsLine']({
            error: SDK_DOTNET_ERROR,
            verify: `${SDK_DOTNET_WEBHOOK}.Verify`,
            minutes: dotnet.toleranceSeconds / SITE_CHANGELOG_SECONDS_PER_MINUTE,
          }),
        to: docs('webhooks'),
      },
    ],
  },
]
