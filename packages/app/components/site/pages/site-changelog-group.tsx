import {
  SITE_CHANGELOG_COUNT_CLASS,
  SITE_CHANGELOG_GROUP_HEAD_CLASS,
  SITE_CHANGELOG_KIND_DETAILS,
  SITE_CHANGELOG_LEAD_CLASS,
  SITE_CHANGELOG_LINE_CLASS,
  SITE_CHANGELOG_LINES_CLASS,
  SITE_CHANGELOG_MARK_CLASS,
  SITE_CHANGELOG_MORE_CLASS,
} from '@/constants/site-changelog'
import type { SiteChangelogGroupProps } from '@/types/interfaces/site-changelog'
import { siteChangelogMoreOf } from '@/lib/site-changelog'
import { MoreLink } from '@repo/ui/components/more-link'
import { DocsText } from '@/components/docs/docs-text'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'

export function SiteChangelogGroup({ group }: SiteChangelogGroupProps) {
  const kind = SITE_CHANGELOG_KIND_DETAILS[group.kind]

  return (
    <div>
      <h4 className={SITE_CHANGELOG_GROUP_HEAD_CLASS}>
        <span aria-hidden className={cn(SITE_CHANGELOG_MARK_CLASS, kind.mark)} />
        {kind.label()}
        <AnimatedNumber value={group.changes.length} className={SITE_CHANGELOG_COUNT_CLASS} />
      </h4>
      <Reveal as="ul" data-cascade="deep" className={SITE_CHANGELOG_LINES_CLASS}>
        {group.changes.map((change) => {
          const more = siteChangelogMoreOf(change)

          return (
            <li key={change.lead()} className="min-w-0">
              <p className={SITE_CHANGELOG_LEAD_CLASS}>
                <DocsText text={change.lead()} />
              </p>
              <p className={SITE_CHANGELOG_LINE_CLASS}>
                <DocsText text={change.line()} />
              </p>
              {change.to && more ? (
                <MoreLink to={change.to} className={SITE_CHANGELOG_MORE_CLASS}>
                  {more}
                </MoreLink>
              ) : null}
            </li>
          )
        })}
      </Reveal>
    </div>
  )
}
