import { SITE_CHANGELOG_CLI } from '@/constants/site-changelog-cli'
import { SITE_CHANGELOG_SDK } from '@/constants/site-changelog-sdk'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import type { SiteChangelogTrack } from '@/types/types/site-changelog'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_NPM_RELEASES: Partial<Record<SiteChangelogTrack, SiteChangelogRelease[]>> = {
  [SITE_CHANGELOG_TRACKS.SDK]: SITE_CHANGELOG_SDK,
  [SITE_CHANGELOG_TRACKS.CLI]: SITE_CHANGELOG_CLI,
}

export const siteNpmRelease = (track: SiteChangelogTrack): SiteChangelogRelease | null =>
  SITE_NPM_RELEASES[track]?.find((release) => release.published !== undefined) ?? null

export const siteCliNoted = (text: string): string =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI) ? text : `${text} ${m['homepage.questions.cliSoon']()}`
