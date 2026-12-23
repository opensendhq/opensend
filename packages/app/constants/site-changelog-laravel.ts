import {
  SITE_CHANGELOG_AREAS,
  SITE_CHANGELOG_KINDS,
  SITE_CHANGELOG_SECONDS_PER_MINUTE,
} from '@/constants/site-changelog-sets'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import type { DashboardDocsLaravelFacts } from '@repo/api/types/interfaces/dashboard-docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME, PRODUCT_PHP_NAMESPACE } from '@repo/api/constants/product-config'
import { SDK_PHP_CLIENT } from '@repo/api/constants/sdk-php'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

const laravel: DashboardDocsLaravelFacts = DOCS_INDEX.laravel

export const SITE_CHANGELOG_LARAVEL: SiteChangelogRelease[] = [
  {
    date: '2026-12-23',
    version: '1.3.0',
    published: '2026-12-23',
    title: () => m['site.changelog.releases.laravel130Title'](),
    summary: () => m['site.changelog.releases.laravel130Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.idempotencyKeyCheckedLead'](),
        line: () => m['site.changelog.notes.idempotencyKeyCheckedLine'](),
        to: docs('sdk'),
      },
    ],
  },
  {
    date: '2026-12-17',
    version: '1.2.0',
    published: '2026-12-17',
    title: () => m['site.changelog.releases.laravel120Title'](),
    summary: () => m['site.changelog.releases.laravel120Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.laravelInlineImagesLead'](),
        line: () => m['site.changelog.notes.laravelInlineImagesLine'](),
        to: docs('sending'),
      },
    ],
  },
  {
    date: '2026-12-16',
    version: '1.1.0',
    published: '2026-12-17',
    title: () => m['site.changelog.releases.laravel110Title'](),
    summary: () => m['site.changelog.releases.laravel110Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkRetriesLead'](),
        line: () => m['site.changelog.notes.laravelRetriesLine'](),
        to: docs('sdk'),
      },
    ],
  },
  {
    date: '2026-12-13',
    version: '1.0.0',
    published: '2026-12-13',
    title: () => m['site.changelog.releases.laravel100Title'](),
    summary: () => m['site.changelog.releases.laravel100Summary']({ product: PRODUCT_NAME }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.laravelMailLead'](),
        line: () => m['site.changelog.notes.laravelMailLine']({ mailer: laravel.mailer }),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.laravelFacadeLead'](),
        line: () =>
          m['site.changelog.notes.laravelFacadeLine']({
            call: `${PRODUCT_PHP_NAMESPACE}::emails()->send([...])`,
            client: `${PRODUCT_PHP_NAMESPACE}\\${SDK_PHP_CLIENT}`,
          }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.laravelWebhooksLead'](),
        line: () =>
          m['site.changelog.notes.laravelWebhooksLine']({
            path: `/${laravel.webhookPath}`,
            minutes: laravel.toleranceSeconds / SITE_CHANGELOG_SECONDS_PER_MINUTE,
          }),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () =>
          m['site.changelog.notes.laravelRunsLead']({
            oldest: laravel.frameworks[0] ?? '',
            newest: laravel.frameworks.at(-1) ?? '',
          }),
        line: () =>
          m['site.changelog.notes.laravelRunsLine']({
            oldest: laravel.frameworks[0] ?? '',
            newest: laravel.frameworks.at(-1) ?? '',
            floor: laravel.floor,
          }),
      },
    ],
  },
]
