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
import type { DashboardDocsLanguageFacts } from '@repo/api/types/interfaces/dashboard-docs'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_CLASS, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

const python: DashboardDocsLanguageFacts = DOCS_FACTS.languages.python

export const SITE_CHANGELOG_PYTHON: SiteChangelogRelease[] = [
  {
    date: '2027-01-02',
    version: '1.7.0',
    published: '2027-01-02',
    title: () => m['site.changelog.releases.ceilingTitle'](),
    summary: () => m['site.changelog.releases.ceilingSummary'](),
    changes: [...SITE_CHANGELOG_CEILING_CHANGES],
  },
  {
    date: '2027-01-01',
    version: '1.6.0',
    published: '2027-01-01',
    title: () => m['site.changelog.releases.evenWaysTitle'](),
    summary: () => m['site.changelog.releases.evenWaysSummary'](),
    changes: [...SITE_CHANGELOG_EVEN_WAYS_CHANGES],
  },
  {
    date: '2026-12-31',
    version: '1.5.0',
    published: '2027-01-01',
    title: () => m['site.changelog.releases.extraEmailsTitle'](),
    summary: () => m['site.changelog.releases.extraEmailsSummary'](),
    changes: [...SITE_CHANGELOG_EXTRA_EMAILS_CHANGES, ...SITE_CHANGELOG_SERVER_WAYS_CHANGES],
  },
  {
    date: '2026-12-28',
    version: '1.4.0',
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
    version: '1.3.0',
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
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.shortAccessCodeLead'](),
        line: () => m['site.changelog.notes.shortAccessCodeLine'](),
      },
    ],
  },
  {
    date: '2026-12-15',
    version: '1.2.0',
    published: '2026-12-17',
    title: () => m['site.changelog.releases.serverInspectTitle'](),
    summary: () => m['site.changelog.releases.serverInspectSummary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastTrackingLead'](),
        line: () => m['site.changelog.notes.broadcastTrackingLanguageLine'](),
        to: docs('broadcasts'),
      },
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
            option: 'max_retries',
            field: 'retry_after',
          }),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkEachLead'](),
        line: () =>
          m['site.changelog.notes.languageEachLine']({
            call: `each(${PRODUCT_SLUG}.contacts.list)`,
          }),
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
    version: '1.1.0',
    published: '2026-12-13',
    title: () => m['site.changelog.releases.python110Title'](),
    summary: () => m['site.changelog.releases.python110Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.pythonHintsLead'](),
        line: () => m['site.changelog.notes.pythonHintsLine']({ module: python.module }),
        to: docs('api'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.pythonReadmeLead'](),
        line: () => m['site.changelog.notes.pythonReadmeLine'](),
      },
    ],
  },
  {
    date: '2026-12-12',
    version: '1.0.0',
    published: '2026-12-13',
    title: () => m['site.changelog.releases.python100Title'](),
    summary: () => m['site.changelog.releases.python100Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.pythonCallsLead'](),
        line: () => m['site.changelog.notes.pythonCallsLine']({ client: PRODUCT_SLUG }),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.pythonTypesLead'](),
        line: () => m['site.changelog.notes.pythonTypesLine']({ module: python.module }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.pythonPlainLead'](),
        line: () => m['site.changelog.notes.pythonPlainLine']({ floor: python.floor }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.pythonErrorsLead'](),
        line: () =>
          m['site.changelog.notes.pythonErrorsLine']({
            error: `${PRODUCT_CLASS}Error`,
            minutes: python.toleranceSeconds / SITE_CHANGELOG_SECONDS_PER_MINUTE,
          }),
        to: docs('webhooks'),
      },
    ],
  },
]
