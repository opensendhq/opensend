import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_BROADCAST_CHUNK } from '@repo/api/constants/dashboard-broadcasts'
import { DASHBOARD_PLATFORM_BATCH_TIMEOUT_MS } from '@repo/api/constants/dashboard-platform'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { fillPath } from '@repo/api/constants/paths'
import {
  PRODUCT_IMAGE,
  PRODUCT_NAME,
  PRODUCT_SERVER_COMMAND,
  PRODUCT_SERVER_PACKAGE,
} from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

export const SITE_SERVER_FIRST_VERSION: string = '0.1.0'

export const SITE_SERVER_OPEN_EMAIL_VERSION: string = '0.2.0'

export const SITE_SERVER_ENGINE_VERSION: string = '0.2.0'

export const SITE_CHANGELOG_MS_PER_SECOND: number = 1000

export const SITE_SENDING_HOLDS_LINE = (): string =>
  m['site.changelog.notes.sendingHoldsLine']({
    platform: APP_NAME,
    count: DASHBOARD_BROADCAST_CHUNK,
    seconds: DASHBOARD_PLATFORM_BATCH_TIMEOUT_MS / SITE_CHANGELOG_MS_PER_SECOND,
  })

export const SITE_CHANGELOG_SERVER: SiteChangelogRelease[] = [
  {
    date: '2026-12-15',
    version: SITE_SERVER_OPEN_EMAIL_VERSION,
    published: '2026-12-15',
    title: () => m['site.changelog.releases.server020Title']({ openEmail: OPEN_EMAIL_NAME }),
    summary: () =>
      m['site.changelog.releases.server020Summary']({
        openEmail: OPEN_EMAIL_NAME,
        platform: APP_NAME,
      }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverEngineLead'](),
        line: () => m['site.changelog.notes.serverEngineLine']({ platform: APP_NAME }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverOpenEmailLead']({ openEmail: OPEN_EMAIL_NAME }),
        line: () => m['site.changelog.notes.serverOpenEmailLine']({ openEmail: OPEN_EMAIL_NAME }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverImageAgainLead'](),
        line: () => m['site.changelog.notes.serverImageAgainLine'](),
        to: APP_PATHS.SELF_HOST,
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.sendingHoldsLead'](),
        line: SITE_SENDING_HOLDS_LINE,
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverKeyCheckLead'](),
        line: () => m['site.changelog.notes.serverKeyCheckLine']({ platform: APP_NAME }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverDomainOnceLead'](),
        line: () => m['site.changelog.notes.serverDomainOnceLine']({ platform: APP_NAME }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverWebhookGoneLead'](),
        line: () => m['site.changelog.notes.serverWebhookGoneLine']({ platform: APP_NAME }),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverCertNamedLead'](),
        line: () => m['site.changelog.notes.serverCertNamedLine'](),
      },
    ],
  },
  {
    date: '2026-12-13',
    version: SITE_SERVER_FIRST_VERSION,
    published: '2026-12-13',
    title: () => m['site.changelog.releases.server010Title'](),
    summary: () => m['site.changelog.releases.server010Summary']({ product: PRODUCT_NAME }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverProgramLead'](),
        line: () => m['site.changelog.notes.serverProgramLine']({ command: PRODUCT_SERVER_COMMAND }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverFormsLead'](),
        line: () =>
          m['site.changelog.notes.serverFormsLine']({
            image: PRODUCT_IMAGE,
            package: PRODUCT_SERVER_PACKAGE,
          }),
        to: APP_PATHS.SELF_HOST,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSetupLead'](),
        line: () => m['site.changelog.notes.serverSetupLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSendingLead']({ platform: APP_NAME }),
        line: () => m['site.changelog.notes.serverSendingLine']({ platform: APP_NAME }),
      },
    ],
  },
]
