import {
  OPEN_EMAIL_FILES_MAX_BYTES,
  OPEN_EMAIL_LISTED_AT_ONCE,
  OPEN_EMAIL_NAME,
} from '@repo/api/constants/open-email'
import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import { SITE_CLOUDFLARE_PATH, SITE_OPEN_EMAIL_PATH } from '@/constants/site-sending'
import { SITE_SERVER_EVEN_WAYS_VERSION } from '@/constants/site-server-versions'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import type { SiteChangelogChange } from '@/types/interfaces/site-changelog'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { DOCS_WAY_HEADS } from '@/constants/docs-way-heads'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'
import { DOCS_HEADS } from '@/constants/docs-heads'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

export const SITE_CHANGELOG_BYTES_PER_MEGABYTE: number = 1_000_000

export const SITE_CHANGELOG_EVEN_WAYS_CHANGES: SiteChangelogChange[] = [
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.HOSTING,
    lead: () => m['site.changelog.notes.evenTrackingLead'](),
    line: () =>
      m['site.changelog.notes.evenTrackingLine']({
        version: SITE_SERVER_EVEN_WAYS_VERSION,
        openEmail: OPEN_EMAIL_NAME,
        cloudflare: CLOUDFLARE_EMAIL_NAME,
      }),
    to: docs(DOCS_HEADS.HOSTING.slug),
  },
  {
    kind: SITE_CHANGELOG_KINDS.IMPROVED,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.evenStatisticsLead'](),
    line: () =>
      m['site.changelog.notes.evenStatisticsLine']({ version: SITE_SERVER_EVEN_WAYS_VERSION }),
    to: docs(DOCS_HEADS.SENDING.slug),
  },
  {
    kind: SITE_CHANGELOG_KINDS.IMPROVED,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.evenReceivingLead']({ openEmail: OPEN_EMAIL_NAME }),
    line: () =>
      m['site.changelog.notes.evenReceivingLine']({
        version: SITE_SERVER_EVEN_WAYS_VERSION,
        openEmail: OPEN_EMAIL_NAME,
      }),
    to: docs(DOCS_HEADS.DOMAINS.slug),
  },
]

export const SITE_CHANGELOG_SERVER_EVEN_WAYS: SiteChangelogChange[] = [
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.serverStatisticsLead'](),
    line: () => m['site.changelog.notes.serverStatisticsLine'](),
    to: docs(DOCS_HEADS.SENDING.slug),
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () =>
      m['site.changelog.notes.serverTrackingLead']({
        openEmail: OPEN_EMAIL_NAME,
        cloudflare: CLOUDFLARE_EMAIL_NAME,
      }),
    line: () => m['site.changelog.notes.serverTrackingLine'](),
    to: SITE_CLOUDFLARE_PATH,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.evenReceivingLead']({ openEmail: OPEN_EMAIL_NAME }),
    line: () => m['site.changelog.notes.serverReceivingLine'](),
    to: SITE_OPEN_EMAIL_PATH,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.HOSTING,
    lead: () => m['site.changelog.notes.serverDnsLead']({ platform: APP_NAME }),
    line: () => m['site.changelog.notes.serverDnsLine']({ platform: APP_NAME }),
    to: docs(DOCS_WAY_HEADS.PLATFORM.slug),
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.serverPicturesLead']({ openEmail: OPEN_EMAIL_NAME }),
    line: () =>
      m['site.changelog.notes.serverPicturesLine']({
        openEmail: OPEN_EMAIL_NAME,
        megabytes: OPEN_EMAIL_FILES_MAX_BYTES / SITE_CHANGELOG_BYTES_PER_MEGABYTE,
      }),
    to: SITE_OPEN_EMAIL_PATH,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.serverSendersLead']({ openEmail: OPEN_EMAIL_NAME }),
    line: () => m['site.changelog.notes.serverSendersLine']({ openEmail: OPEN_EMAIL_NAME }),
    to: docs(DOCS_HEADS.INBOXES.slug),
  },
  {
    kind: SITE_CHANGELOG_KINDS.IMPROVED,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.serverTextLead'](),
    line: () =>
      m['site.changelog.notes.serverTextLine']({
        openEmail: OPEN_EMAIL_NAME,
        cloudflare: CLOUDFLARE_EMAIL_NAME,
        amazon: AMAZON_SES_NAME,
      }),
    to: docs(DOCS_HEADS.SENDING.slug),
  },
  {
    kind: SITE_CHANGELOG_KINDS.IMPROVED,
    area: SITE_CHANGELOG_AREAS.HOSTING,
    lead: () => m['site.changelog.notes.serverLooksLead'](),
    line: () => m['site.changelog.notes.serverLooksMoreLine']({ openEmail: OPEN_EMAIL_NAME }),
    to: SITE_OPEN_EMAIL_PATH,
  },
  {
    kind: SITE_CHANGELOG_KINDS.IMPROVED,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    lead: () => m['site.changelog.notes.serverListedLead']({ openEmail: OPEN_EMAIL_NAME }),
    line: () => m['site.changelog.notes.serverListedLine']({ count: OPEN_EMAIL_LISTED_AT_ONCE }),
    to: docs(DOCS_HEADS.SUPPRESSIONS.slug),
  },
  {
    kind: SITE_CHANGELOG_KINDS.FIXED,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    lead: () => m['site.changelog.notes.serverLateReportsLead'](),
    line: () => m['site.changelog.notes.serverLateReportsLine']({ openEmail: OPEN_EMAIL_NAME }),
    to: docs(DOCS_HEADS.WEBHOOKS.slug),
  },
  {
    kind: SITE_CHANGELOG_KINDS.FIXED,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    lead: () => m['site.changelog.notes.serverSmtpHeadersLead']({ openEmail: OPEN_EMAIL_NAME }),
    line: () => m['site.changelog.notes.serverSmtpHeadersLine']({ openEmail: OPEN_EMAIL_NAME }),
    to: docs(DOCS_WAY_HEADS.SMTP.slug),
  },
  {
    kind: SITE_CHANGELOG_KINDS.FIXED,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    lead: () => m['site.changelog.notes.serverStackLead'](),
    line: () => m['site.changelog.notes.serverStackLine'](),
  },
]
