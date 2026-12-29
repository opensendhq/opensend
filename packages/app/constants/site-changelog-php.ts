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
import { SDK_PHP_CLIENT, SDK_PHP_ERROR, SDK_PHP_WEBHOOK } from '@repo/api/constants/sdk-php'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

const php: DashboardDocsLanguageFacts = DOCS_FACTS.languages.php

export const SITE_CHANGELOG_PHP: SiteChangelogRelease[] = [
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
        line: () => m['site.changelog.notes.keptConnectionsPhpLine'](),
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
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.phpSecretsHiddenLead'](),
        line: () => m['site.changelog.notes.phpSecretsHiddenLine'](),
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
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.readmeEverySdkLead'](),
        line: () => m['site.changelog.notes.readmeEverySdkLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkRetriesLead'](),
        line: () =>
          m['site.changelog.notes.languageRetriesLine']({
            option: 'maxRetries:',
            field: 'retryAfter',
          }),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkEachLead'](),
        line: () =>
          m['site.changelog.notes.languageEachLine']({
            call: `${SDK_PHP_CLIENT}::each($${PRODUCT_SLUG}->contacts->list(...))`,
          }),
        to: docs('sdk'),
      },
    ],
  },
  {
    date: '2026-12-13',
    version: '1.0.0',
    published: '2026-12-13',
    title: () => m['site.changelog.releases.php100Title'](),
    summary: () => m['site.changelog.releases.php100Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.phpCallsLead'](),
        line: () =>
          m['site.changelog.notes.phpCallsLine']({
            call: `$${PRODUCT_SLUG}->emails->send([...])`,
            group: `$${PRODUCT_SLUG}->apiKeys`,
          }),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.phpArraysLead'](),
        line: () => m['site.changelog.notes.phpArraysLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.phpPlainLead'](),
        line: () => m['site.changelog.notes.phpPlainLine']({ floor: php.floor }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.phpErrorsLead'](),
        line: () =>
          m['site.changelog.notes.phpErrorsLine']({
            error: `${php.module}\\${SDK_PHP_ERROR}`,
            verify: `${php.module}\\${SDK_PHP_WEBHOOK}::verify`,
            minutes: php.toleranceSeconds / SITE_CHANGELOG_SECONDS_PER_MINUTE,
          }),
        to: docs('webhooks'),
      },
    ],
  },
]
