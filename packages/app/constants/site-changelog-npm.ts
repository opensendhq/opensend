import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { SITE_RELEASES } from '@/constants/site-releases.generated'
import { SITE_SERVER_FIRST_VERSION } from '@/constants/site-server-versions'
import type { SiteReleaseFact } from '@/types/interfaces/site-changelog'
import type { SiteChangelogTrack } from '@/types/types/site-changelog'
import { APP_NAME } from '@repo/api/constants/app-config'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { m } from '@repo/messages/paraglide/messages'

export const siteNpmRelease = (track: SiteChangelogTrack): SiteReleaseFact | null =>
  SITE_RELEASES[track]?.[0] ?? null

export const siteServerHas = (version: string): boolean =>
  SITE_RELEASES[SITE_CHANGELOG_TRACKS.SERVER]?.some((release) => release.version === version) ??
  false

export const siteServerOut = (): string =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.SERVER)?.version ?? SITE_SERVER_FIRST_VERSION

export const SITE_PROVIDER_ANSWER = (): string =>
  m['homepage.questions.providerAEngine']({ platform: APP_NAME, openEmail: OPEN_EMAIL_NAME })

export const SITE_SOON_ANSWER = (): string => m['site.features.soonAEngine']()

export const siteCliNoted = (text: string): string =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI) ? text : `${text} ${m['homepage.questions.cliSoon']()}`

export const sitePythonNoted = (text: string): string =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.PYTHON)
    ? text
    : `${text} ${m['homepage.questions.pythonSoon']()}`

export const siteRubyNoted = (text: string): string =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.RUBY)
    ? text
    : `${text} ${m['homepage.questions.rubySoon']()}`

export const siteGoNoted = (text: string): string =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.GO) ? text : `${text} ${m['homepage.questions.goSoon']()}`

export const sitePhpNoted = (text: string): string =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.PHP)
    ? text
    : `${text} ${m['homepage.questions.phpSoon']()}`

export const siteLanguagesNoted = (text: string): string =>
  sitePhpNoted(siteGoNoted(siteRubyNoted(sitePythonNoted(text))))
