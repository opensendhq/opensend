import {
  SITE_CHANGELOG_AREA_DETAILS,
  SITE_CHANGELOG_CODE_HTML,
  SITE_CHANGELOG_DATE_FORMAT,
  SITE_CHANGELOG_DAY_FORMAT,
  SITE_CHANGELOG_KIND_DETAILS,
  SITE_CHANGELOG_KIND_ORDER,
  SITE_CHANGELOG_PROBLEMS,
  SITE_CHANGELOG_PULSE_DAYS,
  SITE_CHANGELOG_PULSE_GAP_SHARE,
  SITE_CHANGELOG_PULSE_HEIGHT,
  SITE_CHANGELOG_PULSE_PITCH,
  SITE_CHANGELOG_SECURE_START,
  SITE_CHANGELOG_SHORT_FORMAT,
  SITE_CHANGELOG_TRACK_DETAILS,
  SITE_CHANGELOG_TRACK_ORDER,
  SITE_CHANGELOG_VERSION_PATTERN,
  SITE_CHANGELOG_VERSION_PREFIX,
  SITE_CHANGELOG_VERSION_SEPARATOR,
} from '@/constants/site-changelog'
import type {
  SiteChangelogAreaDetail,
  SiteChangelogChange,
  SiteChangelogFeedItem,
  SiteChangelogGroup,
  SiteChangelogPulseShape,
  SiteChangelogRelease,
  SiteChangelogTrackDetail,
} from '@/types/interfaces/site-changelog'
import { SITE_CHANGELOG_FILTERS, SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { SiteChangelogFilter, SiteChangelogTrack } from '@/types/types/site-changelog'
import { BLOG_CHECK_DAY, BLOG_CHECK_EM_DASH } from '@/constants/scripts'
import type { FilterSelectItem } from '@repo/ui/types/types/ui'
import { DOCS_NAV_PAGES, docsPagePath } from '@/constants/docs-nav'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { canonicalPath } from '@repo/ui/lib/site-urls'
import { homepageSitePage } from '@/lib/homepage-site'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { DOCS_CODE_SPAN } from '@/constants/docs'
import { markdownPathOf } from '@/lib/markdown'

const formatted = (date: string, format: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(getLocale(), format).format(new Date(date))

export const siteChangelogDate = (date: string): string =>
  formatted(date, SITE_CHANGELOG_DATE_FORMAT)

export const siteChangelogDay = (date: string): string => formatted(date, SITE_CHANGELOG_DAY_FORMAT)

export const siteChangelogShort = (date: string): string =>
  formatted(date, SITE_CHANGELOG_SHORT_FORMAT)

export const siteChangelogTrackOf = (pathname: string): SiteChangelogTrack | null => {
  const path = canonicalPath(pathname)
  return (
    SITE_CHANGELOG_TRACK_ORDER.find((track) => SITE_CHANGELOG_TRACK_DETAILS[track].path === path) ??
    null
  )
}

export const siteChangelogVersion = (version: string): string =>
  `${SITE_CHANGELOG_VERSION_PREFIX}${version}`

export const siteChangelogAnchor = (release: SiteChangelogRelease): string =>
  release.version ? siteChangelogVersion(release.version) : release.date

export const siteChangelogName = (release: SiteChangelogRelease): string =>
  release.version ? siteChangelogVersion(release.version) : siteChangelogDay(release.date)

export const siteChangelogCount = (count: number): string =>
  count === 1
    ? m['site.changelog.changesOne']({ count })
    : m['site.changelog.changesMany']({ count })

export const siteChangelogPublished = (detail: SiteChangelogTrackDetail): boolean =>
  Boolean(detail.releases[0]?.published)

export const siteChangelogNewestDay = (track: SiteChangelogTrack | null): string | null =>
  (track ? [track] : SITE_CHANGELOG_TRACK_ORDER)
    .flatMap((id) => SITE_CHANGELOG_TRACK_DETAILS[id].releases.map((release) => release.date))
    .sort()
    .at(-1) ?? null

export const siteChangelogGroups = (release: SiteChangelogRelease): SiteChangelogGroup[] =>
  SITE_CHANGELOG_KIND_ORDER.map((kind) => ({
    kind,
    changes: release.changes.filter((change) => change.kind === kind),
  })).filter((group) => group.changes.length > 0)

export const siteChangelogVisible = (
  releases: SiteChangelogRelease[],
  area: SiteChangelogFilter,
): SiteChangelogRelease[] =>
  area === SITE_CHANGELOG_FILTERS.ALL
    ? releases
    : releases
        .map((release) => ({
          ...release,
          changes: release.changes.filter((change) => change.area === area),
        }))
        .filter((release) => release.changes.length > 0)

export const siteChangelogAreaOf = (area: SiteChangelogFilter): SiteChangelogAreaDetail | null =>
  area === SITE_CHANGELOG_FILTERS.ALL ? null : SITE_CHANGELOG_AREA_DETAILS[area]

const changesIn = (releases: SiteChangelogRelease[]): number =>
  releases.reduce((total, release) => total + release.changes.length, 0)

export const siteChangelogFilterItems = (
  detail: SiteChangelogTrackDetail,
): FilterSelectItem<SiteChangelogFilter>[] => [
  {
    value: SITE_CHANGELOG_FILTERS.ALL,
    label: m['site.changelog.filterAll'](),
    description: siteChangelogCount(changesIn(detail.releases)),
  },
  ...Object.entries(SITE_CHANGELOG_AREA_DETAILS).flatMap(([area, entry]) => {
    const value = valuesOf(SITE_CHANGELOG_FILTERS).find((filter) => filter === area)
    const count = value ? changesIn(siteChangelogVisible(detail.releases, value)) : 0
    return value && count > 0
      ? [{ value, label: entry.label(), description: siteChangelogCount(count) }]
      : []
  }),
]

export const siteChangelogSummary = (
  detail: SiteChangelogTrackDetail,
  area: SiteChangelogFilter,
): string => {
  if (detail.version) {
    const count = detail.releases.length
    return count === 1
      ? m['site.changelog.versionsOne']({ count })
      : m['site.changelog.versionsMany']({ count })
  }
  const total = changesIn(detail.releases)
  return area === SITE_CHANGELOG_FILTERS.ALL
    ? m['site.changelog.total']({ count: total, days: detail.releases.length })
    : m['site.changelog.shown']({
        count: changesIn(siteChangelogVisible(detail.releases, area)),
        total,
      })
}

export const siteChangelogPulse = (releases: SiteChangelogRelease[]): SiteChangelogPulseShape => {
  const days = releases.slice(0, SITE_CHANGELOG_PULSE_DAYS).toReversed()
  const most = Math.max(...days.map((release) => release.changes.length))
  const pitch = Math.min(SITE_CHANGELOG_PULSE_PITCH, Math.floor(SITE_CHANGELOG_PULSE_HEIGHT / most))
  return { days, pitch, square: pitch - Math.round(pitch * SITE_CHANGELOG_PULSE_GAP_SHARE) }
}

const pageTitleOf = (path: string): string | null =>
  homepageSitePage(path)?.link.title() ??
  DOCS_NAV_PAGES.find((page) => docsPagePath(page.slug) === path)?.title ??
  null

export const siteChangelogMoreOf = (change: SiteChangelogChange): string | null =>
  change.more?.() ?? (change.to ? pageTitleOf(change.to) : null)

export const siteChangelogUrl = (
  detail: SiteChangelogTrackDetail,
  release: SiteChangelogRelease,
  origin: string,
): string => `${origin}${detail.path}#${siteChangelogAnchor(release)}`

const statusOf = (
  detail: SiteChangelogTrackDetail,
  release: SiteChangelogRelease,
  latest: boolean,
): string =>
  [
    ...(latest ? [m['site.changelog.latest']()] : []),
    ...(release.version
      ? [
          detail.status(release.published !== undefined),
          release.published
            ? m['site.changelog.publishedOn']({ date: siteChangelogDate(release.published) })
            : m['site.changelog.builtOn']({ date: siteChangelogDate(release.date) }),
        ]
      : [siteChangelogCount(release.changes.length)]),
  ].join('. ')

const absolute = (path: string, origin: string): string =>
  path.startsWith(SITE_CHANGELOG_SECURE_START) ? path : `${origin}${path}`

const markdownChange = (change: SiteChangelogChange, origin: string): string => {
  const more = siteChangelogMoreOf(change)
  const link = change.to && more ? ` [${more}](${absolute(change.to, origin)})` : ''
  return `- **${change.lead()}.** ${change.line()}${link}`
}

export const siteChangelogMarkdown = (track: SiteChangelogTrack, origin: string): string => {
  const detail = SITE_CHANGELOG_TRACK_DETAILS[track]
  const others = SITE_CHANGELOG_TRACK_ORDER.filter((id) => id !== track).map(
    (id) => SITE_CHANGELOG_TRACK_DETAILS[id],
  )
  const head = [
    `# ${detail.title()}`,
    '',
    detail.description(siteChangelogPublished(detail)),
    '',
    ...others.map(
      (other) =>
        `- [${m['site.changelog.trackChangelog']({ track: other.label() })}](${origin}${markdownPathOf(other.path)})`,
    ),
    `- [${m['site.changelog.feed']()}](${origin}${detail.feed})`,
  ]
  const body = detail.releases.flatMap((release, index) => [
    '',
    `## ${siteChangelogName(release)} (${release.date})`,
    '',
    `${statusOf(detail, release, index === 0)}.`,
    '',
    `### ${release.title()}`,
    ...(release.summary ? ['', release.summary()] : []),
    ...siteChangelogGroups(release).flatMap((group) => [
      '',
      `#### ${SITE_CHANGELOG_KIND_DETAILS[group.kind].label()}`,
      '',
      ...group.changes.map((change) => markdownChange(change, origin)),
    ]),
  ])
  return [...head, ...body].join('\n')
}

const htmlOf = (release: SiteChangelogRelease, origin: string): string =>
  [
    ...(release.summary ? [`<p>${release.summary()}</p>`] : []),
    ...siteChangelogGroups(release).flatMap((group) => [
      `<h3>${SITE_CHANGELOG_KIND_DETAILS[group.kind].label()}</h3>`,
      '<ul>',
      ...group.changes.map((change) => {
        const more = siteChangelogMoreOf(change)
        const link =
          change.to && more ? ` <a href="${absolute(change.to, origin)}">${more}</a>` : ''
        const line = change.line().replace(DOCS_CODE_SPAN, SITE_CHANGELOG_CODE_HTML)
        return `<li><strong>${change.lead()}.</strong> ${line}${link}</li>`
      }),
      '</ul>',
    ]),
  ].join('')

export const siteChangelogFeedItems = (
  track: SiteChangelogTrack | null,
  origin: string,
): SiteChangelogFeedItem[] =>
  (track ? [track] : SITE_CHANGELOG_TRACK_ORDER)
    .flatMap((id) =>
      SITE_CHANGELOG_TRACK_DETAILS[id].releases.map((release) => {
        const detail = SITE_CHANGELOG_TRACK_DETAILS[id]
        return {
          title: release.version
            ? m['site.changelog.feedVersionItem']({
                track: detail.label(),
                version: siteChangelogVersion(release.version),
                title: release.title(),
              })
            : m['site.changelog.feedDayItem']({
                date: siteChangelogDate(release.date),
                title: release.title(),
              }),
          link: siteChangelogUrl(detail, release, origin),
          day: release.date,
          category: detail.label(),
          html: htmlOf(release, origin),
        }
      }),
    )
    .sort((left, right) => right.day.localeCompare(left.day))

const versionParts = (version: string): number[] =>
  version.split(SITE_CHANGELOG_VERSION_SEPARATOR).map(Number)

const climbs = (older: string, newer: string): boolean => {
  const before = versionParts(older)
  const after = versionParts(newer)
  const place = after.findIndex((part, index) => part !== (before[index] ?? 0))
  return place !== -1 && (after[place] ?? 0) > (before[place] ?? 0)
}

const isDay = (value: string): boolean =>
  BLOG_CHECK_DAY.test(value) && !Number.isNaN(Date.parse(value))

const copyOf = (release: SiteChangelogRelease): string[] => [
  release.title(),
  ...(release.summary ? [release.summary()] : []),
  ...release.changes.flatMap((change) => [change.lead(), change.line(), change.more?.() ?? '']),
]

const found = (failed: boolean, problem: string): string | null => (failed ? problem : null)

const releaseProblems = (
  track: SiteChangelogTrack,
  release: SiteChangelogRelease,
  next: SiteChangelogRelease | undefined,
  newest: boolean,
): Array<string | null> => {
  const anchor = siteChangelogAnchor(release)
  const versioned = SITE_CHANGELOG_TRACK_DETAILS[track].version !== null
  return [
    found(!isDay(release.date), SITE_CHANGELOG_PROBLEMS.day(anchor)),
    found(
      Boolean(release.published) && !isDay(release.published ?? ''),
      SITE_CHANGELOG_PROBLEMS.published(anchor),
    ),
    found(
      Boolean(release.version) && !newest && !release.published,
      SITE_CHANGELOG_PROBLEMS.unpublished(anchor),
    ),
    found(
      Boolean(release.published) && (release.published ?? '') < release.date,
      SITE_CHANGELOG_PROBLEMS.early(anchor),
    ),
    found(
      versioned !== Boolean(release.version) ||
        (Boolean(release.version) && !SITE_CHANGELOG_VERSION_PATTERN.test(release.version ?? '')),
      SITE_CHANGELOG_PROBLEMS.version(anchor),
    ),
    found(next !== undefined && next.date > release.date, SITE_CHANGELOG_PROBLEMS.order(anchor)),
    found(
      next?.version !== undefined &&
        release.version !== undefined &&
        !climbs(next.version, release.version),
      SITE_CHANGELOG_PROBLEMS.climb(anchor),
    ),
    found(release.changes.length === 0, SITE_CHANGELOG_PROBLEMS.changes(anchor)),
    found(release.title().trim() === '', SITE_CHANGELOG_PROBLEMS.title(anchor)),
    found(
      track === SITE_CHANGELOG_TRACKS.PLATFORM && release.changes.some((change) => !change.area),
      SITE_CHANGELOG_PROBLEMS.area(anchor),
    ),
    found(
      copyOf(release).some((text) => text.includes(BLOG_CHECK_EM_DASH)),
      SITE_CHANGELOG_PROBLEMS.emDash(anchor),
    ),
    ...release.changes.flatMap((change) =>
      change.to
        ? [
            found(
              !change.to.startsWith('/') && !change.to.startsWith(SITE_CHANGELOG_SECURE_START),
              SITE_CHANGELOG_PROBLEMS.target(change.to),
            ),
            found(siteChangelogMoreOf(change) === null, SITE_CHANGELOG_PROBLEMS.label(change.to)),
          ]
        : [],
    ),
  ]
}

export const siteChangelogProblems = (): string[] =>
  SITE_CHANGELOG_TRACK_ORDER.flatMap((track) => {
    const detail = SITE_CHANGELOG_TRACK_DETAILS[track]
    const anchors = detail.releases.map(siteChangelogAnchor)
    return [
      found(detail.releases.length === 0, SITE_CHANGELOG_PROBLEMS.empty),
      found(new Set(anchors).size !== anchors.length, SITE_CHANGELOG_PROBLEMS.anchors),
      found(
        detail.version !== null && detail.releases[0]?.version !== detail.version,
        SITE_CHANGELOG_PROBLEMS.newest(detail.version ?? ''),
      ),
      ...detail.releases.flatMap((release, index) =>
        releaseProblems(track, release, detail.releases[index + 1], index === 0),
      ),
    ]
      .filter((problem) => problem !== null)
      .map((problem) => `${track}: ${problem}`)
  })
