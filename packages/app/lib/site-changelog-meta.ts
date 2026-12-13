import {
  siteChangelogNewestDay,
  siteChangelogPublished,
  siteChangelogTrackOf,
} from '@/lib/site-changelog'
import { SITE_CHANGELOG_TRACK_DETAILS } from '@/constants/site-changelog'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { SiteMetaExtra, SiteSoftwareEntry } from '@/types/interfaces/site-meta'
import type { SiteChangelogTrack } from '@/types/types/site-changelog'
import { siteCommandLine, siteSourceCode } from '@/lib/site-data'
import { SITE_FEEDS } from '@repo/ui/constants/urls'
import {
  SITE_META_DOTNET_LANGUAGE,
  SITE_META_DOTNET_RUNTIMES,
  SITE_META_GO_LANGUAGE,
  SITE_META_GO_RUNTIMES,
  SITE_META_JAVA_LANGUAGE,
  SITE_META_JAVA_RUNTIMES,
  SITE_META_LARAVEL_RUNTIMES,
  SITE_META_PHP_LANGUAGE,
  SITE_META_PHP_RUNTIMES,
  SITE_META_PYTHON_LANGUAGE,
  SITE_META_RUST_LANGUAGE,
  SITE_META_RUST_RUNTIMES,
  SITE_META_PYTHON_RUNTIMES,
  SITE_META_RUBY_LANGUAGE,
  SITE_META_RUBY_RUNTIMES,
} from '@/constants/site-meta'
import { BLOG_FEED_TYPE } from '@/constants/blog'

const sourceOf = (track: SiteChangelogTrack, software: SiteSoftwareEntry): SiteSoftwareEntry => {
  if (track === SITE_CHANGELOG_TRACKS.PYTHON) {
    return { ...software, language: SITE_META_PYTHON_LANGUAGE, runtimes: SITE_META_PYTHON_RUNTIMES }
  }
  if (track === SITE_CHANGELOG_TRACKS.RUBY) {
    return { ...software, language: SITE_META_RUBY_LANGUAGE, runtimes: SITE_META_RUBY_RUNTIMES }
  }
  if (track === SITE_CHANGELOG_TRACKS.GO) {
    return { ...software, language: SITE_META_GO_LANGUAGE, runtimes: SITE_META_GO_RUNTIMES }
  }
  if (track === SITE_CHANGELOG_TRACKS.PHP) {
    return { ...software, language: SITE_META_PHP_LANGUAGE, runtimes: SITE_META_PHP_RUNTIMES }
  }
  if (track === SITE_CHANGELOG_TRACKS.LARAVEL) {
    return { ...software, language: SITE_META_PHP_LANGUAGE, runtimes: SITE_META_LARAVEL_RUNTIMES }
  }
  if (track === SITE_CHANGELOG_TRACKS.JAVA) {
    return { ...software, language: SITE_META_JAVA_LANGUAGE, runtimes: SITE_META_JAVA_RUNTIMES }
  }
  if (track === SITE_CHANGELOG_TRACKS.DOTNET) {
    return { ...software, language: SITE_META_DOTNET_LANGUAGE, runtimes: SITE_META_DOTNET_RUNTIMES }
  }
  if (track === SITE_CHANGELOG_TRACKS.RUST) {
    return { ...software, language: SITE_META_RUST_LANGUAGE, runtimes: SITE_META_RUST_RUNTIMES }
  }
  return software
}

export const siteChangelogMeta = (pathname: string): SiteMetaExtra => {
  const track = siteChangelogTrackOf(pathname)
  if (!track) return {}
  const detail = SITE_CHANGELOG_TRACK_DETAILS[track]
  const description = detail.description(siteChangelogPublished(detail))
  const software =
    detail.subject && detail.version
      ? {
          path: detail.path,
          name: detail.subject,
          version: detail.version,
          description,
        }
      : null

  return {
    description,
    modified: siteChangelogNewestDay(track) ?? undefined,
    links: SITE_FEEDS
      ? [
          {
            tagName: 'link',
            rel: 'alternate',
            type: BLOG_FEED_TYPE,
            title: detail.feedTitle(),
            href: detail.feed,
          },
        ]
      : [],
    data: software
      ? [
          track === SITE_CHANGELOG_TRACKS.CLI || track === SITE_CHANGELOG_TRACKS.SERVER
            ? siteCommandLine(software)
            : siteSourceCode(sourceOf(track, software)),
        ]
      : [],
  }
}
