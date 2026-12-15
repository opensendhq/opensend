import { SITE_CHANGELOG_CLI } from '@/constants/site-changelog-cli'
import { SITE_CHANGELOG_DOTNET } from '@/constants/site-changelog-dotnet'
import { SITE_CHANGELOG_GO } from '@/constants/site-changelog-go'
import { SITE_CHANGELOG_JAVA } from '@/constants/site-changelog-java'
import { SITE_CHANGELOG_LARAVEL } from '@/constants/site-changelog-laravel'
import { SITE_CHANGELOG_PHP } from '@/constants/site-changelog-php'
import { SITE_CHANGELOG_RUST } from '@/constants/site-changelog-rust'
import { SITE_CHANGELOG_PYTHON } from '@/constants/site-changelog-python'
import { SITE_CHANGELOG_RUBY } from '@/constants/site-changelog-ruby'
import { SITE_CHANGELOG_SDK } from '@/constants/site-changelog-sdk'
import {
  SITE_CHANGELOG_SERVER,
  SITE_SERVER_ENGINE_VERSION,
  SITE_SERVER_FIRST_VERSION,
} from '@/constants/site-changelog-server'
import { APP_NAME } from '@repo/api/constants/app-config'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import type { SiteChangelogTrack } from '@/types/types/site-changelog'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_NPM_RELEASES: Partial<Record<SiteChangelogTrack, SiteChangelogRelease[]>> = {
  [SITE_CHANGELOG_TRACKS.SDK]: SITE_CHANGELOG_SDK,
  [SITE_CHANGELOG_TRACKS.CLI]: SITE_CHANGELOG_CLI,
  [SITE_CHANGELOG_TRACKS.PYTHON]: SITE_CHANGELOG_PYTHON,
  [SITE_CHANGELOG_TRACKS.RUBY]: SITE_CHANGELOG_RUBY,
  [SITE_CHANGELOG_TRACKS.GO]: SITE_CHANGELOG_GO,
  [SITE_CHANGELOG_TRACKS.PHP]: SITE_CHANGELOG_PHP,
  [SITE_CHANGELOG_TRACKS.LARAVEL]: SITE_CHANGELOG_LARAVEL,
  [SITE_CHANGELOG_TRACKS.JAVA]: SITE_CHANGELOG_JAVA,
  [SITE_CHANGELOG_TRACKS.DOTNET]: SITE_CHANGELOG_DOTNET,
  [SITE_CHANGELOG_TRACKS.RUST]: SITE_CHANGELOG_RUST,
  [SITE_CHANGELOG_TRACKS.SERVER]: SITE_CHANGELOG_SERVER,
}

export const siteNpmRelease = (track: SiteChangelogTrack): SiteChangelogRelease | null =>
  SITE_NPM_RELEASES[track]?.find((release) => release.published !== undefined) ?? null

export const siteServerHas = (version: string): boolean =>
  SITE_CHANGELOG_SERVER.some(
    (release) => release.version === version && release.published !== undefined,
  )

export const siteServerOut = (): string =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.SERVER)?.version ?? SITE_SERVER_FIRST_VERSION

export const siteEngineOut = (): boolean => siteServerHas(SITE_SERVER_ENGINE_VERSION)

export const SITE_PROVIDER_ANSWER = (): string =>
  siteEngineOut()
    ? m['homepage.questions.providerAEngine']({ platform: APP_NAME, openEmail: OPEN_EMAIL_NAME })
    : m['homepage.questions.providerA']({ platform: APP_NAME })

export const SITE_SOON_ANSWER = (): string =>
  siteEngineOut() ? m['site.features.soonAEngine']() : m['site.features.soonA']({ platform: APP_NAME })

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
