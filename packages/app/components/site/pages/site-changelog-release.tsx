import {
  SITE_CHANGELOG_ANCHOR_CLASS,
  SITE_CHANGELOG_BODY_CELL_CLASS,
  SITE_CHANGELOG_CHIPS_CLASS,
  SITE_CHANGELOG_GET_CLASS,
  SITE_CHANGELOG_GROUPS_CLASS,
  SITE_CHANGELOG_HEADING_CLASS,
  SITE_CHANGELOG_HEADING_ROW_CLASS,
  SITE_CHANGELOG_MARK_CLASS,
  SITE_CHANGELOG_META_CELL_CLASS,
  SITE_CHANGELOG_META_STACK_CLASS,
  SITE_CHANGELOG_OFF_MARK_CLASS,
  SITE_CHANGELOG_ON_MARK_CLASS,
  SITE_CHANGELOG_RELEASE_CLASS,
  SITE_CHANGELOG_SECOND_CLASS,
  SITE_CHANGELOG_STATUS_CLASS,
  SITE_CHANGELOG_SUMMARY_CLASS,
  SITE_CHANGELOG_TITLE_CLASS,
} from '@/constants/site-changelog'
import {
  siteChangelogAnchor,
  siteChangelogCount,
  siteChangelogDate,
  siteChangelogGroups,
  siteChangelogName,
  siteChangelogUrl,
} from '@/lib/site-changelog'
import type { SiteChangelogReleaseProps } from '@/types/interfaces/site-changelog'
import { SiteChangelogGroup } from '@/components/site/pages/site-changelog-group'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { DocsText } from '@/components/docs/docs-text'
import { SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import { COPY_REVEAL_GROUP_CLASS } from '@repo/ui/constants/ui'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { CopyButton } from '@repo/ui/components/copy-button'
import { MoreLink } from '@repo/ui/components/more-link'
import { m } from '@repo/messages/paraglide/messages'
import { SITE_URL } from '@repo/ui/constants/urls'
import { Badge } from '@repo/ui/components/badge'
import { cn } from '@repo/ui/lib/utils'

export function SiteChangelogRelease({ detail, release, latest }: SiteChangelogReleaseProps) {
  const anchor = siteChangelogAnchor(release)
  const name = siteChangelogName(release)
  const groups = siteChangelogGroups(release)
  const breaking = groups.some((group) => group.kind === SITE_CHANGELOG_KINDS.BREAKING)
  const published = Boolean(release.published)

  return (
    <HomepageSection
      anchor={anchor}
      className={cn(SITE_CHANGELOG_RELEASE_CLASS, COPY_REVEAL_GROUP_CLASS)}
    >
      <div className={SITE_CHANGELOG_META_CELL_CLASS}>
        <div className={SITE_CHANGELOG_META_STACK_CLASS}>
          <div className={SITE_CHANGELOG_HEADING_ROW_CLASS}>
            <h2 className={SITE_CHANGELOG_HEADING_CLASS}>
              <a href={`#${anchor}`} className={SITE_CHANGELOG_ANCHOR_CLASS}>
                {release.version ? name : <time dateTime={release.date}>{name}</time>}
              </a>
            </h2>
            <CopyButton
              value={siteChangelogUrl(detail, release, SITE_URL)}
              label={m['site.changelog.copyLink']({ name })}
            />
          </div>
          <p className={SITE_CHANGELOG_SECOND_CLASS}>
            {release.version ? (
              <time dateTime={release.published ?? release.date}>
                {published
                  ? m['site.changelog.publishedOn']({
                      date: siteChangelogDate(release.published ?? release.date),
                    })
                  : m['site.changelog.builtOn']({ date: siteChangelogDate(release.date) })}
              </time>
            ) : (
              <AnimatedNumber value={siteChangelogCount(release.changes.length)} />
            )}
          </p>
          <div className={SITE_CHANGELOG_CHIPS_CLASS}>
            {latest ? <Badge variant="neutral">{m['site.changelog.latest']()}</Badge> : null}
            {release.version ? (
              <Badge
                variant={published ? 'outlineGood' : 'outlineMuted'}
                className={SITE_CHANGELOG_STATUS_CLASS}
              >
                <span
                  aria-hidden
                  className={cn(
                    SITE_CHANGELOG_MARK_CLASS,
                    published ? SITE_CHANGELOG_ON_MARK_CLASS : SITE_CHANGELOG_OFF_MARK_CLASS,
                  )}
                />
                {detail.status(published)}
              </Badge>
            ) : null}
            {breaking ? (
              <Badge variant="warning">{m['site.changelog.kindBreaking']()}</Badge>
            ) : null}
          </div>
          {release.version && (latest || !published) && detail.install ? (
            <MoreLink to={detail.install} className={SITE_CHANGELOG_GET_CLASS}>
              {published ? m['site.changelog.howToInstall']() : m['site.changelog.howToGet']()}
            </MoreLink>
          ) : null}
        </div>
      </div>
      <div className={SITE_CHANGELOG_BODY_CELL_CLASS}>
        <h3 className={SITE_CHANGELOG_TITLE_CLASS}>{release.title()}</h3>
        {release.summary ? (
          <p className={SITE_CHANGELOG_SUMMARY_CLASS}>
            <DocsText text={release.summary()} />
          </p>
        ) : null}
        <div className={SITE_CHANGELOG_GROUPS_CLASS}>
          {groups.map((group) => (
            <SiteChangelogGroup key={group.kind} group={group} />
          ))}
        </div>
      </div>
    </HomepageSection>
  )
}
