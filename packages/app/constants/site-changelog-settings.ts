import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import type { SiteChangelogChange } from '@/types/interfaces/site-changelog'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_CHANGELOG_SETTINGS_PAGES: SiteChangelogChange = {
  kind: SITE_CHANGELOG_KINDS.IMPROVED,
  area: SITE_CHANGELOG_AREAS.OPERATIONS,
  lead: () => m['site.changelog.notes.settingsPagesLead'](),
  line: () => m['site.changelog.notes.settingsPagesLine'](),
}

export const SITE_CHANGELOG_PHONE: SiteChangelogChange = {
  kind: SITE_CHANGELOG_KINDS.IMPROVED,
  area: SITE_CHANGELOG_AREAS.OPERATIONS,
  lead: () => m['site.changelog.notes.phoneLead'](),
  line: () => m['site.changelog.notes.phoneLine'](),
}
