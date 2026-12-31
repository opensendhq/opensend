import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import type { SiteChangelogChange } from '@/types/interfaces/site-changelog'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_CHANGELOG_EXTRA_EMAILS_DOCS: string = fillPath(APP_PATHS.DOCS_TOPIC, {
  topic: 'limits',
})

export const SITE_CHANGELOG_EXTRA_EMAILS_CHANGES: SiteChangelogChange[] = [
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.OPERATIONS,
    lead: () => m['site.changelog.notes.extraEmailsFieldLead'](),
    line: () => m['site.changelog.notes.extraEmailsFieldLine'](),
    to: SITE_CHANGELOG_EXTRA_EMAILS_DOCS,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.OPERATIONS,
    lead: () => m['site.changelog.notes.planOwesLead'](),
    line: () => m['site.changelog.notes.planOwesLine'](),
    to: SITE_CHANGELOG_EXTRA_EMAILS_DOCS,
  },
  {
    kind: SITE_CHANGELOG_KINDS.IMPROVED,
    area: SITE_CHANGELOG_AREAS.OPERATIONS,
    lead: () => m['site.changelog.notes.planConfirmedLead'](),
    line: () => m['site.changelog.notes.planConfirmedLine'](),
    to: SITE_CHANGELOG_EXTRA_EMAILS_DOCS,
  },
]
