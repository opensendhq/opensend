import { SITE_CHANGELOG_EXTRA_EMAILS_DOCS } from '@/constants/site-changelog-extra-emails'
import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import type { SiteChangelogChange } from '@/types/interfaces/site-changelog'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_CHANGELOG_CEILING_CHANGES: SiteChangelogChange[] = [
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.OPERATIONS,
    lead: () => m['site.changelog.notes.ceilingFieldLead'](),
    line: () => m['site.changelog.notes.ceilingFieldLine'](),
    to: SITE_CHANGELOG_EXTRA_EMAILS_DOCS,
  },
]

export const SITE_CHANGELOG_CEILING_NOTE: SiteChangelogChange = {
  kind: SITE_CHANGELOG_KINDS.NEW,
  area: SITE_CHANGELOG_AREAS.OPERATIONS,
  lead: () => m['site.changelog.notes.ceilingLead'](),
  line: () => m['site.changelog.notes.ceilingLine'](),
  to: SITE_CHANGELOG_EXTRA_EMAILS_DOCS,
}
