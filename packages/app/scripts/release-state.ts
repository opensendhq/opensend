import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { SITE_CHANGELOG_CLI } from '@/constants/site-changelog-cli'
import { SITE_CHANGELOG_DOTNET } from '@/constants/site-changelog-dotnet'
import { SITE_CHANGELOG_GO } from '@/constants/site-changelog-go'
import { SITE_CHANGELOG_JAVA } from '@/constants/site-changelog-java'
import { SITE_CHANGELOG_LARAVEL } from '@/constants/site-changelog-laravel'
import { SITE_CHANGELOG_RUST } from '@/constants/site-changelog-rust'
import { SITE_CHANGELOG_PHP } from '@/constants/site-changelog-php'
import { SITE_CHANGELOG_PYTHON } from '@/constants/site-changelog-python'
import { SITE_CHANGELOG_RUBY } from '@/constants/site-changelog-ruby'
import { SITE_CHANGELOG_SDK } from '@/constants/site-changelog-sdk'
import { SITE_CHANGELOG_SERVER } from '@/constants/site-changelog-server'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import type { SiteReleaseState, SiteReleaseTrack } from '@/types/interfaces/scripts'
import { SECURITY_TXT_EXPIRES } from '@repo/api/constants/security-txt'
import { PRODUCT_SERVER_VERSION } from '@repo/api/constants/server-package'

const trackOf = (code: string, releases: readonly SiteChangelogRelease[]): SiteReleaseTrack => {
  const newest = releases.find((release) => release.version !== undefined)
  const released = releases.find(
    (release) => release.version !== undefined && release.published !== undefined,
  )
  return {
    code,
    entry: newest?.version ?? null,
    published: newest?.published ?? null,
    released: released?.version ?? null,
  }
}

const state: SiteReleaseState = {
  sdk: trackOf(DOCS_INDEX.sdk.version, SITE_CHANGELOG_SDK),
  cli: trackOf(DOCS_INDEX.cli.version, SITE_CHANGELOG_CLI),
  python: trackOf(DOCS_INDEX.languages.python.version, SITE_CHANGELOG_PYTHON),
  ruby: trackOf(DOCS_INDEX.languages.ruby.version, SITE_CHANGELOG_RUBY),
  go: trackOf(DOCS_INDEX.languages.go.version, SITE_CHANGELOG_GO),
  php: trackOf(DOCS_INDEX.languages.php.version, SITE_CHANGELOG_PHP),
  laravel: trackOf(DOCS_INDEX.laravel.version, SITE_CHANGELOG_LARAVEL),
  java: trackOf(DOCS_INDEX.languages.java.version, SITE_CHANGELOG_JAVA),
  dotnet: trackOf(DOCS_INDEX.languages.dotnet.version, SITE_CHANGELOG_DOTNET),
  rust: trackOf(DOCS_INDEX.languages.rust.version, SITE_CHANGELOG_RUST),
  server: trackOf(PRODUCT_SERVER_VERSION, SITE_CHANGELOG_SERVER),
  securityExpires: SECURITY_TXT_EXPIRES,
}

console.log(JSON.stringify(state))
