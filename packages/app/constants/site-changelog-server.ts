import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { APP_NAME, APP_SLUG } from '@repo/api/constants/app-config'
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

export const SITE_SERVER_CONTENT_ID_VERSION: string = '0.3.0'

export const SITE_SERVER_CONTENT_ID_ENGINE: string = '0.2.0'

export const SITE_SERVER_PLATFORM_URL_SETTING: string = `${APP_SLUG.toUpperCase()}_API_URL`

export const SITE_CHANGELOG_MS_PER_SECOND: number = 1000

export const SITE_SENDING_HOLDS_LINE = (): string =>
  m['site.changelog.notes.sendingHoldsLine']({
    platform: APP_NAME,
    count: DASHBOARD_BROADCAST_CHUNK,
    seconds: DASHBOARD_PLATFORM_BATCH_TIMEOUT_MS / SITE_CHANGELOG_MS_PER_SECOND,
  })

export const SITE_CHANGELOG_SERVER: SiteChangelogRelease[] = [
  {
    date: '2026-12-17',
    version: SITE_SERVER_CONTENT_ID_VERSION,
    published: '2026-12-17',
    title: () => m['site.changelog.releases.server030Title'](),
    summary: () =>
      m['site.changelog.releases.server030Summary']({ engine: SITE_SERVER_CONTENT_ID_ENGINE }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverUpgradeAnyLead'](),
        line: () =>
          m['site.changelog.notes.serverUpgradeAnyLine']({
            version: SITE_SERVER_OPEN_EMAIL_VERSION,
            package: PRODUCT_SERVER_PACKAGE,
          }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () =>
          m['site.changelog.notes.serverEngineNewerLead']({ engine: SITE_SERVER_CONTENT_ID_ENGINE }),
        line: () => m['site.changelog.notes.serverEngineNewerLine'](),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverDockerEveryLead'](),
        line: () =>
          m['site.changelog.notes.serverDockerEveryLine']({
            platformUrl: SITE_SERVER_PLATFORM_URL_SETTING,
          }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.inlineImagesLead'](),
        line: () => m['site.changelog.notes.inlineImagesLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.statisticsZoneLead'](),
        line: () => m['site.changelog.notes.statisticsZoneLine'](),
        to: docs('sending'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.BROADCASTS,
        lead: () => m['site.changelog.notes.broadcastTrackingLead'](),
        line: () => m['site.changelog.notes.broadcastTrackingPlatformLine'](),
        to: docs('broadcasts'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.AGENTS,
        lead: () => m['site.changelog.notes.askDocumentsLead'](),
        line: () => m['site.changelog.notes.askDocumentsLine'](),
        to: docs('mcp'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.domainTabsLead'](),
        line: () => m['site.changelog.notes.domainTabsLine'](),
        to: docs('domains'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.EMAILS,
        lead: () => m['site.changelog.notes.deleteEverywhereLead'](),
        line: () => m['site.changelog.notes.deleteEverywhereLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.animatedSmallerLead'](),
        line: () => m['site.changelog.notes.animatedSmallerLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.OPERATIONS,
        lead: () => m['site.changelog.notes.workspacePictureStorageLead'](),
        line: () => m['site.changelog.notes.workspacePictureStorageLine'](),
        to: docs('limits'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.IMPROVED,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.apiHeadersLead'](),
        line: () => m['site.changelog.notes.apiHeadersLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.TEMPLATES,
        lead: () => m['site.changelog.notes.starterFontsLead'](),
        line: () => m['site.changelog.notes.starterFontsLine'](),
        to: docs('templates'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.FIXED,
        area: SITE_CHANGELOG_AREAS.AUTOMATIONS,
        lead: () => m['site.changelog.notes.automationVersionsPageLead'](),
        line: () => m['site.changelog.notes.automationVersionsPageLine'](),
        to: docs('automations'),
      },
    ],
  },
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
