import { DOCS_HEADS } from '@/constants/docs-heads'
import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import { SITE_SERVER_CLOUDFLARE_VERSION } from '@/constants/site-server-versions'
import type { SiteChangelogChange } from '@/types/interfaces/site-changelog'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_CHANGELOG_SERVER_WAYS_DOCS: string = fillPath(APP_PATHS.DOCS_TOPIC, {
  topic: DOCS_HEADS.HOSTING.slug,
})

export const SITE_CHANGELOG_BROADCAST_REASONS: SiteChangelogChange = {
  kind: SITE_CHANGELOG_KINDS.IMPROVED,
  area: SITE_CHANGELOG_AREAS.EMAILS,
  lead: () => m['site.changelog.notes.broadcastReasonsLead'](),
  line: () => m['site.changelog.notes.broadcastReasonsLine'](),
  to: fillPath(APP_PATHS.DOCS_TOPIC, { topic: DOCS_HEADS.BROADCASTS.slug }),
}

export const SITE_CHANGELOG_PAGE_KEPT: SiteChangelogChange = {
  kind: SITE_CHANGELOG_KINDS.FIXED,
  area: SITE_CHANGELOG_AREAS.OPERATIONS,
  lead: () => m['site.changelog.notes.pageKeptLead'](),
  line: () => m['site.changelog.notes.pageKeptLine'](),
}

export const SITE_CHANGELOG_OPENED_ONCE: SiteChangelogChange = {
  kind: SITE_CHANGELOG_KINDS.FIXED,
  area: SITE_CHANGELOG_AREAS.EMAILS,
  lead: () => m['site.changelog.notes.openedOnceLead'](),
  line: () => m['site.changelog.notes.openedOnceLine'](),
  to: fillPath(APP_PATHS.DOCS_TOPIC, { topic: DOCS_HEADS.DOMAINS.slug }),
}

export const SITE_CHANGELOG_SERVER_WAYS_CHANGES: SiteChangelogChange[] = [
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.HOSTING,
    lead: () => m['site.changelog.notes.serverWaysFieldLead'](),
    line: () =>
      m['site.changelog.notes.serverWaysFieldLine']({
        version: SITE_SERVER_CLOUDFLARE_VERSION,
        cloudflareWay: DASHBOARD_SERVER_SENDINGS.CLOUDFLARE,
        cloudflare: CLOUDFLARE_EMAIL_NAME,
        amazonWay: DASHBOARD_SERVER_SENDINGS.SES,
        amazon: AMAZON_SES_NAME,
      }),
    to: SITE_CHANGELOG_SERVER_WAYS_DOCS,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.HOSTING,
    lead: () => m['site.changelog.notes.serverWaysUnsureLead'](),
    line: () =>
      m['site.changelog.notes.serverWaysUnsureLine']({ version: SITE_SERVER_CLOUDFLARE_VERSION }),
    to: SITE_CHANGELOG_SERVER_WAYS_DOCS,
  },
  SITE_CHANGELOG_BROADCAST_REASONS,
]
