import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { SITE_CHANGELOG_CLI } from '@/constants/site-changelog-cli'
import { SITE_CHANGELOG_SDK } from '@/constants/site-changelog-sdk'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import type { SiteReleaseState, SiteReleaseTrack } from '@/types/interfaces/scripts'
import { SECURITY_TXT_EXPIRES } from '@repo/api/constants/security-txt'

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
  securityExpires: SECURITY_TXT_EXPIRES,
}

console.log(JSON.stringify(state))
